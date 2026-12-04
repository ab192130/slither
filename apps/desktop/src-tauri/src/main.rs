#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

//! SLITHER — Agent Link desktop backend.
//! Reads three read-only local agent sources into one metadata stream:
//!   ~/.claude/projects/**/*.jsonl               → Claude Code tool/token metadata
//!   ~/.claude/sessions/*.json                   → Claude names, status, cwd
//!   ~/.local/share/opencode/storage/**\/*.json   → OpenCode sessions/parts/tokens
//!   ~/.codex/sessions/**\/*.jsonl                → Codex rollouts, tools, tokens
//! Exposes `agent_snapshot` to the WebView. No prompts or code cross the boundary.

use rusqlite::{params, Connection, OpenFlags, OptionalExtension};
use serde_json::{json, Value};
use std::collections::{HashMap, HashSet, VecDeque};
use std::fs::{self, File};
use std::io::{BufRead, BufReader, Read, Seek, SeekFrom};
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
    source: String,
    sub: bool,
    started_at: Instant,
    last_seen: Instant,
    tools: u64,
    faults: u64,
    ended: bool,
    ended_at: Instant,
    end_reason: String,
    updated_at: u128,
    /// tool call ids that have not received a result yet.
    pending: HashSet<String>,
    /// tool calls already announced (one use per call).
    calls: HashSet<String>,
}

impl Default for SessionInfo {
    fn default() -> Self {
        let now = Instant::now();
        Self {
            full_id: String::new(), name: String::new(), project: String::new(),
            source: "claude".to_string(), sub: false, started_at: now, last_seen: now,
            tools: 0, faults: 0, ended: false, ended_at: now, end_reason: String::new(),
            updated_at: 0, pending: HashSet::new(), calls: HashSet::new()
        }
    }
}

