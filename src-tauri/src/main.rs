#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

//! SLITHER — Agent Link desktop backend.
//!
//! Read-only watcher over ~/.claude/projects/**/*.jsonl. It parses the same
//! metadata as bridge.js (tool name, success flag, token counters, short
//! session id) and exposes them to the WebView through `agent_snapshot`.
//! No prompt text, code, file paths or tool payloads ever cross the boundary.

use serde_json::{json, Value};
use std::collections::{HashMap, HashSet, VecDeque};
use std::fs::{self, File};
use std::io::{Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::Manager;

const POLL_MS: u64 = 400;
const SESSION_IDLE_MS: u128 = 9000;
const TOKEN_WINDOW_MS: u128 = 5000;
const MAX_QUEUE: usize = 300;
const MAX_BATCH: usize = 80;

#[derive(Default)]
struct FileState {
    len: u64,
    tail: String,
}

struct SessionInfo {
    last_seen: Instant,
    sub: bool,
}

#[derive(Default)]
struct AgentState {
    files: HashMap<PathBuf, FileState>,
    sessions: HashMap<String, SessionInfo>,
    tool_names: HashMap<String, String>,
    token_totals: HashMap<String, u64>,
    token_history: Vec<(Instant, u64)>,
    queue: VecDeque<Value>,
    emitted: u64,
}

fn now_ms() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0)
}

fn short_id(raw: &str) -> String {
    let s: String = raw
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-')
        .take(8)
        .collect();
    if s.is_empty() { "unknown".into() } else { s }
}

fn tool_label(name: &str) -> String {
    match name {
        "Read" | "Write" | "Edit" | "MultiEdit" | "Bash" | "Grep" | "Glob"
        | "WebFetch" | "WebSearch" | "Task" | "TodoWrite" | "NotebookEdit"
        | "BashOutput" | "KillShell" | "Skill" | "Agent" | "ExitPlanMode" => name.to_string(),
        _ if name.starts_with("mcp__") => "MCP".to_string(),
        _ => "tool".to_string(),
    }
}

fn projects_dir() -> PathBuf {
    if let Ok(p) = std::env::var("CLAUDE_PROJECTS_DIR") {
        return PathBuf::from(p);
    }
    let home = std::env::var("USERPROFILE")
        .or_else(|_| std::env::var("HOME"))
        .unwrap_or_default();
    PathBuf::from(home).join(".claude").join("projects")
}

fn scan_dir(dir: &Path, depth: usize, out: &mut Vec<PathBuf>) {
    if let Ok(rd) = fs::read_dir(dir) {
        for entry in rd.flatten() {
            let p = entry.path();
            if p.is_file() {
                if p.extension().and_then(|s| s.to_str()) == Some("jsonl") {
                    out.push(p);
                }
            } else if p.is_dir()
                && depth > 0
                && p.file_name().and_then(|s| s.to_str()) != Some("node_modules")
            {
                scan_dir(&p, depth - 1, out);
            }
        }
    }
}

fn push_event(state: &mut AgentState, kind: &str, data: Value) {
    state.queue.push_back(json!({
        "type": kind,
        "data": data,
        "ts": now_ms()
    }));
    if state.queue.len() > MAX_QUEUE {
        state.queue.pop_front();
    }
    state.emitted += 1;
}

fn token_rate(state: &AgentState) -> u64 {
    let now = Instant::now();
    let sum: u64 = state
        .token_history
        .iter()
        .filter(|(t, _)| now.duration_since(*t).as_millis() <= TOKEN_WINDOW_MS)
        .map(|(_, n)| *n)
        .sum();
    sum / (TOKEN_WINDOW_MS / 1000) as u64
}

fn handle_usage(state: &mut AgentState, sid: &str, usage: &Value) {
    let out = usage.get("output_tokens").and_then(Value::as_u64).unwrap_or(0);
    let prev = state.token_totals.get(sid).copied().unwrap_or(0);
    let delta = out.saturating_sub(prev);
    state.token_totals.insert(sid.to_string(), out);

    if delta > 0 {
        state.token_history.push((Instant::now(), delta));
        if state.token_history.len() > MAX_QUEUE {
            let drop = state.token_history.len() - MAX_QUEUE;
            state.token_history.drain(..drop);
        }
        push_event(state, "usage", json!({
            "out": delta,
            "total": out,
            "rate": token_rate(state),
            "session": sid
        }));
    }
}

