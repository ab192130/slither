#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

//! SLITHER — Agent Link desktop backend.
//! Reads two read-only Claude Code sources:
//!   ~/.claude/projects/**/*.jsonl  → tool/token metadata
//!   ~/.claude/sessions/*.json      → real names, open status, cwd
//! Exposes `agent_snapshot` to the WebView. No prompts or code cross the boundary.

use serde_json::{json, Value};
use std::collections::{HashMap, HashSet, VecDeque};
use std::fs::{self, File};
use std::io::{Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::Manager;

const POLL_MS: u64 = 400;
const REGISTRY_MS: u128 = 1000;
const SESSION_IDLE_MS: u128 = 9000;
/// A tool call still waiting for its result keeps a session active (long
/// Grep / Bash / WebSearch / subagent) — but never longer than this.
const PENDING_MAX_MS: u128 = 10 * 60 * 1000;
const TOKEN_WINDOW_MS: u128 = 5000;
const MAX_QUEUE: usize = 300;

#[derive(Default)]
struct FileState { len: u64, tail: String }

#[allow(dead_code)]
struct SessionInfo {
    full_id: String,
    name: String,
    project: String,
    sub: bool,
    started_at: Instant,
    last_seen: Instant,
    tools: u64,
    faults: u64,
    ended: bool,
    ended_at: Instant,
    end_reason: String,
    /// tool_use ids that have not received a tool_result yet.
    pending: HashSet<String>,
}

impl Default for SessionInfo {
    fn default() -> Self {
        let now = Instant::now();
        Self {
            full_id: String::new(), name: String::new(), project: String::new(),
            sub: false, started_at: now, last_seen: now, tools: 0, faults: 0,
            ended: false, ended_at: now, end_reason: String::new(),
            pending: HashSet::new()
        }
    }
}

#[derive(Default)]
struct AgentState {
    files: HashMap<PathBuf, FileState>,
    sessions: HashMap<String, SessionInfo>,
    registry: HashMap<String, (String, String, String)>, // name, raw status, project
    last_registry: Option<Instant>,
    tool_names: HashMap<String, String>,
    token_totals: HashMap<String, u64>,
    token_history: Vec<(Instant, u64)>,
    queue: VecDeque<Value>,
    ended: HashSet<String>,
    emitted: u64,
}

fn now_ms() -> u128 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis()).unwrap_or(0)
}

fn short_id(raw: &str) -> String {
    let s: String = raw.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-').take(8).collect();
    if s.is_empty() { "unknown".into() } else { s }
}

fn tool_label(name: &str) -> String {
    match name {
        "Read" | "Write" | "Edit" | "MultiEdit" | "Bash" | "Grep" | "Glob"
        | "WebFetch" | "WebSearch" | "Task" | "TodoWrite" | "NotebookEdit"
        | "BashOutput" | "KillShell" | "Skill" | "Agent" | "ExitPlanMode" | "PowerShell" => name.to_string(),
        _ if name.starts_with("mcp__") => "MCP".to_string(),
        _ => "tool".to_string(),
    }
}

fn projects_dir() -> PathBuf {
    if let Ok(p) = std::env::var("CLAUDE_PROJECTS_DIR") { return PathBuf::from(p); }
    let home = std::env::var("USERPROFILE").or_else(|_| std::env::var("HOME")).unwrap_or_default();
    PathBuf::from(home).join(".claude").join("projects")
}

fn sessions_dir() -> PathBuf {
    if let Ok(p) = std::env::var("CLAUDE_SESSIONS_DIR") { return PathBuf::from(p); }
    let home = std::env::var("USERPROFILE").or_else(|_| std::env::var("HOME")).unwrap_or_default();
    PathBuf::from(home).join(".claude").join("sessions")
}

fn project_label(cwd: &str) -> String {
    let clean = cwd.replace('\\', "/");
    let clean = clean.trim_end_matches('/');
    let parts: Vec<&str> = clean.split('/').collect();
    if parts.len() < 2 { return parts.last().copied().unwrap_or("").to_string(); }
    format!("{}/{}", parts[parts.len() - 2], parts[parts.len() - 1])
}

fn push_event(state: &mut AgentState, kind: &str, data: Value) {
    state.queue.push_back(json!({ "type": kind, "data": data, "ts": now_ms() }));
    if state.queue.len() > MAX_QUEUE { state.queue.pop_front(); }
    state.emitted += 1;
}