#[derive(Default)]
struct AgentState {
    files: HashMap<PathBuf, FileState>,            // Claude transcripts
    cx_files: HashMap<PathBuf, FileState>,         // Codex rollouts
    cx_meta: HashMap<PathBuf, String>,             // rollout path -> session id
    cx_tools: HashMap<String, String>,             // Codex call_id -> tool label
    oc_files: HashMap<PathBuf, (u64, String)>,     // OpenCode part path -> (len, status)
    oc_messages: HashMap<PathBuf, u64>,            // OpenCode message path -> output tokens
    oc_db: Option<Connection>,                     // live OpenCode SQLite (session_v2)
    oc_db_cursor: i64,                             // last processed session_message rowid
    sessions: HashMap<String, SessionInfo>,
    registry: HashMap<String, (String, String, String)>, // Claude: name, status, project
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

/// Source-prefixed ids keep the three registries from colliding.
fn session_id(source: &str, raw: &str) -> String {
    let prefix = match source { "opencode" => "o:", "codex" => "x:", _ => "c:" };
    let take = if source == "claude" { 8 } else { 10 };
    let compact: String = raw.chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
        .take(take).collect();
    format!("{}{}", prefix, if compact.is_empty() { "unknown" } else { &compact })
}

/// OpenCode uses lowercase tool names, Codex snake_case: fold both into the
/// canonical labels Claude already emits so colours and roles keep working.
fn tool_label(name: &str) -> String {
    match name {
        "Read" | "Write" | "Edit" | "MultiEdit" | "Bash" | "Grep" | "Glob"
        | "WebFetch" | "WebSearch" | "Task" | "TodoWrite" | "NotebookEdit"
        | "BashOutput" | "KillShell" | "Skill" | "Agent" | "ExitPlanMode" | "PowerShell" => name.to_string(),
        _ if name.starts_with("mcp__") => "MCP".to_string(),
        _ => match name.to_lowercase().as_str() {
            "read" | "read_file" | "view_image" | "view" => "Read".into(),
            "write" | "write_file" | "apply_patch" => "Write".into(),
            "edit" => "Edit".into(),
            "multiedit" => "MultiEdit".into(),
            "notebookedit" => "NotebookEdit".into(),
            "bash" | "shell" | "shell_command" | "exec_command" | "write_stdin" => "Bash".into(),
            "powershell" => "PowerShell".into(),
            "grep" => "Grep".into(),
            "glob" | "list" | "list_directory" => "Glob".into(),
            "webfetch" => "WebFetch".into(),
            "websearch" => "WebSearch".into(),
            "task" => "Task".into(),
            "agent" | "delegate" => "Agent".into(),
            "todowrite" => "TodoWrite".into(),
            "skill" => "Skill".into(),
            "mcp" => "MCP".into(),
            _ => "tool".to_string(),
        },
    }
}

fn home_dir() -> PathBuf {
    let home = std::env::var("USERPROFILE").or_else(|_| std::env::var("HOME")).unwrap_or_default();
    PathBuf::from(home)
}

fn projects_dir() -> PathBuf {
    if let Ok(p) = std::env::var("CLAUDE_PROJECTS_DIR") { return PathBuf::from(p); }
    home_dir().join(".claude").join("projects")
}

fn sessions_dir() -> PathBuf {
    if let Ok(p) = std::env::var("CLAUDE_SESSIONS_DIR") { return PathBuf::from(p); }
    home_dir().join(".claude").join("sessions")
}

fn opencode_dir() -> PathBuf {
    if let Ok(p) = std::env::var("OPENCODE_STORAGE_DIR") { return PathBuf::from(p); }
    home_dir().join(".local").join("share").join("opencode").join("storage")
}

fn codex_dir() -> PathBuf {
    if let Ok(p) = std::env::var("CODEX_SESSIONS_DIR") { return PathBuf::from(p); }
    home_dir().join(".codex").join("sessions")
}

/// Live OpenCode sessions are in SQLite; storage/*.json holds older ones.
fn opencode_db_path() -> PathBuf {
    if let Ok(p) = std::env::var("OPENCODE_DB_PATH") { return PathBuf::from(p); }
    opencode_dir().parent().unwrap_or_else(|| Path::new("")).join("opencode.db")
}

fn instant_from_epoch_ms(ms: u128) -> Instant {
    let now = now_ms();
    if ms == 0 || ms >= now { return Instant::now(); }
    Instant::now() - Duration::from_millis((now - ms).min(u128::from(u64::MAX)) as u64)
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

fn ensure_session(state: &mut AgentState, id: &str, full_id: &str, name: &str, project: &str, sub: bool, source: &str, silent: bool) -> bool {
    if state.sessions.contains_key(id) { return false; }
    state.sessions.insert(id.to_string(), SessionInfo {
        full_id: full_id.to_string(),
        name: if name.is_empty() { id.to_string() } else { name.to_string() },
        project: project.to_string(),
        source: source.to_string(),
        sub,
        started_at: Instant::now(),
        last_seen: Instant::now(),
        ..Default::default()
    });
    let mut data = json!({
        "session": id, "name": name, "sub": sub, "source": source
    });
    // A session the registry/scan finds at boot is history, not a live start:
    // the client must not celebrate it.
    if silent { data["silent"] = json!(true); }
    push_event(state, "session.start", data);
    true
}

fn close_session(state: &mut AgentState, id: &str, reason: &str) {
    if state.ended.contains(id) { return; }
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
    state.ended.insert(id.to_string());
    let source = state.sessions.get(id).map(|s| s.source.clone()).unwrap_or_else(|| "claude".into());
    push_event(state, "session.end", json!({
        "session": id, "name": name, "reason": reason, "source": source
    }));
}

/// A finished Codex/OpenCode turn can be followed by another in the same
/// session. Drop the `ended` marker too, otherwise `close_session` treats the
/// next completion as a duplicate and never emits `session.end`.
fn reopen_session(state: &mut AgentState, id: &str) -> bool {
    let was_ended = state.ended.remove(id);
    match state.sessions.get_mut(id) {
        Some(s) => {
            if was_ended || s.ended {
                s.ended = false;
                s.ended_at = Instant::now();
                s.end_reason.clear();
            }
            s.last_seen = Instant::now();
            true
        }
        None => false,
    }
}

fn token_rate(state: &AgentState) -> u64 {
    let now = Instant::now();
    let sum: u64 = state.token_history.iter()
        .filter(|(t, _)| now.duration_since(*t).as_millis() <= TOKEN_WINDOW_MS)
        .map(|(_, n)| *n).sum();
    sum / (TOKEN_WINDOW_MS / 1000) as u64
}

/// `key` is the cumulative counter (per session for Claude/Codex, per message
/// file for OpenCode); `event_session` is the id the client attributes it to.
fn handle_usage(state: &mut AgentState, key: &str, usage: &Value, event_session: Option<&str>) {
    let out = usage.get("output_tokens").and_then(Value::as_u64).unwrap_or(0);
    let prev = state.token_totals.get(key).copied().unwrap_or(0);
    let delta = out.saturating_sub(prev);
    state.token_totals.insert(key.to_string(), out);
    if delta > 0 {
        state.token_history.push((Instant::now(), delta));
        if state.token_history.len() > MAX_QUEUE {
            let drop = state.token_history.len() - MAX_QUEUE;
            state.token_history.drain(..drop);
        }
        push_event(state, "usage", json!({
            "out": delta, "total": out, "rate": token_rate(state),
            "session": event_session.unwrap_or(key)
        }));
    }
}

fn handle_line(state: &mut AgentState, line: &str, filepath: &Path) {
    if !line.starts_with('{') { return; }
    let rec: Value = match serde_json::from_str(line) { Ok(v) => v, Err(_) => return };

    let sid_raw = rec.get("sessionId").and_then(Value::as_str).unwrap_or_else(|| {
        filepath.file_stem().and_then(|s| s.to_str()).unwrap_or("unknown")
    });
    let sid = session_id("claude", sid_raw);
    let sub = rec.get("isSidechain").and_then(Value::as_bool).unwrap_or(false);
    ensure_session(state, &sid, sid_raw, "", "", sub, "claude", false);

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
                        "tool": label, "session": sid, "name": name, "sub": sub,
                        "source": "claude"
                    }));
                }
            }
        }
        if let Some(usage) = rec.get("message").and_then(|m| m.get("usage")) {
            handle_usage(state, &sid, usage, None);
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
                    "tool": tool, "ok": ok, "session": sid, "name": name, "sub": sub,
                    "source": "claude"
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
            let id = session_id("claude", raw);
            let name = j.get("name").and_then(Value::as_str).unwrap_or("").chars().take(48).collect();
            let status = j.get("status").and_then(Value::as_str).unwrap_or("idle").to_string();
            let cwd = j.get("cwd").and_then(Value::as_str).unwrap_or("");
            next.insert(id, (name, status, project_label(cwd)));
        }
    }
    state.registry = next.clone();

    for (id, (name, status, project)) in &next {
        let created = ensure_session(state, id, id, name, project, false, "claude", true);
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
        if state.sessions.get(&id).map(|s| s.source.as_str()) != Some("claude") { continue; }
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

fn scan_dir(dir: &Path, depth: usize, ext: &str, out: &mut Vec<PathBuf>) {
    if let Ok(rd) = fs::read_dir(dir) {
        for entry in rd.flatten() {
            let p = entry.path();
            if p.is_file() {
                if p.extension().and_then(|s| s.to_str()) == Some(ext) { out.push(p); }
            } else if p.is_dir() && depth > 0 && p.file_name().and_then(|s| s.to_str()) != Some("node_modules") {
                scan_dir(&p, depth - 1, ext, out);
            }
        }
    }
}

/// Tail appended JSONL lines. Cold start marks EOF; no history is replayed.
fn read_new_lines(root: &Path, depth: usize, files: &mut HashMap<PathBuf, FileState>,
                  mut visit: impl FnMut(&str, &Path)) {
    let mut found = Vec::new();
    scan_dir(root, depth, "jsonl", &mut found);
    let seen: HashSet<PathBuf> = found.iter().cloned().collect();
    files.retain(|p, _| seen.contains(p));
    for path in found {
        let len = match fs::metadata(&path) { Ok(m) => m.len(), Err(_) => continue };
        let mut lines = Vec::new();
        {
            let entry = files.entry(path.clone()).or_insert_with(|| FileState { len, tail: String::new() });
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
        for line in lines { visit(&line, &path); }
    }
}

// --- OPENCODE -----------------------------------------------------------
fn sync_opencode_sessions(state: &mut AgentState) {
    let mut paths = Vec::new();
    scan_dir(&opencode_dir().join("session"), 2, "json", &mut paths);
    let mut reg: HashMap<String, (String, String, String, u128, bool)> = HashMap::new();
    for p in paths {
        let text = match fs::read_to_string(&p) { Ok(v) => v, Err(_) => continue };
        let j: Value = match serde_json::from_str(&text) { Ok(v) => v, Err(_) => continue };
        let raw = j.get("id").and_then(Value::as_str).map(str::to_string)
            .unwrap_or_else(|| p.file_stem().and_then(|s| s.to_str()).unwrap_or("unknown").to_string());
        let id = session_id("opencode", &raw);
        let updated = j.get("time").and_then(|t| t.get("updated"))
            .and_then(Value::as_u64).unwrap_or(0) as u128;
        let name: String = j.get("title").or_else(|| j.get("slug")).and_then(Value::as_str)
            .unwrap_or(&id).chars().take(48).collect();
        let project = j.get("directory").and_then(Value::as_str).map(project_label).unwrap_or_default();
        let sub = j.get("parentID").is_some();
        reg.insert(id, (raw, name, project, updated, sub));
    }
    for (id, (raw, name, project, updated, sub)) in &reg {
        let created = ensure_session(state, id, raw, name, project, *sub, "opencode", true);
        if let Some(s) = state.sessions.get_mut(id) {
            if created {
                s.updated_at = *updated;
                s.last_seen = instant_from_epoch_ms(*updated);
            } else {
                if !name.is_empty() { s.name = name.clone(); }
                if !project.is_empty() { s.project = project.clone(); }
                if *updated > s.updated_at {
                    s.updated_at = *updated;
                    let at = instant_from_epoch_ms(*updated);
                    if at > s.last_seen { s.last_seen = at; }
                }
            }
        }
    }
    let ids: Vec<String> = state.sessions.keys().cloned().collect();
    for id in ids {
        if state.sessions.get(&id).map(|s| s.source.as_str()) != Some("opencode") { continue; }
        if !reg.contains_key(&id) { close_session(state, &id, "closed"); }
    }
}

fn handle_opencode_part(state: &mut AgentState, j: &Value, fresh: bool) {
    if j.get("type").and_then(Value::as_str) != Some("tool") { return; }
    let session_raw = match j.get("sessionID").and_then(Value::as_str) { Some(v) => v, None => return };
    let id = session_id("opencode", session_raw);
    ensure_session(state, &id, session_raw, "", "", false, "opencode", false);
    if fresh { reopen_session(state, &id); }
    let call = j.get("callID").and_then(Value::as_str)
        .or_else(|| j.get("id").and_then(Value::as_str)).unwrap_or("").to_string();
    let status = j.get("state").and_then(|v| v.get("status"))
        .and_then(Value::as_str).unwrap_or("").to_lowercase();
    let tool = tool_label(j.get("tool").and_then(Value::as_str).unwrap_or(""));
    let (use_ev, result_ev, ok, name, sub) = {
        let s = match state.sessions.get_mut(&id) { Some(s) => s, None => return };
        let mut use_ev = false;
        let mut result_ev = false;
        let mut ok = true;
        if !call.is_empty() && !s.calls.contains(&call) {
            s.calls.insert(call.clone());
            if fresh {
                s.pending.insert(call.clone());
                s.last_seen = Instant::now();
                use_ev = true;
            }
        }
        if !call.is_empty() && s.pending.contains(&call)
            && (status.contains("completed") || status.contains("error")
                || status.contains("cancelled") || status.contains("failed")) {
            ok = status.contains("completed");
            s.tools += 1;
            if !ok { s.faults += 1; }
            s.pending.remove(&call);
            s.last_seen = Instant::now();
            result_ev = true;
        }
        (use_ev, result_ev, ok, s.name.clone(), s.sub)
    };
    if use_ev {
        push_event(state, "tool.use", json!({
            "tool": tool, "session": id, "name": name, "sub": sub, "source": "opencode"
        }));
    }
    if result_ev {
        push_event(state, "tool.result", json!({
            "tool": tool, "ok": ok, "session": id, "name": name, "sub": sub, "source": "opencode"
        }));
    }
}

fn poll_opencode_parts(state: &mut AgentState) {
    let mut paths = Vec::new();
    scan_dir(&opencode_dir().join("part"), 2, "json", &mut paths);
    let seen: HashSet<PathBuf> = paths.iter().cloned().collect();
    state.oc_files.retain(|p, _| seen.contains(p));
    for p in paths {
        let meta = match fs::metadata(&p) { Ok(m) => m, Err(_) => continue };
        let fresh = meta.modified().ok()
            .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
            .map(|d| d.as_millis() + 2000 >= now_ms())
            .unwrap_or(false);
        let is_new = !state.oc_files.contains_key(&p);
        {
            let entry = state.oc_files.entry(p.clone()).or_insert((meta.len(), String::new()));
            if !is_new && entry.0 == meta.len() { continue; }
            entry.0 = meta.len();
        }
        let text = match fs::read_to_string(&p) { Ok(v) => v, Err(_) => continue };
        let j: Value = match serde_json::from_str(&text) { Ok(v) => v, Err(_) => continue };
        handle_opencode_part(state, &j, fresh);
    }
}

fn poll_opencode_messages(state: &mut AgentState) {
    let mut paths = Vec::new();
    scan_dir(&opencode_dir().join("message"), 2, "json", &mut paths);
    for p in paths {
        let text = match fs::read_to_string(&p) { Ok(v) => v, Err(_) => continue };
        let j: Value = match serde_json::from_str(&text) { Ok(v) => v, Err(_) => continue };
        if j.get("role").and_then(Value::as_str) != Some("assistant") { continue; }
        let session_raw = match j.get("sessionID").and_then(Value::as_str) { Some(v) => v, None => continue };
        let out = j.get("tokens").and_then(|t| t.get("output"))
            .and_then(Value::as_u64).unwrap_or(0);
        let prev = state.oc_messages.get(&p).copied().unwrap_or(0);
        if out <= prev { continue; }
        state.oc_messages.insert(p.clone(), out);
        let id = session_id("opencode", session_raw);
        let key = p.to_string_lossy().into_owned();
        handle_usage(state, &key, &json!({ "output_tokens": out }), Some(&id));
    }
}

/// True while the agent is producing work: an unfinished assistant message,
/// a tool-calls turn, or a fresh user prompt. `idle` messages and
/// `finish:"stop"` mean the turn is over and the rival should leave.
fn opencode_db_working(conn: &Connection, raw: &str) -> bool {
    let last: Option<(String, i64, String)> = conn.query_row(
        "SELECT type, time_created, data FROM session_message WHERE session_id = ?1 ORDER BY rowid DESC LIMIT 1",
        params![raw],
        |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
    ).optional().ok().flatten();
    let (typ, created, data) = match last { Some(v) => v, None => return false };
    if typ == "idle" { return false; }
    let finish = serde_json::from_str::<Value>(&data).ok()
        .and_then(|v| v.get("finish").and_then(Value::as_str).map(str::to_string))
        .unwrap_or_default();
    if typ == "assistant" { finish != "stop" && finish != "error" }
    else if typ == "user" { now_ms().saturating_sub(created as u128) < 15000 }
    else { false }
}

/// Live OpenCode sessions live in SQLite: session_v2 for identity/clock,
/// session_message for tool parts embedded in `data.content`.
fn sync_opencode_db(state: &mut AgentState) {
    if state.oc_db.is_none() {
        let path = opencode_db_path();
        state.oc_db = Connection::open_with_flags(&path, OpenFlags::SQLITE_OPEN_READ_ONLY).ok();
        if let Some(conn) = &state.oc_db {
            state.oc_db_cursor = conn.query_row(
                "SELECT COALESCE(MAX(rowid), 0) FROM session_message", [], |r| r.get(0)
            ).unwrap_or(0);
        }
    }
    let (live, rows, work): (
        Vec<(String, String, String, i64, bool)>,
        Vec<(i64, String, String, String)>,
        HashMap<String, bool>
    ) = {
        let conn = match state.oc_db.as_ref() { Some(c) => c, None => return };
        let cutoff = now_ms().saturating_sub(5 * 60 * 1000) as i64;
        let mut live = Vec::new();
        if let Ok(mut stmt) = conn.prepare(
            "SELECT id, title, directory, time_updated, parent_id FROM session_v2 \
             WHERE time_updated > ?1 ORDER BY time_updated DESC LIMIT 64"
        ) {
            if let Ok(iter) = stmt.query_map(params![cutoff], |r| {
                Ok((
                    r.get::<_, String>(0)?,
                    r.get::<_, Option<String>>(1)?.unwrap_or_default(),
                    r.get::<_, Option<String>>(2)?.unwrap_or_default(),
                    r.get::<_, i64>(3)?,
                    r.get::<_, Option<String>>(4)?.is_some(),
                ))
            }) {
                for row in iter.flatten() { live.push(row); }
            }
        }
        if let Ok(env_id) = std::env::var("OPENCODE_SESSION_ID") {
            if !live.iter().any(|r| r.0 == env_id) {
                if let Ok(Some(row)) = conn.query_row(
                    "SELECT id, title, directory, time_updated, parent_id FROM session_v2 WHERE id = ?1",
                    params![env_id],
                    |r| Ok((
                        r.get::<_, String>(0)?,
                        r.get::<_, Option<String>>(1)?.unwrap_or_default(),
                        r.get::<_, Option<String>>(2)?.unwrap_or_default(),
                        r.get::<_, i64>(3)?,
                        r.get::<_, Option<String>>(4)?.is_some(),
                    )),
                ).optional() { live.push(row); }
            }
        }
        let mut work = HashMap::new();
        for r in &live {
            work.insert(session_id("opencode", &r.0), opencode_db_working(conn, &r.0));
        }
        let mut rows = Vec::new();
        if let Ok(mut stmt) = conn.prepare(
            "SELECT rowid, id, session_id, data FROM session_message WHERE rowid > ?1 ORDER BY rowid LIMIT 500"
        ) {
            if let Ok(iter) = stmt.query_map(params![state.oc_db_cursor], |r| {
                Ok((
                    r.get::<_, i64>(0)?,
                    r.get::<_, String>(1)?,
                    r.get::<_, String>(2)?,
                    r.get::<_, String>(3)?,
                ))
            }) {
                for row in iter.flatten() { rows.push(row); }
            }
        }
        (live, rows, work)
    };

    let mut to_close = Vec::new();
    for (raw, name, directory, updated, sub) in live {
        let id = session_id("opencode", &raw);
        let project = project_label(&directory);
        // Only an unfinished turn keeps a rival in the arena. An `idle`
        // message or `finish:"stop"` sends it away once the work is done.
        let is_work = work.get(&id).copied().unwrap_or(false);
        // A live turn is a real start; an idle session found at boot is not.
        ensure_session(state, &id, &raw, &name, &project, sub, "opencode", !is_work);
        if is_work { reopen_session(state, &id); }
        if let Some(s) = state.sessions.get_mut(&id) {
            s.updated_at = s.updated_at.max(updated as u128);
            s.last_seen = if is_work {
                Instant::now()
            } else {
                Instant::now() - Duration::from_millis(SESSION_IDLE_MS as u64 + 1)
            };
            if !is_work {
                // Unanswered tool ids must not keep a finished turn active
                // for the 10-minute pending window.
                s.pending.clear();
                if !s.ended { to_close.push(id.clone()); }
            }
        }
    }
    for id in to_close { close_session(state, &id, "stop"); }

    for (rowid, msg_id, sid_raw, data) in rows {
        state.oc_db_cursor = state.oc_db_cursor.max(rowid);
        if sid_raw.is_empty() { continue; }
        let id = session_id("opencode", &sid_raw);
        let j: Value = match serde_json::from_str(&data) { Ok(v) => v, Err(_) => continue };
        ensure_session(state, &id, &sid_raw, "", "", false, "opencode", false);
        let has_tool = j.get("content").and_then(Value::as_array)
            .map(|a| a.iter().any(|i| i.get("type").and_then(Value::as_str) == Some("tool")))
            .unwrap_or(false);
        if has_tool { reopen_session(state, &id); }

        if let Some(content) = j.get("content").and_then(Value::as_array) {
            for item in content {
                if item.get("type").and_then(Value::as_str) != Some("tool") { continue; }
                let call = item.get("id").and_then(Value::as_str).unwrap_or("").to_string();
                let tool = tool_label(item.get("name").and_then(Value::as_str).unwrap_or(""));
                let status = item.get("state").and_then(|s| s.get("status"))
                    .and_then(Value::as_str).unwrap_or("").to_lowercase();
                let (use_ev, result_ev, ok, name, sub) = {
                    let s = match state.sessions.get_mut(&id) { Some(s) => s, None => continue };
                    let mut use_ev = false;
                    let mut result_ev = false;
                    let mut ok = true;
                    if !call.is_empty() && !s.calls.contains(&call) {
                        s.calls.insert(call.clone());
                        s.pending.insert(call.clone());
                        s.last_seen = Instant::now();
                        use_ev = true;
                    }
                    if !call.is_empty() && s.pending.contains(&call)
                        && (status.contains("completed") || status.contains("error")
                            || status.contains("cancelled") || status.contains("failed")) {
                        ok = status.contains("completed");
                        s.tools += 1;
                        if !ok { s.faults += 1; }
                        s.pending.remove(&call);
                        s.last_seen = Instant::now();
                        result_ev = true;
                    }
                    (use_ev, result_ev, ok, s.name.clone(), s.sub)
                };
                if use_ev {
                    push_event(state, "tool.use", json!({
                        "tool": tool, "session": id, "name": name, "sub": sub, "source": "opencode"
                    }));
                }
                if result_ev {
                    push_event(state, "tool.result", json!({
                        "tool": tool, "ok": ok, "session": id, "name": name, "sub": sub, "source": "opencode"
                    }));
                }
            }
        }
        if let Some(out) = j.get("tokens").and_then(|t| t.get("output")).and_then(Value::as_u64) {
            handle_usage(state, &msg_id, &json!({ "output_tokens": out }), Some(&id));
        }
    }
}

// --- CODEX --------------------------------------------------------------
/// Existing rollouts are registered from their first line at boot (old lines
/// are never replayed). They appear as finished until a new turn reopens them.
fn sync_codex_sessions(state: &mut AgentState) {
    let mut paths = Vec::new();
    scan_dir(&codex_dir(), 4, "jsonl", &mut paths);
    let mut reg: HashMap<String, (String, String, String)> = HashMap::new();
    for p in paths {
        let first = {
            let f = match File::open(&p) { Ok(f) => f, Err(_) => continue };
            let mut reader = BufReader::new(f);
            let mut line = String::new();
            match reader.read_line(&mut line) { Ok(_) => line, Err(_) => continue }
        };
        let rec: Value = match serde_json::from_str(first.trim()) { Ok(v) => v, Err(_) => continue };
        if rec.get("type").and_then(Value::as_str) != Some("session_meta") { continue; }
        let empty = Value::Null;
        let pl = rec.get("payload").unwrap_or(&empty);
        let raw = pl.get("id").and_then(Value::as_str).map(str::to_string)
            .unwrap_or_else(|| p.file_stem().and_then(|s| s.to_str()).unwrap_or("unknown").to_string());
        let id = session_id("codex", &raw);
        state.cx_meta.insert(p.clone(), id.clone());
        let project = pl.get("cwd").and_then(Value::as_str).map(project_label).unwrap_or_default();
        let tail: String = id.chars().skip(2).take(8).collect();
        let seg: String = project.rsplit('/').next().unwrap_or("codex").chars().take(16).collect();
        let name = format!("{}-{}", seg, tail);
        reg.insert(id, (raw, name, project));
    }
    for (id, (raw, name, project)) in &reg {
        let created = ensure_session(state, id, raw, name, project, false, "codex", true);
        if created {
            if let Some(s) = state.sessions.get_mut(id) {
                s.last_seen = Instant::now() - Duration::from_millis(SESSION_IDLE_MS as u64 + 1);
            }
        }
    }
    let ids: Vec<String> = state.sessions.keys().cloned().collect();
    for id in ids {
        if state.sessions.get(&id).map(|s| s.source.as_str()) != Some("codex") { continue; }
        if !reg.contains_key(&id) { close_session(state, &id, "closed"); }
    }
}

fn handle_codex_line(state: &mut AgentState, line: &str, filepath: &Path) {
    if !line.starts_with('{') { return; }
    let rec: Value = match serde_json::from_str(line) { Ok(v) => v, Err(_) => return };
    let empty = Value::Null;
    let pl = rec.get("payload").unwrap_or(&empty);
    let kind = rec.get("type").and_then(Value::as_str).unwrap_or("");

    if kind == "session_meta" {
        let raw = pl.get("id").and_then(Value::as_str).map(str::to_string)
            .unwrap_or_else(|| filepath.file_stem().and_then(|s| s.to_str()).unwrap_or("unknown").to_string());
        let id = session_id("codex", &raw);
        state.cx_meta.insert(filepath.to_path_buf(), id.clone());
        let project = pl.get("cwd").and_then(Value::as_str).map(project_label).unwrap_or_default();
        let tail: String = id.chars().skip(2).take(8).collect();
        let seg: String = project.rsplit('/').next().unwrap_or("codex").chars().take(16).collect();
        let name = format!("{}-{}", seg, tail);
        let created = ensure_session(state, &id, &raw, &name, &project, false, "codex", false);
        if created {
            if let Some(s) = state.sessions.get_mut(&id) {
                s.last_seen = Instant::now() - Duration::from_millis(SESSION_IDLE_MS as u64 + 1);
            }
        }
        return;
    }

    let id = state.cx_meta.get(filepath).cloned().unwrap_or_else(|| {
        session_id("codex", filepath.file_stem().and_then(|s| s.to_str()).unwrap_or("unknown"))
    });
    if !reopen_session(state, &id) { return; }

    if kind == "response_item" {
        let typ = pl.get("type").and_then(Value::as_str).unwrap_or("");
        if typ == "function_call" || typ == "custom_tool_call" {
            let call = pl.get("call_id").and_then(Value::as_str).unwrap_or("").to_string();
            let tool = tool_label(pl.get("name").and_then(Value::as_str).unwrap_or(""));
            state.cx_tools.insert(call.clone(), tool.clone());
            let (name, sub, inline_fail) = {
                let s = state.sessions.get_mut(&id).unwrap();
                s.calls.insert(call.clone());
                s.pending.insert(call.clone());
                let low = pl.get("status").and_then(Value::as_str).unwrap_or("").to_lowercase();
                let fail = typ == "custom_tool_call" && (low.contains("failed") || low.contains("error"));
                if fail { s.pending.remove(&call); s.tools += 1; s.faults += 1; }
                (s.name.clone(), s.sub, fail)
            };
            push_event(state, "tool.use", json!({
                "tool": tool, "session": id, "name": name, "sub": sub, "source": "codex"
            }));
            if inline_fail {
                push_event(state, "tool.result", json!({
                    "tool": tool, "ok": false, "session": id, "name": name, "sub": sub, "source": "codex"
                }));
            }
            return;
        }
        if typ == "function_call_output" || typ == "custom_tool_call_output" {
            let call = pl.get("call_id").and_then(Value::as_str).unwrap_or("").to_string();
            let tool = state.cx_tools.remove(&call).unwrap_or_else(|| "tool".into());
            let emit = match state.sessions.get_mut(&id) {
                Some(s) if s.pending.contains(&call) => {
                    s.pending.remove(&call); s.tools += 1; true
                }
                _ => false,
            };
            if emit {
                let name = state.sessions.get(&id).map(|s| s.name.clone()).unwrap_or_default();
                let sub = state.sessions.get(&id).map(|s| s.sub).unwrap_or(false);
                push_event(state, "tool.result", json!({
                    "tool": tool, "ok": true, "session": id, "name": name, "sub": sub, "source": "codex"
                }));
            }
        }
        return;
    }

    if kind == "event_msg" {
        let typ = pl.get("type").and_then(Value::as_str).unwrap_or("");
        if typ == "token_count" {
            if let Some(total) = pl.get("info")
                .and_then(|i| i.get("total_token_usage"))
                .and_then(|t| t.get("output_tokens")).and_then(Value::as_u64) {
                handle_usage(state, &id, &json!({ "output_tokens": total }), None);
            }
            return;
        }
        if typ == "task_complete" { close_session(state, &id, "complete"); return; }
        if typ == "turn_aborted" {
            close_session(state, &id, pl.get("reason").and_then(Value::as_str).unwrap_or("aborted"));
        }
    }
}

/// File-based providers go idle once their files stop moving. Claude keeps
/// its own registry-driven clock.
fn sweep_idle(state: &mut AgentState) {
    let now = Instant::now();
    let ids: Vec<String> = state.sessions.iter()
        .filter(|(_, s)| {
            if s.source == "claude" || s.ended { return false; }
            let quiet = now.duration_since(s.last_seen).as_millis();
            quiet >= SESSION_IDLE_MS && (s.pending.is_empty() || quiet >= PENDING_MAX_MS)
        })
        .map(|(id, _)| id.clone()).collect();
    for id in ids { close_session(state, &id, "idle"); }
}

fn poll(state: &mut AgentState) {
    sync_registry(state);
    sweep_idle(state);

    let mut claude_lines = Vec::new();
    {
        let files = &mut state.files;
        read_new_lines(&projects_dir(), 1, files, |line, path| {
            claude_lines.push((line.to_string(), path.to_path_buf()));
        });
    }
    for (line, path) in claude_lines { handle_line(state, &line, &path); }

    sync_opencode_sessions(state);
    poll_opencode_parts(state);
    poll_opencode_messages(state);
    sync_opencode_db(state);
    sync_codex_sessions(state);

    let mut codex_lines = Vec::new();
    {
        let files = &mut state.cx_files;
        read_new_lines(&codex_dir(), 4, files, |line, path| {
            codex_lines.push((line.to_string(), path.to_path_buf()));
        });
    }
    for (line, path) in codex_lines { handle_codex_line(state, &line, &path); }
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
            "source": sess.source,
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
        assert_eq!(s.token_totals.get("c:test-123"), Some(&42));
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
        assert!(s.sessions["c:grep-1"].pending.contains("tu_9"));
        handle_line(&mut s, r#"{"type":"user","sessionId":"grep-1","message":{"role":"user","content":[{"type":"tool_result","tool_use_id":"tu_9"}]}}"#, &path);
        assert!(s.sessions["c:grep-1"].pending.is_empty());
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
        let empty_opencode = dir.join("empty-opencode");
        std::fs::create_dir_all(&empty_opencode).unwrap();
        let empty_codex = dir.join("empty-codex");
        std::fs::create_dir_all(&empty_codex).unwrap();
        std::env::set_var("CLAUDE_PROJECTS_DIR", &dir);
        std::env::set_var("CLAUDE_SESSIONS_DIR", &empty_sessions);
        std::env::set_var("OPENCODE_STORAGE_DIR", &empty_opencode);
        std::env::set_var("CODEX_SESSIONS_DIR", &empty_codex);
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
        std::env::remove_var("OPENCODE_STORAGE_DIR");
        std::env::remove_var("CODEX_SESSIONS_DIR");
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn opencode_parts_emit_metadata_only() {
        let mut s = AgentState::default();
        let part = json!({
            "type": "tool", "sessionID": "ses_test01", "callID": "call_1", "tool": "bash",
            "state": {
                "status": "completed",
                "input": { "SECRET": "leaked-value" },
                "output": "SECRET RESULT BODY"
            }
        });
        handle_opencode_part(&mut s, &part, true);
        let dump = serde_json::to_string(&s.queue).unwrap();
        assert!(!dump.contains("leaked-value"), "tool input leaked");
        assert!(!dump.contains("SECRET RESULT BODY"), "tool output leaked");
        assert_eq!(s.queue.len(), 3, "start + use + result");
        assert_eq!(s.queue[0]["data"]["source"], "opencode");
        assert_eq!(s.queue[1]["data"]["tool"], "Bash");
        assert_eq!(s.queue[2]["data"]["ok"], true);
        // A part file rewritten with the same call must not emit twice.
        handle_opencode_part(&mut s, &part, true);
        assert_eq!(s.queue.len(), 3, "one result per call");
    }

    #[test]
    fn opencode_turn_completion_signal() {
        let dir = std::env::temp_dir().join(format!("slither-oc-test-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join("opencode.db");
        {
            let conn = Connection::open(&path).unwrap();
            conn.execute_batch("CREATE TABLE session_message (session_id TEXT, type TEXT, time_created INTEGER, data TEXT);").unwrap();
            conn.execute(
                "INSERT INTO session_message (session_id, type, time_created, data) VALUES ('s1', 'assistant', ?1, ?2)",
                params![now_ms() as i64, r#"{"content":[],"finish":"tool-calls"}"#],
            ).unwrap();
        }
        let conn = Connection::open_with_flags(&path, OpenFlags::SQLITE_OPEN_READ_ONLY).unwrap();
        assert!(opencode_db_working(&conn, "s1"), "tool-calls turn is still working");
        {
            let writer = Connection::open(&path).unwrap();
            writer.execute(
                "INSERT INTO session_message (session_id, type, time_created, data) VALUES ('s1', 'idle', ?1, ?2)",
                params![now_ms() as i64, "{}"],
            ).unwrap();
        }
        assert!(!opencode_db_working(&conn, "s1"), "idle message ends the turn");
        {
            let writer = Connection::open(&path).unwrap();
            writer.execute(
                "INSERT INTO session_message (session_id, type, time_created, data) VALUES ('s1', 'assistant', ?1, ?2)",
                params![now_ms() as i64, r#"{"content":[],"finish":"stop"}"#],
            ).unwrap();
        }
        assert!(!opencode_db_working(&conn, "s1"), "finish:stop ends the turn");
        drop(conn);
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn finished_opencode_turn_closes_and_reopens() {
        let dir = std::env::temp_dir().join(format!("slither-oc-flow-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join("opencode.db");
        {
            let conn = Connection::open(&path).unwrap();
            conn.execute_batch(
                "CREATE TABLE session_v2 (id TEXT, title TEXT, directory TEXT, time_updated INTEGER, parent_id TEXT);
                 CREATE TABLE session_message (session_id TEXT, type TEXT, time_created INTEGER, data TEXT);"
            ).unwrap();
            conn.execute(
                "INSERT INTO session_v2 VALUES ('ses_flow1', 'Flow', 'D:/work/demo', ?1, NULL)",
                params![now_ms() as i64],
            ).unwrap();
            conn.execute(
                "INSERT INTO session_message VALUES ('ses_flow1', 'assistant', ?1, '{\"content\":[],\"finish\":\"stop\"}')",
                params![now_ms() as i64],
            ).unwrap();
        }
        std::env::set_var("OPENCODE_DB_PATH", &path);
        let mut s = AgentState::default();
        sync_opencode_db(&mut s);
        let id = session_id("opencode", "ses_flow1");
        assert!(s.sessions[&id].ended, "finished turn must close the session");
        assert!(s.queue.iter().any(|e| e["type"] == "session.end"), "session.end emitted");

        {
            let conn = Connection::open(&path).unwrap();
            conn.execute(
                "INSERT INTO session_message VALUES ('ses_flow1', 'assistant', ?1, '{\"content\":[],\"finish\":\"tool-calls\"}')",
                params![now_ms() as i64],
            ).unwrap();
        }
        sync_opencode_db(&mut s);
        assert!(!s.sessions[&id].ended, "new turn reopens the session");
        std::env::remove_var("OPENCODE_DB_PATH");
        drop(s);
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn codex_rollout_emits_provider_events() {
        let mut s = AgentState::default();
        let path = PathBuf::from("rollout-2026-12-02T10-00-00-019cc8f2.jsonl");
        let lines = [
            r#"{"type":"session_meta","payload":{"id":"019cc8f2-7dde-77f0","cwd":"D:/work/slither","timestamp":"2026-12-02T10:00:00Z"}}"#,
            r#"{"type":"response_item","payload":{"type":"function_call","name":"exec_command","call_id":"c1","arguments":{"SECRET":"leaked-value"}}}"#,
            r#"{"type":"response_item","payload":{"type":"function_call_output","call_id":"c1","output":"SECRET RESULT BODY"}}"#,
            r#"{"type":"event_msg","payload":{"type":"token_count","info":{"total_token_usage":{"output_tokens":42}}}}"#,
            r#"{"type":"event_msg","payload":{"type":"task_complete","turn_id":"t1"}}"#,
        ];
        for line in lines { handle_codex_line(&mut s, line, &path); }
        let dump = serde_json::to_string(&s.queue).unwrap();
        assert!(!dump.contains("leaked-value"), "tool arguments leaked");
        assert!(!dump.contains("SECRET RESULT BODY"), "tool output leaked");
        let id = session_id("codex", "019cc8f2-7dde-77f0");
        assert_eq!(s.sessions[&id].source, "codex");
        let tools: Vec<&str> = s.queue.iter()
            .filter(|e| e["type"] == "tool.use")
            .map(|e| e["data"]["tool"].as_str().unwrap_or(""))
            .collect();
        assert_eq!(tools, vec!["Bash"]);
        assert!(s.queue.iter().any(|e| {
            e["type"] == "session.end" && e["data"]["reason"] == "complete"
        }), "task_complete closes the session");
    }

    #[test]
    fn reopened_session_can_finish_again() {
        let mut s = AgentState::default();
        let path = PathBuf::from("rollout-cycle.jsonl");
        let id = session_id("codex", "cycle-01");
        handle_codex_line(&mut s,
            r#"{"type":"session_meta","payload":{"id":"cycle-01","cwd":"D:/work/demo"}}"#, &path);
        handle_codex_line(&mut s,
            r#"{"type":"event_msg","payload":{"type":"task_complete"}}"#, &path);
        assert!(s.sessions[&id].ended, "first turn closes the session");

        handle_codex_line(&mut s,
            r#"{"type":"response_item","payload":{"type":"function_call","name":"bash","call_id":"c1"}}"#, &path);
        assert!(!s.sessions[&id].ended, "new work reopens the session");

        handle_codex_line(&mut s,
            r#"{"type":"event_msg","payload":{"type":"task_complete"}}"#, &path);
        assert!(s.sessions[&id].ended, "second turn closes the session again");
        let ends = s.queue.iter().filter(|e| e["type"] == "session.end").count();
        assert_eq!(ends, 2, "each completed turn emits its own session.end");
    }
}