fn handle_line(state: &mut AgentState, line: &str, filepath: &Path) {
    if !line.starts_with('{') {
        return;
    }
    let rec: Value = match serde_json::from_str(line) {
        Ok(v) => v,
        Err(_) => return,
    };

    let sid_raw = rec
        .get("sessionId")
        .and_then(Value::as_str)
        .unwrap_or_else(|| {
            filepath
                .file_stem()
                .and_then(|s| s.to_str())
                .unwrap_or("unknown")
        });
    let sid = short_id(sid_raw);
    let sub = rec.get("isSidechain").and_then(Value::as_bool).unwrap_or(false);
    state.sessions.insert(
        sid.clone(),
        SessionInfo {
            last_seen: Instant::now(),
            sub,
        },
    );

    let role = rec
        .get("message")
        .and_then(|m| m.get("role"))
        .and_then(Value::as_str)
        .or_else(|| rec.get("type").and_then(Value::as_str))
        .unwrap_or("");

    if role == "assistant" {
        if let Some(content) = rec
            .get("message")
            .and_then(|m| m.get("content"))
            .and_then(Value::as_array)
        {
            for block in content {
                if block.get("type").and_then(Value::as_str) != Some("tool_use") {
                    continue;
                }
                if let Some(name) = block.get("name").and_then(Value::as_str) {
                    let label = tool_label(name);
                    if let Some(id) = block.get("id").and_then(Value::as_str) {
                        state.tool_names.insert(id.to_string(), label.clone());
                    }
                    push_event(state, "tool.use", json!({
                        "tool": label,
                        "session": sid,
                        "sub": sub
                    }));
                }
            }
        }
        if let Some(usage) = rec.get("message").and_then(|m| m.get("usage")) {
            handle_usage(state, &sid, usage);
        }
    }

    if role == "user" {
        if let Some(content) = rec
            .get("message")
            .and_then(|m| m.get("content"))
            .and_then(Value::as_array)
        {
            for block in content {
                if block.get("type").and_then(Value::as_str) != Some("tool_result") {
                    continue;
                }
                let key = block
                    .get("tool_use_id")
                    .and_then(Value::as_str)
                    .unwrap_or("");
                let tool = state
                    .tool_names
                    .get(key)
                    .cloned()
                    .unwrap_or_else(|| "tool".to_string());
                let ok = !block.get("is_error").and_then(Value::as_bool).unwrap_or(false);
                push_event(state, "tool.result", json!({
                    "tool": tool,
                    "ok": ok,
                    "session": sid,
                    "sub": sub
                }));
                state.tool_names.remove(key);
            }
        }
    }
}

fn poll(state: &mut AgentState) {
    let root = projects_dir();
    let mut found = Vec::new();
    scan_dir(&root, 1, &mut found);
    let seen: HashSet<PathBuf> = found.iter().cloned().collect();
    state.files.retain(|p, _| seen.contains(p));

    for path in found {
        let len = match fs::metadata(&path) {
            Ok(m) => m.len(),
            Err(_) => continue,
        };

        let mut lines = Vec::new();
        {
            let entry = state
                .files
                .entry(path.clone())
                .or_insert_with(|| FileState { len, tail: String::new() });

            if len < entry.len {
                // Rotated/truncated file: skip its old content again.
                entry.len = len;
                entry.tail.clear();
                continue;
            }
            if len == entry.len {
                continue;
            }

            let mut f = match File::open(&path) {
                Ok(f) => f,
                Err(_) => continue,
            };
            if f.seek(SeekFrom::Start(entry.len)).is_err() {
                continue;
            }
            let bytes = (len - entry.len) as usize;
            let mut buf = vec![0u8; bytes];
            let read = f.read(&mut buf).unwrap_or(0);
            entry.len += read as u64;
            entry.tail.push_str(&String::from_utf8_lossy(&buf[..read]));

            while let Some(idx) = entry.tail.find('\n') {
                let raw: String = entry.tail.drain(..=idx).collect();
                lines.push(raw.trim_end_matches(['\n', '\r']).to_string());
            }
            if entry.tail.len() > 4 * 1024 * 1024 {
                entry.tail.clear();
            }
        }

        for line in lines {
            handle_line(state, &line, &path);
        }
    }
}