fn ensure_session(state: &mut AgentState, id: &str, full_id: &str, name: &str, project: &str, sub: bool) -> bool {
    if state.sessions.contains_key(id) { return false; }
    state.sessions.insert(id.to_string(), SessionInfo {
        full_id: full_id.to_string(),
        name: if name.is_empty() { id.to_string() } else { name.to_string() },
        project: project.to_string(),
        sub,
        started_at: Instant::now(),
        last_seen: Instant::now(),
        ..Default::default()
    });
    push_event(state, "session.start", json!({ "session": id, "name": name, "sub": sub }));
    true
}

fn close_session(state: &mut AgentState, id: &str, reason: &str) {
    if state.ended.contains(id) { return; }
    state.ended.insert(id.to_string());
    let name = match state.sessions.get_mut(id) {
        Some(s) if !s.ended => {
            s.ended = true;
            s.ended_at = Instant::now();
            s.end_reason = reason.to_string();
            s.pending.clear();
            s.name.clone()
        }
        _ => return,
    };
    push_event(state, "session.end", json!({
        "session": id, "name": name, "reason": reason
    }));
}

fn token_rate(state: &AgentState) -> u64 {
    let now = Instant::now();
    let sum: u64 = state.token_history.iter()
        .filter(|(t, _)| now.duration_since(*t).as_millis() <= TOKEN_WINDOW_MS)
        .map(|(_, n)| *n).sum();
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
            "out": delta, "total": out, "rate": token_rate(state), "session": sid
        }));
    }
}

fn handle_line(state: &mut AgentState, line: &str, filepath: &Path) {
    if !line.starts_with('{') { return; }
    let rec: Value = match serde_json::from_str(line) { Ok(v) => v, Err(_) => return };

    let sid_raw = rec.get("sessionId").and_then(Value::as_str).unwrap_or_else(|| {
        filepath.file_stem().and_then(|s| s.to_str()).unwrap_or("unknown")
    });
    let sid = short_id(sid_raw);
    let sub = rec.get("isSidechain").and_then(Value::as_bool).unwrap_or(false);
    ensure_session(state, &sid, sid_raw, "", "", sub);

    if let Some(s) = state.sessions.get_mut(&sid) { s.last_seen = Instant::now(); }

    let role = rec.get("message").and_then(|m| m.get("role")).and_then(Value::as_str)
        .or_else(|| rec.get("type").and_then(Value::as_str)).unwrap_or("");

    if rec.get("type").and_then(Value::as_str) == Some("result") {
        close_session(state, &sid, "result");
        return;
    }

    let name = state.sessions.get(&sid).map(|s| s.name.clone()).unwrap_or_default();

    if role == "assistant" {
        if let Some(content) = rec.get("message").and_then(|m| m.get("content")).and_then(Value::as_array) {
            for block in content {
                if block.get("type").and_then(Value::as_str) != Some("tool_use") { continue; }
                if let Some(tool_name) = block.get("name").and_then(Value::as_str) {
                    let label = tool_label(tool_name);
                    if let Some(id) = block.get("id").and_then(Value::as_str) {
                        state.tool_names.insert(id.to_string(), label.clone());
                        if let Some(s) = state.sessions.get_mut(&sid) { s.pending.insert(id.to_string()); }
                    }
                    push_event(state, "tool.use", json!({
                        "tool": label, "session": sid, "name": name, "sub": sub
                    }));
                }
            }
        }
        if let Some(usage) = rec.get("message").and_then(|m| m.get("usage")) {
            handle_usage(state, sid_raw, usage);
        }
    }

    if role == "user" {
        if let Some(content) = rec.get("message").and_then(|m| m.get("content")).and_then(Value::as_array) {
            for block in content {
                if block.get("type").and_then(Value::as_str) != Some("tool_result") { continue; }
                let key = block.get("tool_use_id").and_then(Value::as_str).unwrap_or("");
                let tool = state.tool_names.get(key).cloned().unwrap_or_else(|| "tool".to_string());
                let ok = block.get("is_error").and_then(Value::as_bool).unwrap_or(false) == false;
                if let Some(s) = state.sessions.get_mut(&sid) {
                    s.tools += 1;
                    if !ok { s.faults += 1; }
                    s.last_seen = Instant::now();
                    s.pending.remove(key);
                }
                push_event(state, "tool.result", json!({
                    "tool": tool, "ok": ok, "session": sid, "name": name, "sub": sub
                }));
                state.tool_names.remove(key);
            }
        }
    }
}

fn sync_registry(state: &mut AgentState) {
    let now = Instant::now();
    if let Some(last) = state.last_registry {
        if now.duration_since(last).as_millis() < REGISTRY_MS { return; }
    }
    state.last_registry = Some(now);

    let mut next: HashMap<String, (String, String, String)> = HashMap::new();
    if let Ok(rd) = fs::read_dir(sessions_dir()) {
        for entry in rd.flatten() {
            let p = entry.path();
            if p.extension().and_then(|s| s.to_str()) != Some("json") { continue; }
            let text = match fs::read_to_string(&p) { Ok(v) => v, Err(_) => continue };
            let j: Value = match serde_json::from_str(&text) { Ok(v) => v, Err(_) => continue };
            let raw = match j.get("sessionId").and_then(Value::as_str) { Some(v) => v, None => continue };
            let id = short_id(raw);
            let name = j.get("name").and_then(Value::as_str).unwrap_or("").chars().take(48).collect();
            let status = j.get("status").and_then(Value::as_str).unwrap_or("idle").to_string();
            let cwd = j.get("cwd").and_then(Value::as_str).unwrap_or("");
            next.insert(id, (name, status, project_label(cwd)));
        }
    }
    state.registry = next.clone();

    for (id, (name, status, project)) in &next {
        let created = ensure_session(state, id, id, name, project, false);
        if let Some(s) = state.sessions.get_mut(id) {
            if !name.is_empty() { s.name = name.clone(); }
            if !project.is_empty() { s.project = project.clone(); }
            // Registry entries alone are NOT activity. A session discovered
            // here starts as idle unless its transcript writes new lines.
            if created { s.last_seen = Instant::now() - Duration::from_millis(SESSION_IDLE_MS as u64 + 1); }
        }
        let low = status.to_lowercase();
        if low.contains("done") || low.contains("complete") || low.contains("exit")
            || low.contains("finish") || low.contains("closed") {
            close_session(state, id, status);
        } else if low.contains("active") || low.contains("running") || low.contains("idle") {
            let reopen = state.sessions.get(id).map(|s| s.ended).unwrap_or(false);
            if reopen {
                state.ended.remove(id);
                if let Some(s) = state.sessions.get_mut(id) {
                    s.ended = false;
                    s.ended_at = Instant::now();
                    s.end_reason.clear();
                }
            }
        }
    }

    let ids: Vec<String> = state.sessions.keys().cloned().collect();
    for id in ids {
        let open = next.contains_key(&id);
        let stale = state.sessions.get(&id)
            .map(|s| {
                let quiet = now.duration_since(s.last_seen).as_millis();
                quiet >= SESSION_IDLE_MS && (s.pending.is_empty() || quiet >= PENDING_MAX_MS)
            })
            .unwrap_or(true);
        if !open && stale { close_session(state, &id, "closed"); }
    }
}

/// A session is active while its transcript is moving OR while Claude Code
/// itself reports it busy (thinking, long Grep/Bash/WebSearch, subagents —
/// all of which can be silent in the transcript for a long time).
/// Without a registry entry, an unanswered tool call keeps it active.
fn status_of(s: &SessionInfo, registry_status: Option<&str>) -> &'static str {
    if s.ended { return "done"; }
    let quiet = Instant::now().duration_since(s.last_seen).as_millis();
    if quiet < SESSION_IDLE_MS { return "active"; }
    match registry_status.map(|v| v.to_ascii_lowercase()) {
        Some(v) if v.contains("busy") || v.contains("running") || v.contains("working") => "active",
        Some(_) => "idle",
        None if !s.pending.is_empty() && quiet < PENDING_MAX_MS => "active",
        None => "idle",
    }
}

fn scan_dir(dir: &Path, depth: usize, out: &mut Vec<PathBuf>) {
    if let Ok(rd) = fs::read_dir(dir) {
        for entry in rd.flatten() {
            let p = entry.path();
            if p.is_file() {
                if p.extension().and_then(|s| s.to_str()) == Some("jsonl") { out.push(p); }
            } else if p.is_dir() && depth > 0 && p.file_name().and_then(|s| s.to_str()) != Some("node_modules") {
                scan_dir(&p, depth - 1, out);
            }
        }
    }
}