#[tauri::command]
fn agent_snapshot(state: tauri::State<'_, Arc<Mutex<AgentState>>>) -> Value {
    let mut s = match state.lock() {
        Ok(v) => v,
        Err(_) => return json!({ "connected": false }),
    };

    let now = Instant::now();
    s.sessions
        .retain(|_, v| now.duration_since(v.last_seen).as_millis() < SESSION_IDLE_MS);
    s.token_history
        .retain(|(t, _)| now.duration_since(*t).as_millis() <= TOKEN_WINDOW_MS);

    let mut events = Vec::new();
    while events.len() < MAX_BATCH {
        match s.queue.pop_front() {
            Some(e) => events.push(e),
            None => break,
        }
    }

    let agents: Vec<Value> = s
        .sessions
        .iter()
        .map(|(id, v)| json!({ "id": id, "sub": v.sub }))
        .collect();

    json!({
        "connected": true,
        "transport": "tauri",
        "count": agents.len(),
        "agents": agents,
        "rate": token_rate(&s),
        "events": events,
        "watchedFiles": s.files.len(),
        "emitted": s.emitted
    })
}

fn main() {
    tauri::Builder::default()
        .manage(Arc::new(Mutex::new(AgentState::default())))
        .invoke_handler(tauri::generate_handler![agent_snapshot])
        .setup(|app| {
            let shared = app.state::<Arc<Mutex<AgentState>>>().inner().clone();
            std::thread::spawn(move || loop {
                if let Ok(mut s) = shared.lock() {
                    poll(&mut s);
                }
                std::thread::sleep(Duration::from_millis(POLL_MS));
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("failed to launch Slither Agent Link");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn emits_metadata_only() {
        let mut s = AgentState::default();
        let path = PathBuf::from("session.jsonl");

        let assistant = r#"{"type":"assistant","sessionId":"test-1234","isSidechain":false,"message":{"role":"assistant","content":[{"type":"tool_use","id":"tu_1","name":"Edit","input":{"SECRET":"leaked-value"}}],"usage":{"output_tokens":42}}}"#;
        let result = r#"{"type":"user","sessionId":"test-1234","isSidechain":false,"message":{"role":"user","content":[{"type":"tool_result","tool_use_id":"tu_1","is_error":false,"content":"SECRET RESULT BODY"}]}}"#;

        handle_line(&mut s, assistant, &path);
        handle_line(&mut s, result, &path);

        let dump = serde_json::to_string(&s.queue).unwrap();
        assert!(!dump.contains("leaked-value"), "tool input leaked");
        assert!(!dump.contains("SECRET RESULT BODY"), "tool output leaked");
        assert_eq!(s.queue.len(), 3, "tool.use + usage + tool.result");
        assert_eq!(s.queue[0]["type"], "tool.use");
        assert_eq!(s.queue[0]["data"]["tool"], "Edit");
        assert_eq!(s.queue[1]["type"], "usage");
        assert_eq!(s.queue[2]["type"], "tool.result");
        assert_eq!(s.queue[2]["data"]["ok"], true);
        assert_eq!(s.token_totals.get("test-123"), Some(&42));
    }

    #[test]
    fn cold_start_skips_existing_content() {
        let dir = std::env::temp_dir().join(format!("slither-tauri-test-{}", std::process::id()));
        let proj = dir.join("project");
        std::fs::create_dir_all(&proj).unwrap();
        let file = proj.join("session.jsonl");
        std::fs::write(&file, b"{\"type\":\"assistant\"}\n").unwrap();

        std::env::set_var("CLAUDE_PROJECTS_DIR", &dir);
        let mut s = AgentState::default();
        poll(&mut s);
        assert!(s.queue.is_empty(), "history must not be replayed");
        assert_eq!(s.files.len(), 1);

        std::fs::write(&file, b"{\"type\":\"assistant\"}\n{\"type\":\"assistant\",\"sessionId\":\"new\",\"message\":{\"role\":\"assistant\",\"content\":[{\"type\":\"tool_use\",\"id\":\"x\",\"name\":\"Read\"}]}}\n").unwrap();
        poll(&mut s);
        assert_eq!(s.queue.len(), 1, "only the appended line should emit");

        std::env::remove_var("CLAUDE_PROJECTS_DIR");
        let _ = std::fs::remove_dir_all(&dir);
    }
}