fn poll(state: &mut AgentState) {
    sync_registry(state);
    let root = projects_dir();
    let mut found = Vec::new();
    scan_dir(&root, 1, &mut found);
    let seen: HashSet<PathBuf> = found.iter().cloned().collect();
    state.files.retain(|p, _| seen.contains(p));

    for path in found {
        let len = match fs::metadata(&path) { Ok(m) => m.len(), Err(_) => continue };
        let mut lines = Vec::new();
        {
            let entry = state.files.entry(path.clone()).or_insert_with(|| FileState { len, tail: String::new() });
            if len < entry.len { entry.len = len; entry.tail.clear(); continue; }
            if len == entry.len { continue; }
            let mut f = match File::open(&path) { Ok(f) => f, Err(_) => continue };
            if f.seek(SeekFrom::Start(entry.len)).is_err() { continue; }
            let bytes = (len - entry.len) as usize;
            let mut buf = vec![0u8; bytes];
            let read = f.read(&mut buf).unwrap_or(0);
            entry.len += read as u64;
            entry.tail.push_str(&String::from_utf8_lossy(&buf[..read]));
            while let Some(idx) = entry.tail.find('\n') {
                let raw: String = entry.tail.drain(..=idx).collect();
                lines.push(raw.trim_end_matches(['\n', '\r']).to_string());
            }
            if entry.tail.len() > 4 * 1024 * 1024 { entry.tail.clear(); }
        }
        for line in lines { handle_line(state, &line, &path); }
    }
}

// The poll thread queues lifecycle + tool metadata; the renderer consumes it
// once per snapshot. Draining here is what feeds the "recent events" panel.
fn build_snapshot(s: &mut AgentState) -> Value {
    let mut agents: Vec<Value> = Vec::new();
    let (mut active, mut idle, mut done) = (0, 0, 0);

    for (id, sess) in s.sessions.iter() {
        let status = status_of(sess, s.registry.get(id).map(|r| r.1.as_str()));
        match status { "active" => active += 1, "idle" => idle += 1, _ => done += 1 }
        agents.push(json!({
            "id": id,
            "name": if sess.name.is_empty() { id } else { &sess.name },
            "project": sess.project,
            "status": status,
            "sub": sess.sub,
            "tools": sess.tools,
            "faults": sess.faults,
            "lastSeen": sess.last_seen.elapsed().as_millis(),
            "endedAt": if sess.ended { sess.ended_at.elapsed().as_millis() } else { 0 },
            "reason": sess.end_reason
        }));
    }
    let rank = |v: &Value| match v.get("status").and_then(Value::as_str) {
        Some("active") => 0, Some("idle") => 1, _ => 2
    };
    agents.sort_by(|a, b| rank(a).cmp(&rank(b))
        .then_with(|| a.get("lastSeen").and_then(Value::as_u64).unwrap_or(0)
            .cmp(&b.get("lastSeen").and_then(Value::as_u64).unwrap_or(0))));
    let total = agents.len();
    if agents.len() > 32 { agents.truncate(32); }
    let events: Vec<Value> = s.queue.drain(..).collect();

    json!({
        "connected": true,
        "transport": "tauri",
        "count": active,
        "idleCount": idle,
        "doneCount": done,
        "total": total,
        "agents": agents,
        "rate": token_rate(s),
        "events": events
    })
}

#[tauri::command]
fn agent_snapshot(state: tauri::State<'_, Arc<Mutex<AgentState>>>) -> Value {
    let mut s = match state.lock() { Ok(v) => v, Err(_) => return json!({ "connected": false }) };
    build_snapshot(&mut s)
}

fn main() {
    tauri::Builder::default()
        .manage(Arc::new(Mutex::new(AgentState::default())))
        .invoke_handler(tauri::generate_handler![agent_snapshot])
        .setup(|app| {
            let shared = app.state::<Arc<Mutex<AgentState>>>().inner().clone();
            std::thread::spawn(move || loop {
                if let Ok(mut s) = shared.lock() { poll(&mut s); }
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
        assert_eq!(s.queue.len(), 4, "session.start + tool.use + usage + tool.result");
        assert_eq!(s.queue[0]["type"], "session.start");
        assert_eq!(s.queue[1]["data"]["tool"], "Edit");
        assert_eq!(s.queue[3]["data"]["ok"], true);
        assert_eq!(s.token_totals.get("test-1234"), Some(&42));
    }

    #[test]
    fn snapshot_delivers_events_once() {
        let mut s = AgentState::default();
        let path = PathBuf::from("session.jsonl");
        handle_line(&mut s, r#"{"type":"assistant","sessionId":"ev-1","message":{"role":"assistant","content":[{"type":"tool_use","id":"t1","name":"Read"}]}}"#, &path);
        handle_line(&mut s, r#"{"type":"user","sessionId":"ev-1","message":{"role":"user","content":[{"type":"tool_result","tool_use_id":"t1"}]}}"#, &path);

        let first = build_snapshot(&mut s);
        let events = first["events"].as_array().expect("snapshot must carry events");
        assert_eq!(events.len(), 3, "start + use + result");
        assert_eq!(events[1]["data"]["tool"], "Read");
        assert!(events[0]["ts"].as_u64().unwrap() > 0, "events need a timestamp");

        let again = build_snapshot(&mut s);
        assert_eq!(again["events"].as_array().unwrap().len(), 0, "events are drained once");
    }

    #[test]
    fn long_silent_tool_calls_stay_active() {
        let quiet = SessionInfo {
            last_seen: Instant::now() - Duration::from_millis(SESSION_IDLE_MS as u64 + 5000),
            ..Default::default()
        };
        // Claude Code reports the session busy (e.g. a long Grep): stay active.
        assert_eq!(status_of(&quiet, Some("busy")), "active");
        // Registry says idle and the transcript is quiet: idle.
        assert_eq!(status_of(&quiet, Some("idle")), "idle");
        // No registry entry: an unanswered tool call keeps it active.
        let mut pending = SessionInfo { last_seen: quiet.last_seen, ..Default::default() };
        assert_eq!(status_of(&pending, None), "idle");
        pending.pending.insert("tu_1".into());
        assert_eq!(status_of(&pending, None), "active");
        // tool_use → tool_result pairing clears the pending set.
        let mut s = AgentState::default();
        let path = PathBuf::from("session.jsonl");
        handle_line(&mut s, r#"{"type":"assistant","sessionId":"grep-1","message":{"role":"assistant","content":[{"type":"tool_use","id":"tu_9","name":"Grep"}]}}"#, &path);
        assert!(s.sessions["grep-1"].pending.contains("tu_9"));
        handle_line(&mut s, r#"{"type":"user","sessionId":"grep-1","message":{"role":"user","content":[{"type":"tool_result","tool_use_id":"tu_9"}]}}"#, &path);
        assert!(s.sessions["grep-1"].pending.is_empty());
    }

    #[test]
    fn cold_start_skips_existing_content() {
        let dir = std::env::temp_dir().join(format!("slither-tauri-test-{}", std::process::id()));
        let proj = dir.join("project");
        std::fs::create_dir_all(&proj).unwrap();
        let file = proj.join("session.jsonl");
        std::fs::write(&file, b"{\"type\":\"assistant\"}\n").unwrap();
        let empty_sessions = dir.join("empty-sessions");
        std::fs::create_dir_all(&empty_sessions).unwrap();
        std::env::set_var("CLAUDE_PROJECTS_DIR", &dir);
        std::env::set_var("CLAUDE_SESSIONS_DIR", &empty_sessions);
        let mut s = AgentState::default();
        poll(&mut s);
        assert!(s.queue.is_empty(), "history must not be replayed");
        assert_eq!(s.files.len(), 1);
        std::fs::write(&file, b"{\"type\":\"assistant\"}\n{\"type\":\"assistant\",\"sessionId\":\"new\",\"message\":{\"role\":\"assistant\",\"content\":[{\"type\":\"tool_use\",\"id\":\"x\",\"name\":\"Read\"}]}}\n").unwrap();
        poll(&mut s);
        assert_eq!(s.queue.len(), 2, "appended line emits lifecycle + tool metadata");
        assert_eq!(s.queue[0]["type"], "session.start");
        std::env::remove_var("CLAUDE_PROJECTS_DIR");
        std::env::remove_var("CLAUDE_SESSIONS_DIR");
        let _ = std::fs::remove_dir_all(&dir);
    }
}
