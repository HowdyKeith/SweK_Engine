// FILE: ai-bridge/server.js

// v3522 -- THE FIRST THING THIS PROCESS DOES IS SAY IT STARTED, AND IT SAYS SO SOMEWHERE THE OTHER PROCESS CAN
// READ. A successor that dies before listen leaves no [bridge] line, no window anybody reads (the silent update
// opens it MINIMISED) and nothing on disk -- so from the surviving old server it is indistinguishable from a
// launcher that never ran. This line is what tells those two apart, and it is first because the case it exists
// for is a process that does not get any further. See ai-bridge/bootTrace.js.
try {
    require("./bootTrace.js").record("boot", {
        root: require("path").join(__dirname, ".."),
        port: parseInt(process.env.PORT, 10) || 8787,
        argv0: process.argv[1] || null,
    });
} catch {}
// VERSION: v3 - HTTP POST INGEST + WS BROADCAST + STATIC FILE SERVING
//
// v1129 — keep-running safety net. A single feature throwing (often a Node API
// Bun doesn't implement) used to terminate the whole bridge and close the startup
// window. These handlers log and continue so the engine stays up with whatever
// features DO work. Synchronous failures inside a request are already isolated by
// the per-route try/catch; this catches the stragglers.
process.on("uncaughtException", (e) => { try { if (e && (e.code === "EADDRINUSE" || /EADDRINUSE|address already in use|port 8787 in use/i.test((e && e.message) || ""))) { console.error("\n[bridge] PORT 8787 is ALREADY IN USE — another engine/ai-bridge instance is still running.\n[bridge] Free it (Windows):  netstat -ano | findstr :8787   then   taskkill /PID <pid> /F   — or close the other window. Then relaunch.\n"); process.exit(1); } if (e && e.code === "MODULE_NOT_FOUND") {
    // v2212 -- A DEPENDENCY YOU CANNOT LOAD IS NOT SOMETHING TO CONTINUE FROM. This handler used to print
    // "continuing" and then the process fell off the end of the file with nothing left to run: it exited
    // ZERO, immediately, silently. START_NODE_Engine.bat runs `node server.js` in the FOREGROUND, so the
    // window closed with the message still in it, and the only thing left alive was the GPU Brain, which is
    // Deno and needs none of this. "The engine exits immediately, leaving only the brain" was that.
    //
    // `node_modules` is not in the shipped zip. The launcher borrows one from a sibling EngineProject_v*
    // folder or runs `npm install`; when there is no sibling and the install did not happen, `ws` is missing
    // and the bridge cannot start.
    const m = /Cannot find module '([^']+)'/.exec((e && e.message) || "");
    console.error("\n[bridge] CANNOT START: a required module is missing" + (m ? ": " + m[1] : "") + ".");
    console.error("[bridge] `node_modules` is not shipped in the zip. From WebGLEngine\\ai-bridge, run:");
    console.error("[bridge]     npm install");
    console.error("[bridge] ...then relaunch. (If npm has no network, copy `node_modules` from an older EngineProject_v* folder.)\n");
    process.exit(1);
}
console.error("[bridge] uncaughtException (continuing):", (e && e.code ? "[" + e.code + "] " : ""), (e && e.stack) || e); } catch {} });
process.on("unhandledRejection", (e) => { try { console.error("[bridge] unhandledRejection (continuing):", (e && (e.stack || e.message)) || e); } catch {} });
//
// v1148 — QUIET console mode (START_BUN.bat sets QUIET=1). Keeps the DOS window to
// critical lines only: console.warn/error always pass; routine console.log info is
// dropped unless it matches the keep-list (the "up on :8787" confirmation, the LAN
// URLs, the active RGB backend, error-ish words). The browser console is unaffected,
// and Bun's own panic prints from the runtime — so crashes are never hidden.
if (process.env.QUIET === "1") {
    const _qlog = console.log.bind(console);
    const KEEP_RE = /error|fail|panic|crash|fatal|EADDRINUSE|exception|unable|cannot|\[relay\] (HTTP\+WS|LAN access)|Starting ai-bridge/i;
    console.log = (...a) => { try { if (KEEP_RE.test(a.join(" "))) _qlog(...a); } catch { _qlog(...a); } };
}
// v1276 — capture console output into a ring buffer + live SSE stream, so the lean
// server-mode page (server.html) can show live debug (like watching the listener
// console). Independent of QUIET: stdout stays quiet, the web console sees it all.
const SYS_LOG = []; const SYS_LOG_MAX = 600; const sysLogClients = new Set();
let _lastConsoleHit = 0;   // v2330 -- last time a browser fetched server.html; a tab that's loading but hasn't yet opened its SSE still counts as "a tab is here", so the no-tab auto-open won't fire a duplicate on a slow paint.
function sysLogPush(level, args){
    let msg; try { msg = args.map(x => (typeof x === "string" ? x : (() => { try { return JSON.stringify(x); } catch { return String(x); } })())).join(" "); } catch { msg = String(args); }
    const line = { t: Date.now(), level, msg: String(msg).slice(0, 2000) };
    SYS_LOG.push(line); if (SYS_LOG.length > SYS_LOG_MAX) SYS_LOG.shift();
    const payload = "data: " + JSON.stringify(line) + "\n\n";
    for (const res of sysLogClients) { try { res.write(payload); } catch {} }
}
let _origConsole = null;
(function wrapConsole(){
    const o = { log: console.log.bind(console), warn: console.warn.bind(console), error: console.error.bind(console) };
    _origConsole = o;
    console.log = (...a) => { sysLogPush("log", a); o.log(...a); };
    console.warn = (...a) => { sysLogPush("warn", a); o.warn(...a); };
    console.error = (...a) => { sysLogPush("error", a); o.error(...a); };
})();
// v1854 — debugLog: for low-value, repetitive lines (e.g. gossip re-learning + rejecting the same
// non-LAN IP every cycle). Tagged level "debug" so the Server-console log view hides it unless the
// user ticks "Deep Debug". Still prints to the real terminal (the unwrapped console) so nothing is
// lost there, but it's pushed to the stream ONCE at debug level (not also as a normal "log" line).
function debugLog(...a){ try { sysLogPush("debug", a); } catch {} try { if (_kpopAlive()) { _kpopConsole(a.map(x => typeof x === "string" ? x : (() => { try { return JSON.stringify(x); } catch { return String(x); } })()).join(" ")); if (process.env.SWEK_QUIET_WHEN_KPOP === "1") return; } } catch {} try { (_origConsole || console).log(...a); } catch {} }
// v1174 — VERBOSE start gate. By default the DOS window shows only critical lines;
// non-critical noise (e.g. missing-asset 404s from stale prefs / unshipped packs)
// is still recorded in debug.log but kept OFF the console. Set VERBOSE=1 (or
// DEBUG_START=verbose) to surface it all.
const VERBOSE = process.env.VERBOSE === "1" || /verbose/i.test(process.env.DEBUG_START || "");
//
// VBA's modBridge.bas POSTs voxel events to http://localhost:8787/voxel-update.
// JS's RelayClient subscribes via ws://localhost:8787 and applies the events
// to the voxel world. This server is the relay between them.
//
// v3 also serves the engine's static files (index.html, all .js modules,
// shaders, GPU_Assets/, etc.) on the same port. Open http://localhost:8787/
// in a browser and the page loads — no second server needed. Same-origin
// means the WebSocket connection has zero CORS friction.
//
// Why a relay? Because the browser can't host a TCP listener for VBA to
// POST to. So VBA hits a tiny Node process; the Node process echoes to
// every connected WebSocket client. Single port, three roles now:
//   1. Static file server (GET, anything not /health or /voxel-update)
//   2. VBA POST ingest (POST /voxel-update)
//   3. WebSocket broadcast (ws upgrade)
//
// Run:
//     cd ai-bridge
//     npm install
//     node server.js
//
// Then: open http://localhost:8787/ in a browser. That's it.

const http = require("http");
const fs   = require("fs");
const net  = require("net");                  // Round 97 — KPop pipe writes
const path = require("path");
// v2759 -- ws is declared in package.json, but a FRESH machine with no `npm install` has no
// node_modules, and an unguarded require here crashed the whole server on boot (exit 1, no output) --
// so the fresh-machine path never even reached the [mdns] advice. Guard it like mdns already is: the
// server boots in a degraded mode (no live WebSocket push) and says how to enable it. wss becomes a
// null-object below so every `wss.clients` site stays safe.
let WebSocketServer = null;
try { WebSocketServer = require("ws").WebSocketServer; }
catch (e) { console.warn("[ws] websocket support disabled -- run `npm install ws` in ai-bridge/ to enable live updates"); }

// v845 — Twitch IRC chat client. Single global instance; connection
// configured at runtime via POST /twitch/connect. See twitchClient.js
// for setup instructions (OAuth token + scopes).
const { TwitchClient } = require("./twitchClient.js");
const updateManifest = require("./updateManifest.js");   // v923 — update-checker
const twitchClient = new TwitchClient();

// v1046 — Twitch EventSub (follows / subs / cheers / raids / went-live) over
// the WebSocket transport, plus a chat-commands bridge. EventSub events and
// "!cmd" chat lines are broadcast to every engine client; the engine turns
// them into toasts and (for commands) world actions.
const { TwitchEventSub } = require("./twitchEventSub.js");
const twitchEventSub = new TwitchEventSub();
const { DiscordVoice } = require("./discordVoice.js");
const discordVoice = new DiscordVoice();
let discordVoiceMirror = false;   // v1050 — mirror the avatar's TTS into the joined voice channel
let twitchChatCommandsEnabled = false;   // opt-in: chat can't drive the world until you turn this on
twitchClient.onMessage((entry) => {
    if (!twitchChatCommandsEnabled) return;
    const m = /^!(\w{1,24})(?:\s+(.{0,80}))?$/.exec(String(entry.message || "").trim());
    if (!m) return;
    try { broadcastAll({ type: "twitch:command", cmd: m[1].toLowerCase(), args: (m[2] || "").trim(), user: entry.nick }); } catch {}
});

const PORT = parseInt(process.env.PORT, 10) || 8787;   // v1238 — honor PORT env (e.g. run Node on 8788 alongside Bun on 8787)

// v521 — optional HTTPS/WSS. Phones need a SECURE CONTEXT for the camera
// (getUserMedia) and iOS gyroscope, neither of which work over plain http to a
// LAN IP. Set HTTPS=1 to serve over TLS. Cert resolution: certs/key.pem +
// certs/cert.pem if present, else auto-generate via the `selfsigned` package
// (added to deps) and cache them. Falls back to HTTP if no cert is available.
const https = require("https");

// ---- Optional MQTT mirror (opt-in via env) -------------------------------
// Set KPOP_MQTT to a broker URL to mirror every relayed event to MQTT:
//   mqtt://localhost:1883            plain
//   mqtts://host:8883                TLS (set KPOP_MQTT_CA to a CA file, or
//                                    KPOP_MQTT_INSECURE=1 for self-signed)
// Optional: KPOP_MQTT_TOPIC (default kpop/engine), KPOP_MQTT_USER, KPOP_MQTT_PASS.
// Off by default; the `mqtt` package is only require()'d when KPOP_MQTT is set,
// so a missing dependency never affects normal operation.
const MQTT_URL   = (process.env.KPOP_MQTT || "").trim();
const MQTT_TOPIC = (process.env.KPOP_MQTT_TOPIC || "kpop/engine").trim();
let mqttClient = null;
function initMqttMirror() {
    if (!MQTT_URL) return;
    let mqtt;
    try { mqtt = require("mqtt"); }
    catch { console.log("[mqtt] KPOP_MQTT is set but the 'mqtt' package isn't installed — run: npm install mqtt"); return; }
    const opts = { reconnectPeriod: 5000, connectTimeout: 8000 };
    if (process.env.KPOP_MQTT_USER) opts.username = process.env.KPOP_MQTT_USER;
    if (process.env.KPOP_MQTT_PASS) opts.password = process.env.KPOP_MQTT_PASS;
    if (MQTT_URL.startsWith("mqtts://")) {
        if (process.env.KPOP_MQTT_CA) {
            try { opts.ca = fs.readFileSync(process.env.KPOP_MQTT_CA); }
            catch (e) { console.log(`[mqtt] CA read failed (${e.message}) — continuing without it`); }
        }
        if ((process.env.KPOP_MQTT_INSECURE || "").trim() === "1") opts.rejectUnauthorized = false;
    }
    try {
        mqttClient = mqtt.connect(MQTT_URL, opts);
        mqttClient.on("connect", () => console.log(`[mqtt] connected ${MQTT_URL} -> publishing relayed events to '${MQTT_TOPIC}'`));
        mqttClient.on("error",   (e) => console.log(`[mqtt] error: ${e.message}`));
    } catch (e) {
        console.log(`[mqtt] connect failed: ${e.message}`);
        mqttClient = null;
    }
}
function mqttMirror(msg) {
    if (!mqttClient || !mqttClient.connected) return;
    try { mqttClient.publish(MQTT_TOPIC, JSON.stringify(msg)); } catch {}
}
// --- v937 — TvOverlay push (engine → bridge → TV; no VBA, no broker). The
// engine POSTs /tv/notify to this bridge and we forward it to the TvOverlay
// REST API at TV_OVERLAY_URL (e.g. http://192.168.11.50:5678). No-op if unset.
const TV_OVERLAY_URL = (process.env.TV_OVERLAY_URL || "").trim().replace(/\/+$/, "");
const TV_MQTT_TOPIC = (process.env.TV_MQTT_TOPIC || "").trim();   // topic TvOverlay subscribes to for commands (find via broker sniff / VBA broker subscribe log)
function tvOverlayPost(pathName, bodyObj, cb) {
    if (!TV_OVERLAY_URL) { if (cb) cb(new Error("TV_OVERLAY_URL not set")); return; }
    let u;
    try { u = new URL(TV_OVERLAY_URL + pathName); }
    catch (e) { if (cb) cb(e); return; }
    const body = Buffer.from(JSON.stringify(bodyObj || {}));
    const mod = u.protocol === "https:" ? require("https") : http;
    const reqOut = mod.request({
        hostname: u.hostname,
        port: u.port || (u.protocol === "https:" ? 443 : 80),
        path: u.pathname,
        method: "POST",
        headers: { "Content-Type": "application/json", "Content-Length": body.length },
    }, (resp) => { resp.resume(); if (cb) cb(null, resp.statusCode); });
    reqOut.on("error", (e) => { console.log(`[tvoverlay] POST ${pathName} failed: ${e.message}`); if (cb) cb(e); });
    reqOut.write(body); reqOut.end();
}
function tvNotifyBody(m) {
    const b = {};
    // Full TvOverlay field set (notify + fixed): pass through whatever the caller sends.
    const passStr = ["id", "title", "message", "source", "image", "video",
        "largeIcon", "smallIcon", "smallIconColor", "corner", "icon", "iconColor",
        "messageColor", "borderColor", "backgroundColor", "shape"];
    for (const k of passStr) if (m[k] != null) b[k] = String(m[k]);
    if (m.duration != null)   b.duration = Number(m.duration);
    if (m.expiration != null) b.expiration = m.expiration;   // epoch int, "1y2w3d", or seconds
    if (m.visible != null)    b.visible = !!m.visible;
    return b;
}
function tvMqttPublish(topic, bodyObj, cb) {
    const t = topic || TV_MQTT_TOPIC;
    if (!t) { if (cb) cb(new Error("TV_MQTT_TOPIC not set")); return; }
    if (!mqttClient || !mqttClient.connected) { if (cb) cb(new Error("MQTT broker not connected (set KPOP_MQTT)")); return; }
    try { mqttClient.publish(t, JSON.stringify(bodyObj || {}), {}, (err) => { if (cb) cb(err || null); }); }
    catch (e) { if (cb) cb(e); }
}
// --- v939 — Tasker dispatch (engine → bridge → Tasker on phone/Android VM).
// Stateless: the engine sends transport + creds + command; we relay. Supports the
// Tasker HTTP Request Server (LAN), Join, AutoRemote (cloud), and MQTT.
function httpJson(urlStr, method, bodyObj, cb) {
    let u;
    try { u = new URL(urlStr); } catch (e) { return cb(e); }
    const mod = u.protocol === "https:" ? require("https") : http;
    const body = bodyObj != null ? Buffer.from(JSON.stringify(bodyObj)) : null;
    const headers = {};
    if (body) { headers["Content-Type"] = "application/json"; headers["Content-Length"] = body.length; }
    const reqOut = mod.request({
        hostname: u.hostname,
        port: u.port || (u.protocol === "https:" ? 443 : 80),
        path: u.pathname + (u.search || ""),
        method, headers,
    }, (resp) => { let d = ""; resp.on("data", c => d += c); resp.on("end", () => cb(null, resp.statusCode, d)); });
    reqOut.on("error", (e) => cb(e));
    if (body) reqOut.write(body);
    reqOut.end();
}
// v1555 - normalize a peer reference (full url, or bare ip[:port]) to an origin.
// A bare IP gets this engine's port appended so peers on the default 8787 just work.
function _peerBase(u) {
    u = String(u || "").trim().replace(/\/+$/, "");
    if (!u) return "";
    if (!/^https?:\/\//i.test(u)) u = "http://" + u;
    try { const x = new URL(u); if (!x.port) x.port = String(PORT); return x.origin; } catch { return ""; }
}
// v1555 - fetch JSON from a peer's own (ungated) routes with a hard timeout, so an
// unreachable peer can't hang the proxy. Returns parsed JSON or {ok:false,unreachable}.
function _peerJSON(base, pathPart, method, body, timeoutMs) {
    return new Promise((resolve) => {
        let u; try { u = new URL(base + pathPart); } catch (e) { resolve({ ok: false, error: "bad peer url" }); return; }
        const mod = u.protocol === "https:" ? require("https") : http;
        const payload = body != null ? Buffer.from(JSON.stringify(body)) : null;
        const headers = {}; if (payload) { headers["Content-Type"] = "application/json"; headers["Content-Length"] = payload.length; }
        let done = false; const fin = (v) => { if (!done) { done = true; resolve(v); } };
        const rq = mod.request({ hostname: u.hostname, port: u.port || (u.protocol === "https:" ? 443 : 80), path: u.pathname + (u.search || ""), method: method || "GET", headers }, (resp) => {
            let d = ""; resp.on("data", c => d += c); resp.on("end", () => { try { fin(JSON.parse(d || "{}")); } catch { fin({ ok: false, error: "bad json from peer", raw: String(d).slice(0, 160) }); } });
        });
        rq.on("error", (e) => fin({ ok: false, error: String((e && e.message) || e), unreachable: true }));
        rq.setTimeout(timeoutMs || 3500, () => { try { rq.destroy(); } catch {} fin({ ok: false, error: "peer timed out", unreachable: true }); });
        if (payload) rq.write(payload); rq.end();
    });
}
// v1555 - a peer is "running Home Assistant" if a VMware image whose name/path looks
// like HA is in its running list. Heuristic (name match) - flagged as such in the UI.
const _HA_NAME_RE = /home.?assist|haos|\bhass?\b/i;
function taskerDispatch(m, cb) {
    const transport = String(m.transport || "tasker_http");
    const command = String(m.command || m.message || "");
    const params = (m.params && typeof m.params === "object") ? m.params : {};
    if (transport === "tasker_http") {
        if (!m.httpUrl) return cb(new Error("no Tasker HTTP URL set"));
        httpJson(m.httpUrl, "POST", { command, params }, cb);
    } else if (transport === "join") {
        if (!m.joinKey || !m.joinDevice) return cb(new Error("Join needs joinKey + joinDevice"));
        const u = "https://joinjoaomgcd.appspot.com/_ah/api/messaging/v1/sendPush"
            + "?apikey=" + encodeURIComponent(m.joinKey)
            + "&deviceId=" + encodeURIComponent(m.joinDevice)
            + "&text=" + encodeURIComponent(command)
            + (m.title ? "&title=" + encodeURIComponent(m.title) : "");
        httpJson(u, "GET", null, cb);
    } else if (transport === "autoremote") {
        if (!m.autoremoteKey) return cb(new Error("AutoRemote needs autoremoteKey"));
        let msg = command;
        const ps = Object.values(params);
        if (ps.length) msg += "=:=" + ps.join("=:=");
        const u = "https://autoremotejoaomgcd.appspot.com/sendmessage?key="
            + encodeURIComponent(m.autoremoteKey) + "&message=" + encodeURIComponent(msg);
        httpJson(u, "GET", null, cb);
    } else if (transport === "mqtt") {
        const topic = m.mqttTopic || "";
        if (!topic) return cb(new Error("no MQTT topic set"));
        if (!mqttClient || !mqttClient.connected) return cb(new Error("MQTT not connected (set KPOP_MQTT)"));
        try { mqttClient.publish(topic, JSON.stringify({ command, params })); cb(null, 0); }
        catch (e) { cb(e); }
    } else {
        cb(new Error("unknown transport: " + transport));
    }
}
// v940 — Tasker R2 state (config + macro registry), cached + persisted so the
// PHONE can fire macros by id (it has no copy of the PC's localStorage). The PC
// pushes config+macros via POST /tasker/config; phone reads GET /tasker/state
// and fires POST /tasker/fire {id}.
const TASKER_STATE_FILE = path.join(__dirname, "tasker-state.json");
let taskerState = { config: {}, macros: [] };
try {
    if (fs.existsSync(TASKER_STATE_FILE)) {
        const j = JSON.parse(fs.readFileSync(TASKER_STATE_FILE, "utf8"));
        if (j && typeof j === "object") taskerState = { config: j.config || {}, macros: Array.isArray(j.macros) ? j.macros : [] };
    }
} catch {}
function saveTaskerState() {
    try { fs.writeFileSync(TASKER_STATE_FILE, JSON.stringify(taskerState)); return true; }
    catch { return false; }
}
// v948 — Generation scheduler queue. The BRIDGE holds the queue (persistent,
// any surface can add jobs); the PC ENGINE is the single drainer (it owns
// window.ai.generate, which makes a voxel asset via Gemini and auto-ingests it
// into the Universal Asset Library WITHOUT spawning — see main.js v800 wrap).
const GEN_QUEUE_FILE = path.join(__dirname, "gen-queue.json");
let genQueue = { paused: false, jobs: [], autoAvatar: false };
try {
    if (fs.existsSync(GEN_QUEUE_FILE)) {
        const j = JSON.parse(fs.readFileSync(GEN_QUEUE_FILE, "utf8"));
        if (j && typeof j === "object") genQueue = { paused: !!j.paused, jobs: Array.isArray(j.jobs) ? j.jobs : [], autoAvatar: !!j.autoAvatar };
    }
} catch (e) { console.warn("[gen-queue] load failed:", e.message); }
let _genJobSeq = genQueue.jobs.reduce((m, j) => Math.max(m, j._seq || 0), 0);
const GEN_STALE_MS = 5 * 60 * 1000;   // a 'running' job older than this is treated as an orphan and requeued
function saveGenQueue() {
    try { fs.writeFileSync(GEN_QUEUE_FILE, JSON.stringify(genQueue)); return true; }
    catch (e) { console.warn("[gen-queue] save failed:", e.message); return false; }
}
// v949 — spawn relay. A standalone library page (asset-library.html, possibly on
// a phone or the Android TV Device, or just another browser tab) can't reach
// window.spawnAssetFromLibrary inside the running engine, so it POSTs an asset id
// here; the engine polls /spawn/pending, which DRAINS this list, and spawns each.
// Drain semantics (not openUrl's latest-seq) so several quick spawns all arrive.
// Ephemeral on purpose — not persisted; a restart should not replay live spawns.
let spawnPending = [];
// v941 (R3) — INBOUND Tasker events (AutoNotification / AutoVoice / any Tasker task
// that POSTs /tasker/event). Ring buffer (cap 50), persisted. The engine polls
// GET /tasker/event and reacts on a new seq (mirrors the /open-url pattern).
const TASKER_EVENTS_FILE = path.join(__dirname, "tasker-events.json");
let taskerEvents = [];
try {
    if (fs.existsSync(TASKER_EVENTS_FILE)) {
        const j = JSON.parse(fs.readFileSync(TASKER_EVENTS_FILE, "utf8"));
        if (Array.isArray(j)) taskerEvents = j;
    }
} catch {}
let taskerEventSeq = taskerEvents.length ? (taskerEvents[taskerEvents.length - 1].seq || 0) : 0;
function pushTaskerEvent(ev) {
    taskerEventSeq++;
    const rec = {
        seq: taskerEventSeq,
        ts: Date.now(),
        kind:    ev && ev.kind    != null ? String(ev.kind)    : "event",
        command: ev && ev.command != null ? String(ev.command) : "",
        text:    ev && ev.text    != null ? String(ev.text)    : "",
        params:  (ev && ev.params && typeof ev.params === "object") ? ev.params : {},
        source:  ev && ev.source  != null ? String(ev.source)  : "",
        replyId: ev && ev.replyId != null ? String(ev.replyId) : "",   // v942 — round-trip correlation
    };
    taskerEvents.push(rec);
    if (taskerEvents.length > 50) taskerEvents = taskerEvents.slice(-50);
    try { fs.writeFileSync(TASKER_EVENTS_FILE, JSON.stringify(taskerEvents)); } catch {}
    return rec;
}
// v943 — Join direct push (engine→phone notification, distinct from triggering a
// Tasker command). Builds a Join sendPush URL; the route falls back to the
// Settings-configured Join creds when the body omits them.
function joinPushUrl(o) {
    const base = "https://joinjoaomgcd.appspot.com/_ah/api/messaging/v1/sendPush";
    const q = ["apikey=" + encodeURIComponent(o.apikey), "deviceId=" + encodeURIComponent(o.deviceId)];
    if (o.text)  q.push("text="  + encodeURIComponent(o.text));
    if (o.title) q.push("title=" + encodeURIComponent(o.title));
    if (o.url)   q.push("url="   + encodeURIComponent(o.url));
    if (o.icon)  q.push("icon="  + encodeURIComponent(o.icon));
    return base + "?" + q.join("&");
}
const USE_HTTPS = /^(1|true|yes|on)$/i.test(process.env.HTTPS || "");
function getCreds() {
    const dir = path.join(__dirname, "certs");
    const keyP = path.join(dir, "key.pem"), certP = path.join(dir, "cert.pem");
    try { if (fs.existsSync(keyP) && fs.existsSync(certP)) return { key: fs.readFileSync(keyP), cert: fs.readFileSync(certP) }; } catch {}
    try {
        const selfsigned = require("selfsigned");
        const pems = selfsigned.generate([{ name: "commonName", value: "voxelengine.local" }], { days: 3650, keySize: 2048 });
        try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(keyP, pems.private); fs.writeFileSync(certP, pems.cert); } catch {}
        console.log("[relay] generated a self-signed cert (ai-bridge/certs/)");
        return { key: pems.private, cert: pems.cert };
    } catch { return null; }
}

// Round 51 - VBA AI bridge state. The /bridge/* endpoints share this
// in-process object; directives queue here until VBA drains them on the
// next /bridge/game_tick, and latest VBA state is stored for /bridge/state
// dashboards. Lives in module scope so restarts wipe it (intentional;
// directives are ephemeral and shouldn't survive a server bounce).
const bridgeState = {
    latest: null,         // most recent game state from VBA
    lastTickMs: 0,
    totalTicks: 0,
    directives: [],       // FIFO; drained on game_tick
};

// Engine root = directory one level up from this file. That's the folder
// containing index.html, main.js, GPU_Assets/, etc.
const ENGINE_ROOT = path.resolve(__dirname, "..");

// v3271 -- boot timing, so "a huge pause" becomes a number. _bootAt is when this process started; _pageSettledAt
// is when server.html first asked for the data behind its CPU gauge, which is Keith's own definition of the page
// being fully loaded. Deferred startup work waits on the second, or on a 90s fallback if it never comes.
const _bootAt = Date.now();

// v3275 -- *** WHICH HANDLER IS SLOW, MEASURED FROM THE SIDE THAT KNOWS. ***
// Keith's browser said "pool has been FULL with 105 request(s) waiting for 20s" -- and 33 the boot before. The
// cap holds the line while THE LINE KEEPS GROWING, which is not a browser problem: no amount of queue discipline
// fixes a server that cannot answer for minutes. NOTHING MEASURED WHICH ROUTE WAS EATING THE TIME, so every
// round since v3265 has been treating the symptom.
//
// This times each request from arrival to response finish and reports the slow ones. THREE REFUSALS:
//   - ONE LINE PER ROUTE, not per request. A slow route hit forty times would otherwise bury its own evidence,
//     which is the failure that made the ERR_INSUFFICIENT_RESOURCES flood unreadable in the first place.
//   - THE THRESHOLD IS 750ms because a LAN request that takes most of a second is already the problem; a lower
//     bar would name every cold cache read and a higher one would miss the ones that add up.
//   - AND IT REPORTS THE WORST, NOT THE FIRST. The first slow hit is often a cold start; the worst is the one
//     worth fixing, and keeping only the maximum per route makes that distinction for free.
// v3277 -- *** THE SLOW TABLE PROVED WAITING, NOT SLOWNESS, AND COULD NOT SAY WAITING ON WHAT. ***
// Every entry Keith reported was a STATIC .js FILE served exactly once, and the top three finished within 35ms
// of each other: /engine/visitor-chat.js 980ms, favicon-inject 958ms, htmx 945ms. Three unrelated files ending
// together is not three slow reads -- IT IS THREE REQUESTS THAT ALL SAT BEHIND THE SAME THING. And NO API ROUTE
// APPEARED AT ALL: not /peer/list, not /system/stats, none of the ones the pollers hammer.
//
// Serving a small local file is single-digit milliseconds. When it takes 950, THE FILE IS NOT SLOW -- THE
// PROCESS COULD NOT GET TO IT. _timeRequest measures arrival to finish, which includes time queued behind the
// event loop, so it can prove a wait and never name its cause.
//
// *** EVENT-LOOP LAG NAMES IT. *** A timer set for 100ms that fires at 900ms means 800ms of synchronous work ran
// in between -- and WHEN it happened points at what was running: install_catalog reading 100 entries, mdns
// browsing 8 service types, go2rtc spawning, the SQLite store opening, the credential vault read. This is
// /sys/slow one level down: same move, same reason, and the fix stops being a guess.
//
// SAMPLED, NOT INSTRUMENTED. A 100ms interval that records its own overshoot costs nothing measurable and needs
// no hooks in anybody's handler -- and a profiler that changes what it profiles would be measuring itself, which
// this tree has now done twice (the census that matched itself, the gate that read its own warning).
// v3278 -- *** THE BLOCKS ARE PERIODIC AND EACH IS BIGGER THAN THE LAST. *** Keith's /sys/lag:
//   4s -> 3.9s blocked | 20s -> 14.4s | 44s -> 23.1s | 86s -> 42.0s | 163s -> 63.6s | 247s -> 83.0s
//   359s -> 106.6s | 498s -> 138.5s
//
// *** v3317 -- THE NUMBERS ABOVE DO NOT SAY WHAT THE PARAGRAPH BELOW SAID THEY SAID. *** Re-read arithmetically:
//
//     uptime   blocked   cumulative%   fraction of THAT window blocked
//        4s      3.9s        97.5%        --
//       20s     14.4s        72.0%        65.6%
//       44s     23.1s        52.5%        36.3%
//       86s     42.0s        48.8%        45.0%
//      163s     63.6s        39.0%        28.1%
//      247s     83.0s        33.6%        23.1%
//      359s    106.6s        29.7%        21.1%
//      498s    138.5s        27.8%        22.9%
//
// 138.5 SECONDS BLOCKED OUT OF 498 IS 27.8%, NOT 97%. The "487 seconds blocked out of ~500" and "dead ~97% of
// the time" below are the FIRST FOUR SECONDS' ratio applied to the whole run. The startup burst is real -- 97.5%
// blocked in the first 4s is a genuine and serious boot cost -- but it decays, and the per-window duty cycle
// SETTLES around 21-23% rather than climbing.
//
// AND THAT MATTERS FOR THE DIAGNOSIS, NOT JUST THE PROSE. "It never settles, it gets worse forever" is the
// signature of synchronous work over a collection that keeps growing: if per-cycle cost grew without bound the
// windowed fraction would RISE. IT FALLS AND THEN PLATEAUS. What this data actually shows is TWO separate
// problems that were being treated as one:
//     (1) A HEAVY STARTUP BURST -- the first seconds are almost entirely blocked. This is the boot-cost problem,
//         and it is what the sidecar contract (ai-bridge/bootSidecar.mjs) addresses.
//     (2) A PERSISTENT ~22% DUTY CYCLE from periodic callbacks. Steady, not growing. This is what the timer
//         blame below is for, and it is the one still unmeasured on the rig.
//
// The two unbounded collections in the tree were checked and are NOT large enough to explain either: a
// perf-ledger with 90,000 samples parses in 76ms and a submissions archive of 20,000 files walks in 37ms, both
// linear. They would each need to be a thousand times larger to matter, so the search should not start there.
//
// HONEST LIMITS ON THIS RE-READING: eight samples, one rig, one run, and cumulative counters rather than
// per-block durations. Individual blocks may well each be longer than the last -- the original claim -- while
// the duty cycle still falls, if the gaps grow too. What the data does NOT support is the conclusion drawn from
// it, that the process degrades without limit. /sys/lag names the offender by registration site and remains the
// measurement that would settle it.
// /server.html itself took 24 SECONDS to serve, which is consistent with either problem and distinguishes
// neither.
//
// GROWTH IS THE TELL. A slow boot task is slow once; work that grows every cycle is SYNCHRONOUS WORK OVER A
// COLLECTION THAT KEEPS GROWING. It never settles, it gets worse forever -- which is why the cap, the deferral
// and the poller guards all failed: they were rationing access to a process that stops answering for two
// minutes at a time.
//
// *** SO THE NEXT MEASUREMENT IS IDENTITY, NOT SIZE. *** setInterval is wrapped so every periodic callback is
// timed and, when it blocks, NAMED BY ITS OWN SOURCE LOCATION -- captured from a stack trace at REGISTRATION,
// not at fire time, because by the time it fires the stack is just the timer. One line per callback, worst-first,
// same discipline as /sys/slow.
//
// WRAPPING IS INSTRUMENTATION AND THAT IS A COST WORTH STATING: it adds a closure and a Date.now() per tick. At
// a hundred timers and one tick a second that is noise against a 138-second block, and A PROFILER THAT CANNOT
// SEE THE THING IT IS PROFILING IS WORTH LESS THAN ITS OVERHEAD.
const _timerBlame = new Map();
try {
    const _realSetInterval = global.setInterval;
    global.setInterval = function (fn, ms, ...rest) {
        // WHERE IT WAS REGISTERED. A callback named "tick" tells nobody anything; a file and line ends the hunt.
        let where = "unknown";
        try { where = (new Error().stack || "").split("\n")[2].trim().replace(/^at\s+/, "").slice(0, 90); } catch {}
        const wrapped = function (...args) {
            const t0 = Date.now();
            try { return fn.apply(this, args); }
            finally {
                const took = Date.now() - t0;
                if (took >= 250) {
                    const prev = _timerBlame.get(where) || { worstMs: 0, slowTicks: 0, everyMs: ms, said: false };
                    prev.slowTicks++;
                    if (took > prev.worstMs) { prev.worstMs = took; prev.said = false; }
                    _timerBlame.set(where, prev);
                    if (!prev.said) {
                        prev.said = true;
                        console.log("[blame] a setInterval(" + ms + "ms) callback ran for " + took + "ms -- " + where +
                            " (worst so far, " + prev.slowTicks + " slow tick" + (prev.slowTicks === 1 ? "" : "s") + ")");
                    }
                }
            }
        };
        return _realSetInterval.call(this, wrapped, ms, ...rest);
    };
} catch (e) { console.warn("[blame] timer instrumentation unavailable:", e && e.message); }
function _blameReport() {
    return { ok: true, thresholdMs: 250,
        timers: [..._timerBlame.entries()].map(([where, v]) => ({ where, worstMs: v.worstMs, slowTicks: v.slowTicks, everyMs: v.everyMs }))
            .sort((a, b) => b.worstMs - a.worstMs) };
}

const LAG_TICK_MS = 100;
// v3411 -- *** THE `[lag]` LINE REPORTS A DURATION AND NOT A FUNCTION, AND THAT COST THREE ROUNDS OF GUESSING. ***
// A request flood (wrong), slow static serves (wrong -- four files reporting the SAME seventy seconds are four
// requests queued behind one blocking call), the folder delete (A blocker, measurably, but NOT THE blocker: it
// was detached at v3406 and the stalls continued at 47s, 99s and 145s). THREE GUESSES IS THE SIGNAL THAT THE
// INSTRUMENT IS MISSING, not that the next guess will be better. SWEK_LAG_BLAME=1 names the frame.
const { startLagBlame } = require("./lagBlame.js");
let _blame = startLagBlame();
let _blamed = false;
let _lastBlame = null;      // v3413 -- { at, lagMs, frames[] } : the last report, KEPT so a page can show it

// v3413 -- *** KEITH: "if we are waiting for POST /sys/lagblame, we do not need to reboot." HE IS RIGHT, AND
// THE CORRECTION MATTERS BECAUSE A BOOT STALL AND A RUNNING STALL ARE DIFFERENT FAILURES. ***
//
// The inspector session attaches to THE LIVE PROCESS, so arming needs no restart at all -- I reached for one
// only because the request said "set the env var and restart", and I built the restart around a constraint that
// was never real.
//
// BUT THE RESTART PATH IS NOT REDUNDANT, AND THIS IS THE POINT: every stall in the Windows log is in the FIRST
// TWO HUNDRED SECONDS (43s, 93s, 196s). A profiler started by a button cannot see a stall that happened before
// anybody could press it. The Mac's symptom is the opposite -- a pool full on a server that has been up for
// minutes -- and that one arms fine from a button. *** TWO ARMING MODES BECAUSE THERE ARE TWO FAILURES, not
// because one is a fallback for the other. ***
function _armBlameNow(log) {
    if (_blame && _blame.running) return { ok: true, already: true, note: "already profiling -- the next stall over 5s is named" };
    _blamed = false;
    _blame = startLagBlame({ enabled: true, log });
    if (!_blame) return { ok: false, error: "could not start the sampling profiler in this process" };
    return { ok: true, already: false, note: "profiling THIS process now -- no restart; the next stall over 5s is named" };
}
const _lagEvents = [];          // { atMs, lagMs } -- BOUNDED, because a boot diagnostic that grows forever is a leak
let _lagWorst = 0, _lagLast = Date.now();
try {
    const _lagTimer = setInterval(() => {
        const now = Date.now();
        const lag = now - _lagLast - LAG_TICK_MS;
        _lagLast = now;
        // 50ms of slop absorbs ordinary scheduling; anything above it is REAL BLOCKING, not timer jitter.
        if (lag > 50) {
            if (lag > _lagWorst) _lagWorst = lag;
            if (_lagEvents.length < 200) _lagEvents.push({ atMs: now - _bootAt, lagMs: lag });
            // ONE LINE PER BLOCK OVER HALF A SECOND. Below that they are noise in aggregate and readable in the
            // table; above it, a person watching the console should see it happen.
            if (lag > 500) console.log("[lag] event loop blocked " + lag + "ms at " + Math.round((now - _bootAt) / 1000) +
                "s after boot -- every request in flight waited exactly this long." +
                (_blame && _blame.running && !_blamed ? " (SWEK_LAG_BLAME is on -- the next stall over 5s gets NAMED.)" : ""));
            // ONE SHOT, ON THE FIRST STALL BIG ENOUGH TO MATTER. Reading the profile STOPS it, so this cannot
            // keep sampling for the life of the process -- and the first five-second stall is the one worth
            // naming: a diagnostic that fires on every 600ms hiccup would bury the answer in its own output.
            if (lag > 5000 && _blame && _blame.running && !_blamed) {
                _blamed = true;
                const _at = Date.now(), _lag = lag;
                _blame.blame(6)
                    // *** THE REPORT IS KEPT, NOT ONLY PRINTED. *** A line in a console that scrolls is a report
                    // you have to be watching for; Keith asked for "a place for the last lagblame report to be
                    // generated" and the answer is that the process should still be able to hand it over an hour
                    // later. GET /sys/lagblame returns it.
                    .then((frames) => { _lastBlame = { at: _at, lagMs: _lag, frames: frames || [] }; })
                    .catch((e) => console.log("[lagBlame] failed: " + ((e && e.message) || e)));
            }
        }
    }, LAG_TICK_MS);
    _lagTimer.unref && _lagTimer.unref();
} catch {}
function _lagReport() {
    const total = _lagEvents.reduce((a, e) => a + e.lagMs, 0);
    return { ok: true, tickMs: LAG_TICK_MS, worstMs: _lagWorst, blockedMsTotal: total,
        // CAPPED AT 200 AND SAID SO, so nobody reads a truncated list as the whole story.
        truncated: _lagEvents.length >= 200,
        events: _lagEvents.slice().sort((a, b) => b.lagMs - a.lagMs).slice(0, 25) };
}

const _slowRoutes = new Map();
function _timeRequest(req, res) {
    const t0 = Date.now();
    const key = String(req.url || "").split("?")[0];
    res.once("finish", () => {
        const ms = Date.now() - t0;
        // v3276 -- 750ms MISSED EVERYTHING AND THAT WAS USEFUL EXACTLY ONCE. An empty table proved no handler
        // is pathological; it cannot show what a request actually COSTS, and "under 750ms" spans 5ms and 700ms
        // -- a 140x difference that decides whether twenty-six pollers fit in a pool at all. 250ms names the
        // merely-expensive without naming every cache read.
        if (ms < 250) return;
        const prev = _slowRoutes.get(key) || { max: 0, hits: 0, said: false };
        prev.hits++;
        if (ms > prev.max) { prev.max = ms; prev.said = false; }
        _slowRoutes.set(key, prev);
        if (!prev.said) {
            prev.said = true;
            console.log("[slow] " + key + " took " + ms + "ms (worst so far; " + prev.hits + " slow hit" +
                (prev.hits === 1 ? "" : "s") + "). While this runs, every other request on this box waits.");
        }
    });
}
// A route to read the whole picture at once, because a console scrolls and a table does not.
function _slowReport() {
    return { ok: true, thresholdMs: 250,
        routes: [..._slowRoutes.entries()].map(([route, v]) => ({ route, worstMs: v.max, slowHits: v.hits }))
            .sort((a, b) => b.worstMs - a.worstMs) };
}
// Marked from the request path rather than from a specific route, because server.html is reachable as "/" and
// as "/server.html" and a gate that knew only one of those would be a gate that sometimes is not there.
function _markPageServed(url) {
    if (_pageServedAt) return;
    const p = String(url || "").split("?")[0];
    if (p === "/" || p === "/server.html") {
        _pageServedAt = Date.now();
        console.log("[boot] server.html served after " + Math.round((_pageServedAt - _bootAt) / 1000) +
            "s -- startup work defers for a short grace while it loads.");
    }
}
let _pageSettledAt = 0, _pageServedAt = 0, _statsAsked = false;

// v3272 -- *** v3271 GATED ON A SIGNAL THAT NEVER ARRIVED, AND COST KEITH NINETY SECONDS FOR NOTHING. ***
// It waited for /system/stats -- the CPU gauge's own feed, which is the right marker for "fully loaded" and the
// WRONG ONE to gate on, because on his box THE PAGE NEVER GOT THERE INSIDE THE WINDOW. The fallback then ran the
// version check anyway, so the deferral bought a minute and a half of silence and changed nothing.
//
// THE GATE IS "THE PAGE IS LOADING" NOW, NOT "THE PAGE IS FINISHED": server.html being SERVED always happens, and
// it is the moment competing for the socket pool starts to hurt. A short grace after that covers the load itself.
// A SIGNAL THAT MIGHT NOT ARRIVE IS NOT A GATE, IT IS A TIMEOUT WEARING ONE.
const PAGE_GRACE_MS = 25000;
function _bootDeferReason() {
    if (_statsAsked) return null;                                   // gauges alive: definitely done
    if (!_pageServedAt) {
        // Nobody has even asked for the page. THAT IS NOT A REASON TO WAIT -- a headless box would wait forever,
        // and the old 90s blanket is exactly the "timeout wearing a gate" this replaces.
        return (Date.now() - _bootAt < 20000) ? "no page has been requested yet" : null;
    }
    const since = Date.now() - _pageServedAt;
    return since < PAGE_GRACE_MS ? "server.html is still loading (" + Math.round(since / 1000) + "s of " +
        Math.round(PAGE_GRACE_MS / 1000) + "s grace)" : null;
}

// v3247 -- INSTALL AND RUN HISTORY. Keith: "the swek engine could catch the extract and rerun start times on
// next run, and be able to display history for prior install and run times?" -- and it is the only thing that
// can. v3246 timed the update BUTTON and said plainly it loses the process at the restart; a MANUAL extract is
// invisible to a browser entirely, since nobody has the page open while they unzip. THE SERVER IS THE THING
// THAT COMES BACK, so it measures from the far side: process boot minus main.js mtime.
const _installHistory = require("./installHistory.js");
let _bootRecord = null;
try { _bootRecord = _installHistory.recordBoot(ENGINE_ROOT, ENGINE_VERSION_FOR_HISTORY()); } catch (e) { console.warn("[install-history]", e && e.message); }
// The heartbeat is what lets the NEXT boot say how long the gap was. Sixty seconds is coarse on purpose: this
// is a downtime figure, not a uptime monitor, and a file rewritten every second is a file nobody wants.
try { setInterval(() => { try { _installHistory.touch(ENGINE_ROOT); } catch {} }, 60000).unref(); } catch {}

function ENGINE_VERSION_FOR_HISTORY() {
    // READ FROM main.js RATHER THAN TYPED HERE -- a version constant in two files is the defect this project
    // has found nine times over, and the ship ritual already bumps that one.
    try {
        // v3809 -- ENGINE_ROOT is the WebGLEngine dir (resolve(__dirname,"..") from ai-bridge/), so main.js is
        // ENGINE_ROOT/main.js -- exactly what the two working callers _currentVersion() and the updater use via
        // path.join(__dirname, "..", "main.js"). The doubled ENGINE_ROOT/WebGLEngine/main.js here read a file
        // that does not exist, so this ALWAYS returned "?" and every install-history record was version "?".
        const src = fs.readFileSync(path.join(ENGINE_ROOT, "main.js"), "utf8");
        const m = src.match(/const ENGINE_VERSION = "([^"]+)"/);
        return m ? m[1] : "?";
    } catch { return "?"; }
}

// Round 117 — tracked PID of a KPopListener.ps1 we spawned via the
// /kpop/launch endpoint. Single-instance: subsequent /kpop/launch
// calls return this existing PID rather than starting a duplicate.
// /kpop/stop kills this PID and clears the tracker. The engine's
// "Listener: Start/Stop" UI button drives both endpoints.
let spawnedListenerPid = null;
// v1085 — clipboard capture queue. The KPop clip-saver POSTs each saved snippet
// to /kpop/clip; the engine reviews it via /kpop/queue. Bridge owns the queue so
// it works regardless of where the listener stores files.
const KPOP_QUEUE_FILE = path.join(__dirname, "clip-queue.json");
let kpopClipQueue = [];
try { if (fs.existsSync(KPOP_QUEUE_FILE)) kpopClipQueue = JSON.parse(fs.readFileSync(KPOP_QUEUE_FILE, "utf8")) || []; } catch {}
function kpopQueueSave() { try { fs.writeFileSync(KPOP_QUEUE_FILE, JSON.stringify(kpopClipQueue.slice(-100))); } catch {} }
function kpopQueuePush(entry) {
    kpopClipQueue.push({ at: entry.at || new Date().toISOString(), file: String(entry.file || "").slice(0, 240), size: entry.size | 0, hash: String(entry.hash || "").slice(0, 64), preview: String(entry.preview || "").slice(0, 280), engine: String(entry.engine || "") });
    while (kpopClipQueue.length > 100) kpopClipQueue.shift();
    kpopQueueSave();
}
// Round 118 — handle to the spawned child process so we can write to
// its stdin AND so we keep a reference for stdout streaming. The
// /kpop/launch endpoint now captures stdio (was "ignore" before) and
// streams each line to all WS clients as {type:"ps_log",...} events.
// /kpop/stdin lets the engine UI send a command back into the
// listener's stdin (useful for one-off debug pokes).
let spawnedListenerChild = null;
// v606 — which listener implementation is running ("powershell" | "python").
let spawnedListenerEngine = null;
// Round 119 — separate "REPL" PowerShell process for interactive
// command execution. The listener script doesn't read stdin (its
// main loop is a pipe pump), so /kpop/stdin to it is mostly inert.
// The REPL is a fresh `powershell.exe -NoLogo -NoExit -Command -`
// (the `-` means read commands from stdin) that lives independently
// of the listener. Output appears in the PS Console with source="repl"
// to distinguish from listener logs.
let replChild = null;
let replPid   = null;
// Bounded ring of recent stdout/stderr lines so a UI tab opening
// AFTER the listener started can still show recent history. 200 lines
// is enough to catch a startup banner + a few minutes of normal
// activity, without unbounded memory growth.
const PS_LOG_BUFFER_MAX = 200;
const psLogBuffer = [];   // [{ stream, text, ts, source }]
function pushPsLog(stream, text, source = "listener") {
    const line = { stream, text, ts: Date.now(), source };
    psLogBuffer.push(line);
    if (psLogBuffer.length > PS_LOG_BUFFER_MAX) psLogBuffer.shift();
    broadcastPsLog(line);
}

// Round 163 — diffuser spawn tracking. Same shape as the listener
// state above but for the OllamaDiffuser server. POST /diffuser/launch
// captures the child + PID; GET /diffuser/state polls liveness.
let diffuserPid = null;
let diffuserChild = null;
let diffuserModel = null;        // which model the spawned diffuser is running
const DIFFUSER_LOG_MAX = 200;
const diffuserLogBuffer = [];    // [{ stream, text, ts }]
function pushDiffuserLog(stream, text) {
    const line = { stream, text, ts: Date.now(), source: "diffuser" };
    diffuserLogBuffer.push(line);
    if (diffuserLogBuffer.length > DIFFUSER_LOG_MAX) diffuserLogBuffer.shift();
    // Re-use the listener broadcast channel so UI clients that already
    // listen for ps_log events just see "diffuser" sourced lines.
    try { broadcastPsLog(line); } catch {}
}

// Round 181 — ComfyUI spawn tracking. Mirrors the diffuser pattern.
// POST /comfyui/launch picks the install dir (configurable via env or
// the request body), spawns run_nvidia_gpu.bat with stdio captured;
// GET /comfyui/state polls liveness via the proxy probe; /comfyui/log
// returns the recent ring buffer. The separate /comfyui/log/tail
// endpoint reads the canonical on-disk log file (ComfyUI/user/comfyui.log)
// which is more complete than what we capture from stdout.
let comfyuiPid = null;
let comfyuiChild = null;
let comfyuiInstallPath = null;   // remembers what dir we spawned from
const COMFYUI_LOG_MAX = 200;
const comfyuiLogBuffer = [];     // [{ stream, text, ts }]
function pushComfyuiLog(stream, text) {
    const line = { stream, text, ts: Date.now(), source: "comfyui" };
    comfyuiLogBuffer.push(line);
    if (comfyuiLogBuffer.length > COMFYUI_LOG_MAX) comfyuiLogBuffer.shift();
    try { broadcastPsLog(line); } catch {}
}

// v886 — generic gauge state bag (see GET /gauge/state, POST /gauge/set).
// Keyed by gauge name (e.g. "email", "custom", or any future source key).
// In-memory only; resets on bridge restart. Fed by VBA / PowerShell /
// Python / Discord sync / Sheets poller — whatever wants to surface a value
// in the demo-chrome gauges.
const gaugeState = {};
let currentAvatarUrl = null, avatarTs = 0;   // v927 — engine-published current avatar (phone mirrors it)
// peer brain sharing ("fly peer vs fly peer"): a peer's currently-published trained drivePolicy/gunnerPolicy
// weight vector, in brain/peerBrain.mjs's portable format -- the SAME format race-brain.html's Export button
// already writes to a file. Keyed by policy id ("drivePolicy"/"gunnerPolicy"); one entry per policy, latest
// publish wins (no server-side ratchet -- the client already decides what its current best is before
// publishing). Transient in-memory mailbox, resets on bridge restart, same pattern as fpsPose above.
const publishedBrains = new Map();
// v1257 (#6) — FPS control path, Option C: the WebGL2 engine owns the first-person
// camera + enemy AI (authoritative) and PUBLISHES its pose here; VBA (and any other
// surface) MIRRORS it by reading /fps/state. Transient in-memory mailbox, latest wins.
let fpsPose = null, fpsTs = 0;
// v1224 — avatar mood bus. Any source (engine FPS watcher, PowerShell/KPopShim,
// phone) POSTs /avatar/mood; every avatar surface polls GET /avatar/mood and
// applies it. mood: "support" | "souring" | "alarm". quipQueue holds one-shot
// lines for the avatar to "say" (Talking-Moose style); GET drains it.
let avatarMood = { mood: "support", score: 1.0, reason: "", style: null, cheer: false, talking: false, ts: 0 };
let avatarQuipQueue = [];   // [{ text, ts }]
// v1284 — avatar EVENT stream. Standalone avatar surfaces (shipavatar, etc.) can't
// see the engine WS, so they subscribe to GET /avatar/events (SSE) and react to real
// discrete events in real time: mood changes, quips, and TV toasts/alerts. Fed below
// from the mood POST, the quip path, and /tv/notify.
let avatarEventClients = [];
function pushAvatarEvent(ev) {
    const line = "data: " + JSON.stringify(Object.assign({ ts: Date.now() }, ev)) + "\n\n";
    avatarEventClients = avatarEventClients.filter(res => { try { res.write(line); return true; } catch (e) { return false; } });
    if (ev && ev.kind === "toast" && ev.title) _kpopMirror(ev.title, ev.message);   // mirror engine toasts into the KPop listener
}
// mirror engine toasts to the KPop listener console -- deduped (same toast within 4s) + rate-limited (<= 8 / 10s) so
// the listener sees the full engine toast stream without spam. Best-effort; a no-op when no listener is running.
let _kpopMirrorSeen = new Map(), _kpopMirrorWin = [];
function _kpopMirror(title, message) {
    try {
        const now = Date.now(), key = title + "|" + (message || "");
        const last = _kpopMirrorSeen.get(key); if (last && now - last < 4000) return;         // dedup repeats
        _kpopMirrorWin = _kpopMirrorWin.filter(t => now - t < 10000); if (_kpopMirrorWin.length >= 8) return;   // rate cap
        _kpopMirrorWin.push(now); _kpopMirrorSeen.set(key, now); if (_kpopMirrorSeen.size > 200) _kpopMirrorSeen.clear();
        _psToast(String(title).slice(0, 120), String(message || "").slice(0, 300), "Info");
    } catch {}
}
// GPU Brain (or any component) can announce to both the engine and the KPop listener via one rate-limited toast.
function brainAnnounce(text, title) { try { pushAvatarEvent({ kind: "toast", title: title || "\uD83E\uDDE0 GPU Brain", message: String(text || "") }); } catch {} }
try { global.__swekBrainAnnounce = brainAnnounce; } catch {}   // any component (gpuBrainBridge, brain.js) can announce a notable event to engine + KPop
// v1441 — fire a Windows PowerShell toast via the KPopListener pipe (best-effort,
// fire-and-forget). No-op when the listener is not running / not on Windows.
function _psToast(title, message, type) {
    try {
        const pipe = process.platform === "win32" ? "\\\\.\\pipe\\KPopListenerPipe" : "/tmp/KPopListenerPipe.sock";
        const client = kpopPipeConnect(pipe);
        let done = false; const fin = () => { if (done) return; done = true; try { client.destroy(); } catch {} };
        client.setTimeout(1500, fin); client.on("error", fin);
        client.on("connect", () => { try { client.write(JSON.stringify({ Title: title, Message: message || "", ToastType: type || "Info" }), "utf8", () => { try { client.end(); } catch {} fin(); }); } catch { fin(); } });
    } catch {}
}
// KPop listener liveness: the listener freshens Listener_Alive.txt; treat it as alive if touched in the last ~45s.
function _kpopAlive() { try { const st = fs.statSync(KPOP_SENTINEL); return (Date.now() - st.mtimeMs) < 45000; } catch (e) { return false; } }
// mirror a console/debug line into the KPop listener console (rate-limited so a chatty boot cannot flood the pipe).
let _kpopConWin = [];
function _kpopConsole(msg) {
    try {
        const now = Date.now(); _kpopConWin = _kpopConWin.filter(t => now - t < 2000); if (_kpopConWin.length >= 12) return; _kpopConWin.push(now);
        const pipe = process.platform === "win32" ? "\\\\.\\pipe\\KPopListenerPipe" : "/tmp/KPopListenerPipe.sock";
        const client = kpopPipeConnect(pipe); let done = false; const fin = () => { if (done) return; done = true; try { client.destroy(); } catch {} };
        client.setTimeout(1200, fin); client.on("error", fin);
        client.on("connect", () => { try { client.write(JSON.stringify({ Title: "", Message: String(msg).slice(0, 300), ToastType: "Console" }), "utf8", () => { try { client.end(); } catch {} fin(); }); } catch { fin(); } });
    } catch {}
}
let tamaNudge = { hunger: 0, happiness: 0, energy: 0, ts: 0 };   // deltas the moose applies
// v1230 — engine-authority listener POLICY. The engine OWNS the duplicated
// surfaces (mqtt/discord/websocket -> default false = listener defers), and can
// quiet/throttle/disable the listener entirely. The listener polls GET
// /kpop/policy and obeys; when no engine answers it falls back to standalone
// defaults (its own launch switches stand) so it never breaks running alone.
let kpopPolicy = { enabled: true, quiet: false, maxEventsPerSec: 20, reason: "engine default",
    features: { mqtt: false, discord: false, websocket: false, tts: true, toasts: true, clipboard: true }, ts: Date.now() };
// v1225 — generate a mood-flavored one-liner via local Ollama; cached model pick,
// short timeouts, throws on any failure so callers fall back to built-in lines.
let _ollamaModel = null;
// v1439 — Ollama base is configurable (llmHost setting) so a GPU/CPU host can
// serve the LLM too. Defaults to the local Ollama.
function _ollamaBase() { try { return assetSync.getSettings().llmHost || "http://localhost:11434"; } catch { return "http://localhost:11434"; } }
function _ollamaHostPort() { try { const u = new URL(_ollamaBase()); return { host: u.hostname, port: u.port ? parseInt(u.port, 10) : 11434 }; } catch { return { host: "localhost", port: 11434 }; } }
async function _ollamaModelName() {
    if (_ollamaModel) return _ollamaModel;
    if (process.env.OLLAMA_MODEL) { _ollamaModel = process.env.OLLAMA_MODEL; return _ollamaModel; }   // v1226 — pin a model
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 1500);
    try {
        const r = await fetch(_ollamaBase() + "/api/tags", { signal: ac.signal });
        const j = await r.json();
        const m = (j && j.models && j.models[0] && j.models[0].name) || null;
        if (!m) throw new Error("no models");
        _ollamaModel = m; return m;
    } finally { clearTimeout(t); }
}
async function _ollamaQuip(mood) {
    const model = await _ollamaModelName();
    const prompts = {
        support: "Write ONE short upbeat encouraging one-liner (max 12 words) a friendly cheerleader AI mascot says to its user. Output only the line, no quotes, no emoji.",
        souring: "Write ONE short playful mildly-snarky teasing one-liner (max 12 words) a grumpy-but-fond AI mascot says when the computer is running slow. Roast the user lightly. Output only the line, no quotes.",
        alarm:   "Write ONE short URGENT alarmed one-liner (max 12 words) an AI mascot shouts when something is critically wrong and the user must act immediately. Output only the line, no quotes.",
    };
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 4000);
    try {
        const r = await fetch(_ollamaBase() + "/api/generate", {
            method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model, prompt: prompts[mood] || prompts.support, stream: false, options: { temperature: 0.9, num_predict: 40 } }),
        });
        const j = await r.json();
        let line = (j && j.response || "").trim().replace(/^["']|["']$/g, "").split("\n")[0].slice(0, 160);
        if (!line) throw new Error("empty");
        return line;
    } finally { clearTimeout(t); }
}
let openCmd = null, openSeq = 0;            // v933 — phone→engine "open this URL" channel

// Round 181 — CPU% sampler. Node's os.cpus() returns cumulative tick
// counters per core (user/nice/sys/idle/irq). We cache the previous
// snapshot and compute system-wide CPU% as 1 - (Σ idleDelta / Σ totalDelta).
// First /system/stats call after server boot returns 0%; subsequent
// calls return a real percentage. Polling at ~1Hz from the bench gives
// stable, low-overhead readings.
// Round 182 — spectatorCast latest-frame cache. The most recent JPEG
// snapshot received from any WS client lands here so VBA/Excel (and
// any other dumb HTTP client) can grab it via GET /spectator/latest.jpg
// instead of speaking WebSocket. Single global slot — last writer wins.
// Resets on bridge restart; client-side spectatorCast.js re-publishes
// at ~5fps so the latest frame is always fresh.
let latestSpectatorFrame = null;   // { buffer: Buffer, mime: string, ts: number, fromId: string, bytes: number }
let latestFullShot = null;         // v1219 — full-resolution one-shot grab { buffer, mime, ts, bytes }

// Round 184 — explicit viewer tracking. The bridge can't tell from
// connection alone whether a WS client is a spectator viewer or a
// regular multiplayer participant (or the cast host itself). So
// spectator.html sends a small {type:"spectator:viewer-hello"} on
// open, and we track those clients in this set. Count changes
// broadcast to ALL clients as {type:"spectator:viewers",count:N}
// so the host badge and other viewers see the count live without
// polling.
const spectatorViewers = new Set();   // WebSocket refs
let broadcastSpectatorViewerCount = () => {};   // wired up at WSS init below

const os = require("os");
// v1576 — KPop listener heartbeat sentinel (cross-platform). The PowerShell (Windows) listener AND
// the Python (macOS/Linux) listener both write <tmp>/KPopListener/Listener_Alive.txt; /kpop/status
// reads its freshness. os.tmpdir() resolves to %TEMP% on Windows (matching the PS path) and
// $TMPDIR // /tmp on macOS — so the Mac listener is now detected (was hardcoded to a Windows path).
const KPOP_SENTINEL = path.join(os.tmpdir(), "KPopListener", "Listener_Alive.txt");
// v1570 — GPU name for /node/caps, primed async at boot + refreshed every 5 min so the polled
// capability endpoint never blocks on the detector.
//
// v3744 -- *** DETECTOR WAS NVIDIA-ONLY, SO EVERY NON-NVIDIA BOX REPORTED "NO GPU". *** nvidia-smi is absent on
// Macs (Metal) and on AMD/Intel Windows/Linux, so _capsGpu was "" on all of them and the engine said "GPU not
// found" for hardware that works fine. /install/gpu already detects Apple/AMD/Intel correctly; this brings the
// ALWAYS-ON caps path to parity. NVIDIA is still tried first (clean name + accel=cuda), so the Windows/NVIDIA
// box is byte-for-byte unchanged. Everything runs off the request path (primed at boot, refreshed 5-minutely),
// exactly as before, so a slow system_profiler/wmic can never block a poll.
let _capsGpu = "";          // GPU name, "" only when genuinely none
let _capsGpuAccel = "cpu";  // "cuda" | "rocm" | "metal" | "intel" | "amd" | "cpu"
function _capsGpuName() { return _capsGpu; }
function _capsGpuAccelName() { return _capsGpuAccel; }
// Detect a GPU NAME (not utilization) for THIS machine, cross-platform. cb(name, accel). name "" => none.
function _detectGpuName(cb) {
    const cp = require("child_process");
    const fin = (name, accel) => { try { cb((name || "").trim(), accel || (name ? "gpu" : "cpu")); } catch {} };
    // 1) NVIDIA first, on every platform that has nvidia-smi. Unchanged from v1570.
    try {
        cp.execFile("nvidia-smi", ["--query-gpu=name", "--format=csv,noheader"], { timeout: 4000 }, (err, stdout) => {
            const nm = (!err && stdout) ? (String(stdout).split(/\r?\n/)[0] || "").trim() : "";
            if (nm) return fin(nm, "cuda");
            // 2) No NVIDIA -> platform-specific detectors, mirroring /install/gpu.
            if (process.platform === "darwin") {
                // The real GPU chipset (Apple Silicon: "Apple M1 Pro"; Intel Mac: "Intel Iris Plus" / "AMD Radeon Pro …").
                cp.exec("system_profiler SPDisplaysDataType 2>/dev/null", { timeout: 6000 }, (e2, out2) => {
                    let chip = "";
                    const m = String(out2 || "").match(/Chipset Model:\s*(.+)/i);
                    if (m) chip = m[1].trim();
                    if (chip) { const a = /Apple/i.test(chip) ? "metal" : (/AMD|Radeon/i.test(chip) ? "amd" : (/Intel/i.test(chip) ? "intel" : "metal")); return fin(chip, a); }
                    // Fallback: the chip brand (Apple Silicon's GPU is the chip). Never leaves a Mac reading "no GPU".
                    cp.exec("sysctl -n machdep.cpu.brand_string 2>/dev/null", { timeout: 4000 }, (e3, out3) => {
                        const b = String(out3 || "").trim();
                        if (/Apple\s*M/i.test(b)) return fin(b + " GPU", "metal");
                        return fin(b ? (b + " (integrated)") : "Apple GPU", "metal");   // integrated GPU is still a GPU
                    });
                });
                return;
            }
            if (process.platform === "win32") {
                // AMD/Intel on Windows. wmic first (fast, present on most builds); PowerShell CIM as the fallback.
                cp.exec('wmic path win32_VideoController get name /value', { timeout: 6000 }, (e2, out2) => {
                    const names = String(out2 || "").split(/\r?\n/).map(l => (l.split("=")[1] || "").trim()).filter(Boolean);
                    const pick = names.find(n => /Radeon|RX |AMD|Arc |Intel|GeForce|RTX|Quadro/i.test(n)) || names[0] || "";
                    if (pick) return fin(pick, /Radeon|RX |AMD/i.test(pick) ? "amd" : /Arc |Intel/i.test(pick) ? "intel" : "gpu");
                    cp.exec('powershell -NoProfile -Command "(Get-CimInstance Win32_VideoController | Select-Object -First 1 -ExpandProperty Name)"', { timeout: 7000 }, (e3, out3) => {
                        const nm3 = String(out3 || "").trim();
                        return fin(nm3, /Radeon|RX |AMD/i.test(nm3) ? "amd" : /Arc |Intel/i.test(nm3) ? "intel" : (nm3 ? "gpu" : "cpu"));
                    });
                });
                return;
            }
            // Linux (non-NVIDIA): AMD/Intel via lspci.
            cp.exec("lspci 2>/dev/null | grep -Ei 'vga|3d|display'", { timeout: 5000 }, (e2, out2) => {
                const line = String(out2 || "").split(/\r?\n/).filter(Boolean)[0] || "";
                const nm = line.replace(/^.*controller:\s*/i, "").trim();
                if (nm) return fin(nm, /AMD|Radeon/i.test(nm) ? "amd" : /Intel/i.test(nm) ? "intel" : "gpu");
                return fin("", "cpu");
            });
        });
    } catch { fin("", "cpu"); }
}
(function _primeGpu() {
    const run = () => { try { _detectGpuName((name, accel) => { _capsGpu = name || ""; _capsGpuAccel = accel || (name ? "gpu" : "cpu"); }); } catch {} };
    run(); try { setInterval(run, 300000); } catch {}
})();
// v978 — external assets directory. Keep downloaded assets OUTSIDE the engine
// folder so a fresh clone doesn't expect the original author's paths. Resolution
// order: env VOXEL_ASSETS_DIR → ~/.voxelbridge/config.json {assetsDir} → "" which
// means use the in-tree GPU_Assets (the default, works for anyone out of the box).
const VB_CONFIG_PATH = path.join(os.homedir(), ".voxelbridge", "config.json");
function readVbConfig() { try { return JSON.parse(fs.readFileSync(VB_CONFIG_PATH, "utf8")); } catch { return {}; } }
function writeVbConfig(obj) { try { fs.mkdirSync(path.dirname(VB_CONFIG_PATH), { recursive: true }); fs.writeFileSync(VB_CONFIG_PATH, JSON.stringify(obj, null, 2)); return true; } catch { return false; } }
function externalAssetsDir() {
    const env = (process.env.VOXEL_ASSETS_DIR || "").trim();
    if (env) return env;
    return (readVbConfig().assetsDir || "").trim();
}
// v1435 — assets root for sync (external dir if set, else in-tree GPU_Assets).
function syncRoot() { return externalAssetsDir() || path.join(ENGINE_ROOT, "GPU_Assets"); }
// v1436 — apply the discovery on/off setting (beacon needs our LAN URL).
function applyDiscovery() { try { const on = assetSync.getSettings().discover; if (on && !assetDiscovery.isOn()) { _selfCaps(c => { try { assetDiscovery.setCaps(c); } catch {} }); assetDiscovery.start({ selfUrl: assetSync.selfUrl(PORT) }); } else if (!on && assetDiscovery.isOn()) assetDiscovery.stop(); else if (on) assetDiscovery.setSelfUrl(assetSync.selfUrl(PORT)); } catch (e) { console.warn("[assetDiscovery]", e && e.message); } }
// v1366 — extra subfolders the by-name asset loader should also search (ingest templates).
function _ingestFolders() { try { return assetIngest.mergeFolders(); } catch { return []; } }
// Resolve a /GPU_Assets/<rel> request against the external dir (incl. the
// Your_Avatars/characters merge subfolders). Returns an absolute file path or "".
function externalAssetPath(rel) {
    const ext = externalAssetsDir(); if (!ext) return "";
    const root = path.resolve(ext);
    const direct = path.resolve(root, rel);
    if (direct === root || direct.startsWith(root + path.sep)) {
        try { if (fs.statSync(direct).isFile()) return direct; } catch {}
    }
    if (!rel.includes("/")) {
        for (const sub of ["Your_Avatars", "characters"].concat(_ingestFolders())) {
            const cand = path.join(root, sub, rel);
            try { if (fs.statSync(cand).isFile()) return cand; } catch {}
        }
    }
    return "";
}
let cpuPrev = null;              // { idle: number, total: number, ts: number }
function sampleCpuPct() {
    let idleSum = 0, totalSum = 0;
    for (const c of os.cpus()) {
        const t = c.times;
        const tot = t.user + t.nice + t.sys + t.idle + t.irq;
        idleSum  += t.idle;
        totalSum += tot;
    }
    const now = Date.now();
    let utilPct = 0;
    if (cpuPrev) {
        const dIdle  = idleSum  - cpuPrev.idle;
        const dTotal = totalSum - cpuPrev.total;
        if (dTotal > 0) utilPct = Math.max(0, Math.min(100, Math.round(100 * (1 - dIdle / dTotal))));
    }
    cpuPrev = { idle: idleSum, total: totalSum, ts: now };
    return { utilPct, cores: os.cpus().length };
}

// Set by the WSS init below — fans out to every connected client.
// Round 129 — multiplayer player registry. Each connected client gets
// a unique playerId on connection; their state (name/color/position/
// driven kaiju) is tracked here. A 10Hz broadcast loop sends each
// client a snapshot of all OTHER players' positions so they can render
// ghost markers + name labels. State updates from clients arrive as
// "player:announce" (one-shot on connect) and "player:state" (10Hz).
const players = new Map();   // playerId → { name, color, pos, yaw, kaijuPos, drivingKaiju, lastUpdate }

// Round 131 — multiplayer arc round 35: shared OGRE HP pool. The
// server tracks a single canonical HP pool that ANY connected player
// can damage. Clients each run their own local OGRE simulation (the
// chassis moves and acts independently in each tab — that's still a
// solo experience) but damage events from each client are sent to
// the server, summed into the shared pool, and broadcast back. Every
// client's HUD shows the shared HP draining from cumulative damage,
// so two players hammering "their" OGRE actually see their combined
// effort. When shared HP hits zero, the server broadcasts a kill
// event; clients can display "team kill" credit by contributor.
const sharedOgre = {
    active: false,
    ogreHp:    0,
    ogreMaxHp: 0,
    wave:      0,
    startedAt: 0,
    contributors: new Map(),   // playerId → cumulative damage dealt

    // Round 148 (multiplayer round 36) — server-side canonical OGRE position.
    // Single shared position simulated on the server, broadcast at 10Hz.
    // Replaces the per-client local OGRE simulation: every connected
    // tab now sees the OGRE at the same coordinates.
    pos:       { x: 0, y: 0, z: 0 },
    vel:       { x: 0, y: 0, z: 0 },
    yaw:       0,
    targetId:  null,    // player ID currently being pursued
    lastTick:  0,
    spawnedAt: 0,

    // Round 156 — Option D mini-win #2: stuck detection.
    // _stuckCheckAt: when we last sampled position; _stuckRefX/Z:
    // position at last sample; _stuckTeleports: count of times we've
    // had to bail the OGRE out (logged so we can tune the WAD).
    _stuckCheckAt:   0,
    _stuckRefX:      0,
    _stuckRefZ:      0,
    _stuckTeleports: 0,
};

// Round 148 — OGRE tuning. Speed is units/sec, attack range is units.
// These mirror the local OGRE simulation values the clients used to
// run on their own — keeps the gameplay feel consistent.
const OGRE_SPEED        = 8.0;
const OGRE_TURN_RATE    = 1.8;   // rad/sec
const OGRE_ATTACK_RANGE = 6.0;
const OGRE_ATTACK_DAMAGE = 8;    // damage per attack tick to closest player
const OGRE_ATTACK_PERIOD = 1.2;  // seconds between attacks
const OGRE_RETARGET_PERIOD = 2.5; // pick a new target this often
// Round 156 — stuck-detection: if the OGRE moves less than this many
// units over STUCK_CHECK_MS, it's stuck. Teleport to a player start.
const OGRE_STUCK_CHECK_MS    = 3000;
const OGRE_STUCK_MIN_MOVE    = 0.5;
let lastOgreAttackAt   = 0;
let lastOgreRetargetAt = 0;
// v1463 — a grunt SQUAD rallies around the king (the OGRE). Server-authoritative
// positions; brains (workers) decide each grunt's behavior. With no workers the
// grunts just orbit the king (harmless). Drives the Battle Network panel's squad
// narrative (spread out / circle / GUARD THE KING / reinforcements).
let _squad = [];
function _ensureSquad() {
    if (!sharedOgre.active) { _squad = []; return; }
    if (!_squad.length) {
        const n = 5, kx = sharedOgre.pos.x, kz = sharedOgre.pos.z;
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; _squad.push({ id: "grunt" + (i + 1), x: kx + Math.cos(a) * 6, z: kz + Math.sin(a) * 6 }); }
        try { mpAiBrain.logEvent("wave", "Reinforcements! " + n + " grunts rally to the king", { n }); } catch {}
    }
}
function _squadDrift(dt) {
    const SPD = 6;   // grunt move speed (u/s)
    for (const g of _squad) {
        const it = mpAiBrain.intentFor(g.id);
        if (it && (it.moveX != null || it.moveZ != null)) {
            const mx = it.moveX || 0, mz = it.moveZ || 0, len = Math.hypot(mx, mz) || 1;   // brain-steered (boids) vector
            g.x += (mx / len) * SPD * dt; g.z += (mz / len) * SPD * dt;
        } else {
            let tx = sharedOgre.pos.x, tz = sharedOgre.pos.z;   // fallback: hold formation by the king / chase
            if (it && it.state !== "guard" && it.targetId && players.has(it.targetId) && players.get(it.targetId).pos) { const pp = players.get(it.targetId).pos; tx = pp.x; tz = pp.z; }
            const k = Math.min(1, dt * 1.5); g.x += (tx - g.x) * k; g.z += (tz - g.z) * k;
        }
        const dx = g.x - sharedOgre.pos.x, dz = g.z - sharedOgre.pos.z, d = Math.hypot(dx, dz);   // keep near the battlefield
        if (d > 22) { g.x = sharedOgre.pos.x + dx / d * 22; g.z = sharedOgre.pos.z + dz / d * 22; }
    }
}

// Round 151 (multiplayer arc complete) — player HP, death, respawn,
// auto-wave progression, session-wide leaderboard.
const PLAYER_MAX_HP        = 100;
const PLAYER_RESPAWN_DELAY = 3000;     // ms before a dead player respawns
const WAVE_HP_BASE         = 200;      // wave 1 HP
const WAVE_HP_GROWTH       = 1.30;     // each wave's HP = previous × this
const WAVE_COUNTDOWN_MS    = 6000;     // delay between waves
const SESSION_LEADERBOARD_LIMIT = 10;

// Round 152 — Excel commander view. The VBA spectator polls
// /api/multiplayer/state.txt and can fire bombs via POST
// /api/multiplayer/bomb. Bombs are AoE on the OGRE only (no friendly
// fire on players). Damage falls off linearly with distance from the
// bomb center; cap at the configured max.
const BOMB_COOLDOWN_MS = 4000;         // one player's own bombs, as the note at POST /mp/bomb says; it was never defined (2026-12-30), so every bomb from there went unanswered
const BOMB_GLOBAL_COOLDOWN_MS = 2000;  // min interval between bombs from any source
const BOMB_MAX_DAMAGE         = 80;    // server-side cap regardless of request
const BOMB_MAX_RADIUS         = 12;    // server-side cap on AoE
const BOMB_HISTORY_SIZE       = 8;     // how many recent bombs to keep for visual fade
let lastBombAt = 0;
const recentBombs = [];                // [{ x, z, radius, damage, source, t }]

// Round 153 — frame streaming. WebGL clients can POST a downsampled
// RGB capture of their canvas; the server holds the latest frame for
// Excel to pull. No history — just the most recent frame. Excel polls
// at 1Hz; WebGL streams at ~2Hz. Hard caps keep this from being abused.
const FRAME_MAX_WIDTH   = 128;
const FRAME_MAX_HEIGHT  = 96;
const FRAME_MAX_BYTES   = FRAME_MAX_WIDTH * FRAME_MAX_HEIGHT * 3;   // RGB = 36KB max
const FRAME_TTL_MS      = 5000;        // stale after this; GET returns 204
let latestFrame = null;                // { width, height, bytes, t, source }

// Round 154 — Option A: WAD-level multiplayer. Bridge parses a Doom
// WAD at startup (or falls back to a procedural test arena), builds
// 3D geometry once, serves it to all WebGL clients, and uses the wall
// list for server-side OGRE collision so the OGRE pursues players
// through real corridors.
const wadGeom = require("./wadGeometry.cjs");
// Round 155 — Option B: Doom textures through the parallax pipeline.
// Decode the WAD's palette + a feature wall texture + a floor flat
// at startup. Served alongside geometry; the WebGL renderer applies
// them to walls/floors/ceilings and runs them through POM.
const wadTex  = require("./wadTextures.cjs");
let levelGeometry = null;              // populated at startup
let levelGeometryJSON = null;          // cached JSON form for HTTP serving
let levelMaps = [];                    // map names in the loaded WAD (for the room picker)
let levelWalls = [];                   // 2D collision walls
let levelPlayerStarts = [];            // for spawn placement
let levelTextures = null;              // { wall, floor, source } — round 155

function loadLevel(mapNameArg) {
    // Try a WAD file first if WAD_PATH env var is set or there's a
    // default file at ai-bridge/wads/freedoom1.wad. Otherwise fall
    // back to the procedural test arena so the system works without
    // external assets.
    const wadPath = process.env.WAD_PATH || path.join(__dirname, "wads/freedoom1.wad");
    const mapName = mapNameArg || process.env.WAD_MAP || null;
    let geom = null;
    let wad = null;
    // Re-parse to get both geometry AND textures from the same buffer
    try {
        if (fs.existsSync(wadPath)) {
            const buf = fs.readFileSync(wadPath);
            wad = wadGeom.parseWAD(buf);
            levelMaps = wad ? wad.maps.map(function (m) { return m.name; }) : [];
            if (wad) {
                const mn = mapName || wad.maps[0]?.name;
                if (mn) {
                    const map = wadGeom.extractMap(wad, mn);
                    if (map) {
                        geom = wadGeom.buildGeometry(map, wadGeom.DEFAULT_SCALE);
                        geom.info.source = wadPath;
                    }
                }
            }
        }
    } catch (e) {
        console.warn("[wad] parse error:", e?.message);
    }
    if (geom) {
        console.log(`[wad] loaded ${geom.name} from ${wadPath}: `
                  + `${geom.floorTriCount} floor + ${geom.ceilingTriCount} ceiling `
                  + `+ ${geom.wallTriCount} wall tris, ${geom.collisionWalls.length} walls`);
    } else {
        geom = wadGeom.buildFallback();
        console.log(`[wad] using fallback ${geom.name}: `
                  + `${geom.floorTriCount} floor + ${geom.ceilingTriCount} ceiling `
                  + `+ ${geom.wallTriCount} wall tris, ${geom.collisionWalls.length} walls`);
    }
    levelGeometry = geom;
    levelGeometryJSON = JSON.stringify(wadGeom.toJSON(geom));
    levelWalls = geom.collisionWalls;
    levelPlayerStarts = geom.playerStarts;

    // Round 155 — load textures. If we parsed a WAD, try to pull
    // feature textures from it; otherwise use procedural fallback.
    try {
        if (wad) {
            levelTextures = wadTex.selectFeatureTextures(wad);
            if (!levelTextures || (!levelTextures.wall && !levelTextures.floor)) {
                console.warn("[wad] no usable textures found in WAD; using fallback");
                levelTextures = wadTex.buildFallbackTextures();
            }
        } else {
            levelTextures = wadTex.buildFallbackTextures();
        }
        const wn = levelTextures.wall?.name  ?? "(none)";
        const fn = levelTextures.floor?.name ?? "(none)";
        console.log(`[wad] textures: wall=${wn} (${levelTextures.wall?.width}×${levelTextures.wall?.height}) `
                  + `· floor=${fn} (${levelTextures.floor?.width}×${levelTextures.floor?.height}) `
                  + `· source=${levelTextures.source}`);
    } catch (e) {
        console.warn("[wad] texture load failed; using procedural fallback:", e?.message);
        levelTextures = wadTex.buildFallbackTextures();
    }

    // Seed the OGRE spawn area inside the level bounds
    if (geom.bounds) {
        sharedOgre.pos.x = (geom.bounds.minX + geom.bounds.maxX) * 0.5;
        sharedOgre.pos.z = (geom.bounds.minZ + geom.bounds.maxZ) * 0.5;
    }
}
loadLevel();

// Session-wide damage totals (across all waves until server restart).
// playerId → { name, totalDamage, kills }
const sessionLeaderboard = new Map();

// Pending respawn timers, keyed by playerId, so we can cancel on disconnect
const respawnTimers = new Map();
let pendingNextWave = null;            // setTimeout handle for auto-wave

function broadcastSharedOgre() {
    const payload = JSON.stringify({
        type: "ogre:state",
        active:    sharedOgre.active,
        ogreHp:    sharedOgre.ogreHp,
        ogreMaxHp: sharedOgre.ogreMaxHp,
        wave:      sharedOgre.wave,
        // Round 148 — server-canonical position broadcast
        x: sharedOgre.pos.x,
        y: sharedOgre.pos.y,
        z: sharedOgre.pos.z,
        yaw: sharedOgre.yaw,
        targetId: sharedOgre.targetId,
        // v1465 — grunt squad (pos + brain state) for client rendering
        squad: _squad.map(g => { const it = mpAiBrain.intentFor(g.id); return { id: g.id, x: g.x, z: g.z, state: (it && it.state) || null }; }),
        // Top contributors so HUD can show "you / friend" damage split
        contributors: Array.from(sharedOgre.contributors.entries())
            .map(([id, dmg]) => ({ playerId: id, damage: dmg })),
    });
    for (const client of wss.clients) {
        if (client.readyState === 1) client.send(payload);
    }
}

function makePlayerId() {
    return "p_" + Math.random().toString(36).slice(2, 10);
}

function broadcastToOthers(excludeWs, msg) {
    // v729 — respect _target field for per-client routing. When set,
    // send only to the client with matching _clientId (still excluding
    // sender to prevent message loops). Falls back to broadcast if
    // target is missing or unmatched.
    // v730 — stamp _origin with sender's clientId so receivers can filter
    // messages by source (the phone uses this for the "targeted engine"
    // feature — only process state from the selected target device).
    const target = msg && msg._target;
    const stamped = Object.assign({}, msg, {
        _origin: excludeWs?._clientId || null,
        _originRole: excludeWs?._clientRole || null,
    });
    if (target) {
        delete stamped._target;
        const payload = JSON.stringify(stamped);
        let sent = 0;
        for (const client of wss.clients) {
            if (client === excludeWs) continue;
            if (client.readyState !== 1) continue;
            if (client._clientId === target) {
                try { client.send(payload); sent++; } catch {}
            }
        }
        if (sent > 0) return;
        // Target not found among other clients — fall through to broadcast
        // so the command still has a chance of being executed.
        console.warn(`[route] target "${target}" not connected; broadcasting "${msg.type}" instead`);
    }
    const payload = JSON.stringify(stamped);
    for (const client of wss.clients) {
        if (client === excludeWs) continue;
        if (client.readyState === 1) client.send(payload);
    }
}
// v448 — broadcast to EVERY connected client (used by the Gemini
// commentator to push ai:commentary lines to all viewers/the engine).
// v448 — broadcast to EVERY connected client (used by the Gemini
// commentator to push ai:commentary lines to all viewers/the engine).
// v731 — accepts optional originClientId; when provided, stamps _origin
// so receivers can filter. Default null = system event (the phone's
// target filter passes these through unconditionally so e.g. kpop:speak:end
// reaches every avatar regardless of target).
function broadcastAll(msg, originClientId = null) {
    const stamped = Object.assign({}, msg, { _origin: originClientId });
    const payload = JSON.stringify(stamped);
    for (const client of wss.clients) {
        if (client.readyState === 1) { try { client.send(payload); } catch {} }
    }
}
// v742 — debug fanout. Sends a debug:line payload only to clients that
// subscribed via debug:subscribe. Used for engine console capture +
// Shield logcat tee + TV Remote status forwarding. The payload includes
// ts (server-stamped epoch ms) and src tag so the viewer can color/label.
// v743 — added 500-line ring buffer so newly-subscribed viewers can see
// recent history (since they may have missed lines while their tab was
// closed). Buffer is in-memory only; survives until bridge restart.
// v745 — disk-backed persistence. Each line gets appended to
// ai-bridge/debug.log (NDJSON, one JSON object per line). File rotates
// when it exceeds DEBUG_LOG_MAX_BYTES → debug.log.1 (single archive).
// On bridge boot, the last DEBUG_RING_MAX lines are read from disk into
// the in-memory ring so the first viewer after a restart sees pre-restart
// history. Writes are async fire-and-forget — broadcast path stays fast.
const DEBUG_RING_MAX = 500;
const DEBUG_LOG_PATH = path.join(__dirname, "debug.log");
const DEBUG_LOG_ARCHIVE = path.join(__dirname, "debug.log.1");
const DEBUG_LOG_MAX_BYTES = 5 * 1024 * 1024;   // 5 MB then rotate
const debugRing = [];
let debugDiskBytes = 0;       // tracked from boot; used to decide rotation
let debugAppendsSinceCheck = 0;

// Load up to DEBUG_RING_MAX recent lines from disk on boot. Reads the
// active log + the archive if active is smaller than the ring. Tails by
// reading the whole file (capped to ~5MB), splitting on newlines, and
// taking the last N entries. Each entry is parsed as JSON; bad lines
// are skipped. Fails silently if the file doesn't exist (first run).
function _loadDebugRingFromDisk() {
    try {
        const buffers = [];
        let totalLines = 0;
        for (const filePath of [DEBUG_LOG_ARCHIVE, DEBUG_LOG_PATH]) {
            try {
                if (!fs.existsSync(filePath)) continue;
                const stat = fs.statSync(filePath);
                if (filePath === DEBUG_LOG_PATH) debugDiskBytes = stat.size;
                // Cap read at the file size or 6MB, whichever is smaller
                const buf = fs.readFileSync(filePath, "utf8");
                buffers.push(buf);
            } catch (e) { /* unreadable — skip */ }
        }
        const allLines = buffers.join("\n").split("\n");
        for (const line of allLines) {
            if (!line.trim()) continue;
            try {
                const obj = JSON.parse(line);
                if (obj && typeof obj === "object" && obj.line) {
                    debugRing.push(obj);
                    if (debugRing.length > DEBUG_RING_MAX) debugRing.shift();
                    totalLines++;
                }
            } catch { /* skip malformed line */ }
        }
        if (totalLines > 0) {
            console.log(`[debug-log] loaded ${debugRing.length} ring entries from disk (${totalLines} total parsed; ${(debugDiskBytes/1024).toFixed(1)} KB active)`);
        }
    } catch (e) {
        console.warn(`[debug-log] disk load failed: ${e.message}`);
    }
}
_loadDebugRingFromDisk();

function _rotateDebugLogIfNeeded() {
    debugAppendsSinceCheck++;
    if (debugAppendsSinceCheck < 50) return;   // only check every ~50 appends
    debugAppendsSinceCheck = 0;
    try {
        if (debugDiskBytes < DEBUG_LOG_MAX_BYTES) return;
        // Rotate: rename active → archive (replacing previous archive)
        try { fs.unlinkSync(DEBUG_LOG_ARCHIVE); } catch {}
        try {
            fs.renameSync(DEBUG_LOG_PATH, DEBUG_LOG_ARCHIVE);
            debugDiskBytes = 0;
            console.log(`[debug-log] rotated → debug.log.1 (was ${(DEBUG_LOG_MAX_BYTES/1024/1024).toFixed(1)} MB)`);
        } catch (e) {
            console.warn(`[debug-log] rotation failed: ${e.message}`);
        }
    } catch { /* nothing */ }
}

function broadcastDebug(line) {
    const stamped = Object.assign({ ts: Date.now() }, line);
    // v743 — push into ring buffer (drop oldest if full)
    debugRing.push(stamped);
    if (debugRing.length > DEBUG_RING_MAX) debugRing.shift();
    // v745 — also persist to disk (async fire-and-forget; failures
    // logged via ORIGINAL console.warn so we don't recurse through the
    // bridge-stdout intercept)
    try {
        const serialized = JSON.stringify(stamped) + "\n";
        debugDiskBytes += Buffer.byteLength(serialized, "utf8");
        fs.appendFile(DEBUG_LOG_PATH, serialized, (err) => {
            if (err) { /* swallow — too noisy to log every failed write */ }
        });
        _rotateDebugLogIfNeeded();
    } catch { /* swallow */ }
    const payload = JSON.stringify({ type: "debug:line", ...stamped });
    for (const client of wss.clients) {
        if (client.readyState !== 1) continue;
        if (!client._debugSub) continue;
        try { client.send(payload); } catch {}
    }
}
// v729 — targeted send. If msg._target is set to a clientId, delivers only
// to that client (per-client routing for the phone's "Remote debug target"
// pulldown). If _target is missing/empty/unmatched, falls back to
// broadcastAll. Returns the number of clients the message reached.
function routeOrBroadcast(msg) {
    const target = msg && msg._target;
    if (!target) { broadcastAll(msg); return wss.clients.size; }
    // Strip _target before sending so receivers don't see internal field
    const out = Object.assign({}, msg); delete out._target;
    const payload = JSON.stringify(out);
    let sent = 0;
    for (const client of wss.clients) {
        if (client.readyState !== 1) continue;
        if (client._clientId === target) {
            try { client.send(payload); sent++; } catch {}
        }
    }
    if (sent === 0) {
        // Target wasn't found (maybe disconnected) — fall back to broadcast
        // so the command still has a chance of being honored.
        console.warn(`[route] target client "${target}" not found, broadcasting (${wss.clients.size} clients)`);
        broadcastAll(out);
        return wss.clients.size;
    }
    return sent;
}
// v448 — Gemini Vision commentator. Reads the latest spectator JPEG
// (latestSpectatorFrame is a module-scope `let`, so the arrow always
// sees the freshest frame) and broadcasts one-line battle commentary.
// Key comes from process.env.GEMINI_API_KEY or POST /ai/commentary/key.
// Pull AI keys from the Windows Credential Manager (shared vault) into env so
// downstream modules pick them up unchanged. Windows-only; no-op elsewhere.
const aiCreds = require("./aiCreds.js");
aiCreds.loadKeysIntoEnv();
const { createCommentator } = require("./geminiCommentator.js");
const { generateCreature, generateAsset } = require("./geminiCommentator.js");
const aiProviders = require("./aiProviders.js");
// Home Assistant proxy + Blink motion watcher (token stays server-side).
const haBridge = require("./haBridge.js");
const capabilityProxy = require("./capabilityProxy.js");   // v1744 - capability proxy: borrow a peer's capability without taking its key
const keyTransfer = require("./keyTransfer.js");           // v1745 - deliberate, password-gated encrypted key MOVE
const incrementalUpdate = require("./incrementalUpdate.js"); // v1749 - incremental self-update (ingest + validate + restart)
const driveSync = require("./driveSync.js");                 // v1750 - pull incremental updates from a Drive folder (service account)
const driveOauth = require("./driveOauth.js");               // v1751 - OAuth installed-app token source (personal Drive)
// v740 — wire haSolar so the engine + Pip panel can read live solar
// values from Home Assistant. Module degrades gracefully when HA env
// vars aren't set (latest() returns { available: false, ... }).
const haSolar = require("./haSolar.js");
// v4063 — the SAME values read STRAIGHT OFF the Enphase IQ Gateway, no Home Assistant in the path.
// envoySolar.latest() answers the identical contract (available/stale/lastOkMs/values/roles), so
// _solar() below can hand either one to /ha/solar and nothing downstream can tell them apart.
// OPT-IN AND DEFAULTED OFF: SOLAR_SOURCE=envoy switches; unset keeps HA exactly as it was, because
// a box already reading solar through HA must not change behaviour because a new file landed.
const envoySolar = require("./envoySolar.js");
const ballAlerts = require("./ballAlerts.js");   // v1357 — Ball alert/pulse manager
const tvNotify = require("./tvNotifyBridge.js");   // v1868 — auto-toast engine events onto the TV
try { haSolar.start(); } catch (e) { console.warn("[ha-solar] start failed:", e.message); }
// v4063 — start the direct reader only when asked for. Both may run: envoySolar with no token
// logs one line and stays idle, so the cost of leaving this call in is a no-op on an HA-only box.
const SOLAR_SOURCE = (process.env.SOLAR_SOURCE || "ha").trim().toLowerCase();
if (SOLAR_SOURCE === "envoy") { try { envoySolar.start(); } catch (e) { console.warn("[envoy] start failed:", e.message); } }
// ONE PLACE DECIDES WHICH SOURCE ANSWERS, so /ha/solar and the mood tie-in can never disagree about
// where today's number came from -- two call sites each picking for themselves is how a panel ends
// up showing HA's stale copy beside the gateway's live one.
function _solar() { return SOLAR_SOURCE === "envoy" ? envoySolar : haSolar; }
// v1332 — optional solar/battery -> avatar mood tie (gated by ha-solar.json "mood": true,
// set from the solar gauges panel). Battery-centric so it's sign-convention-safe; only
// touches avatarMood when the band changes, so it never spams. Falls back to production
// presence when there's no battery role.
let _solarMoodBand = "";
function solarMoodTick() {
    try {
        const cfg = haSolar.getConfig(); if (!cfg || !cfg.mood) return;
        const s = haSolar.latest(); if (!s || !s.available) return;
        const batt = s.roles.battery ? parseFloat(s.roles.battery.state) : NaN;
        const pwr = s.roles.power ? parseFloat(s.roles.power.state) : NaN;
        let mood = "support", reason = "running on solar", band = "ok";
        if (!isNaN(batt)) {
            if (batt < 15) { mood = "alarm"; band = "low"; reason = "home battery low (" + Math.round(batt) + "%)"; }
            else if (batt < 30) { mood = "souring"; band = "dip"; reason = "battery draining (" + Math.round(batt) + "%)"; }
            else { mood = "support"; band = "ok"; reason = "battery healthy (" + Math.round(batt) + "%)"; }
        } else if (!isNaN(pwr)) {
            if (pwr > 50) { mood = "support"; band = "ok"; reason = "panels producing"; }
            else { mood = "souring"; band = "dip"; reason = "no solar production right now"; }
        } else return;
        if (band !== _solarMoodBand) {
            _solarMoodBand = band;
            avatarMood.mood = mood; avatarMood.reason = reason; avatarMood.ts = Date.now();
            try { broadcast({ type: "avatar:mood", mood, reason }); } catch {}
        }
    } catch {}
}
setInterval(solarMoodTick, 30000);
haBridge.start();
try { _startUpdateWatcher(); } catch (e) {}   // v1749 - opt-in incremental update drop-folder watcher
try { _startDrivePoll(); } catch (e) {}        // v1750 - opt-in Drive auto-pull (service account)
// RGB lights — OpenRGB SDK / CLI / HA, with automatic fallback (rgbBridge.js).
const rgbBridge = require("./rgbBridge.js");
rgbBridge.start();
// v1170 — go2rtc lifecycle: install/configure/detect/autostart the camera server.
const go2rtcBridge = require("./go2rtcBridge.js");
try { go2rtcBridge.startIfAuto().then(r => { if (r && r.pid) console.log("[go2rtc] autostarted (pid " + r.pid + ")"); setTimeout(() => { try { go2rtcBridge.startWebcamIfAuto().then(w => { if (w && w.ok && !w.skipped) console.log("[go2rtc] webcam auto-exposed on startup"); }).catch(() => {}); } catch {} }, 2500); }).catch(() => {}); } catch (e) { console.warn("[go2rtc] autostart skipped:", e.message); }
// v1210 — self-heal the bundled three.js viewer assets. Normally vendor/three ships
// in the zip; this only fires if it's missing (a ship-strip slip or a manual delete),
// re-fetching the r160 closure so the 3D viewers can't silently break again.
const ensureThree = require("./ensureThree.js");
try { if (!ensureThree.present()) ensureThree.ensure().then(r => { if (r && r.fetched) console.log("[three] self-healed vendor/three (" + r.fetched + " files)"); else if (r && !r.ok) console.warn("[three] vendor/three missing and fetch failed:", r.error); }).catch(() => {}); } catch (e) { console.warn("[three] ensure skipped:", e.message); }
// v1943 — same self-heal for the vendored htmx (core + SSE ext). Automatic, not a toggle: htmx is a
// static library, so the right "auto-install" is a presence-check + refetch, exactly like vendor/three.
const ensureHtmx = require("./ensureHtmx.js");
try { if (!ensureHtmx.present()) ensureHtmx.ensure().then(r => { if (r && r.fetched) console.log("[htmx] self-healed vendor/htmx (" + r.fetched + " files)"); else if (r && !r.ok) console.warn("[htmx] vendor/htmx missing and fetch failed:", r.error); }).catch(() => {}); } catch (e) { console.warn("[htmx] ensure skipped:", e.message); }

// v2859 -- Spark (3DGS renderer for splat_viewer.html). LAZY, NOT ON BOOT: three and htmx are needed by many
// pages, but Spark is needed by exactly one, and it is a ~MB fetch. Pulling it on every boot would spend the
// user's bandwidth on a page they may never open. It self-heals the first time that page asks -- which is what
// "auto install on first use" actually means here.
const ensureSpark = require("./ensureSpark.js");
// v1171 — generalized background-server lifecycle (Ollama, OpenRGB): install/detect/start/autostart.
const bgServicesBridge = require("./bgServicesBridge.js");
try { bgServicesBridge.startIfAuto().then(r => { if (r && r.started && r.started.length) console.log("[bgservices] autostarted: " + r.started.join(", ")); }).catch(() => {}); } catch (e) { console.warn("[bgservices] autostart skipped:", e.message); }
// v1978 — tunnelRegistry.startProbing() used to be called here, ~840 lines BEFORE the
// `const tunnelRegistry = require(...)` below, so it always threw "Cannot access 'tunnelRegistry'
// before initialization" (temporal dead zone) and the probe never started. Moved to right after the
// require. See the require site further down.
const cameraDiscoverBridge = require("./cameraDiscoverBridge.js");   // v1175 — LAN camera scan (ONVIF + RTSP)
let _runtimeFeatureCache = null;   // v1202 — /runtime probes 11 modules; cache so the route is instant (was blocking the event loop -> "Bun: checking..." stuck)
const cameraVisionBridge = require("./cameraVisionBridge.js");       // v1193 — grab a go2rtc frame + local Ollama vision describe
const phonecamBridge = require("./phonecamBridge.js");               // v1404 — pull an Android phone cam (IP Webcam app) over the LAN

// v1062 — Fallout 4 live game state via the Pip-Boy Companion App protocol.
// Self-gating: only connects when enabled (fallout.json). Read-only, single-player.
const falloutBridge = require("./falloutBridge.js");
try { falloutBridge.start({ log: (...a) => console.log("[fallout]", ...a) }); } catch (e) { console.warn("[fallout] start failed:", e.message); }

// v1063 — Starfield live state via the SFSE Console API plugin (POST /console on
// 127.0.0.1:55555). Self-gating on enabled (starfield.json). Read-only polling.
const starfieldBridge = require("./starfieldBridge.js");
try { starfieldBridge.start({ log: (...a) => console.log("[starfield]", ...a) }); } catch (e) { console.warn("[starfield] start failed:", e.message); }

// v1244 — X4: Foundations live state. Dual-mode (push: an X4 extension POSTs to
// /x4/state via djfhe_http; poll: we GET mycumycu's External App). Self-gating on
// x4.json, disabled by default.
const x4Bridge = require("./x4Bridge.js");
try { x4Bridge.start({ log: (...a) => console.log("[x4]", ...a) }); } catch (e) { console.warn("[x4] start failed:", e.message); }

// v1247 — EVE Online pilot telemetry via ESI + SSO (OAuth2). Cloud API, not a local
// port: register an app at developers.eveonline.com, then /eve/login once. eve.json.
const eveBridge = require("./eveBridge.js");
try { eveBridge.start({ log: (...a) => console.log("[eve]", ...a) }); } catch (e) { console.warn("[eve] start failed:", e.message); }

// v1248 — Skyrim SE/AE player telemetry via a Papyrus-written JSON file (PapyrusUtil),
// read by a file-watcher. No SKSE C++ plugin. Self-gating on skyrim.json.
const skyrimBridge = require("./skyrimBridge.js");
try { skyrimBridge.start({ log: (...a) => console.log("[skyrim]", ...a) }); } catch (e) { console.warn("[skyrim] start failed:", e.message); }

// v1263 — PS3 (webMAN MOD) outbound control. Sends HTTP web-commands to a jailbroken
// PS3 on the LAN. Disabled by default; set host/enabled via /ps3/config. ps3.json.
const ps3Bridge = require("./ps3Bridge.js");
try { ps3Bridge.setLogger((...a) => console.log("[ps3]", ...a)); ps3Bridge.start(); } catch (e) { console.warn("[ps3] start failed:", e.message); }

// v1275 — Windows system admin: firewall status/open (UAC-gated), keep-awake, opt-in
// self-update from Downloads. All Windows-only, off by default, nothing silent.
const sysadminBridge = require("./sysadminBridge.js");
// v3527 -- ONE DECLARATION OF "IS THE LISTENER RUNNING". sysadminBridge needs the fact at handoff time and
// this file owns the sentinel test, so the test is REGISTERED rather than reimplemented there or threaded
// through updateCheck's two callers.
try { sysadminBridge.setKpopProbe(() => _kpopAlive()); } catch {}
const vmBridge = require("./vmBridge.js");   // v1523 — VMware VM power control (vmrun): run/stop/restart the HA VM
try { vmBridge.setLogger((...a) => console.log("[vm]", ...a)); } catch {}
// v1569 — capture whether THIS boot is a relaunch (restart / auto-update) BEFORE sysadminBridge.start()
// clears the superseded flag. After listen() we use it to open server.html only if no browser reconnects.
// v2514 -- FRESH, not merely present. Nothing deletes this flag on startup any more (that delete was half of the
// auto-update race), so a flag from an update an hour ago can still be lying in %TEMP%. Existence alone would make
// every launch after it look like a relaunch. A handoff flag is seconds old; yesterday's is not.
const _WAS_RELAUNCH = (() => {
    try {
        const p = path.join(os.tmpdir(), "swek_superseded.flag");
        if (!fs.existsSync(p)) return false;
        return (Date.now() - fs.statSync(p).mtimeMs) < 90000;
    } catch { return false; }
})();
try { sysadminBridge.setLogger((...a) => console.log("[sys]", ...a)); sysadminBridge.start(); } catch (e) { console.warn("[sys] start failed:", e.message); }
// v1574 — NODE is now the default runtime. We NO LONGER auto-create use_bun.flag on boot.
// (Previously v1503 recreated it whenever it was absent, which silently forced Bun back ON
// after the user unchecked "Use Bun" — the flag is stripped on package, so every fresh/updated
// copy re-defaulted to Bun.) Absence of the flag now means Node; Settings -> Runtime writes the
// flag only when the user explicitly opts into Bun, and removing it sticks. Shipped WITHOUT the flag.

// v1070 — process control: start/stop/restart/send-stdin to an allow-list of
// programs (processes.json) the engine can drive from UI / voice / Twitch.
const processBridge = require("./processBridge.js");
try { processBridge.setLogger((...a) => console.log("[proc]", ...a)); } catch (e) {}

// v1054 — mirror the avatar's / engine's TTS to Home Assistant media_player
// speakers (Google / Roku). Two modes: "ha-tts" asks HA to synthesize via its
// own TTS entity (tts.piper) and play on the target (most reliable, no file
// serving); "bridge-wav" plays the bridge-made WAV via play_media using a LAN
// URL (the avatar's exact voice, needs HA to reach the bridge on the LAN).
const HA_SPEAKER_FILE = path.join(__dirname, "ha-speaker.json");
let haSpeakerCfg = (() => {
    const def = { enabled: false, target: "media_player.home_group", mode: "ha-tts", ttsEntity: "tts.piper" };
    try { return Object.assign(def, JSON.parse(fs.readFileSync(HA_SPEAKER_FILE, "utf8"))); } catch { return def; }
})();
function _lanBase() {
    try {
        const ifs = os.networkInterfaces();
        for (const nm of Object.keys(ifs)) for (const a of (ifs[nm] || []))
            if (a && a.family === "IPv4" && !a.internal && !/^169\.254\./.test(a.address)) return "http://" + a.address + ":" + PORT;
    } catch (e) {}
    return "http://127.0.0.1:" + PORT;
}
async function haSpeak(text, wavUrl) {
    if (!haSpeakerCfg.enabled || !haSpeakerCfg.target) return;
    const t = String(text || "").trim();
    try {
        if (haSpeakerCfg.mode === "bridge-wav" && wavUrl) {
            await haBridge.callService("media_player", "play_media", { entity_id: haSpeakerCfg.target, media_content_id: _lanBase() + wavUrl, media_content_type: "music", announce: true });
        } else if (t) {
            await haBridge.callService("tts", "speak", { entity_id: haSpeakerCfg.ttsEntity || "tts.piper", media_player_entity_id: haSpeakerCfg.target, message: t, cache: false });
        }
    } catch (e) { /* HA unreachable / bad target — silent */ }
}

// v1056 — Cast a picture / video to an HA display (Google TV / Nest Hub / Roku)
// via media_player.play_media. A media_content_id starting with "/" is served
// by THIS bridge, so it is rewritten to a LAN URL the cast device can fetch.
const HA_CAST_FILE = path.join(__dirname, "ha-cast.json");
let haCastCfg = (() => { const def = { target: "" }; try { return Object.assign(def, JSON.parse(fs.readFileSync(HA_CAST_FILE, "utf8"))); } catch { return def; } })();
let _lastVoice = null;   // v1059 — last voice command received (for /voice/last)
async function haCast(target, url, type) {
    const tgt = String(target || haCastCfg.target || "").trim();
    let id = String(url || "").trim();
    if (!tgt || !id) throw new Error("need target + url");
    if (id[0] === "/") id = _lanBase() + id;                       // engine-folder file -> LAN URL
    const ct = type === "video" ? "video" : type === "audio" ? "music" : type === "url" ? "url" : "image";
    return haBridge.callService("media_player", "play_media", { entity_id: tgt, media_content_id: id, media_content_type: ct });
}
// True mDNS/Zeroconf LAN discovery (mdnsDiscovery.js) — finds HA + other services.
// v1147 — bonjour-service uses node:dgram (UDP multicast), which trips a Bun-on-Windows
// panic ("No handlers set on Socket") that crashes the whole process. Skip the dgram
// startup under Bun (mDNS is a LAN-discovery convenience, not core); it runs normally on
// Node. The modules still load so /net/mdns + status routes stay graceful.
const _isBunRuntime = typeof Bun !== "undefined" || !!(process.versions && process.versions.bun);
// v1183 — Bun/Windows panics ("No handlers set on Socket") on named-pipe
// net.connect, which is how the engine pokes the KPopListener. On Bun, return a
// stub socket that buffers the write and drops a *Request*.json into
// %TEMP%/KPopListener instead — the listener's file watcher consumes it, so
// toasts/speech still work and Bun never touches the pipe. On Node, the real pipe.
function kpopPipeConnect(pipePath) {
    if (!_isBunRuntime) return net.connect(pipePath);
    const EventEmitter = require("events");
    const s = new EventEmitter();
    s._buf = "";
    s.setTimeout = function () {};
    s.destroy = function () {};
    s.write = function (data, enc, cb) { try { s._buf += data; } catch {} const done = (typeof enc === "function") ? enc : cb; if (done) try { done(); } catch {} return true; };
    s.end = function () { try { const dir = path.join(os.tmpdir(), "KPopListener"); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "Bridge" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + "Request.json"), s._buf || "{}"); } catch {} };
    setImmediate(() => { try { s.emit("connect"); } catch {} });
    return s;
}
const mdns = require("./mdnsDiscovery.js");
const mdnsAd = require("./mdnsAdvertise.js");
// *** v4147 -- THE GUARD SAID "Bun/Windows" AND CHECKED ONLY "Bun". *** v1147's comment above names the cause
// exactly: bonjour-service's node:dgram multicast trips a panic ON BUN-ON-WINDOWS ("No handlers set on
// Socket") that takes the whole process down. The condition never mentioned the platform, so EVERY Bun run
// lost mDNS -- and start-steamdeck.sh PREFERS Bun, which meant a Steam Deck peer gave up `.local` discovery
// to dodge a Windows bug it can never hit. The UDP 47474 beacon still worked, so the box still joined the
// fleet by IP; it was quietly a weaker peer than the hardware allows, for no reason that applied to it.
//
// MEASURED BEFORE NARROWING, not argued from the comment: Bun 1.3.11 on Linux x64 was made to require the
// real mdnsDiscovery.js and mdnsAdvertise.js and call start() on both. Discovery came up browsing 9 service
// types, the advertiser started, neither threw, and the process was still alive six seconds later. NO PANIC.
// The Windows half is left exactly as it was -- it is a real crash and this box cannot test it, so the
// platform that reported it keeps the workaround and the platforms that never had it get their discovery back.
if (_isBunRuntime && process.platform === "win32") {
    console.log("[bun] skipping mDNS (dgram/UDP) — works around a Bun/Windows socket panic; reach the engine by IP, or run on Node for .local discovery");
    try { const cache = JSON.parse(fs.readFileSync(path.join(__dirname, "discovery-cache.json"), "utf8")); if (cache && (Date.now() - (cache.ts || 0) < 30 * 60 * 1000)) console.log("[bun] using Node-primed discovery cache: " + ((cache.cameras || []).length) + " camera(s), " + ((cache.mdns || []).length) + " mDNS, " + ((cache.roku || []).length) + " Roku" + (cache.falloutHost ? ", Fallout@" + cache.falloutHost : "") + " from " + Math.round((Date.now() - cache.ts) / 1000) + "s ago (run bun-prime.js on Node to refresh)"); } catch {}
} else {
    mdns.start();
    // v680 — also ADVERTISE this engine on mDNS so devices can reach it by a friendly name.
    // v1610 — no hardcoded name here: mdnsAdvertise resolves it (saved config > MDNS_NAME env > brand default
    // "SweK Engine <ip-octet>"), so the Settings -> Network / mDNS editor and the per-box default both work.
    try { mdnsAd.start({ port: PORT, version: "v680" }); }
    catch (e) { console.warn("[mdnsAdvertise] start failed:", e?.message); }
}
// Kaggle bridge — submit notebooks to Kaggle, poll status, pull outputs into GPU_Assets/.
const kaggleBridge = require("./kaggleBridge.js");
// v1616 — gossip name registry: ip -> friendly name, propagated peer-to-peer over TCP so names cross a
// client-isolating AP that UDP/mDNS can't. Self entry uses the editable mDNS name (falls back to OS hostname).
const nameRegistry = require("./nameRegistry.js");
function _selfLanIps() {
    const out = []; try {
        const ifs = os.networkInterfaces();
        for (const nm of Object.keys(ifs)) for (const a of (ifs[nm] || [])) { if (a && a.family === "IPv4" && !a.internal) out.push(a.address); }
    } catch {}
    return out;
}
// v1620 — make an image URL reachable by a cast device on the LAN: rewrite localhost/127.* to this box's LAN IP,
// and turn a relative path into an absolute http://<lanip>:<port>/... URL. Real external URLs pass through.
function _lanAbsUrl(u) {
    u = String(u || "").trim(); if (!u) return "";
    const ip = _selfLanIps()[0] || "";
    if (/^https?:\/\//i.test(u)) { if (ip) u = u.replace(/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, "http://" + ip + ":" + PORT); return u; }
    if (ip) return "http://" + ip + ":" + PORT + (u.startsWith("/") ? u : "/" + u);
    return u;
}
// v1624 — which local display incoming cross-network art casts to. Set from Settings -> Art Frame; if unset, the
// first available media_player is used.
function _frameDefaultEntity() {
    try { const f = path.join(__dirname, "frame.config.json"); if (fs.existsSync(f)) { const j = JSON.parse(fs.readFileSync(f, "utf8")); if (j && j.defaultEntity) return String(j.defaultEntity); } } catch {}
    return "";
}
async function _castArt(url, title) {
    if (!url) return { ok: false, error: "no url" };
    let entity = _frameDefaultEntity();
    if (!entity) { try { const list = await haBridge.states("media_player"); if (list && list[0]) entity = list[0].entity_id; } catch {} }
    if (!entity) return { ok: false, error: "no media_player" };
    try { const r = await haBridge.callService("media_player", "play_media", { entity_id: entity, media_content_id: url, media_content_type: "image/jpeg", extra: { metadata: { metadataType: 0, title: title || "SweK Art" } } }); return { ok: !!(r && r.ok), entity }; } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
}
try {
    nameRegistry.init({
        ips: _selfLanIps,
        name: () => { try { const st = mdnsAd && mdnsAd.status && mdnsAd.status(); return (st && st.configuredName) || os.hostname(); } catch { return os.hostname(); } },
    });
} catch (e) { console.warn("[nameRegistry] init failed:", e && e.message); }
// v1617 — cloud link: register with a SweK rendezvous server (cloud/swek-rendezvous/) so off-LAN boxes/users
// can find + reach this engine across NAT. Uses the same friendly name as the gossip registry.
const cloudLink = require("./cloudLink.js");
try {
    cloudLink.init({
        name: () => { try { const st = mdnsAd && mdnsAd.status && mdnsAd.status(); return (st && st.configuredName) || os.hostname(); } catch { return os.hostname(); } },
        // v1618 — a remote box's announce, relayed via the cloud, takes the SAME path a LAN /announce does:
        // dedup by id (announceBridge) -> avatar cameo + toast. Runs on the poll timer, after announceBridge loads.
        onAnnounce: (ann) => { try {
            // v1624 — a cross-network "frame" message casts art to this box's display instead of firing a cameo.
            if (ann && ann.frame && ann.frame.url) { _castArt(ann.frame.url, ann.frame.title).then((r) => { pushAvatarEvent({ kind: "toast", title: "\uD83D\uDDBC\uFE0F Incoming art", message: r.ok ? ("cast to " + r.entity) : ("frame: " + (r.error || "failed")) }); }).catch(() => {}); return; }
            const r = announceBridge.receive(ann); if (r && r.new) { const a = r.announcement; try { console.log("[peer] " + ((a.annKind === "update" || a.kind === "update") ? a.text : ((a.fromName ? a.fromName + ": " : "") + a.text)) + " (remote)"); } catch {} pushAvatarEvent({ kind: "announce", id: a.id, from: a.from, fromName: a.fromName, avatar: a.avatar, annKind: a.kind, text: a.text, gestures: a.gestures, ttlMs: a.ttlMs }); pushAvatarEvent({ kind: "toast", title: "\uD83D\uDCE3 " + a.fromName + " (remote)", message: a.text }); if (a.avatar) { try { peerAvatarSync.pull(a.fromName || a.from, a.avatar, a.from).catch(() => {}); } catch {} } } } catch {} },
    });
} catch (e) { console.warn("[cloudLink] init failed:", e && e.message); }
// v798 — Google Sheets bridge (read/write with service-account auth)
const sheetsBridge = require("./sheetsBridge.js");
// v799 — Universal Asset Library (cross-client shared catalog)
const assetLibraryBridge = require("./assetLibraryBridge.js");
try { assetLibraryBridge.init({ getExternalDir: () => externalAssetsDir() }); } catch (e) { console.warn("[assetLibrary] init:", e && e.message); }   // v1632 — library lives in the external assets folder, not the version dir
const assetSync = require("./assetSync.js");   // v1433 — peer-to-peer model-dir sync
try { assetSync.prunePeers(); } catch {}   // v1845 — drop any saved non-LAN junk (api.github.com, docker bridges) at boot
const peerAvatarSync = require("./peerAvatarSync.js");   // v1636 — Peer Avatar Visit Synch (pull a peer's avatar, capped)
try { peerAvatarSync.init({ getBudgetMB: () => { try { return assetSync.getSettings().peerAvatarMB; } catch { return 150; } } }); } catch (e) { console.warn("[peerAvatarSync] init:", e && e.message); }
const peerFilesBridge = require("./peerFilesBridge.js");   // v1591 — grab/send files to a peer's Downloads
const assetDiscovery = require("./assetDiscovery.js");   // v1436 — LAN auto-detect (UDP beacon)
const { PeerPresence } = require("./peerPresence.js");   // v1734 - sticky peer presence (#8): hold a recently-seen peer through a momentary source gap
const _peerPresence = new PeerPresence({ graceMs: 40000 });
const mpAiBrain = require("./mpAiBrain.js");   // v1461 — Phase 2: distributed enemy-AI workers
const mpChess = require("./mpChess.js");       // v1473 — chess r4: host-authoritative distributed chess rooms
const mpOgre  = require("./mpOgre.js");         // v1481 — OGRE remote-commander relay (state up / orders down)
// v1438 — GPU COMPUTE DELEGATION: when a "compute host" is set, forward GPU-heavy
// routes to that host engine (which has the GPU). Results sync back via /sync.
const _DELEGATE_PREFIXES = ["/asset-pipeline/", "/comfyui/", "/diffuser/"];
function _delegateHost(req) {
    if (req.headers["x-swek-proxied"]) return null;   // loop guard: already proxied
    const host = (() => { try { return assetSync.getSettings().computeHost; } catch { return ""; } })();
    if (!host) return null;
    const p = String(req.url || "").split("?")[0];
    return _DELEGATE_PREFIXES.some((pre) => p.startsWith(pre)) ? host : null;
}
// v3744 -- reads the shared cross-platform detector (_capsGpu / _capsGpuAccel) rather than running its OWN
// nvidia-only probe. The old version hard-coded darwin to present:false -- so /self/probe reported "no GPU" on
// every Mac -- AND cached the first result forever, so a probe that ran before the boot prime finished would
// pin present:false permanently. Now it is a cheap synchronous read of the primed name, refreshed 5-minutely,
// with a note that names the acceleration path. NVIDIA still reads exactly { present:true, accel:"cuda" }.
function _probeGpu(cb) {
    const name = _capsGpuName(), accel = _capsGpuAccelName();
    const present = !!name;
    const note = accel === "cuda" ? "NVIDIA CUDA" : accel === "rocm" ? "AMD ROCm" : accel === "metal" ? "Apple Metal / MLX"
               : accel === "amd" ? "AMD" : accel === "intel" ? "Intel" : (present ? "GPU" : "CPU only");
    try { cb({ present, name: name || null, accel: present ? accel : "cpu", note }); } catch {}
}
// v1460 - SweK "best host" routing. Each engine measures a capability score
// (dedicated NVIDIA GPU dominates, else CPU cores + RAM) and broadcasts it in
// the discovery beacon; /sync/best ranks the live pool so a client can switch
// to the fastest reachable engine and/or point GPU compute at the GPU machine.
let _selfCapsCache = null;
// v3744 -- the 1000+ COMPUTE tier is reserved for GPUs that can actually run the engine's CUDA-oriented jobs.
// A GPU is now DETECTED and NAMED on Macs/AMD/Intel (so labels + fleet views stop saying "no GPU"), but a
// Metal/Intel/AMD-display GPU must NOT win best-host routing for a CUDA workload it cannot run. Legacy peers
// that send no `accel` are treated as before (compute-capable) so existing NVIDIA peers never get demoted.
function _isComputeAccel(a) { return a == null || a === "cuda" || a === "rocm"; }
function _scoreCaps(c) {
    if (c && c.gpu && _isComputeAccel(c.accel)) return 1000 + (c.vramGb || 0) * 60 + (c.cores || 0) * 10;
    return (c && c.cores || 0) * 100 + (c && c.ramGb || 0) * 4;
}
function _selfCaps(cb) {
    if (_selfCapsCache) return cb(_selfCapsCache);
    const cores = (os.cpus() || []).length || 1;
    const ramGb = Math.round(os.totalmem() / 1e9);
    const host = os.hostname();
    const done = (gpu, vramGb) => {
        const c = { host, gpu: gpu || null, vramGb: vramGb || 0, cores, ramGb };
        // v3744 -- carry the acceleration kind so _scoreCaps can keep the CUDA compute tier for CUDA-capable
        // hardware only, while still NAMING a Metal/AMD/Intel GPU in labels + fleet views.
        c.accel = gpu ? (_capsGpuAccelName() !== "cpu" ? _capsGpuAccelName() : "cuda") : "cpu";
        try { const _pid = peerIdentity.self(); c.id = _pid.id; c.name = _pid.name; } catch {}   // v1676 — stable identity in caps
        c.score = _scoreCaps(c);
        c.label = gpu ? (host + " \u00b7 " + gpu + (vramGb ? " " + vramGb + "GB" : "")) : (host + " \u00b7 " + cores + "-core CPU, " + ramGb + "GB");
        _selfCapsCache = c;
        // v1778 — version is NOT cached: read fresh from main.js every call so peers see the correct version
        // after an in-place update without a restart. (The GPU/CPU fields are safe to cache; version is not.)
        try { c.version = (sysadminBridge.updateStatus() || {}).current || 0; } catch { c.version = 0; }
        cb(c);
    };
    // v3744 -- Macs have a GPU (Metal). Report the detected name so the fleet stops labelling every Mac "no GPU";
    // vram is left 0 (unified memory isn't dedicated VRAM) and accel=metal keeps it OFF the CUDA compute tier.
    if (process.platform === "darwin") return done(_capsGpuName() || null, 0);
    try {
        require("child_process").execFile("nvidia-smi", ["--query-gpu=name,memory.total", "--format=csv,noheader"], { timeout: 4000 }, (err, stdout) => {
            if (!err && stdout && stdout.trim()) {
                const parts = stdout.trim().split("\n")[0].split(",");
                const name = (parts[0] || "").trim();
                const vramGb = Math.round((parseInt((parts[1] || "").replace(/[^0-9]/g, ""), 10) || 0) / 1024);
                done(name || null, vramGb);
            } else done(_capsGpuName() || null, 0);   // v3744 -- AMD/Intel (no nvidia-smi) still have a GPU; name it
        });
    } catch { done(_capsGpuName() || null, 0); }
}
function _bestHost(cb) {
    _selfCaps(self => {
        const selfUrl = assetSync.selfUrl(PORT);
        const mk = (url, c, isSelf) => ({ url, host: c.host || null, gpu: c.gpu || null, vramGb: c.vramGb || 0, cores: c.cores || 0, ramGb: c.ramGb || 0, score: typeof c.score === "number" ? c.score : _scoreCaps(c), label: c.label || (c.gpu ? ((c.host || url) + " \u00b7 " + c.gpu) : ((c.host || url) + " \u00b7 " + (c.cores || "?") + "-core")), self: !!isSelf });
        const pool = [mk(selfUrl, self, true)];
        try { for (const d of assetDiscovery.discovered()) pool.push(mk(d.url, d.caps || {}, false)); } catch {}
        pool.sort((a, b) => b.score - a.score);
        cb({ ok: true, best: pool[0], bestGpu: pool.find(x => x.gpu) || null, self: mk(selfUrl, self, true), pool });
    });
}
function _proxyToHost(req, res, host) {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", async () => {
        const body = Buffer.concat(chunks);
        try {
            const headers = { "x-swek-proxied": "1" };
            for (const [k, v] of Object.entries(req.headers)) { const lk = k.toLowerCase(); if (["host", "connection", "content-length", "accept-encoding", "origin", "referer", "cookie", "user-agent"].includes(lk) || lk.startsWith("sec-")) continue; headers[k] = v; }   // 2026-12-27 -- it is this bridge that asks the other, not the page: the other would refuse a page that is not its own, and has no use for this one's session
            const r = await fetch(host.replace(/\/+$/, "") + req.url, { method: req.method, headers, body: (req.method === "GET" || req.method === "HEAD") ? undefined : body, signal: AbortSignal.timeout(1800000) });   // 30 min — CPU model runs are slow
            const ab = await r.arrayBuffer();
            res.writeHead(r.status, { "Content-Type": r.headers.get("content-type") || "application/octet-stream" });
            res.end(Buffer.from(ab));
        } catch (e) {
            res.writeHead(502, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: "GPU compute host unreachable: " + (e && e.message) }));
        }
    });
}
const meshyBridge = require("./meshyBridge.js");   // v1349 — Meshy 6 cloud image->3D connector
const camoufoxBridge = require("./camoufoxBridge.js");   // v951 — Camoufox install + detect (anti-detect scraping browser)
const scrapeBridge = require("./scrapeBridge.js");       // v952 — warm Camoufox daemon: the IE-WebBrowser-control verbs reborn
const webwrightBridge = require("./webwrightBridge.js"); // v953 — Webwright authoring layer + scraper skills library
const petfbiBridge = require("./petfbiBridge.js");       // v955 — PetFBI shared posting board (admin coordination)
const petfbiPipeline = require("./petfbiPipeline.js");   // v2094 — report->post pipeline (fetch/GPS/images/compose/route)

// v2091 — flatten a PetFBI report email into the Lost Pet Board's minimal report
// shape. Kept in sync with parsePetFbiEmail() in petfbi-board.html: we only extract
// what the board + the Facebook-post template need (title, petType, sex, status,
// reportId dedupe key, location, link) and ignore all the other report detail.
function parsePetFbiBoardEmail(raw) {
    const text = String(raw || "").replace(/\r/g, "");
    const lines = text.split("\n").map((l) => l.trim());
    const cap = (s) => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1).toLowerCase();
    const val = (label) => {
        const re = new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*:\\s*(.+)$", "i");
        for (const l of lines) { const m = l.match(re); if (m) return m[1].trim(); }
        return "";
    };
    const PT = ["Dog", "Cat", "Bird", "Rabbit"];
    let headline = "", hRe = /^(Lost|Found|Reunited)\s+([A-Za-z]+)\s*[-–—]\s*(.+)$/i;
    for (const l of lines) { if (hRe.test(l)) { headline = l; break; } }
    let kind = "", petType = "", petName = "", title = "";
    if (headline) { const m = headline.match(hRe); kind = m[1].toLowerCase(); petType = cap(m[2]); petName = m[3].trim(); title = cap(kind) + " " + petType + " - " + petName; }
    const status = (kind === "reunited") ? "archived" : "new";
    let sexRaw = val("M/F") || val("Sex") || val("Gender"), sex = "";
    if (/^m/i.test(sexRaw)) sex = "Male"; else if (/^f/i.test(sexRaw)) sex = "Female";
    const reportId = val("Pet FBI Report ID") || val("Report ID");
    const location = val("Location Specifics") || val("Location") || val("State, Zip");
    let link = ""; const urlRe = /(https?:\/\/[^\s"'<>]+)/i;
    for (let i = 0; i < lines.length; i++) {
        if (/view full report|open report/i.test(lines[i])) {
            for (let k = i; k < Math.min(i + 3, lines.length); k++) { const u = lines[k].match(urlRe); if (u) { link = u[1]; break; } }
            if (link) break;
        }
    }
    if (!link) { const any = text.match(/https?:\/\/[^\s"'<>]*petfbi[^\s"'<>]*/i); if (any) link = any[0]; }
    return { ok: !!(title && reportId), source: "petfbi", title, petType: PT.includes(petType) ? petType : "Other", sex, status, reportId, location, landmark: "", link, kind, petName };
}

// v2092 — PawBoost alert parser (label-on-line, value-on-next-line; summary in subject).
function parsePawBoostBoardEmail(raw) {
    const text = String(raw || "").replace(/\r/g, "");
    const lines = text.split("\n").map((l) => l.trim());
    const cap = (s) => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1).toLowerCase();
    const val = (label) => {
        const re = new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*:?\\s*$", "i");
        for (let i = 0; i < lines.length; i++) { if (re.test(lines[i]) && i + 1 < lines.length) { const v = lines[i + 1].trim(); if (v) return v; } }
        return "";
    };
    let petName = "", petType = "", kind = "", loc = "", reportId = "";
    const subj = lines.find((l) => /have you seen .+\?/i.test(l)) || "";
    const m = subj.match(/have you seen\s+(.+?)\?\s*(lost|found|reunited)\s+(cat|dog|bird|rabbit|pet)\s+in\s+(.+?)\s*\(id:\s*(\d+)/i);
    if (m) { petName = m[1].trim(); kind = m[2].toLowerCase(); petType = cap(m[3]); loc = m[4].trim(); reportId = m[5]; }
    const name = val("Name") || petName, species = val("Species") || petType, sexRaw = val("Sex");
    const pbId = val("PawBoost ID") || reportId, locSeen = val("Location Last Seen") || loc;
    const landmark = val("Nearest Landmark") || val("Last seen near") || "";
    petType = cap(species || petType || "Pet"); if (!["Cat", "Dog", "Bird", "Rabbit"].includes(petType)) petType = "Other";
    let sex = ""; if (/^m/i.test(sexRaw)) sex = "Male"; else if (/^f/i.test(sexRaw)) sex = "Female";
    const status = /reunited/i.test(text) ? "archived" : "new";
    const finalName = name || petName || "Unknown"; kind = kind || "lost";
    const title = cap(kind) + " " + petType + " - " + finalName;
    let link = ""; const u = text.match(/https?:\/\/(?:www\.)?pawboost\.com\/[^\s"'<>]+/i); if (u) link = u[0];
    return { ok: !!(finalName && (pbId || reportId)), source: "pawboost", title, petType, sex, status, reportId: String(pbId || reportId), location: locSeen, landmark, link, kind, petName: finalName };
}

// auto-detect the source and dispatch
function parseReportBoardEmail(raw) {
    const t = String(raw || "");
    if (/pawboost/i.test(t) || /have you seen .+\?/i.test(t)) return parsePawBoostBoardEmail(raw);
    return parsePetFbiBoardEmail(raw);
}
const mapsBridge = require("./mapsBridge.js");           // v1629 — server-side Google Maps (geocode + static map, key hidden)
const biglybtBridge = require("./biglybtBridge.js");     // v1635 — BiglyBT control via its Web Remote (Transmission RPC)
const webtorrentBridge = require("./webtorrentBridge.js");   // v2347 — native P2P seeding of SweK's own output folders
const emailRulesBridge = require("./emailRulesBridge.js"); // v1122 — generic Excel-driven email rule engine
const assetIngest = require("./assetIngest.js");   // v1366 — GPU_Assets ingest + Downloads watcher
try { assetIngest.init({ getRoot: () => externalAssetsDir() || path.join(ENGINE_ROOT, "GPU_Assets") }); } catch (e) { console.warn("[assetIngest] init:", e && e.message); }
const assetMigrate = require("./assetMigrate.js");   // v1556 — first-boot move of a prior version's user-added assets into this build
try { assetMigrate.init({ engineRoot: ENGINE_ROOT, getExternalDir: () => externalAssetsDir() }); assetMigrate.setLogger((...a) => console.log("[assetMigrate]", ...a)); } catch (e) { console.warn("[assetMigrate] init:", e && e.message); }
const assetHeights = require("./assetHeights.js");   // v1376 — native/target height store for spawn-scale normalisation
try { assetHeights.init({}); } catch (e) { console.warn("[assetHeights] init:", e && e.message); }
const flowHooksBridge = require("./flowHooksBridge.js");   // v1134 — outbound webhooks to Power Automate
const bookloreBridge = require("./bookloreBridge.js");     // v1135 — self-hosted BookLore ebook/comics library
const comicBridge = require("./comicBridge.js");           // v1138 — built-in cross-platform .cbz/.cbr viewer
const pdfExtractBridge = require("./pdfExtractBridge.js"); // PDF Extract page: images out of PDFs / folders, then move the PDFs
const autoInstall = require("./autoInstall.js");           // v1199 — Auto-Install registry: per-panel deps + global auto toggle
const mlxInstallBridge = require("./mlxInstallBridge.js"); // v1139 — Mac MLX server install/detect
const gpuTaskManBridge = require("./gpuTaskManBridge.js"); // UNNUMBERED -- gputaskman.html: install, snapshot and an Ollama session for github.com/shanselman/gputaskman
const keepAwakeBridge = require("./keepAwakeBridge.js");   // v1149 — hold the PC awake during long cloud jobs
const { fromHere, atHome, goesBy, halt, alias, refuse } = require("./fromHere.js");   // 2026-12-25 -- a page of this bridge, or another website that is open in the same browser
const { createOtherBox } = require("./otherBox.js");       // 2026-12-27 -- /box/<address>/<path>: a page of this box works another SweK box through this bridge
const terminalBridge = require("./terminalBridge.js");     // v1154 — localhost-only opt-in shell (xterm.js terminal)
const googleHomeBridge = require("./googleHomeBridge.js");  // v1162 — mint the ha-google-home master token
const printingPressBridge = require("./printingPressBridge.js"); // v1136 — Printing Press agent-CLI catalog
const agentCookieBridge = require("./agentCookieBridge.js");   // v1136 — AgentCookie (macOS cookie sync)
// v1134 — fire a flow hook after a route's own result resolves, without blocking it.
function _fireHookOnOk(event, p, pick, when) { return Promise.resolve(p).then(r => { try { if (r && r.ok && (!when || when(r))) flowHooksBridge.fire(event, pick ? pick(r) : r); } catch {} return r; }); }
const workbookBridge = require("./workbookBridge.js");     // v1124 — assemble VBA folders into .xlsm/.xlsb workbooks
const packagerBridge = require("./packagerBridge.js");     // v1125 — Gmail-safe copy of the whole engine
const githubBridge = require("./githubBridge.js");         // v1126 — manage your GitHub repos + publish releases
const NEXT = require("./routes/next.js");                       // 2026-12-30 -- what a part of the routes answers when none of them took the request
const tinydroidRoutes = require("./routes/tinydroid.js");     // 2026-12-30 -- /tinydroid/*
const githubRoutes = require("./routes/github.js");           // 2026-12-24 -- /github/*
const aiRoutes = require("./routes/ai.js");
const apiRoutes = require("./routes/api.js");
const assetPipelineRoutes = require("./routes/asset-pipeline.js");
const assetsRoutes = require("./routes/assets.js");
const authRoutes = require("./routes/auth.js");
const avatarRoutes = require("./routes/avatar.js");
const box3dRoutes = require("./routes/box3d.js");
const brainRoutes = require("./routes/brain.js");
const brewRoutes = require("./routes/brew.js");
const bridgeRoutes = require("./routes/bridge.js");
const camRoutes = require("./routes/cam.js");
const cameraRoutes = require("./routes/camera.js");
const capRoutes = require("./routes/cap.js");
const castRoutes = require("./routes/cast.js");
const celltrackRoutes = require("./routes/celltrack.js");
const clientsRoutes = require("./routes/clients.js");
const cloudRoutes = require("./routes/cloud.js");
const comfyuiRoutes = require("./routes/comfyui.js");
const demosRoutes = require("./routes/demos.js");
const diffuserRoutes = require("./routes/diffuser.js");
const dioramaRoutes = require("./routes/diorama.js");
const discordRoutes = require("./routes/discord.js");
const ffmpegRoutes = require("./routes/ffmpeg.js");
const genRoutes = require("./routes/gen.js");
const haRoutes = require("./routes/ha.js");
const hostingRoutes = require("./routes/hosting.js");
const installRoutes = require("./routes/install.js");
const keyRoutes = require("./routes/key.js");
const kpopRoutes = require("./routes/kpop.js");
const launchRoutes = require("./routes/launch.js");
const modelsRoutes = require("./routes/models.js");
const mpRoutes = require("./routes/mp.js");
const netRoutes = require("./routes/net.js");
const peerRoutes = require("./routes/peer.js");
const petfbiRoutes = require("./routes/petfbi.js");
const procRoutes = require("./routes/proc.js");
const raycastRoutes = require("./routes/raycast.js");
const rokuRoutes = require("./routes/roku.js");
const runtimeRoutes = require("./routes/runtime.js");
const selfRoutes = require("./routes/self.js");
const shieldRoutes = require("./routes/shield.js");
const spectatorRoutes = require("./routes/spectator.js");
const swekRoutes = require("./routes/swek.js");
const sysRoutes = require("./routes/sys.js");
const systemRoutes = require("./routes/system.js");
const taskerRoutes = require("./routes/tasker.js");
const tvRoutes = require("./routes/tv.js");
const twitchRoutes = require("./routes/twitch.js");
const updateRoutes = require("./routes/update.js");
const variantsRoutes = require("./routes/variants.js");
const visitorRoutes = require("./routes/visitor.js");
const tunnelVisitor = require("./tunnelVisitor.js");         // 2026-12-24 -- who came through a tunnel, and that they log in
const townMachines = require("./townMachines.js")({   // 2026-12-31 -- the owner's other computers, for the little houses in avatar-town.html
    self: async () => { const { activityOf } = await import("../tools/roundhouse/activity.mjs"); return { ...peerIdentity.self(), version: _currentVersion(), doing: activityOf(globalThis.__swekActiveRun || require("./labRun.js").doing()) }; },
    heard: () => assetDiscovery.discovered().map((d) => ({ url: d.url, name: (d.caps && (d.caps.name || d.caps.host)) || "", lastSeen: d.lastSeen })), saved: () => assetSync.loadPeers(), known: (u) => peerIdentity.regByUrl(u), ask: (u) => _peerJSON(_peerBase(u), "/fabric/whoami?probe=1", "GET", null, 2500),
    roster: () => Object.values(JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "..", "tools", "roundhouse", "lighthouse-roster.json"), "utf8")).peers || {}) });
const townRoutes = require("./routes/town.js");               // 2026-12-24 -- /town/*: friends in avatar-town.html
const sourceChainBridge = require("./sourceChainBridge.js"); // v3964 — clone -> verify -> STOP; publish is a second, gated press
const rustdeskBridge = require("./rustdeskBridge.js");
const tailremoteBridge = require("./tailremoteBridge.js");   // v4944 -- TailRemote noticed, never installed: /node/caps `tailremote`
const crossdeskBridge = require("./crossdeskBridge.js");   // v2980 - a SECOND remote-desktop option beside RustDesk, not instead of it: browser web client, LGPL, higher OS floor.
const nearShareBridge = require("./nearShareBridge.js");
const benchCollectBridge = require("./benchCollectBridge.js");   // v2985 - fleet benchmark scores, one owner for /bench/*
   // v2981 - reach devices with NO SweK on them (a phone). Two protocols, never merged.
const peerIdentity = require("./peerIdentityBridge.js");      // v1676 — stable per-engine identity + peer dedup/favorites
// v1682 — track recent remote (Cloudflare-tunnel) page visitors for the "SweK REMOTES" gauge + the (Remote) header tag.
const _remoteSeen = new Map();   // key -> { ip, lastSeen, ua }
function _isRemoteReq(req) { try { return !!(req.headers["cf-connecting-ip"] || req.headers["cf-ray"]); } catch { return false; } }
const _sessionNames = new Map();   // v1683 — ve_session token -> display name (e.g. "Hiring Agent #2")
function _sessionName(req) { try { const t = _cookie(req, "ve_session"); return (t && _sessionNames.get(t)) || ""; } catch { return ""; } }
function _noteRemote(req) {
    try { if (!_isRemoteReq(req)) return; const ip = req.headers["cf-connecting-ip"] || req.headers["cf-ray"] || "remote";
        const prev = _remoteSeen.get(ip) || {};
        const _isNewRemote = !prev.lastSeen;   // v1937 — first time we've ever seen this IP this session
        // v1914 — prefer a remembered per-IP name, then the session name, then any prior name.
        let saved = ""; try { saved = remoteVisitors.nameFor(ip); } catch {}
        const nm = saved || _sessionName(req) || prev.name || "";
        _remoteSeen.set(ip, { ip, lastSeen: Date.now(), ua: (req.headers["user-agent"] || "").slice(0, 80), name: nm, page: prev.page || "", pageAt: prev.pageAt || 0, geoTried: prev.geoTried });
        // v1937 — "someone just connected" nudge: when a NEW remote appears, push a gossip round to peers
        // right away so it shows up fleet-wide in ~1-2s instead of waiting up to 25s for the next tick.
        // Debounced so a burst of first-load requests (a page fires many at once) can't storm the peers.
        if (_isNewRemote) { try { _nudgeRemoteGossip(); } catch {} }
        // v1934 — remember the last real PAGE this visitor navigated to (so the peer list can show where
        // they are). Only count top-level HTML page loads / the root — not the hundreds of asset, API,
        // poll, chat, and websocket requests each page fires, which would just churn the field.
        try {
            const pth = (req.url || "").split("?")[0];
            const isPage = pth === "/" || /\.html$/i.test(pth);
            const skip = /^\/(remotes|visitor|sync|peer|net|cloud|package|self|health|assets?|ui|vendor|swek|bgsvc|maps|cam|go2rtc|kpop)\b/i.test(pth);
            if (isPage && !skip) { const e = _remoteSeen.get(ip); if (e) { e.page = pth === "/" ? "/ (render)" : pth.replace(/^\//, ""); e.pageAt = Date.now(); } }
        } catch {}
        // v1919 — persist the visit (bounded, coalesced into sessions) for the visitor log
        try { remoteVisitors.recordVisit(ip, req.headers["user-agent"] || "", nm); } catch {}
        // fire-and-forget geo lookup the first time we see this IP (cached after)
        try { if (!prev.geoTried) { _remoteSeen.get(ip).geoTried = true; remoteVisitors.lookupGeo(ip, fetch).catch(() => {}); } } catch {}
    } catch {}
}
// v1683 — name a remote "Hiring Agent", deduped against the currently-active remotes -> "Hiring Agent #2", "#3"...
function _assignName(desired) {
    let base = String(desired || "").trim().slice(0, 40) || "Hiring Agent";
    const active = new Set(_remoteList().map(r => r.name).filter(Boolean));
    if (!active.has(base)) return base;
    for (let i = 2; i < 200; i++) { const c = base + " #" + i; if (!active.has(c)) return c; }
    return base + " #" + String(Date.now()).slice(-4);
}
// v1683 — Hiring-Agent lockdown: a remote (tunnel) visitor is fenced INTO the SweK web pages. Block filesystem
// browsing, the external asset library/folder (/GPU_Assets is the EXTERNAL dir), peer file sync, downloads, and any
// shell/admin route. Static SweK pages (ENGINE_ROOT, traversal-guarded) + the read-only status APIs the console uses
// stay open. NOTE: deliberately no folder-access feature here.
const _REMOTE_BLOCK = ["/GPU_Assets/", "/fs", "/assets", "/asset-library", "/sync/", "/browse", "/pick", "/disk", "/dir/", "/sysadmin", "/terminal", "/exec", "/spawn", "/shell", "/downloads", "/files/"];
// v1822 — remote visitors (Cloudflare tunnel, e.g. a recruiter viewing the portfolio)
// need the 3D showcase ASSETS to load, or the render is empty. So allow remote READ-ONLY
// GETs of /GPU_Assets/<file> (the showcase models), while everything else in _REMOTE_BLOCK
// stays blocked — no filesystem browser, no downloads, no sync, no shell, no writes. This
// is a narrow, deliberate hole: it serves only files under the GPU_Assets root (already
// traversal-guarded by externalAssetPath/ENGINE_ROOT checks), and only for GET. Toggle it
// off with remoteAssets:false in ~/.voxelbridge/config.json if you ever share the tunnel
// with someone you don't want pulling asset files.
function _remoteAssetsAllowed() { try { return readVbConfig().remoteAssets !== false; } catch { return true; } }
function _remoteBlocked(req) {
    if (!_isRemoteReq(req)) return false;
    const pth = (req.url || "").split("?")[0];
    // read-only asset reads: let remote GET /GPU_Assets/<file> through when enabled.
    // /assets/list (the mesh enumerator the render needs) is also allowed read-only.
    if (_remoteAssetsAllowed() && (req.method === "GET" || req.method === "HEAD")) {
        if (pth.startsWith("/GPU_Assets/")) return false;
        if (pth === "/assets/list" || pth.startsWith("/assets/list")) return false;
        // v1839 — the folder enumerators the asset viewers use to list models in a subfolder
        // (pipboy/head/starship/avatar) are read-only too. Let them through so a remote visitor's
        // Pip-Boy/avatar pickers find the models instead of showing "no models / file not found".
        if (pth === "/assets/sub-glb" || pth.startsWith("/assets/sub-glb")) return false;
    }
    // v1981 — match on EXACT path or a true path-segment/sub-path boundary, never a raw prefix, so a
    // future route like /fslist or /pickup-status is NOT falsely 403'd by the /fs or /pick entries.
    // A block entry b matches pth iff: pth === b, or pth === b without a trailing slash, or pth starts
    // with b as a directory prefix (b ending in "/", or the char after b is "/" or "?").
    return _REMOTE_BLOCK.some(b => {
        const bare = b.replace(/\/$/, "");
        if (pth === b || pth === bare) return true;
        if (b.endsWith("/") && pth.startsWith(b)) return true;          // "/sync/" matches "/sync/x"
        if (pth.startsWith(bare + "/") || pth.startsWith(bare + "?")) return true;  // "/fs" matches "/fs/x" or "/fs?..", NOT "/fslist"
        return false;
    });
}
function _remoteList() { const now = Date.now(), out = []; for (const [k, v] of _remoteSeen) { if (now - v.lastSeen > 300000) { _remoteSeen.delete(k); continue; } let geo = null, label = ""; try { geo = remoteVisitors.geoFor(v.ip); label = remoteVisitors.geoLabel(geo); } catch {} let nm = v.name; try { nm = remoteVisitors.nameFor(v.ip) || v.name; } catch {} out.push(Object.assign({}, v, { name: nm, geo: label || "" })); } return out; }   // v1912 5-min window; v1914 adds remembered name + geo label
// v1936 — SHARED REMOTE POOL: remotes seen by OTHER boxes (learned via gossip), so every box can show
// every logged-in remote visitor across the fleet, not just the ones connected through its own tunnel.
// Keyed by "viaBox\u0000ip"; each entry carries `via` (the box the remote is actually connected through)
// and its own lastSeen. Pruned on the same 5-min window as local remotes.
const _remotePool = new Map();
function _mergeRemotePool(viaBox, remotes) {
    if (!viaBox || !Array.isArray(remotes)) return;
    const now = Date.now();
    for (const r of remotes) {
        if (!r || !r.ip) continue;
        const key = viaBox + "\u0000" + r.ip;
        _remotePool.set(key, { ip: r.ip, name: r.name || "", geo: r.geo || "", ua: r.ua || "", page: r.page || "", pageAt: r.pageAt || 0, lastSeen: r.lastSeen || now, via: viaBox, learnedAt: now });
    }
}
// remotes from OTHER boxes only (excludes anything already in our own local list by ip), pruned to the window.
function _pooledRemotes() {
    const now = Date.now(); const localIps = new Set(_remoteList().map(r => r.ip)); const out = [];
    for (const [k, v] of _remotePool) {
        if (now - (v.lastSeen || 0) > 300000 || now - (v.learnedAt || 0) > 300000) { _remotePool.delete(k); continue; }
        if (localIps.has(v.ip)) continue;   // we see this remote directly — our own entry wins
        out.push(Object.assign({}, v));
    }
    return out;
}
// what this box advertises to peers over gossip: its OWN directly-connected remotes, tagged with our name.
function _selfRemotesForGossip() {
    let via = "box"; try { via = peerIdentity.self().name || "box"; } catch {}
    return { via, remotes: _remoteList().map(r => ({ ip: r.ip, name: r.name || "", geo: r.geo || "", ua: (r.ua || "").slice(0, 80), page: r.page || "", pageAt: r.pageAt || 0, lastSeen: r.lastSeen || Date.now() })) };
}
function _remoteCount() { return _remoteList().length; }      // v1659 — self-hosted RustDesk remote-desktop connect
// v1663 — if RustDesk isn't installed and global auto-install is on, kick off a winget install the first time any
// RustDesk surface is touched (status/self/connect). Non-blocking; the panel polls /rustdesk/install/status.
function _rustdeskAutoEnsure() { try { if (!rustdeskBridge.status().installed && autoInstall.prefs().enabled) rustdeskBridge.install(); } catch {} }
const winCredBridge = require("./winCredBridge.js");       // v1130 — Windows Credential Manager for secrets
// Pull any vaulted secrets (GitHub token, Gmail app password) into env at boot so the
// bridges can use them without a plaintext json. Non-blocking; Windows-only (no-op else).
try { winCredBridge.loadIntoEnv().then(r => { if (r && r.loaded && r.loaded.length) { try { console.log("[cred] loaded from Windows vault:", r.loaded.join(", ")); } catch {} } }).catch(() => {}); } catch {}
const gmailBridge = require("./gmailBridge.js");         // v1109 — dependency-free Gmail/IMAP unread reader
const wledBridge = require("./wledBridge.js");           // v1115 — WLED HTTP JSON control (speculative-ready)
const goveeBridge = require("./goveeBridge.js");         // v1286 — Govee cloud-API smart-light control
const townHome = require("./townHome.js").createTownHome({ ha: haBridge, govee: goveeBridge, wled: wledBridge, rgb: rgbBridge });   // 2026-12-24 -- /town/home: the owner's real lamps, in one plain list
const { createTownDoor, heardBoard } = require("./townDoor.js"), townDoor = createTownDoor({ home: townHome }), { createTownThings, heardThings } = require("./townThings.js"), townThings = createTownThings(), { createTownPeers, heardRow } = require("./townPeers.js");   // 2026-12-30 -- /town/board, /town/bell: notes that stay, and a real lamp that blinks when a friend comes
const flyKeys = require("./gameKeys.js").createGameKeys();   // 2026-12-27 -- /town/flykeys: the fly of the big screen presses a movement key in the owner's game
const quakeHost = require("./quakeHost.js").createQuakeHost();   // 2026-12-27 -- /quake/: WebQuake from ~/.swek/quake, for a fly to live in
const nvForever = require("./nvForeverHost.js").createNvForever(); nvForever.setup = require("./nvForeverSetup.js").createSetup({ host: nvForever }); nvForever.files = require("./vegasFiles.js").createVegasFiles();   // 2026-12-28 -- /town/newvegas: starts the NVForever of the owner's, for the fly to walk in
const cityStore = require("./cityStore.js").createCityStore();   // 2026-12-30 -- /city/: real places and your own town, kept in ~/.swek/cities, for my-town.html and bomber-city.html
const doomHost = require("./doomHost.js").createDoomHost();   // 2026-12-27 -- /doom/: doom.wasm from ~/.swek/doom, for the same fly
const phoneDoor = require("./phoneDoor.js").createPhoneDoor({ near: () => lanBaseUrl(), mine: (r) => _isLocalReq(r) || _isLan(r), quake: quakeHost });   // 2026-12-28 -- https for one page, half an hour at a time: a phone that taps the corners of the owner's room
const townScan = require("./townScan.js").createTownScan();   // 2026-12-27 -- /town/scan: a video of the owner's room, made into a 3D room by recon3d on this computer
const townFilm = require("./townFilm.js").createTownFilm();   // 2026-12-27 -- /town/film: a film of the owner moving, from their phone to "My moves" in Avatar Town
const townClips = require("./townClips.js").createTownClips({ self: () => `${USE_HTTPS ? "https" : "http"}://127.0.0.1:${PORT}` });   // 2026-12-24 -- a film from Avatar Town, on its way to a TV
const rokuTv = require("./rokuTv.js").createRokuTv({ clips: townClips, bun: _isBunRuntime, cache: path.join(__dirname, "discovery-cache.json"), off: process.env.SWEK_ROKU === "off", door: () => (appScheme === "https" ? 0 : PORT) });   // 2026-12-25 -- a Roku without AirPlay as a TV
const xboxBridge = require("./xboxBridge.js");           // v1298 — Xbox Device Portal (Dev Mode) REST control
const presenceWatch = require("./presenceWatchBridge.js"); // v1302 — bridge presence routing + room-occupancy rules
const airWatch = require("./airWatchBridge.js"); // v1313 — watch a PM2.5 sensor; haze feed + bad-air reactions
// v1304 — reusable Shield ADB openUrl (same whitelist/validation as /shield/exec) so the
// presence watcher can open a page on the Android TV Device as a rule action.
function shieldOpenUrl(ip, url) {
    try {
        ip = String(ip || "").trim();
        if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return false;
        if (!/^[a-z][a-z0-9+\-.]{1,31}:(\/\/)?[^\s\x60$;|&<>"'\\]{1,1024}$/i.test(String(url || ""))) return false;
        const target = ip + ":5555";
        const { execFile } = require("child_process");
        execFile("adb", ["connect", target], { timeout: 8000, windowsHide: true }, () => {
            execFile("adb", ["-s", target, "shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", url], { timeout: 8000, windowsHide: true }, () => {});
        });
        return true;
    } catch (e) { return false; }
}
// v1319 — launch the Blink app on the Android TV Device (it doesn't deep-link to a single camera, so this just opens the app).
function shieldBlink(ip) {
    try {
        ip = String(ip || "").trim();
        if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return false;
        const target = ip + ":5555";
        const { execFile } = require("child_process");
        execFile("adb", ["connect", target], { timeout: 8000, windowsHide: true }, () => {
            execFile("adb", ["-s", target, "shell", "monkey", "-p", "com.immediasemi.blink", "-c", "android.intent.category.LAUNCHER", "1"], { timeout: 8000, windowsHide: true }, () => {});
        });
        return true;
    } catch (e) { return false; }
}
// v1320 — sideload an APK onto the Android TV Device (or any ADB device) via `adb install`. Only files dropped
// into ai-bridge/apks are eligible (basename validated, no path traversal). cb(err, output).
// v1322 — generic Shield app launcher by package (LAUNCHER intent via monkey).
function shieldLaunchApp(ip, pkg) {
    try {
        ip = String(ip || "").trim();
        if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return false;
        if (!/^[a-zA-Z][a-zA-Z0-9_.]{1,128}$/.test(String(pkg || ""))) return false;
        const target = ip + ":5555";
        const { execFile } = require("child_process");
        execFile("adb", ["connect", target], { timeout: 8000, windowsHide: true }, () => {
            execFile("adb", ["-s", target, "shell", "monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1"], { timeout: 8000, windowsHide: true }, () => {});
        });
        return true;
    } catch (e) { return false; }
}
const APK_DIR = path.join(__dirname, "apks");
try { fs.mkdirSync(APK_DIR, { recursive: true }); } catch {}
function listApks() {
    try { return fs.readdirSync(APK_DIR).filter(f => /\.apk$/i.test(f)).map(f => { let size = 0; try { size = fs.statSync(path.join(APK_DIR, f)).size; } catch {} return { file: f, size }; }); } catch { return []; }
}
function shieldInstallApk(ip, file, cb) {
    ip = String(ip || "").trim();
    file = path.basename(String(file || ""));                                  // strip any path
    if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return cb("bad ip");
    if (!/\.apk$/i.test(file)) return cb("not an apk");
    const full = path.join(APK_DIR, file);
    if (!full.startsWith(APK_DIR) || !fs.existsSync(full)) return cb("file not found");
    const target = ip + ":5555";
    const { execFile } = require("child_process");
    execFile("adb", ["connect", target], { timeout: 8000, windowsHide: true }, () => {
        execFile("adb", ["-s", target, "install", "-r", full], { timeout: 120000, windowsHide: true }, (err, stdout, stderr) => {
            cb(null, String(stdout || "") + String(stderr || ""));
        });
    });
}
// v1321 — run a sequence of `adb shell` commands on the Android TV Device (connect once, then in order).
function shieldShellSeq(ip, cmds, cb) {
    ip = String(ip || "").trim();
    if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return cb("bad ip");
    const target = ip + ":5555";
    const { execFile } = require("child_process");
    execFile("adb", ["connect", target], { timeout: 8000, windowsHide: true }, () => {
        let out = "", i = 0;
        (function next() {
            if (i >= cmds.length) return cb(null, out.trim());
            execFile("adb", ["-s", target, "shell"].concat(cmds[i]), { timeout: 12000, windowsHide: true }, (e, so, se) => { out += String(so || "") + String(se || ""); i++; next(); });
        })();
    });
}
// v1321 — Shield display control: rotation, resolution (wm size), and density (wm density) over ADB.
function shieldDisplay(ip, action, value, cb) {
    let cmds;
    if (action === "rotate") {
        const n = parseInt(value, 10);
        if (![0, 1, 2, 3].includes(n)) return cb("bad rotation");
        cmds = [["settings", "put", "system", "accelerometer_rotation", "0"], ["settings", "put", "system", "user_rotation", String(n)]];
    } else if (action === "autorotate") {
        cmds = [["settings", "put", "system", "accelerometer_rotation", "1"]];
    } else if (action === "size") {
        if (value === "reset") cmds = [["wm", "size", "reset"]];
        else if (/^\d{3,4}x\d{3,4}$/.test(String(value))) cmds = [["wm", "size", String(value)]];
        else return cb("bad size");
    } else if (action === "density") {
        if (value === "reset") cmds = [["wm", "density", "reset"]];
        else { const d = parseInt(value, 10); if (!(d >= 80 && d <= 640)) return cb("bad density"); cmds = [["wm", "density", String(d)]]; }
    } else if (action === "resetall") {
        cmds = [["wm", "size", "reset"], ["wm", "density", "reset"], ["settings", "put", "system", "accelerometer_rotation", "1"]];
    } else if (action === "status") {
        cmds = [["wm", "size"], ["wm", "density"]];
    } else return cb("bad action");
    shieldShellSeq(ip, cmds, cb);
}
try { presenceWatch.start({ broadcast, pushAvatarEvent, presence: () => haBridge.presence(), shieldOpenUrl, lanBase: lanBaseUrl(), setAvatar: setCurrentAvatarFromPresence, haCall: (domain, service, entity_id) => haBridge.callService(domain, service, { entity_id }), waterStart: (s, z, e) => waterStart(s, z, e), onArrive: (name) => arrivalRing(name) }); } catch (e) { console.warn("[presence] watcher start failed:", e && e.message); }
try { airWatch.start({ broadcast, pushAvatarEvent, states: (domain) => haBridge.states(domain), haCall: (domain, service, entity_id) => haBridge.callService(domain, service, { entity_id }), speak: (text) => ttsBridge.speak({ text }), haSpeak: (text) => haSpeak(text) }); } catch (e) { console.warn("[air] watcher start failed:", e && e.message); }

// v1322 — list Windows processes (for the spacedesk picker) and check if one is running, via tasklist.
function listProcesses(cb) {
    const { execFile } = require("child_process");
    execFile("tasklist", ["/fo", "csv", "/nh"], { timeout: 8000, windowsHide: true }, (e, so) => {
        if (e) return cb([]);
        const names = new Set();
        String(so || "").split(/\r?\n/).forEach(line => { const m = line.match(/^"([^"]+)"/); if (m) names.add(m[1]); });
        cb(Array.from(names).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())));
    });
}
function isProcessRunning(name, cb) {
    name = String(name || "").trim();
    if (!name) return cb(false);
    const { execFile } = require("child_process");
    execFile("tasklist", ["/fi", "IMAGENAME eq " + name, "/fo", "csv", "/nh"], { timeout: 8000, windowsHide: true }, (e, so) => {
        cb(!e && String(so || "").toLowerCase().includes(name.toLowerCase()));
    });
}
// v1322 — spacedesk auto-launch: when the spacedesk SERVER process appears on this PC, open the
// spacedesk VIEWER app on the Android TV Device so it auto-joins as a second monitor. Fires on the rising edge.
const SPACEDESK_FILE = path.join(__dirname, "spacedesk.json");
let spacedeskCfg = (() => { const def = { watch: false, processName: "spacedeskService.exe", shieldIp: "", viewerPkg: "ph.spacedesk.beta", pollSec: 10 }; try { return Object.assign(def, JSON.parse(fs.readFileSync(SPACEDESK_FILE, "utf8"))); } catch { return def; } })();
let _spacedeskTimer = null, _spacedeskSeen = false;
function saveSpacedeskCfg() { try { fs.writeFileSync(SPACEDESK_FILE, JSON.stringify(spacedeskCfg), { mode: 0o600 }); } catch {} }
function spacedeskTick() {
    isProcessRunning(spacedeskCfg.processName, (running) => {
        if (running && !_spacedeskSeen) {
            _spacedeskSeen = true;
            shieldLaunchApp(spacedeskCfg.shieldIp, spacedeskCfg.viewerPkg);
            try { pushAvatarEvent({ kind: "toast", title: "\uD83D\uDDA5\uFE0F spacedesk", message: "server up \u2014 opening the viewer on the Android TV Device" }); } catch {}
            try { broadcast({ type: "spacedesk", state: "up" }); } catch {}
        } else if (!running && _spacedeskSeen) { _spacedeskSeen = false; try { broadcast({ type: "spacedesk", state: "down" }); } catch {} }
    });
}
function spacedeskStart() { if (_spacedeskTimer) { clearInterval(_spacedeskTimer); _spacedeskTimer = null; } _spacedeskSeen = false; if (spacedeskCfg.watch) { spacedeskTick(); _spacedeskTimer = setInterval(spacedeskTick, Math.max(3, spacedeskCfg.pollSec) * 1000); } }
function getSpacedeskCfg() { return Object.assign({ ok: true, running: _spacedeskSeen }, spacedeskCfg); }
function setSpacedeskCfg(p) {
    if (p && typeof p === "object") {
        if ("watch" in p) spacedeskCfg.watch = !!p.watch;
        for (const k of ["processName", "shieldIp", "viewerPkg"]) if (k in p) spacedeskCfg[k] = String(p[k] || "");
        if ("pollSec" in p) spacedeskCfg.pollSec = Math.max(3, Math.min(120, parseInt(p.pollSec, 10) || 10));
    }
    saveSpacedeskCfg(); spacedeskStart(); return getSpacedeskCfg();
}
try { spacedeskStart(); } catch (e) { console.warn("[spacedesk] watcher start failed:", e && e.message); }
// v1305 — publish a person's avatar as the current avatar (views that mirror /avatar/current
// pick it up) + broadcast a swap event for any client that hot-swaps.
function setCurrentAvatarFromPresence(url) {
    try { currentAvatarUrl = url ? String(url).slice(0, 400) : null; avatarTs = Date.now(); broadcast({ type: "avatar:set", url: currentAvatarUrl }); pushAvatarEvent({ kind: "avatar", url: currentAvatarUrl }); } catch (e) {}
}
// v1337/1339 — promote a library mesh asset to the LIVE avatar: copy its GLB into the assets
// dir, set it current, and push the hot-swap event. Used by POST /assets/use-as-avatar and the
// auto-avatar hook in /gen/complete.
function promoteAssetToAvatar(id) {
    const info = assetLibraryBridge.glbPath(id);
    if (!info || !info.ok) return { ok: false, error: (info && info.error) || "not a glb asset" };
    try {
        const dir = externalAssetsDir() || path.join(ENGINE_ROOT, "GPU_Assets");
        try { fs.mkdirSync(dir, { recursive: true }); } catch {}
        const safe = String(info.name).replace(/\.(glb|gltf)$/i, "").replace(/[^\w.\-]/g, "_").slice(0, 48) || "asset";
        const fname = safe + "-" + String(id || "").slice(0, 8) + "." + info.ext;
        fs.copyFileSync(info.path, path.join(dir, fname));
        const url = "/GPU_Assets/" + fname;
        currentAvatarUrl = url; avatarTs = Date.now();
        try { pushAvatarEvent({ kind: "avatar", url }); } catch {}
        try { broadcast({ type: "avatar:set", url }); } catch {}
        return { ok: true, url, name: info.name };
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
}
function lanBaseUrl() {
    try { const ifs = require("os").networkInterfaces();
        for (const nm in ifs) for (const a of (ifs[nm] || [])) if (a && a.family === "IPv4" && !a.internal && !/^169\.254\./.test(a.address)) return "http://" + a.address + ":" + PORT;
    } catch {}
    return "http://127.0.0.1:" + PORT;
}

// v1319 — "doorbell" fan-out: one trigger announces (avatar quip + TTS + HA speaker), pops the
// Blink app (or a camera URL) on the Android TV Device, and optionally flashes a light. Config in doorbell.json.
// v1322 — issue a typed command to an Alexa Echo through Home Assistant. Two integration modes:
//   amp     -> Alexa Media Player (HACS): media_player.play_media custom command to a media_player entity
//   devices -> Alexa Devices (official): alexa_devices.send_text_command to a device_id
const ALEXA_FILE = path.join(__dirname, "alexa.json");
let alexaCfg = (() => { const def = { mode: "amp", target: "" }; try { return Object.assign(def, JSON.parse(fs.readFileSync(ALEXA_FILE, "utf8"))); } catch { return def; } })();
function saveAlexaCfg() { try { fs.writeFileSync(ALEXA_FILE, JSON.stringify(alexaCfg), { mode: 0o600 }); } catch {} }
function getAlexaCfg() { return Object.assign({ ok: true }, alexaCfg); }
function setAlexaCfg(p) { if (p && typeof p === "object") { if (p.mode === "amp" || p.mode === "devices") alexaCfg.mode = p.mode; if ("target" in p) alexaCfg.target = String(p.target || ""); } saveAlexaCfg(); return getAlexaCfg(); }
function alexaCommand(text, target, mode, cb) {
    text = String(text || "").trim(); if (!text) return cb("empty text");
    target = String(target || "").trim(); if (!target) return cb("no target (pick the Echo)");
    mode = (mode === "devices") ? "devices" : "amp";
    try {
        const p = (mode === "devices")
            ? haBridge.callService("alexa_devices", "send_text_command", { device_id: target, text_command: text })
            : haBridge.callService("media_player", "play_media", { entity_id: target, media_content_id: text, media_content_type: "custom" });
        Promise.resolve(p).then(r => cb(null, r)).catch(e => cb(String((e && e.message) || e)));
    } catch (e) { cb(String((e && e.message) || e)); }
}

// v1357 — wire the Ball alert manager to HA + the Alexa route.
try {
    ballAlerts.init({
        callService: (dom, svc, data) => haBridge.callService(dom, svc, data),
        states: (filter) => haBridge.states(filter),
        alexa: (text, target, mode) => { try { alexaCommand(text, target, mode, () => {}); } catch {} },
    });
} catch (e) { console.warn("[ball] init failed:", e && e.message); }

// v1868 — TV auto-toast: sender routes through local HA (haBridge.notifyTv) or, if this box has no HA,
// a peer's HA (their token stays put). pickTv finds the first TV-looking notify.* service.
try {
    tvNotify.init({
        notify: async (service, message, title, data) => {
            if (_hasHa()) return haBridge.notifyTv(service, message, title, data);
            const svc = String(service || "").replace(/^notify\./, "");
            const payload = { message: String(message || "") }; if (title) payload.title = title; if (data) payload.data = data;
            try { return await _proxyCapability("ha", { domain: "notify", service: svc, data: payload }); } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
        },
        pickTv: async () => {
            try { const r = await haBridge.notifyServices(); const svcs = (r && r.services) || []; const tv = svcs.find(s => s.looksLikeTv) || svcs[0]; return tv ? tv.service : ""; } catch { return ""; }
        },
    });
} catch (e) { console.warn("[tvnotify] init failed:", e && e.message); }

// v1362 — live watchers feeding the Ball alert events.
try { emailRulesBridge.setNewMailHook((n) => { try { ballAlerts.fire("newEmail"); } catch {} try { tvNotify.onEvent("newEmail", { n: n || 0 }); } catch {} }); } catch (e) {}
// v1929 — scan incoming mail for peer-announce emails (SWEK-PEER from a trusted sender), add via addPeer (range-validated)
try { emailRulesBridge.setPeerScanHook((email) => { try { const cfg = peerRendezvous.getConfig(); if (!cfg.emailEnabled) return; const r = peerRendezvous.fromEmail(email, cfg.trustedSenders, assetSync.addPeer); if (r && r.ok && r.added && r.added.length) console.log("[peerRvz] added from email " + r.from + ": " + r.added.join(", ")); } catch {} }); } catch (e) {}
// v1931 — when "Sync Peer to GDrive" is on, periodically announce this box's addresses to the shared
// Drive folder and sync everyone else's back into the peer list. Gated by peerRendezvous driveEnabled.
// _selfAddrs/_rvzDeps live at module scope so both the routes and this boot loop share them.
function _selfAddrs() {   // the addresses this box advertises
    const out = [];
    try { const u = assetSync.selfUrl(PORT); if (u) out.push(u); } catch {}
    try { for (const ip of _selfLanIps()) { const u = "http://" + ip + ":" + PORT; if (!out.includes(u)) out.push(u); } } catch {}
    try { const nb = netbirdBridge.status(); if (nb && nb.netbirdIp) { const u = "http://" + nb.netbirdIp + ":" + PORT; if (!out.includes(u)) out.push(u); } } catch {}
    return out;
}
function _rvzDeps() {
    const c = _driveConfig();
    if (!c.folderId || (!c.saKey && !c.oauth)) return null;
    const getToken = c.oauth ? ((scope) => driveOauth.refreshAccessToken(c.oauth)) : ((scope) => driveSync.getAccessToken(c.saKey, scope, fetch));
    let selfName = "box"; try { selfName = peerIdentity.self().name || "box"; } catch {}
    return { driveSync, getToken, folderId: c.folderId, selfName, fetchImpl: fetch, addrs: _selfAddrs };
}
let _rvzDriveTimer = null;
async function _rvzDriveTick() {
    try {
        const cfg = peerRendezvous.getConfig(); if (!cfg.driveEnabled) return;
        const deps = _rvzDeps(); if (!deps) return;   // Drive not configured -> quietly skip
        const w = await peerRendezvous.writeSelf(deps);
        const s = await peerRendezvous.syncPeers(deps, assetSync.addPeer, deps.selfName);
        if (s && s.ok && s.added && s.added.length) console.log("[peerRvz] Drive sync added: " + s.added.join(", "));
    } catch (e) { /* transient Drive/network errors are non-fatal */ }
}
try { _rvzDriveTimer = setInterval(_rvzDriveTick, 5 * 60 * 1000); if (_rvzDriveTimer.unref) _rvzDriveTimer.unref(); setTimeout(_rvzDriveTick, 20000); } catch (e) {}
let _ballAlertSeen = new Set(), _ballAlertPrimed = false;
function ballHaAlertTick() {
    try {
        const c = ballAlerts.getConfig();
        if (!c || !c.enabled || !c.events || !c.events.haAlert || !c.events.haAlert.on) { _ballAlertSeen = new Set(); _ballAlertPrimed = false; return; }
        const ALERT_DC = ["smoke", "gas", "carbon_monoxide", "safety", "problem", "moisture"];
        haBridge.states().then((list) => {
            const active = new Set();
            for (const s of (list || [])) {
                const id = String(s.entity_id || ""), dom = id.split(".")[0], st = String(s.state || "").toLowerCase();
                if ((dom === "alert" && st === "on") || dom === "persistent_notification" ||
                    (dom === "binary_sensor" && st === "on" && ALERT_DC.indexOf(String(s.device_class || "")) >= 0)) active.add(id);
            }
            let fresh = false; active.forEach((id) => { if (!_ballAlertSeen.has(id)) fresh = true; });
            _ballAlertSeen = active;
            if (!_ballAlertPrimed) { _ballAlertPrimed = true; return; }   // don't fire on alerts already active at startup
            if (fresh) { try { ballAlerts.fire("haAlert"); } catch {} try { tvNotify.onEvent("haAlert", {}); } catch {} }
        }).catch(() => {});
    } catch {}
}
setInterval(ballHaAlertTick, 30000);

// v1329 — custom entity boards: a saved list of ANY HA entity_ids per named board, rendered as
// smart per-domain tiles on board.html (picker + display). Generic /ha/call drives the controls.
const BOARD_FILE = path.join(__dirname, "board.json");
let boardCfg = (() => { try { const j = JSON.parse(fs.readFileSync(BOARD_FILE, "utf8")); if (j && j.boards) return j; } catch {} return { boards: { main: [] } }; })();
function saveBoard() { try { fs.writeFileSync(BOARD_FILE, JSON.stringify(boardCfg), { mode: 0o600 }); } catch {} }
function getBoard(name) { name = String(name || "main"); return { ok: true, name, entities: boardCfg.boards[name] || [] }; }
function setBoard(name, entities) { name = String(name || "main"); if (Array.isArray(entities)) boardCfg.boards[name] = entities.map(String).filter(Boolean).slice(0, 200); saveBoard(); return getBoard(name); }
function listBoards() { return { ok: true, boards: Object.keys(boardCfg.boards) }; }

// v1327 — arrival fan-out: when a tracked person arrives home, greet them across surfaces
// (avatar quip + TTS + HA/Echo) and optionally pop a Shield scene + a light. Also a generic
// /notice announce (e.g. an Android Auto "Hey Google, tell my dogs I love them" shortcut).
const ARRIVAL_FILE = path.join(__dirname, "arrival.json");
let arrivalCfg = (() => { const def = { enabled: true, speak: true, haSpeaker: true, greet: "Welcome home, {name}!", greetings: {}, light: "", flashSec: 0, shieldAction: "none", shieldUrl: "", shieldIp: "" }; try { return Object.assign(def, JSON.parse(fs.readFileSync(ARRIVAL_FILE, "utf8"))); } catch { return def; } })();
function saveArrivalCfg() { try { fs.writeFileSync(ARRIVAL_FILE, JSON.stringify(arrivalCfg), { mode: 0o600 }); } catch {} }
function arrivalRing(name) {
    const c = arrivalCfg, did = [];
    if (c.enabled === false) return { ok: true, did, skipped: true };
    name = String(name || "").trim();
    try { ballAlerts.fire("arrival"); } catch {}   // v1357
    try { tvNotify.onEvent("arrival", { name: name || "" }); } catch {}   // v1868
    const msg = (c.greetings && c.greetings[name]) || String(c.greet || "Welcome home, {name}!").replace(/\{name\}/g, name || "friend");
    try { pushAvatarEvent({ kind: "toast", title: "\uD83C\uDFE0 " + (name || "Someone") + " is home", message: msg, level: "" }); } catch {}
    try { pushAvatarEvent({ kind: "quip", text: msg }); } catch {}
    if (c.speak) { try { ttsBridge.speak({ text: msg }); } catch {} }
    if (c.haSpeaker) { try { haSpeak(msg); } catch {} }
    did.push("greet");
    if (c.shieldAction === "blink") { if (shieldBlink(c.shieldIp)) did.push("shield:blink"); }
    else if (c.shieldAction === "url" && c.shieldUrl) { let u = c.shieldUrl; if (!/^[a-z][a-z0-9+\-.]*:\/\//i.test(u)) u = lanBaseUrl() + (u.charAt(0) === "/" ? u : ("/" + u)); if (shieldOpenUrl(c.shieldIp, u)) did.push("shield:url"); }
    if (c.light) {
        try { haBridge.callService(String(c.light).split(".")[0], "turn_on", { entity_id: c.light }); did.push("light:on"); } catch {}
        if (c.flashSec > 0) setTimeout(() => { try { haBridge.callService(String(c.light).split(".")[0], "turn_off", { entity_id: c.light }); } catch {} }, c.flashSec * 1000);
    }
    try { broadcast({ type: "arrival", name, ts: Date.now() }); } catch {}
    return { ok: true, did };
}
function getArrivalCfg() { return Object.assign({ ok: true }, arrivalCfg); }
function setArrivalCfg(p) {
    if (p && typeof p === "object") {
        if ("enabled" in p) arrivalCfg.enabled = !!p.enabled;
        for (const k of ["speak", "haSpeaker"]) if (k in p) arrivalCfg[k] = !!p[k];
        for (const k of ["greet", "light", "shieldAction", "shieldUrl", "shieldIp"]) if (k in p) arrivalCfg[k] = String(p[k] || "");
        if ("flashSec" in p) arrivalCfg.flashSec = Math.max(0, Math.min(600, parseInt(p.flashSec, 10) || 0));
        if (p.greetings && typeof p.greetings === "object") { const g = {}; for (const k in p.greetings) g[String(k)] = String(p.greetings[k] || ""); arrivalCfg.greetings = g; }
    }
    saveArrivalCfg();
    return getArrivalCfg();
}
// generic announce — toast + quip + TTS + HA/Echo mirror. The receiver for phone / Assistant shortcuts.
function noticeAnnounce(text, opts) {
    text = String(text || "").trim(); if (!text) return { ok: false, error: "empty text" };
    opts = opts || {};
    try { pushAvatarEvent({ kind: "toast", title: "\uD83D\uDCE3 Notice", message: text, level: "" }); } catch {}
    try { pushAvatarEvent({ kind: "quip", text: text }); } catch {}
    if (opts.speak !== false) { try { ttsBridge.speak({ text }); } catch {} }
    if (opts.haSpeaker !== false) { try { haSpeak(text); } catch {} }
    try { broadcast({ type: "notice", text, ts: Date.now() }); } catch {}
    return { ok: true };
}

const ARRIVAL_DUMMY = 0;
const DOORBELL_FILE = path.join(__dirname, "doorbell.json");
let doorbellCfg = (() => { const def = { shieldIp: "", shieldAction: "blink", shieldUrl: "", announce: true, quip: "Someone's at the door!", speak: true, light: "", flashSec: 0 }; try { return Object.assign(def, JSON.parse(fs.readFileSync(DOORBELL_FILE, "utf8"))); } catch { return def; } })();
function saveDoorbellCfg() { try { fs.writeFileSync(DOORBELL_FILE, JSON.stringify(doorbellCfg), { mode: 0o600 }); } catch {} }
function doorbellRing() {
    const c = doorbellCfg, did = [];
    if (c.announce) {
        const q = c.quip || "Someone's at the door!";
        try { pushAvatarEvent({ kind: "toast", title: "\uD83D\uDD14 Doorbell", message: q, level: "" }); } catch {}
        try { pushAvatarEvent({ kind: "quip", text: q }); } catch {}
        if (c.speak) { try { ttsBridge.speak({ text: q }); } catch {} try { haSpeak(q); } catch {} }
        did.push("announce");
    }
    if (c.shieldAction === "blink") { if (shieldBlink(c.shieldIp)) did.push("shield:blink"); }
    else if (c.shieldAction === "url" && c.shieldUrl) { let u = c.shieldUrl; if (!/^[a-z][a-z0-9+\-.]*:\/\//i.test(u)) u = lanBaseUrl() + (u.charAt(0) === "/" ? u : ("/" + u)); if (shieldOpenUrl(c.shieldIp, u)) did.push("shield:url"); }
    if (c.light) {
        try { haBridge.callService(String(c.light).split(".")[0], "turn_on", { entity_id: c.light }); did.push("light:on"); } catch {}
        if (c.flashSec > 0) setTimeout(() => { try { haBridge.callService(String(c.light).split(".")[0], "turn_off", { entity_id: c.light }); } catch {} }, c.flashSec * 1000);
    }
    try { broadcast({ type: "doorbell", ts: Date.now() }); } catch {}
    return { ok: true, did };
}
function getDoorbellCfg() { return Object.assign({ ok: true }, doorbellCfg); }
function setDoorbellCfg(p) {
    if (p && typeof p === "object") {
        for (const k of ["shieldIp", "shieldAction", "shieldUrl", "quip", "light"]) if (k in p) doorbellCfg[k] = String(p[k] || "");
        for (const k of ["announce", "speak"]) if (k in p) doorbellCfg[k] = !!p[k];
        if ("flashSec" in p) doorbellCfg.flashSec = Math.max(0, Math.min(600, parseInt(p.flashSec, 10) || 0));
    }
    saveDoorbellCfg();
    return getDoorbellCfg();
}

// v1309 — watering session: an engine-owned countdown representing "a zone is running for N
// seconds". Drives the avatar water-fill visual and auto-closes the valve when time's up. Works
// as a pure timer even without HA; if entity_id is given it also opens (now) and closes (at end)
// the HA valve. One session at a time (a new start replaces the old).
let _water = { active: false, startedAt: 0, durationMs: 0, zone: null, entity: null, timer: null };
function waterStatus() {
    if (!_water.active) return { ok: true, active: false, fraction: 0, remainingSec: 0, durationSec: 0, zone: null };
    const el = Date.now() - _water.startedAt;
    const fraction = _water.durationMs > 0 ? Math.max(0, Math.min(1, el / _water.durationMs)) : 0;
    const remainingSec = Math.max(0, Math.ceil((_water.durationMs - el) / 1000));
    return { ok: true, active: true, fraction, remainingSec, durationSec: Math.round(_water.durationMs / 1000), zone: _water.zone, startedAt: _water.startedAt };
}
function waterStop(closeValve) {
    if (_water.timer) { try { clearTimeout(_water.timer); } catch {} }
    if (closeValve && _water.entity) { try { haBridge.callService("valve", "close_valve", { entity_id: _water.entity }); } catch {} }
    _water = { active: false, startedAt: 0, durationMs: 0, zone: null, entity: null, timer: null };
    try { broadcast({ type: "water:level", active: false, fraction: 0, remainingSec: 0, durationSec: 0 }); } catch {}
}
function waterStart(seconds, zone, entityId) {
    seconds = Math.max(1, Math.min(3600, parseInt(seconds, 10) || 30));
    if (_water.timer) { try { clearTimeout(_water.timer); } catch {} }
    _water = { active: true, startedAt: Date.now(), durationMs: seconds * 1000, zone: zone || entityId || "watering", entity: entityId || null, timer: null };
    if (entityId) { try { haBridge.callService("valve", "open_valve", { entity_id: entityId }); } catch {} }
    _water.timer = setTimeout(() => waterStop(true), seconds * 1000);
    try { broadcast({ type: "water:level", active: true, fraction: 0, remainingSec: seconds, durationSec: seconds, zone: _water.zone }); } catch {}
    return waterStatus();
}
const sttBridge = require("./sttBridge.js");             // v1118 — local Whisper STT forwarder
const hostingBridge = require("./hostingBridge.js");
const tunnelEmail = require("./tunnelEmail.js");   // v2248 — auto-email the external URL to self
const tunnelRegistry = require("./tunnelRegistry.js");   // v1797 — persist peer Cloudflare/tunnel URLs across SweK updates
try { tunnelRegistry.startProbing(); } catch (e) { console.warn("[tunnel-registry] probe start skipped:", e.message); }   // v1978 — moved here from ~line 1156 (was before this require -> TDZ error)
const cloudflareTunnel = require("./cloudflareTunnel.js");   // v1910 — named-tunnel (permanent URL) setup + Drive URL-pointer
const peerRendezvous = require("./peerRendezvous.js");   // v1928 — peers announce their address via a shared Drive folder
// v2194 — EXTERNAL (cross-internet) peers. This box's own public address: the permanent named-tunnel
// hostname if configured, else the live cloudflared quick-tunnel, else a self-flagged registry entry.
// Used when introducing ourselves to a NON-LAN peer — sending our 192.168.x selfUrl to a box on
// another network is meaningless, so external introductions carry this URL instead.
function _externalSelfUrl() {
    try { const cfg = cloudflareTunnel.getConfig().config; if (cfg && cfg.hostname) return "https://" + cfg.hostname; } catch {}
    try { const t = hostingBridge.tunnelStatus && hostingBridge.tunnelStatus(); if (t && t.running && t.url) return String(t.url).replace(/\/+$/, ""); } catch {}
    try { const mine = tunnelRegistry.list().find(x => x && x.self && x.tunnelUrl); if (mine) return mine.tunnelUrl; } catch {}
    return "";
}
// v2194 — is this peer URL an external (tunnel) peer rather than a LAN box?
function _isExternalPeerUrl(u) {
    try { if (assetSync.isLanPeerUrl && assetSync.isLanPeerUrl(u)) return false; } catch {}
    try { const x = new URL(u); return (x.protocol === "https:" || x.protocol === "http:") && !/^\d+\.\d+\.\d+\.\d+$/.test(x.hostname); } catch { return false; }
}
const remoteVisitors = require("./remoteVisitors.js");   // v1914 — per-IP friendly names + geo for through-tunnel remotes
const ffmpegStatic = require("./ffmpegStatic.js");   // v1917 — direct static ffmpeg download (macOS), skips the brew compile
const netbirdBridge = require("./netbirdBridge.js");   // v1923 — NetBird client-agent detect/status (self-hosted WireGuard P2P mesh)
const postizBridge = require("./postizBridge.js");   // v1925 — Postiz social scheduling (post/schedule to 28+ channels via API)
const languagetoolBridge = require("./languagetoolBridge.js");   // v1926 — LanguageTool grammar/spell/style check (self-host or public)
const cellTrackingBridge = require("./cellTrackingBridge.js");   // v1804 — launcher for the standalone cell-tracking Python pipeline     // v963 — remote-hosting: detect/install cloudflared+tailscale, run quick tunnel
const remeshBridge = require("./remeshBridge.js");         // v2082 — AutoRemesher: quad remeshing / retopology of generated meshes
const mojoBridge = require("./mojoBridge.js");             // v2085 — Mojo experiment: detect/install + run the sub-voxel benchmark
const brewFormulaBridge = require("./brewFormulaBridge.js");   // v1818 — generate the Homebrew formula for `brew install swek-engine`
const ocisBinaryBridge = require("./ocisBinaryBridge.js");   // v1831 — download + run ownCloud oCIS as a single binary (no Docker)
const gcloudBridge = require("./gcloudBridge.js");       // v1665 — true GCP Compute Engine instance status + start/stop via gcloud CLI
const uiTarsBridge = require("./uiTarsBridge.js");        // v967 — UI-TARS vision GUI-agent proxy (runs on its own device)
const traderBridge = require("./traderBridge.js");        // v968 — politician-trade mirror + TradingAgents (local) detect/install/run
const quantBridge = require("./quantBridge.js");          // v1890 — microsoft/qlib + zhulinsen/daily_stock_analysis detect/install/run
const blobTrainBridge = require("./blobTrainBridge.js");  // v2490 — /brain/train + /brain/policy: train the blob policy from a button, so a Mac never needs a terminal. Owns /brain, NOT /ai/brain, so it cannot argue with gpuBrainBridge.
const gpuBrainBridge = require("./gpuBrainBridge.js");     // v2064 — the GPU Brain (the engine's brain) joins the bridge: /ai/brain/* + /ev
const evScanBridge = require("./evScanBridge.js");
const brainBenchBridge = require("./brainBenchBridge.js");
const esBuildBridge = require("./esBuildBridge.js");
const tacticsBridge = require("./tacticsBridge.js");   // v2167 — /ai/brain/tactics: serve + learn ES combat weights   // v2162 — /es/status /es/coverage /es/build: bake the Endless Sky universe   // v2155 — GET /ai/brain/bench: run the flow-field benchmark on demand         // v2141 — /ev/scan /ev/inspect /ev/load: Downloads scan + plug-in compat + safe load
const bzTacticsBridge = require("./bzTacticsBridge.js");   // v2186 — /ai/brain/bz/tactics: serve + learn BZFlag tank weights. Registered BEFORE gpuBrainBridge, which owns the whole /ai/brain prefix.
const csTacticsBridge = require("./csTacticsBridge.js");   // v2234 — /ai/brain/cs/tactics: serve + learn Counter-Strike target-selection weights. Same rule: registered BEFORE gpuBrainBridge.
const blobBrainBridge = require("./blobBrainBridge.js");   // v2439 - /ai/brain/blob/policy: serve + remember the blob flight policy. Same rule: registered BEFORE gpuBrainBridge, which owns the /ai/brain prefix. Best-score-wins, so the whole fleet can offer.
const brainCommentary = require("./brainCommentary.js");   // v2440 - /ai/brain/frame + /ai/brain/caption: the GPU brain describes itself. Gemini Vision when a key + a rendered frame exist, else a true line built from the snapshot it already posts. BEFORE gpuBrainBridge (it owns /ai/brain).
let _macosVersionCache;
// v3334 -- READ IT, DO NOT DERIVE IT. os.release() on darwin gives the DARWIN KERNEL version, not the macOS
// one, and the mapping between them shifts; a table of it would be a second declaration nobody maintains.
// sw_vers is the machine answering for itself. A failure returns null, and null is UNKNOWN, not "old enough".
function _macosVersion() {
    if (_macosVersionCache !== undefined) return _macosVersionCache;
    _macosVersionCache = null;
    if (process.platform === "darwin") {
        try { _macosVersionCache = require("child_process").execFileSync("sw_vers", ["-productVersion"], { timeout: 4000 }).toString().trim() || null; }
        catch { _macosVersionCache = null; }
    }
    return _macosVersionCache;
}
const embedBridge = require("./embedBridge.js");
const notifyBridge = require("./notifyBridge.js");   // v3332 -- /notify: the hub can WAKE the iOS peer. A DOORBELL, NOT A DAEMON.   // v2325 — /ai/brain/embed: the GPU Brain serves text embeddings for local RAG. Registered BEFORE gpuBrainBridge.
const ragBridge = require("./ragBridge.js");   // v2327 — /ai/brain/ask: the GPU Brain answers WITH retrieval (embed -> sqlite-vec top-k -> Ollama). BEFORE gpuBrainBridge.
const bzBridge = require("./bzBridge.js");   // v2190 — /bz/* : start a room, launch the GPU Brain, probe a real bzfs. Trusted requests only: these routes spawn processes.
const bzProxy = require("./bzProxy.js");   // v2200 — ws://.../bz/ws?host=&port= : the WebSocket-to-TCP proxy that lets bzflag.html reach a real bzfs. Trusted requests only: it dials arbitrary TCP.
const rocketBridge = require("./rocketBridge.js");   // v2217 — /rocket/* : point at RocketSim collision meshes, prepare (probe), and run the RL training loop. Trusted requests only: these routes spawn node/python/pip.
const puppeteerBridge = require("./puppeteerBridge.js");   // v2237 — /devtools/* : the engine screenshots + reads console errors + samples perf of its OWN pages via headless Chrome (puppeteer-core). Trusted-only; no agent/MCP needed.
const fleetBridge = require("./fleetBridge.js");
const subAquariumBridge = require("./subAquariumBridge.js"); // UNNUMBERED -- the sub aquarium: peers send their subs here; the FISH BRAIN / FLY BRAIN chips poll its health routes
const subAquarium = subAquariumBridge.createBridge({ root: path.resolve(__dirname, "..") });
const exportBridge = require("./exportBridge.js");
const aiUsageBridge = require("./aiUsageBridge.js");
const webLive = require("./webLive.js").createWebLive({ ffmpeg: () => process.env.FFMPEG || require("./go2rtcBridge.js").resolveFfmpegBin() });   // 2026-12-25 -- what a page shows live, for everybody: YouTube or Twitch, with the owner's own key
// 2026-12-29 -- and the TVs of another SweK in the house, where its owner said yes (tvPeers.js)
const tvPeers = require("./tvPeers.js").createTvPeers({ me: () => peerIdentity.publicId(), file: require("path").join(require("os").homedir(), ".voxelbridge", "tv-peers.json"), peers: () => { const l = []; try { l.push(...assetSync.loadPeers()); } catch { /* none */ } try { l.push(...assetDiscovery.discovered().map((d) => d.url)); } catch { /* off */ } return l.map(_peerBase).filter(Boolean); } });
// 2026-12-30 -- the flies of this voxel world visit another SweK's, and theirs come here when the owner says yes (flyVisits.js)
const flyVisits = require("./flyVisits.js").createFlyVisits({ me: () => peerIdentity.publicId(), peers: () => { const l = []; try { l.push(...assetSync.loadPeers()); } catch { /* none */ } try { l.push(...assetDiscovery.discovered().map((d) => d.url)); } catch { /* off */ } return l.map(_peerBase).filter(Boolean); } });
const tvs = require("./tvs.js").createTvs({ tvpipe: require("./tvpipeBridge.js"), roku: rokuTv, web: webLive, peers: tvPeers }); tvPeers.local(tvs);   // SweK to a TV: /tv/*. 2026-12-25 -- every TV under one name: tvpipe's (AirPlay, Chromecast), and a Roku without AirPlay
const codemapBridge = require("./codemapBridge.js");   // v2519 -- the tree as a 3D city, coloured by the vNNNN markers it already carries   // /export/mp4 : webm clip -> YouTube-ready mp4 + description sidecar   // v2221 — POST /fleet/announce : when a peer sails into/out of the fleet, fan the event out to peers as an announcement. Trusted requests only: it broadcasts.
const httpRange = require("./httpRange.js");   // v2208 — RFC 7233 byte ranges: seeking in a <video>, a page out of a CBZ, a television.
const keptPrivate = require("./keptPrivate.js");   // 2026-12-25 -- what the page server never gives out
const jellyfinBridge = require("./jellyfinBridge.js");   // v2209 — detect + link a media LIBRARY. Not a transport: live LAN streams go through go2rtc.
const okfBridge = require("./okfBridge.js");              // v2624 — serve the engine's OKF self-knowledge bundle at /okf/ (read-only, public).
const servicesBridge = require("./servicesBridge.js");   // v2629 — peer-services registry at /services (self + LAN, read-only, public).
const roundhouseBridge = require("./roundhouseBridge.js"); // v2804 - roundhouse agent front door at /roundhouse (key resolved server-side, never sent to the page).
const benchBridge = require("./benchBridge.js");          // v2805 - benchmark front door at /bench (mesh perf + JS-vs-WASM terrain parity for benchmarks.html).
const skillbookBridge = require("./skillbookBridge.js");  // v3398 - front door for the skillbook trial at /skill (skillbook.html).
const gatesBridge = require("./gatesBridge.js");          // v2806 - verification-suite front door at /gates (runs selfchecks one at a time for gates.html).
const toolsBridge = require("./toolsBridge.js");          // v3220 - front door at /tools for the analysis tools that used to print nothing
const shipBridge = require("./shipBridge.js");            // v2807 - ship-ritual front door at /ship (dry run free; a real ship needs an explicit confirm).
const deviceBridge = require("./deviceBridge.js");        // v2813 - roundhouse DEVICE front door at /device (pick a lab, watch the loop crystallise round by round).
const repoTerrainBridge = require("./repoTerrainBridge.js");  // v4149 - count a source tree so world/repoHeightfield.js can make ground out of it.
const vbaArchiveBridge = require("./vbaArchiveBridge.js");  // v4159 - link the VBA archive (transmitter, OpenGL engine, connector workbook) into this install.
const sunshineBridge = require("./sunshineBridge.js");        // v4154 - the HOST half Moonlight dials, plus the one am-start surface that client exposes.
const iosDeviceBridge = require("./iosDeviceBridge.js");      // v4155 - adb-for-iOS via doronz88/pymobiledevice3, allowlisted and read-only.
const policyMassBridge = require("./policyMassBridge.js");
const moduleHistoryBridge = require("./moduleHistoryBridge.js");
const frugonBridge = require("./frugonBridge.js");    // v3039 - LLM call-log cost front door at /frugon (drives frugon, never parses it).// v2856 - mass-vs-merit front door at /policymass.
const economyBridge = require("./economyBridge.js");   // v3045 - probe front door at /economy for the spaceprojectsim admin API. WRITES TO A THIRD-PARTY WORLD: allow-listed routes, clamped delta, loopback-only, never auto-resumes.
const terrainBuildBridge = require("./terrainBuildBridge.js");// v2858 - terrain-wasm BUILD front door at /terrain (box3d had one since v2289; terrain had none).// v2856 - mass-vs-merit front door at /policymass (does the brain favour what works? demos need no captured trace).
const crossArchBridge = require("./crossArchBridge.js");  // v2865 - cross-arch session front door at /crossarch (Mac button on server.html; endpoint answers anywhere).
const rigJobBridge = require("./rigJobBridge.js");        // v2870 - LONG physics experiments at /rigjob (Benard sweep, 2f). CLI-only was a rule violation.
const idleTrainingBridge = require("./idleTrainingBridge.js");   // UNNUMBERED - background training: tries settings of the fly and the GPU Brain while nobody is using server.html (OFF until a mode is picked)
const peerJobsBridge = require("./peerJobsBridge.js");    // UNNUMBERED - the Brain Job Repo Report Runner: watches a git branch for signed jobs and runs them (OFF unless saved as enabled). docs/PEER_JOBS.md
// 2026-12-10 -- the signing key handed to a new peer: asked for from the new box, approved on the holder by typing the code the new box shows, sent
// encrypted to the asker's one-time key. /peerkey/ask and /peerkey/collect answer peers; approving is for a browser on the holder itself. ai-bridge/peerKeyShare.js
const peerKeyShare = require("./peerKeyShare.js").createShare({
    readKey: () => { for (const f of [path.join(peerJobsBridge.status().home, "peerjobs.key"), path.join(os.homedir(), ".swek", "peerjobs.key")]) { try { const k = fs.readFileSync(f, "utf8").trim(); if (k) return k; } catch (e) {} } return (process.env.SWEK_PEERJOBS_KEY || "").trim(); },
    writeKey: (k) => { const h = peerJobsBridge.status().home; fs.mkdirSync(h, { recursive: true }); fs.writeFileSync(path.join(h, "peerjobs.key"), k + "\n", { mode: 0o600 }); },
    peers: () => _chatPeers(),
    postJSON: (b, p, body) => _peerJSON(b, p, "POST", body, 8000),
    getJSON: (b, p) => _peerJSON(b, p, "GET", null, 8000),
});
const buildName = require("./buildName.js");             // v2871 - ONE matcher for what a SweK build is called. The old regex only knew "EngineProject_vNNN" and went blind when the project was renamed.
const androidPeerBridge = require("./androidPeerBridge.js");   /* v2922 android-peer (install) - front door for the Android peer round: /android/status, /android/verdict */
const maigret = require("./maigret.js");                  // v1025 — OSINT username search
const ttsBridge = require("./ttsBridge.js");              // v1025 — local SAPI text-to-speech
const whisperBridge = require("./whisperBridge.js");      // v1889 — speech-to-text via local whisper.cpp server
const typeBridge = require("./typeBridge.js");            // v1975 — inject dictated text into the focused app (SendKeys/osascript/xdotool)
const renderQaBridge = require("./renderQaBridge.js");    // v1983 — drive the headless render-QA harness from the bridge
const watchSkillBridge = require("./watchSkillBridge.js"); // v2352 — optional detect/invoke hook for watch-skill (semantic QA)
const doctorBridge = require("./doctorBridge.js");        // v1984 — per-machine environment health checks
const musterBridge = require("./musterBridge.js");        // v2370 — convene + launch a squad of brain bots for a LAN skirmish
const comicTranslateBridge = require("./comicTranslateBridge.js"); // v2370 — front door for ogkalu2/comic-translate
const voiceboxBridge = require("./voiceboxBridge.js");    // v1547 — local Voicebox as the engine voice
const markitdownBridge = require("./markitdownBridge.js");// v1547 — doc -> Markdown front-end
const firecrawlBridge = require("./firecrawlBridge.js");  // v1548 — web -> Markdown (Firecrawl)
const crawl4aiBridge = require("./crawl4aiBridge.js");    // v1887 — web -> Markdown (crawl4ai local server :11235)
const immichBridge = require("./immichBridge.js");        // v1548 — self-hosted Immich photos
const agentReachBridge = require("./agentReachBridge.js");// v1548 — Agent-Reach web/social reach
const codegraphBridge = require("./codegraphBridge.js");  // v1551 — colbymchenry/codegraph code knowledge-graph
const devBrowserBridge = require("./devBrowserBridge.js");// v1551 — SawyerHood/dev-browser automation CLI
const humanizerBridge = require("./humanizerBridge.js");  // v1551 — blader/humanizer de-AI rewrite (via Ollama)
const announceBridge = require("./announceBridge.js");    // v1552 — peer announcement broadcast (visiting-avatar cameo / toast)
// v1552 — peers to announce to: saved peers + discovered (when discovery is on).
function _announcePeers() {
    let peers = assetSync.loadPeers();
    try { if (assetSync.getSettings().discover) for (const d of assetDiscovery.discovered()) if (d && d.url && !peers.includes(d.url)) peers = peers.concat(d.url); } catch {}
    // v2194 — external (tunnel) peers join the same fan-out: gossip, announces, and introductions
    // flow to cross-internet SweK boxes exactly like LAN ones. aliveUrls() excludes our own tunnel.
    try { for (const u of tunnelRegistry.aliveUrls()) if (u && !peers.includes(u)) peers = peers.concat(u); } catch {}
    return peers;
}
function _freeBytesAt(dir) { try { const s = fs.statfsSync(dir); return s.bavail * s.bsize; } catch { return -1; } }
// v1554 — total size + file count of a folder (depth-capped, guarded).
function _dirStats(dir) {
    let bytes = 0, files = 0;
    const walk = (d, depth) => {
        if (depth > 12) return;
        let ents = []; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
        for (const e of ents) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, depth + 1); else { try { bytes += fs.statSync(p).size; files++; } catch {} } }
    };
    try { if (fs.existsSync(dir)) walk(dir, 0); } catch {}
    return { bytes, files };
}
// v1554 — move the CONTENTS of srcDir into dstDir (rename per entry; cross-volume -> copy+remove).
function _moveDirContents(srcDir, dstDir) {
    try { fs.mkdirSync(dstDir, { recursive: true }); } catch {}
    let moved = 0; const errors = [];
    let ents = []; try { ents = fs.readdirSync(srcDir, { withFileTypes: true }); } catch (e) { return { moved, errors: [String((e && e.message) || e)] }; }
    for (const e of ents) {
        const s = path.join(srcDir, e.name), d = path.join(dstDir, e.name);
        try { fs.renameSync(s, d); moved++; }
        catch (err) {
            const code = err && err.code;
            if (code === "EXDEV" || code === "ENOTEMPTY" || code === "EEXIST" || code === "EPERM") {
                try { fs.cpSync(s, d, { recursive: true, force: true }); fs.rmSync(s, { recursive: true, force: true }); moved++; }
                catch (e2) { errors.push(e.name + ": " + ((e2 && e2.message) || e2)); }
            } else errors.push(e.name + ": " + ((err && err.message) || err));
        }
    }
    return { moved, errors };
}
// low-disk watcher: when free space on the assets drive drops below the threshold, broadcast
// "out of disk space" to peers so their avatar scenes can announce it (rate-limited to 1/hour).
const _diskWatch = setInterval(() => {
    try {
        const set = announceBridge.getSettings(); if (!set.autoDisk) return;
        const free = _freeBytesAt(syncRoot()); if (free < 0) return;
        if (free < set.diskGb * 1e9 && announceBridge.autoDiskAllowed(3600000)) {
            const gb = (free / 1e9).toFixed(1);
            announceBridge.broadcast({ fromName: announceBridge.hostName(), avatar: currentAvatarUrl || "", kind: "disk", text: "Heads up - I'm low on disk space (" + gb + " GB free). Asset sync to me may pause.", gestures: ["wave", "speak", "jump"] }, _announcePeers(), assetSync.selfUrl(PORT)).then((r) => { try { if (r && r.announcement) cloudLink.publishAnnounce(r.announcement); } catch {} }).catch(() => {});
        }
    } catch {}
}, 5 * 60000);
if (_diskWatch.unref) _diskWatch.unref();
// v1637 — torrent-complete announcer: when a BiglyBT download finishes, the visiting-avatar cameo announces it to
// peers (each torrent announces once). Only runs when BiglyBT is configured. Seeds the "already done" set on the
// first poll so it never announces torrents that were already complete at boot.
let _torrentDoneSeen = null;   // Set of hashes/names already complete; null until the first poll seeds it
const _torrentWatch = setInterval(async () => {
    try {
        if (!biglybtBridge.getConfig().configured) return;
        const s = await biglybtBridge.status(); if (!s || !s.ok || !Array.isArray(s.torrents)) return;
        const doneNow = s.torrents.filter((t) => t.done);
        if (_torrentDoneSeen === null) { _torrentDoneSeen = new Set(doneNow.map((t) => t.hash || t.name)); return; }
        for (const t of doneNow) {
            const key = t.hash || t.name; if (!key || _torrentDoneSeen.has(key)) continue;
            _torrentDoneSeen.add(key);
            announceBridge.broadcast({ fromName: announceBridge.hostName(), avatar: currentAvatarUrl || "", kind: "torrent", text: "Download complete: " + (t.name || "a torrent"), gestures: ["wave", "speak", "jump"] }, _announcePeers(), assetSync.selfUrl(PORT)).then((r) => { try { if (r && r.announcement) cloudLink.publishAnnounce(r.announcement); } catch {} }).catch(() => {});
        }
    } catch {}
}, 30000);
if (_torrentWatch.unref) _torrentWatch.unref();
// v1616 — gossip tick: POST our name registry to each known peer's /gossip and merge what comes back. Because
// every box shares its whole registry, names propagate transitively around a client-isolating AP. Targets are
// the saved + UDP-discovered peers (the same set the announce fan-out uses), so one seed link bootstraps a box.
// v1773 — also include peerUrls in the digest so the full fleet URL list propagates transitively (fixes
// "Galaxina sees only PurtyGF" — boxes that share a single seed link converge on the whole fleet).
// v1937 — a NEW remote just connected: push one gossip round to peers soon (debounced ~1.2s so a burst of
// first-load requests coalesces into a single push) but no more often than ~every 8s, so a flurry of guests
// can't storm the peers. The regular 25s tick still runs; this just makes a new arrival show up fast (~1-2s).
let _nudgeTimer = null, _lastNudge = 0;
function _nudgeRemoteGossip() {
    if (_nudgeTimer) return;                                  // a push is already scheduled — coalesce
    const since = Date.now() - _lastNudge;
    const wait = since < 8000 ? (8000 - since) : 1200;        // rate-limit to ~1 push / 8s; else debounce 1.2s
    _nudgeTimer = setTimeout(() => {
        _nudgeTimer = null; _lastNudge = Date.now();
        _gossipTick().catch(() => {});
    }, wait);
    if (_nudgeTimer.unref) _nudgeTimer.unref();
}
async function _gossipTick() {
    let peers; try { peers = _announcePeers(); } catch { return; }
    const self = (() => { try { return assetSync.selfUrl(PORT); } catch { return ""; } })();
    const dig = (() => { try { return nameRegistry.digest(); } catch { return { entries: [] }; } })();
    // Attach our known peer URLs (minus self) so recipients can learn peers they don't have yet.
    dig.peerUrls = peers.map(u => String(u || "").replace(/\/+$/, "")).filter(u => u && u !== self);
    // v1936 — attach our directly-connected remote visitors so peers can show them in a shared pool.
    try { dig.remotes = _selfRemotesForGossip(); } catch {}
    for (const u of peers) {
        if (!u || u === self) continue;
        try {
            const r = await _peerJSON(u, "/gossip", "POST", dig, _isExternalPeerUrl(u) ? 9000 : 4000);   // v2194 — tunnels round-trip through Cloudflare; give them longer
            if (r && r.ok) {
                if (Array.isArray(r.entries)) nameRegistry.upsert(r.entries);
                // v1773 — absorb any peer URLs the remote knows that we don't
                if (Array.isArray(r.peerUrls)) _absorbGossipPeers(r.peerUrls, self);
                // v1936 — merge the peer's own remote visitors into our shared pool
                try { if (r.remotes && r.remotes.via) _mergeRemotePool(r.remotes.via, r.remotes.remotes); } catch {}
            }
        } catch {}
    }
    try { nameRegistry.prune(); } catch {}
    try { await _introduceSelfToReachable(); } catch {}   // v1661 — register ourselves on peers we can reach (beats one-way NAT/firewall)
}
// v1773 — add gossiped peer URLs we don't already know. Skips self, validates http/https, caps at 32 new per tick.
function _absorbGossipPeers(urls, self) {
    if (!Array.isArray(urls)) return;
    const existing = new Set((assetSync.loadPeers() || []).map(u => String(u || "").replace(/\/+$/, "")));
    const selfN = String(self || "").replace(/\/+$/, "");
    let added = 0;
    for (const raw of urls) {
        if (added >= 32) break;
        const u = String(raw || "").replace(/\/+$/, "");
        if (!u || u === selfN || existing.has(u)) continue;
        try { const pu = new URL(u); if (pu.protocol !== "http:" && pu.protocol !== "https:") continue; } catch { continue; }
        // v1854 — skip non-LAN gossip peers BEFORE addPeer, so a peer repeatedly gossiping the same
        // junk (e.g. a Docker bridge 172.17.x, or a public host) doesn't spam "learned…"+"rejected…"
        // every cycle. addPeer still rejects them as a backstop; this just keeps the log quiet.
        // v2194 — EXCEPT external tunnel URLs (https, non-IP hostname): those go to the tunnel
        // registry so cross-internet peers propagate transitively just like LAN ones. The registry's
        // probe loop (dead after 3 strikes, non-manual) self-cleans anything bogus a peer gossips.
        try {
            if (assetSync.isLanPeerUrl && !assetSync.isLanPeerUrl(u)) {
                if (_isExternalPeerUrl(u) && /^https:/.test(u)) { try { tunnelRegistry.recordTunnel("", "", u); const gl = tunnelRegistry.__gossipLogged || (tunnelRegistry.__gossipLogged = new Set()); if (!gl.has(u)) { gl.add(u); debugLog("[gossip] learned external tunnel peer via gossip: " + u); } } catch {} }
                existing.add(u); continue;
            }
        } catch {}
        try { assetSync.addPeer(u); existing.add(u); added++; debugLog("[gossip] learned new peer via gossip: " + u); } catch {}
    }
}
// v1661 — peer self-introduction. The UDP beacon + reaching a peer's :8787 is one-directional: if box A can reach B
// but B can't reach A (A's inbound 8787 is firewalled / AP-isolated), B never learns A as a real peer. So whenever we
// CAN reach a peer, we POST our own url/name/version to its /net/introduce, and it adds us — no firewall change on
// either side. Both ends end up listing each other; the box that can connect introduces the box that can't reach back.
async function _introduceSelfToReachable() {
    let self = ""; try { self = (assetSync.selfUrl(PORT) || "").replace(/\/+$/, ""); } catch {}
    if (!self) return 0;
    // v2194 — our public (tunnel) address, for introducing ourselves to EXTERNAL peers. A box on
    // another network can't use our 192.168.x URL; if we have no tunnel of our own, external targets
    // are skipped for introduce (gossip to them still works — they just can't dial back unsolicited).
    let extSelf = ""; try { extSelf = _externalSelfUrl(); } catch {}
    let version = 0; try { version = packagerBridge.engineVersion(); } catch {}
    let name = ""; try { name = os.hostname(); } catch {}
    const targets = [], seen = new Set();
    try { for (const d of assetDiscovery.discovered()) if (d && d.url) targets.push(d.url); } catch {}
    try { for (const u of assetSync.loadPeers()) targets.push(u); } catch {}
    try { for (const u of tunnelRegistry.aliveUrls()) targets.push(u); } catch {}   // v2194 — external peers get introduced to as well
    let introduced = 0;
    for (const u of targets) {
        const base = String(u || "").replace(/\/+$/, "");
        if (!base || base === self || base === extSelf || seen.has(base)) continue; seen.add(base);
        const isExt = _isExternalPeerUrl(base);
        const myUrl = isExt ? extSelf : self;
        if (!myUrl) continue;   // external target but we have no tunnel to hand it
        try { const r = await _peerJSON(base, "/net/introduce", "POST", { url: myUrl, name, version }, isExt ? 8000 : 3500); if (r && r.ok) { introduced++; if (r.added) console.log("[net] introduced this box to peer " + base + " (it can now list us even if it can't reach back)"); } } catch {}
    }
    return introduced;
}
const _gossipTimer = setInterval(() => { _gossipTick().catch(() => {}); }, 25000);
if (_gossipTimer.unref) _gossipTimer.unref();
setTimeout(() => { _gossipTick().catch(() => {}); }, 4500);   // first sweep shortly after boot
// v1621 — active LAN peer sweep. The UDP discovery beacon needs broadcast/multicast, which many APs block even
// when unicast between clients still works. So when we have NO peers, probe every host on our /24 for
// /net/info with service:"swek-engine" and save the responders — finding peers the beacon never reached. Runs
// once ~8s after boot if lonely, then a 60s "still lonely?" check re-sweeps (2-min cooldown) until peers appear.
let _sweepBusy = false, _lastSweep = 0, _sweepDone = 0, _sweepTotal = 0;   // v1692 — per-IP scan progress for the radar ping rings
// v1936b — is the internet (WAN) up? EARLIER (v1935) this used dns.resolve4, which sends a RAW query to
// the configured DNS servers over port 53 directly. Many setups (routers/Pi-hole/DoH/corp nets) block or
// drop raw resolve4 even though normal name resolution works fine — giving a FALSE "offline" (the X-eyes
// bug on Galaxina). Now we do a real reachability test: dns.lookup (the OS resolver — same path the whole
// system uses) AND a short TCP connect to a well-known host:443. Either succeeding = internet up. Cached
// ~15s. Only reads "down" when BOTH the OS resolver AND a direct TCP connect fail for ALL hosts.
const _dns = require("dns");
const _netmod = require("net");
let _wanCache = { at: 0, up: true, checking: false };
function _tcpUp(host, port, timeoutMs) {
    return new Promise((res) => {
        let done = false; const fin = (ok) => { if (done) return; done = true; try { s.destroy(); } catch {} res(ok); };
        const s = _netmod.connect({ host, port: port || 443 });
        s.setTimeout(timeoutMs || 3500);
        s.on("connect", () => fin(true));
        s.on("error", () => fin(false));
        s.on("timeout", () => fin(false));
    });
}
function _lookupUp(host) {
    return new Promise((res) => { try { _dns.lookup(host, (e, a) => res(!e && !!a)); } catch { res(false); } });
}
function _wanCheck() {
    const now = Date.now();
    if (now - _wanCache.at < 15000) return Promise.resolve(_wanCache.up);
    if (_wanCache.checking) return Promise.resolve(_wanCache.up);
    _wanCache.checking = true;
    const hosts = ["cloudflare.com", "google.com", "github.com"];
    // OS-resolver lookups (cheap) + one TCP connect (proves real reachability, not just DNS).
    const checks = hosts.map(_lookupUp).concat([_tcpUp("1.1.1.1", 443, 3500), _tcpUp("cloudflare.com", 443, 3500)]);
    return Promise.all(checks).then((rs) => {
        const up = rs.some(Boolean);   // ANY signal succeeding = internet up (conservative: only X's when all fail)
        _wanCache = { at: Date.now(), up, checking: false };
        return up;
    }).catch(() => { _wanCache.checking = false; return _wanCache.up; });
}
function _probeSwek(ip, timeoutMs) {
    return new Promise((resolve) => {
        const rq = http.request({ host: ip, port: PORT, path: "/net/info", method: "GET", timeout: timeoutMs || 900 }, (resp) => {
            if (resp.statusCode !== 200) { resp.destroy(); return resolve(null); }
            let d = ""; resp.on("data", (c) => { d += c; if (d.length > 5000) resp.destroy(); }); resp.on("end", () => { try { const j = JSON.parse(d); resolve(j && j.service === "swek-engine" ? j : null); } catch { resolve(null); } });
        });
        rq.on("error", () => resolve(null)); rq.on("timeout", () => { try { rq.destroy(); } catch {} resolve(null); });
        rq.end();
    });
}
async function _peerSweep() {
    if (_sweepBusy) return { ok: false, busy: true, found: [] };
    _sweepBusy = true; const started = Date.now();
    try {
        const selfIps = new Set(_selfLanIps());
        // v2194 — build the sweep's /24 list from REAL adapters only, primary LAN subnet FIRST.
        // The old list came from _selfLanIps() in os.networkInterfaces() enumeration order, then
        // took slice(0,2): on a box with VMware/Hyper-V/WSL host adapters (which enumerate early
        // and answer none of this filter's checks — _sweepable only drops 172.17-31 and 169.254,
        // and VMware host-only nets are usually 192.168.x), BOTH sweep slots could burn on virtual
        // subnets and the real wired/wireless LAN never got scanned. Now virtual adapters are
        // skipped by the same name heuristic assetSync.lanIp uses, the subnet of the primary LAN
        // IP is forced to the front so it always survives the slice cap, and the cap is 3.
        const bases = []; const seen = new Set();
        try {
            const _vIf = (name, addr) => { const n = String(name || "").toLowerCase(); return /(vethernet|virtualbox|vmware|hyper-?v|\bwsl\b|loopback|default switch|tailscale|zerotier|tap-|tun|npcap|docker|bluetooth|awdl|llw|bridge\d|p2p|anpi)/.test(n) || /^169\.254\./.test(addr); };
            const ifs = os.networkInterfaces();
            for (const nm of Object.keys(ifs)) for (const a of (ifs[nm] || [])) {
                if (!a || a.family !== "IPv4" || a.internal || _vIf(nm, a.address)) continue;
                const m = a.address.match(/^(\d+\.\d+\.\d+)\.\d+$/); if (m && !seen.has(m[1])) { seen.add(m[1]); bases.push(m[1]); }
            }
        } catch {}
        // fallback: if the name filter left nothing (exotic adapter names), use the raw IP list as before
        if (!bases.length) for (const ip of selfIps) { const m = ip.match(/^(\d+\.\d+\.\d+)\.\d+$/); if (m && !seen.has(m[1])) { seen.add(m[1]); bases.push(m[1]); } }
        // primary LAN subnet (assetSync.lanIp — already virtual-aware) goes first so it always makes the cap
        try { const p = assetSync.lanIp(); const pm = String(p || "").match(/^(\d+\.\d+\.\d+)\.\d+$/); if (pm) { const i = bases.indexOf(pm[1]); if (i > 0) { bases.splice(i, 1); bases.unshift(pm[1]); } else if (i < 0) bases.unshift(pm[1]); } } catch {}
        // v1845 — don't sweep Docker/WSL bridge subnets (172.17-31.x) or link-local (169.254.x): those
        // answer on :8787 (the box's own docker gateway) but aren't real LAN peers, and they polluted
        // the peer list. addPeer/loadPeers reject them too, but skipping here saves a pointless /24 scan.
        const _sweepable = (base) => { const p = base.split("."); const a = +p[0], b = +p[1]; if (a === 169 && b === 254) return false; if (a === 172 && b >= 17 && b <= 31) return false; return true; };
        const goodBases = bases.filter(_sweepable);
        const targets = [];
        for (const base of goodBases.slice(0, 3)) for (let i = 1; i <= 254; i++) { const ip = base + "." + i; if (!selfIps.has(ip)) targets.push(ip); }   // v2194 — cap 3: wired + wireless can sit on different /24s and both deserve a scan
        const found = []; let idx = 0; const CONC = 64;
        _sweepTotal = targets.length; _sweepDone = 0;
        await Promise.all(Array.from({ length: Math.min(CONC, targets.length) }, async () => {
            while (idx < targets.length) { const ip = targets[idx++]; const j = await _probeSwek(ip, 900); _sweepDone++; if (j) found.push({ ip, url: "http://" + ip + ":" + PORT, name: j.hostname || ip }); }
        }));
        let added = 0; for (const f of found) { try { const before = assetSync.loadPeers().length; assetSync.addPeer(f.url); if (assetSync.loadPeers().length > before) added++; } catch {} }
        _lastSweep = Date.now();
        return { ok: true, found, added, scanned: targets.length, elapsedMs: Date.now() - started };
    } finally { _sweepBusy = false; }
}
async function _lonelyMaybeSweep() {
    // v1932 — "lonely" must mean no LIVE peers, not no SAVED peers. loadPeers() reads the persistent
    // file, which keeps a peer's URL forever after the first connect — so on a wireless box (Galaxina)
    // whose WiFi dropped, loadPeers() stays > 0 and the old gate (known>0 -> return) never swept, even
    // though every saved peer is actually unreachable. Now: when discovery is on, gate on the LIVE
    // discovered() set (peers seen within STALE_MS); if none are live, sweep to re-find them. When
    // discovery is off we fall back to the saved count (best signal we have without probing).
    let live = 0, saved = 0, discoverOn = false;
    try { saved = assetSync.loadPeers().length; } catch {}
    try { discoverOn = !!assetSync.getSettings().discover; if (discoverOn) live = assetDiscovery.discovered().length; } catch {}
    const lonely = discoverOn ? (live === 0) : (saved === 0);
    if (!lonely) return;                              // we have live peers (or, discovery off, saved peers) — no sweep
    if (Date.now() - _lastSweep < 120000) return;     // cooldown
    // v1932 — fast path first: re-probe the handful of SAVED peers directly. On a wireless box that just
    // came back, this reconnects in ~1s without a full /24 scan. Only fall through to the broad sweep if
    // none of the saved peers answer (they moved, or this box really is alone).
    try {
        const saved0 = assetSync.loadPeers();
        if (saved0.length) {
            const results = await Promise.all(saved0.map(async (u) => {
                const m = String(u).match(/^https?:\/\/([\d.]+):/); if (!m) return null;
                const j = await _probeSwek(m[1], 900); return j ? u : null;
            }));
            const alive = results.filter(Boolean);
            if (alive.length) { for (const u of alive) { try { assetSync.addPeer(u); } catch {} } _lastSweep = Date.now(); return; }
        }
    } catch {}
    try { await _peerSweep(); } catch {}
}
const _lonelyTimer = setInterval(() => { _lonelyMaybeSweep().catch(() => {}); }, 60000); if (_lonelyTimer.unref) _lonelyTimer.unref();
setTimeout(() => { _lonelyMaybeSweep().catch(() => {}); }, 8000);   // first sweep ~8s after boot if lonely
const scraplingBridge = require("./scraplingBridge.js");  // v1027 — Scrapling adaptive fetcher (basic/stealth)
const wasmDemoBridge = require("./wasmDemoBridge.js");    // v1944 — portable SHA-256 .wasm run via Node WebAssembly (WASM proof-of-concept)
const wasmSandbox = require("./wasmSandbox.js");          // v1945 — WASM untrusted-code sandbox (locked imports + memory cap + hard timeout)
const wasmJsSandbox = require("./wasmJsSandbox.js");      // v1946 — untrusted JAVASCRIPT via QuickJS-in-WASM (mem limit + interrupt + no host bindings)
// v1954 — fabric showpiece backend: identity + run-on-peer forwarder + shared blackboard.
const fabric = require("./fabricBridge.js")({
    peerIdentity,
    loadPeers: () => { try { return assetSync.loadPeers(); } catch (e) { return []; } },
    selfTunnelUrl: () => { try { const c = cloudflareTunnel.getConfig().config || {}; return c.lastPointerUrl || c.namedUrl || ""; } catch (e) { return ""; } },
});
const { createTownMind, heardMind } = require("./townMind.js"), townMind = createTownMind({ brain: () => gpuBrainBridge.gpuBrain, alive: () => gpuBrainBridge.alive() });   // 2026-12-31 -- /town/mind: the GPU brain on its pedestal in Avatar Town
// 2026-12-31 -- /town/row: the houses of this SweK and its peers in Avatar Town. Asked are only those this bridge already knows, and only while somebody has the town open.
const townPeers = createTownPeers({
    me: async () => { const { activityOf } = await import("../tools/roundhouse/activity.mjs"), i = fabric.identity(); let build = ""; try { build = packagerBridge.engineVersion() || ""; } catch (e) {} return { id: i.id, name: i.name, host: os.hostname(), build, doing: activityOf(globalThis.__swekActiveRun || require("./labRun.js").doing()) }; },
    known: () => { const l = []; try { for (const d of assetDiscovery.discovered()) if (d && d.url) l.push({ url: d.url, name: (d.caps && d.caps.name) || "" }); } catch (e) {} for (const url of fabric.peers()) l.push({ url, name: "" }); return l; },
    ask: async (u) => { const get = (p) => fetch(u + p, { signal: AbortSignal.timeout(2500) }).then((r) => (r.ok ? r.json() : null)).catch(() => null), [w, v] = await Promise.all([get("/fabric/whoami?probe=1"), get("/package/info")]); return w && (w.ok || w.name) ? { id: w.id || "", name: w.name || "", build: (v && v.version) || "", doing: w.doing || null } : null; },
    roster: async () => { let r = null; try { r = JSON.parse(fs.readFileSync(path.join(process.cwd(), "tools", "roundhouse", "lighthouse-roster.json"), "utf8")); } catch (e) { return []; } return Object.values((r && r.peers) || {}); },
});

// v2288 -- box3d artifact self-heal, shared by POST /box3d/pull-from-peer AND the peer-discovery auto-step.
// The WASM is portable (a module built on the Mac runs bit-identically in any box's browser), so a box that
// cannot build locally copies a peer's built box3d.{js,wasm} into its own vendor/box3d. Factored into ONE
// function so the manual endpoint and the automatic heal run the exact same code. As a bonus, when every box
// pulls the SAME binary from one builder, cross-machine determinism (the lockstep precondition) is trivially
// satisfied -- it is literally the same wasm, not two independent compiler outputs.
// v2517 -- WHAT BUILD IS THIS? "Ready" used to mean "both files exist", which is why a box could sit on a stale
// box3d.wasm forever: it existed, so nothing ever offered it a newer one. Keith hit exactly that -- Galaxina had a
// pre-v2508 binary, was "ready", and only got a new one because he clicked Build/Pull by hand.
//
// AND A HASH ALONE CANNOT FIX IT, because a hash does not ORDER. Two boxes with different hashes merely disagree;
// neither can tell who is behind. So the stamp carries the ENGINE VERSION THAT BUILT IT. Version orders, hash
// identifies: the version says who should pull, the hash says whether the pull actually changed anything.
//
// The stamp lives beside the artifact, so deleting vendor/box3d takes the claim with it -- a stamp that outlives
// the thing it describes is a lie waiting to be read.
function _box3dStampPath() { return path.join(ENGINE_ROOT, "vendor", "box3d", "box3d.build.json"); }

function _box3dStamp() {
    try { return JSON.parse(fs.readFileSync(_box3dStampPath(), "utf8")); } catch { return null; }
}

// builtBy defaults to OUR version, which is right for a local build and WRONG for a pull. A box running v2517 that
// pulls a wasm the Mac compiled at v2515 must not stamp it "v2517" -- that is a lie, and the kind that spreads:
// the next box asks this one and gets a confident wrong answer. So a pull passes the SOURCE's version through.
function _box3dWriteStamp(builtBy, fromHost) {
    try {
        const wasm = path.join(ENGINE_ROOT, "vendor", "box3d", "box3d.wasm");
        if (!fs.existsSync(wasm)) return null;
        const sha = crypto.createHash("sha256").update(fs.readFileSync(wasm)).digest("hex").slice(0, 16);
        const stamp = {
            builtBy: builtBy || _currentVersion(),
            sha256: sha,
            at: Date.now(),
            host: fromHost || os.hostname(),        // WHO compiled it, not who is holding it
            pulled: !!builtBy,                      // did these bytes arrive from a peer, or were they made here?
        };
        fs.writeFileSync(_box3dStampPath(), JSON.stringify(stamp));
        return stamp;
    } catch (e) { return null; }
}

// An UNSTAMPED artifact is not "current" -- it is "unknown", and that is not the same thing. Everything built
// before v2517 is unstamped, so it reports builtBy: null and any stamped peer is newer than it.
function _box3dVersionNum(v) { const m = /^v(\d+)$/.exec(String(v || "")); return m ? parseInt(m[1], 10) : 0; }

// v2517 -- TELL THE PEERS. Keith asked for this directly: after a box builds the wasm, the others should hear
// about it rather than sitting on a stale binary until somebody clicks a button.
//
// It is an ANNOUNCE, not a push: we say "I have vNNNN, sha abc" and the peer decides. A box that pushed bytes at
// its peers would be a box that can overwrite a build somebody is mid-way through testing. The peer compares
// versions, and pulls only if ours is newer than what it has.
async function _box3dAnnounceArtifact(stamp) {
    const peers = _announcePeers();
    if (!peers.length) return;
    const body = JSON.stringify({ builtBy: stamp.builtBy, sha256: stamp.sha256, host: stamp.host });
    for (const base of peers) {
        // Fire and forget, individually guarded: one unreachable peer must not stop the others hearing about it.
        try {
            fetch(base.replace(/\/$/, "") + "/box3d/artifact-announce", {
                method: "POST", headers: { "Content-Type": "application/json" }, body,
                signal: AbortSignal.timeout(5000),
            }).catch(() => {});
        } catch {}
    }
    try { console.log("[box3d] announced " + stamp.builtBy + " (sha " + stamp.sha256 + ") to " + peers.length + " peer(s)"); } catch {}
}

function _box3dArtifactReady() {
    const dir = path.join(ENGINE_ROOT, "vendor", "box3d");
    try { return fs.existsSync(path.join(dir, "box3d.js")) && fs.existsSync(path.join(dir, "box3d.wasm")); } catch (e) { return false; }
}
async function _box3dPullFromPeers(force) {
    // v2295 -- pull straight from the PUBLIC /box3d/artifact on every ROSTER peer, in parallel. The old path
    // gated on fabric.livePeers() (which probes /fabric/whoami -- NOT a public endpoint), so against a
    // passworded peer the probe 401'd, the peer looked "not live", and the pull gave up even though the
    // artifact handoff itself is public and would have served the wasm. Hitting the roster directly works
    // whether or not the peers are passworded. livePeers is used only, best-effort, for prettier names.
    let roster = [];
    try { roster = (fabric.peers() || []).map((u) => String(u).replace(/\/+$/, "")); } catch (e) { roster = []; }
    roster = Array.from(new Set(roster)).filter((b) => /^https?:\/\//.test(b));
    if (!roster.length) return { ok: false, error: "no peers in the roster to pull from (add the Mac/Galaxina as peers on server.html)", tried: [] };
    let nameOf = {};
    try { for (const p of await fabric.livePeers(force ? { force: true } : undefined)) nameOf[String(p.url).replace(/\/+$/, "")] = p.name; } catch (e) {}
    const MAGIC = Buffer.from([0x00, 0x61, 0x73, 0x6d]);   // "\0asm" -- every real WASM module starts here
    // probe every peer's public wasm concurrently (8s cap each), so dead peers don't serialize into minutes
    const results = await Promise.all(roster.map(async (base) => {
        try {
            const wr = await fetch(base + "/box3d/artifact?f=wasm", { signal: AbortSignal.timeout(8000) });
            if (!wr.ok) return { base, err: "artifact HTTP " + wr.status + (wr.status === 404 ? " (not built there)" : wr.status === 401 || wr.status === 403 ? " (auth)" : "") };
            const wasm = Buffer.from(await wr.arrayBuffer());
            if (wasm.length < 8 || !wasm.subarray(0, 4).equals(MAGIC)) return { base, err: "not a wasm binary (" + wasm.length + " bytes)" };
            return { base, wasm };
        } catch (e) { return { base, err: String((e && e.message) || e) }; }
    }));
    const hit = results.find((r) => r.wasm);
    const tried = results.map((r) => (nameOf[r.base] || r.base) + ": " + (r.wasm ? "OK (" + r.wasm.length + " bytes)" : r.err));
    if (!hit) return { ok: false, error: "no peer served a built box3d.wasm -- build it once on a box with emsdk (the Mac)", tried };
    try {
        const jr = await fetch(hit.base + "/box3d/artifact?f=js", { signal: AbortSignal.timeout(8000) });
        if (!jr.ok) return { ok: false, error: "found the wasm on " + (nameOf[hit.base] || hit.base) + " but its box3d.js fetch failed (HTTP " + jr.status + ")", tried };
        const js = Buffer.from(await jr.arrayBuffer());
        if (js.length < 32) return { ok: false, error: "box3d.js from " + (nameOf[hit.base] || hit.base) + " looks empty", tried };
        const dir = path.join(ENGINE_ROOT, "vendor", "box3d");
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "box3d.wasm"), hit.wasm);
        fs.writeFileSync(path.join(dir, "box3d.js"), js);
        return { ok: true, from: hit.base, name: nameOf[hit.base] || hit.base, sizes: { wasm: hit.wasm.length, js: js.length } };
    } catch (e) { return { ok: false, error: "pulling from " + (nameOf[hit.base] || hit.base) + " failed: " + String((e && e.message) || e), tried }; }
}
// The auto-step. Runs from the peer tick (startup + every 5 min + on every peer-discovery). A no-op when the
// artifact is already present (a cheap stat) OR when the box is mid-heal, so it is safe to call every tick and
// only touches the network when box3d is actually missing. Honors the same "auto-pull from peers" master
// switch as the engine auto-update -- one toggle governs whether this box reaches out to peers at all -- while
// the manual "Pull from peer" button stays available regardless.
let _box3dHealing = false;
async function _box3dAutoHeal(why) {
    if (_box3dHealing) return;
    if (_box3dArtifactReady()) return;
    try { if (sysadminBridge.autoPullPeersOn && !sysadminBridge.autoPullPeersOn()) return; } catch (e) {}
    _box3dHealing = true;
    try {
        const r = await _box3dPullFromPeers();
        if (r && r.ok) console.log("[box3d] self-healed vendor/box3d from " + (r.name || r.from) + " (wasm " + Math.round(((r.sizes && r.sizes.wasm) || 0) / 1024) + " KB) [" + (why || "auto") + "]");
        else if (r && r.tried && r.tried.length) console.log("[box3d] auto-pull: no peer had it built yet (" + r.tried.length + " tried) [" + (why || "auto") + "]");
    } catch (e) { console.warn("[box3d] auto-heal:", e && e.message); }
    finally { _box3dHealing = false; }
}

// v2289/v2291 -- async, cached `which`: probe for a command WITHOUT blocking the request loop. The old
// /box3d/status and /remesh/build-status ran spawnSync for bash/git/emcc/cmake/g++ ON THE REQUEST THREAD
// with an 8s timeout EACH; on Windows, spawning `bash` cold-starts WSL and froze the entire single-threaded
// event loop for many seconds (gauges stalled, pages spun). This spawns (not spawnSync) with a hard 4s kill
// and caches each result 60s, so other requests keep flowing while a slow cold-start happens off-thread.
// v2291: generalized from _box3dProbe so /remesh/build-status shares the same non-blocking probe.
const _asyncWhichCache = new Map();   // cmd -> { at, val }
function _asyncWhich(cmd) {
    return new Promise((resolve) => {
        const e = _asyncWhichCache.get(cmd);
        if (e && Date.now() - e.at < 60000) { resolve(e.val); return; }   // cached fresh
        let settled = false;
        const finish = (val) => { if (settled) return; settled = true; _asyncWhichCache.set(cmd, { at: Date.now(), val }); resolve(val); };
        try {
            const child = require("child_process").spawn(cmd, ["--version"], { shell: true, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
            let out = "";
            child.stdout.on("data", (d) => { out += d.toString(); });
            child.stderr.on("data", (d) => { out += d.toString(); });
            const t = setTimeout(() => { try { child.kill(); } catch (k) {} finish((e && e.val) || null); }, 4000);   // cap 4s, off-thread
            child.on("error", () => { clearTimeout(t); finish(null); });
            child.on("exit", (code) => { clearTimeout(t); finish(code === 0 ? ((out.split(/\r?\n/)[0] || "").slice(0, 80) || true) : null); });
        } catch (err) { finish(null); }
    });
}
async function _box3dPrereqs() {
    const [bash, git, emcc0] = await Promise.all([_asyncWhich("bash"), _asyncWhich("git"), _asyncWhich("emcc")]);
    let emcc = emcc0;
    if (!emcc) { try { emcc = require("./emsdkBridge.js").emccPath(); } catch (e) {} }
    return { bash: !!bash, git: !!git, emcc: emcc || null };
}
const docBridge = require("./docBridge.js");              // v1028 — doc create/read (xlsx/docx/pptx/pdf)
const facebookBridge = require("./facebookBridge.js");    // v974 — assisted Facebook composer (human posts) + optional Graph page-post
// v950 — scheduler v2. Type-aware claiming lets several workers share one queue
// without stealing each other's jobs. Lanes: the ENGINE worker claims ["voxel"]
// (remote Gemini, light), the BRIDGE worker below claims ["image","mesh"] (local
// GPU via diffuser/ComfyUI). genClaim refuses a job only when one of the CALLER's
// kinds is already running — so a voxel gen and an image gen run concurrently
// (different hardware) but two GPU gens never overlap (shared 8GB VRAM).
function genClaim(kinds) {
    const now = Date.now();
    for (const j of genQueue.jobs) if (j.status === "running" && now - (j.startedAt || 0) > GEN_STALE_MS) { j.status = "queued"; j.startedAt = 0; }
    if (genQueue.paused) return { job: null, reason: "paused" };
    const inKind = j => !kinds || !kinds.length || kinds.includes(j.type);
    if (genQueue.jobs.some(j => j.status === "running" && inKind(j))) return { job: null, reason: "busy" };
    const next = genQueue.jobs.find(j => j.status === "queued" && inKind(j));
    if (!next) return { job: null, reason: "empty" };
    next.status = "running"; next.startedAt = now; saveGenQueue();
    return { job: next };
}
function genComplete(id, ok, resultId, error) {
    const j = genQueue.jobs.find(x => x.id === id);
    if (!j) return false;
    j.status = ok ? "done" : "error"; j.doneAt = Date.now();
    j.error = ok ? null : (error || "gen failed"); j.resultId = resultId || null;
    saveGenQueue();
    if (ok) { try { ballAlerts.fire("genDone"); } catch {} try { tvNotify.onEvent("genDone", {}); } catch {} }   // v1357
    return true;
}
// Bridge-side worker — drains the local-GPU lane. image is end-to-end
// (diffuser text→image → ingest into the asset library); mesh is scaffolded but
// not auto-run (text→mesh is a rig-dependent chain — see below).
let _bridgeGenBusy = false;
function bridgeGenImage(prompt, done) {
    httpJson("http://127.0.0.1:8787/diffuser/generate", "POST", { prompt }, (err, code, raw) => {
        if (err) return done({ ok: false, error: "diffuser unreachable: " + err.message });
        let resp = null; try { resp = JSON.parse(raw || "{}"); } catch {}
        if (!resp || !resp.ok) return done({ ok: false, error: (resp && resp.error) || ("diffuser HTTP " + code) });
        const url = Array.isArray(resp.images) ? resp.images[0] : "";
        const m = /^data:image\/\w+;base64,(.+)$/.exec(url || "");
        const b64 = m ? m[1] : "";
        if (!b64) return done({ ok: false, error: "diffuser returned no image" });
        const added = assetLibraryBridge.add({ type: "image", source: "local", dataBase64: b64, dataExt: "png", name: String(prompt).slice(0, 48), tags: ["scheduler", "diffuser"] });
        if (added && added.error) return done({ ok: false, error: added.error });
        done({ ok: true, resultId: (added && added.meta && added.meta.id) || null });
    });
}
// v1144 — mesh lane worker: photo → 3D mesh → voxels → asset library, hands-free.
// The heavy image→mesh step runs on Kaggle's GPU (Trellis 2 / InstantMesh — the
// Pascal cards can't) or, if asked, a local ComfyUI img→mesh graph. Then the local
// cuda_voxelizer turns the .glb into a .vox and it's ingested so the engine shows it.
function bridgeGenMesh(job, done) {
    const engine = String(job.engine || "kaggle-trellis2");
    const img = String(job.imageBase64 || "").replace(/^data:image\/[a-z]+;base64,/i, "");
    if (!img) return done({ ok: false, error: "mesh job has no source image" });
    const dim = parseInt(job.dim, 10) || 128;
    const name = String(job.prompt || "model");

    // voxelize a local mesh file, then fetch + ingest the resulting .vox.
    const voxelizeAndIngest = (meshPath) => new Promise((resolve) => {
        httpJson("http://127.0.0.1:8787/asset-pipeline/voxelize-mesh", "POST", { meshPath, dim }, async (err, code, raw) => {
            if (err) return resolve({ ok: false, error: "voxelizer unreachable: " + err.message });
            let r = null; try { r = JSON.parse(raw || "{}"); } catch {}
            if (!r || !r.ok || !r.voxUrl) return resolve({ ok: false, error: (r && r.error) || ("voxelize HTTP " + code) });
            try {
                const vr = await fetch("http://127.0.0.1:8787" + r.voxUrl, { signal: AbortSignal.timeout(60000) });
                const buf = Buffer.from(await vr.arrayBuffer());
                const added = assetLibraryBridge.add({ type: "voxel", source: "local", dataBase64: buf.toString("base64"), dataExt: "vox", name: name + " (voxel)", tags: ["scheduler", "mesh-lane", engine] });
                if (added && added.error) return resolve({ ok: false, error: added.error });
                resolve({ ok: true, resultId: (added && added.meta && added.meta.id) || null, tool: r.tool });
            } catch (e) { resolve({ ok: false, error: "vox ingest failed: " + (e && e.message) }); }
        });
    });

    // v1349 — Meshy 6 cloud connector. No local GPU: submit the image, poll, download the
    // GLB, ingest it as a MESH asset so /assets/use-as-avatar (and auto-avatar) work on it.
    if (engine === "meshy") {
        const mime = img.startsWith("/9j/") ? "image/jpeg" : "image/png";
        meshyBridge.imageToMesh("data:" + mime + ";base64," + img, { name }, (err, glbBuf) => {
            if (err) return done({ ok: false, error: "Meshy: " + err });
            try {
                const added = assetLibraryBridge.add({ type: "mesh", source: "meshy", dataBase64: glbBuf.toString("base64"), dataExt: "glb", name: name + " (Meshy)", tags: ["meshy", "mesh-lane"] });
                if (added && added.error) return done({ ok: false, error: added.error });
                done({ ok: true, resultId: (added && added.meta && added.meta.id) || null });
            } catch (e) { done({ ok: false, error: "meshy ingest failed: " + (e && e.message) }); }
        });
        return;
    }
    if (engine.startsWith("kaggle")) {
        const template = engine.split("-").slice(1).join("-") || "trellis2";   // "kaggle-trellis2" → "trellis2"
        kaggleBridge.submit({ template, params: { imageBase64: img }, title: name }).then((sub) => {
            const slug = sub && sub.slug;
            if (!slug) return done({ ok: false, error: "kaggle submit returned no slug" });
            // v1149 — hold the PC awake for the whole remote build, release on any exit.
            keepAwakeBridge.acquire("Kaggle 3D build: " + name);
            const finishJob = (r) => { try { keepAwakeBridge.release(); } catch {} done(r); };
            const startedPoll = Date.now(), MAX = 40 * 60 * 1000, EVERY = 25000;
            const poll = async () => {
                job.startedAt = Date.now();                          // heartbeat — keep the queue from reclaiming a long job
                let phase = "unknown";
                try { const st = await kaggleBridge.kernelStatus(slug); phase = (st && st.phase) || "unknown"; } catch {}
                if (phase === "complete") {
                    let dl; try { dl = await kaggleBridge.downloadOutput(slug); } catch (e) { return finishJob({ ok: false, error: "kaggle download failed: " + (e && e.message) }); }
                    const files = (dl && dl.files) || [];
                    const glb = files.find(f => /\.(glb|obj|ply)$/i.test(f));
                    if (!glb || !dl.dest) return finishJob({ ok: false, error: "kaggle finished but no mesh in output (" + files.join(", ").slice(0, 200) + ")" });
                    const vox = await voxelizeAndIngest(path.join(dl.dest, glb));
                    if (vox.ok) return finishJob({ ok: true, resultId: vox.resultId });
                    return finishJob({ ok: false, error: "model retrieved (.glb is in the library) but voxelize failed: " + vox.error });
                }
                if (/error|fail|cancel|kill/.test(String(phase))) return finishJob({ ok: false, error: "kaggle job ended: " + phase });
                if (Date.now() - startedPoll > MAX) return finishJob({ ok: false, error: "kaggle job timed out after 40 min (last status: " + phase + ")" });
                setTimeout(poll, EVERY);
            };
            setTimeout(poll, 8000);
        }).catch((e) => done({ ok: false, error: "kaggle submit failed: " + ((e && e.message) || e) }));
        return;
    }

    // Local ComfyUI image→mesh (rig-dependent; clear error if it isn't set up).
    httpJson("http://127.0.0.1:8787/asset-pipeline/comfy-generate", "POST", { imageBase64: img, name }, async (err, code, raw) => {
        if (err) return done({ ok: false, error: "local ComfyUI unreachable: " + err.message + " — pick a kaggle-* engine instead" });
        let r = null; try { r = JSON.parse(raw || "{}"); } catch {}
        if (!r || !r.ok || !r.meshPath) return done({ ok: false, error: (r && r.error) || "local ComfyUI img→mesh not configured — pick a kaggle-* engine instead" });
        const vox = await voxelizeAndIngest(r.meshPath);
        return done(vox.ok ? { ok: true, resultId: vox.resultId } : { ok: false, error: vox.error });
    });
}

function bridgeGenTick() {
    if (_bridgeGenBusy) return;
    const { job } = genClaim(["image", "mesh"]);
    if (!job) return;
    _bridgeGenBusy = true;
    const finish = (ok, resultId, error) => { try { genComplete(job.id, ok, resultId, error); } catch {} _bridgeGenBusy = false; };
    try {
        if (job.type === "image") {
            bridgeGenImage(job.prompt, r => finish(!!r.ok, r.resultId || null, r.error || null));
        } else if (job.type === "mesh") {
            // v1144 — mesh lane is live: image → 3D (Kaggle Trellis 2 / InstantMesh
            // remote, or local ComfyUI) → cuda_voxelizer → ingest the .vox. Long-
            // running (Kaggle GPU minutes); the handler heartbeats the job so the
            // stale-reclaim never fires and holds the GPU lane until it finishes.
            bridgeGenMesh(job, r => finish(!!r.ok, r.resultId || null, r.error || null));
        } else {
            finish(false, null, "bridge worker can't handle type '" + job.type + "'");
        }
    } catch (e) { finish(false, null, e && e.message); }
}
setInterval(() => { try { bridgeGenTick(); } catch {} }, 4000);
kaggleBridge.start();
const geminiCommentator = createCommentator({
    getFrame: () => latestSpectatorFrame,
    broadcast: broadcastAll,
});
let broadcastPsLog = () => {};
function isPidAlive(pid) {
    if (!pid) return false;
    try {
        // signal 0 doesn't actually send a signal — it just probes
        // for permission/existence. Throws ESRCH if the process is
        // gone, EPERM if alive but inaccessible (rare for our own
        // child). EPERM still means it's alive.
        process.kill(pid, 0);
        return true;
    } catch (e) {
        return e.code === "EPERM";
    }
}

// Round 91 — variants persistence file. Holds LLM-generated runtime
// variant definitions + the failed-OBJ name list, so they survive page
// reloads. Atomic writes via tmp+rename. Read returns {variants, failed}
// with sensible defaults if the file is missing/corrupt.
const VARIANTS_FILE = path.join(ENGINE_ROOT, "variants_persistent.json");
function readVariantsFile() {
    try {
        if (!fs.existsSync(VARIANTS_FILE)) return { variants: [], failed: [] };
        const text = fs.readFileSync(VARIANTS_FILE, "utf-8");
        const j = JSON.parse(text);
        if (!j || typeof j !== "object") return { variants: [], failed: [] };
        return {
            variants: Array.isArray(j.variants) ? j.variants : [],
            failed:   Array.isArray(j.failed)   ? j.failed   : [],
        };
    } catch {
        return { variants: [], failed: [] };
    }
}
function writeVariantsFile(data) {
    try {
        const text = JSON.stringify(data, null, 2);
        const tmp = VARIANTS_FILE + ".tmp";
        fs.writeFileSync(tmp, text, "utf-8");
        fs.renameSync(tmp, VARIANTS_FILE);
    } catch (e) {
        console.warn("[variants] write failed:", e.message);
    }
}

// Map common file extensions to content types so the browser parses them
// correctly (especially .js → text/javascript so ES module imports work).
const MIME = {
    ".html": "text/html; charset=utf-8",
    ".js":   "text/javascript; charset=utf-8",
    ".mjs":  "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".css":  "text/css; charset=utf-8",
    ".png":  "image/png",
    ".jpg":  "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif":  "image/gif",
    ".svg":  "image/svg+xml",
    ".ico":  "image/x-icon",
    ".bin":  "application/octet-stream",
    ".glb":  "model/gltf-binary",
    ".apk":  "application/vnd.android.package-archive",
    ".gltf": "model/gltf+json",
    ".wasm": "application/wasm",
    ".txt":  "text/plain; charset=utf-8",
    ".wav":  "audio/wav",
    ".pdf":  "application/pdf",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

// Serve a static file from ENGINE_ROOT. Returns true if it handled the
// request (file existed and was sent), false to let the caller send 404.
function serveStaticFile(req, res) {
    // Strip query string, decode percent-encoding, normalize to forward slashes
    try { _noteRemote(req); } catch {}
    let urlPath = decodeURIComponent(req.url.split("?")[0]);
    if (urlPath === "/" || urlPath === "") urlPath = "/index.html";
    // v1895 — serve a real /favicon.ico (the LCARS voxel mark) so every page stops 404-ing on it.
    if (urlPath === "/favicon.ico") {
        const ico = path.join(ENGINE_ROOT, "engine", "favicon.ico");
        if (fs.existsSync(ico)) { sendFile(ico, res, req.method, req); return true; }
    }
    // v1682 — remote (Cloudflare tunnel) visitors to the root get the configured remote-landing page (default server.html).
    try { if (_isRemoteReq(req) && urlPath === "/index.html") { let lp = "server.html"; try { lp = (hostingBridge.getLanding && hostingBridge.getLanding()) || "server.html"; } catch {} if (lp && lp !== "index.html") urlPath = "/" + String(lp).replace(/^\/+/, ""); } } catch {}
    // v1438 — GPU compute delegation: forward GPU routes to the configured host.
    { const _dh = _delegateHost(req); if (_dh) { _proxyToHost(req, res, _dh); return true; } }   // 2026-12-27 -- without that "true" the caller had answered "not found" before the other box could

    // v519 — phones get the touch control panel at the root; desktops get the
    // engine. Either device can still reach the other by URL (/phone.html for
    // the panel, /index.html for the engine demos), so this is just the default.
    // v649 — bypass with ?engine=1 (or any value) so a phone can force the
    //   desktop engine without a UA spoof. Persists for the session via a
    //   short-lived cookie so subsequent in-app navigations don't re-redirect.
    const ua = (req.headers["user-agent"] || "").toLowerCase();
    const isMobile = /android|iphone|ipod|mobile|silk|kindle|blackberry|opera mini|iemobile/.test(ua);
    const qs = req.url.split("?")[1] || "";
    const queryHasEngine = /(^|&)engine=/.test(qs);
    const cookieHasEngine = /(^|;\s*)engine=1/.test(req.headers["cookie"] || "");
    const forceEngine = queryHasEngine || cookieHasEngine;
    if (isMobile && urlPath === "/index.html" && !forceEngine) urlPath = "/phone.html";
    if (urlPath === "/server.html") _lastConsoleHit = Date.now();   // v2330 -- a console tab is loading (counts even before its SSE connects)
    // v649 — if the phone arrived with ?engine=1 in the URL, set a session
    // cookie so subsequent in-app navigations (which won't carry the query)
    // stay on the engine instead of bouncing back to phone.html. The cookie
    // is session-scoped (no Max-Age) so it clears when the user closes the
    // browser tab — re-opening goes back to the phone-default.
    if (queryHasEngine && !cookieHasEngine) {
        // Stash a flag on the request so sendFile can attach the Set-Cookie
        // header to the response we're about to send.
        req._setEngineCookie = true;
    }

    // Resolve to absolute disk path. path.join handles "/" → OS separator.
    // v978 — external assets dir wins for /GPU_Assets/* (falls through to the
    // in-tree copy if the file isn't in the external folder).
    if (urlPath.startsWith("/GPU_Assets/") && !urlPath.includes("/list")) {
        const hit = externalAssetPath(urlPath.slice("/GPU_Assets/".length));
        if (hit) { sendFile(hit, res, req.method, req); return true; }
    }
    const abs = path.join(ENGINE_ROOT, urlPath);

    // Security: refuse anything that escapes ENGINE_ROOT (e.g. ../../etc/passwd)
    if (!abs.startsWith(ENGINE_ROOT + path.sep) && abs !== ENGINE_ROOT) {
        res.writeHead(403); res.end("forbidden");
        return true;
    }
    // 2026-12-25 -- ...and what the bridge keeps for itself beside its code: tokens, keys, passwords (keptPrivate.js). /ai-bridge/ha.config.json came back with the Home Assistant token in it, to whoever asked.
    if (keptPrivate.isPrivate(abs)) { res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" }); res.end("the engine keeps this file to itself"); return true; }

    let stat;
    try { stat = fs.statSync(abs); }
    catch {
        // v726 — if a /GPU_Assets/X.{glb,gltf,obj,json} request 404s at the
        // top level, try the "merge" subfolders before giving up. This lets
        // the user drop GLBs in GPU_Assets/Your_Avatars/ or characters/ and
        // have them resolve transparently for any code that fetches
        // /GPU_Assets/<name>.<ext>. Pack folders (city/, medieval/, nature/)
        // are NOT searched — they're isolated by design.
        if (urlPath.startsWith("/GPU_Assets/") && !urlPath.includes("/list")) {
            const MERGE_SUBFOLDERS = ["Your_Avatars", "characters"].concat(_ingestFolders());
            const rest = urlPath.slice("/GPU_Assets/".length);
            // Only fall through for top-level requests (no slash in `rest`)
            if (!rest.includes("/")) {
                for (const sub of MERGE_SUBFOLDERS) {
                    const candidate = path.join(ENGINE_ROOT, "GPU_Assets", sub, rest);
                    try {
                        const s2 = fs.statSync(candidate);
                        if (s2.isFile()) {
                            sendFile(candidate, res, req.method, req);
                            return true;
                        }
                    } catch {}
                }
            }
        }
        return false;
    }

    if (stat.isDirectory()) {
        // Directory served as its index.html if present, else 404
        const idx = path.join(abs, "index.html");
        if (fs.existsSync(idx)) {
            sendFile(idx, res, req.method, req);
            return true;
        }
        return false;
    }

    if (stat.isFile()) {
        sendFile(abs, res, req.method, req);
        return true;
    }
    return false;
}

function sendFile(abs, res, method, req) {
    const ext = path.extname(abs).toLowerCase();
    const ct  = MIME[ext] || "application/octet-stream";
    const size = fs.statSync(abs).size;

    // v2208 -- HTTP RANGE. Until now this server sent whole files, always: a <video> on a television could
    // play an MP4 and could not SEEK, because seeking is a browser asking for bytes 1,000,000 to 1,999,999.
    // `Accept-Ranges: bytes` on every response, because it is true of every response.
    const range = httpRange.parseRange(req.headers && req.headers.range, size);
    if (range.kind === "unsatisfiable") {
        res.writeHead(416, httpRange.unsatisfiableHeaders(size));
        res.end();
        return;
    }
    if (range.kind === "range") {
        const rh = httpRange.rangeHeaders(range, size, ct);
        rh["Cache-Control"] = "no-cache";
        if (req && req._setEngineCookie) rh["Set-Cookie"] = "engine=1; Path=/; SameSite=Lax";
        res.writeHead(206, rh);
        if (method === "HEAD") { res.end(); return; }
        fs.createReadStream(abs, { start: range.start, end: range.end }).pipe(res);
        return;
    }

    const headers = {
        "Content-Type":   ct,
        "Content-Length": size,
        "Cache-Control":  "no-cache",
        // A client that does not know it may ask for a slice will never ask. Advertise it on every 200.
        "Accept-Ranges":  "bytes",
    };
    // v649 — emit a session cookie when the phone-redirect bypass was active.
    // Path=/ so it covers every subsequent in-app navigation; HttpOnly+SameSite
    // for the obvious hygiene; no Max-Age so the browser drops it on tab close
    // and the next visit goes back to the phone default.
    if (req && req._setEngineCookie) {
        headers["Set-Cookie"] = "engine=1; Path=/; SameSite=Lax";
    }
    res.writeHead(200, headers);
    // HEAD requests want headers only, no body. The asset loader uses HEAD
    // as a cheap existence probe before committing to a full GET, so this
    // path must succeed without piping the file bytes.
    if (method === "HEAD") {
        res.end();
        return;
    }
    fs.createReadStream(abs).pipe(res);
}

// ===========================================================================
// Round 278 — asset pipeline tool discovery + version cache (module scope).
//
// Lives outside the request handler so we discover each tool ONCE on first
// access, not per-request. A 250ms `--help` call is fine on startup but
// would be ridiculous per voxelize call. The cache invalidates when the
// config JSON mtime changes (so editing paths + saving "just works"
// without a server restart).
// ===========================================================================

const _assetPipelineState = {
    configMtimeMs: 0,
    config: null,
    toolStatus: null,      // { cuda_voxelizer: {found, path, version}, mesh_to_vox: {...} }
    statusCheckedAt: 0,
};

// ===========================================================================
// Round 339 — INSTALL_CATALOG
//
// Server-side mirror of the front-end install panel catalog. The browser
// asks /install/exec to run an item BY ID, and the bridge looks the
// commands up here. This means:
//   - The browser never gets to inject raw shell strings
//   - The user can review/edit this file once, then run safely from the UI
//   - A page that gets compromised can't run anything not in this list
//
// v347 — externalized to ai-bridge/install_catalog.json so the user can
// edit install commands as a text file without restarting Node. The file
// is re-read on every /install/exec call. mtime-based caching avoids
// disk I/O when nothing changed. If the file is missing or invalid, the
// bridge falls back to an empty catalog and logs the error.
// ===========================================================================

const INSTALL_CATALOG_PATH = path.join(__dirname, "install_catalog.json");
let _installCatalogCache = null;
let _installCatalogMtime = 0;
let _installCatalogLastError = null;

function loadInstallCatalog() {
    try {
        const st = fs.statSync(INSTALL_CATALOG_PATH);
        if (_installCatalogCache && st.mtimeMs === _installCatalogMtime) {
            return _installCatalogCache;   // unchanged, return cached
        }
        const text = fs.readFileSync(INSTALL_CATALOG_PATH, "utf8");
        const parsed = JSON.parse(text);
        // Strip metadata keys (anything starting with _)
        const catalog = {};
        for (const [k, v] of Object.entries(parsed)) {
            if (!k.startsWith("_")) catalog[k] = v;
        }
        _installCatalogCache = catalog;
        _installCatalogMtime = st.mtimeMs;
        _installCatalogLastError = null;
        return catalog;
    } catch (e) {
        _installCatalogLastError = e.message;
        if (_installCatalogCache) {
            console.warn(`[install_catalog] read failed (${e.message}); serving last good cache`);
            return _installCatalogCache;
        }
        console.warn(`[install_catalog] read failed (${e.message}); using empty catalog`);
        return {};
    }
}

// Initial load at startup so we log any catalog errors early
loadInstallCatalog();
if (_installCatalogLastError) {
    console.warn(`[install_catalog] startup load error: ${_installCatalogLastError}`);
} else {
    console.log(`[install_catalog] loaded ${Object.keys(_installCatalogCache).length} entries from ${INSTALL_CATALOG_PATH}`);
}

// ===========================================================================
// v470 — filesystem verification for the install panel.
//
// The panel's node/python/model rows used to be MANUAL "mark installed"
// checkboxes saved only in the browser's localStorage. When that got cleared
// (data wipe / different profile) everything reverted to "missing" even though
// nothing changed on disk. These helpers let the bridge — which can actually
// stat the filesystem — report the true state. We derive each item's check
// target straight from its catalog `cmds` (no per-entry hand-maintenance):
//   node-*   → custom_nodes/<folder> exists   (folder from Test-Path / clone)
//   py-*     → package present in pip list     (names parsed from pip install)
//   model-*  → only if the entry carries an explicit checkPath
//   patch-*  → never auto-checkable (they're edits inside files) → "unknown"
// "unknown" is deliberately distinct from "missing": we only say missing when
// we positively verified absence.
// ===========================================================================
// v560 — size measurement for the install panel. Cached by path+mtime+size
// signature so repeated /install/size calls are cheap. Capped (file count +
// wall-clock deadline) so a huge tree can't hang the bridge.
let _sizeCache = new Map();
function _dirSize(p) {
    const cap = { files: 80000, deadlineMs: Date.now() + 4000 };
    let bytes = 0, files = 0, truncated = false;
    const stack = [p];
    while (stack.length) {
        if (files > cap.files || Date.now() > cap.deadlineMs) { truncated = true; break; }
        const cur = stack.pop();
        let st;
        try { st = fs.lstatSync(cur); } catch { continue; }
        if (st.isSymbolicLink()) continue;
        if (st.isDirectory()) {
            let ents = [];
            try { ents = fs.readdirSync(cur); } catch { continue; }
            for (const e of ents) stack.push(path.join(cur, e));
        } else if (st.isFile()) {
            bytes += st.size; files++;
        }
    }
    return { bytes, files, truncated };
}

function _comfyRoot() {
    const cfg = _assetPipelineConfig();
    if (cfg.comfyRoot) return cfg.comfyRoot;
    try {
        const cat = loadInstallCatalog();
        for (const e of Object.values(cat)) {
            for (const cmd of (e?.cmds || [])) {
                const m = /cd\s+["']?(.+?)[\\/]ComfyUI[\\/]custom_nodes/i.exec(cmd);
                if (m) return m[1];
            }
        }
    } catch {}
    return "C:\\VoxelBAK\\ComfyUI_windows_portable";
}

let _pipListCache = { ts: 0, set: null };
function _pipSet(comfyRoot) {
    if (_pipListCache.set && (Date.now() - _pipListCache.ts) < 60_000) return _pipListCache.set;
    let set = null;
    try {
        const py = path.join(comfyRoot, "python_embeded", "python.exe");
        if (fs.existsSync(py)) {
            const { spawnSync } = require("child_process");
            const r = spawnSync(py, ["-m", "pip", "list", "--format=json"],
                { timeout: 20_000, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
            if (r.status === 0 && r.stdout) {
                const arr = JSON.parse(r.stdout);
                set = new Set(arr.map(p => String(p.name || "").toLowerCase().replace(/[_.]/g, "-")));
            }
        }
    } catch (e) {
        console.warn("[install/check] pip list failed:", e.message);
    }
    _pipListCache = { ts: Date.now(), set };   // set === null → couldn't read → python items report "unknown"
    return set;
}

// v470 — pure derivation + check logic lives in installCheck.cjs so it's
// unit-testable without the HTTP/WS bridge.
const { checkInstallItem: _checkInstallItem, sizeTargetPath: _sizeTargetPath } = require("./installCheck.cjs");
// v471 — Trellis Windows source patches applied in Node (idempotent + safe).
const { applyPatch: _applyTrellisPatch, PATCHES: _TRELLIS_PATCHES } = require("./trellisPatches.cjs");
// v475 — mesh-generator readiness detection (ComfyUI-node aware), extracted
// so the per-task picker's accuracy is unit-testable.
const { meshGeneratorStatus: _meshGeneratorStatus } = require("./meshGenStatus.cjs");
// v476 — candidate-location probing for the two optional non-node tools
// (cuda_voxelizer.exe, UltraShape repo) so the panel auto-detects them in
// obvious spots and reports where it looked when they're absent.
const { binaryCandidates: _binaryCandidates, ultrashapeCandidates: _ultrashapeCandidates,
        firstExisting: _firstExisting, shortList: _shortList } = require("./toolProbe.cjs");



function _assetPipelineConfig() {
    const cfgPath = path.join(ENGINE_ROOT, "asset-pipeline-config.json");
    const defaults = {
        comfyUrl:         "http://127.0.0.1:8188",
        // v470 — filesystem root of the ComfyUI portable install, used by
        // /install/check to verify nodes/packages/weights actually exist on
        // disk. null = auto-derive from a catalog clone command (they all
        // `cd <root>\ComfyUI\custom_nodes`), falling back to the common path.
        comfyRoot:        null,
        cudaVoxelizerExe: null,
        meshToVoxExe:     null,
        voxOutDir:        path.join(ENGINE_ROOT, ".asset-pipeline"),
        // v561 — directory the image→3D tools (Trellis2 / 3D-Pack / TripoSR /
        // Hunyuan3D) write generated meshes to. null = auto: <comfyRoot>/
        // ComfyUI/output. The VBA D3D11 engine pulls the newest mesh from here
        // via GET /asset-pipeline/latest-mesh + /asset-pipeline/mesh.
        meshOutDir:       null,
        defaultDim:       128,
        // Round 280 — UltraShape 1.0 (PKU-YuanGroup) is a mesh-to-mesh
        // refinement model. Takes a coarse .obj/.glb, runs two-stage
        // diffusion, writes a refined mesh. Requires Python + conda +
        // CUDA 12.1 + the cubvh library. Configurable because the
        // exact CLI signature isn't stable across forks; users tune
        // the argsTemplate after running `python main.py --help`.
        //
        // argsTemplate uses {input} {output} {workdir} substitutions.
        // The bridge replaces those before spawning. Default template
        // matches the most common pattern from the upstream README;
        // adjust per your install.
        ultrashapeRepoDir:    null,           // absolute path to cloned UltraShape-1.0 repo
        ultrashapeConda:      "ultrashape",   // conda env name
        ultrashapePython:     null,           // optional override: full path to python.exe (skips conda)
        ultrashapeArgsTemplate: [             // tokenized so we don't shell-escape
            "main.py", "--input", "{input}", "--output", "{output}",
        ],
        ultrashapeTimeoutMs:  10 * 60 * 1000, // 10 min — large meshes / cold model load

        // Round 281 — generic image-to-mesh GENERATOR registry. Each
        // entry shares the same spawn pattern as UltraShape but takes
        // an IMAGE as input rather than a coarse mesh. Four populated
        // by default (InstantMesh, Hunyuan3D, Unique3D, CRM); user can
        // add more by editing asset-pipeline-config.json.
        //
        // Per-tool fields:
        //   repoDir       — absolute path to the cloned repo (must exist
        //                   to count as "found"); if null/missing the
        //                   tool simply isn't available
        //   conda         — conda env name, used when python is null
        //   python        — optional explicit interpreter path (skips
        //                   conda)
        //   argsTemplate  — token array, substituted with {input}
        //                   {output} {output_dir} {workdir}
        //   outputExt     — expected output extension (.obj/.glb/.ply)
        //   outputGlob    — relative glob from repoDir to search for
        //                   produced meshes when the tool writes to
        //                   its own output dir instead of {output}
        //   timeoutMs     — generous default; per-tool override useful
        //                   for slow models on Pascal
        //
        // These defaults are STARTING POINTS — the user runs
        // `python <entrypoint> --help` once and tunes the argsTemplate
        // to match their fork's exact CLI.
        // v475 — these are detected as ComfyUI custom_nodes (the way this
        // rig actually runs image-to-3D), not standalone cloned repos. A
        // generator with `comfyNodeDir` is "ready" when that folder exists
        // under <comfyRoot>/ComfyUI/custom_nodes/ AND ComfyUI is running to
        // invoke it. The old standalone-repo schema (repoDir + python +
        // argsTemplate) still works if you set repoDir — it just isn't the
        // default anymore, because nobody was cloning these as bare repos.
        meshGenerators: {
            trellis2: {
                comfyNodeDir: "ComfyUI-Trellis2-main",   // installPanel: node-trellis2
                outputExt:    ".glb",
            },
            triposr: {
                comfyNodeDir: "ComfyUI-Flowty-TripoSR",   // installPanel: node-triposr
                outputExt:    ".obj",
            },
            hunyuan3d: {
                comfyNodeDir: "ComfyUI-Hunyuan3DWrapper", // installPanel: node-hunyuan3d
                outputExt:    ".glb",
            },
            hitem3d: {
                comfyNodeDir: "comfyui-hitem3d",          // installPanel: node-hitem3d
                outputExt:    ".glb",
            },
            crm: {
                comfyNodeDir: "ComfyUI-Flowty-CRM",       // installPanel: node-flowty-crm-cuda
                outputExt:    ".obj",
            },
            comfy3dpack: {                                 // v481 — MrForExample suite (CRM/TripoSR/Wonder3D/LGM/…)
                comfyNodeDir: "ComfyUI-3D-Pack",          // installPanel: node-comfy3d-pack
                outputExt:    ".glb",
            },
            sparc3d: {                                     // v481 — HONEST PLACEHOLDER: no ComfyUI node ships yet.
                comfyNodeDir: "ComfyUI-Sparc3D",          // installPanel: node-sparc3d — detects IF a community node lands
                outputExt:    ".glb",
            },
            skintoken: {                                   // v1349 — VAST-AI SkinTokens auto-rigger (mesh -> rigged + skinned mesh)
                comfyNodeDir: "ComfyUI-SkinToken",        // installPanel: node-skintoken — github.com/Rizzlord/ComfyUI-SkinToken
                outputExt:    ".glb",
            },
        },
    };
    let mtimeMs = 0;
    try { mtimeMs = fs.existsSync(cfgPath) ? fs.statSync(cfgPath).mtimeMs : 0; } catch {}
    // Reload from disk if mtime advanced (or first read).
    if (mtimeMs !== _assetPipelineState.configMtimeMs || !_assetPipelineState.config) {
        let loaded = { ...defaults };
        try {
            if (mtimeMs > 0) {
                const u = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
                loaded = { ...defaults, ...u };
            }
        } catch (e) {
            console.warn("[asset-pipeline] config parse failed:", e.message);
        }
        _assetPipelineState.configMtimeMs = mtimeMs;
        _assetPipelineState.config = loaded;
        // Config change invalidates tool status cache too — paths may
        // have moved.
        _assetPipelineState.toolStatus = null;
    }
    return _assetPipelineState.config;
}

// Walk PATH + standard Windows install locations looking for a binary.
// Returns the absolute path if found, else null. Done synchronously
// because the result is cached for the session.
function _whichTool(exeName) {
    const candidates = [];
    const pathEnv = process.env.PATH || "";
    const sep = process.platform === "win32" ? ";" : ":";
    for (const dir of pathEnv.split(sep)) {
        if (dir) candidates.push(path.join(dir, exeName));
    }
    // Common Windows install dirs (the user's config sample suggests
    // C:\Tools\, but plenty of people unzip CLIs to their Downloads).
    if (process.platform === "win32") {
        const home = process.env.USERPROFILE || "C:\\Users\\Default";
        candidates.push(
            path.join("C:\\Tools", exeName),
            path.join("C:\\Program Files", exeName),
            path.join(home, "Downloads", exeName),
            path.join(home, "Tools", exeName),
        );
    } else {
        candidates.push(`/usr/local/bin/${exeName}`, `/usr/bin/${exeName}`);
    }
    for (const c of candidates) {
        try { if (fs.existsSync(c)) return c; } catch {}
    }
    return null;
}

// Sync-spawn the tool's --help (or --version) and capture stdout to
// learn the version. Returns { ok, version } or { ok:false, reason }.
// 800ms timeout is generous — well-behaved CLIs print and exit quickly.
function _probeToolVersion(exePath, flag = "--help") {
    if (!exePath || !fs.existsSync(exePath)) return { ok: false, reason: "not found" };
    try {
        const { spawnSync } = require("child_process");
        const r = spawnSync(exePath, [flag], { timeout: 800, encoding: "utf8" });
        if (r.error) return { ok: false, reason: r.error.message };
        const out = (r.stdout || "") + (r.stderr || "");
        // Match patterns like "cuda_voxelizer v0.5.0", "version: 1.2.3"
        const vMatch = out.match(/v(?:ersion)?[\s:]*v?\s*(\d+\.\d+(?:\.\d+)?)/i);
        return { ok: true, version: vMatch?.[1] ?? "unknown" };
    } catch (e) {
        return { ok: false, reason: e.message };
    }
}

// Discover both voxelizers. Result cached on _assetPipelineState until
// the config file mtime changes (which invalidates the cache via the
// _assetPipelineConfig call).
function _assetPipelineToolStatus() {
    // v475 — short TTL so a freshly-installed ComfyUI node is picked up by
    // the next ↻ (the cache used to live until the config file changed,
    // which made the panel look stale after an install). Config-mtime
    // changes still clear it immediately (see _assetPipelineConfig).
    if (_assetPipelineState.toolStatus &&
        (Date.now() - _assetPipelineState.statusCheckedAt) < 10_000) {
        return _assetPipelineState.toolStatus;
    }
    const cfg = _assetPipelineConfig();
    // cuda_voxelizer — prefer configured path, else discover. Windows
    // binary names: cuda_voxelizer.exe; Linux: cuda_voxelizer
    const cudaExeName = process.platform === "win32" ? "cuda_voxelizer.exe" : "cuda_voxelizer";
    const cudaCandidates = _binaryCandidates(cudaExeName, _comfyRoot());
    const cudaPath = (cfg.cudaVoxelizerExe && fs.existsSync(cfg.cudaVoxelizerExe))
        ? cfg.cudaVoxelizerExe
        : (_whichTool(cudaExeName) || _firstExisting(cudaCandidates, fs.existsSync));
    const cudaProbe = cudaPath
        ? _probeToolVersion(cudaPath)
        : { ok: false, reason: `optional · not on PATH or in: ${_shortList(cudaCandidates)} — drop ${cudaExeName} in one of those or set cudaVoxelizerExe (mesh_to_vox already covers voxelizing)` };
    // mesh_to_vox — Rust CLI from MeshToVox repo
    const m2vExeName = process.platform === "win32" ? "mesh_to_vox.exe" : "mesh_to_vox";
    const m2vPath = (cfg.meshToVoxExe && fs.existsSync(cfg.meshToVoxExe))
        ? cfg.meshToVoxExe
        : _whichTool(m2vExeName);
    const m2vProbe = m2vPath ? _probeToolVersion(m2vPath) : { ok: false, reason: "not found" };

    // Round 280 — UltraShape 1.0 detection. We don't probe it like a
    // CLI tool (it's a python script that spins up a CUDA model — way
    // too expensive for a status ping). Instead just verify:
    //   (1) the repo dir exists and contains main.py
    //   (2) either a conda env is named OR an explicit python interpreter is set
    // Actual capability is proven by running a real refinement.
    // v477 — in the ComfyUI ecosystem UltraShape ships as a custom node
    // (Hahihula/ComfyUI-UltraShape or jtydhr88/ComfyUI-UltraShape1), not a
    // standalone main.py repo. Detect the node folder first; fall back to the
    // legacy standalone-repo scan after.
    let ultrashapeStatus;
    const usNodeDir = _firstExisting([
        path.join(_comfyRoot(), "ComfyUI", "custom_nodes", "ComfyUI-UltraShape"),
        path.join(_comfyRoot(), "ComfyUI", "custom_nodes", "ComfyUI-UltraShape1"),
    ], fs.existsSync);
    let usRepo = cfg.ultrashapeRepoDir;
    if (!usRepo || !fs.existsSync(usRepo)) {
        const found = _firstExisting(_ultrashapeCandidates(_comfyRoot(), null), fs.existsSync, "main.py");
        if (found) usRepo = found;
    }
    const usMain = usRepo ? path.join(usRepo, "main.py") : null;
    const usPyExplicit = cfg.ultrashapePython;
    if (usNodeDir) {
        ultrashapeStatus = { found: true, kind: "comfy-node", repoDir: usNodeDir,
            reason: "ComfyUI UltraShape node installed — start ComfyUI to invoke (wants 12GB+ VRAM)" };
    } else if (!usRepo || !fs.existsSync(usRepo)) {
        const looked = _ultrashapeCandidates(_comfyRoot(), cfg.ultrashapeRepoDir);
        ultrashapeStatus = { found: false, reason: `optional · not found — looked for the ComfyUI-UltraShape node + repos in: ${_shortList(looked)} — install node-ultrashape or set ultrashapeRepoDir (optional mesh-refine step)` };
    } else if (usMain && !fs.existsSync(usMain)) {
        ultrashapeStatus = { found: false, reason: `main.py not found in ${usRepo}` };
    } else if (usPyExplicit && !fs.existsSync(usPyExplicit)) {
        ultrashapeStatus = { found: false, reason: `ultrashapePython path doesn't exist: ${usPyExplicit}` };
    } else {
        // Either conda or explicit python — either is valid; we can't
        // verify conda env presence cheaply (would need to spawn conda).
        ultrashapeStatus = {
            found:   true,
            repoDir: usRepo,
            python:  usPyExplicit ?? `conda(${cfg.ultrashapeConda})`,
            argsTemplate: cfg.ultrashapeArgsTemplate,
        };
    }

    // Round 281 — generic mesh generator registry status. Same
    // cheap-check pattern as UltraShape: repo dir exists + entrypoint
    // file exists. Bridge can't validate model weights or CUDA env
    // without spawning the tool, so trust the user on those.
    const meshGeneratorStatus = _meshGeneratorStatus(_comfyRoot(), cfg.meshGenerators ?? {});

    _assetPipelineState.toolStatus = {
        cuda_voxelizer: {
            found:   cudaProbe.ok,
            path:    cudaPath,
            version: cudaProbe.version ?? null,
            reason:  cudaProbe.reason ?? null,
        },
        mesh_to_vox: {
            found:   m2vProbe.ok,
            path:    m2vPath,
            version: m2vProbe.version ?? null,
            reason:  m2vProbe.reason ?? null,
        },
        ultrashape: ultrashapeStatus,
        meshGenerators: meshGeneratorStatus,
        comfyUrl: cfg.comfyUrl,
        voxOutDir: cfg.voxOutDir,
        checkedAt: Date.now(),
    };
    _assetPipelineState.statusCheckedAt = Date.now();
    return _assetPipelineState.toolStatus;
}

// Round 281 — shared Python subprocess wrapper. Used by both the
// UltraShape refine endpoint and the new generic mesh-generator
// endpoint. Reduces the per-tool integration to "describe the
// argsTemplate + outputGlob in config" — no per-tool spawn code.
//
// Substitutions in args:
//   {input}      → absolute path to input (image or mesh)
//   {output}     → suggested absolute output path (the spawner
//                  pre-computes a unique name)
//   {output_dir} → directory portion of {output}
//   {input_dir}  → directory portion of {input}
//   {workdir}    → tool.repoDir (the cwd when spawning)
//
// On success returns { ok, meshPath, durationMs, exitCode, stdout, stderr }.
// On failure returns { ok: false, error, cmd, args, stdout, stderr }.
//
// If outPath doesn't exist after the spawn, scans outputGlob (relative
// to repoDir) for any file matching `outputExt` created after t0.
// Found mesh is RENAMED to outPath so the static-serve regex matches.
async function _spawnMeshTool(tool, opts) {
    const fsp = require("fs");
    const pathMod = require("path");
    const { spawn } = require("child_process");

    const inPath  = opts.inputPath;
    const outDir  = opts.outDir;
    const outName = opts.outName;
    const outPath = pathMod.join(outDir, outName);
    const ext     = tool.outputExt || ".obj";

    // Substitution map
    const subs = {
        "{input}":      inPath,
        "{input_dir}":  pathMod.dirname(inPath),
        "{output}":     outPath,
        "{output_dir}": outDir,
        "{workdir}":    tool.repoDir,
    };
    const args = (tool.argsTemplate || []).map((a) => {
        let v = a;
        for (const [k, val] of Object.entries(subs)) v = v.split(k).join(val);
        return v;
    });

    let cmd, spawnArgs;
    if (tool.python && fsp.existsSync(tool.python)) {
        cmd = tool.python;
        spawnArgs = args;
    } else {
        cmd = process.platform === "win32" ? "conda.bat" : "conda";
        spawnArgs = ["run", "-n", tool.conda, "--no-capture-output", "python", ...args];
    }

    const t0 = Date.now();
    return new Promise((resolve) => {
        const child = spawn(cmd, spawnArgs, {
            cwd: tool.repoDir,
            shell: process.platform === "win32",
        });
        let stderr = "";
        let stdout = "";
        child.stderr?.on("data", (d) => stderr += d.toString());
        child.stdout?.on("data", (d) => stdout += d.toString());
        const timeoutMs = tool.timeoutMs ?? (10 * 60 * 1000);
        const timeoutHandle = setTimeout(() => {
            try { child.kill("SIGKILL"); } catch {}
        }, timeoutMs);
        child.on("error", (err) => {
            clearTimeout(timeoutHandle);
            resolve({ ok: false, error: "spawn failed: " + err.message, cmd, args: spawnArgs });
        });
        child.on("close", (code) => {
            clearTimeout(timeoutHandle);
            let producedPath = fsp.existsSync(outPath) ? outPath : null;
            if (!producedPath) {
                // Scan outputGlob relative to repoDir
                if (tool.outputGlob) {
                    try {
                        const globRoot = pathMod.join(tool.repoDir, pathMod.dirname(tool.outputGlob));
                        const wantExt = pathMod.extname(tool.outputGlob);
                        if (fsp.existsSync(globRoot)) {
                            const found = fsp.readdirSync(globRoot)
                                .filter(n => n.toLowerCase().endsWith(wantExt))
                                .map(n => ({ n, t: fsp.statSync(pathMod.join(globRoot, n)).mtimeMs }))
                                .filter(e => e.t >= t0)
                                .sort((a, b) => b.t - a.t);
                            if (found[0]) producedPath = pathMod.join(globRoot, found[0].n);
                        }
                    } catch {}
                }
                // Final fallback: scan outDir for fresh files
                if (!producedPath) {
                    try {
                        const found = fsp.readdirSync(outDir)
                            .filter(n => n.toLowerCase().endsWith(ext))
                            .map(n => ({ n, t: fsp.statSync(pathMod.join(outDir, n)).mtimeMs }))
                            .filter(e => e.t >= t0 && e.n !== pathMod.basename(inPath))
                            .sort((a, b) => b.t - a.t);
                        if (found[0]) producedPath = pathMod.join(outDir, found[0].n);
                    } catch {}
                }
            }
            if (producedPath) {
                if (producedPath !== outPath) {
                    try { fsp.copyFileSync(producedPath, outPath); } catch {}
                }
                resolve({
                    ok: true, meshPath: outPath, exitCode: code,
                    durationMs: Date.now() - t0,
                    stdout: stdout.slice(-2000), stderr: stderr.slice(-2000),
                });
            } else {
                resolve({
                    ok: false,
                    error: `produced no output (exit ${code})`,
                    cmd, args: spawnArgs,
                    stdout: stdout.slice(-2000), stderr: stderr.slice(-2000),
                });
            }
        });
    });
}

let lastExternalClient = null;   // v600 — last non-local client seen (phone-reachability signal)
let _selfLocation = null;        // v1734 - this node's geo location {lat,lon}, set by the browser (POST /self/location), shared via /net/info (#9)
let _selfPubkey = null;          // v1739 - this box's published PUBLIC key (set by the browser, POST /self/pubkey); served via /net/info so peers can seal to us (#1). Private key never touches the server.
let _selfConfig = {};            // v1740 - this box's published NON-SECRET prefs (browser posts allow-listed values); served via /net/info so a peer can fill its blanks (#2)
// v610 — compute the bridge's own LAN IPs once at boot so VMware/Hyper-V virtual
// NICs (e.g. 192.168.223.1) don't count as "external" devices when they reach
// the bridge from the host itself. Re-snapshot on demand if interfaces change
// (VPN connect/disconnect) — cheap, called once per /net/info request below.
function _ownLanIps() {
    const set = new Set(["::1"]);
    try {
        const ifs = os.networkInterfaces();
        for (const name of Object.keys(ifs)) {
            for (const a of ifs[name] || []) {
                if (a && a.address) set.add(String(a.address).replace(/^::ffff:/, ""));
            }
        }
    } catch (e) {}
    return set;
}
let _ownIps = _ownLanIps();
setInterval(() => { _ownIps = _ownLanIps(); }, 30000);   // refresh in case a VPN/NIC comes up
// ===== v961 — optional auth layer ============================================
// OPT-IN: the bridge enforces auth ONLY once a password has been set (and
// enabled). Until then it behaves exactly as before (open on LAN). This is the
// gate to put in front of the bridge BEFORE exposing it externally — the bridge
// can spawn processes, scrape, and drive the engine, so it must never face the
// internet unauthenticated. Config lives in ~/.voxelbridge/auth.json (mode 600,
// OUTSIDE the project). Sessions are in-memory (a bridge restart logs everyone
// out, which is fine + arguably safer).
const crypto = require("crypto");
const AUTH_CFG = path.join(os.homedir(), ".voxelbridge", "auth.json");
const _sessions = new Map();   // token → expiry(ms)
// v1989 — idle sessions: sliding-window sessions for the server.html "unlock this
// page" button. Unlike the fixed 12h newSession(), these carry an idleMs and renew
// their expiry on each authed request via _touchSession(), so a remote peer who
// unlocks the engine controls stays in only while active and is auto-locked after
// idle. Stored alongside the normal sessions but flagged so /auth/ping can renew them.
const _idleSessions = new Map();   // token → { exp, idleMs, name }
const IDLE_MIN_MS = 60 * 1000, IDLE_MAX_MS = 60 * 60 * 1000, IDLE_DEF_MS = 10 * 60 * 1000;
function newIdleSession(idleMs, name) {
    const t = crypto.randomBytes(32).toString("hex");
    const ms = Math.max(IDLE_MIN_MS, Math.min(IDLE_MAX_MS, idleMs || IDLE_DEF_MS));
    _idleSessions.set(t, { exp: Date.now() + ms, idleMs: ms, name: name || "" });
    return { token: t, idleMs: ms };
}
function _idleValid(t) { if (!t) return false; const s = _idleSessions.get(t); if (!s) return false; if (Date.now() > s.exp) { _idleSessions.delete(t); return false; } return true; }
function _touchIdle(t) { const s = _idleSessions.get(t); if (s) { if (Date.now() > s.exp) { _idleSessions.delete(t); return false; } s.exp = Date.now() + s.idleMs; return true; } return false; }
setInterval(() => { const now = Date.now(); for (const [t, s] of _idleSessions) if (now > s.exp) _idleSessions.delete(t); }, 30000).unref?.();
function loadAuth() { try { if (fs.existsSync(AUTH_CFG)) return JSON.parse(fs.readFileSync(AUTH_CFG, "utf8")); } catch {} return null; }
function saveAuth(o) { try { fs.mkdirSync(path.dirname(AUTH_CFG), { recursive: true }); fs.writeFileSync(AUTH_CFG, JSON.stringify(o), { mode: 0o600 }); return true; } catch (e) { console.warn("[auth] save failed:", e.message); return false; } }
function authEnabled() { const a = loadAuth(); return !!(a && a.enabled && a.hash && a.salt); }
function _hashPw(pw, salt) { return crypto.scryptSync(String(pw), salt, 32).toString("hex"); }
function setPassword(pw) {
    if (!pw || String(pw).length < 6) return { ok: false, error: "password must be at least 6 characters" };
    const prev = loadAuth() || {};
    const salt = crypto.randomBytes(16).toString("hex");
    const ttl = prev.sessionTtlMs || 12 * 3600 * 1000;
    saveAuth({ enabled: true, salt, hash: _hashPw(pw, salt), sessionTtlMs: ttl, lanExempt: !!prev.lanExempt });
    return { ok: true };
}
// v1132 — the host machine (localhost) is NEVER gated, and optionally the local
// network is exempt too, so you can't lock yourself out of your own system / LAN.
function authLanExempt() { return !!(loadAuth() || {}).lanExempt; }
function setLanExempt(on) { const a = loadAuth() || {}; a.lanExempt = !!on; saveAuth(a); return { ok: true, lanExempt: a.lanExempt }; }
function _isLan(req) {
    if (tunnelVisitor.viaTunnel(req)) return false;   // 2026-12-24 -- a tunnel pointed at this machine's own LAN address is still a tunnel
    const ip = String(req.socket.remoteAddress || "").replace(/^::ffff:/, "");
    return /^10\./.test(ip) || /^192\.168\./.test(ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(ip) || /^169\.254\./.test(ip) || /^(fe80:|fc|fd)/i.test(ip);
}
function disableAuth() { const a = loadAuth() || {}; a.enabled = false; saveAuth(a); _sessions.clear(); return { ok: true }; }
function verifyPw(pw) {
    const a = loadAuth(); if (!a || !a.hash || !a.salt) return false;
    try { return crypto.timingSafeEqual(Buffer.from(_hashPw(pw, a.salt), "hex"), Buffer.from(a.hash, "hex")); } catch { return false; }
}
function newSession() { const t = crypto.randomBytes(32).toString("hex"); const ttl = (loadAuth() || {}).sessionTtlMs || 12 * 3600 * 1000; _sessions.set(t, Date.now() + ttl); return { token: t, ttl }; }
function sessionValid(t) { if (!t) return false; const exp = _sessions.get(t); if (!exp) return false; if (Date.now() > exp) { _sessions.delete(t); return false; } return true; }
function _cookie(req, name) { const m = (req.headers.cookie || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)")); return m ? decodeURIComponent(m[1]) : null; }
function reqAuthed(req) { if (!authEnabled()) return true; const t = _cookie(req, "ve_session") || (req.headers.authorization || "").replace(/^Bearer\s+/i, ""); if (sessionValid(t)) return true;
    // v1989 — idle (sliding-window) session from the server.html unlock button. Each authed
    // request slides the window forward, so it stays valid while the peer is active and
    // auto-expires after idleMs of no requests.
    const it = _cookie(req, "ve_idle"); if (it && _touchIdle(it)) return true;
    return false; }
// v1543 — "local" = loopback OR one of THIS machine's own interface IPs. Since Open-render now
// targets the LAN (192.x) address, a browser ON the host reaches the bridge via that LAN IP, whose
// remoteAddress is the LAN IP (not 127.*). Without this, same-machine requests read as remote and
// local-only features (the FS picker, the "faster engine" banner) misfire with "auth required".
const _ownIPs = (() => { const s = new Set(["127.0.0.1", "::1"]); try { const ifs = os.networkInterfaces(); for (const name of Object.keys(ifs)) for (const ni of (ifs[name] || [])) if (ni && ni.address) s.add(String(ni.address).replace(/^::ffff:/, "")); } catch {} return s; })();
// 2026-12-24 -- and never a tunnel's visitor, whose socket is cloudflared's or tailscale's own, on this machine
function _isLocalReq(req) { if (tunnelVisitor.viaTunnel(req)) return false; const a = String(req.socket.remoteAddress || "").replace(/^::ffff:/, ""); return /^(::1|127\.)/.test(a) || _ownIPs.has(a); }
// v1580 — "trusted" = the machine itself, OR a logged-in session, OR (when "allow my local network
// without a password" is on) any private-LAN client. The Security checkbox sets auth.lanExempt and
// the global page gate already honors it; this helper extends the SAME exemption to the per-feature
// inner gates (FS picker, asset migrate, etc.) so a LAN PC isn't re-blocked with "auth required" /
// "local only" after the outer gate let it through.
function _isTrustedReq(req) { return _isLocalReq(req) || reqAuthed(req) || (authLanExempt() && _isLan(req)); }
// 2026-12-25 -- the owner, or somebody of their own network, on a page of this bridge: never through a tunnel, password or not, and never a page of another website. Asked for what is shown to everybody under the owner's name.
/** Another SweK's bridge, at the door for the TVs (tvPeers.js): from this network or this computer, not through a tunnel, and not a web page, which would say where it comes from. */
const _tvPeerDoor = new Set(["/tv/peer/hello", "/tv/peer/ask", "/tv/peer/devices"]), _flyPeerDoor = new Set(["/fly/peer/hello", "/fly/peer/ask", "/fly/peer/stands", "/fly/peer/recall"]); function _tvPeerNear(req) { return !tunnelVisitor.viaTunnel(req) && (_isLocalReq(req) || _isLan(req)) && !req.headers.origin && !req.headers["sec-fetch-site"]; }
function _isOwner(req) { return !tunnelVisitor.viaTunnel(req) && (_isLocalReq(req) || _isLan(req)) && _isTrustedReq(req) && atHome(req); }
// 2026-12-27 -- another website, open in the same browser, is stopped before any route or socket sees it (ai-bridge/fromHere.js). Said once in the log for each site and door, so that whoever misses something finds out why.
const _me = goesBy({ port: PORT, local: _isLocalReq, tunnel: tunnelVisitor.viaTunnel, letIn: () => readVbConfig().letIn }), _halted = new Set(), _otherBox = createOtherBox({ port: PORT, may: _isOwner, local: _isLocalReq, hold: { "/town/step": townRoutes.heard, "/town/board": heardBoard, "/town/things": heardThings, "/town/row": heardRow, "/town/mind": heardMind } });
function _halt(req) {
    const no = halt(req, _me); if (!no) return null; const at = String(req.url || "").split("?")[0], k = [no.why, no.from, ...at.split("/").slice(0, 3)].join(" ");
    if (!_halted.has(k) && _halted.size < 500) { _halted.add(k); console.warn("[bridge] refused " + req.method + " " + at.slice(0, 120) + ": " + no.error); } return no;
}
// --- SweK internal chat (LAN-local, box-to-box direct; no cloud relay needed) ---
let _chatLog = [];          // ring of { id, from, fromName, text, ts, scope, to? }  scope: "in" (received) | "out" (sent)
let _chatSeq = 0;

// v1777 — chat file blob store. Files are base64-POSTed here, stored in-memory with a TTL, served to LAN peers
// via GET /swek/chat/blob/<id>. When rendezvous is live, the relay route uploads to cloudLink.uploadBlob() instead
// so cross-NAT recipients can fetch from the cloud URL. Caps: 8 MB/file, 50 MB total, 30 min TTL.
const _BLOB_FILE_MAX  = 8  * 1024 * 1024;   // 8 MB per file (base64 decoded)
const _BLOB_STORE_MAX = 50 * 1024 * 1024;   // 50 MB total in-memory
const _BLOB_TTL       = 30 * 60 * 1000;     // 30 minutes
const _blobStore = new Map();               // id -> { name, type, size, buf, exp }
function _blobGc() {
    const now = Date.now(); let freed = 0;
    for (const [k, v] of _blobStore) { if (v.exp < now) { freed += v.size; _blobStore.delete(k); } }
    return freed;
}
function _blobTotalSize() { let n = 0; for (const v of _blobStore.values()) n += v.size; return n; }
function _blobPut(name, type, buf) {
    _blobGc();
    if (buf.length > _BLOB_FILE_MAX) return { ok: false, error: "file too large (8 MB max)" };
    if (_blobTotalSize() + buf.length > _BLOB_STORE_MAX) return { ok: false, error: "blob store full — wait for old files to expire" };
    const id = require("crypto").randomBytes(16).toString("hex");
    _blobStore.set(id, { name: String(name || "file").slice(0, 200), type: String(type || "application/octet-stream").slice(0, 80), size: buf.length, buf, exp: Date.now() + _BLOB_TTL });
    return { ok: true, id };
}
setInterval(() => { _blobGc(); }, 5 * 60 * 1000).unref?.();
let _evbotProc = null, _evbotMeta = null;   // v1705 — a spawned headless EV bot-pirate process (ev/evBot.mjs)
function _evbotStop() { if (_evbotProc) { try { _evbotProc.kill("SIGTERM"); } catch {} _evbotProc = null; } _evbotMeta = null; }
function _chatPush(m) { m.id = ++_chatSeq; _chatLog.push(m); if (_chatLog.length > 80) _chatLog.splice(0, _chatLog.length - 80); return m; }
// v1918 — camera sharing for remote (through-tunnel) viewers. By default NO camera is remote-viewable;
// the host explicitly shares one. Internal/laptop capture devices (go2rtc source "ffmpeg:device?...") are
// treated as extra-sensitive: sharing one requires a deliberate host approval, and we surface a warning.
let _camShares = null;   // Set of shared stream names (persisted)
const _CAM_SHARE_FILE = require("path").join(require("os").homedir(), ".voxelbridge", "cam-shares.json");
function _loadCamShares() { if (_camShares) return _camShares; try { const j = JSON.parse(require("fs").readFileSync(_CAM_SHARE_FILE, "utf8")); _camShares = new Set(Array.isArray(j.shared) ? j.shared : []); } catch { _camShares = new Set(); } return _camShares; }
function _saveCamShares() { try { require("fs").mkdirSync(require("path").dirname(_CAM_SHARE_FILE), { recursive: true }); require("fs").writeFileSync(_CAM_SHARE_FILE, JSON.stringify({ shared: Array.from(_loadCamShares()) }, null, 2), { mode: 0o600 }); } catch {} }
function _camShareAllowed(name) { return _loadCamShares().has(String(name)); }
// classify a stream from the go2rtc config: is its source a local capture device (internal/laptop/USB cam)?
function _camSourceOf(name) {
    try { const c = go2rtcBridge.readConfig(); if (!c || !c.yaml) return ""; const re = new RegExp("^\\s*" + String(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*:\\s*(.+)$", "m"); const m = c.yaml.match(re); return m ? m[1].trim() : ""; } catch { return ""; }
}
function _camIsInternal(name) { const s = _camSourceOf(name); return /ffmpeg:device\?|avfoundation|dshow|v4l2|\/dev\/video/i.test(s); }
// v1915 — VISITOR CHAT. A through-tunnel browser viewer (not a SweK box) can exchange short messages with
// the host. Kept SEPARATE from the peer chat log: visitors only ever see their OWN thread (host replies to
// them), never the internal _chatLog (which may hold peer/private content). Per-IP thread, rate-limited,
// in-memory, TTL'd. Enable/disable via a flag so the host can shut it off.
let _visitorChatOn = true;                    // host can toggle; default on
const _visitorThreads = new Map();            // ip -> { name, msgs:[{id,from,text,ts}], seq, lastFrom, hits:[] }
let _visitorSeq = 0;
const _VISITOR_MSG_MAX = 300, _VISITOR_THREAD_MAX = 60, _VISITOR_TTL = 60 * 60 * 1000;
function _visitorGc() { const now = Date.now(); for (const [k, v] of _visitorThreads) { const last = v.msgs.length ? v.msgs[v.msgs.length - 1].ts : 0; if (now - last > _VISITOR_TTL) _visitorThreads.delete(k); } }
function _visitorThread(ip) { let t = _visitorThreads.get(ip); if (!t) { t = { name: "", msgs: [], seq: 0, hits: [] }; _visitorThreads.set(ip, t); } return t; }
// rate limit: max ~1 msg / 2s and 20 / minute per visitor
function _visitorRateOk(t) { const now = Date.now(); t.hits = (t.hits || []).filter(x => now - x < 60000); if (t.hits.length >= 20) return false; if (t.hits.length && now - t.hits[t.hits.length - 1] < 1500) return false; t.hits.push(now); return true; }
function _visitorAdd(ip, from, text, name) {
    _visitorGc();
    const t = _visitorThread(ip);
    if (name && !t.name) t.name = String(name).slice(0, 40);
    const m = { id: ++_visitorSeq, tid: ++t.seq, from, text: String(text).slice(0, _VISITOR_MSG_MAX), ts: Date.now() };
    t.msgs.push(m); if (t.msgs.length > _VISITOR_THREAD_MAX) t.msgs.splice(0, t.msgs.length - _VISITOR_THREAD_MAX);
    t.lastFrom = from;
    return m;
}
function _visitorThreadsList() { _visitorGc(); const out = []; for (const [ip, t] of _visitorThreads) { const last = t.msgs[t.msgs.length - 1]; out.push({ ip, name: t.name || "", count: t.msgs.length, last: last ? { from: last.from, text: last.text, ts: last.ts } : null, unreadFromVisitor: t.msgs.some(m => m.from === "visitor" && !m.seen) }); } return out; }
// v1742 - validate + bound an end-to-end envelope the relay forwards. The server NEVER decrypts; it only stores/relays
// ciphertext. Rebuilt from known fields so a peer can't shove arbitrary or oversized data through the chat relay.
// v1777 — validate/sanitize the files array on incoming chat messages. Each entry must have name+type+size+url.
function _sanitizeChatFiles(files) {
    if (!Array.isArray(files)) return [];
    return files.slice(0, 5).map(f => {
        if (!f || typeof f !== "object") return null;
        const url = String(f.url || "").trim();
        if (!url || !/^https?:\/\//.test(url)) return null;    // must be an http(s) URL
        return { name: String(f.name || "file").slice(0, 200), type: String(f.type || "application/octet-stream").slice(0, 80), size: Math.max(0, parseInt(f.size) || 0), url, cloud: !!f.cloud };
    }).filter(Boolean);
}

function _sanitizeEnc(e) {
    if (!e || typeof e !== "object" || e.v !== 1) return null;
    const epk = e.epk;
    if (!epk || typeof epk !== "object" || typeof e.iv !== "string" || typeof e.ct !== "string") return null;
    if (typeof epk.x !== "string" || typeof epk.y !== "string") return null;
    try { if (JSON.stringify(e).length > 8000) return null; } catch { return null; }
    return { v: 1, alg: String(e.alg || "").slice(0, 40),
             epk: { kty: String(epk.kty || "EC").slice(0, 8), crv: String(epk.crv || "P-256").slice(0, 16), x: epk.x.slice(0, 132), y: epk.y.slice(0, 132) },
             iv: e.iv.slice(0, 64), ct: e.ct.slice(0, 6000) };
}
function _chatPeers() {
    const seen = new Map(); const add = (u) => { try { const b = _peerBase(u); if (b) seen.set(b, b); } catch {} };
    try { for (const pr of assetSync.loadPeers()) add(pr); } catch {}
    try { for (const d of assetDiscovery.discovered()) add(d && d.url); } catch {}
    let self = ""; try { self = _peerBase(assetSync.selfUrl(PORT) || ""); } catch {}
    return [...seen.values()].filter(b => b && b !== self);
}
// v1744 - capability proxy. _hasText2Voxel: does THIS box hold a Gemini key (so it can serve text->voxel for a peer)?
function _hasText2Voxel() { try { return !!(geminiCommentator.getKey() || (process.env.GEMINI_API_KEY || "").trim()); } catch { return false; } }
function _hasHa() { try { return !!haBridge.configured(); } catch { return false; } }
function _selfProxyCaps() { return { text2voxel: _hasText2Voxel(), ha: _hasHa() }; }   // booleans only - NEVER any key material
// v1752 - the text2voxel request PIPELINE. The provider (this box, if it holds the capability) owns ONE queue; peers
// submit transparently, a serialized worker runs them one at a time, both ends + the network read it via GET /cap/queue.
const capQueue = require("./capQueue.js");
const _capQ = capQueue.makeQueue({ max: 100, keepDone: 30 });
const _capPolicy = { requesterOnlyCancel: false };   // v1755 - when on, a remote requester can only cancel ITS OWN jobs
function _selfDisplayName() { try { const st = mdnsAd && mdnsAd.status && mdnsAd.status(); return (st && st.configuredName) || os.hostname(); } catch { try { return os.hostname(); } catch { return "this box"; } } }
function _selfId() { try { return os.hostname(); } catch { return "this-box"; } }
let _capWorkerBusy = false;
async function _capWorkerTick() {
    if (_capWorkerBusy) return;
    const job = _capQ.nextQueued(); if (!job) return;
    if (!capabilityProxy.canServe(job.cap, _selfProxyCaps())) { _capQ.markError(job.id, "this box can no longer serve " + job.cap); return; }
    _capWorkerBusy = true; _capQ.markRunning(job.id);
    try {
        if (job.cap === "text2voxel") {
            const key = geminiCommentator.getKey() || (process.env.GEMINI_API_KEY || "").trim();
            const out = await generateAsset(key, job.prompt, {});
            const cur = _capQ.get(job.id);                 // honor a cancel that landed mid-run
            if (cur && cur.status === "running") { if (out && out.ok !== false) _capQ.markDone(job.id, out); else _capQ.markError(job.id, (out && out.error) || "generation failed"); }
        } else { _capQ.markError(job.id, "unhandled capability " + job.cap); }
    } catch (e) { const cur = _capQ.get(job.id); if (cur && cur.status === "running") _capQ.markError(job.id, String((e && e.message) || e)); }
    finally { _capWorkerBusy = false; }
}
setInterval(() => { _capWorkerTick().catch(() => {}); }, 1000);
// Queued sibling of _proxyCapability: submit to a peer's pipeline + poll its result (used for transparent fallback).
async function _proxyCapabilityQueued(cap, args, opts) {
    if (capabilityProxy.PROXYABLE.indexOf(cap) === -1) return { ok: false, error: "not a proxyable capability" };
    const bases = _chatPeers(); const withCaps = [];
    await Promise.all(bases.map(async (b) => { try { const c = await _peerJSON(b, "/node/caps", "GET", null, 3000); if (c) withCaps.push({ url: b, caps: c, online: !!(c && c.ok) }); } catch {} }));
    const peer = capabilityProxy.pickCapabilityPeer(cap, withCaps);
    if (!peer) return { ok: false, error: "no peer offers " + cap, proxied: false };
    let sub; try { sub = await _peerJSON(peer.url, "/cap/queue/submit", "POST", { cap, prompt: String((args && args.prompt) || ""), requesterId: _selfId(), requesterName: _selfDisplayName() }, 8000); } catch (e) { return { ok: false, error: "submit failed: " + (e && e.message), via: peer.url }; }
    if (!sub || !sub.ok || !sub.id) return { ok: false, error: (sub && sub.error) || "submit rejected", via: peer.url };
    const deadline = Date.now() + ((opts && opts.timeoutMs) || 150000);
    while (Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 1500));
        let st = null; try { st = await _peerJSON(peer.url, "/cap/queue/result?id=" + encodeURIComponent(sub.id), "GET", null, 6000); } catch {}
        if (st && st.status === "done") { const out = (st.result && typeof st.result === "object") ? st.result : { ok: true }; out.proxied = true; out.via = peer.url; out.jobId = sub.id; return out; }
        if (st && st.status === "error") return { ok: false, error: st.error || "remote pipeline error", via: peer.url, jobId: sub.id };
        if (st && st.status === "canceled") return { ok: false, error: "canceled in the pipeline", via: peer.url, jobId: sub.id };
    }
    return { ok: false, error: "timed out waiting for the pipeline", via: peer.url, jobId: sub.id };
}
// Borrow `cap` from a peer that advertises it: gather peers' /node/caps, pick one, POST its /cap/run. The credential
// stays on the peer; we only ever receive the result.
async function _proxyCapability(cap, args) {
    if (capabilityProxy.PROXYABLE.indexOf(cap) === -1) return { ok: false, error: "not a proxyable capability" };
    const bases = _chatPeers();
    const withCaps = [];
    await Promise.all(bases.map(async (b) => { try { const c = await _peerJSON(b, "/node/caps", "GET", null, 3000); if (c) withCaps.push({ url: b, caps: c, online: !!(c && c.ok) }); } catch {} }));
    const peer = capabilityProxy.pickCapabilityPeer(cap, withCaps);
    if (!peer) return { ok: false, error: "no peer offers " + cap, proxied: false };
    try { const r = await _peerJSON(peer.url, "/cap/run", "POST", { capability: cap, args }, 30000); if (r) { r.proxied = true; r.via = peer.url; } return r || { ok: false, error: "peer returned nothing" }; }
    catch (e) { return { ok: false, error: String((e && e.message) || e), proxied: false }; }
}
// v1745 - encrypted key MOVE helpers. Seal server-side (Node webcrypto) so the secret never leaves this box in plaintext.
let _swekCryptoMod = null;
async function _swekCrypto() { if (!_swekCryptoMod) { const u = require("url").pathToFileURL(require("path").join(__dirname, "..", "ui", "swekCrypto.js")).href; _swekCryptoMod = await import(u); } return _swekCryptoMod; }
// v1989 — GitHub token for release installs: lifts the 60/hr anonymous API limit and
// enables private-repo assets. Reuses the engine's secret store + env fallbacks.
function _githubToken() {
    try { const s = _readSecret("github"); if (s) return s; } catch {}
    return String(process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "").trim() || null;
}
function _readSecret(keyName) {
    const ev = keyTransfer.envVarFor(keyName); if (!ev) return "";
    if (keyName === "gemini") { try { const k = geminiCommentator.getKey(); if (k) return String(k); } catch {} }
    if (keyName === "ha") { try { const k = haBridge.rawToken && haBridge.rawToken(); if (k) return String(k); } catch {} }
    return String(process.env[ev] || "").trim();
}
const _keyRequests = new Map();   // id -> { id, keyName, requesterId, requesterName, requesterUrl, ts, status, envelope? }
let _keyReqSeq = 0;
function _newKeyReq(o) {
    const id = "kr-" + (++_keyReqSeq) + "-" + Date.now().toString(36);
    const r = Object.assign({ id, ts: Date.now(), status: "pending" }, o);
    _keyRequests.set(id, r);
    if (_keyRequests.size > 50) { const k = _keyRequests.keys().next().value; if (k) _keyRequests.delete(k); }
    return r;
}
// v1749 - incremental self-update. Install root = the dir containing WebGLEngine. Current version is read from main.js.
function _installRoot() { return require("path").join(__dirname, "..", ".."); }
function _currentVersion() { try { return require("../tools/ship/versionMarker.js").engineVersion(require("path").join(__dirname, "..")) || "v0"; } catch { return "v0"; } }   // 2026-12-29: by the shared reader; its own pattern read an old, commented-out version (v4487)
let _lastUpdate = null;
// v1768 - announce an update phase (preparing/updating/updated) to peers. Each receiver logs it, which streams to that
// peer's server.html debug ticker via /sys/logs/stream; the sender logs its own line directly.
function _updateMarkerPath() { try { return require("path").join(require("os").homedir(), ".voxelbridge", "just-updated.json"); } catch (e) { return null; } }
function _announceUpdateStatus(phase, ver) {
    try {
        const host = announceBridge.hostName();
        const map = {
            preparing: host + " preparing to update to SweK Engine " + ver,
            updating:  host + " updating to SweK Engine " + ver + ", be right back.",
            updated:   host + " updated to SweK Engine " + ver + ".",
        };
        const text = map[phase]; if (!text) return;
        console.log("[peer] " + text);
        announceBridge.broadcast({ fromName: host, avatar: currentAvatarUrl || "", kind: "update", text: text, gestures: ["wave", "speak"] }, _announcePeers(), assetSync.selfUrl(PORT)).then((r) => { try { if (r && r.announcement) cloudLink.publishAnnounce(r.announcement); } catch {} }).catch(() => {});
    } catch (e) {}
}
// v3075 -- ONE PLACE THAT KNOWS WHETHER A TEST RUN IS LIVE. Each runner already tracks its own child process
// to refuse concurrent starts; this asks them rather than keeping a second flag that could disagree with the
// thing it describes.
function _testRunActive() {
    // *** v4533 -- THE QUESTION MOVED TO ai-bridge/runBusy.js, AND THE REASON IS A SECOND UPDATER. ***
    // This predicate was correct and complete for the path it guards (_applyIncremental, the peer/Drive
    // incremental package). It was never asked by sysadminBridge.js's updateCheck -- the Downloads-zip
    // installer, the one that extracts a build, spawns the launcher and exits -- which is the updater a
    // person actually sees interrupting a release. Widening the list here at v4451 reached one caller and
    // would have had to be REMEMBERED for the other, which is the duplicate-flag fault updatePause-selfcheck
    // already refuses one level down. One question, two callers; the name and the { active, what } shape stay
    // so every reader of this function is untouched.
    try { return require("./runBusy.js").active(); } catch { return { active: false, what: null }; }
}

async function _applyIncremental(pkgObj, opts) {
    const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");
    // v1933 — pause updates while a RustDesk remote-control session is live, so an auto-update restart
    // can't yank the desktop out from under someone who's remoted in. Opt-in (update.pauseOnRustdesk),
    // and only for auto-triggered updates — a manual "Update SweK Now" (opts.force) always proceeds,
    // since the person is right there and chose it. When deferred, the pending .swekupdate.json / Drive
    // poll stays queued and the next cycle re-checks, so it applies automatically once the session ends.
    // v3075 -- AND PAUSE WHILE A TEST SUITE IS RUNNING, for the same reason and a sharper one.
    //
    // Keith ran the full rig suite and the auto-updater restarted the server partway through. Every gate after
    // that point reported "TypeError: Failed to fetch" -- and those are FALSE FAILURES, which are worse than
    // real ones: you cannot tell them apart from the report, so the whole run has to be repeated and no
    // individual result can be trusted in the meantime.
    //
    // Render QA already had this by accident of shape -- it refuses to start a second run while one is live --
    // but nothing stopped the UPDATER walking over either of them. The rule belongs where the update is applied,
    // not in each runner, so one guard covers render QA, the gate suite, and whatever runs next.
    //
    // Same shape as the RustDesk pause directly below: opt-out via config, and a MANUAL update (opts.force)
    // always proceeds, because the person is right there and chose it.
    try {
        if (!(opts && opts.force)) {
            const busy = _testRunActive();
            if (busy.active) {
                _lastUpdate = { ok: false, deferred: true, reason: busy.what + " is running -- update paused so it cannot be restarted mid-suite", at: Date.now() };
                console.log("[update] deferred: " + busy.what + " running (restarting now would turn every remaining check into a false failure)");
                return _lastUpdate;
            }
        }
    } catch (e) {}
    try {
        const pauseOn = !!(sysadminBridge.getConfig && sysadminBridge.getConfig().update && sysadminBridge.getConfig().update.pauseOnRustdesk);
        if (pauseOn && !(opts && opts.force)) {
            const s = rustdeskBridge.sessionActive();
            if (s && s.active) {
                _lastUpdate = { ok: false, deferred: true, reason: "RustDesk session active — update paused until it ends", at: Date.now() };
                console.log("[update] deferred: RustDesk session active (" + (s.detail || "") + ")");
                return _lastUpdate;
            }
        }
    } catch (e) {}
    const root = _installRoot(), cur = _currentVersion();
    const plan = incrementalUpdate.planUpdate(pkgObj, cur);
    if (!plan.ok) { _lastUpdate = { ok: false, reason: plan.reason, at: Date.now() }; console.log("[update] rejected: " + plan.reason); return _lastUpdate; }
    _announceUpdateStatus("preparing", plan.toVersion);   // v1768 - tell peers we are about to update
    let applied;
    try { applied = incrementalUpdate.applyPlan(plan, root); } catch (e) { _lastUpdate = { ok: false, reason: "apply failed: " + (e && e.message), at: Date.now() }; return _lastUpdate; }
    // back up main.js (not necessarily in the plan) then stamp the new version into it
    const mainAbs = path.join(__dirname, "..", "main.js");
    try {
        const bk = path.join(applied.backupDir, "WebGLEngine", "main.js");
        if (!fs.existsSync(bk)) { fs.mkdirSync(path.dirname(bk), { recursive: true }); fs.copyFileSync(mainAbs, bk); }
        let mt = fs.readFileSync(mainAbs, "utf8");
        mt = mt.replace(require("../tools/ship/versionMarker.js").markerRe("ENGINE_VERSION"), (line, was) => line.slice(0, line.lastIndexOf(was)) + plan.toVersion + '"');   // the live line, not an old one in a comment
        fs.writeFileSync(mainAbs, mt);
    } catch (e) {}
    // VALIDATE the result as a module graph; if it is broken, ROLL BACK and do NOT restart (so a bad package can't brick us)
    let valid = false, vout = "";
    try { const r = spawnSync(process.execPath, ["tools/check.mjs"], { cwd: path.join(__dirname, ".."), encoding: "utf8", timeout: 60000 }); vout = (r.stdout || "") + (r.stderr || ""); valid = r.status === 0 && /syntax OK/.test(vout); } catch (e) { vout = String(e && e.message); }
    if (!valid) {
        try { incrementalUpdate.rollback(root, applied.backupDir, applied.created); } catch (e) {}
        _lastUpdate = { ok: false, reason: "validation failed - rolled back", detail: vout.slice(-300), at: Date.now() };
        console.log("[update] " + plan.toVersion + " FAILED validation - rolled back to " + cur);
        return _lastUpdate;
    }
    _lastUpdate = { ok: true, fromVersion: cur, toVersion: plan.toVersion, written: applied.written.length, deleted: applied.deleted.length, note: plan.note, backupDir: applied.backupDir, at: Date.now() };
    console.log("[update] applied " + cur + " -> " + plan.toVersion + " (" + applied.written.length + " written, " + applied.deleted.length + " removed)");
    if (opts && opts.restart) {
        _lastUpdate.restarting = true;
        try { const mp = _updateMarkerPath(); if (mp) { fs.mkdirSync(path.dirname(mp), { recursive: true }); fs.writeFileSync(mp, JSON.stringify({ toVersion: plan.toVersion, at: Date.now() })); } } catch (e) {}
        _announceUpdateStatus("updating", plan.toVersion);   // v1768 - "be right back" before the restart
        _scheduleRestart();
    }
    return _lastUpdate;
}
function _scheduleRestart() {
    console.log("[update] restarting in ~1s to load the update...");
    setTimeout(() => {
        // v2086 -- kill the stale GPU Brain before respawning. The self-update
        // respawns node directly (not the launcher), so without this the OLD
        // brain (old code) survived the update and kept polling the NEW bridge
        // = version skew + a leftover window. Kill it now; relaunch a fresh one
        // so the brain tracks the update too.
        try {
            const bp = require("./brainProcess.js");
            const r = bp.restartBrain({ relaunch: true });
            console.log("[update] brain restart:", JSON.stringify(r));
        } catch (e) { console.log("[update] brain restart skipped:", e && e.message); }
        try { const { spawn } = require("child_process"); const c = spawn(process.execPath, process.argv.slice(1), { detached: true, stdio: "inherit", cwd: process.cwd() }); c.unref(); } catch (e) { console.log("[update] auto-restart unavailable - restart the engine manually to load " + (_lastUpdate && _lastUpdate.toVersion)); }
        // v3333 -- THE FIRST REAL CALLER OF THE NOTIFY PIPE. An auto-update is the event most worth pushing:
        // it happens unattended, it changes the version every other machine is compared against, and until now
        // the only way to learn it had happened was to go and look. Fired BEFORE the exit timer so it is issued
        // while this process is still alive, and its result is not awaited -- the restart must not wait on a
        // notification, and event() cannot throw into this path.
        try { require("./notifyBridge.js").event("update", "Engine auto-updated to " + ((_lastUpdate && _lastUpdate.toVersion) || "a new build") + " and is restarting.", { tags: "arrow_up" }); }
        catch (e) { console.log("[notify] update notice skipped: " + (e && e.message)); }
        setTimeout(() => process.exit(0), 400);
    }, 1000);
}
function _startUpdateWatcher() {
    if (!process.env.SWEK_AUTOUPDATE) return;   // opt-in: only watch when explicitly enabled
    try {
        const fs = require("fs"), path = require("path");
        const dir = path.join(_installRoot(), "incoming-updates");
        fs.mkdirSync(dir, { recursive: true });
        fs.watch(dir, (ev, fn) => {
            if (!fn || !/\.swekupdate\.json$/.test(String(fn))) return;
            const abs = path.join(dir, fn);
            setTimeout(() => {
                try { if (!fs.existsSync(abs)) return; const pkg = JSON.parse(fs.readFileSync(abs, "utf8")); console.log("[update] picked up " + fn);
                    _applyIncremental(pkg, { restart: true }).then((r) => { try { fs.renameSync(abs, abs + (r && r.ok ? ".applied" : ".failed")); } catch (e) {} });
                } catch (e) { console.log("[update] bad package " + fn + ": " + (e && e.message)); try { fs.renameSync(abs, abs + ".failed"); } catch (er) {} }
            }, 800);
        });
        console.log("[update] auto-update watcher armed on incoming-updates/ (SWEK_AUTOUPDATE)");
    } catch (e) {}
}
// v1750 - Google Drive auto-pull (service account). Config in ai-bridge/drive.json: { keyFile|key, folderId, pollMs, enabled }.
let _driveOauthPending = null;   // v1857 — in-flight loopback OAuth consent: { url, done, error, startedAt }
let _clusterState = null;        // v1881 — cell-tracking cluster run: { running, split, nodes:[{base,mine,samples,done,ok,error}] }
// v2077 -- FLEET-AWARE cluster split: learn each node's cell-tracking
// throughput (samples/sec) from completed runs, persisted here, and give
// faster boxes proportionally more samples so the whole cluster finishes
// sooner (it finishes when the slowest-loaded node does -- minimized by
// weighting by speed). First run has no history -> fall back to the fleet
// brain-speed proxy, and if that is empty too -> even round-robin.
const _clusterThroughput = new Map();   // base -> samples/sec EWMA (measured)
function _clusterWeights(nodes) {
    // measured throughput wins; brain-speed proxy fills gaps; 1.0 default.
    let fleetSpeeds = {};
    try { fleetSpeeds = gpuBrainBridge.fleetSpeeds(); } catch {}
    const raw = nodes.map((base) => {
        const measured = _clusterThroughput.get(base);
        if (measured != null && measured > 0) return { base, w: measured, src: "measured" };
        // brain-speed proxy: FASTER solve (smaller ms) => HIGHER weight
        const ms = fleetSpeeds[base];
        if (ms != null && ms > 0) return { base, w: 1000 / ms, src: "brain-proxy" };
        return { base, w: 1.0, src: "default" };
    });
    const sum = raw.reduce((a, r) => a + r.w, 0) || nodes.length;
    return raw.map(r => ({ ...r, frac: r.w / sum }));
}
function _clusterAssign(samples, nodes) {
    // weighted largest-remainder assignment: each node gets round(frac*N)
    // samples, remainder distributed to the largest fractional parts, so
    // totals always sum to N and faster nodes get more.
    const weights = _clusterWeights(nodes);
    const N = samples.length;
    const quota = weights.map(w => ({ base: w.base, exact: w.frac * N, n: 0, src: w.src }));
    let assigned = 0;
    for (const q of quota) { q.n = Math.floor(q.exact); assigned += q.n; }
    let rem = N - assigned;
    quota.sort((a, b) => (b.exact - Math.floor(b.exact)) - (a.exact - Math.floor(a.exact)));
    for (let i = 0; i < rem; i++) quota[i % quota.length].n++;
    // map back to node order and slice the sample list in contiguous blocks
    const byBase = new Map(quota.map(q => [q.base, q]));
    const assign = []; let cursor = 0;
    for (const base of nodes) {
        const q = byBase.get(base);
        assign.push({ base, samples: samples.slice(cursor, cursor + q.n), src: q.src });
        cursor += q.n;
    }
    return assign;
}
function _clusterRecordThroughput(base, sampleCount, elapsedMs) {
    if (!base || !sampleCount || !elapsedMs || elapsedMs <= 0) return;
    const rate = sampleCount / (elapsedMs / 1000);   // samples/sec
    const prev = _clusterThroughput.get(base);
    _clusterThroughput.set(base, prev == null ? rate : prev * 0.6 + rate * 0.4);   // EWMA, learns fast
}
let _driveOauthLast = null;      // v1876 — last completed outcome { ok, error, at } so a page reload still surfaces WHY a connect failed
// v1861 — vault the Drive OAuth secrets (client secret + refresh token) instead of leaving them in
// plaintext drive.json. Windows -> Credential Manager (same vault as the GitHub token). Mac/Linux ->
// a 0600 file in ~/.voxelbridge/drive-oauth.json. drive.json then holds only the clientId + a marker.
const _DRIVE_VAULT_FILE = path.join(os.homedir(), ".voxelbridge", "drive-oauth.json");
async function _driveVaultSet(clientSecret, refreshToken) {
    if (process.platform === "win32") {
        try {
            const a = await winCredBridge.setSecret("driveClientSecret", clientSecret);
            const b = await winCredBridge.setSecret("driveRefreshToken", refreshToken);
            if (a && a.ok && b && b.ok) return { ok: true, where: "Windows Credential Manager" };
        } catch {}
    }
    try { fs.mkdirSync(path.dirname(_DRIVE_VAULT_FILE), { recursive: true }); fs.writeFileSync(_DRIVE_VAULT_FILE, JSON.stringify({ clientSecret, refreshToken }), { mode: 0o600 }); return { ok: true, where: "protected file (0600)" }; }
    catch (e) { return { ok: false, error: String(e && e.message || e) }; }
}
function _driveVaultGet() {
    // Windows: winCredBridge.loadIntoEnv() already put these in process.env at boot.
    if (process.platform === "win32") {
        const cs = process.env.DRIVE_CLIENT_SECRET || "", rt = process.env.DRIVE_REFRESH_TOKEN || "";
        if (cs && rt) return { clientSecret: cs, refreshToken: rt };
    }
    try { if (fs.existsSync(_DRIVE_VAULT_FILE)) { const j = JSON.parse(fs.readFileSync(_DRIVE_VAULT_FILE, "utf8")); if (j && j.clientSecret && j.refreshToken) return j; } } catch {}
    return null;
}
function _driveConfig() {
    const fs = require("fs"), path = require("path");
    let cfg = {}; try { cfg = JSON.parse(fs.readFileSync(path.join(__dirname, "drive.json"), "utf8")); } catch (e) {}
    const keyFile = cfg.keyFile || process.env.GOOGLE_APPLICATION_CREDENTIALS || "";
    const folderId = cfg.folderId || process.env.SWEK_DRIVE_FOLDER || "";
    let saKey = cfg.key || null;
    if (!saKey && keyFile) { try { saKey = JSON.parse(fs.readFileSync(keyFile, "utf8")); } catch (e) {} }
    const oauth = (cfg.oauth && cfg.oauth.clientId && cfg.oauth.clientSecret && cfg.oauth.refreshToken) ? cfg.oauth : null;
    // v1861 — if drive.json marks the secrets as vaulted, pull the clientSecret + refreshToken from the
    // vault (Credential Manager on Windows, 0600 file on mac) and reconstitute the full oauth object.
    let oauthFinal = oauth;
    if (!oauthFinal && cfg.oauth && cfg.oauth.clientId && cfg.oauth.vaulted) {
        const v = _driveVaultGet();
        if (v && v.clientSecret && v.refreshToken) oauthFinal = { clientId: cfg.oauth.clientId, clientSecret: v.clientSecret, refreshToken: v.refreshToken, vaulted: true };
    }
    return { saKey, oauth: oauthFinal, folderId, keyFile, pollMs: Math.max(60000, cfg.pollMs || 300000), enabled: !!(cfg.enabled || process.env.SWEK_DRIVE_AUTOUPDATE), pushToPeers: !!cfg.pushToPeers };
}
let _driveStatus = null, _driveLastFileId = null, _driveLastApplied = false, _driveBusy = false;
// v1860 — push a freshly-fetched update package out to every LAN peer. Best-effort, fire-and-forget:
// each peer dedups by fileId and applies+restarts on its own. Only the credentialed poller calls this;
// receivers never re-push, so pushes can't cascade. The peer never gets the Drive token, only the JSON.
let _drivePushBusy = false;
async function _drivePushToPeers(pkg, fileId, name) {
    if (_drivePushBusy) return; _drivePushBusy = true;
    try {
        let peers = []; try { peers = assetSync.loadPeers(); } catch {}
        if (!peers.length) return;
        let selfName = ""; try { selfName = peerIdentity.self().name; } catch {}
        const body = JSON.stringify({ package: pkg, fileId: fileId || "", fromName: selfName || "peer", name: name || "" });
        let pushed = 0;
        await Promise.all(peers.map(async (u) => {
            const base = String(u || "").replace(/\/+$/, ""); const url = /^https?:/.test(base) ? base : ("http://" + base);
            try {
                const r = await fetch(url + "/update/drive/receive-push", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: AbortSignal.timeout(20000) }).then(x => x.json());
                if (r && r.ok && (r.applied || r.skipped)) pushed++;
            } catch {}
        }));
        if (pushed) console.log("[drive] pushed update " + (name || fileId || "") + " to " + pushed + " peer(s)");
        if (pushed) { try { tvNotify.onEvent("updatePushed", { n: pushed }); } catch {} }   // v1868
    } finally { _drivePushBusy = false; }
}
async function _driveCheck() {
    if (_driveBusy) return _driveStatus || { ok: false, reason: "busy" };
    _driveBusy = true;
    try {
        const c = _driveConfig();
        if (!c.folderId || (!c.saKey && !c.oauth)) { _driveStatus = { ok: false, reason: "drive not configured (need folderId + a service-account key OR an oauth refresh token)", at: Date.now() }; return _driveStatus; }
        // v1860 — capture the package as we apply it, so if push-to-peers is on we can fan the SAME
        // package out to peers (they apply + restart without each needing Drive creds).
        let _capturedPkg = null;
        const deps = { folderId: c.folderId, lastFileId: _driveLastFileId, lastApplied: _driveLastApplied, applyPackage: (pkg) => { _capturedPkg = pkg; return _applyIncremental(pkg, { restart: true }); } };
        if (c.oauth) deps.getToken = () => driveOauth.refreshAccessToken(c.oauth);   // personal-Drive OAuth
        else deps.saKey = c.saKey;                                                   // service-account
        const r = await driveSync.checkOnce(deps);
        if (r && r.found && r.fileId) { _driveLastFileId = r.fileId; if (r.ok) _driveLastApplied = true; }
        _driveStatus = Object.assign({ at: Date.now() }, r);
        if (r && r.ok && r.result && r.result.toVersion) console.log("[drive] applied " + r.result.toVersion + " from Drive (" + (r.name || r.fileId) + ")");
        else if (r && !r.ok && r.reason) console.log("[drive] " + r.reason);
        // v1868 — toast the TV when a fresh update is applied from Drive.
        if (r && r.ok && r.result && r.result.toVersion && _capturedPkg) { try { tvNotify.onEvent("driveUpdate", { v: r.result.toVersion || "" }); } catch {} }
        // v1860 — fan this update out to peers if push is enabled and we actually applied a fresh package.
        if (c.pushToPeers && _capturedPkg && r && r.ok && r.fileId) {
            _drivePushToPeers(_capturedPkg, r.fileId, r.name).catch(() => {});
        }
        return _driveStatus;
    } catch (e) { _driveStatus = { ok: false, reason: String(e && e.message), at: Date.now() }; return _driveStatus; }
    finally { _driveBusy = false; }
}
function _startDrivePoll() {
    const c = _driveConfig();
    if (!c.enabled) return;
    console.log("[drive] auto-pull enabled - polling Drive every " + Math.round(c.pollMs / 1000) + "s for *.swekupdate.json");
    setTimeout(function tick() { _driveCheck().finally(() => setTimeout(tick, _driveConfig().pollMs)); }, 5000);
}
// v962 — set the cookie Secure flag when the public hop is HTTPS. Behind a
// tunnel (Cloudflare Tunnel / Tailscale Funnel) cloudflared talks plain HTTP to
// localhost, so appScheme is "http" even though the browser↔edge connection is
// HTTPS — the proxy tells us via X-Forwarded-Proto. (This only controls the
// Secure attribute, never an auth decision, so honoring the header is safe.)
function _secureCookie(req) { return (appScheme === "https" || /\bhttps\b/i.test(req.headers["x-forwarded-proto"] || "")) ? "; Secure" : ""; }
// v1603 — /net/info + /package/info are read-only LAN-coordination endpoints (they only expose what the
// discovery beacon already broadcasts: hostname/IPs and the engine version). They MUST be ungated so a
// peer can probe another peer for reachability/version even when login is enabled — otherwise a perfectly
// up box auth-blocks the probe and the peer finder shows it discovered-but-unavailable at the same time.
const AUTH_PUBLIC = new Set(["/login.html", "/auth/login", "/auth/status", "/auth/unlock", "/auth/ping", "/auth/lock", "/health", "/favicon.ico", "/net/info", "/package/info", "/gossip", "/net/names", "/net/introduce", "/rustdesk/self", "/swek/chat/blob", "/sync/progress", "/assets/migrate/check", "/visitor/chat/send", "/visitor/chat/poll", "/visitor/chat/config", "/update/offer", "/update/zip", "/box3d/artifact", "/render/band"]);   // v2287 -- /box3d/artifact: read-only handoff of a built box3d.wasm to a mesh peer (same pattern as /update/zip, so a passworded/tunneled box still shares).   // v1790 + v1915 visitor chat (remote-only, rate-limited internally); v1989 — /update/offer + /update/zip ungated so a passworded box can still hand its build to mesh peers (100.x isn't _isLan, so LAN-exempt never matched; the 401 JSON read as "peer has no update to offer"); v1989 — /auth/unlock+ping+lock for the server.html idle-unlock button
// v1590 — set inside appServer.listen(); POST /boot/ready calls it when the engine page reports booted.
let _markEngineBooted = () => {};
// v1989 — check-on-connect: assigned inside listen() once _peerPullTick exists. Any code path that
// learns about a NEW peer (UDP discovery onPeer, POST /net/introduce) calls this to run the
// version-check + auto-pull immediately instead of waiting for the 5-minute interval. Debounced.
let _requestPeerPull = () => {};
// ============================================================================

// v2323 -- SQLite-backed pilot saves + co-op room registry. Lazy + guarded so a missing node:sqlite /
// better-sqlite3 never blocks server startup; if the store can't open, the /swek/* routes just don't handle
// and everything else runs exactly as before.
let _swekStoreInst = null, _swekStoreTried = false;
function _swekStore() {
    if (_swekStoreTried) return _swekStoreInst;
    _swekStoreTried = true;
    try { _swekStoreInst = require("./swekStore").createStore(); console.log("[swek] store ready (" + _swekStoreInst.kind + ") at " + _swekStoreInst.file); }
    catch (e) { console.warn("[swek] store unavailable (pilot saves / room registry off):", e && e.message); _swekStoreInst = null; }
    return _swekStoreInst;
}

// 2026-12-30 -- what the routes in ai-bridge/routes/ read and set of this file while it runs: each name is the variable itself, now, and not what it held when the request came.
const live = {
    get _blame() { return _blame; }, set _blame(v) { _blame = v; },
    get _blamed() { return _blamed; }, set _blamed(v) { _blamed = v; },
    get _chatSeq() { return _chatSeq; }, set _chatSeq(v) { _chatSeq = v; },
    get _clusterState() { return _clusterState; }, set _clusterState(v) { _clusterState = v; },
    get _driveLastApplied() { return _driveLastApplied; }, set _driveLastApplied(v) { _driveLastApplied = v; },
    get _driveLastFileId() { return _driveLastFileId; }, set _driveLastFileId(v) { _driveLastFileId = v; },
    get _driveOauthLast() { return _driveOauthLast; }, set _driveOauthLast(v) { _driveOauthLast = v; },
    get _driveOauthPending() { return _driveOauthPending; }, set _driveOauthPending(v) { _driveOauthPending = v; },
    get _driveStatus() { return _driveStatus; }, set _driveStatus(v) { _driveStatus = v; },
    get _genJobSeq() { return _genJobSeq; }, set _genJobSeq(v) { _genJobSeq = v; },
    get _installCatalogLastError() { return _installCatalogLastError; }, set _installCatalogLastError(v) { _installCatalogLastError = v; },
    get _installCatalogMtime() { return _installCatalogMtime; }, set _installCatalogMtime(v) { _installCatalogMtime = v; },
    get _lastBlame() { return _lastBlame; }, set _lastBlame(v) { _lastBlame = v; },
    get _lastUpdate() { return _lastUpdate; }, set _lastUpdate(v) { _lastUpdate = v; },
    get _pageSettledAt() { return _pageSettledAt; }, set _pageSettledAt(v) { _pageSettledAt = v; },
    get _requestPeerPull() { return _requestPeerPull; }, set _requestPeerPull(v) { _requestPeerPull = v; },
    get _runtimeFeatureCache() { return _runtimeFeatureCache; }, set _runtimeFeatureCache(v) { _runtimeFeatureCache = v; },
    get _selfConfig() { return _selfConfig; }, set _selfConfig(v) { _selfConfig = v; },
    get _selfLocation() { return _selfLocation; }, set _selfLocation(v) { _selfLocation = v; },
    get _selfPubkey() { return _selfPubkey; }, set _selfPubkey(v) { _selfPubkey = v; },
    get _squad() { return _squad; }, set _squad(v) { _squad = v; },
    get _statsAsked() { return _statsAsked; }, set _statsAsked(v) { _statsAsked = v; },
    get _sweepBusy() { return _sweepBusy; }, set _sweepBusy(v) { _sweepBusy = v; },
    get _sweepDone() { return _sweepDone; }, set _sweepDone(v) { _sweepDone = v; },
    get _sweepTotal() { return _sweepTotal; }, set _sweepTotal(v) { _sweepTotal = v; },
    get _visitorChatOn() { return _visitorChatOn; }, set _visitorChatOn(v) { _visitorChatOn = v; },
    get _wanCache() { return _wanCache; }, set _wanCache(v) { _wanCache = v; },
    get avatarEventClients() { return avatarEventClients; }, set avatarEventClients(v) { avatarEventClients = v; },
    get avatarQuipQueue() { return avatarQuipQueue; }, set avatarQuipQueue(v) { avatarQuipQueue = v; },
    get avatarTs() { return avatarTs; }, set avatarTs(v) { avatarTs = v; },
    get comfyuiChild() { return comfyuiChild; }, set comfyuiChild(v) { comfyuiChild = v; },
    get comfyuiInstallPath() { return comfyuiInstallPath; }, set comfyuiInstallPath(v) { comfyuiInstallPath = v; },
    get comfyuiPid() { return comfyuiPid; }, set comfyuiPid(v) { comfyuiPid = v; },
    get currentAvatarUrl() { return currentAvatarUrl; }, set currentAvatarUrl(v) { currentAvatarUrl = v; },
    get diffuserChild() { return diffuserChild; }, set diffuserChild(v) { diffuserChild = v; },
    get diffuserModel() { return diffuserModel; }, set diffuserModel(v) { diffuserModel = v; },
    get diffuserPid() { return diffuserPid; }, set diffuserPid(v) { diffuserPid = v; },
    get discordVoiceMirror() { return discordVoiceMirror; }, set discordVoiceMirror(v) { discordVoiceMirror = v; },
    get genQueue() { return genQueue; }, set genQueue(v) { genQueue = v; },
    get kpopClipQueue() { return kpopClipQueue; }, set kpopClipQueue(v) { kpopClipQueue = v; },
    get lastExternalClient() { return lastExternalClient; }, set lastExternalClient(v) { lastExternalClient = v; },
    get latestFrame() { return latestFrame; }, set latestFrame(v) { latestFrame = v; },
    get latestFullShot() { return latestFullShot; }, set latestFullShot(v) { latestFullShot = v; },
    get latestSpectatorFrame() { return latestSpectatorFrame; }, set latestSpectatorFrame(v) { latestSpectatorFrame = v; },
    get levelGeometry() { return levelGeometry; }, set levelGeometry(v) { levelGeometry = v; },
    get levelGeometryJSON() { return levelGeometryJSON; }, set levelGeometryJSON(v) { levelGeometryJSON = v; },
    get levelMaps() { return levelMaps; }, set levelMaps(v) { levelMaps = v; },
    get levelTextures() { return levelTextures; }, set levelTextures(v) { levelTextures = v; },
    get mqttClient() { return mqttClient; }, set mqttClient(v) { mqttClient = v; },
    get pendingNextWave() { return pendingNextWave; }, set pendingNextWave(v) { pendingNextWave = v; },
    get replChild() { return replChild; }, set replChild(v) { replChild = v; },
    get replPid() { return replPid; }, set replPid(v) { replPid = v; },
    get spawnedListenerChild() { return spawnedListenerChild; }, set spawnedListenerChild(v) { spawnedListenerChild = v; },
    get spawnedListenerEngine() { return spawnedListenerEngine; }, set spawnedListenerEngine(v) { spawnedListenerEngine = v; },
    get spawnedListenerPid() { return spawnedListenerPid; }, set spawnedListenerPid(v) { spawnedListenerPid = v; },
    get tamaNudge() { return tamaNudge; }, set tamaNudge(v) { tamaNudge = v; },
    get taskerEvents() { return taskerEvents; }, set taskerEvents(v) { taskerEvents = v; },
    get taskerState() { return taskerState; }, set taskerState(v) { taskerState = v; },
    get twitchChatCommandsEnabled() { return twitchChatCommandsEnabled; }, set twitchChatCommandsEnabled(v) { twitchChatCommandsEnabled = v; },
};
const server = http.createServer((req, res) => {
    // 2026-12-27 -- a page of another website gets one of our pages at most, whatever it asks for. A page of ours under another of our names may read what it is told; nobody else is told that they may.
    { const no = _halt(req); if (no) { refuse(req, res, no); return; } const other = alias(req, _me); if (other) { res.setHeader("Access-Control-Allow-Origin", other); res.setHeader("Vary", "Origin");
        if (req.method === "OPTIONS") { res.writeHead(204, { "Access-Control-Allow-Methods": "GET, HEAD, POST, PUT, DELETE, OPTIONS", "Access-Control-Allow-Headers": String(req.headers["access-control-request-headers"] || "Content-Type") }); res.end(); return; } } }
    // 2026-12-24 -- a tunnel's visitor is asked for the password HERE, before the thirty-odd bridges below that answer ahead of the auth gate
    { const halt = tunnelVisitor.stop(req, { enabled: authEnabled, authed: reqAuthed, isPublic: (p) => AUTH_PUBLIC.has(p) }); if (halt) { res.writeHead(halt.status, halt.location ? { Location: halt.location } : { "Content-Type": "application/json" }); res.end(halt.location ? undefined : JSON.stringify({ ok: false, error: halt.error })); return; } }
    // SWEK_READ_ONLY -- the page check of a release (tools/ship/pageOpen.mjs) opens every page only to see that it starts, and a page may ask for more as it opens: splat_viewer.html has the bridge
    // download Spark into vendor/. In that mode whatever is not a plain question is refused here, before any route sees it.
    if (process.env.SWEK_READ_ONLY && !["GET", "HEAD", "OPTIONS"].includes(req.method)) { req.resume(); res.writeHead(403, { "Content-Type": "application/json" }); res.end('{"ok":false,"error":"read only: this bridge was started to look at pages"}'); return; }
    if (_otherBox.owns(req.url)) { _otherBox.handle(req, res).catch(() => { try { res.destroy(); } catch {} }); return; }   // 2026-12-27 -- what a page of ours asks of another SweK box (ai-bridge/otherBox.js)
    if (rokuTv.serve(req, res)) return;   // 2026-12-25 -- a Roku coming for the film it was given: it cannot type a password, and the address is one nobody can guess (ai-bridge/rokuTv.js)
    // v1912 — register remote (through-tunnel) sessions for EVERY request, not only static-file
    // serves. Previously _noteRemote ran only inside serveStaticFile(), reached AFTER the API routes
    // return — so a remote client hitting API endpoints (or an idle browser only polling
    // /cloud/status) never refreshed its session, and the "SweK REMOTES" gauge fell to 0 while the
    // tunnel was clearly up. Detected via Cloudflare's cf-connecting-ip / cf-ray headers.
    try { _noteRemote(req); } catch {}
    try { const _st = _swekStore(); if (_st && require("./swekStore").handleRequest(req, res, _st)) return; } catch (e) {}   // v2323 -- /swek/* pilots + rooms
    // v1215 — canonical response helpers at ARROW scope. (The try below is a tiny
    // block that closes at its catch on line ~2055, so helpers defined inside it
    // didn't reach the routes that live after it — that was the v1214 regression:
    // "sendJson is not defined". Defined here at the top of the handler so EVERY
    // route sees them. Bun enforces the temporal dead zone strictly; Node had
    // tolerated the old mid-file ordering. Nested blocks may still shadow these.)
    const JSONH = { "Content-Type": "application/json" };
    const sendJson = (obj, code = 200) => { res.writeHead(code, JSONH); res.end(JSON.stringify(obj)); };
    // v2064 — GPU Brain delegation: one seam, not fifteen ifs. The module
    // owns /ai/brain/* and /ev; ctx hands it the five engine facilities
    // it leans on. Everything else falls through to the engine untouched.
    // v2155 — GPU Brain benchmark. Owns /ai/brain/bench only; gpuBrainBridge keeps
    // /ai/brain/* otherwise, so this must be checked BEFORE it.
    // v2162 — Endless Sky universe baker. /es/* is a free namespace (verified: no other
    // bridge's owns() matches it), so ordering here is not load-bearing.
    if (esBuildBridge.owns(req.url)) {
        try { esBuildBridge.handle(req, res, { sendJson }); }
        catch (e) { try { sendJson({ ok: false, error: "es-build: " + String(e && e.message || e) }, 500); } catch {} }
        return;
    }
    // v2167 — ES combat tactics policy. Same prefix hazard as the benchmark: gpuBrainBridge owns
    // /ai/brain/*, so this MUST be checked before it or the route is dead code.
    if (okfBridge.owns(req.url)) {
        // /okf/* — the engine's OKF self-knowledge bundle, served live. Read-only + public, so no trust gate.
        Promise.resolve(okfBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "okf: " + String(e && e.message || e) }, 500); } catch (_) {} });
        return;
    }
    if (repoTerrainBridge.owns(req.url)) {
        // /repoterrain - walk an allowlisted repository into { path, lines } so window.repoTerrain can stand on
        // it. Returns COUNTS, never contents, and only for directories inside a repo this box already has.
        Promise.resolve(repoTerrainBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "repoterrain", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }
    if (deviceBridge.owns(req.url)) {
        // /device - start a roundhouse device run and stream its rounds for device.html. Each round runs a REAL
        // simulation, so the loop is kicked off and polled rather than answered in one blocking call.
        Promise.resolve(deviceBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (shipBridge.owns(req.url)) {
        // /ship - drive tools/ship/ship.mjs for ship.html. --dry-run reads; a real ship WRITES, so it requires a
        // confirm token equal to the version. This bridge never reimplements the ritual.
        Promise.resolve(shipBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (toolsBridge.owns(req.url)) {
        // /tools - list and run the ANALYSIS tools (orphan scan, graded coverage, closed questions...). Only a
        // REGISTERED tool can be executed, by exact name, and it spawns through gatesBridge's runner rather than
        // a second one. v3219 gave these main blocks; this is the half the front-door law actually asks for.
        Promise.resolve(toolsBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (skillbookBridge.owns(req.url)) {
        // /skill - run a REAL two-arm trial through skillTrial against a REAL device. v3398 drove it with a
        // DETERMINISTIC MOCK; v3415 adds the LOCAL MODEL beside it, so the ollama base and pinned model are
        // handed over the SAME way ragBridge and gpuBrainBridge take them -- one definition of where the model
        // lives, not a second one inside the bridge. Read-only: no writes, no spawn, no path from the request.
        Promise.resolve(skillbookBridge.handle(req, res, { sendJson, ollamaBase: _ollamaBase, ollamaModelName: _ollamaModelName }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (gatesBridge.owns(req.url)) {
        // /gates - discover and run the selfcheck suite for gates.html. Only a DISCOVERED gate can be executed;
        // the bridge refuses anything else, so this is not an arbitrary script runner.
        Promise.resolve(gatesBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (benchBridge.owns(req.url)) {
        // /bench - run the measurement tools for benchmarks.html. Node-side because meshPerf times the world
        // modules off the render thread and parity needs the built wasm binary on disk.
        Promise.resolve(benchBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (roundhouseBridge.owns(req.url)) {
        // /roundhouse - run the agent (route -> SweK gate -> escalate -> trace -> replay) for roundhouse.html.
        // The API key is resolved inside the bridge from the credential vault and never leaves this process.
        Promise.resolve(roundhouseBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (rigJobBridge.owns(req.url)) {
        // /rigjob - run the long lattice experiments from a page. These are the runs you want to start and walk
        // away from, which is exactly why shipping them CLI-only was wrong.
        Promise.resolve(rigJobBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (require("./peerKeyShare.js").owns(req.url)) {
        // /peerkey - the signing key for a new peer (ai-bridge/peerKeyShare.js). ask/collect are open to peers (they carry nothing but an encrypted
        // box for the asker's own key); pending/approve/reject need a browser on THIS machine (the socket, not the LAN exemption); request/status are the owner's.
        Promise.resolve(peerKeyShare.handle(req, res, { sendJson, isLocal: _isLocalReq, isTrusted: _isTrustedReq }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (idleTrainingBridge.owns(req.url)) {   // it starts a process, so `_isTrustedReq` is handed in
        Promise.resolve(idleTrainingBridge.handle(req, res, { sendJson, isTrusted: _isTrustedReq })).catch((e) => { try { sendJson({ ok: false, error: String((e && e.message) || e) }, 500); } catch (_) {} });
        return;
    }
    if (peerJobsBridge.owns(req.url)) {
        // /peerjobs - the Brain Job Repo Report Runner. TRUSTED-ONLY (every route): a start or a submit is code that runs on this machine,
        // so `_isTrustedReq` is handed in and the bridge cannot authorise itself. Off by default; see ai-bridge/peerJobsBridge.js.
        Promise.resolve(peerJobsBridge.handle(req, res, { sendJson, isTrusted: _isTrustedReq }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (crossArchBridge.owns(req.url)) {
        // /crossarch - run tools/macSession.mjs from the page. Reports platform so server.html can show the
        // button on the Mac only; the endpoint itself is not platform-locked, because a win32/x64 run against a
        // linux/x64 baseline is still a real comparison.
        Promise.resolve(crossArchBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (terrainBuildBridge.owns(req.url)) {
        // /terrain - build the terrain-wasm crate from a page instead of a console. Mirrors /box3d/build:
        // one build at a time, bounded log ring, prereqs probed with the SAME augmented PATH the build uses.
        Promise.resolve(terrainBuildBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (moduleHistoryBridge.owns(req.url)) {
        // /modulehistory - which shipped zip last held a file, and which round removed it. The shipped zip has
        // been the backup five times (v3140, v3159, v3176, v3201, v3202) and every time this exact question was
        // answered by hand. The bridge imports tools/ship/moduleHistory.mjs and computes no history of its own.
        // /restore WRITES, and refuses any path that is not in the recoverable set the tool just produced, and
        // refuses to overwrite anything already in the tree.
        // v3204 -- PASS THE CANONICAL LOCAL TEST IN. The bridge shipped with its own hand-rolled isLocal that
        // accepted only 127.0.0.1/::1, so a browser ON THE HOST that reaches the bridge by its LAN IP read as
        // REMOTE and every route answered "local only". v1543 fixed exactly that for the rest of the server and
        // left a comment saying why; the new bridge reintroduced the pre-v1543 version. _isLocalReq also counts
        // this machine's own interface addresses, which is the whole point.
        Promise.resolve(moduleHistoryBridge.handle(req, res, { sendJson, isLocal: _isLocalReq }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }
    if (policyMassBridge.owns(req.url)) {
        // /policymass - mass-vs-merit analysis for policy-mass.html. Demos run known-answer traces (no captured
        // trace needed); /analyze reads a pasted session.jsonl. The bridge imports the tool's own analyse -- it
        // never recomputes the answer, so it cannot disagree with the gate that proves it.
        Promise.resolve(policyMassBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }
    if (economyBridge.owns(req.url)) {
        Promise.resolve(economyBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }
    if (frugonBridge.owns(req.url)) {
        // /policymass - mass-vs-merit analysis for policy-mass.html. Demos run known-answer traces (no captured
        // trace needed); /analyze reads a pasted session.jsonl. The bridge imports the tool's own analyse -- it
        // never recomputes the answer, so it cannot disagree with the gate that proves it.
        Promise.resolve(frugonBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (servicesBridge.owns(req.url)) {
        // /services — peer-services registry. The bridge holds no peer machinery of its own; the engine's real
        // peer list, fetch, caps, and id are injected here, so the same bridge is testable against mocks.
        Promise.resolve(servicesBridge.handle(req, res, {
            sendJson,
            caps: _selfProxyCaps,
            selfId: _selfId,
            listPeers: _chatPeers,
            fetchPeer: (base, p) => _peerJSON(base, p, "GET", null, 3000),
        })).catch((e) => { try { sendJson({ ok: false, error: "services: " + String(e && e.message || e) }, 500); } catch (_) {} });
        return;
    }
    if (jellyfinBridge.owns(req.url)) {
        Promise.resolve(jellyfinBridge.handle(req, res, { sendJson, isTrusted: _isTrustedReq, lanHost: (assetSync.selfUrl(PORT).match(/^https?:\/\/([^:/]+)/) || [])[1] }))
            .catch((e) => { try { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } catch (_) {} });
        return;
    }
    if (exportBridge.owns(req.url)) {
        Promise.resolve(exportBridge.handle(req, res, { sendJson, getToken: async () => { try { const c = _driveConfig(); return c && c.oauth ? await driveOauth.refreshAccessToken(c.oauth) : null; } catch (e) { return null; } }, selfUrl: () => { try { return assetSync.selfUrl(PORT); } catch (e) { return null; } }, tts: async (text) => { try { const r = await ttsBridge.speak({ text }); if (r && r.ok && r.url) return path.join(__dirname, "..", "tts-out", path.basename(r.url)); } catch (e) {} return null; }, captureLive: async (pageUrl, seconds, mp4Path) => { const capMod = await import("../tools/export/captureLive.mjs"); const os = require("os"); const dir = path.join(os.tmpdir(), "swek-live-" + Date.now().toString(36)); const base = (assetSync.selfUrl(PORT) || ("http://127.0.0.1:" + PORT)); await capMod.captureLiveFrames({ pageUrl: base + pageUrl, seconds, outDir: dir }); await exportBridge.framesToMp4(path.join(dir, "frame-%05d.png"), mp4Path, { fps: 30 }); return mp4Path; }, renderQA: async (mp4Path) => { try { const os = require("os"); const frame = path.join(os.tmpdir(), "qa-" + Date.now().toString(36) + ".png"); require("child_process").execSync((process.env.FFMPEG || "ffmpeg") + " -y -sseof -1 -i '" + mp4Path + "' -frames:v 1 '" + frame + "' 2>/dev/null"); const buf = fs.readFileSync(frame); const qa = await import("../tools/render-qa/checks.mjs").catch(() => null); if (qa && qa.notAllBlack) { const ok = qa.notAllBlack(buf); return { pass: !!ok, reason: ok ? "notAllBlack ok" : "all-black frame" }; } return { pass: buf.length > 1000, reason: buf.length > 1000 ? "frame ok" : "empty frame" }; } catch (e) { return { pass: false, reason: String(e && e.message || e) }; } } })).catch((e) => { try { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } catch (_) {} });
        return;
    }
    if (bzBridge.owns(req.url)) {
        // `_isTrustedReq` is handed in rather than imported: the bridge must not be able to decide for
        // itself who is trusted, and the one check lives with the one server that knows.
        Promise.resolve(bzBridge.handle(req, res, { sendJson, isTrusted: _isTrustedReq }))
            .catch((e) => { try { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } catch (_) {} });
        return;
    }
    // v2217 — /rocket/* : RL spike controls. Same trusted-only discipline as /bz/*: these routes
    // spawn node/python/pip, so `_isTrustedReq` is handed in and the bridge cannot self-authorise.
    if (rocketBridge.owns(req.url)) {
        Promise.resolve(rocketBridge.handle(req, res, { sendJson, isTrusted: _isTrustedReq }))
            .catch((e) => { try { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } catch (_) {} });
        return;
    }
    if (puppeteerBridge.owns(req.url)) {
        Promise.resolve(puppeteerBridge.handle(req, res, { sendJson, isTrusted: _isTrustedReq }))
            .catch((e) => { try { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } catch (_) {} });
        return;
    }
    // v2221 — /fleet/announce : fan a "sailed in/out of the fleet" event to peers. Trusted-only; the
    // broadcast fn is bound here (announceBridge + peer list + this box's url) so the bridge only shapes
    // the message, never learns the peer set.
    if (fleetBridge.owns(req.url)) {
        const announce = (payload) => announceBridge.broadcast(
            Object.assign({ fromName: announceBridge.hostName(), avatar: currentAvatarUrl || "" }, payload),
            _announcePeers(), assetSync.selfUrl(PORT));
        Promise.resolve(fleetBridge.handle(req, res, { sendJson, isTrusted: _isTrustedReq, announce, host: announceBridge.hostName() }))
            .catch((e) => { try { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } catch (_) {} });
        return;
    }
    // UNNUMBERED -- /subaquarium/* and the two brain-health routes. isTrusted is handed in so the bridge cannot decide for itself (same as fleetBridge).
    if (subAquariumBridge.owns(req.url)) {
        Promise.resolve(subAquarium.handle(req, res, { sendJson, isTrusted: _isTrustedReq }))
            .catch((e) => { try { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } catch (_) {} });
        return;
    }
    if (bzTacticsBridge.owns(req.url)) {
        try { bzTacticsBridge.handle(req, res, { sendJson }); }
        catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        return;
    }
    if (csTacticsBridge.owns(req.url)) {
        try { csTacticsBridge.handle(req, res, { sendJson }); }
        catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        return;
    }
    if (tacticsBridge.owns(req.url)) {
        try { tacticsBridge.handle(req, res, { sendJson }); }
        catch (e) { try { sendJson({ ok: false, error: "tactics: " + String(e && e.message || e) }, 500); } catch {} }
        return;
    }
    if (brainBenchBridge.owns(req.url)) {
        try { brainBenchBridge.handle(req, res, { sendJson }); }
        catch (e) { try { sendJson({ ok: false, error: "brain-bench: " + String(e && e.message || e) }, 500); } catch {} }
        return;
    }
    if (notifyBridge.owns(req.url)) {   // v3332 -- ntfy push to the iOS peer. Owns only /notify and /notify/send.
        try { notifyBridge.handle(req, res, { sendJson }); }
        catch (e) { sendJson({ ok: false, why: "notify bridge threw: " + (e && e.message) }, 500); }
        return;
    }
    if (embedBridge.owns(req.url)) {   // v2325 — GPU Brain serves text embeddings. BEFORE gpuBrainBridge (owns /ai/brain/*).
        try { embedBridge.handle(req, res, { sendJson }); }
        catch (e) { try { sendJson({ ok: false, error: "embed: " + String(e && e.message || e) }, 500); } catch {} }
        return;
    }
    if (ragBridge.owns(req.url)) {   // v2327 — GPU Brain answers with retrieval. BEFORE gpuBrainBridge.
        try { ragBridge.handle(req, res, { sendJson, store: _swekStore(), ollamaBase: _ollamaBase, ollamaModelName: _ollamaModelName }); }
        catch (e) { try { sendJson({ ok: false, error: "rag-ask: " + String(e && e.message || e) }, 500); } catch {} }
        return;
    }
  if (blobTrainBridge.owns(req.url)) { blobTrainBridge.handle(req, res); return; }
    // v3953 -- *** blobBrainBridge WAS REQUIRED AND NEVER CALLED. *** Its require line at the top of this file
    // has said since v2439 that it must be "registered BEFORE gpuBrainBridge, which owns the /ai/brain prefix"
    // -- and it was registered nowhere at all: `blobBrainBridge` appeared EXACTLY ONCE in this file, on the
    // require itself. Neither register() nor handle() was ever reached, so /ai/brain/blob/policy 404'd for its
    // whole life and fx/avatar/blobGravity.js fell back to its baked weights every time. Keith's render-qa
    // reported it on blob-gravity and blob-stage.
    //
    // IT GOES HERE, ABOVE gpuBrainBridge, FOR THE REASON THE COMMENT ALREADY GAVE: gpuBrainBridge.owns() claims
    // the whole /ai/brain prefix, so the more specific route has to be offered the request first or the general
    // one eats it. handle(req, res, url) takes the url as its THIRD argument and returns false when it does not
    // want the request, which is what makes "try the specific one first" safe rather than a hijack.
    if (blobBrainBridge.handle(req, res, req.url)) return;
    // v3953 -- brainCommentary was the SECOND module required here and never called, found by the gate written
    // for the first. Its require line carries the same never-carried-out instruction ("BEFORE gpuBrainBridge").
    //
    // *** THIS DISPATCH ALONE DOES NOT MAKE ITS ROUTES WORK, AND SAYING SO IS THE POINT. *** handle() returns
    // false unless a singleton exists, and nothing calls attachRoutes(), so /ai/brain/frame and
    // /ai/brain/caption still answer 404 -- they simply reach the right module to be refused by now. Finishing
    // it needs TWO THINGS THIS FILE CANNOT INVENT: a getSnapshot (the brain's state lives in gpuBrainBridge's
    // module-scope `gpuBrain.snapshot`, which is not exported) and a speak (there is no narrator function in
    // this file at all). Both are decisions about how the commentator is fed, not a wiring mistake, so they are
    // left rather than guessed -- and recorded here instead of a dispatch that looks finished and is not.
    if (brainCommentary.handle(req, res, req.url)) return;
    if (gpuBrainBridge.owns(req.url)) {
        try { gpuBrainBridge.handle(req, res, { wss, sendJson, SYS_LOG, sysLogPush, _ollamaBase, _ollamaModelName }); }
        catch (e) { try { sendJson({ ok: false, error: "gpu-brain: " + String(e && e.message || e) }, 500); } catch {} }
        return;
    }
    // v2141 — EV Downloads scan + plug-in compat check + safe load. Owns /ev/scan,
    // /ev/inspect, /ev/load (distinct from gpuBrainBridge's exact "/ev" page route).
    if (evScanBridge.owns(req.url)) {
        try { evScanBridge.handle(req, res, { sendJson }); }
        catch (e) { try { sendJson({ error: "ev-scan: " + String(e && e.message || e) }, 500); } catch {} }
        return;
    }
    const readJson = (cb) => {
        let b = ""; const MAX_BODY = 32 * 1024 * 1024; let aborted = false;
        req.on("data", c => { b += c; if (b.length > MAX_BODY) { aborted = true; res.writeHead(413, JSONH); res.end('{"ok":false,"error":"payload_too_large"}'); req.destroy(); } });
        req.on("end", () => { if (aborted) return; let d = {}; try { d = JSON.parse(b || "{}"); } catch { res.writeHead(400, JSONH); res.end('{"ok":false,"error":"invalid_json"}'); return; } cb(d); });
        req.on("error", () => { if (!aborted) { res.writeHead(500, JSONH); res.end('{"ok":false,"error":"request_error"}'); } });
    };
    // v4154 -- *** MOUNTED HERE, BELOW readJson, AND THAT POSITION IS THE WHOLE NOTE. ***
    // The first draft put this beside deviceBridge and repoTerrainBridge two hundred lines UP, which is above
    // the `const readJson` immediately preceding -- and this handler runs top to bottom on every request, so
    // that reference sat in readJson's TEMPORAL DEAD ZONE and any POST /sunshine/moonlight/launch would have
    // thrown "Cannot access 'readJson' before initialization" before reading a byte. THE SAME CLASS AS v4133'S
    // CLONE BUTTON, which cost fifteen versions and an error naming a line that was fine. Caught here by
    // noticing the declaration is at 4961 and the mount was at 4707, then DRIVEN: a live POST against a real
    // server returned the bridge's own JSON rather than a 500. The bridges above pass only sendJson (declared
    // at the top), which is why none of them had to care.
    if (iosDeviceBridge.owns(req.url)) {
        // /iosdev - pymobiledevice3, through an ALLOWLIST. Mounted here, below readJson, for the reason the
        // sunshine mount above records: a reference to it any earlier sits in its temporal dead zone.
        Promise.resolve(iosDeviceBridge.handle(req, res, { sendJson, readJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "iosdev", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }
    if (sunshineBridge.owns(req.url)) {
        // /sunshine - install/start/stop the Sunshine HOST, and launch Moonlight V+ on a phone over adb.
        Promise.resolve(sunshineBridge.handle(req, res, { sendJson, readJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "sunshine", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }
    if (vbaArchiveBridge.owns(req.url)) {
        // /vba - the VBA archive: scan a folder for its four parts, link a copy, extract its zip, and run one
        // ALLOWLISTED macro in a workbook. Mounted here, below readJson, for the reason the two mounts above
        // record -- every route of this bridge except /vba/state and /vba/manifest is a POST that needs it.
        Promise.resolve(vbaArchiveBridge.handle(req, res, { sendJson, readJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "vba", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }
    try {
        const _rip = String(req.socket.remoteAddress || "").replace(/^::ffff:/, "");
        if (_rip && _rip !== "::1" && !_rip.startsWith("127.") && !_ownIps.has(_rip)) lastExternalClient = { ip: _rip, at: Date.now(), url: req.url };
    } catch (e) {}
    // 2026-12-27 -- until then every answer told every website that it may read it. Only a page of ours under another of our names needs telling, and the first lines of this handler do that.
    if (req.method === "OPTIONS") {
        res.writeHead(204); res.end(); return;
    }
    if (authRoutes.part1(req, res, { _assignName, _cookie, _flyPeerDoor, _idleSessions, _idleValid, _isLan, _isLocalReq, _isRemoteReq, _isTrustedReq, _remoteBlocked, _remoteSeen, _secureCookie, _sessionNames, _sessions, _touchIdle, _tvPeerDoor, _tvPeerNear, atHome, AUTH_PUBLIC, authEnabled, authLanExempt, disableAuth, fromHere, IDLE_DEF_MS, IDLE_MAX_MS, IDLE_MIN_MS, newIdleSession, newSession, reqAuthed, setLanExempt, setPassword, tunnelVisitor, verifyPw }) !== NEXT) return;   // /auth/status
    // ========================================================================

    // v1590 — engine boot handshake: the page POSTs this once it has reached the blank sandbox
    // (engine ready). The bridge uses it to gate the periodic asset/image sync (sync arms only after
    // the peer version check AND this signal). No body needed.
    if (req.method === "POST" && req.url === "/boot/ready") {
        try { _markEngineBooted(); } catch {}
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
        return;
    }
    if (req.method === "GET" && req.url === "/health") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
            ok: true,
            subscribers: wss.clients.size,
            eventsRelayed,
            engineRoot: ENGINE_ROOT,
            uptimeSec: Math.round(process.uptime()),
            // v3966 -- *** UNDER BUN THIS FIELD REPORTED A NODE THAT IS NOT INSTALLED. *** Bun emulates
            // process.version, and on this box it answers "v24.3.0" while the actual Node beside it is
            // v22.22.2 -- so /health did not merely fail to mention Bun, it named a NEWER Node than exists
            // here. Line 143's own comment contemplates "run Node on 8788 alongside Bun on 8787", which is
            // exactly the situation where you ask a health endpoint which runtime answered and it tells you
            // something false. `typeof Bun` is the reliable discriminator; process.version is not.
            runtime: (typeof Bun !== "undefined" && Bun.version) ? "bun " + Bun.version : "node " + process.version,
            node: process.version,
            platform: process.platform,
            ts: Date.now(),
        }));
        return;
    }
    if (brainRoutes.part1(req, res, { __dirname, _announcePeers, _peerJSON, publishedBrains }) !== NEXT) return;   // /fingerprint/master
    if (haRoutes.part1(req, res, { _hasHa, _proxyCapability, haBridge }) !== NEXT) return;   // /ha/status

    // ---------------------------------------------------------------
    // RGB lights (rgbBridge.js) — OpenRGB SDK / CLI / HA with fallback.
    //   GET  /rgb/status              active + which backends are available
    //   GET  /rgb/devices             devices/entities on the active backend
    //   POST /rgb/set {id,color}      set a device/entity to a hex color
    //   POST /rgb/off {id}            turn off (id omitted/"all" = everything)
    //   POST /rgb/backend {backend}   force auto|openrgb_sdk|openrgb_cli|ha
    //   POST /rgb/solar {follow}      toggle "tint by solar battery %"
    // ---------------------------------------------------------------
    {
        const rgbPath = req.url.split("?")[0];
        const rgbJson = (cb) => {
            let b = "";
            req.on("data", c => { b += c; if (b.length > 8192) { res.writeHead(413); res.end(); req.destroy(); } });
            req.on("end", () => { let d = {}; try { d = JSON.parse(b || "{}"); } catch { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "invalid_json" })); return; } cb(d); });
            req.on("error", () => { res.writeHead(500); res.end(); });
        };
        const rgbReply = (pr) => pr
            .then(v => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(v)); })
            .catch(e => { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); });

        if (req.method === "GET"  && rgbPath === "/rgb/status")  { rgbReply(rgbBridge.status()); return; }
        if (req.method === "GET"  && rgbPath === "/rgb/devices") { rgbReply(rgbBridge.listDevices().then(d => ({ devices: d }))); return; }
        if (req.method === "POST" && rgbPath === "/rgb/set")     { rgbJson(d => rgbReply(rgbBridge.setColor(d.id, d.color))); return; }
        if (req.method === "POST" && rgbPath === "/rgb/off")     { rgbJson(d => rgbReply(rgbBridge.off(d.id))); return; }
        if (req.method === "POST" && rgbPath === "/rgb/all")     { rgbJson(d => rgbReply(rgbBridge.setAll(d.color))); return; }
        if (req.method === "POST" && rgbPath === "/rgb/off-all") { rgbReply(rgbBridge.offAll()); return; }
        if (req.method === "POST" && rgbPath === "/rgb/backend") { rgbJson(d => rgbReply(rgbBridge.setBackend(d.backend))); return; }
        if (req.method === "POST" && rgbPath === "/rgb/solar")   { rgbJson(d => rgbReply(Promise.resolve({ follow: rgbBridge.setSolarFollow(d.follow) }))); return; }
        if (req.method === "POST" && rgbPath === "/rgb/game")    { rgbJson(d => rgbReply(Promise.resolve({ follow: rgbBridge.setGameFollow(d.follow) }))); return; }
    }
    if (selfRoutes.part1(req, res, { live, readJson, sendJson }) !== NEXT) return;   // /self/location and the 5 after it
    if (netRoutes.part1(req, res, { cloudLink, live, mdnsAd, os, PORT }) !== NEXT) return;   // /net/info

    // v1616 — gossip name swap. A peer POSTs its registry digest { entries:[...] }; we merge it and reply with
    // OURS, so one round-trip is a two-way exchange. Auth-public (names only, low-sensitivity) so peers reach it.
    if (req.url.split("?")[0] === "/gossip") {
        if (req.method === "POST") { readJson((d) => { try {
            const merged = nameRegistry.upsert((d && d.entries) || []);
            // v1773 - absorb peer URLs the sender knows; include ours in the reply so the exchange is symmetric
            const selfUrl = (() => { try { return (assetSync.selfUrl(PORT) || "").replace(/\/+$/, ""); } catch { return ""; } })();
            if (d && Array.isArray(d.peerUrls)) _absorbGossipPeers(d.peerUrls, selfUrl);
            // v1936 — merge the sender's directly-connected remotes into our shared pool
            try { if (d && d.remotes && d.remotes.via) _mergeRemotePool(d.remotes.via, d.remotes.remotes); } catch {}
            const gossipReply = Object.assign({ ok: true, merged }, nameRegistry.digest());
            const myPeers = (() => { try { return _announcePeers().map(u => String(u || "").replace(/\/+$/, "")).filter(u => u && u !== selfUrl); } catch { return []; } })();
            gossipReply.peerUrls = myPeers;
            try { gossipReply.remotes = _selfRemotesForGossip(); } catch {}   // v1936 — hand back our own remotes so the exchange is symmetric
            sendJson(gossipReply);
        } catch (e) { sendJson({ ok: false, error: e && e.message }, 500); } }); return; }
        sendJson(Object.assign({ ok: true }, nameRegistry.digest())); return;   // GET = just hand over our digest
    }
    if (netRoutes.part2(req, res, { _externalSelfUrl, _isExternalPeerUrl, _isTrustedReq, _nudgeRemoteGossip, _peerJSON, _peerSweep, _wanCheck, assetDiscovery, assetSync, live, nameRegistry, os, packagerBridge, peerIdentity, PORT, readJson, sendJson, tunnelRegistry }) !== NEXT) return;   // /net/names and the 6 after it
    if (cloudRoutes.part1(req, res, { _isTrustedReq, _pooledRemotes, _remoteList, cloudLink, mdnsAd, os, readJson, sendJson }) !== NEXT) return;   // /cloud/config

    // v1620 — Art Frame: cast an image to a Home Assistant media_player (Chromecast / Nest Hub / cast-capable TV
    // or frame). The cast device fetches the image over HTTP, so the URL must be LAN-reachable: a relative path or
    // a localhost URL is rewritten to this box's LAN IP. GET /frame/targets lists media_players; POST /frame/send
    // { entity_id, imageUrl, title? } plays it via media_player.play_media (media_content_type image/jpeg).
    {
        const _fsp = req.url.split("?")[0];
        if (_fsp === "/frame/targets" && req.method === "GET") {
            (async () => { try { const list = await haBridge.states("media_player"); sendJson({ ok: true, targets: (list || []).map(s => ({ entity_id: s.entity_id, name: s.name, state: s.state })) }); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e), targets: [] }, 200); } })();
            return;
        }
        // v1624 — which local display incoming cross-network art casts to.
        if (_fsp === "/frame/default") {
            const f = path.join(__dirname, "frame.config.json");
            if (req.method === "GET") { sendJson({ ok: true, defaultEntity: _frameDefaultEntity() }); return; }
            if (req.method === "POST") { readJson((d) => { try { fs.writeFileSync(f, JSON.stringify({ defaultEntity: String((d && d.entity_id) || "") })); sendJson({ ok: true, defaultEntity: String((d && d.entity_id) || "") }); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); } }); return; }
        }
        if (_fsp === "/frame/send" && req.method === "POST") {
            readJson(async (d) => {
                d = d || {};
                const ent = String(d.entity_id || "").trim();
                const url = _lanAbsUrl(d.imageUrl);
                if (!ent || !url) { sendJson({ ok: false, error: "entity_id and imageUrl required" }, 400); return; }
                try {
                    const r = await haBridge.callService("media_player", "play_media", { entity_id: ent, media_content_id: url, media_content_type: "image/jpeg", extra: { metadata: { metadataType: 0, title: String(d.title || "SweK Art") } } });
                    sendJson({ ok: !!(r && r.ok), entity_id: ent, url });
                } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 200); }
            });
            return;
        }
    }
    if (netRoutes.part3(req, res, { mdnsAd, os, PORT, readJson, sendJson }) !== NEXT) return;   // /net/mdns/config and the 1 after it

    // v647 — POST /viewer/spawn  { url, kind?, label? }
    //   Broadcasts a {type:"viewer:spawn", url, kind, label} WS message to
    //   ALL connected clients (engine + phones). The engine's remoteControl
    //   listener catches it and registers + spawns the mesh at the camera.
    //   Used by the standalone GLB viewer's "Send to engine" button so a
    //   user reviewing a mesh on their phone can drop it into the live PC
    //   engine without re-opening the Kaggle Lab panel.
    if (req.method === "POST" && req.url.split("?")[0] === "/viewer/spawn") {
        readJson((d) => {
            const url   = String(d?.url || "").slice(0, 1024);
            const kind  = d?.kind ? String(d.kind).slice(0, 96).replace(/[^\w.-]+/g, "_") : null;
            const label = d?.label ? String(d.label).slice(0, 200) : null;
            if (!url) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "no url" })); return;
            }
            try {
                broadcastAll({ type: "viewer:spawn", url, kind, label, ts: Date.now() });
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true, broadcast: true }));
            } catch (e) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: e?.message || "broadcast failed" }));
            }
        });
        return;
    }
    if (netRoutes.part4(req, res, { __dirname, _isBunRuntime, fs, mdns, path }) !== NEXT) return;   // /net/mdns
    if (assetsRoutes.part1(req, res, { __dirname, _bestHost, _DELEGATE_PREFIXES, _dirStats, _ensureSquad, _freeBytesAt, _isTrustedReq, _moveDirContents, _probeGpu, _selfCaps, _selfId, _selfLanIps, applyDiscovery, assetDiscovery, assetHeights, assetIngest, assetLibraryBridge, assetMigrate, assetSync, ENGINE_ROOT, externalAssetsDir, fs, haBridge, kaggleBridge, live, mdns, mpAiBrain, mpChess, mpOgre, os, path, peerIdentity, players, PORT, promoteAssetToAvatar, pushPsLog, readVbConfig, sampleCpuPct, sendFile, sendJson, sharedOgre, sheetsBridge, syncRoot, updateManifest, vmBridge, writeVbConfig }) !== NEXT) return;   // /ha/verified-call
    if (apiRoutes.part1(req, res, { applyBombDamage, FRAME_MAX_BYTES, FRAME_MAX_HEIGHT, FRAME_MAX_WIDTH, FRAME_TTL_MS, getFrameLines, getMultiplayerStateLines, getMultiplayerStateSnapshot, live, loadLevel }) !== NEXT) return;   // /api/multiplayer/state and the 11 after it
    if (demosRoutes.part1(req, res, { ENGINE_ROOT, fs, path }) !== NEXT) return;   // /demos/list

    // ---------------------------------------------------------------
    // v1952 — /thead/list enumerates head/torso models in THead/ (.glb/.gltf/.vrm). HEAD mode uses these;
    // if empty, the front-end falls back to the built-in default wireframe head (/thead.html).
    if (req.method === "GET" && req.url === "/thead/list") {
        const dir = path.join(ENGINE_ROOT, "THead");
        const out = [];
        try {
            for (const f of fs.readdirSync(dir)) {
                if (/\.(glb|gltf|vrm)$/i.test(f)) out.push({ file: f, url: "/THead/" + f });
            }
        } catch {}
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-cache" });
        res.end(JSON.stringify({ models: out, default: "/thead.html", hasModels: out.length > 0 }));
        return;
    }

    // /demos_code/list — enumerate the engine's demos_code/ folder for
    if (req.method === "GET" && req.url === "/demos_code/list") {
        const dir = path.join(ENGINE_ROOT, "demos_code");
        const out = [];
        try {
            const files = fs.readdirSync(dir).filter(f => f.endsWith(".js"));
            files.sort();
            for (const f of files) {
                out.push({ file: f });
            }
        } catch {
            // demos_code/ doesn't exist — return empty list
        }
        res.writeHead(200, {
            "Content-Type": "application/json",
            "Cache-Control": "no-cache",
        });
        res.end(JSON.stringify(out));
        return;
    }
    if (variantsRoutes.part1(req, res, { readVariantsFile, writeVariantsFile }) !== NEXT) return;   // /variants/list and the 3 after it

    // ---------------------------------------------------------------
    // Round 97 — KPopListener bridge. The browser engine can't write
    // to Windows named pipes directly, so the bridge serves as a
    // local relay: POST /kpop/toast with a JSON body, bridge writes
    // it to \\.\pipe\KPopListenerPipe where the v9.3+ PowerShell
    // listener (KPopListener.ps1) is reading.
    //
    // GET  /kpop/status    → { running: bool, pipe: string }
    //                        Best-effort probe: checks for the v9
    //                        sentinel file at %TEMP%/KPopListener/
    //                        Listener_Alive.txt — if present and
    //                        fresh (<10s), listener is up.
    //
    // POST /kpop/toast     body matches v9.3's Process-Json:
    //                        {
    //                          "Title":   "string",       (required)
    //                          "Message": "string",       (required)
    //                          "ToastType": "Info|Success|Warning|Error",
    //                          "Progress": -1            (or 0..100)
    //                        }
    //                      Listener also accepts "Command":"STOP" for
    //                      graceful shutdown. Anything else in the
    //                      payload is forwarded verbatim — future
    //                      versions of KPopListener may consume more
    //                      fields (HeroImage, Button1Text, etc.) and
    //                      the bridge doesn't need to know about them.
    //
    // Response codes:
    //   200 — toast written to pipe
    //   400 — bad JSON / missing required fields
    //   503 — pipe unreachable (KPopListener not running)
    // ---------------------------------------------------------------
    // v752 — cross-platform IPC. Windows uses the named pipe; Mac/Linux
    // use a Unix domain socket at /tmp/KPopListenerPipe.sock (where the
    // cross-platform Python listener listens). net.connect(string) auto-
    // dispatches: pipe on Windows, Unix socket on POSIX.
    const KPOP_PIPE = process.platform === "win32"
        ? "\\\\.\\pipe\\KPopListenerPipe"
        : "/tmp/KPopListenerPipe.sock";
    if (kpopRoutes.part1(req, res, { broadcastAll, discordVoice, ENGINE_ROOT, fs, haSpeak, KPOP_PIPE, KPOP_SENTINEL, kpopPipeConnect, kpopPolicy, kpopQueuePush, kpopQueueSave, live, path, sendJson }) !== NEXT) return;   // /kpop/policy and the 11 after it

    // ===================================================================
    // Round 277 — ASSET PIPELINE (TripoSR / cuda_voxelizer / MeshToVox)
    //
    // Three endpoints + a static-serve. The pipeline is:
    //   1. (optional) /asset-pipeline/comfy-generate POSTS a TripoSR
    //      workflow JSON to a local ComfyUI server, polls /history
    //      until it sees output, returns the produced mesh path.
    //   2. /asset-pipeline/voxelize-mesh takes a .obj/.glb file from
    //      a local path OR uploaded body and spawns cuda_voxelizer.exe
    //      (or MeshToVox fallback) to produce a .vox.
    //   3. /asset-pipeline/vox/:filename serves the resulting .vox
    //      back to the engine for the importer to stamp into the world.
    //
    // Config: looks for asset-pipeline-config.json in ENGINE_ROOT with:
    //   {
    //     "comfyUrl":          "http://127.0.0.1:8188",
    //     "cudaVoxelizerExe":  "C:/tools/cuda_voxelizer.exe",
    //     "meshToVoxExe":      "C:/tools/mesh_to_vox.exe",
    //     "voxOutDir":         "C:/VoxelBAK/asset_pipeline_out",
    //     "defaultDim":        128
    //   }
    // Any missing tool gracefully falls through to the next option;
    // the response includes which tool was used + the .vox URL.
    // ===================================================================

    function _loadAssetPipelineConfig() {
        // Round 278 — delegate to the module-scope cached loader so
        // discovery + version probing only run once per config change.
        return _assetPipelineConfig();
    }

    // Filename safety: only allow our generated names through the
    // static-serve. Pattern: vox_<digits>_<alnum>.vox
    function _isSafeVoxName(s) {
        return /^vox_\d+_[a-z0-9]+\.vox$/.test(s);
    }
    if (assetPipelineRoutes.part1(req, res, { _assetPipelineConfig, _assetPipelineToolStatus, _loadAssetPipelineConfig, fs, path }) !== NEXT) return;   // /asset-pipeline/voxelize-mesh and the 1 after it

    // ===================================================================
    // v1153 — GET /deps/check — probe key SYSTEM dependencies cross-platform (does
    // the command run at all? ENOENT = missing). Reports present/version + how to
    // install (Windows = an /install/exec catalog id; Mac/Linux = the one-liner).
    if (req.method === "GET" && req.url.split("?")[0] === "/deps/check") {
        const { execFile } = require("child_process");
        const DEPS = [
            { id: "ffmpeg", name: "ffmpeg", why: "RTSP camera feeds (the Cameras tab transcodes rtsp\u2192mjpeg) + audio/video", cmd: "ffmpeg", args: ["-version"], installId: "tool-ffmpeg", mac: "brew install ffmpeg", linux: "sudo apt install -y ffmpeg" },
            { id: "git", name: "Git", why: "cloning model repos + custom nodes", cmd: "git", args: ["--version"], installId: "tool-git", mac: "brew install git", linux: "sudo apt install -y git" },
            { id: "ollama", name: "Ollama", why: "local LLM brain (offline chat, lore, narration)", cmd: "ollama", args: ["--version"], installId: "tool-ollama", mac: "brew install ollama", linux: "curl -fsSL https://ollama.com/install.sh | sh" },
        ];
        let pending = DEPS.length;
        const out = new Array(DEPS.length);
        const send = () => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, platform: process.platform, deps: out })); };
        if (!pending) return send();
        DEPS.forEach((d, i) => {
            let done = false;
            const finish = (present, ver) => { if (done) return; done = true; out[i] = { id: d.id, name: d.name, why: d.why, present, version: present ? (ver || null) : null, installId: d.installId || null, mac: d.mac || null, linux: d.linux || null }; if (--pending === 0) send(); };
            try {
                execFile(d.cmd, d.args, { timeout: 5000, windowsHide: true }, (err, so, se) => {
                    const notFound = err && (err.code === "ENOENT" || /not found|not recognized|cannot find/i.test(String((err && err.message) || "")));
                    const present = !notFound;
                    const ver = present ? (String(so || se || "").split("\n")[0] || "").trim().slice(0, 70) : null;
                    finish(present, ver);
                });
            } catch (e) { finish(false, null); }
        });
        return;
    }
    if (installRoutes.part1(req, res, { __dirname, _applyTrellisPatch, _comfyRoot, _macosVersion, _TRELLIS_PATCHES, loadInstallCatalog }) !== NEXT) return;   // /install/uninstall and the 2 after it

    // v1594 — POST /ollama/pull {model}: one-click pull of a recommended model tag. Streams Ollama's
    // /api/pull NDJSON progress straight back to the panel so it can show a live status/percent.
    if (req.method === "POST" && req.url === "/ollama/pull") {
        readJson(async (d) => {
            const model = ((d && d.model) || "").trim();
            if (!model || !/^[A-Za-z0-9._:\/-]+$/.test(model)) { sendJson({ ok: false, error: "bad model tag" }); return; }
            let rr;
            try {
                rr = await fetch(_ollamaBase() + "/api/pull", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model, stream: true }) });
            } catch (e) { sendJson({ ok: false, error: "ollama unreachable: " + String(e && (e.message || e)) }); return; }
            if (!rr.ok || !rr.body) { sendJson({ ok: false, error: "ollama /api/pull HTTP " + rr.status }); return; }
            res.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-cache" });
            try {
                const reader = rr.body.getReader();
                for (;;) { const { done, value } = await reader.read(); if (done) break; res.write(Buffer.from(value)); }
            } catch (e) { try { res.write(JSON.stringify({ error: String(e && (e.message || e)) }) + "\n"); } catch {} }
            res.end();
        });
        return;
    }
    if (installRoutes.part2(req, res, { _checkInstallItem, _comfyRoot, _dirSize, _isRemoteReq, _pipSet, _sizeCache, _sizeTargetPath, fs, INSTALL_CATALOG_PATH, live, loadInstallCatalog, sendJson }) !== NEXT) return;   // /install/fsr-caches and the 4 after it
    if (assetPipelineRoutes.part2(req, res, { _assetPipelineConfig, _assetPipelineToolStatus, _isSafeVoxName, _loadAssetPipelineConfig, _spawnMeshTool, fs, path }) !== NEXT) return;   // /asset-pipeline/ultrashape-refine and the 5 after it

    // ===== v561 — generated-mesh pull for the VBA D3D11 engine ==============
    // The image→3D tools write .glb/.obj/.ply into meshOutDir (default
    // <comfyRoot>/ComfyUI/output). These two endpoints let the Excel engine
    // discover + download the freshest one, then run World_PlaceGLBAsMesh.
    //
    //   GET /asset-pipeline/latest-mesh           → {ok,file,bytes,mtime,ext,url}
    //   GET /asset-pipeline/mesh?file=<basename>  → the raw mesh bytes
    // ----------------------------------------------------------------------
    function _meshOutDir() {
        const cfg = _loadAssetPipelineConfig();
        return cfg.meshOutDir || path.join(_comfyRoot(), "ComfyUI", "output");
    }
    function _isSafeMeshName(s) {
        return typeof s === "string" && /^[A-Za-z0-9._-]+\.(glb|obj|ply)$/i.test(s) && !s.includes("..");
    }
    function _newestMesh(dir) {
        let best = null;
        let entries = [];
        try { entries = fs.readdirSync(dir); } catch { return null; }
        for (const name of entries) {
            if (!_isSafeMeshName(name)) continue;
            let st; try { st = fs.statSync(path.join(dir, name)); } catch { continue; }
            if (!st.isFile()) continue;
            if (!best || st.mtimeMs > best.mtimeMs) best = { name, bytes: st.size, mtimeMs: st.mtimeMs };
        }
        return best;
    }
    if (assetPipelineRoutes.part3(req, res, { _isSafeMeshName, _loadAssetPipelineConfig, _meshOutDir, _newestMesh, fs, path }) !== NEXT) return;   // /asset-pipeline/latest-mesh and the 2 after it
    if (kpopRoutes.part2(req, res, { __dirname, ENGINE_ROOT, fs, isPidAlive, live, os, path, psLogBuffer, pushPsLog, readJson, sendJson }) !== NEXT) return;   // /kpop/minimize and the 4 after it
    if (diffuserRoutes.part1(req, res, { fs, isPidAlive, live, path }) !== NEXT) return;   // /diffuser/config
    if (launchRoutes.part1(req, res, { PORT }) !== NEXT) return;   // /launch/window
    if (shieldRoutes.part1(req, res, { fs, geminiCommentator, path, sendJson }) !== NEXT) return;   // /shield/screenshot and the 5 after it
    if (rokuRoutes.part1(req, res, { __dirname, fs, path, rokuTv }) !== NEXT) return;   // /roku/exec and the 3 after it

    // v1161 — LedFx proxy (the browser can't reach LedFx's :8888 cross-origin).
    //   GET  /ledfx/scenes?base=   -> <base>/api/scenes (list)
    //   POST /ledfx/scene {base,id} -> activate a scene
    if (req.method === "GET" && req.url.startsWith("/ledfx/scenes")) {
        const base = (new URL(req.url, "http://x").searchParams.get("base") || "http://localhost:8888").trim().replace(/\/+$/, "");
        const lib = require(base.toLowerCase().startsWith("https") ? "https" : "http");
        try {
            const up = lib.get(base + "/api/scenes", (cr) => { let d = ""; cr.on("data", c => { d += c; if (d.length > 200000) cr.destroy(); }); cr.on("end", () => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, base, raw: d })); }); });
            up.on("error", (e) => { if (!res.headersSent) { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "LedFx unreachable at " + base + ": " + e.message })); } });
            up.setTimeout(5000, () => { try { up.destroy(); } catch {} });
        } catch (e) { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); }
        return;
    }
    if (req.method === "POST" && req.url === "/ledfx/scene") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", () => {
            let j; try { j = JSON.parse(body || "{}"); } catch { res.writeHead(400); res.end('{"ok":false,"error":"bad JSON"}'); return; }
            const base = String(j.base || "http://localhost:8888").replace(/\/+$/, "");
            const id = String(j.id || "");
            if (!id) { res.writeHead(400); res.end('{"ok":false,"error":"scene id required"}'); return; }
            const lib = require(base.toLowerCase().startsWith("https") ? "https" : "http");
            const payload = JSON.stringify({ id, action: "activate" });
            try {
                const u = new URL(base + "/api/scenes");
                const rq = lib.request({ host: u.hostname, port: u.port || (u.protocol === "https:" ? 443 : 80), path: u.pathname, method: "PUT", timeout: 5000, headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) } }, (cr) => { let d = ""; cr.on("data", c => d += c); cr.on("end", () => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: cr.statusCode < 400, status: cr.statusCode })); }); });
                rq.on("error", (e) => { if (!res.headersSent) { res.writeHead(502); res.end(JSON.stringify({ ok: false, error: e.message })); } });
                rq.on("timeout", () => { try { rq.destroy(); } catch {} });
                rq.write(payload); rq.end();
            } catch (e) { res.writeHead(502); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); }
        });
        return;
    }
    if (rokuRoutes.part2(req, res, { rokuTv, sendJson }) !== NEXT) return;   // /roku/discover
    if (twitchRoutes.part1(req, res, { __dirname, _readWebhookFromCredentials, broadcastAll, broadcastDebug, fs, live, path, twitchClient, twitchEventSub }) !== NEXT) return;   // /twitch/connect and the 5 after it
    if (shieldRoutes.part2(req, res, { __dirname, fs, path }) !== NEXT) return;   // /shield/notifications and the 2 after it
    // v710 — Discord webhook config + test endpoints. Reads/writes the
    // DISCORD_WEBHOOK_URL=... line in "KPop Listener/Credentials.bas"
    // (same file KPopListener.ps1's v709 import block reads from). Test
    // endpoint POSTs a sample embed to either the typed URL or the saved
    // one. Both are designed for LAN-only use — same auth assumptions as
    // /shield/notifications.
    //
    // The Credentials.bas path resolves UPWARD from ai-bridge/ to the
    // "KPop Listener" sibling directory.
    function _credentialsPath() {
        const candidates = [
            path.join(__dirname, "..", "..", "KPop Listener", "Credentials.bas"),
            path.join(__dirname, "..", "KPop Listener", "Credentials.bas"),
            path.join(__dirname, "..", "..", "..", "KPop Listener", "Credentials.bas"),
        ];
        for (const c of candidates) {
            try { if (fs.existsSync(path.dirname(c))) return c; } catch {}
        }
        // Fallback: create alongside ai-bridge if KPop Listener dir not found
        return path.join(__dirname, "Credentials.bas");
    }
    function _readWebhookFromCredentials() {
        try {
            const p = _credentialsPath();
            if (!fs.existsSync(p)) return null;
            const txt = fs.readFileSync(p, "utf8");
            const m = txt.match(/^\s*DISCORD_WEBHOOK_URL\s*=\s*(.+?)\s*$/m);
            return m ? m[1].trim() : null;
        } catch { return null; }
    }
    function _writeWebhookToCredentials(url) {
        const p = _credentialsPath();
        let txt = "";
        try { if (fs.existsSync(p)) txt = fs.readFileSync(p, "utf8"); } catch {}
        // Strip any existing DISCORD_WEBHOOK_URL line, then append (or
        // remove entirely if url is null)
        const lines = txt.split(/\r?\n/).filter(l => !/^\s*DISCORD_WEBHOOK_URL\s*=/.test(l));
        if (url) lines.push("DISCORD_WEBHOOK_URL=" + url);
        // Strip trailing empties
        while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
        const out = lines.join("\r\n") + (lines.length ? "\r\n" : "");
        fs.writeFileSync(p, out, "utf8");
        return p;
    }
    if (haRoutes.part2(req, res, { _solar, fs, HA_CAST_FILE, HA_SPEAKER_FILE, haBridge, haCast, haCastCfg, haSolar, haSpeak, haSpeakerCfg }) !== NEXT) return;   // /ha/solar and the 12 after it
    // v1404 — phone-cam (IP Webcam app) proxy: snapshot + MJPEG stream + config.
    if (req.method === "GET" && req.url.split("?")[0] === "/phonecam/snapshot") { phonecamBridge.snapshot(res); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/phonecam/stream")   { phonecamBridge.stream(res); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/phonecam/status")   { res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(phonecamBridge.status())); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/phonecam/config") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", () => { let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {} const next = {}; if (typeof j.url === "string") next.url = j.url.trim(); const cfg = phonecamBridge.setConfig(next); res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, config: cfg })); });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }

    // v1062 — Fallout 4 (Pip-Boy Companion App protocol) endpoints.
    if (req.method === "GET" && req.url.split("?")[0] === "/fallout/state") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify(falloutBridge.getState()));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/fallout/status") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify(falloutBridge.status()));
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/fallout/config") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            const next = {};
            if (typeof j.enabled === "boolean") next.enabled = j.enabled;
            if (typeof j.host === "string") next.host = j.host.trim() || "auto";
            if (typeof j.autoDetect === "boolean") next.autoDetect = j.autoDetect;
            const cfg = falloutBridge.setConfig(next);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, config: cfg, status: falloutBridge.status() }));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    // v1063 — Starfield (SFSE Console API) endpoints.
    if (req.method === "GET" && req.url.split("?")[0] === "/starfield/state") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify(starfieldBridge.getState()));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/starfield/status") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify(starfieldBridge.status()));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/starfield/detect") {
        starfieldBridge.detect().then(j => { res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(j)); }).catch(e => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) })); });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/starfield/config") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            const next = {};
            if (typeof j.enabled === "boolean") next.enabled = j.enabled;
            if (typeof j.host === "string") next.host = j.host;
            if (Number.isFinite(j.port)) next.port = j.port;
            const cfg = starfieldBridge.setConfig(next);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, config: cfg, status: starfieldBridge.status() }));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/starfield/command") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", async () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            if (!starfieldBridge.getConfig().enabled) { res.writeHead(403, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "starfield connector disabled" })); }
            if (!j.command) { res.writeHead(400, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "command required" })); }
            try { const text = await starfieldBridge.command(j.command); res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, text })); }
            catch (e) { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e.message || e) })); }
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    // v1244 — X4: Foundations endpoints (dual-mode connector).
    if (req.method === "GET" && req.url.split("?")[0] === "/x4/state") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify(x4Bridge.getState()));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/x4/status") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify(x4Bridge.status()));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/x4/detect") {
        x4Bridge.detect().then(j => { res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(j)); }).catch(e => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) })); });
        return;
    }
    // push ingest: the in-game X4 extension (via djfhe_http) POSTs its snapshot here.
    if (req.method === "POST" && req.url.split("?")[0] === "/x4/state") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 512 * 1024) req.destroy(); });
        req.on("end", () => {
            if (!x4Bridge.getConfig().enabled) { res.writeHead(403, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "x4 connector disabled" })); }
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch (e) { res.writeHead(400, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "bad json" })); }
            const ok = x4Bridge.ingest(j);
            res.writeHead(ok ? 200 : 500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok }));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/x4/config") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            const next = {};
            if (typeof j.enabled === "boolean") next.enabled = j.enabled;
            if (j.mode === "push" || j.mode === "poll") next.mode = j.mode;
            if (typeof j.pollUrl === "string") next.pollUrl = j.pollUrl;
            if (Number.isFinite(j.pollMs)) next.pollMs = j.pollMs;
            const cfg = x4Bridge.setConfig(next);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, config: cfg, status: x4Bridge.status() }));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    // v1247 — EVE Online (ESI + SSO) endpoints.
    if (req.method === "GET" && req.url.split("?")[0] === "/eve/state") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify(eveBridge.getState()));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/eve/status") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify(eveBridge.status()));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/eve/detect") {
        eveBridge.detect().then(j => { res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(j)); }).catch(e => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) })); });
        return;
    }
    // SSO: redirect the browser to EVE's login (needs clientId/secret configured first).
    if (req.method === "GET" && req.url.split("?")[0] === "/eve/login") {
        try { const url = eveBridge.authUrl(); res.writeHead(302, { "Location": url }); res.end(); }
        catch (e) { res.writeHead(500, { "Content-Type": "text/plain" }); res.end("eve login error: " + (e && e.message || e)); }
        return;
    }
    // SSO callback: exchange the code, store the refresh token, bounce to the view.
    if (req.method === "GET" && req.url.split("?")[0] === "/eve/callback") {
        const q = new URL(req.url, "http://x").searchParams;
        const code = q.get("code"), st = q.get("state");
        if (!code) { res.writeHead(400, { "Content-Type": "text/plain" }); return res.end("missing code"); }
        eveBridge.handleCallback(code, st)
            .then(() => { res.writeHead(302, { "Location": "/eve.html" }); res.end(); })
            .catch(e => { res.writeHead(500, { "Content-Type": "text/plain" }); res.end("eve auth failed: " + (e && e.message || e)); });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/eve/config") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            const cfg = eveBridge.setConfig(j);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, config: cfg, status: eveBridge.status() }));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    // v1248 — Skyrim (PapyrusUtil JSON file) endpoints.
    if (req.method === "GET" && req.url.split("?")[0] === "/skyrim/state") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify(skyrimBridge.getState()));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/skyrim/status") {
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify(skyrimBridge.status()));
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/skyrim/detect") {
        skyrimBridge.detect().then(j => { res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(j)); }).catch(e => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) })); });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/skyrim/config") {
        let body = ""; req.on("data", c => body += c);
        req.on("end", () => {
            let j = {}; try { j = body ? JSON.parse(body) : {}; } catch {}
            const cfg = skyrimBridge.setConfig(j);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, config: cfg, status: skyrimBridge.status() }));
        });
        req.on("error", () => { res.writeHead(500); res.end("error"); });
        return;
    }
    if (procRoutes.part1(req, res, { processBridge }) !== NEXT) return;   // /proc/list and the 4 after it
    // v1059 — voice control. HA Assist (or anything) POSTs a command keyword here;
    // the bridge broadcasts it to the engine clients, which map it to an action
    // (same vocabulary as the Twitch chat commands). See HomeAssistant/VOICE_CONTROL.md.
    if (req.method === "POST" && req.url === "/voice/command") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 2048) req.destroy(); });
        req.on("end", () => {
            let j = {}; try { j = JSON.parse(body || "{}"); } catch {}
            const cmd = String(j.command || j.cmd || "").toLowerCase().trim();
            const args = String(j.args || "").toLowerCase().trim();
            if (!cmd) { res.writeHead(400, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ ok: false, error: "no command" })); }
            _lastVoice = { cmd, args, ts: Date.now() };
            let reached = 0; try { reached = broadcastAll({ type: "voice:command", cmd, args }); } catch {}
            res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, cmd, args, clients: (typeof reached === "number" ? reached : undefined) }));
        });
        return;
    }
    if (req.method === "GET" && req.url === "/voice/last") {
        res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(_lastVoice || {})); return;
    }
    if (discordRoutes.part1(req, res, { _readWebhookFromCredentials, _writeWebhookToCredentials, http, https }) !== NEXT) return;   // /discord/post and the 4 after it
    if (diffuserRoutes.part2(req, res, { diffuserLogBuffer, fs, isPidAlive, live, path, pushDiffuserLog }) !== NEXT) return;   // /diffuser/launch and the 4 after it

    // ---------------------------------------------------------------
    // Round 181 — ComfyUI spawn endpoints. Mirrors the diffuser auto-
    // start pattern: probe → if installed but not running, launch.
    //
    // POST /comfyui/launch  body: { installPath?: "C:\\path\\to\\ComfyUI_windows_portable" }
    //                       (path defaults to env COMFYUI_INSTALL_PATH or the canonical
    //                        VoxelBAK location); spawns run_nvidia_gpu.bat with stdio
    //                        captured. No-op if already running.
    // POST /comfyui/stop    → kills the tracked PID tree
    // GET  /comfyui/state   → { running, pid, installPath, installed: bool }
    // GET  /comfyui/log     → captured stdout/stderr ring (only what we saw)
    // GET  /comfyui/log/tail?n=200  → reads ComfyUI/user/comfyui.log from disk
    //                                 (canonical, complete log — primary source
    //                                 when the Trellis step fails).
    //
    // "installed" is determined by checking for run_nvidia_gpu.bat in the
    // candidate paths. If nothing matches, the engine's auto-start is a
    // no-op — user is running without ComfyUI and that's fine.
    // ---------------------------------------------------------------
    const _comfyuiCandidates = () => {
        const fromEnv = process.env.COMFYUI_INSTALL_PATH;
        const home    = process.env.USERPROFILE || process.env.HOME || "";
        return [
            fromEnv,
            "C:\\VoxelBAK\\ComfyUI_windows_portable",
            "C:\\ComfyUI_windows_portable",
            path.join(home, "ComfyUI_windows_portable"),
            path.join(home, "Documents", "ComfyUI_windows_portable"),
        ].filter(Boolean);
    };
    const _resolveComfyuiInstall = (override, mode) => {
        const candidates = override ? [override, ..._comfyuiCandidates()] : _comfyuiCandidates();
        for (const root of candidates) {
            try {
                const batGpu = path.join(root, "run_nvidia_gpu.bat");
                const batCpu = path.join(root, "run_cpu.bat");
                // mode "cpu" forces run_cpu.bat (for GPU-less / weak-GPU workstations);
                // default prefers the GPU launcher, falling back to CPU.
                if (mode === "cpu") { if (fs.existsSync(batCpu)) return { root, bat: batCpu, kind: "cpu" }; if (fs.existsSync(batGpu)) return { root, bat: batGpu, kind: "gpu" }; continue; }
                if (fs.existsSync(batGpu)) return { root, bat: batGpu, kind: "gpu" };
                if (fs.existsSync(batCpu)) return { root, bat: batCpu, kind: "cpu" };
            } catch {}
        }
        return null;
    };
    if (comfyuiRoutes.part1(req, res, { _comfyuiCandidates, _comfyuiHost, _resolveComfyuiInstall, comfyuiLogBuffer, httpJson, isPidAlive, live, pushComfyuiLog }) !== NEXT) return;   // /comfyui/queue and the 5 after it

    // v715 — ComfyUI mesh-gen API.
    //
    // The bridge can submit image-to-mesh jobs against the user's local
    // ComfyUI instance using workflow templates stored in the
    // ai-bridge/comfyui-workflows/ folder. The workflows themselves are
    // EXPORTED BY THE USER from ComfyUI (Save → API Format) — we don't
    // ship them because the available custom nodes vary per install
    // (ComfyUI-3D-Pack vs ComfyUI-Trellis vs your own combination).
    //
    // Endpoints:
    //   GET    /comfyui/mesh-gen/workflows
    //                       → list .json files in comfyui-workflows/
    //   POST   /comfyui/mesh-gen
    //                       {workflow: "trellis2", image: <data:image/...>}
    //                       → uploads image, submits patched workflow
    //                       → returns {ok, promptId}
    //   GET    /comfyui/mesh-gen/:promptId
    //                       → polls ComfyUI /history/<id>
    //                       → returns {ok, done, outputs: [{filename,subfolder,type,url}]}
    //
    // ComfyUI's default port is 8188. Override via $env:COMFYUI_PORT.
    function _comfyuiHost() {
        return { host: "127.0.0.1", port: parseInt(process.env.COMFYUI_PORT, 10) || 8188 };
    }
    function _workflowsDir() {
        return path.join(__dirname, "comfyui-workflows");
    }
    function _readWorkflow(name) {
        const dir = _workflowsDir();
        const safe = String(name).replace(/[^a-z0-9_\-]/gi, "");
        if (!safe) return null;
        const p = path.join(dir, safe + ".json");
        if (!fs.existsSync(p)) return null;
        try { return JSON.parse(fs.readFileSync(p, "utf8")); }
        catch { return null; }
    }
    if (comfyuiRoutes.part2(req, res, { _comfyuiHost, _readWorkflow, _workflowsDir, fs }) !== NEXT) return;   // /comfyui/mesh-gen/workflows and the 2 after it

    // ── v915 — ComfyUI audio-gen API (local text → audio) ──────────
    // Mirrors mesh-gen but the input is a text PROMPT, not an image.
    // Workflows live in ai-bridge/comfyui-audio-workflows/ (export from
    // ComfyUI in API format). Put the token __PROMPT__ in the text node;
    // it's replaced with the caller's prompt at submit time.
    //   GET  /comfyui/audio-gen/workflows
    //   POST /comfyui/audio-gen            { workflow, prompt }
    //   GET  /comfyui/audio-gen/:promptId  → status + outputs
    function _audioWorkflowsDir() {
        return path.join(__dirname, "comfyui-audio-workflows");
    }
    if (comfyuiRoutes.part3(req, res, { _audioWorkflowsDir, _comfyuiHost, _resolveComfyuiInstall, fs, live, path }) !== NEXT) return;   // /comfyui/audio-gen/workflows and the 4 after it
    if (spectatorRoutes.part1(req, res, { JSONH, live, sendJson }) !== NEXT) return;   // /spectator/fullshot and the 3 after it
    if (aiRoutes.part1(req, res, { __dirname, _proxyCapabilityQueued, fs, geminiCommentator, generateAsset, generateCreature, path }) !== NEXT) return;   // /ai/creature and the 3 after it

    // v745 — download the disk-backed debug log. Returns NDJSON as text
    // so it can be grep'd / sent in bug reports. `?archive=1` returns
    // the rotated previous file (debug.log.1). Stats endpoint returns
    // current sizes + counts as JSON.
    if (req.url.startsWith("/debug/log") && req.method === "GET") {
        const u = new URL(req.url, "http://localhost");
        if (u.pathname === "/debug/log/stats") {
            let activeBytes = 0, archiveBytes = 0;
            try { activeBytes = fs.statSync(DEBUG_LOG_PATH).size; } catch {}
            try { archiveBytes = fs.statSync(DEBUG_LOG_ARCHIVE).size; } catch {}
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
                ok: true,
                ringSize: debugRing.length,
                ringMax: DEBUG_RING_MAX,
                activeBytes,
                archiveBytes,
                maxBytes: DEBUG_LOG_MAX_BYTES,
                activePath: "/debug/log",
                archivePath: "/debug/log?archive=1",
            }));
            return;
        }
        const archive = u.searchParams.get("archive") === "1";
        const filePath = archive ? DEBUG_LOG_ARCHIVE : DEBUG_LOG_PATH;
        try {
            const stat = fs.statSync(filePath);
            res.writeHead(200, {
                "Content-Type": "text/plain; charset=utf-8",
                "Content-Disposition": `inline; filename="${archive ? "debug.log.1" : "debug.log"}"`,
                "Content-Length": stat.size,
            });
            fs.createReadStream(filePath).pipe(res);
        } catch (e) {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: "log not found", path: filePath, detail: e.message }));
        }
        return;
    }
    if (aiRoutes.part2(req, res, { aiProviders, fs, geminiCommentator, os, path, readJson, sendJson }) !== NEXT) return;   // /ai/image-provider and the 4 after it
    if (req.url === "/mlx/catalog" && req.method === "GET") { sendJson(mlxInstallBridge.catalog()); return; }
    if (req.url.split("?")[0] === "/mlx/detect" && req.method === "GET") { const q = new URLSearchParams(req.url.split("?")[1] || ""); mlxInstallBridge.detect(q.get("base") || aiProviders.mlxConfig().baseUrl).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/mlx/install" && req.method === "POST") { readJson(d => mlxInstallBridge.install((d || {}).id).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v4038 -- Keith: "if we install it, can we also have an uninstall button?"
    if (req.url === "/mlx/uninstall" && req.method === "POST") { readJson(d => mlxInstallBridge.uninstall((d || {}).id).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v4037 -- pull the actual weights (not just the server), report the managed process's own lifecycle, and
    // let a person stop it early rather than waiting out the idle reaper. See mlxInstallBridge.js's own header.
    if (req.url === "/mlx/pull" && req.method === "POST") { readJson(d => mlxInstallBridge.pullModel((d || {}).model).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.url === "/mlx/status" && req.method === "GET") { sendJson(mlxInstallBridge.managedStatus()); return; }
    if (req.url === "/mlx/stop" && req.method === "POST") { sendJson(mlxInstallBridge.stopManaged("manual")); return; }
    // gputaskman.html's six routes (UNNUMBERED; see ai-bridge/gpuTaskManBridge.js for what each does and does not do). Only the fields named here are passed on from a request body.
    if (req.url === "/gputaskman/status" && req.method === "GET") { gpuTaskManBridge.detect().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/gputaskman/install" && req.method === "POST") { readJson(d => gpuTaskManBridge.install((d || {}).method).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.url === "/gputaskman/snapshot" && req.method === "POST") { readJson(d => gpuTaskManBridge.snapshot({ gpu: (d || {}).gpu }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.url === "/gputaskman/session" && req.method === "POST") { readJson(d => { d = d || {}; sendJson(gpuTaskManBridge.startSession({ model: d.model, base: d.base, numPredict: d.numPredict, settleMs: d.settleMs, unloadWhenDone: !!d.unloadWhenDone, sampleSeconds: d.sampleSeconds, sampleIntervalMs: d.sampleIntervalMs })); }); return; }
    if (req.url === "/gputaskman/watch" && req.method === "POST") { readJson(d => { d = d || {}; sendJson(gpuTaskManBridge.startWatch({ mode: d.mode, seconds: d.seconds, intervalMs: d.intervalMs, gpu: d.gpu, sizes: d.sizes, rounds: d.rounds, swarmSeconds: d.swarmSeconds })); }); return; }
    if (req.url.split("?")[0] === "/gputaskman/job" && req.method === "GET") { const q = new URLSearchParams(req.url.split("?")[1] || ""); sendJson(gpuTaskManBridge.jobStatus(q.get("id"))); return; }
    if (req.url === "/keepawake/status" && req.method === "GET") { sendJson(keepAwakeBridge.status()); return; }
    if (req.url === "/keepawake/config" && req.method === "POST") { readJson(d => sendJson(keepAwakeBridge.setEnabled(!!(d && d.enabled)))); return; }
    // 2026-12-25 -- any website open in the owner's browser could switch the terminal on and then type in it: it comes from this computer, which was all that was asked. Now its own pages only.
    if (req.url.startsWith("/terminal/") && !atHome(req)) { sendJson({ ok: false, error: "the terminal is worked from this bridge's own pages, opened as localhost or by this computer's address" }, 403); return; }
    if (req.url === "/terminal/status" && req.method === "GET") { sendJson(terminalBridge.status()); return; }
    if (req.url === "/terminal/config" && req.method === "POST") { readJson(d => { let r = { ok: true }; if (d && "enabled" in d) r = terminalBridge.setEnabled(!!d.enabled); if (d && "allowLan" in d) r = terminalBridge.setLanAllowed(!!d.allowLan); sendJson(Object.assign(r, terminalBridge.status())); }); return; }
    if (req.url === "/terminal/assets" && req.method === "GET") { sendJson(Object.assign({ ok: true }, terminalBridge.assetsStatus())); return; }
    if (req.url === "/terminal/assets/install" && req.method === "POST") { terminalBridge.assetsInstall().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/terminal/assets/uninstall" && req.method === "POST") { sendJson(terminalBridge.assetsUninstall()); return; }
    if (req.url === "/terminal/coreutils" && req.method === "GET") { terminalBridge.coreutilsStatus().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/terminal/coreutils/install" && req.method === "POST") { terminalBridge.coreutilsInstall().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (ffmpegRoutes.part1(req, res, { autoInstall, ffmpegStatic, go2rtcBridge, readJson, sendJson }) !== NEXT) return;   // /ffmpeg/status and the 4 after it
    if (req.url === "/go2rtc/status" && req.method === "GET") { go2rtcBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/go2rtc/streams" && req.method === "GET") { go2rtcBridge.streamsList(sendJson); return; }
    if (camRoutes.part1(req, res, { _camIsInternal, _camShareAllowed, _isRemoteReq, _isTrustedReq, _loadCamShares, _saveCamShares, go2rtcBridge, http, readJson, sendJson }) !== NEXT) return;   // /cam/shares and the 2 after it
    if (req.url === "/go2rtc/install" && req.method === "POST") { go2rtcBridge.install().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    // v1989 (pipeline item 6) — peer-distributed 3D generation support.
    // GET /comfy/peers            → probe every known peer's ComfyUI (:8188 /system_stats, 1.2s) and
    //                               return the reachable ones. The browser's AssetAcquisitionService
    //                               uses these as failover ComfyUI clients via the proxy below.
    // ALL /comfy/via/<host>/<p>   → same-origin streaming proxy to http://<host>:8188/<p>, so the
    //                               engine page can drive a PEER's ComfyUI without CORS. Host must be
    //                               a private/CGNAT address (LAN or NetBird/Tailscale mesh) — this is
    //                               a GPU-farm door for the fleet, not an open proxy.
    const _comfyHostOk = (h) => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|127\.)/.test(String(h || ""));
    // v1989 — Box3D WASM setup/test/config endpoints (drives the Box3D card in
    // servicesdash.html). The build itself is physics/box3d/build-box3d-wasm.sh —
    // these endpoints check prerequisites, run it, and stream its log, so the whole
    // "compile Box3D to WASM" step is a button instead of a terminal session.
    //   GET  /box3d/status  → prereqs (bash/git/emcc), artifact state, build state
    //   POST /box3d/build   → { tag? } spawn the build script (one at a time)
    //   GET  /box3d/log     → full build log ring (last 32 KB)
    // v2519 -- the tree as data. See ai-bridge/codemapBridge.js for why this is NOT a session replay: we have
    // no agent transcripts (claude.ai writes none), so what this maps is every session FLATTENED -- the vNNNN
    // markers this tree has carried in its comments for 2500 versions, used as the telemetry they accidentally
    // are. ?force=1 skips the 60s cache.
    //
    // v2857 -- MOVED OUT OF THE /box3d/ BLOCK, WHERE IT HAD NEVER ONCE RUN. This handler was nested inside
    // `if (req.url.split("?")[0].startsWith("/box3d/"))`, so it was only reachable by a request whose path began
    // /box3d/ -- and its own condition then demanded the path be exactly "/codemap". THOSE TWO CAN NEVER BOTH BE
    // TRUE. Every real GET /codemap fell past it to static file serving, found no file named "codemap", and 404'd.
    // codemap.html has therefore been broken since v2519, and render QA reported it as a 404 rather than as
    // "route missing", which is why it read as a content problem for that whole time.
    //
    // THIS IS THE "I MOVED IT AND ITS ASSUMPTIONS CAME WITH IT" LAW IN ITS PUREST FORM: the code is correct, the
    // BRACE it sits inside is not, and nothing about reading the handler tells you that. It is the same family as
    // the v2760 EDITING LAW (an insertion that landed inside a multi-line import) -- an edit placed by position
    // rather than by scope. Both compile. Both are silent.
    // /tv/* -- SweK to a TV through tvpipe (Apple TV / AirPlay, Chromecast / Google Cast): see ai-bridge/tvpipeBridge.js for every route and what it
    // refuses. Trusted callers only: each route puts something on somebody's television.
    // 2026-12-23 -- a name with an extension is a FILE and falls through to the static files: main.js imports tv/TVWall.js and tv/TVOverlay.js, and a
    // 404 from here stopped the whole engine page from starting.
    // 2026-12-30 -- /fly/*: /fly/peer/* is for the bridge of another SweK in the house, as /tv/peer/* below; /fly/visit/* is the owner's.
    if (/^\/fly\/(peer|visit)\/\w+$/.test(req.url.split("?")[0])) {
        const p = req.url.split("?")[0], what = p.split("/")[3], fail = (e) => sendJson({ ok: false, error: String((e && e.message) || e) });
        if (p.startsWith("/fly/peer/")) {
            if (!_flyPeerDoor.has(p) || !_tvPeerNear(req)) { sendJson({ ok: false, error: "only for another SweK on the same network" }, 403); return; }
            if (what === "hello" && req.method === "GET") { sendJson(flyVisits.hello()); return; }
            if (what === "ask" && req.method === "POST") { readJson((d) => sendJson(flyVisits.ask(d || {}, String(req.socket.remoteAddress || "").replace(/^::ffff:/, "")))); return; }
            const key = flyVisits.known(req.headers["x-swek-fly"], what); if (what === "stands" && req.method === "GET") { sendJson(key ? flyVisits.stands(key) : { ok: false, state: "unknown" }); return; }
            if (what === "recall" && req.method === "POST") { readJson(() => sendJson(key ? flyVisits.recall(key) : { ok: false, state: "unknown" })); return; } sendJson({ ok: false, error: "no such /fly/ route" }, 404); return;
        }
        if (!_isOwner(req)) { sendJson({ ok: false, error: "only the owner of this engine, with the page opened on its own computer or in its own network" }, 403); return; }
        if (req.method === "GET") { if (what === "around") { flyVisits.around().then(sendJson, fail); return; } if (what === "trip") { flyVisits.where().then(sendJson, fail); return; } if (what === "guests") { sendJson(flyVisits.guests()); return; } }
        if (req.method === "POST") { readJson((d) => { d = d || {}; const key = String(d.key || ""); if (what === "go") flyVisits.go(String(d.id || ""), d.party).then(sendJson, fail); else if (what === "home") flyVisits.home().then(sendJson, fail); else if (what === "back") sendJson(flyVisits.back(String(d.no || ""))); else if (what === "answer") sendJson(flyVisits.answer(key, d.yes === true)); else if (what === "take") sendJson(flyVisits.take(key)); else if (what === "done") sendJson(flyVisits.done(key, d.news)); else sendJson({ ok: false, error: "no such /fly/ route" }, 404); }); return; }
        sendJson({ ok: false, error: "no such /fly/ route" }, 404); return;
    }
    if (tvRoutes.part1(req, res, { _isOwner, _isTrustedReq, _tvPeerDoor, _tvPeerNear, readJson, sendJson, tvPeers, tvs, webLive }) !== NEXT) return;   // /tv/
    if (aiRoutes.part3(req, res, { _isTrustedReq, aiUsageBridge, sendJson }) !== NEXT) return;   // /ai/usage
    if (req.url.split("?")[0] === "/codemap" && req.method === "GET") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required" }); return; }
        try {
            const force = new URL(req.url, "http://x").searchParams.get("force") === "1";
            sendJson(codemapBridge.codemap(force));
        } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }); }
        return;
    }
    if (box3dRoutes.part1(req, res, { _box3dAnnounceArtifact, _box3dPrereqs, _box3dPullFromPeers, _box3dStamp, _box3dVersionNum, _box3dWriteStamp, _isTrustedReq, ENGINE_ROOT, fabric, fs, path, readJson, sendJson }) !== NEXT) return;   // /box3d/
    // v1989 — lazydocker-inspired unified services overview for servicesdash.html:
    // every AI/media service the engine cares about, in ONE poll — reachability,
    // latency, plus managed detail (go2rtc restarts/stderr tail) and host CPU/RAM.
    if (req.url === "/svc/overview" && req.method === "GET") {
        (async () => {
            const SVC = [
                { id: "ollama",      label: "Ollama",           port: 11434, path: "/api/tags",      open: "http://localhost:11434" },
                { id: "llamaserver", label: "llama-server",     port: 8080,  path: "/health",        open: "http://localhost:8080" },
                { id: "comfyui",     label: "ComfyUI",          port: 8188,  path: "/system_stats",  open: "http://localhost:8188" },
                { id: "diffuser",    label: "OllamaDiffuser",   port: 9000,  path: "/",              open: "http://localhost:9000" },
                { id: "go2rtc",      label: "go2rtc (cameras)", port: 1984,  path: "/api",           open: "http://localhost:1984" },
            ];
            const probe = (s) => new Promise((res) => {
                const t0 = Date.now();
                const rq = http.request({ host: "127.0.0.1", port: s.port, path: s.path, method: "GET", timeout: 1200 }, (resp) => {
                    resp.resume();
                    res({ ...s, up: resp.statusCode < 500, http: resp.statusCode, ms: Date.now() - t0 });
                });
                rq.on("timeout", () => { try { rq.destroy(); } catch {} res({ ...s, up: false, ms: Date.now() - t0 }); });
                rq.on("error", () => res({ ...s, up: false, ms: Date.now() - t0 }));
                rq.end();
            });
            const services = await Promise.all(SVC.map(probe));
            try {   // enrich go2rtc with managed-process detail (restarts, stderr tail, pid)
                const g = services.find(s => s.id === "go2rtc");
                const gs = go2rtcBridge.status();
                if (g && gs && gs.ok) { g.managedPid = gs.managedPid; g.restarts = gs.restarts; g.lastStderr = gs.lastStderr; g.autostart = gs.autostart; }
            } catch {}
            const cpus = os.cpus() || [];
            sendJson({
                ok: true, services,
                host: {
                    platform: process.platform,
                    cpuCount: cpus.length,
                    load1: (os.loadavg && os.loadavg()[0]) || 0,
                    memUsedPct: Math.round((1 - os.freemem() / os.totalmem()) * 100),
                    memFreeGB: +(os.freemem() / 1073741824).toFixed(1),
                    uptimeMin: Math.round(process.uptime() / 60),
                },
            });
        })().catch(e => sendJson({ ok: false, error: String(e && e.message || e) }));
        return;
    }
    if (req.url === "/comfy/peers" && req.method === "GET") {
        (async () => {
            const hosts = new Set();
            try { for (const u of assetSync.loadPeers()) { try { hosts.add(new URL(u).hostname); } catch {} } } catch {}
            try { for (const u of (assetDiscovery.discovered ? assetDiscovery.discovered() : [])) { try { hosts.add(new URL(u).hostname); } catch {} } } catch {}
            const probe = (host) => new Promise((res) => {
                if (!_comfyHostOk(host)) return res(null);
                const rq = http.request({ host, port: 8188, path: "/system_stats", method: "GET", timeout: 1200 }, (resp) => {
                    resp.resume();
                    res(resp.statusCode === 200 ? { host, name: host } : null);
                });
                rq.on("timeout", () => { try { rq.destroy(); } catch {} res(null); });
                rq.on("error", () => res(null));
                rq.end();
            });
            const results = (await Promise.all([...hosts].map(probe))).filter(Boolean);
            sendJson({ ok: true, peers: results });
        })().catch(e => sendJson({ ok: false, error: String(e && e.message || e) }));
        return;
    }
    if (req.url.startsWith("/comfy/via/")) {
        const rest = req.url.slice("/comfy/via/".length);
        const slash = rest.indexOf("/");
        const host = decodeURIComponent(slash === -1 ? rest : rest.slice(0, slash));
        const upPath = slash === -1 ? "/" : rest.slice(slash);
        if (!_comfyHostOk(host)) { sendJson({ ok: false, error: "peer host must be a LAN/mesh address" }, 403); return; }
        const preq = http.request({ host, port: 8188, path: upPath, method: req.method, headers: { "Content-Type": req.headers["content-type"] || "application/json" }, timeout: 25 * 60 * 1000 }, (pres) => {
            res.writeHead(pres.statusCode || 200, { "Content-Type": pres.headers["content-type"] || "application/octet-stream", "Cache-Control": "no-store" });
            pres.pipe(res);
        });
        preq.on("timeout", () => { try { preq.destroy(); } catch {} });
        preq.on("error", () => { try { res.writeHead(502, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "peer ComfyUI unreachable" })); } catch {} });
        req.on("close", () => { try { preq.destroy(); } catch {} });
        req.pipe(preq);
        return;
    }
    if (req.url === "/go2rtc/start" && req.method === "POST") { sendJson(go2rtcBridge.start()); return; }
    // v1897 — one-call self-heal: start go2rtc if installed-but-stopped; if missing, auto-install
    // (+ autoRun) when the global Auto-Install toggle is on, else report what's needed.
    if (req.url === "/go2rtc/ensure" && req.method === "POST") {
        (async () => {
            try {
                if (await go2rtcBridge.detectRunning()) { sendJson({ ok: true, alreadyRunning: true }); return; }
                if (go2rtcBridge.binPath()) { const r = go2rtcBridge.start(); sendJson({ ok: !!(r && r.ok !== false), started: true, start: r }); return; }
                const en = autoInstall.ensure("go2rtc");
                if (en && en.need) { sendJson({ ok: false, need: "go2rtc", error: "go2rtc isn't installed \u2014 turn on Auto-Install (Settings \u2192 Auto-Install), or install it from camera setup." }); return; }
                sendJson({ ok: true, installing: true });   // ensure kicked off install + autoRun
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        })();
        return;
    }
    if (req.url === "/go2rtc/stop" && req.method === "POST") { sendJson(go2rtcBridge.stop()); return; }
    // v1902 — restart go2rtc (stop + start). Needed after installing ffmpeg so the fresh child picks up
    // the augmented PATH and its ffmpeg: transcode sources resolve.
    if (req.url === "/go2rtc/restart" && req.method === "POST") {
        (async () => {
            try { go2rtcBridge.stop(); } catch {}
            await new Promise(r => setTimeout(r, 700));
            try { const s = go2rtcBridge.start(); sendJson(s && s.ok !== false ? { ok: true, restarted: true, start: s } : { ok: false, error: (s && s.error) || "start failed" }); }
            catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        })();
        return;
    }
    if (req.url === "/go2rtc/autostart" && req.method === "POST") { readJson(d => sendJson(go2rtcBridge.setAutostart(!!(d && d.on)))); return; }
    if (req.url === "/camera/webcam-autostart" && req.method === "GET") { sendJson(go2rtcBridge.webcamAutostart()); return; }
    if (req.url === "/camera/webcam-autostart" && req.method === "POST") { readJson(d => sendJson(go2rtcBridge.setWebcamAutostart(!!(d && d.on), d && d.device))); return; }
    if (req.url === "/go2rtc/config" && req.method === "GET") { sendJson(go2rtcBridge.readConfig()); return; }
    if (req.url === "/go2rtc/config" && req.method === "POST") { readJson(d => sendJson(go2rtcBridge.writeConfig(d || {}))); return; }
    if (req.url === "/go2rtc/add-stream" && req.method === "POST") { readJson(d => { try { sendJson(go2rtcBridge.addStream((d || {}).name, (d || {}).url)); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } }); return; }
    // v1960 — camera reachability probe: TCP-connect to a camera's host:port so the page can tell a
    // network/IP timeout apart from an auth/stream-path (DESCRIBE) error. Body: { url } or { host }.
    if (req.url === "/go2rtc/probe" && req.method === "POST") { readJson(d => { try { go2rtcBridge.probeCamera((d || {}).url || (d || {}).host, sendJson); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } }); return; }
    if (cameraRoutes.part2(req, res, { assetSync, autoInstall, go2rtcBridge, readJson, sendJson }) !== NEXT) return;   // /camera/expose-webcam and the 2 after it
    // v1210 — check / repair the bundled three.js viewer assets on demand.
    if (req.url === "/vendor/three/status" && req.method === "GET") { try { sendJson(ensureThree.status()); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    if (req.url === "/vendor/three/ensure" && req.method === "POST") { (async () => { try { sendJson(await ensureThree.ensure(true)); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } })(); return; }
    if (req.url === "/vendor/spark/status" && req.method === "GET") { try { sendJson(ensureSpark.status()); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    // POST = install-on-first-use. splat_viewer.html calls this itself when the module is absent, so the page
    // heals rather than telling the user to go run three shell commands.
    if (req.url === "/vendor/spark/ensure" && req.method === "POST") { (async () => { try { sendJson(await ensureSpark.ensure(false)); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } })(); return; }
    if (req.url === "/vendor/htmx/status" && req.method === "GET") { try { sendJson(ensureHtmx.status()); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    if (req.url === "/vendor/htmx/ensure" && req.method === "POST") { (async () => { try { sendJson(await ensureHtmx.ensure(true)); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } })(); return; }
    // v1944 — WASM proof-of-concept: portable SHA-256 .wasm run via Node WebAssembly (no Docker, no per-OS binary).
    if (req.url === "/wasm/status" && req.method === "GET") { try { sendJson(wasmDemoBridge.status()); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    if (req.url === "/wasm/sha256" && req.method === "POST") { readJson(d => { try { sendJson(wasmDemoBridge.demo((d && d.text) || "")); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } }); return; }
    // v1945 — WASM untrusted-code sandbox: run a caller-supplied (or bundled example) wasm module with
    // ZERO host access, a memory cap, and a hard timeout. The flagship WASM use case.
    if (req.url === "/wasm/sandbox/status" && req.method === "GET") { try { sendJson(wasmSandbox.status()); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    if (req.url === "/wasm/sandbox/examples" && req.method === "GET") { try { sendJson(wasmSandbox.examples()); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    if (req.url === "/wasm/sandbox/run" && req.method === "POST") {
        readJson(d => {
            (async () => {
                try {
                    d = d || {};
                    let b64 = d.wasmB64 || null;
                    if (!b64 && d.example) b64 = wasmSandbox.exampleWasmB64(d.example);
                    if (!b64) { sendJson({ ok: false, error: "no wasm supplied (pass wasmB64 or a known example id)" }); return; }
                    const r = await wasmSandbox.run(b64, { input: d.input | 0, timeoutMs: d.timeoutMs | 0, maxPages: d.maxPages | 0 });
                    sendJson(r);
                } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }); }
            })();
        });
        return;
    }
    // v1946 — untrusted JAVASCRIPT sandbox via QuickJS-in-WASM.
    if (req.url === "/wasm/js/status" && req.method === "GET") { try { sendJson(wasmJsSandbox.status()); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    if (req.url === "/wasm/js/run" && req.method === "POST") {
        readJson(d => {
            (async () => {
                try { d = d || {}; sendJson(await wasmJsSandbox.run(String(d.code || ""), { memBytes: d.memBytes | 0, timeoutMs: d.timeoutMs | 0 })); }
                catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }); }
            })();
        });
        return;
    }
    // v1954 — fabric showpiece routes: identity + compute + run-on-peer + shared blackboard.
    // v2290 -- MESH FORK-BOMB FIX. livePeers() probes every peer's /fabric/whoami?probe=1; a probe returns
    // identity ONLY and never calls livePeers(), so the mesh walk stops at depth 1 instead of fanning out
    // N -> N^2 -> ... and exhausting the ephemeral port pool (which starved even the local browser and gave
    // ERR_CONNECTION_REFUSED). A plain (non-probe) hit still enriches with the live-peer list, now 30s-cached.
    if (req.method === "GET" && req.url.split("?")[0] === "/fabric/whoami") {
        // 2026-12-24 -- `doing`, the block /fingerprint publishes, comes with it: a fingerprint costs this box half a
        // second of its one thread to compute, and what a box is running is asked for every few seconds.
        const probe = /[?&]probe=1(&|$)/.test(req.url);
        (async () => { try { const { activityOf } = await import("../tools/roundhouse/activity.mjs"), me = Object.assign({ ok: true }, fabric.identity(), { version: _currentVersion(), doing: activityOf(globalThis.__swekActiveRun || require("./labRun.js").doing()) }); sendJson(probe ? me : Object.assign(me, { peers: await fabric.livePeers() })); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } })(); return;
    }
    if (req.url === "/fabric/compute" && req.method === "POST") { readJson(d => { try { d = d || {}; sendJson({ ok: true, hash: fabric.compute(d.input), by: fabric.identity().name }); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } }); return; }
    if (req.url === "/fabric/peer-run" && req.method === "POST") { readJson(d => { (async () => { try { d = d || {}; sendJson(await fabric.runOnPeer(d.peer, d.input)); } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }); } })(); }); return; }
    if (req.url === "/fabric/state" && req.method === "GET") { try { sendJson(Object.assign({ ok: true }, fabric.getState())); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    if (req.url === "/fabric/state" && req.method === "POST") { readJson(d => { try { d = d || {}; sendJson(Object.assign({ ok: true }, fabric.setState(d.input, d.by))); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } }); return; }
    if (peerRoutes.part1(req, res, { _isTrustedReq, _peerBase, _peerJSON, assetDiscovery, assetSync, crypto, fs, http, httpRange, peerFilesBridge, peerIdentity, readJson, sendJson, sysadminBridge }) !== NEXT) return;   // /peer/dl/list
    if (req.url.split("?")[0] === "/fs/roots" && req.method === "GET") {
        if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "auth required" }); return; }
        const roots = [];
        if (process.platform === "win32") { for (let c = 65; c <= 90; c++) { const d = String.fromCharCode(c) + ":\\"; try { fs.accessSync(d); roots.push(d); } catch {} } }
        else {
            roots.push("/");
            // v1587 — on macOS surface each mounted volume (e.g. /Volumes/BOOTCAMP, external drives) as a
            // root so you can pick a partition directly instead of drilling / -> Volumes by hand.
            if (process.platform === "darwin") { try { for (const v of fs.readdirSync("/Volumes")) { const p = "/Volumes/" + v; try { if (fs.statSync(p).isDirectory()) roots.push(p); } catch {} } } catch {} }
        }
        sendJson({ ok: true, roots, home: os.homedir(), engine: ENGINE_ROOT, sep: path.sep, platform: process.platform });
        return;
    }
    if (req.url.split("?")[0] === "/fs/list" && req.method === "GET") {
        if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "auth required" }); return; }
        let dir = ""; try { dir = decodeURIComponent(new URL(req.url, "http://x").searchParams.get("path") || ""); } catch {}
        dir = (dir || "").trim().replace(/^["']+|["']+$/g, "").trim();   // a stored quoted/spaced path reads as "unreadable" otherwise
        if (!dir) dir = os.homedir();
        try {
            const ents = fs.readdirSync(dir, { withFileTypes: true });
            const folders = [], files = []; let truncated = false;
            for (const e of ents) { if (folders.length + files.length >= 1000) { truncated = true; break; } let isDir = false; try { isDir = e.isDirectory(); } catch {} const full = path.join(dir, e.name); if (isDir) folders.push({ name: e.name, path: full }); else files.push({ name: e.name, path: full }); }
            folders.sort((a, b) => a.name.localeCompare(b.name)); files.sort((a, b) => a.name.localeCompare(b.name));
            const parent = path.dirname(dir);
            sendJson({ ok: true, path: dir, parent: (parent && parent !== dir) ? parent : null, folders, files, truncated, sep: path.sep });
        } catch (e) { sendJson({ ok: false, error: String(e && e.message || e), path: dir }); }
        return;
    }
    // v1507 — create a new folder inside a browsed location (the "Create New Folder" button in the
    // assets-folder picker). Name is sanitized to one path segment; parent must already exist.
    if (req.url.split("?")[0] === "/fs/mkdir" && req.method === "POST") {
        if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "auth required" }); return; }
        readJson(d => {
            let base = String((d && d.path) || "").trim().replace(/^["']+|["']+$/g, "").trim();
            let name = String((d && d.name) || "").trim().replace(/["']/g, "");
            name = name.replace(/[\\\/:*?"<>|]/g, "").replace(/^[.\s]+/, "").trim();   // one safe segment, no separators / leading dots
            if (!base) { sendJson({ ok: false, error: "no parent path" }); return; }
            if (!name) { sendJson({ ok: false, error: "folder name required" }); return; }
            try {
                if (!fs.existsSync(base) || !fs.statSync(base).isDirectory()) { sendJson({ ok: false, error: "parent folder does not exist" }); return; }
                const full = path.join(base, name);
                const existed = fs.existsSync(full);
                fs.mkdirSync(full, { recursive: true });
                sendJson({ ok: true, path: full, name, existed });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        });
        return;
    }
    if (req.url === "/bgsvc/install" && req.method === "POST") { readJson(d => bgServicesBridge.install((d || {}).id).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1989 — install from GitHub Releases (cross-platform), and the auto-router that
    // picks winget-vs-github per platform. Trusted-gated (installs run binaries).
    if (req.url === "/bgsvc/install-github" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => bgServicesBridge.installGithub((d || {}).id, { token: _githubToken() }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.url === "/bgsvc/install-smart" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => bgServicesBridge.installSmart((d || {}).id, { token: _githubToken() }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1824 — run a Docker-based service's install (Nextcloud etc.) when Docker is present;
    // returns needsDocker with guidance if Docker is missing or its daemon is down.
    if (req.url === "/bgsvc/docker-install" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => bgServicesBridge.dockerInstall((d || {}).id).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.url === "/bgsvc/docker-install/status" && req.method === "GET") { sendJson(bgServicesBridge.dockerInstallStatus()); return; }
    // v1825 — install Docker ITSELF (the prerequisite). Per-platform; reports needsBrew on Mac if Homebrew is absent.
    if (req.url === "/bgsvc/docker-ensure" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } bgServicesBridge.dockerEnsure().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/bgsvc/docker-ensure/status" && req.method === "GET") { sendJson(bgServicesBridge.dockerSetupStatus()); return; }
    // v1826 — install Homebrew (macOS) when the Docker install reports needsBrew.
    if (req.url === "/bgsvc/brew-ensure" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } bgServicesBridge.brewEnsure().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/bgsvc/brew-ensure/status" && req.method === "GET") { sendJson(bgServicesBridge.brewSetupStatus()); return; }
    // v1829 — OS info (for the Docker Desktop macOS-version warning) + Colima install (the
    // Docker runtime that works on older macOS where Docker Desktop won't install).
    if (req.url === "/bgsvc/os-info" && req.method === "GET") { try { sendJson(bgServicesBridge.osInfo()); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    if (req.url === "/bgsvc/colima-ensure" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } bgServicesBridge.colimaEnsure().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/bgsvc/colima-ensure/status" && req.method === "GET") { sendJson(bgServicesBridge.colimaSetupStatus()); return; }
    // v1831 — ownCloud oCIS as a single binary (no Docker). Download+init, start, stop, status.
    if (req.url === "/ocis/status" && req.method === "GET") { ocisBinaryBridge.statusLive().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/ocis/install" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } ocisBinaryBridge.install().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/ocis/start" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } try { sendJson(ocisBinaryBridge.start()); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    if (req.url === "/ocis/stop" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } try { sendJson(ocisBinaryBridge.stop()); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    // v1847 — reveal the vaulted admin password (trusted requests only) so the panel can show it after the one-time init print.
    if (req.url === "/ocis/password" && req.method === "GET") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } ocisBinaryBridge.getAdminPassword().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    // v1827 — pre-detect Docker state (ready / installed-stopped / not-installed) so the UI can
    // show it before you click install, and let the engine launch Docker Desktop if it's stopped.
    if (req.url === "/bgsvc/docker-status" && req.method === "GET") { bgServicesBridge.dockerProbe().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    // v1872 — list containers + per-container start/stop/restart + logs.
    if (req.url === "/bgsvc/docker-ps" && req.method === "GET") { bgServicesBridge.dockerPs().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/bgsvc/docker-container" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => bgServicesBridge.dockerContainer((d || {}).name, (d || {}).action).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.url.split("?")[0] === "/bgsvc/docker-logs" && req.method === "GET") { const q = new URLSearchParams(req.url.split("?")[1] || ""); bgServicesBridge.dockerLogs(q.get("name"), q.get("tail")).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    // v1869 — WSL container (wslc) detection (Windows). No-Docker-Desktop container runtime, public preview.
    if (req.url === "/bgsvc/wslc-status" && req.method === "GET") { bgServicesBridge.wslcProbe().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/bgsvc/docker-start" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } bgServicesBridge.dockerStart().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    // v1855 — Docker uninstall/cleanup (macOS auto via Docker's own uninstaller; other platforms return manual steps).
    if (req.url === "/bgsvc/docker-uninstall-info" && req.method === "GET") { bgServicesBridge.dockerUninstallInfo().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/bgsvc/docker-uninstall" && req.method === "POST") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } bgServicesBridge.dockerUninstall().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/net/islocal" && req.method === "GET") { sendJson({ ok: true, local: _isLocalReq(req) }); return; }
    if (req.url === "/net/stats" && req.method === "GET") { sendJson(netMeter.stats()); return; }
    if (req.url === "/bgsvc/status" && req.method === "GET") { bgServicesBridge.statusAll().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.url === "/bgsvc/start" && req.method === "POST") { readJson(d => sendJson(bgServicesBridge.start((d || {}).id))); return; }
    if (req.url === "/bgsvc/stop" && req.method === "POST") { readJson(d => sendJson(bgServicesBridge.stop((d || {}).id))); return; }
    if (req.url === "/bgsvc/autostart" && req.method === "POST") { readJson(d => sendJson(bgServicesBridge.setAutostart((d || {}).id, !!(d && d.on)))); return; }
    // v1791 — return service URL and github repo for open/link actions
    if (req.url.split("?")[0] === "/bgsvc/meta" && req.method === "GET") { const id = new URLSearchParams(req.url.split("?")[1]||"").get("id"); sendJson(bgServicesBridge.meta(id)); return; }
    if (aiRoutes.part4(req, res, { aiCreds, fs, geminiCommentator, os, path }) !== NEXT) return;   // /ai/image
    if (assetsRoutes.part2(req, res, { __dirname, fs, path }) !== NEXT) return;   // /assets/saved and the 1 after it
    if (aiRoutes.part5(req, res, { aiCreds, aiProviders, geminiCommentator }) !== NEXT) return;   // /ai/chat and the 4 after it
    if (spectatorRoutes.part2(req, res, { live, spectatorViewers }) !== NEXT) return;   // /spectator/info
    if (comfyuiRoutes.part4(req, res, { http }) !== NEXT) return;   // /comfyui/
    if (genRoutes.part1(req, res, { genClaim, genComplete, live, promoteAssetToAvatar, pushAvatarEvent, readJson, saveGenQueue, sendJson }) !== NEXT) return;   // /gen/queue and the 8 after it
    // v949 — spawn relay: page pushes an asset id; the engine drains + spawns it.
    if (req.method === "POST" && req.url === "/spawn/push") {
        readJson(d => {
            const id = (d && d.id != null) ? String(d.id).slice(0, 200) : "";
            if (!id) { sendJson({ ok: false, error: "missing id" }, 400); return; }
            const opts = (d && typeof d.opts === "object" && d.opts) ? d.opts : {};
            spawnPending.push({ id, opts, ts: Date.now() });
            if (spawnPending.length > 50) spawnPending = spawnPending.slice(-50);
            sendJson({ ok: true, queued: spawnPending.length });
        });
        return;
    }
    if (req.method === "GET" && req.url === "/spawn/pending") {
        const out = spawnPending; spawnPending = [];      // drain
        sendJson({ ok: true, spawns: out });
        return;
    }
    if (hostingRoutes.part1(req, res, { hostingBridge, PORT, readJson, sendJson }) !== NEXT) return;   // /hosting/tunnel/preflight and the 5 after it
    // v2278 — one-click Emscripten (emcc) install so a fresh box can build the box3d WASM.
    if (req.url.split("?")[0].startsWith("/emsdk/")) {
        const emsdkBridge = require("./emsdkBridge.js");
        const ep = req.url.split("?")[0];
        if (ep === "/emsdk/status" && req.method === "GET") { sendJson(emsdkBridge.status()); return; }
        if (ep === "/emsdk/log" && req.method === "GET") { sendJson(emsdkBridge.log()); return; }
        if (ep === "/emsdk/install" && req.method === "POST") {
            if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "auth required (host/LAN only)" }); return; }
            sendJson(emsdkBridge.install()); return;
        }
    }
    if (hostingRoutes.part2(req, res, { hostingBridge, PORT, readJson, sendJson }) !== NEXT) return;   // /hosting/tunnel/ensure-live
    // v2248 — auto-email-the-external-URL controls
    if (req.method === "GET" && req.url === "/tunnel-email/status") { sendJson(tunnelEmail.getConfig()); return; }
    if (req.method === "POST" && req.url === "/tunnel-email/config") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => sendJson(tunnelEmail.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/tunnel-email/test") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } tunnelEmail.test().then(sendJson).catch(e => sendJson({ ok: false, error: String((e && e.message) || e) })); return; }
    // v1911 — Tailscale serve/funnel control (permanent ts.net URL; serve=private, funnel=public)
    if (req.method === "GET" && req.url === "/hosting/tailscale/status") { hostingBridge.tailscaleStatus().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    // v1923 — NetBird (self-hosted WireGuard P2P mesh) client-agent status/up/down
    if (req.method === "GET" && req.url === "/netbird/status") { try { sendJson(Object.assign({ ok: true }, netbirdBridge.detect(), netbirdBridge.status())); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } return; }
    if (req.method === "POST" && req.url === "/netbird/up") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => { d = d || {}; sendJson(netbirdBridge.up(d.setupKey, d.mgmtUrl)); }); return; }
    if (req.method === "POST" && req.url === "/netbird/down") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } sendJson(netbirdBridge.down()); return; }
    if (hostingRoutes.part4(req, res, { _isTrustedReq, hostingBridge, PORT, readJson, sendJson, tunnelRegistry }) !== NEXT) return;   // /hosting/tailscale/expose and the 3 after it
    // v1910 — permanent Cloudflare URL: named-tunnel setup script + Drive URL-pointer.
    if (req.method === "GET" && req.url === "/cftunnel/config") { sendJson(cloudflareTunnel.getConfig()); return; }
    if (req.method === "POST" && req.url === "/cftunnel/config") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => sendJson(cloudflareTunnel.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/cftunnel/setup-script") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => { d = d || {}; if (!d.port) d.port = PORT; sendJson(cloudflareTunnel.setupScript(d)); });
        return;
    }
    // Drive URL-pointer: write THIS box's current tunnel url to the Drive assets folder (fixed filename).
    if (req.method === "POST" && req.url === "/cftunnel/pointer/write") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        (async () => {
            try {
                const c = _driveConfig();
                if (!c.folderId || (!c.saKey && !c.oauth)) { sendJson({ ok: false, error: "Drive not configured (need folderId + credentials)" }); return; }
                const getToken = c.oauth ? ((scope) => driveOauth.refreshAccessToken(c.oauth)) : ((scope) => driveSync.getAccessToken(c.saKey, scope, fetch));
                let selfName = "box"; try { selfName = peerIdentity.self().name || "box"; } catch {}
                // current tunnel url: prefer the named-tunnel hostname if set, else the live quick-tunnel
                const cfg = cloudflareTunnel.getConfig().config;
                let url = cfg.hostname ? ("https://" + cfg.hostname) : "";
                if (!url) { try { const t = hostingBridge.tunnelStatus && hostingBridge.tunnelStatus(); if (t && t.url) url = t.url; } catch {} }
                if (!url) { try { const reg = tunnelRegistry.list(); const mine = reg.find(x => x.self); if (mine && mine.tunnelUrl) url = mine.tunnelUrl; } catch {} }
                const r = await cloudflareTunnel.writePointer({ driveSync, getToken, folderId: c.folderId, selfName, fetchImpl: fetch }, url);
                sendJson(r);
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        })();
        return;
    }
    if (req.method === "GET" && req.url === "/cftunnel/pointer/list") {
        (async () => {
            try {
                const c = _driveConfig();
                if (!c.folderId || (!c.saKey && !c.oauth)) { sendJson({ ok: false, error: "Drive not configured" }); return; }
                const getToken = c.oauth ? ((scope) => driveOauth.refreshAccessToken(c.oauth)) : ((scope) => driveSync.getAccessToken(c.saKey, scope, fetch));
                const r = await cloudflareTunnel.readPointers({ driveSync, getToken, folderId: c.folderId, fetchImpl: fetch });
                sendJson(r);
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }, 500); }
        })();
        return;
    }
    if (peerRoutes.part2(req, res, { _isTrustedReq, _rvzDeps, assetSync, peerRendezvous, readJson, sendJson }) !== NEXT) return;   // /peer/rendezvous/announce and the 5 after it
    if (hostingRoutes.part5(req, res, { _isTrustedReq, readJson, sendJson, tunnelRegistry }) !== NEXT) return;   // /hosting/tunnel-registry/probe
    if (celltrackRoutes.part1(req, res, { __dirname, _driveConfig, _isTrustedReq, _peerBase, cellTrackingBridge, driveOauth, driveSync, emailRulesBridge, fs, httpJson, path, readJson, sendJson }) !== NEXT) return;   // /celltrack/status and the 5 after it
    if (peerRoutes.part3(req, res, { _driveConfig, _isTrustedReq, _peerBase, assetSync, driveOauth, driveSync, PORT, sendJson }) !== NEXT) return;   // /peer/roster-push
    if (celltrackRoutes.part2(req, res, { __dirname, _asyncWhich, _clusterAssign, _clusterRecordThroughput, _isTrustedReq, _peerBase, assetSync, cellTrackingBridge, ENGINE_ROOT, fs, httpJson, live, mojoBridge, path, PORT, readJson, remeshBridge, sendJson }) !== NEXT) return;   // /celltrack/run and the 10 after it
    if (hostingRoutes.part6(req, res, { assetSync, hostingBridge, ocisBinaryBridge, sendJson, tunnelRegistry }) !== NEXT) return;   // /hosting/peers/tunnels
    // v1665 — true GCP instance status/lifecycle via gcloud CLI (owner-gated; argv fixed; name/zone validated).
    // v1699 — EV admin spectator: live pilots aggregated from the rendezvous presence rooms (token-safe via cloudLink).
    if (req.method === "GET" && req.url.split("?")[0] === "/ev/pilots") { cloudLink.pilots().then(r => sendJson(Object.assign({ ok: true }, r))).catch(e => sendJson({ ok: false, error: String(e && e.message || e), rooms: {}, total: 0 })); return; }
    if (req.method === "GET" && req.url === "/gcloud/status") { gcloudBridge.detect(true).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/gcloud/instances") { const z = new URLSearchParams(req.url.split("?")[1] || "").get("zone") || ""; gcloudBridge.instances(z).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/gcloud/instance/start") { readJson(d => sendJson(gcloudBridge.start((d || {}).name, (d || {}).zone))); return; }
    if (req.method === "POST" && req.url === "/gcloud/instance/stop")  { readJson(d => sendJson(gcloudBridge.stop((d || {}).name, (d || {}).zone))); return; }
    if (req.method === "GET" && req.url === "/gcloud/op/status") { sendJson(gcloudBridge.opStatus()); return; }
    // v967 — UI-TARS vision GUI-agent proxy (model runs on its own device).
    if (req.method === "GET" && req.url === "/uitars/status") {
        uiTarsBridge.status().then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500));
        return;
    }
    if (req.method === "POST" && req.url === "/uitars/config") {
        readJson(d => sendJson(uiTarsBridge.config(d || {})));
        return;
    }
    if (req.method === "POST" && req.url === "/uitars/act") {
        readJson(d => { uiTarsBridge.act(d || {}).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500)); });
        return;
    }
    // v974 — "try UI-TARS on THIS PC first" via local Ollama.
    if (req.method === "GET" && req.url === "/uitars/detect-local") {
        uiTarsBridge.detectLocal().then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500));
        return;
    }
    if (req.method === "POST" && req.url === "/uitars/use-local") {
        readJson(d => sendJson(uiTarsBridge.useLocal(d && d.model)));
        return;
    }
    if (req.method === "POST" && req.url === "/uitars/execute") {
        readJson(d => { uiTarsBridge.execute((d && d.action) || {}).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500)); });
        return;
    }
    // v974 — assisted Facebook composer (human posts) + optional Graph page-post.
    if (req.method === "POST" && req.url === "/facebook/config") { readJson(d => sendJson(facebookBridge.config(d || {}))); return; }
    if (req.method === "POST" && req.url === "/facebook/compose") { readJson(d => sendJson(facebookBridge.compose(d || {}))); return; }
    if (req.method === "GET"  && req.url === "/facebook/draft")  { sendJson(facebookBridge.getDraft()); return; }
    if (req.method === "GET"  && req.url === "/facebook/status") { sendJson(facebookBridge.status()); return; }
    if (req.method === "POST" && req.url === "/facebook/page-post") { readJson(d => { facebookBridge.postToPage(d || {}).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500)); }); return; }
    // v968 — trader: disclosed politician trades + TradingAgents (local) thinking.
    if (req.method === "POST" && req.url === "/trader/config") { readJson(d => sendJson(traderBridge.config(d || {}))); return; }
    if (req.method === "GET"  && req.url === "/trader/config") { sendJson(traderBridge.config({})); return; }
    // v1890 — quant tools: microsoft/qlib + zhulinsen/daily_stock_analysis (detect/install/run).
    if (req.method === "GET"  && req.url === "/quant/config") { sendJson(quantBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/quant/config") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(quantBridge.setConfig(d || {}))); return; }
    if (req.method === "GET"  && req.url === "/quant/status") { sendJson(quantBridge.status()); return; }
    if (req.method === "GET"  && req.url.split("?")[0] === "/quant/log") { const q = new URLSearchParams(req.url.split("?")[1] || ""); sendJson(quantBridge.log(parseInt(q.get("since") || "0", 10) || 0)); return; }
    if (req.method === "POST" && req.url === "/quant/stop") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(quantBridge.stop()); return; }
    if (req.method === "GET"  && req.url === "/quant/qlib/detect") { quantBridge.qlibDetect().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "POST" && req.url === "/quant/qlib/install") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(quantBridge.qlibInstall()); return; }
    if (req.method === "POST" && req.url === "/quant/qlib/prepare") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(quantBridge.qlibPrepareData()); return; }
    if (req.method === "POST" && req.url === "/quant/qlib/run") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(quantBridge.qlibRun((d && d.config) || ""))); return; }
    if (req.method === "GET"  && req.url === "/quant/dsa/detect") { sendJson(quantBridge.dsaDetect()); return; }
    if (req.method === "POST" && req.url === "/quant/dsa/install") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(quantBridge.dsaInstall()); return; }
    if (req.method === "POST" && req.url === "/quant/dsa/run") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(quantBridge.dsaRun((d && d.entry) || ""))); return; }
    if (req.method === "GET"  && req.url.startsWith("/trader/trades")) {
        const q = new URL(req.url, "http://x").searchParams;
        traderBridge.trades({ name: q.get("name") || "", limit: +(q.get("limit") || 25) }).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500));
        return;
    }
    if (req.method === "GET"  && req.url === "/trader/ta/detect") { traderBridge.taDetect().then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500)); return; }
    if (req.method === "POST" && req.url === "/trader/ta/install") { sendJson(traderBridge.taInstall()); return; }
    if (req.method === "GET"  && req.url === "/trader/ta/install/status") { sendJson(traderBridge.taInstallStatus()); return; }
    if (req.method === "POST" && req.url === "/trader/ta/uninstall") { traderBridge.taUninstall().then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500)); return; }
    if (req.method === "POST" && req.url === "/trader/analyze") { readJson(d => { traderBridge.analyze(d || {}).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500)); }); return; }
    if (req.method === "POST" && req.url === "/trader/mirror") { readJson(d => { traderBridge.mirror(d || {}).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500)); }); return; }
    if (req.method === "GET"  && req.url.startsWith("/trader/members")) { const q = new URL(req.url, "http://x").searchParams; traderBridge.members({ limit: +(q.get("limit") || 0), sort: q.get("sort") || "trades" }).then(sendJson).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500)); return; }
    if (req.method === "GET"  && req.url.startsWith("/trader/member-analysis")) { const q = new URL(req.url, "http://x").searchParams; traderBridge.memberAnalysis({ name: q.get("name") || "", limit: +(q.get("limit") || 15) }).then(sendJson).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500)); return; }
    if (req.method === "GET"  && req.url === "/maigret/detect") { maigret.detect().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "POST" && req.url === "/maigret/install") { maigret.install().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "GET"  && req.url.startsWith("/maigret/search")) { const q = new URL(req.url, "http://x").searchParams; maigret.search({ username: q.get("username") || "", timeout: +(q.get("timeout") || 15), top: +(q.get("top") || 0) }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "GET"  && req.url === "/tts/voices") { ttsBridge.listVoices().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "GET"  && req.url === "/tts/detect") { ttsBridge.detect().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "GET"  && req.url === "/tts/status") { sendJson(ttsBridge.status()); return; }
    if (req.method === "POST" && req.url === "/tts/config") { readJson(d => sendJson(ttsBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/tts/speak") { readJson(d => ttsBridge.speak(d || {}).then(r => { try { if (discordVoiceMirror && r && r.ok && r.url && discordVoice.status().joined) discordVoice.play(path.join(__dirname, "..", "tts-out", path.basename(r.url))); } catch {} try { haSpeak(d && d.text, r && r.url); } catch {} sendJson(r); }).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    // v1889 — Whisper speech-to-TEXT (local whisper.cpp server). Dictation UI + peer-forwarded.
    if (req.method === "GET"  && req.url === "/whisper/status") { whisperBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "GET"  && req.url === "/whisper/config") { sendJson(whisperBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/whisper/config") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(whisperBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/whisper/transcribe") {
        if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; }
        const q = new URLSearchParams(req.url.split("?")[1] || "");
        const peer = q.get("peer");
        const fmt = q.get("fmt") || "wav";
        const lang = q.get("lang") || "";
        // collect the raw audio bytes (browser sends the recorded clip as the raw body)
        const chunks = [];
        let tooBig = false;
        const MAX_AUDIO = 40 * 1024 * 1024;   // 40 MB cap (~ many minutes of speech)
        req.on("data", (c) => { chunks.push(c); if (chunks.reduce((n, b) => n + b.length, 0) > MAX_AUDIO) { tooBig = true; req.destroy(); } });
        req.on("end", () => {
            if (tooBig) { sendJson({ ok: false, error: "audio too large" }, 413); return; }
            const buf = Buffer.concat(chunks);
            if (peer) {
                // WATCH-style forward: a peer records, a chosen box transcribes. POST the bytes on to the peer.
                const base = _peerBase(peer);
                (async () => {
                    try {
                        const r = await fetch(base + "/whisper/transcribe?fmt=" + encodeURIComponent(fmt) + (lang ? ("&lang=" + encodeURIComponent(lang)) : ""), {
                            method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: buf, signal: AbortSignal.timeout(120000),
                        });
                        const t = await r.text();
                        res.writeHead(r.status, { "Content-Type": "application/json" }); res.end(t || "{}");
                    } catch (e) { sendJson({ ok: false, error: "peer transcribe failed: " + (e && e.message || e) }, 502); }
                })();
                return;
            }
            whisperBridge.transcribe(buf, { filename: "clip." + fmt, language: lang })
                .then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500));
        });
        return;
    }
    // v1975 — DICTATION type-out: put transcribed (optionally polished) text into the focused app.
    // Local-only (types keystrokes into whatever window has focus on THIS machine).
    if (req.method === "GET" && req.url === "/dictate/status") {
        typeBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return;
    }
    if (req.method === "POST" && req.url === "/dictate/type") {
        if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; }
        readJson(d => {
            const text = String((d && d.text) || "");
            const mode = (d && d.mode) || "auto";   // auto | paste | direct
            typeBridge.typeText(text, { mode }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500));
        });
        return;
    }
    // v1975 — DICTATION polish: an optional local-Ollama cleanup pass over raw transcript (punctuation,
    // capitalization, filler-word removal) — the same idea as FluidVoice's AI enhancement, but through
    // your own Ollama. Returns { ok, text, model }. Never invents content; just tidies what was said.
    if (req.method === "POST" && req.url === "/dictate/polish") {
        if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; }
        readJson(async (d) => {
            const raw = String((d && d.text) || "").slice(0, 6000);
            if (!raw.trim()) { sendJson({ ok: false, error: "empty text" }); return; }
            const style = String((d && d.style) || "clean");   // clean | email | notes | code-comment
            const styleHint = {
                clean: "Fix punctuation, capitalization, and obvious speech-to-text errors. Remove filler words (um, uh, like, you know). Keep the wording and meaning; do not add or invent anything.",
                email: "Format as a short, polite email body. Fix punctuation and capitalization. Keep the user's meaning and facts; do not invent details.",
                notes: "Format as tidy bullet notes. Fix punctuation. Keep every point the speaker made; do not add points.",
                "code-comment": "Format as a concise code comment. Fix punctuation and capitalization. Keep the meaning exactly.",
            }[style] || "Fix punctuation and capitalization; remove filler words; keep the meaning.";
            try {
                const model = await _ollamaModelName();
                const prompt = "You are a dictation cleanup tool. " + styleHint +
                    "\nReturn ONLY the cleaned text with no preamble, no quotes, no explanation.\n\nRAW TRANSCRIPT:\n" + raw;
                const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 20000);
                const r = await fetch(_ollamaBase() + "/api/generate", {
                    method: "POST", headers: { "Content-Type": "application/json" }, signal: ac.signal,
                    body: JSON.stringify({ model, prompt, stream: false, options: { temperature: 0.2, num_predict: 800 } }),
                });
                clearTimeout(t);
                const j = await r.json();
                let out = (j && j.response || "").trim().replace(/^["'`]+|["'`]+$/g, "");
                sendJson({ ok: true, text: out || raw, model, raw });
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e), raw }); }
        });
        return;
    }
    // v1547 — Voicebox (local TTS app) as the engine voice. Not auth-gated (same as /tts/*).
    if (req.method === "GET"  && req.url === "/voicebox/status")   { voiceboxBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "GET"  && req.url === "/voicebox/profiles") { voiceboxBridge.profiles().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "GET"  && req.url === "/voicebox/config")   { sendJson(voiceboxBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/voicebox/config")   { readJson(d => sendJson(voiceboxBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/voicebox/speak")    { readJson(d => ttsBridge.speak(Object.assign({ engine: "voicebox" }, d || {})).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    // v1547 — markitdown: convert a document to Markdown. Convert is local-FS gated.
    if (req.method === "GET"  && req.url === "/markitdown/status")  { markitdownBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "POST" && req.url === "/markitdown/install") { markitdownBridge.install().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "POST" && req.url === "/markitdown/convert") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => markitdownBridge.convert((d && d.path) || "").then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    if (req.method === "GET"  && req.url === "/markitdown/config")  { sendJson(markitdownBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/markitdown/config")  { readJson(d => sendJson(markitdownBridge.setConfig(d || {}))); return; }
    // v1548 — Firecrawl (web -> Markdown). Scrape/search gated (uses your API credits).
    if (req.method === "GET"  && req.url === "/firecrawl/status")  { sendJson(firecrawlBridge.status()); return; }
    if (req.method === "GET"  && req.url === "/firecrawl/config")  { sendJson(firecrawlBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/firecrawl/config")  { readJson(d => sendJson(firecrawlBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/firecrawl/scrape")  { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => firecrawlBridge.scrape((d && d.url) || "").then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    if (req.method === "POST" && req.url === "/firecrawl/search")  { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => firecrawlBridge.search((d && d.query) || "", d && d.limit).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    // v1887 — crawl4ai (local server on :11235) as a scrape backend alongside Firecrawl.
    if (req.method === "GET"  && req.url === "/crawl4ai/status")  { crawl4aiBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "GET"  && req.url === "/crawl4ai/config")  { sendJson(crawl4aiBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/crawl4ai/config")  { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(crawl4aiBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/crawl4ai/scrape")  { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => crawl4aiBridge.scrape((d && d.url) || "").then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    // v1548 — Immich (self-hosted photos). thumb proxy streams bytes so the browser needn't hold the key.
    // v2194 — Raycast Local LLM (macOS launcher app + free Ollama-backed local models).
    // status: is this box a Mac, is Raycast.app installed, is Ollama serving, which models.
    // launch: darwin-gated; opens Raycast (or straight into AI chat via its deep link).
    // Install/setup goes through the normal catalog rows: tool-raycast, tool-ollama, raycast-llm.
    //
    // v2194b — one-button EXTENSION DEV RUNNER + PC→Mac RELAY ("middle man"):
    //   POST /raycast/ext/dev    (trusted, darwin) copy bundled extension → ~/swek-raycast-extension
    //                            (stable path so the dev process never pins an EngineProject_vNNN
    //                            folder — same principle as the KPop sibling), auto-generate the
    //                            required icon.png if missing, npm install, then spawn `npx ray
    //                            develop` in the background. Raycast pops the extension; it stays
    //                            installed even after Stop.
    //   GET  /raycast/ext/status (trusted) phase + log tail;  POST /raycast/ext/stop kills it.
    //   POST /raycast/peer-exec  accepts a WHITELISTED action from a trusted caller OR a known
    //                            mesh peer (source IP ∈ saved/discovered peers) — the Mac-side
    //                            half of the relay. Catalog rows run as background JOBS (brew /
    //                            model pulls take minutes; the relay must not hold a socket open).
    //   POST /raycast/relay      (trusted) the PC-side half: forwards { peer, action, id } to a
    //                            KNOWN peer's /raycast/peer-exec and returns the reply. The PC's
    //                            server.html/raycast.html drives the whole Mac install remotely.
    const _rayExt = global.__rayExt || (global.__rayExt = { proc: null, phase: "idle", log: [], dir: "", startedAt: 0 });
    const _rayJobs = global.__rayJobs || (global.__rayJobs = new Map());   // jobId -> { id, running, startedAt, result }
    function _rayLog(s) { try { for (const ln of String(s).split(/\r?\n/)) { if (ln.trim()) _rayExt.log.push(ln.slice(0, 400)); } while (_rayExt.log.length > 400) _rayExt.log.shift(); } catch {} }
    function _rayExtSrc() { return path.join(__dirname, "..", "..", "raycast-extension", "swek-engine"); }
    function _rayExtHome() { return path.join(os.homedir(), "swek-raycast-extension"); }
    // v2194c — "Make SweK Engine": the checkable app set. Each entry becomes a generated Raycast
    // no-view command that deep-opens the page on the bridge (bridgeUrl preference — localhost, a
    // LAN peer, or a cloudflared URL). The three RICH commands from the bundled scaffold (status /
    // open-panel / send-toast) are checkable too and get copied in verbatim when selected.
    const _RAY_MAKE_APPS = [
        { id: "main-engine",   title: "Main Engine",        path: "/index.html",            hint: "the WebGL engine" },
        { id: "server-panel",  title: "Server Panel",       path: "/server.html",           hint: "boot modes, demos, hosting" },
        { id: "control",       title: "Phone Control",      path: "/phone.html",          hint: "the phone UI" },
        { id: "settings",      title: "Settings",           path: "/settings.html",         hint: "engine settings" },
        { id: "raycast-panel", title: "Raycast LLM Panel",  path: "/raycast.html",          hint: "this integration" },
        { id: "hosting",       title: "Hosting / LAN",      path: "/hosting.html",          hint: "tunnel + peers" },
        { id: "pipboy",        title: "Pip-Boy",            path: "/fallout.html",          hint: "green CRT dash" },
        { id: "starfield",     title: "Starfield",          path: "/starfield.html",        hint: "telemetry + console" },
        { id: "solar",         title: "Solar / Battery",    path: "/solar.html",            hint: "Enphase" },
        { id: "agenda",        title: "Agenda",             path: "/agenda.html",           hint: "calendar + tasks" },
        { id: "weather",       title: "Weather",            path: "/weather.html",          hint: "engine weather" },
        { id: "health",        title: "Health",             path: "/health.html",           hint: "health dash" },
        { id: "trading",       title: "Trading Floor",      path: "/tradingfloor.html",     hint: "markets" },
        { id: "asset-library", title: "Asset Library",      path: "/asset-library.html",    hint: "browse / triage" },
        { id: "viewer",        title: "Universal Viewer",   path: "/universal-viewer.html", hint: "glb / splat 3D" },
        { id: "aibrain",       title: "AI Brain",           path: "/aibrain.html",          hint: "LLM console" },
        { id: "doc-skills",    title: "Doc Skills",         path: "/doc.html",              hint: "document skills" },
        { id: "spectator",     title: "Spectator",          path: "/spectator.html",        hint: "watch the engine" },
        { id: "petfbi",        title: "PetFBI Board",       path: "/petfbi.html",           hint: "admin board" },
        { id: "comics",        title: "PDF / Comics",       path: "/comics.html",           hint: "cbz / cbr / pdf reader" },
        { id: "pdf-extract",   title: "PDF Extract",        path: "/pdf-extract.html",      hint: "images out of PDFs / folders" },
        { id: "rich-status",   title: "Engine Status (rich)",   rich: "engine-status", hint: "version / tunnel / peers / Ollama list view" },
        { id: "rich-panels",   title: "Open Engine Panel (rich)", rich: "open-panel",  hint: "fuzzy-search every page" },
        { id: "rich-toast",    title: "Send Toast (rich)",      rich: "send-toast",    hint: "form → /kpop/toast" },
    ];
    function _rayMakeDir() { return path.join(os.homedir(), "swek-raycast-engine"); }
    function _rayMake(appIds) {
        // Generate a complete Raycast extension for the selected set. Returns { ok, dir, commands }.
        const picked = _RAY_MAKE_APPS.filter(a => appIds.includes(a.id));
        if (!picked.length) return { ok: false, error: "no apps selected" };
        const dst = _rayMakeDir(), srcScaffold = _rayExtSrc();
        try {
            fs.mkdirSync(path.join(dst, "src"), { recursive: true });
            const commands = [];
            for (const a of picked) {
                if (a.rich) {
                    // copy the hand-written rich command from the bundled scaffold
                    const from = path.join(srcScaffold, "src", a.rich + ".tsx");
                    if (fs.existsSync(from)) {
                        fs.copyFileSync(from, path.join(dst, "src", a.rich + ".tsx"));
                        commands.push({ name: a.rich, title: a.title.replace(/ \(rich\)$/, ""), subtitle: "SweK Engine", description: a.hint, mode: "view" });
                    }
                    continue;
                }
                // generated no-view command: opens the page on the configured bridge
                const name = "open-" + a.id;
                const ts = [
                    "// " + name + ".ts — GENERATED by SweK 'Make SweK Engine' (v2194c). Re-run the maker to regenerate.",
                    'import { open, getPreferenceValues } from "@raycast/api";',
                    "const { bridgeUrl } = getPreferenceValues<{ bridgeUrl?: string }>();",
                    'const BASE = (bridgeUrl || "http://127.0.0.1:8787").replace(/\\/+$/, "");',
                    "export default async function Command() {",
                    '  await open(`${BASE}' + a.path + '`);',
                    "}",
                    "",
                ].join("\n");
                fs.writeFileSync(path.join(dst, "src", name + ".ts"), ts);
                commands.push({ name, title: a.title, subtitle: "SweK Engine", description: (a.hint || "") + " — opens " + a.path + " on the bridge", mode: "no-view" });
            }
            if (!commands.length) return { ok: false, error: "selection produced no commands" };
            const manifest = {
                "$schema": "https://www.raycast.com/schemas/extension.json",
                name: "swek-engine-apps",
                title: "SweK Engine Apps",
                description: "Generated from the SweK 'Make SweK Engine' panel — your selected engine apps as Raycast commands. Bridge URL is a preference (localhost / LAN peer / cloudflared).",
                icon: "icon.png",
                author: "helga",
                license: "MIT",
                commands,
                preferences: [{ name: "bridgeUrl", type: "textfield", required: false, title: "Bridge URL", description: "SweK ai-bridge base URL.", default: "http://127.0.0.1:8787" }],
                dependencies: { "@raycast/api": "^1.88.4", "@raycast/utils": "^1.18.0" },
                devDependencies: { "@types/node": "^20.8.10", "@types/react": "^18.3.3", "typescript": "^5.4.5" },
                scripts: { dev: "ray develop", build: "ray build -e dist", lint: "ray lint" },
            };
            fs.writeFileSync(path.join(dst, "package.json"), JSON.stringify(manifest, null, 2));
            const tscFrom = path.join(srcScaffold, "tsconfig.json");
            if (fs.existsSync(tscFrom)) fs.copyFileSync(tscFrom, path.join(dst, "tsconfig.json"));
            else fs.writeFileSync(path.join(dst, "tsconfig.json"), JSON.stringify({ compilerOptions: { lib: ["ES2023"], module: "commonjs", target: "ES2022", strict: true, jsx: "react-jsx", esModuleInterop: true, moduleResolution: "node", resolveJsonModule: true, isolatedModules: true, skipLibCheck: true }, include: ["src/**/*"] }, null, 2));
            const icon = path.join(dst, "icon.png");
            if (!fs.existsSync(icon)) fs.writeFileSync(icon, _rayIconPng());
            return { ok: true, dir: dst, commands: commands.map(c => c.name) };
        } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
    }
    function _crc32(buf) { let c, t = _crc32.t; if (!t) { t = _crc32.t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; } } c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
    function _pngChunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, "ascii"), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(_crc32(td)); return Buffer.concat([len, td, crc]); }
    function _rayIconPng() {
        // 512x512: SweK-dark background, centered accent square — enough for `ray develop`'s icon requirement.
        const W = 512, H = 512, bg = [12, 16, 20], fg = [255, 99, 99];
        const raw = Buffer.alloc(H * (1 + W * 3));
        for (let y = 0; y < H; y++) { const row = y * (1 + W * 3); raw[row] = 0; for (let x = 0; x < W; x++) { const inSq = x >= 128 && x < 384 && y >= 128 && y < 384; const c = inSq ? fg : bg; const o = row + 1 + x * 3; raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2]; } }
        const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
        const zlib = require("zlib");   // v2194b — not in server.js top scope; local require keeps this self-contained
        return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), _pngChunk("IHDR", ihdr), _pngChunk("IDAT", zlib.deflateSync(raw)), _pngChunk("IEND", Buffer.alloc(0))]);
    }
    function _rayExtStatus() { return { ok: true, phase: _rayExt.phase, running: !!(_rayExt.proc && _rayExt.proc.exitCode === null), dir: _rayExt.dir, startedAt: _rayExt.startedAt, log: _rayExt.log.slice(-60) }; }
    function _rayExtStop() { try { if (_rayExt.proc && _rayExt.proc.exitCode === null) { _rayExt.proc.kill("SIGTERM"); _rayLog("[dev] stopped by request"); } } catch {} _rayExt.phase = "stopped"; return _rayExtStatus(); }
    function _rayExtStart(opts) {
        // v2194c — opts.dir: run npm+ray in a PRE-GENERATED folder (the maker's output) instead of
        // copying the bundled scaffold. Default (no opts) keeps the original copy-scaffold behavior.
        const useDir = opts && opts.dir;
        if (process.platform !== "darwin") return { ok: false, gated: "darwin", error: "extension dev-run is macOS (Raycast) — use the relay to drive a Mac peer" };
        if (_rayExt.proc && _rayExt.proc.exitCode === null) return Object.assign({ note: "already running — Stop it first to switch extensions" }, _rayExtStatus());
        const src = _rayExtSrc(), dst = useDir || _rayExtHome();
        _rayExt.phase = useDir ? "npm-install" : "copy"; _rayExt.startedAt = Date.now(); _rayExt.dir = dst; _rayExt.log = [];
        (async () => {
            try {
                if (useDir) {
                    if (!fs.existsSync(path.join(dst, "package.json"))) { _rayExt.phase = "error"; _rayLog("[make] generated extension not found at " + dst + " — run the maker first"); return; }
                    _rayLog("[make] using generated extension at " + dst);
                } else {
                    if (!fs.existsSync(path.join(src, "package.json"))) { _rayExt.phase = "error"; _rayLog("[copy] bundled extension not found at " + src); return; }
                    fs.cpSync(src, dst, { recursive: true, filter: (p) => !/node_modules|[\\/]dist([\\/]|$)/.test(p) });
                    _rayLog("[copy] " + src + " -> " + dst + " (node_modules/dist skipped; a stable path so dev never pins the engine folder)");
                }
                const icon = path.join(dst, "icon.png");
                if (!fs.existsSync(icon)) { fs.writeFileSync(icon, _rayIconPng()); _rayLog("[icon] generated 512x512 icon.png (ray requires one — replace with a real SweK logo anytime)"); }
                _rayExt.phase = "npm-install"; _rayLog("[npm] install starting (first run pulls @raycast/api — a minute or two)...");
                const { exec, spawn } = require("child_process");
                await new Promise((resolve) => exec("npm install --no-audit --no-fund", { cwd: dst, timeout: 10 * 60_000, maxBuffer: 8 * 1024 * 1024 }, (err, so, se) => { _rayLog(so); _rayLog(se); if (err) { _rayExt.phase = "error"; _rayLog("[npm] install failed: " + err.message); } resolve(); }));
                if (_rayExt.phase === "error") return;
                _rayExt.phase = "dev"; _rayLog("[dev] npx ray develop — Raycast will pop the extension; it STAYS installed after Stop");
                const p = spawn("npx", ["ray", "develop"], { cwd: dst, env: process.env });
                _rayExt.proc = p;
                p.stdout.on("data", (d) => _rayLog(d));
                p.stderr.on("data", (d) => _rayLog(d));
                p.on("exit", (code) => { _rayLog("[dev] exited (code " + code + ")"); if (_rayExt.phase === "dev") _rayExt.phase = (code === 0 ? "stopped" : "error"); _rayExt.proc = null; });
            } catch (e) { _rayExt.phase = "error"; _rayLog("[ext-dev] " + String((e && e.message) || e)); }
        })();
        return Object.assign({ started: true }, _rayExtStatus());
    }
    function _knownPeerReq(req) {
        // v2194b — mesh-trust: is the caller's IP one of our saved/discovered peers' hosts?
        try {
            const ip = String(req.socket.remoteAddress || "").replace(/^::ffff:/, "");
            if (!ip) return false;
            const hosts = new Set();
            try { for (const u of assetSync.loadPeers()) { try { hosts.add(new URL(u).hostname); } catch {} } } catch {}
            try { for (const d of assetDiscovery.discovered()) { if (d && d.url) { try { hosts.add(new URL(d.url).hostname); } catch {} } } } catch {}
            return hosts.has(ip);
        } catch { return false; }
    }
    async function _rayPeerAction(action, id) {
        switch (action) {
            case "ext-dev":    return _rayExtStart();
            case "ext-stop":   return _rayExtStop();
            case "ext-status": return _rayExtStatus();
            case "make-apps":  return { ok: true, apps: _RAY_MAKE_APPS.map(a => ({ id: a.id, title: a.title, hint: a.hint || "", rich: !!a.rich, path: a.path || "" })) };
            case "make": {
                // v2194c — id carries the comma-separated selected app ids ("push the SweK set").
                const ids = String(id || "").split(",").map(s => s.trim()).filter(Boolean);
                const g = _rayMake(ids);
                if (!g.ok) return g;
                if (process.platform !== "darwin") return Object.assign(g, { note: "generated only — dev-run is macOS; the folder is ready at " + g.dir });
                return Object.assign(g, _rayExtStart({ dir: g.dir }));
            }
            case "launch": case "chat": {
                if (process.platform !== "darwin") return { ok: false, gated: "darwin", error: "not a Mac" };
                const { execFile } = require("child_process");
                const args = action === "chat" ? ["-g", "raycast://extensions/raycast/raycast-ai/ai-chat"] : ["-a", "Raycast"];
                return await new Promise((rs) => execFile("open", args, { timeout: 8000 }, (err) => rs(err ? { ok: false, error: String(err.message || err) } : { ok: true, launched: action })));
            }
            case "exec": {
                // catalog rows run as background JOBS via a self-call (127.0.0.1 → trusted): brew /
                // model pulls take minutes and the relay must not hold a socket open that long.
                const ALLOW = new Set(["tool-raycast", "tool-ollama", "raycast-llm", "ollama"]);
                if (!ALLOW.has(id)) return { ok: false, error: "row not in the relay whitelist", allow: [...ALLOW] };
                const jobId = id + "-" + Date.now().toString(36);
                const job = { id, running: true, startedAt: Date.now(), result: null };
                _rayJobs.set(jobId, job);
                for (const [k, v] of _rayJobs) if (!v.running && Date.now() - v.startedAt > 3600_000) _rayJobs.delete(k);
                (async () => { try { const r = await fetch("http://127.0.0.1:" + PORT + "/install/exec", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }); job.result = await r.json(); } catch (e) { job.result = { ok: false, error: String((e && e.message) || e) }; } job.running = false; })();
                return { ok: true, started: true, job: jobId };
            }
            case "job-status": {
                const j = _rayJobs.get(id);
                return j ? { ok: true, job: id, running: j.running, elapsed_ms: Date.now() - j.startedAt, result: j.result } : { ok: false, error: "unknown job" };
            }
            case "status": {
                const st = { ok: true, platform: process.platform, mac: process.platform === "darwin", raycastInstalled: false, ollamaUp: false, models: [] };
                try { st.raycastInstalled = st.mac && (fs.existsSync("/Applications/Raycast.app") || fs.existsSync(path.join(os.homedir(), "Applications", "Raycast.app"))); } catch {}
                try { const r = await fetch("http://127.0.0.1:11434/api/tags", { signal: AbortSignal.timeout(2500) }); if (r.ok) { const j = await r.json(); st.ollamaUp = true; st.models = ((j && j.models) || []).map(m => m && m.name).filter(Boolean).slice(0, 32); } } catch {}
                return st;
            }
            default: return { ok: false, error: "unknown action", allow: ["status", "launch", "chat", "exec", "job-status", "ext-dev", "ext-stop", "ext-status", "make-apps", "make"] };
        }
    }
    if (raycastRoutes.part1(req, res, { _isTrustedReq, _knownPeerReq, _peerJSON, _RAY_MAKE_APPS, _rayExtStart, _rayExtStatus, _rayExtStop, _rayMake, _rayPeerAction, assetDiscovery, assetSync, fs, os, path, readJson, sendJson, tunnelRegistry }) !== NEXT) return;   // /raycast/ext/dev and the 8 after it
    if (req.method === "GET"  && req.url === "/immich/status")   { immichBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "GET"  && req.url === "/immich/config")   { sendJson(immichBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/immich/config")   { readJson(d => sendJson(immichBridge.setConfig(d || {}))); return; }
    if (req.method === "GET"  && req.url.startsWith("/immich/recent")) { const m = req.url.match(/[?&]n=(\d+)/); immichBridge.recent(m ? m[1] : 24).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "GET"  && req.url.startsWith("/immich/thumb")) { const m = req.url.match(/[?&]id=([^&]+)/); const id = m ? decodeURIComponent(m[1]) : ""; immichBridge.fetchBytes(id, "thumbnail").then(b => { if (b && b.ok) { res.writeHead(200, { "Content-Type": b.contentType, "Cache-Control": "private, max-age=300" }); res.end(b.buffer); } else { sendJson(b || { ok: false, error: "no thumb" }, 502); } }).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "POST" && req.url === "/immich/pull")     { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => { const dest = path.join(syncRoot(), "immich"); immichBridge.pull((d && d.id) || "", dest, d && d.name).then(r => sendJson(Object.assign({ dest }, r))).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); }); return; }
    // v1548 — Agent-Reach (web/social reach). reach() gated; no-login channels run immediately.
    if (req.method === "GET"  && req.url === "/agentreach/status")  { agentReachBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "POST" && req.url === "/agentreach/install") { agentReachBridge.install().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "POST" && req.url === "/agentreach/reach")   { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => agentReachBridge.reach((d && d.channel) || "", (d && d.query) || "").then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    if (req.method === "GET"  && req.url === "/agentreach/config")  { sendJson(agentReachBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/agentreach/config")  { readJson(d => sendJson(agentReachBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/trader/verdict") { readJson(d => { traderBridge.verdict(d || {}).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500)); }); return; }
    // v951 — Camoufox install + detect (anti-detect scraping browser).
    if (req.method === "GET" && req.url === "/camoufox/detect") {
        camoufoxBridge.detect().then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500));
        return;
    }
    if (req.method === "POST" && req.url === "/camoufox/install") {
        readJson(d => {
            camoufoxBridge.install(String(d && d.step || "")).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500));
        });
        return;
    }
    if (req.method === "GET"  && req.url === "/scrapling/detect") { scraplingBridge.detect().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "POST" && req.url === "/scrapling/install") { readJson(d => scraplingBridge.install(String(d && d.step || "")).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    if (req.method === "POST" && req.url === "/scrapling/fetch") { readJson(d => scraplingBridge.fetchUrl(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    if (req.method === "GET"  && req.url === "/doc/detect") { docBridge.detect().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "POST" && req.url === "/doc/install") { readJson(d => docBridge.install(String(d && d.step || "pkg")).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    if (req.method === "POST" && req.url === "/doc/create") { readJson(d => docBridge.create(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    if (req.method === "POST" && req.url === "/doc/read") { readJson(d => docBridge.read(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    if (req.method === "POST" && req.url === "/doc/read-upload") { readJson(d => docBridge.readUpload(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
    // v952 — /scrape/* : the IE WebBrowser control verbs, reborn on Camoufox.
    if (req.url === "/scrape/status" && req.method === "GET") { sendJson(Object.assign({ ok: true }, scrapeBridge.status())); return; }
    if (req.method === "POST" && req.url && req.url.startsWith("/scrape/")) {
        const op = req.url.slice("/scrape/".length).split("?")[0];
        readJson(d => {
            d = d || {};
            const fail = e => sendJson({ ok: false, error: (e && e.message) || String(e) });
            const ok = p => p.then(r => {
                if (r && typeof r === "object") { const { id, ...rest } = r; sendJson("ok" in rest ? rest : Object.assign({ ok: true }, rest)); }
                else sendJson({ ok: true, result: r });
            }).catch(fail);
            switch (op) {
                case "goto":       return ok(scrapeBridge.goto(String(d.url || "")));
                case "content":    return ok(scrapeBridge.content(d.url ? String(d.url) : undefined));
                case "evaluate":   return ok(scrapeBridge.evaluate(String(d.expr || "")));
                case "screenshot": return ok(scrapeBridge.screenshot(!!d.fullPage));
                case "grab":       return ok(scrapeBridge.grab(String(d.urlPattern || ""), d.url ? String(d.url) : undefined));
                case "click":      return ok(scrapeBridge.click(String(d.selector || "")));
                case "fill":       return ok(scrapeBridge.fill(String(d.selector || ""), String(d.value || ""), !!d.submit));
                case "close":      return ok(scrapeBridge.close());
                default:           return sendJson({ ok: false, error: "unknown scrape op '" + op + "'" }, 404);
            }
        });
        return;
    }
    // v953 — Webwright authoring layer + scraper skills library
    if (req.method === "GET" && req.url === "/webwright/detect") {
        webwrightBridge.detect().then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) }, 500));
        return;
    }
    if (req.method === "GET" && req.url === "/webwright/skills") {
        try { sendJson({ ok: true, skills: webwrightBridge.listSkills() }); } catch (e) { sendJson({ ok: false, error: e.message }); }
        return;
    }
    if (req.method === "POST" && req.url && req.url.startsWith("/webwright/")) {
        const op = req.url.slice("/webwright/".length).split("?")[0];
        readJson(d => {
            d = d || {};
            const fail = e => sendJson({ ok: false, error: (e && e.message) || String(e) });
            const done = p => p.then(r => sendJson(r)).catch(fail);
            switch (op) {
                case "install":       return done(webwrightBridge.install(String(d.step || "")));
                case "setkey":        return sendJson(webwrightBridge.setKey(d));
                case "clearkey":      return sendJson(webwrightBridge.clearKey());
                case "craft":         return done(webwrightBridge.craft(String(d.task || ""), { startUrl: d.startUrl, name: d.name }));
                case "skills/get":    return sendJson(webwrightBridge.getSkill(d.name));
                case "skills/save":   return sendJson(webwrightBridge.saveSkill({ name: d.name, code: d.code, meta: d.meta }));
                case "skills/remove": return sendJson(webwrightBridge.removeSkill(d.name));
                case "skills/run":    return done(webwrightBridge.runSkill(d.name, d.args));
                default:              return sendJson({ ok: false, error: "unknown webwright op '" + op + "'" }, 404);
            }
        });
        return;
    }
    // v955/v956 — PetFBI shared posting board (local or Google-Sheet backed)
    if (req.method === "GET" && req.url === "/petfbi/board") { petfbiBridge.list().then(sendJson).catch(e => sendJson({ ok: false, error: (e && e.message) || String(e) })); return; }
    // v1635 — BiglyBT control via its Web Remote (Transmission-compatible RPC). Get updates + add/start/stop/remove.
    if (req.method === "GET"  && req.url.split("?")[0] === "/torrent/config") { sendJson(biglybtBridge.getConfig()); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/torrent/config") { readJson((d) => sendJson(biglybtBridge.setConfig(d || {}))); return; }
    if (req.method === "GET"  && req.url.split("?")[0] === "/torrent/status") { biglybtBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET"  && req.url.split("?")[0] === "/torrent/test")   { biglybtBridge.test().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/torrent/add")    { readJson((d) => biglybtBridge.add(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/torrent/start")  { readJson((d) => biglybtBridge.start((d || {}).ids).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/torrent/stop")   { readJson((d) => biglybtBridge.stop((d || {}).ids).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/torrent/remove") { readJson((d) => biglybtBridge.remove((d || {}).ids, (d || {}).deleteData).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/torrent/limits") { readJson((d) => biglybtBridge.setLimits((d || {}).ids, d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/torrent/addfile") { readJson((d) => biglybtBridge.addFile((d || {}).data, (d || {}).paused).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v2347 — native P2P data sharing (WebTorrent). Seed an output folder (e.g. a cell-tracking run) as a torrent
    // and broadcast the magnet on the peer bus so peers can auto-fetch; distinct from the BiglyBT control routes above.
    if (req.method === "GET"  && req.url.split("?")[0] === "/webtorrent/status") { sendJson(webtorrentBridge.status()); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/webtorrent/install") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(webtorrentBridge.install()); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/webtorrent/seed")   { readJson((d) => webtorrentBridge.seedPath((d || {}).path, d || {}).then((r) => { if (r && r.ok) { try { broadcastAll({ type: "webtorrent:offer", magnet: r.magnet, name: r.name, infoHash: r.infoHash, size: r.size }); } catch {} } sendJson(r); }).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/webtorrent/add")    { readJson((d) => webtorrentBridge.addMagnet((d || {}).magnet, (d || {}).dir, d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/webtorrent/remove") { readJson((d) => webtorrentBridge.remove((d || {}).infoHash).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1636 — Peer Avatar Visit Synch: list cached peer avatars + serve a cached file (so the cameo can load the
    // real peer avatar from the local cache instead of re-fetching it across the network).
    if (req.method === "GET" && req.url.split("?")[0] === "/peer-avatar/list") { sendJson(peerAvatarSync.list()); return; }
    if (req.method === "GET" && req.url.split("?")[0].startsWith("/peer-avatar/")) {
        const parts = decodeURIComponent(req.url.split("?")[0]).split("/").filter(Boolean);   // ["peer-avatar", <peer>, <file>]
        if (parts.length >= 3) {
            const fp = peerAvatarSync.filePath(parts[1], parts.slice(2).join("/"));
            if (fp) { const ext = path.extname(fp).toLowerCase(); const ct = ext === ".glb" ? "model/gltf-binary" : ext === ".gltf" ? "model/gltf+json" : ext === ".vrm" ? "application/octet-stream" : "application/octet-stream"; try { const buf = fs.readFileSync(fp); res.writeHead(200, { "Content-Type": ct, "Content-Length": buf.length, "Cache-Control": "no-cache" }); res.end(buf); return; } catch {} }
        }
        res.writeHead(404, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: "not found" })); return;
    }
    // v1629 — Google Maps (key stays server-side). Geocode an address, proxy a static map image, manage the key.
    if (req.method === "GET" && req.url.split("?")[0] === "/maps/config") { sendJson(mapsBridge.getConfig()); return; }
    // v1925 — Postiz social scheduling (post/schedule to 28+ channels; key stays server-side)
    if (req.method === "GET" && req.url.split("?")[0] === "/postiz/config") { sendJson(postizBridge.getConfig()); return; }
    // v1926 — LanguageTool grammar/spell/style checking (self-hosted or public server)
    if (req.method === "GET" && req.url.split("?")[0] === "/lt/config") { sendJson(languagetoolBridge.getConfig()); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/lt/config") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => sendJson(languagetoolBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/lt/check") { readJson(d => { d = d || {}; languagetoolBridge.check(d.text || "", d.language || "auto").then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/lt/languages") { languagetoolBridge.languages().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/postiz/config") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => sendJson(postizBridge.setConfig(d || {}))); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/postiz/channels") { postizBridge.channels().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/postiz/post") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => postizBridge.createPost(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/postiz/posts") { const q = new URLSearchParams(req.url.split("?")[1] || ""); postizBridge.listPosts(q.get("start"), q.get("end")).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    // v1921 — OSM + multi-provider map routes (no Google needed)
    if (req.method === "GET" && req.url.split("?")[0] === "/maps/providers") { sendJson({ ok: true, providers: mapsBridge.mapProviders(), selfHostDir: mapsBridge.selfHostDir() }); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/maps/provider-key") { readJson(d => { d = d || {}; sendJson(mapsBridge.setProviderKey(d.id, d.key)); }); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/maps/selfhost") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => sendJson(mapsBridge.setSelfHostDir((d || {}).dir))); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/maps/tiles") {
        const q = new URLSearchParams(req.url.split("?")[1] || "");
        mapsBridge.osmTiles({ lat: q.get("lat"), lon: q.get("lon"), zoom: q.get("zoom"), cols: q.get("cols"), rows: q.get("rows"), provider: q.get("provider") }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }));
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/maps/cache-area") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => mapsBridge.cacheArea(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/maps/config") { readJson((d) => sendJson(mapsBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/maps/geocode") { readJson((d) => mapsBridge.geocode((d || {}).address).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url.split("?")[0] === "/maps/static") {
        readJson((d) => mapsBridge.staticMap(d || {}).then(r => { if (r && r.ok && r.buf) sendJson({ ok: true, cached: !!r.cached, dataUrl: "data:" + (r.type || "image/png") + ";base64," + r.buf.toString("base64") }); else sendJson({ ok: false, error: (r && r.error) || "static map failed", detail: (r && r.detail) || "" }); }).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return;
    }
    if (petfbiRoutes.part2(req, res, { mapsBridge, petfbiBridge, readJson, sendJson }) !== NEXT) return;   // /petfbi/locate
    // v1122 — generic email rule engine (purpose-neutral; reuses Outlook + mailer).
    if (req.method === "GET" && req.url === "/rules/config") { sendJson(emailRulesBridge.status()); return; }
    if (req.method === "GET" && req.url === "/rules/stats") { sendJson(emailRulesBridge.stats()); return; }
    if (req.method === "POST" && req.url === "/rules/config") { readJson(d => sendJson(emailRulesBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/rules/goforward") { readJson(d => emailRulesBridge.setGoForward(!!(d && d.on)).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }   // v1584
    if (req.method === "GET" && req.url === "/rules/list") { emailRulesBridge.listRules().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/rules/apply") { readJson(d => emailRulesBridge.apply(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "GET" && req.url === "/rules/pyprobe") { emailRulesBridge.probe().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }   // v1582 — Python + openpyxl presence
    if (req.method === "POST" && req.url === "/rules/install-deps") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } emailRulesBridge.installDeps().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/rules/install-python") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } emailRulesBridge.installPython().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/rules/process") { readJson(d => _fireHookOnOk("rule.matched", emailRulesBridge.processInbox(d || {}), r => ({ matched: r.matched || 0, fired: r.fired || 0 }), r => (r.matched || r.fired)).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1134 — Power Automate flow hooks (outbound webhooks on engine events)
    if (req.method === "GET" && req.url === "/flowhooks/list") { sendJson(flowHooksBridge.list()); return; }
    if (req.method === "POST" && req.url === "/flowhooks/save") { readJson(d => sendJson(flowHooksBridge.saveHook(d || {}))); return; }
    if (req.method === "POST" && req.url === "/flowhooks/remove") { readJson(d => sendJson(flowHooksBridge.removeHook((d || {}).id))); return; }
    if (req.method === "POST" && req.url === "/flowhooks/test") { readJson(d => flowHooksBridge.test((d || {}).id).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1135 — BookLore self-hosted library
    if (req.method === "GET" && req.url === "/booklore/config") { sendJson(bookloreBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/booklore/config") { readJson(d => sendJson(bookloreBridge.setConfig(d || {}))); return; }
    if (req.method === "GET" && req.url === "/booklore/status") { bookloreBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    // v1138 — built-in comic viewer (.cbz/.cbr). /comics/page serves raw image bytes.
    if (req.method === "GET" && req.url === "/comics/config") { sendJson(comicBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/comics/config") { readJson(d => sendJson(comicBridge.setConfig(d || {}))); return; }
    if (req.method === "GET" && req.url === "/comics/list") { sendJson(comicBridge.list()); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/comics/pages") { const q = new URLSearchParams(req.url.split("?")[1] || ""); comicBridge.pages(q.get("id")).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/comics/page") {
        const q = new URLSearchParams(req.url.split("?")[1] || "");
        const opts = { crop: q.get("crop") === "1", opt: q.get("opt") === "1", maxDim: +q.get("max") || 0, targetKB: +q.get("kb") || 0, dpi: +q.get("dpi") || 0 };
        comicBridge.page(q.get("id"), q.get("i"), opts).then(r => {
            if (r && r.buf) { res.writeHead(200, { "Content-Type": r.contentType, "Cache-Control": "private, max-age=600" }); res.end(r.buf); }
            else { res.writeHead(404, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: (r && r.error) || "not found" })); }
        }).catch(e => { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) })); });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/comics/page-text") { const q = new URLSearchParams(req.url.split("?")[1] || ""); comicBridge.pageText(q.get("id"), q.get("i")).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/comics/export-images") { readJson(d => comicBridge.exportImages((d || {}).id, (d || {}).dir, d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/comics/delete") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(comicBridge.deleteComic((d || {}).id))); return; }
    // PDF Extract page (pdf-extract.html). Reads folders and MOVES files, so every route is local/trusted only.
    if (req.url.split("?")[0].startsWith("/pdf-extract/")) {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        const pp = req.url.split("?")[0], q = new URLSearchParams(req.url.split("?")[1] || "");
        if (req.method === "GET" && pp === "/pdf-extract/config") { sendJson(pdfExtractBridge.getConfig()); return; }
        if (req.method === "POST" && pp === "/pdf-extract/config") { readJson(d => sendJson(pdfExtractBridge.setConfig(d || {}))); return; }
        if (req.method === "GET" && pp === "/pdf-extract/browse") { sendJson(pdfExtractBridge.browse(q.get("dir"))); return; }
        if (req.method === "POST" && pp === "/pdf-extract/preview") { readJson(d => sendJson(pdfExtractBridge.preview((d || {}).inputs, d || {}))); return; }
        if (req.method === "POST" && pp === "/pdf-extract/start") { readJson(d => sendJson(pdfExtractBridge.start((d || {}).inputs, d || {}))); return; }
        if (req.method === "GET" && pp === "/pdf-extract/status") { sendJson(pdfExtractBridge.status()); return; }
        if (req.method === "POST" && pp === "/pdf-extract/stop") { sendJson(pdfExtractBridge.stop()); return; }
        if (req.method === "POST" && pp === "/pdf-extract/install-pymupdf") { comicBridge.installPymupdf().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
        sendJson({ ok: false, error: "unknown route" }, 404); return;
    }
    if (req.method === "POST" && req.url === "/comics/install-pymupdf") { comicBridge.installPymupdf().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }

    // ---- v1551 external-repo front-ends: codegraph / dev-browser / humanizer ----
    if (req.url.split("?")[0] === "/codegraph/status") { const q = new URLSearchParams(req.url.split("?")[1] || ""); codegraphBridge.status(q.get("project")).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url === "/codegraph/config") { sendJson(codegraphBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/codegraph/config") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(codegraphBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/codegraph/install") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } codegraphBridge.install().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/codegraph/init") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => codegraphBridge.init((d || {}).project).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/codegraph/uninit") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => codegraphBridge.uninit((d || {}).project).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/codegraph/graph") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } const q = new URLSearchParams(req.url.split("?")[1] || ""); codegraphBridge.graph(q.get("project"), q.get("nodes"), q.get("edges")).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }

    if (req.url.split("?")[0] === "/devbrowser/status") { devBrowserBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url === "/devbrowser/config") { sendJson(devBrowserBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/devbrowser/config") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(devBrowserBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/devbrowser/install") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } devBrowserBridge.install().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/devbrowser/run") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => devBrowserBridge.runScript((d || {}).script, d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }

    if (req.url.split("?")[0] === "/humanizer/status") { humanizerBridge.status(_ollamaBase()).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url === "/humanizer/config") { sendJson(humanizerBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/humanizer/config") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(humanizerBridge.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/humanizer/install") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } humanizerBridge.install().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/humanizer/humanize") { readJson(d => humanizerBridge.humanize(Object.assign({}, d || {}, { ollamaBase: _ollamaBase() })).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (kpopRoutes.part3(req, res, { fs, os, path, sendJson }) !== NEXT) return;   // /kpop/crash
    if (capRoutes.part1(req, res, { _capPolicy, _capQ, _isLocalReq, _isTrustedReq, _selfProxyCaps, capabilityProxy, geminiCommentator, generateAsset, haBridge, readJson, sendJson }) !== NEXT) return;   // /cap/run and the 6 after it
    if (keyRoutes.part1(req, res, { _isTrustedReq, _keyRequests, _newKeyReq, _peerBase, _peerJSON, _readSecret, _swekCrypto, aiCreds, authEnabled, geminiCommentator, haBridge, keyTransfer, readJson, sendJson, verifyPw }) !== NEXT) return;   // /key/request and the 5 after it
    if (updateRoutes.part1(req, res, { _applyIncremental, _currentVersion, _driveCheck, _driveConfig, _isTrustedReq, _selfId, assetSync, driveOauth, driveSync, live, peerIdentity, readJson, sendJson }) !== NEXT) return;   // /update/apply and the 5 after it
    if (brewRoutes.part1(req, res, { _isTrustedReq, brewFormulaBridge, buildName, fs, githubBridge, path, readJson, sendJson, sysadminBridge }) !== NEXT) return;   // /brew/publish-tap and the 1 after it
    if (updateRoutes.part2(req, res, { __dirname, _currentVersion, _driveConfig, _driveVaultSet, _isTrustedReq, driveOauth, driveSync, fs, live, path, readJson, sendJson }) !== NEXT) return;   // /update/drive/create-folder and the 5 after it
    if (req.method === "GET" && req.url.split("?")[0] === "/node/caps") {
        let s = {}; try { s = assetSync.getSettings(); } catch {}
        Promise.all([rustdeskBridge.selfId(), tailremoteBridge.status().catch(() => null)]).then(([rid, _tr]) => {
            const reply = (cams) => sendJson({ ok: true, modelSync: !!s.autoSync, cpuShare: !!s.aiWorker, cameras: cams | 0, gpu: _capsGpuName(), gpuAvail: !!_capsGpuName(), tailremote: (_tr && _tr.url) || null, tailremoteCan: tailremoteBridge.canInstall(), rustdeskId: rid || null, consoleAgeMs: (typeof _lastConsoleHit === "number" && _lastConsoleHit) ? (Date.now() - _lastConsoleHit) : null, /* v2924 peer-console-age */ id: (function(){try{return peerIdentity.self().id}catch{return null}})(), name: (function(){try{return peerIdentity.self().name}catch{return null}})(), text2voxel: _hasText2Voxel(), ha: _hasHa() });
            try { go2rtcBridge.streamsList((sl) => reply((sl && Array.isArray(sl.streams)) ? sl.streams.length : 0)); }
            catch { reply(0); }
        });
        return;
    }
    if (peerRoutes.part4(req, res, { _peerBase, _peerPresence, assetDiscovery, assetSync, netMeter, PORT, sendJson }) !== NEXT) return;   // /peer/list
    // --- SweK internal chat: another box delivers a message here ---
    // v1777 — chat file blob routes ---------------------------------------------------------------
    // GET /swek/chat/blob/<id>        serve a stored blob (LAN-public, no auth; a page of another box asks for it through its own bridge, boxDoor)
    // GET /swek/chat/blob/<id>/meta   return {name,type,size} without body
    // POST /swek/chat/blob            store a new blob {name,type,data(base64)} -> {ok,id,url,size}
    // POST /swek/chat/blob/relay      (trusted) upload to cloudLink.uploadBlob() -> cloud URL for cross-NAT
    const _chatBlobPath = req.url.split("?")[0];
    if (swekRoutes.part1(req, res, { _BLOB_FILE_MAX, _BLOB_TTL, _blobPut, _blobStore, _chatBlobPath, _chatPeers, _chatPush, _hasHa, _isTrustedReq, _peerBase, _proxyCapability, _sanitizeChatFiles, _sanitizeEnc, assetSync, cloudLink, haBridge, peerIdentity, PORT, readJson, sendJson }) !== NEXT) return;   // /swek/chat/blob and the 2 after it
    // --- EV bot pirates: an idle box can launch headless pirate ghost-ships into a presence room (ev/evBot.mjs) ---
    if (req.method === "POST" && req.url.split("?")[0] === "/evbot/start") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson((d) => {
            const url = String((d && d.url) || "").trim().replace(/\/+$/, "");
            if (!/^https?:\/\//.test(url)) { sendJson({ ok: false, error: "rendezvous url required (http[s]://...)" }); return; }
            const room = String((d && d.room) || "default").slice(0, 80);
            const count = Math.max(1, Math.min(12, parseInt((d && d.count) || 2, 10) || 2));
            const system = (d && d.system != null && d.system !== "") ? String(parseInt(d.system, 10)) : "";
            _evbotStop();
            try {
                const path = require("path"), botFile = path.join(__dirname, "..", "ev", "evBot.mjs");
                const env = Object.assign({}, process.env, { SWEK_BOT_URL: url, SWEK_BOT_ROOM: room, SWEK_BOT_COUNT: String(count) });
                if (system) env.SWEK_BOT_SYSTEM = system;
                _evbotProc = require("child_process").spawn(process.execPath, [botFile], { env, stdio: "ignore", detached: false });
                _evbotMeta = { url, room, count, system: system || null, pid: _evbotProc.pid, startedAt: Date.now() };
                _evbotProc.on("exit", () => { _evbotProc = null; _evbotMeta = null; });
                sendJson({ ok: true, running: true, pid: _evbotProc.pid, count, url, room, system: system || null });
            } catch (e) { _evbotProc = null; _evbotMeta = null; sendJson({ ok: false, error: String((e && e.message) || e) }, 500); }
        });
        return;
    }
    if (req.method === "POST" && req.url.split("?")[0] === "/evbot/stop") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        _evbotStop(); sendJson({ ok: true, running: false }); return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/evbot/status") {
        sendJson({ ok: true, running: !!_evbotProc, bot: _evbotMeta || null }); return;
    }
    if (swekRoutes.part2(req, res, { _chatLog, live, sendJson }) !== NEXT) return;   // /swek/chat/poll
    if (visitorRoutes.part1(req, res, { _chatPush, _isRemoteReq, _isTrustedReq, _remoteSeen, _visitorAdd, _visitorRateOk, _visitorThread, _visitorThreads, _visitorThreadsList, live, peerIdentity, readJson, remoteVisitors, sendJson }) !== NEXT) return;   // /visitor/geo and the 6 after it
    if (peerRoutes.part5(req, res, { _HA_NAME_RE, _peerBase, _peerJSON, assetSync, os, packagerBridge, peerIdentity, PORT, readJson, sendJson }) !== NEXT) return;   // /peer/tailremote/install and the 7 after it

    // ---- v1552 peer announcements (visiting-avatar cameo / toast fallback) ----
    if (req.method === "POST" && req.url === "/announce") {
        readJson(d => { try { const r = announceBridge.receive(d || {}); if (r && r.new) { const a = r.announcement; try { console.log("[peer] " + ((a.annKind === "update" || a.kind === "update") ? a.text : ((a.fromName ? a.fromName + ": " : "") + a.text))); } catch {} pushAvatarEvent({ kind: "announce", id: a.id, from: a.from, fromName: a.fromName, avatar: a.avatar, annKind: a.kind, text: a.text, gestures: a.gestures, ttlMs: a.ttlMs }); pushAvatarEvent(a.stream
                        // v2209 -- a CAST: the peer is offering a stream, not just saying something. The toast
                        // carries the url so a surface can open it; the url was validated by announceBridge
                        // before it ever reached here, because a url from the network is a url a page opens.
                        ? { kind: "toast", title: "\uD83D\uDCFA " + a.fromName, message: a.text, url: a.stream.url, stream: a.stream }
                        : { kind: "toast", title: "\uD83D\uDCE3 " + a.fromName, message: a.text }); if (a.avatar) { try { peerAvatarSync.pull(a.fromName || a.from, a.avatar, a.from).catch(() => {}); } catch {} } } sendJson({ ok: true, received: !!(r && r.new) }); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } });
        return;
    }
    if (castRoutes.part1(req, res, { _announcePeers, _isTrustedReq, announceBridge, assetSync, cloudLink, go2rtcBridge, live, PORT, readJson, sendJson }) !== NEXT) return;   // /cast
    if (req.method === "GET" && req.url.split("?")[0] === "/announce/recent") { const q = new URLSearchParams(req.url.split("?")[1] || ""); sendJson({ ok: true, recent: announceBridge.recent(q.get("since")) }); return; }
    if (req.method === "GET" && req.url === "/announce/settings") { sendJson(announceBridge.getSettings()); return; }
    if (req.method === "POST" && req.url === "/announce/settings") { if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(announceBridge.setSettings(d || {}))); return; }
    if (req.method === "POST" && req.url === "/announce/broadcast") {
        if (!(_isTrustedReq(req))) { sendJson({ ok: false, error: "local only" }, 403); return; }
        readJson(d => {
            d = d || {};
            const payload = { fromName: announceBridge.hostName(), avatar: currentAvatarUrl || "", kind: d.kind || "info", text: String(d.text || "Hello from " + announceBridge.hostName()), gestures: d.gestures, ttlMs: d.ttlMs };
            const peers = _announcePeers();
            announceBridge.broadcast(payload, peers, assetSync.selfUrl(PORT)).then(r => {
                // also play it locally so the sender sees the cameo too
                try { const a = r.announcement; pushAvatarEvent({ kind: "announce", id: a.id + "-self", from: a.from, fromName: a.fromName + " (you)", avatar: a.avatar, annKind: a.kind, text: a.text, gestures: a.gestures, ttlMs: a.ttlMs }); } catch {}
                try { if (r && r.announcement) cloudLink.publishAnnounce(r.announcement); } catch {}   // v1618 — fan across networks via the cloud too
                sendJson(r);
            }).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }));
        });
        return;
    }
    // v1199 — Auto-Install: registry of demo/panel deps + global/per-item auto toggle.
    if (req.method === "GET"  && req.url === "/autoinstall/list") { sendJson(autoInstall.list()); return; }
    if (req.method === "GET"  && req.url === "/autoinstall/cap") { sendJson({ ok: true, autoCapMB: autoInstall.capMB(), default: autoInstall.DEFAULT_CAP_MB, unlimited: autoInstall.capMB() === 0 }); return; }
    if (req.method === "POST" && req.url === "/autoinstall/cap") { readJson(d => sendJson(autoInstall.setCapMB((d || {}).mb))); return; }
    if (req.method === "GET"  && req.url.split("?")[0] === "/autoinstall/preflight") { const u = new URL(req.url, "http://x"); sendJson(autoInstall.preflight(u.searchParams.get("id"))); return; }
    if (req.method === "POST" && req.url === "/autoinstall/pref") { readJson(d => { d = d || {}; if (typeof d.global === "boolean") autoInstall.setGlobal(d.global); if (d.id) autoInstall.setPref(d.id, !!d.on); sendJson(autoInstall.list()); }); return; }
    if (req.method === "POST" && req.url === "/autoinstall/run") { readJson(d => sendJson(autoInstall.run((d || {}).id, { force: !!(d && d.force) }))); return; }
    if (req.method === "POST" && req.url === "/autoinstall/ensure") { readJson(d => sendJson(autoInstall.ensure((d || {}).id))); return; }
    // v1136 — Printing Press agent-CLI catalog + run
    if (req.method === "GET" && req.url.split("?")[0] === "/printingpress/catalog") { printingPressBridge.catalog({ refresh: /refresh=1/.test(req.url) }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/printingpress/run") { readJson(d => printingPressBridge.run((d || {}).api, (d || {}).args).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1136 — AgentCookie (macOS-only cookie/session sync)
    if (req.method === "GET" && req.url === "/agentcookie/status") { agentCookieBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/agentcookie/start") { readJson(d => agentCookieBridge.start(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/agentcookie/stop") { sendJson(agentCookieBridge.stop()); return; }
    if (req.method === "POST" && req.url === "/rules/autopoll") { readJson(d => sendJson(emailRulesBridge.autoPoll(d || {}))); return; }
    if (req.method === "POST" && req.url === "/rules/forgetseen") { sendJson(emailRulesBridge.forgetSeen()); return; }
    if (req.method === "POST" && req.url === "/rules/write") { readJson(d => emailRulesBridge.writeRules((d || {}).rules, { path: (d || {}).path }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/rules/template") { readJson(d => emailRulesBridge.newTemplate((d || {}).path).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/rules/export-csv") { readJson(d => emailRulesBridge.exportCsv((d || {}).path).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/rules/log") { const q = new URLSearchParams(req.url.split("?")[1] || ""); sendJson(emailRulesBridge.getLog(q.get("n"))); return; }
    if (req.method === "GET" && req.url === "/rules/pending") { sendJson(emailRulesBridge.listPending()); return; }
    if (req.method === "POST" && req.url === "/rules/approve") { readJson(d => emailRulesBridge.approvePending((d || {}).id).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/rules/reject") { readJson(d => sendJson(emailRulesBridge.rejectPending((d || {}).id))); return; }
    // v1124 — assemble VBA module folders into workbooks (Excel COM).
    if (req.method === "GET" && req.url === "/workbook/folders") { sendJson(workbookBridge.listVbaFolders()); return; }
    if (req.method === "POST" && req.url === "/workbook/assemble") { readJson(d => workbookBridge.assemble(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1125 — Gmail-safe copy of the engine (rename blocked exts, strip secrets, zip).
    if (req.method === "GET" && req.url === "/package/info") { let _pid = null; try { _pid = peerIdentity.self(); } catch {} sendJson({ ok: true, version: packagerBridge.engineVersion(), externalAssetsDir: packagerBridge.externalAssetsDir(), id: _pid && _pid.id, name: _pid && _pid.name }); return; }   // v2068 -- peer dedup: expose stable identity so autoPull collapses one box's many URLs (LAN IP + tunnel + VM adapters) into one peer
    if (req.method === "POST" && req.url === "/package/gmailsafe") { readJson(d => packagerBridge.makeGmailSafe(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "GET" && req.url === "/package/progress") { sendJson(packagerBridge.progress()); return; }
    if (req.method === "POST" && req.url === "/package/gmailsafe-from-zip") { readJson(d => packagerBridge.makeGmailSafeFromZip(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1126 -- the GitHub manager. 2026-12-24 -- all 38 of its routes are in ai-bridge/routes/github.js: the first family taken out of this file, which is one request handler of 1 MB.
    if (githubRoutes(req, res, { sendJson, readJson, githubBridge, _isTrustedReq })) return;
    if (req.method === "GET" && req.url.startsWith("/city/")) { if (!_isOwner(req)) { sendJson({ ok: false, error: "for the owner of this SweK" }, 403); return; } if (cityStore.route(req, res)) return; }   // 2026-12-30
    if (townRoutes(req, res, { sendJson, readJson, _isTrustedReq, _isRemoteReq, machines: townMachines, home: townHome, clips: townClips, scan: townScan, corners: phoneDoor, movie: townFilm, scanOwner: _isOwner, keys: flyKeys, quake: quakeHost, doom: doomHost, vegas: nvForever, door: townDoor, things: townThings, peers: townPeers, mind: townMind, here: _isLocalReq, owner: (r) => !tunnelVisitor.viaTunnel(r) && (_isLocalReq(r) || _isLan(r)), links: () => { let far = null; try { far = require("./tunnelHealth.js").shareableTunnelUrl(hostingBridge.tunnelStatus()) || null; } catch {} return { near: lanBaseUrl(), far }; } })) return;
    // v1983 — headless render QA (tools/render-qa). Trusted/local-only: it spawns a browser + reads local
    // screenshots of this machine's pages, so keep it off the public tunnel.
    if (req.method === "GET" && req.url === "/render-qa/pages") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } Promise.resolve(renderQaBridge.pages()).then((r) => sendJson(r)).catch((e) => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
    if (req.method === "GET" && req.url === "/render-qa/status") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(renderQaBridge.status()); return; }
    if (req.method === "POST" && req.url === "/render-qa/run") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(renderQaBridge.run(d || {}))); return; }
    if (req.method === "POST" && req.url === "/render-qa/install") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(renderQaBridge.install()); return; }
    if (req.method === "POST" && req.url === "/render-qa/stop") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(renderQaBridge.stop()); return; }
    if (req.method === "GET" && req.url === "/watch-skill/status") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(watchSkillBridge.status()); return; }
    if (req.method === "POST" && req.url === "/watch-skill/recheck") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson({ ok: true, installed: watchSkillBridge.recheck() }); return; }
    if (req.method === "POST" && req.url === "/watch-skill/run") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } readJson(d => sendJson(watchSkillBridge.run((d && d.args) || []))); return; }
    if (req.method === "POST" && req.url === "/watch-skill/stop") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; } sendJson(watchSkillBridge.stop()); return; }
    // record a SweK page + run watch-skill's LOOP against plain-language criteria. RIG-only (needs watch-skill installed).
    if (req.method === "POST" && req.url === "/qa/watch") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        readJson(d => { d = d || {}; const host = (req.headers && req.headers.host) || ("127.0.0.1:" + (typeof PORT !== "undefined" ? PORT : 8787));
            const url = d.url || ("http://" + host + "/" + String(d.page || "").replace(/^\/+/, ""));
            sendJson(watchSkillBridge.watchPage({ url, criteria: d.criteria, seconds: d.seconds || 12, extraArgs: d.extraArgs })); });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0].startsWith("/render-qa/out/")) {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        const rel = decodeURIComponent(req.url.split("?")[0].slice("/render-qa/out/".length));
        const fp = renderQaBridge.outFile(rel);
        if (!fp) { res.writeHead(404, { "Content-Type": "text/plain" }); res.end("not found"); return; }
        sendFile(fp, res, req.method, req); return;
    }
    // v1984 — machine-environment doctor: per-machine PATH/binary/daemon/port/disk/camera sanity, each with a
    // fix hint. Trusted/local-only (it reveals this box's paths + config). doctor.html reads this.
      // v2559 -- /rig/list and /rig/run. One click, it runs, you see the REAL exit code. Not scraped text:
      // v2544 shipped past a gate because a pipe ate an exit status, and grepping stdout for "all checks pass"
      // would rebuild that bug in a browser. A CONTROL THAT CANNOT FAIL IS DECORATION.
      try { if (require("./rigRunner.js").handle(req, res)) return; } catch (e) { console.warn("[rig]", e && e.message); }
      // v2655 -- GET /fingerprint (this box) and POST /fingerprint/collect (compare the fleet). Cross-arch determinism, remotely.
      try { if (require("./fingerprintBridge.js").handle(req, res)) return; } catch (e) { console.warn("[fingerprint]", e && e.message); }
    if (req.method === "GET" && req.url.split("?")[0] === "/doctor") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        doctorBridge.run().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return;
    }
    // v2370 — bot muster: plan/launch/status/dismiss a squad of brain pilots for a LAN skirmish. Local-only (spawns
    // processes + reveals the presence url). muster.html drives these.
    if (req.url.split("?")[0].startsWith("/muster/")) {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        const mp = req.url.split("?")[0];
        if (req.method === "GET" && mp === "/muster/plan") { const q = Object.fromEntries(new URLSearchParams(req.url.split("?")[1] || "")); musterBridge.plan({ count: +q.count || 4, npcCount: +q.npcCount || 40, room: q.room, system: q.system != null ? +q.system : undefined, url: q.url }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500)); return; }
        if (req.method === "POST" && mp === "/muster/launch") { readJson(d => musterBridge.launch(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }, 500))); return; }
        if (req.method === "GET" && mp === "/muster/status") { sendJson(musterBridge.status()); return; }
        if (req.method === "POST" && mp === "/muster/dismiss") { readJson(d => sendJson(musterBridge.dismiss(d && d.id))); return; }
    }
    // v2370 — comic-translate front door: detect/install/launch/stop the rig-side Python translator. Local-only.
    if (req.url.split("?")[0].startsWith("/comic/")) {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        const cp = req.url.split("?")[0];
        if (req.method === "GET" && cp === "/comic/status") { sendJson(comicTranslateBridge.status()); return; }
        if (req.method === "POST" && cp === "/comic/install") { sendJson(comicTranslateBridge.install()); return; }
        if (req.method === "POST" && cp === "/comic/launch") { sendJson(comicTranslateBridge.launch()); return; }
        if (req.method === "POST" && cp === "/comic/stop") { sendJson(comicTranslateBridge.stop()); return; }
    }
    // v4107 — pairlane (kiyo-e/pairlane, MIT): browser-to-browser file transfer for somebody who has NOTHING
    // installed, which is the one case webtorrent / copyparty / the trusted-peer path all miss.
    //
    // *** LOCAL-ONLY, AND THAT IS NOT BOILERPLATE HERE. *** These routes spawn a process AND publish a chosen
    // file to anyone holding the room URL. That URL carries the decryption key in its fragment, so /pairlane/
    // status returns a BEARER SECRET -- a LAN-reachable version of this route would hand every peer on the
    // network the ability to start a send and read back the link for it.
    //
    // Lazily required, same discipline as sharpBridge: a tree missing the file still boots.
    //
    // v4109 — Keith: "can we call a mac peer to start the pairlane bridge, like we do with other mac services?"
    // pairlane refuses on win32 (its own README lists Linux/macOS only), and Keith's primary rig is win32 --
    // so on that box THIS FAR is the end of the road without a relay. raycastBridge's /raycast/relay +
    // /raycast/peer-exec is the SAME SHAPE this need already has an answer for (Raycast is also darwin-only
    // and the PC drives it through a known mesh peer), so it is reused rather than reinvented: a PC-side
    // /pairlane/relay forwards a whitelisted action to a KNOWN peer's /pairlane/peer-exec, which runs it
    // locally there and returns the result. Two different trust levels on purpose, same split raycast draws:
    // relay is _isTrustedReq ONLY (this box's own owner decides who gets driven), peer-exec accepts a trusted
    // caller OR a KNOWN MESH PEER (so the relay itself, calling FROM the PC, is recognised on the Mac side).
    const PB = () => require("./pairlaneBridge.js");
    async function _pairlanePeerAction(action, d) {
        const P = PB();
        switch (action) {
            case "status":  return P.status();
            case "send":    return P.send((d && d.file) || "", { encrypt: !d || d.encrypt !== false });
            case "receive": return P.receive((d && d.room) || "", (d && d.outputDir) || "");
            case "stop":    return P.stop((d && d.id) || "");
            case "config":  return P.setConfig(d || {});
            default: return { ok: false, error: "unknown action", allow: ["status", "send", "receive", "stop", "config"] };
        }
    }
    if (req.method === "POST" && req.url === "/pairlane/peer-exec") {
        if (!_isTrustedReq(req) && !_knownPeerReq(req)) { sendJson({ ok: false, error: "trusted or known mesh peer only" }, 403); return; }
        readJson((d) => { _pairlanePeerAction(String((d && d.action) || ""), d).then(sendJson).catch(e => sendJson({ ok: false, error: String((e && e.message) || e) }, 500)); });
        return;
    }
    if (req.method === "POST" && req.url === "/pairlane/relay") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        readJson((d) => {
            (async () => {
                const peer = String((d && d.peer) || "").replace(/\/+$/, "");
                const known = new Set();
                try { for (const u of assetSync.loadPeers()) known.add(String(u).replace(/\/+$/, "")); } catch {}
                try { for (const dd of assetDiscovery.discovered()) if (dd && dd.url) known.add(String(dd.url).replace(/\/+$/, "")); } catch {}
                try { for (const u of tunnelRegistry.aliveUrls()) known.add(String(u).replace(/\/+$/, "")); } catch {}
                if (!known.has(peer)) { sendJson({ ok: false, error: "peer not in the known mesh (pair it first — LAN discovery or /net/peer/external)", knownCount: known.size }); return; }
                const body = Object.assign({}, d || {}); delete body.peer;
                const r = await _peerJSON(peer, "/pairlane/peer-exec", "POST", body, 15000);
                sendJson(r || { ok: false, error: "peer did not answer" });
            })().catch(e => sendJson({ ok: false, error: String((e && e.message) || e) }, 500));
        });
        return;
    }
    if (req.url.split("?")[0].startsWith("/pairlane/")) {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "local only" }, 403); return; }
        const pp = req.url.split("?")[0];
        try {
            if (req.method === "GET" && pp === "/pairlane/status") { sendJson(PB().status()); return; }
            if (req.method === "POST" && pp === "/pairlane/send") { readJson(d => sendJson(PB().send((d || {}).file, d || {}))); return; }
            if (req.method === "POST" && pp === "/pairlane/receive") { readJson(d => sendJson(PB().receive((d || {}).room, (d || {}).outputDir))); return; }
            if (req.method === "POST" && pp === "/pairlane/stop") { readJson(d => sendJson(PB().stop((d || {}).id))); return; }
            if (req.method === "POST" && pp === "/pairlane/config") { readJson(d => sendJson(PB().setConfig(d || {}))); return; }
        } catch (e) { sendJson({ ok: false, error: "pairlane bridge unavailable: " + String(e && e.message || e) }); return; }
    }
    // v3964 -- clone -> verify -> STOP, with publish behind the verdict. Keith asked for one button to start the
    // chain; the chain deliberately does NOT reach the release. See sourceChainBridge.js for why the middle step
    // is the one that has to be looked at: a subtly broken tree boots fine and packages fine, and a release is
    // the hardest action here to take back.
    //
    // *** REQUIRED AT THE TOP AND DISPATCHED BY ITS OWN NAME, WHICH IS NOT COSMETIC. *** The first cut lazily
    // required it into a local `_chain` inside a try/catch, and bridgeCensus went red: "IMPORTED BUT NEVER
    // ROUTED -- dead code carrying a route table". It looks for `<bridgeName>.owns(` in this file, and an alias
    // hides the wiring from the one gate whose entire job is noticing a bridge nobody reaches -- which is the
    // v3963 defect this round is still cleaning up after. A convention a census cannot see is not a convention.
    if (sourceChainBridge.owns(req.url) && sourceChainBridge.handle(req, res, sendJson)) return;
    // v3948 — apple/ml-sharp: one photograph -> a 3D Gaussian splat .ply, which engine/splatParser.js and
    // SplatRenderer.js already read. Lazily required so a box without the bridge file still boots, and so the
    // python probe in status() only runs when somebody actually asks.
    // *** status() CARRIES THE LICENCE IN EVERY REPLY ON PURPOSE: *** the weights are research-only and this
    // engine publishes public release zips, so the terms belong in front of whoever is about to press the
    // button, not in a header they read once.
    if (req.url.split("?")[0] === "/sharp/status" && req.method === "GET") {
        try { require("./sharpBridge.js").status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }
        catch (e) { sendJson({ ok: false, error: "sharp bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    // v3949 — the Modal endpoint + its token. Written to ~/.voxelbridge/sharp.json (0600), OUTSIDE the engine
    // tree, which is githubBridge's rule for exactly the same reason: a file that is not in the tree cannot be
    // swept into a release by anything. The token is never echoed back, only whether there is one.
    if (req.url === "/sharp/config" && req.method === "POST") {
        readJson(d => {
            try { sendJson(require("./sharpBridge.js").setConfig(d || {})); }
            catch (e) { sendJson({ ok: false, error: "sharp bridge unavailable: " + String(e && e.message || e) }); }
        });
        return;
    }
    if (req.url === "/sharp/predict" && req.method === "POST") {
        readJson(d => {
            try { require("./sharpBridge.js").predict(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }
            catch (e) { sendJson({ ok: false, error: "sharp bridge unavailable: " + String(e && e.message || e) }); }
        });
        return;
    }
    // v4104 — Install button: clone apple/ml-sharp (outside the tree) then pip-install its requirements.
    // Fire-and-poll like every other long-running install in this tree (autoInstall.js, comicTranslateBridge.js)
    // — install() returns the moment the job STARTS, not when it finishes; the panel reads progress back off
    // the installJob field /sharp/status already carries.
    if (req.url === "/sharp/install" && req.method === "POST") {
        try { sendJson(require("./sharpBridge.js").install()); }
        catch (e) { sendJson({ ok: false, error: "sharp bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }

    // qrBridge wiring — local, server-side QR render for fabric.html's HOP 3 "remote viewer" button,
    // which used to send the live tunnel URL to the external api.qrserver.com just to draw a QR image. Lazily
    // required, same discipline as /sharp/*: a tree missing qrBridge.js (or @napi-rs/canvas) still
    // boots. 503 on any failure (canvas unavailable, encode failure) is deliberate, not 404/500 —
    // fabric.html's <img onerror> treats any non-2xx the same, so 503 ("this optional feature isn't up
    // right now") reads correctly there and in a browser network tab alike, the same signal
    // /immich/thumb already gives its own <img> consumer for the identical "upstream not available"
    // shape. `data` is untrusted, GET, reachable from any origin — validated before qrBridge is ever
    // asked to encode it: missing/empty and over-length are both a plain 400, no encode attempted.
    if (req.method === "GET" && req.url.split("?")[0] === "/qr.png") {
        let qrBridge;
        try { qrBridge = require("./qrBridge.js"); }
        catch (e) { sendJson({ ok: false, error: "qr bridge unavailable: " + String(e && e.message || e) }, 503); return; }
        const q = new URLSearchParams(req.url.split("?")[1] || "");
        const data = q.get("data") || "";
        if (!data) { sendJson({ ok: false, error: "missing data" }, 400); return; }
        if (data.length > qrBridge.MAX_DATA_LEN) { sendJson({ ok: false, error: "data too long (max " + qrBridge.MAX_DATA_LEN + " chars)" }, 400); return; }
        qrBridge.renderQrPng(data).then(r => {
            if (r && r.ok) { res.writeHead(200, { "Content-Type": "image/png", "Content-Length": r.png.length, "Cache-Control": "no-store" }); res.end(r.png); }
            else { sendJson(r || { ok: false, error: "qr render failed" }, 503); }
        }).catch(e => { try { sendJson({ ok: false, error: String(e && e.message || e) }, 503); } catch {} });
        return;
    }

    // --- voxtral: the install button for voxtral.html's engine -------------------------------------
    // v4116 -- Keith: "we have a button to do the install?" v4115 shipped the page with the clone-and-copy
    // written out as two shell lines, and a feature whose setup is a paste-this-into-a-terminal is one most
    // people will not use. Same fire-and-poll shape as /sharp/install: install() returns when the job STARTS.
    //
    // *** IT STAGES OUTSIDE THE TREE, WHICH IS THE POINT. *** packagerBridge's SKIP_DIRS does NOT contain
    // `vendor/`, so a button that copied into vendor/voxtral/ would add 9.4 MB to every release zip and undo
    // v4115's whole reason for not vendoring it. The engine lands in ~/.voxelbridge/voxtral-engine and is
    // SERVED from there by the route below.
    if (req.url.split("?")[0] === "/voxtral/status" && req.method === "GET") {
        try { require("./voxtralBridge.js").status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }
        catch (e) { sendJson({ ok: false, error: "voxtral bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.url === "/voxtral/install" && req.method === "POST") {
        try { sendJson(require("./voxtralBridge.js").install()); }
        catch (e) { sendJson({ ok: false, error: "voxtral bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    // Serve one staged artefact. *** THE NAME IS NEVER JOINED ONTO A PATH HERE: *** engineFile() matches it
    // against the two pinned artefact names and returns null for anything else, so a request path -- which is
    // attacker-controlled -- cannot walk out of the engine directory.
    if (req.method === "GET" && req.url.split("?")[0].startsWith("/voxtral/engine/")) {
        const want = decodeURIComponent(req.url.split("?")[0].slice("/voxtral/engine/".length));
        let vb = null;
        try { vb = require("./voxtralBridge.js"); } catch (e) { res.writeHead(404); res.end("voxtral bridge unavailable"); return; }
        vb.engineFile(want).then((abs) => {
            if (!abs) { res.writeHead(404); res.end("not staged"); return; }
            res.writeHead(200, { "Content-Type": /\.wasm$/.test(abs) ? "application/wasm" : "text/javascript",
                                 "Content-Length": fs.statSync(abs).size, "Cache-Control": "no-cache" });
            if (req.method === "HEAD") { res.end(); return; }
            fs.createReadStream(abs).pipe(res);
        }).catch((e) => { res.writeHead(500); res.end(String(e && e.message || e)); });
        return;
    }
    // --- galaxy-profile: install button for vinimlo/galaxy-profile (GPL-3.0), never vendored ---------
    // v4124 -- Keith: is it allowed to not vendor a repo but offer to install and run it for the user? Yes, the
    // same reasoning voxtral's engine and webrtx's build already use: cloning a PUBLIC repo onto the user's OWN
    // machine and running it as its own process is not distributing it. Pinned to a reviewed commit (see the
    // bridge's own header) rather than trusting `main` to stay what it was read as. Same fire-and-poll shape as
    // /sharp/install and /voxtral/install for the clone+venv+pip job; /galaxy/generate is bounded (a couple of
    // GitHub API calls) so it is awaited directly and the 4 SVGs travel in the one response body.
    if (req.url.split("?")[0] === "/galaxy/status" && req.method === "GET") {
        try { require("./galaxyProfileBridge.js").status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }
        catch (e) { sendJson({ ok: false, error: "galaxy-profile bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.url === "/galaxy/install" && req.method === "POST") {
        try { sendJson(require("./galaxyProfileBridge.js").install()); }
        catch (e) { sendJson({ ok: false, error: "galaxy-profile bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.url === "/galaxy/generate" && req.method === "POST") {
        readJson(d => {
            try { require("./galaxyProfileBridge.js").generate(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }
            catch (e) { sendJson({ ok: false, error: "galaxy-profile bridge unavailable: " + String(e && e.message || e) }); }
        });
        return;
    }

    // --- app installs: Nectarlink (thtbee/nectarlink) and DuoDesk (0xCodez/DuoDesk), pinned binary installers ---
    // Keith 2026-11-03: "let's also do the DuoDesk and Nectarlink installs." Both ship unsigned binaries, so this is voxtral's shape (pin the BYTES: size and SHA-256
    // per asset) rather than galaxy-profile's (pin a commit). /apps/status is information and open; /apps/download writes to disk and /apps/launch RUNS A FILE ON
    // THIS MACHINE, so both are the host's alone: _isLocalReq alone is not enough, because cloudflared connects from loopback and a Public-tunnel viewer would
    // pass it -- hence the _isRemoteReq refusal as well (the same pair line ~8143 uses for remote POSTs).
    if (req.url.split("?")[0] === "/apps/status" && req.method === "GET") {
        try { sendJson({ ...require("./appInstallBridge.js").status(), local: _isLocalReq(req) && !_isRemoteReq(req) }); }
        catch (e) { sendJson({ ok: false, error: "app install bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if ((req.url === "/apps/download" || req.url === "/apps/launch") && req.method === "POST") {
        if (!_isLocalReq(req) || _isRemoteReq(req)) { sendJson({ ok: false, error: "installing is done from the machine that runs the engine, not from a remote session" }, 403); return; }
        readJson(d => {
            d = d || {};
            try {
                const ab = require("./appInstallBridge.js");
                if (req.url === "/apps/download") sendJson(ab.download(String(d.id || ""), String(d.name || "")));
                else ab.launch(String(d.id || ""), String(d.name || ""), { confirm: d.confirm === true }).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }));
            } catch (e) { sendJson({ ok: false, error: "app install bridge unavailable: " + String(e && e.message || e) }); }
        });
        return;
    }

    if (tinydroidRoutes(req, res, { sendJson, readJson, _isLocalReq, _isRemoteReq })) return;   // Android apps in a window: tinydroid.html

    // --- grdpwasm: install button for nakagami/grdpwasm (GPL-3.0), never vendored ---------------------
    // v4138 -- an RDP client that runs in the browser. Same non-vendoring reasoning as /galaxy above, and the
    // same commit pin. THE DIFFERENCE IS THE BIND ADDRESS: their proxy defaults to :8080, accepts any origin,
    // and dials whatever host:port the query string names -- three reasonable choices that together make an
    // open TCP relay. It is started on 127.0.0.1 using THEIR OWN -listen flag, so their code is unmodified and
    // the relay is not published to the LAN. /grdpwasm/start takes an optional host, and the bridge returns a
    // warning whenever that host is not loopback.
    if (req.url.split("?")[0] === "/grdpwasm/status" && req.method === "GET") {
        try { sendJson(require("./grdpwasmBridge.js").status()); }
        catch (e) { sendJson({ ok: false, error: "grdpwasm bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.url === "/grdpwasm/install" && req.method === "POST") {
        try { sendJson(require("./grdpwasmBridge.js").install()); }
        catch (e) { sendJson({ ok: false, error: "grdpwasm bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.url === "/grdpwasm/start" && req.method === "POST") {
        readJson(d => {
            try { sendJson(require("./grdpwasmBridge.js").start(d || {})); }
            catch (e) { sendJson({ ok: false, error: "grdpwasm bridge unavailable: " + String(e && e.message || e) }); }
        });
        return;
    }
    if (req.url === "/grdpwasm/stop" && req.method === "POST") {
        try { sendJson(require("./grdpwasmBridge.js").stop()); }
        catch (e) { sendJson({ ok: false, error: "grdpwasm bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }

    // --- verified-polygon-intersection: install button for schildep/verified-polygon-intersection (MIT) -----
    // v4143 -- a Lean4-formally-verified multipolygon intersection demo. Lower risk than grdpwasm/galaxy-profile:
    // no build, no subprocess, no port of its own -- just four static files (index.html, lean_app.js,
    // lean_app.wasm, coi-serviceworker.min.js) fetched from a pinned commit and served back. /vpi/app/<name>
    // mirrors /voxtral/engine/<name>'s path-safety: the requested name is matched against a fixed artefact
    // list inside the bridge (readArtefact), never joined onto a filesystem path, so an attacker-controlled
    // request string cannot walk out of SRC_DIR. COOP/COEP are set on every response under this route (not
    // just index.html) because it costs nothing on the JS/WASM subresources and is required on the document --
    // see the bridge's own header for why real headers replace upstream's service-worker workaround here.
    if (req.url.split("?")[0] === "/vpi/status" && req.method === "GET") {
        try { sendJson(require("./verifiedPolygonIntersectionBridge.js").status()); }
        catch (e) { sendJson({ ok: false, error: "verified-polygon-intersection bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.url === "/vpi/install" && req.method === "POST") {
        try { sendJson(require("./verifiedPolygonIntersectionBridge.js").install()); }
        catch (e) { sendJson({ ok: false, error: "verified-polygon-intersection bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0].startsWith("/vpi/app/")) {
        const want = decodeURIComponent(req.url.split("?")[0].slice("/vpi/app/".length));
        let vpi = null;
        try { vpi = require("./verifiedPolygonIntersectionBridge.js"); } catch (e) { res.writeHead(404); res.end("verified-polygon-intersection bridge unavailable"); return; }
        const buf = vpi.readArtefact(want || "index.html");
        if (!buf) { res.writeHead(404); res.end("not installed or not a recognized file -- POST /vpi/install first"); return; }
        const ct = /\.wasm$/.test(want) ? "application/wasm" : /\.js$/.test(want) ? "text/javascript; charset=utf-8" :
                   /\.html$/.test(want) || want === "" ? "text/html; charset=utf-8" : "application/octet-stream";
        res.writeHead(200, {
            "Content-Type": ct, "Content-Length": buf.length, "Cache-Control": "no-cache",
            "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "require-corp",
        });
        res.end(buf);
        return;
    }

    // --- ffmpeg.wasm: install button for ffmpegwasm/ffmpeg.wasm (MIT wrapper + GPL-2.0-or-later WASM core), ---
    // never vendored. v4613 -- a REAL software H.264 encoder compiled to WASM (see tools/ship/nextRounds.mjs's
    // "ffmpeg-wasm-h264-encode" entry and ai-bridge/ffmpegWasmBridge.js's own header for the full story). Same
    // /vpi/-shaped three routes, but *** DELIBERATELY NO Cross-Origin-Opener-Policy / Cross-Origin-Embedder-
    // Policy HERE. *** This round is scoped to the SINGLE-THREAD @ffmpeg/core build only, which the bridge's
    // own header records was measured to run with crossOriginIsolated:false and no SharedArrayBuffer -- no
    // COOP/COEP needed. The multi-thread core-mt build WOULD need them (added to server.js's main sendFile()
    // route, a global change with real side-effect risk on whatever else loads through that route), but that is
    // a separate, not-yet-decided round -- see ffmpegWasmBridge.js's REFUSED list. Adding the headers here
    // preemptively, for a build that doesn't need them, is exactly the kind of unscoped change this round was
    // told not to make.
    if (req.url.split("?")[0] === "/ffwasm/status" && req.method === "GET") {
        try { sendJson(require("./ffmpegWasmBridge.js").status()); }
        catch (e) { sendJson({ ok: false, error: "ffmpeg.wasm bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.url === "/ffwasm/install" && req.method === "POST") {
        try { sendJson(require("./ffmpegWasmBridge.js").install()); }
        catch (e) { sendJson({ ok: false, error: "ffmpeg.wasm bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0].startsWith("/ffwasm/app/")) {
        const want = decodeURIComponent(req.url.split("?")[0].slice("/ffwasm/app/".length));
        let ffwasm = null;
        try { ffwasm = require("./ffmpegWasmBridge.js"); } catch (e) { res.writeHead(404); res.end("ffmpeg.wasm bridge unavailable"); return; }
        const buf = ffwasm.readArtefact(want);
        if (!buf) { res.writeHead(404); res.end("not installed or not a recognized file -- POST /ffwasm/install first"); return; }
        const ct = /\.wasm$/.test(want) ? "application/wasm" : /\.js$/.test(want) ? "text/javascript; charset=utf-8" :
                   "application/octet-stream";
        res.writeHead(200, { "Content-Type": ct, "Content-Length": buf.length, "Cache-Control": "no-cache" });
        res.end(buf);
        return;
    }

    // --- ws-scrcpy: install button for NetrisTV/ws-scrcpy (MIT), never vendored -----------------------------
    // v4144 -- browser-based Android screen mirroring and control. Same non-vendoring reasoning as /grdpwasm
    // above, and the same commit pin. *** THE DIFFERENCE FROM grdpwasm IS THAT THE EXPOSURE CANNOT BE FIXED
    // FROM OUTSIDE THEIR CODE: *** grdpwasm's proxy took a -listen flag this engine could point at loopback
    // using their own mechanism, unmodified. ws-scrcpy calls server.listen(port, cb) with no host argument
    // anywhere and has no config field for one, and ships with no authentication at all by design. Patching
    // either would mean running a fork of their behaviour, which this shelf refuses to do -- so /ws-scrcpy/start
    // ALWAYS returns a warning naming the real exposure, and the page shows it before every start.
    if (req.url.split("?")[0] === "/ws-scrcpy/status" && req.method === "GET") {
        try { require("./wsScrcpyBridge.js").status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }
        catch (e) { sendJson({ ok: false, error: "ws-scrcpy bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.url === "/ws-scrcpy/install" && req.method === "POST") {
        try { sendJson(require("./wsScrcpyBridge.js").install()); }
        catch (e) { sendJson({ ok: false, error: "ws-scrcpy bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.url === "/ws-scrcpy/start" && req.method === "POST") {
        readJson(d => {
            try { sendJson(require("./wsScrcpyBridge.js").start(d || {})); }
            catch (e) { sendJson({ ok: false, error: "ws-scrcpy bridge unavailable: " + String(e && e.message || e) }); }
        });
        return;
    }
    if (req.url === "/ws-scrcpy/stop" && req.method === "POST") {
        try { sendJson(require("./wsScrcpyBridge.js").stop()); }
        catch (e) { sendJson({ ok: false, error: "ws-scrcpy bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }

    // --- ntfs-mounter: install button for zavierferodova/Mac-NTFS-Mounter (no licence, macOS-only) ---------
    // v4125 -- Keith: the free Mac App Store NTFS mounters lie about being free, the paid one he has fails
    // often. Same non-vendoring reasoning as /galaxy/*, but this one asks for root and touches a real disk, so
    // Keith chose "confirm before each mount" over full automation: /ntfs/volumes is read-only and needs no
    // privilege; /ntfs/mount requires the exact volume named in a SEPARATE call. Neither this route layer nor
    // the bridge ever receives or stores a password -- every privileged step uses `sudo -n`, which fails
    // closed rather than prompting.
    if (req.url.split("?")[0] === "/ntfs/status" && req.method === "GET") {
        try { require("./ntfsMounterBridge.js").status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }
        catch (e) { sendJson({ ok: false, error: "ntfs-mounter bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.url === "/ntfs/install" && req.method === "POST") {
        try { sendJson(require("./ntfsMounterBridge.js").install()); }
        catch (e) { sendJson({ ok: false, error: "ntfs-mounter bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    if (req.url.split("?")[0] === "/ntfs/volumes" && req.method === "GET") {
        try { require("./ntfsMounterBridge.js").listVolumes().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }
        catch (e) { sendJson({ ok: false, error: "ntfs-mounter bridge unavailable: " + String(e && e.message || e) }); }
        return;
    }
    // v4126 -- Keith: "can we generate a .sh file to run? can that be a created terminal file that will double
    // click and run in terminal? can that terminal file be executed by SweK and then we approve it?" Yes to
    // all three, and it is BETTER than /ntfs/mount rather than an alternative to it: a .command opened with
    // `open` runs in Terminal.app, so TERMINAL asks for the sudo password. The password still never reaches
    // this server, but the "run `sudo -v` first" homework /ntfs/mount needs disappears.
    if (req.url === "/ntfs/command" && req.method === "POST") {
        readJson(d => {
            try { sendJson(require("./ntfsMounterBridge.js").writeCommandFile(d && d.name)); }
            catch (e) { sendJson({ ok: false, error: "ntfs-mounter bridge unavailable: " + String(e && e.message || e) }); }
        });
        return;
    }
    if (req.url === "/ntfs/command/open" && req.method === "POST") {
        readJson(d => {
            try { sendJson(require("./ntfsMounterBridge.js").openCommandFile(!!(d && d.reveal))); }
            catch (e) { sendJson({ ok: false, error: "ntfs-mounter bridge unavailable: " + String(e && e.message || e) }); }
        });
        return;
    }
    if (req.url === "/ntfs/mount" && req.method === "POST") {
        readJson(d => {
            try { require("./ntfsMounterBridge.js").mount(d && d.name).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }
            catch (e) { sendJson({ ok: false, error: "ntfs-mounter bridge unavailable: " + String(e && e.message || e) }); }
        });
        return;
    }


    // --- RustDesk (self-hosted remote desktop) -----------------------------------------------------
    // v2980 -- CrossDesk sits BESIDE RustDesk. Both stay installed and configured; they cover different cases and
    // the panel says which. Its own prefix, its own config file, nothing shared, so neither can break the other.
    // v2983 -- artifact WEIGHT beside runtime. benchmarks.html timed box3d against Jolt for hundreds of
    // versions and never weighed either, so a two-megabyte dependency looked free.
    // v2985 -- /bench/score AND /bench/collect are both owned by benchCollectBridge now. v2984 put /bench/score
    // inline right here, and one round later the collector needed the same row shape -- so there were briefly TWO
    // implementations of "this box's score", which is the duplicate-implementation failure this tree keeps
    // paying for. The inline copy is gone; localRow() is the single owner and self and peer rows are built by it.
    if (benchCollectBridge.owns(req.url)) {
        Promise.resolve(benchCollectBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    // v2983 -- artifact WEIGHT beside runtime. benchmarks.html timed box3d against Jolt for hundreds of
    // versions and never weighed either, so a two-megabyte dependency looked free.
    if (req.method === "GET" && req.url.split("?")[0] === "/weight") {
        import("../tools/ship/artifactWeight.mjs")
            .then((m) => sendJson({ ok: true, bundles: m.weigh(), joltVsBox3d: m.compare("jolt", "box3d"), threeVsBox3d: m.compare("three", "box3d") }))
            .catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500));
        return;
    }

    if (nearShareBridge.owns(req.url)) {
        Promise.resolve(nearShareBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (crossdeskBridge.owns(req.url)) {
        Promise.resolve(crossdeskBridge.handle(req, res, { sendJson }))
            .catch((e) => { try { sendJson({ ok: false, error: "bridge", message: String(e && e.message || e) }, 500); } catch {} });
        return;
    }

    if (req.method === "GET"  && req.url === "/rustdesk/config")  { sendJson(rustdeskBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/rustdesk/config")  { readJson(d => sendJson(rustdeskBridge.setConfig(d || {}))); return; }
    if (req.method === "GET"  && req.url === "/rustdesk/status")  { _rustdeskAutoEnsure(); sendJson(rustdeskBridge.status()); return; }
    if (req.method === "GET"  && req.url === "/rustdesk/self")    { _rustdeskAutoEnsure(); rustdeskBridge.selfId().then(id => sendJson({ ok: true, id: id || null, configured: rustdeskBridge.getConfig().configured })).catch(() => sendJson({ ok: true, id: null })); return; }
    if (req.method === "POST" && req.url === "/rustdesk/password") { readJson(d => rustdeskBridge.setPassword((d || {}).password).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/rustdesk/install")  { sendJson(rustdeskBridge.install()); return; }
    if (req.method === "POST" && req.url === "/tailremote/install") { tailremoteBridge.install().then(sendJson, (e) => sendJson({ ok: false, error: String((e && e.message) || e) })); return; }   // v4944
    if (req.method === "GET"  && req.url === "/tailremote/install/status") { sendJson(tailremoteBridge.installStatus()); return; }
    if (req.method === "GET"  && req.url === "/rustdesk/install/status") { sendJson(rustdeskBridge.installStatus()); return; }
    if (req.method === "POST" && req.url === "/rustdesk/machine") { readJson(d => sendJson(rustdeskBridge.addMachine(d || {}))); return; }
    if (req.method === "POST" && req.url === "/rustdesk/machine/remove") { readJson(d => sendJson(rustdeskBridge.removeMachine((d || {}).id))); return; }
    if (req.method === "GET"  && req.url.split("?")[0] === "/rustdesk/uri") { _rustdeskAutoEnsure(); const id = new URLSearchParams(req.url.split("?")[1] || "").get("id"); sendJson(rustdeskBridge.uriFor(id)); return; }
    if (req.method === "POST" && req.url === "/rustdesk/connect") { _rustdeskAutoEnsure(); readJson(d => rustdeskBridge.connectHost((d || {}).id).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1130 — Windows Credential Manager (store/load the GitHub token + Gmail app password).
    if (req.method === "GET" && req.url === "/cred/status") { winCredBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/cred/set") { readJson(d => winCredBridge.setSecret((d || {}).target, (d || {}).secret).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/cred/del") { readJson(d => winCredBridge.delSecret((d || {}).target).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/cred/load") { winCredBridge.loadIntoEnv().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/google/master-token") { readJson(d => googleHomeBridge.mintAndStore((d || {}).email, (d || {}).password, (d || {}).androidId).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "GET" && req.url === "/google/status") { googleHomeBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/google/forget") { googleHomeBridge.forget().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (petfbiRoutes.part3(req, res, { parseReportBoardEmail, petfbiBridge, petfbiPipeline, readJson, sendJson }) !== NEXT) return;   // /petfbi/sheets and the 19 after it
    if (req.method === "GET" && req.url === "/outlook/unread") { petfbiBridge.outlook.unread().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url === "/outlook/rules") { petfbiBridge.outlook.listRules().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url.startsWith("/outlook/list")) { const n = parseInt(new URL(req.url, "http://localhost").searchParams.get("n") || "10", 10); petfbiBridge.outlook.list(n).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/outlook/start") { petfbiBridge.outlook.start().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/outlook/autostart") { readJson(d => sendJson(petfbiBridge.outlook.setAutoStart(!!(d && d.on)))); return; }
    if (req.method === "GET" && req.url === "/gmail/unread") { gmailBridge.unread().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET" && req.url === "/gmail/config") { sendJson(gmailBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/gmail/config") { readJson(d => sendJson(gmailBridge.setConfig(d || {}))); return; }
    // v1118 — local speech-to-text. Forwards browser-captured WAV to a Whisper
    // HTTP server (whisper.cpp whisper-server or faster-whisper / OpenAI-compat).
    if (req.method === "GET" && req.url === "/stt/config") { sendJson(sttBridge.status()); return; }
    if (req.method === "POST" && req.url === "/stt/config") { readJson(d => sendJson(sttBridge.setConfig(d || {}))); return; }
    if (req.method === "GET" && req.url === "/stt/detect") { sttBridge.detect().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/stt/transcribe") {
        const chunks = [];
        req.on("data", c => chunks.push(c));
        req.on("end", () => { sttBridge.transcribe(Buffer.concat(chunks)).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); });
        req.on("error", () => sendJson({ ok: false, error: "recv" }, 500));
        return;
    }
    // v1115 — WLED control (no-ops until an IP is set in the WLED settings tab).
    if (req.method === "GET" && req.url === "/wled/config") { sendJson(wledBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/wled/config") { readJson(d => sendJson(wledBridge.setConfig(d || {}))); return; }
    if (req.method === "GET" && req.url === "/wled/info") { wledBridge.info().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/wled/color") { readJson(d => wledBridge.setColor((d || {}).rgb, (d || {}).bri).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/wled/effect") { readJson(d => wledBridge.setEffect(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/wled/power") { readJson(d => wledBridge.power(!!(d && d.on)).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/wled/state") { readJson(d => wledBridge.raw(d || {}).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1286 — Govee smart lights (cloud API). Key stays server-side.
    if (req.method === "GET"  && req.url === "/govee/config")  { sendJson(goveeBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/govee/config")  { readJson(d => sendJson(goveeBridge.setConfig(d || {}))); return; }
    if (req.method === "GET"  && req.url === "/govee/status")  { goveeBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET"  && req.url === "/govee/devices") { goveeBridge.devices().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/govee/power")   { readJson(d => goveeBridge.power((d || {}).device, !!(d && d.on)).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/govee/brightness") { readJson(d => goveeBridge.brightness((d || {}).device, (d || {}).pct).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/govee/color")   { readJson(d => goveeBridge.color((d || {}).device, (d || {}).rgb).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/govee/colortem"){ readJson(d => goveeBridge.colorTem((d || {}).device, (d || {}).k).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/govee/all-color"){ readJson(d => goveeBridge.allColor((d || {}).rgb || {}, (d || {}).bri).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    // v1298 — Xbox Device Portal (Dev Mode) control. LAN-only; HTTPS self-signed + Basic
    // auth + CSRF all handled in xboxBridge. Mirrors the Android TV Device picker idea for Xbox.
    if (req.method === "GET"  && req.url === "/xbox/config")  { sendJson(xboxBridge.getConfig()); return; }
    if (req.method === "POST" && req.url === "/xbox/config")  { readJson(d => sendJson(xboxBridge.setConfig(d || {}))); return; }
    if (req.method === "GET"  && req.url === "/xbox/status")  { xboxBridge.status().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET"  && req.url === "/xbox/perf")    { xboxBridge.perf().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "GET"  && req.url === "/xbox/apps")    { xboxBridge.apps().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    if (req.method === "POST" && req.url === "/xbox/launch")  { readJson(d => xboxBridge.launch((d || {}).praid, (d || {}).familyName).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "POST" && req.url === "/xbox/terminate"){ readJson(d => xboxBridge.terminate((d || {}).familyName).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (req.method === "GET"  && req.url === "/xbox/screenshot"){ xboxBridge.screenshot().then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); return; }
    // v1302 — presence routing + room-occupancy rules.
    if (req.method === "GET"  && req.url === "/presence/state") { sendJson(presenceWatch.state()); return; }
    if (req.method === "POST" && req.url === "/presence/watch") { readJson(d => sendJson(presenceWatch.setWatch(!!(d && d.on)))); return; }
    if (req.method === "GET"  && req.url === "/presence/rules") { sendJson(presenceWatch.getRules()); return; }
    if (req.method === "POST" && req.url === "/presence/rules") { readJson(d => sendJson(presenceWatch.setRules((d && d.rules) || []))); return; }
    if (req.method === "GET"  && req.url === "/presence/person-rules") { sendJson(presenceWatch.getPersonRules()); return; }
    if (req.method === "POST" && req.url === "/presence/person-rules") { readJson(d => sendJson(presenceWatch.setPersonRules((d && d.rules) || []))); return; }
    if (req.method === "GET"  && req.url === "/presence/avatars") { sendJson(presenceWatch.getAvatars()); return; }
    if (req.method === "POST" && req.url === "/presence/avatars") { readJson(d => sendJson(presenceWatch.setAvatars((d && d.avatars) || {}))); return; }
    if (req.method === "GET"  && req.url === "/water/status") { sendJson(waterStatus()); return; }
    if (req.method === "POST" && req.url === "/water/start") { readJson(d => sendJson(waterStart((d && d.seconds), (d && d.zone), (d && d.entity_id)))); return; }
    if (req.method === "POST" && req.url === "/water/stop") { waterStop(true); sendJson({ ok: true }); return; }
    if (req.method === "GET"  && req.url === "/air/status") { sendJson(airWatch.status()); return; }
    if (req.method === "GET"  && req.url === "/air/config") { sendJson(airWatch.getConfig()); return; }
    if (req.method === "POST" && req.url === "/air/config") { readJson(d => sendJson(airWatch.setConfig(d || {}))); return; }
    if ((req.method === "GET" || req.method === "POST") && req.url.split("?")[0] === "/doorbell/ring") { sendJson(doorbellRing()); return; }
    // v3689 -- the door for the LAPACK key. It REPORTS THE GRADE, it does not compute one: the comparison and
    // the derived tolerance live in tools/roundhouse/externalLinalg.mjs, and a second copy here would drift from
    // it the first time either changed. THE ROUTE ANSWERS "absent" HAPPILY -- that is the honest state on every
    // machine where LAPACK has not run, and it is NOT a failure of the route.
    // *** v3699 -- THE CURRICULUM RUN, AND THE ROUTE OWNS THE RUN MARKER RATHER THAN THE CURRICULUM. ***
    // Keith asked whether the fleet can see that a peer started a proposer run. It can, and it needs NO new
    // channel: activity.mjs (v3018) already answers "what is this peer doing right now", fingerprintBridge
    // already publishes activityOf(globalThis.__swekActiveRun), and every peer already reads it. What was
    // missing was only a run that sets the marker.
    //
    // IT IS SET HERE AND NOT IN curriculum.mjs ON PURPOSE. That file's whole safety property is that it CANNOT
    // WRITE ANYTHING -- its gate asserts no write path by mechanism -- and a module that publishes its own
    // progress is a module with state somebody can reach. The curriculum CALLS BACK; the route decides what the
    // callback means. THE PROPOSER STAYS UNABLE TO TOUCH THE WORLD.
    //
    // *** THE PROGRESS IS A PHASE COUNT AND THERE IS DELIBERATELY NO SECONDS TIMER. *** Each census is one
    // opaque call that returns when it returns, so "2 of 3" is the finest true thing available. A 90-second bar
    // would be a DRAWING: 96s is what THIS sandbox measured on one core, and a countdown hard-coded from it
    // would be wrong on every other box -- a number that looks like a measurement and is a memory of somebody
    // else's machine. activity.mjs already carries round/maxRounds for exactly this, and marks a run UNATTENDED
    // when nothing has ticked it for fifteen minutes.
    if (req.method === "GET" && req.url.startsWith("/curriculum/run")) {
        if (globalThis.__swekActiveRun) { sendJson({ ok: false, error: "a run is already in flight on this box" }, 409); return; }
        const slow = /[?&]doors=1/.test(req.url);
        (async () => {
            const started = Date.now();
            globalThis.__swekActiveRun = { id: "curriculum-" + started, device: "curriculum", round: 0, maxRounds: null, startedAt: started,
                // v3700 -- PHASES, not rounds, and NO TRANSCRIPT: the curriculum writes nothing, so it must
                // not be offered a transcript link. Both are DECLARED here rather than guessed from the name.
                unit: "phase", transcript: false };
            try {
                // 2026-12-24 -- in a thread of its own: the slow census takes minutes, and until it was moved this box
                // answered nobody while it ran, so the phase count below could not be read by the fleet it is for.
                const r = await require("./labRun.js").curriculum(slow, (p) => {
                    const run = globalThis.__swekActiveRun;
                    if (run) { run.round = p.done; run.maxRounds = p.total; }
                });
                sendJson({ ok: true, ms: Date.now() - started, ...r });
            } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }, 500); }
            // CLEARED IN A finally SO A THROWN RUN DOES NOT LEAVE THE FLEET SHOWING A PHANTOM FOREVER. Without
            // this the box would read RUNNING until activity.mjs aged it out at fifteen minutes -- which is the
            // UNATTENDED state doing its job, but reporting a run that ended is still a lie for fifteen minutes.
            finally { globalThis.__swekActiveRun = null; }
        })();
        return;
    }
    if (req.method === "GET" && req.url === "/linalg/grade") {
        import("../tools/roundhouse/externalLinalg.mjs")
            .then((m) => { const g = m.grade(); sendJson({ state: g.state, why: g.why || "", rows: g.rows }); })
            .catch((e) => sendJson({ state: "unreadable", why: String(e && e.message || e), rows: [] }));
        return;
    }
    if (req.method === "GET"  && req.url === "/doorbell/config") { sendJson(getDoorbellCfg()); return; }
    if (req.method === "GET"  && req.url.split("?")[0] === "/board/config") { const q = new URLSearchParams(req.url.split("?")[1] || ""); sendJson(getBoard(q.get("name") || "main")); return; }
    if (req.method === "POST" && req.url === "/board/config") { readJson(d => sendJson(setBoard((d && d.name) || "main", (d && d.entities) || []))); return; }
    if (req.method === "GET"  && req.url === "/board/list") { sendJson(listBoards()); return; }
    if ((req.method === "GET" || req.method === "POST") && req.url.split("?")[0] === "/arrival/ring") { const q = new URLSearchParams((req.url.split("?")[1] || "")); sendJson(arrivalRing(q.get("person") || "")); return; }
    if (req.method === "GET"  && req.url === "/arrival/config") { sendJson(getArrivalCfg()); return; }
    if (req.method === "POST" && req.url === "/arrival/config") { readJson(d => sendJson(setArrivalCfg(d || {}))); return; }
    if ((req.method === "GET" || req.method === "POST") && req.url.split("?")[0] === "/notice") {
        const q = new URLSearchParams((req.url.split("?")[1] || ""));
        if (req.method === "GET") { sendJson(noticeAnnounce(q.get("text") || "", { speak: q.get("speak") !== "0", haSpeaker: q.get("haSpeaker") !== "0" })); }
        else readJson(d => sendJson(noticeAnnounce((d && d.text) || "", d || {})));
        return;
    }
    if (req.method === "POST" && req.url === "/doorbell/config") { readJson(d => sendJson(setDoorbellCfg(d || {}))); return; }
    if (req.method === "GET"  && req.url === "/shield/apks") { sendJson({ ok: true, apks: listApks() }); return; }
    if (req.method === "POST" && req.url === "/shield/install") { readJson(d => { shieldInstallApk((d && d.ip) || "", (d && d.file) || "", (err, out) => { sendJson(err ? { ok: false, error: err } : { ok: true, output: (out || "").slice(0, 4000) }); }); }); return; }
    if (req.method === "POST" && req.url === "/shield/display") { readJson(d => { shieldDisplay((d && d.ip) || "", (d && d.action) || "", (d && d.value), (err, out) => { sendJson(err ? { ok: false, error: err } : { ok: true, output: (out || "").slice(0, 2000) }); }); }); return; }
    if (req.method === "POST" && req.url === "/alexa/command") { readJson(d => { alexaCommand((d && d.text) || "", (d && d.target) || alexaCfg.target, (d && d.mode) || alexaCfg.mode, (err) => sendJson(err ? { ok: false, error: err } : { ok: true })); }); return; }
    if (req.method === "GET"  && req.url === "/alexa/config") { sendJson(getAlexaCfg()); return; }
    if (req.method === "POST" && req.url === "/alexa/config") { readJson(d => sendJson(setAlexaCfg(d || {}))); return; }
    if (req.method === "GET"  && req.url === "/spacedesk/config") { sendJson(getSpacedeskCfg()); return; }
    if (req.method === "POST" && req.url === "/spacedesk/config") { readJson(d => sendJson(setSpacedeskCfg(d || {}))); return; }
    if (req.method === "GET"  && req.url === "/spacedesk/processes") { listProcesses(list => sendJson({ ok: true, processes: list })); return; }
    if (req.method === "POST" && req.url === "/spacedesk/test") { const ok = shieldLaunchApp(spacedeskCfg.shieldIp, spacedeskCfg.viewerPkg); sendJson({ ok }); return; }
    // v1292 — Push2Run bridge. A dead-simple GET so Push2Run rules (or any hotkey/
    // curl) can drive a RUNNING engine: maps a friendly verb to the same control
    // envelope the phone sends, then broadcasts it to engine clients. LAN-only.
    if (req.method === "GET" && req.url.split("?")[0] === "/push2run/exec") {
        const q = new URL(req.url, "http://localhost").searchParams;
        const verb = (q.get("cmd") || q.get("do") || "").toLowerCase();
        const id = q.get("id") || q.get("arg") || "";
        const ctrl = (cmd, args) => { try { broadcast({ type: "control", cmd, args: args || {}, role: "commander", id: "push2run", name: "Push2Run" }); } catch (e) {} return cmd; };
        // v1989 — Push2Run can now drive INSTALL/SERVICE actions, not just the running
        // engine. These need trusted access (they run binaries / install software), so a
        // bare LAN GET that isn't local/authed/LAN-exempt is refused for the ops verbs.
        const opsAllowed = _isTrustedReq(req);
        let sent = null, async = false;
        switch (verb) {
            case "demo": case "demo:set": sent = id ? ctrl("demo:set", { id }) : null; break;
            case "next": case "demo:next": sent = ctrl("demo:next"); break;
            case "random": sent = ctrl("demo:random"); break;
            case "pause": sent = ctrl("demo:pause"); break;
            case "resume": sent = ctrl("demo:resume"); break;
            case "stop": sent = ctrl("demo:stop"); break;
            case "perf": sent = ctrl("console:exec", { line: "window.perf&&window.perf.toggle()" }); break;
            case "console": case "exec": { const line = q.get("line"); if (line) sent = ctrl("console:exec", { line }); break; }
            // --- v1989 ops verbs (trusted only) ---
            case "install": case "install:github": case "install:smart": {
                if (!opsAllowed) { sendJson({ ok: false, error: "install verbs require trusted (local/authed/LAN-exempt) access" }, 403); return; }
                if (!id) { sendJson({ ok: false, error: "install needs id=<serviceId> (e.g. lazydocker, llamaserver, netbird)" }); return; }
                async = true;
                const fn = verb === "install:github" ? bgServicesBridge.installGithub : bgServicesBridge.installSmart;
                Promise.resolve(fn.call(bgServicesBridge, id, { token: _githubToken() }))
                    .then(r => sendJson(Object.assign({ verb, id }, r)))
                    .catch(e => sendJson({ ok: false, verb, id, error: String(e && e.message || e) }));
                break;
            }
            case "svc:start": {
                if (!opsAllowed) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
                sendJson(Object.assign({ verb, id }, bgServicesBridge.start(id))); return;
            }
            case "svc:stop": {
                if (!opsAllowed) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
                sendJson(Object.assign({ verb, id }, bgServicesBridge.stop(id))); return;
            }
            case "svc:status": { async = true; Promise.resolve(bgServicesBridge.statusOne(id)).then(s => sendJson({ ok: true, verb, id, status: s })).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); break; }
            default: sent = null;
        }
        if (!async) sendJson({ ok: !!sent, sent: sent || null, verb });
        return;
    }
    // v1113 — live ADS-B aircraft near a point, via adsb.lol (free, no key).
    if (req.method === "GET" && req.url.startsWith("/adsb/nearby")) {
        (async () => {
            const reply = (o, c = 200) => { res.writeHead(c, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
            const u = new URL(req.url, "http://localhost");
            const lat = parseFloat(u.searchParams.get("lat")), lon = parseFloat(u.searchParams.get("lon"));
            let dist = parseInt(u.searchParams.get("dist") || "40", 10); if (!(dist > 0)) dist = 40; dist = Math.min(250, dist);
            if (!isFinite(lat) || !isFinite(lon)) return reply({ ok: false, error: "need lat & lon" }, 400);
            try {
                const url = `https://api.adsb.lol/v2/lat/${lat.toFixed(5)}/lon/${lon.toFixed(5)}/dist/${dist}`;
                const r = await fetch(url, { headers: { "User-Agent": "SweKEngine/1.0 (hobby ADS-B overlay)" } });
                if (!r.ok) return reply({ ok: false, error: "adsb.lol http " + r.status });
                const d = await r.json();
                const aircraft = (Array.isArray(d.ac) ? d.ac : []).map(a => ({
                    hex: a.hex,
                    callsign: ((a.flight || "").trim()) || a.r || a.hex,
                    lat: a.lat, lon: a.lon,
                    altFt: (typeof a.alt_baro === "number") ? a.alt_baro : (typeof a.alt_geom === "number" ? a.alt_geom : 0),
                    onGround: a.alt_baro === "ground",
                    speedKt: (typeof a.gs === "number") ? a.gs : 0,
                    heading: (typeof a.track === "number") ? a.track : (typeof a.true_heading === "number" ? a.true_heading : 0),
                    type: a.t || "", reg: a.r || "", category: a.category || "",
                })).filter(a => isFinite(a.lat) && isFinite(a.lon));
                return reply({ ok: true, count: aircraft.length, aircraft, center: { lat, lon }, dist });
            } catch (e) { return reply({ ok: false, error: (e && e.message) || "fetch failed" }); }
        })();
        return;
    }
    // v1448 — Skirmish relay: a tiny in-memory game-room so two SweK engines can
    // play each other (SweK-vs-SweK). Each engine posts the shared game state after
    // its move; the other polls + applies its turn. Last-write-wins, ephemeral.
    if (req.url.split("?")[0] === "/skirmish/state") {
        const u = new URL(req.url, "http://x");
        const room = u.searchParams.get("room") || "default";
        global._skirmishRooms = global._skirmishRooms || {};
        if (req.method === "GET") { const r = global._skirmishRooms[room] || null; sendJson({ ok: true, room, state: r && r.state, seq: (r && r.seq) || 0, ts: (r && r.ts) || 0 }); return; }
        if (req.method === "POST") { readJson(d => {
            d = d || {}; const rm = d.room || room;
            const prev = global._skirmishRooms[rm];
            global._skirmishRooms[rm] = { state: d.state || null, seq: (prev ? prev.seq : 0) + 1, ts: Date.now() };
            sendJson({ ok: true, room: rm, seq: global._skirmishRooms[rm].seq });
        }); return; }
    }
    if (req.method === "POST" && req.url === "/skirmish/reset") { readJson(d => { d = d || {}; global._skirmishRooms = global._skirmishRooms || {}; delete global._skirmishRooms[d.room || "default"]; sendJson({ ok: true }); }); return; }

    // v1452 — Export a clean public front-end ("SweK Game FrontEnd.zip") to Downloads.
    if (req.method === "POST" && req.url === "/showcase/export") {
        readJson(d => { try { const { exportShowcase } = require("./showcase-export.js"); exportShowcase(d || {}).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: String((e && e.message) || e) })); } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }); } });
        return;
    }
    if (req.method === "POST" && req.url === "/showcase/export-itch") {
        readJson(d => { try { const { exportItchBuild } = require("./showcase-export.js"); exportItchBuild(d || {}).then(r => sendJson(r)).catch(e => sendJson({ ok: false, error: String((e && e.message) || e) })); } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e) }); } });
        return;
    }

    // v1449 — Skirmish MODS: extract a model pack (e.g. a tabletop game's .stl mini
    // set) into GPU_Assets/mods/<name>/ and serve a file list the engine maps to
    // unit archetypes. Local-only: packs live on the user's machine, never bundled.
    if ((req.url.split("?")[0] === "/skirmish/mod/list" || req.url === "/skirmish/mod/import")) {
        const _skGuessArch = (n) => { n = (n || "").toLowerCase(); if (/scout|light|recon/.test(n)) return "scout"; if (/heavy|assault|tank|brute/.test(n)) return "heavy"; if (/art|missile|mortar|siege/.test(n)) return "arty"; return "trooper"; };
        const _skWalk = (dir, base, out, imgs) => { let ents = []; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; } for (const e of ents) { const rel = base ? base + "/" + e.name : e.name; if (e.isDirectory()) _skWalk(path.join(dir, e.name), rel, out, imgs); else if (/\.stl$/i.test(e.name)) out.push(rel); else if (imgs && /\.(jpg|jpeg|png)$/i.test(e.name)) imgs.push(rel); } };
        const _skScanMods = (modsDir) => { let dirs = []; try { dirs = fs.readdirSync(modsDir, { withFileTypes: true }).filter(e => e.isDirectory()); } catch { return []; } return dirs.map(d => { const rels = [], imgs = []; _skWalk(path.join(modsDir, d.name), "", rels, imgs); const url = (rel) => "/GPU_Assets/mods/" + d.name + "/" + rel.split("/").map(encodeURIComponent).join("/"); const tops = [...new Set(rels.map(r => r.split("/")[0]))].sort(); const files = rels.map((rel, i) => { const top = rel.split("/")[0]; const faction = tops.length >= 2 ? (top === tops[0] ? "A" : top === tops[1] ? "B" : (i % 2 ? "B" : "A")) : (i % 2 ? "B" : "A"); return { name: path.basename(rel), rel, url: url(rel), archetype: _skGuessArch(rel), faction }; }); const cards = imgs.filter(r => /card/i.test(r)).map(rel => ({ name: path.basename(rel), rel, url: url(rel) })); return { name: d.name, files, cards }; }); };
        // v1492 — honor the external assets folder: scan + install mods under
        // <externalAssetsDir || in-tree GPU_Assets>/mods. Served URLs stay /GPU_Assets/mods/*
        // (the static handler resolves external-first), so the engine doesn't care which root.
        const _skModRoots = () => { const roots = []; try { const ext = externalAssetsDir(); if (ext) roots.push(path.join(ext, "mods")); } catch {} roots.push(path.join(ENGINE_ROOT, "GPU_Assets", "mods")); return roots; };
        const _skScanAll = () => { const byName = new Map(); for (const r of _skModRoots()) { for (const m of _skScanMods(r)) { if (!byName.has(m.name)) byName.set(m.name, m); } } return [...byName.values()]; };
        if (req.method === "GET") { sendJson({ ok: true, mods: _skScanAll() }); return; }
        if (req.method === "POST") { readJson(d => {
            d = d || {}; const os = require("os"), cp = require("child_process");
            let zip = String(d.zip || ""); if (!zip) return sendJson({ ok: false, error: "no zip path given" });
            let zipPath = zip; try { if (!fs.existsSync(zipPath)) zipPath = path.join(os.homedir(), "Downloads", zip); } catch {}
            if (!fs.existsSync(zipPath)) return sendJson({ ok: false, error: "zip not found (tried path + ~/Downloads): " + zip });
            const name = (d.name || path.basename(zip).replace(/\.zip$/i, "")).replace(/[^a-z0-9_-]+/gi, "_").toLowerCase();
            const importRoot = _skModRoots()[0];   // external dir if set, else in-tree
            const dest = path.join(importRoot, name); try { fs.mkdirSync(dest, { recursive: true }); } catch {}
            const done = () => sendJson({ ok: true, mod: name, files: (_skScanAll().find(m => m.name === name) || {}).files || [] });
            if (process.platform === "win32") cp.execFile("powershell", ["-NoLogo", "-NoProfile", "-Command", "Expand-Archive -LiteralPath '" + zipPath.replace(/'/g, "''") + "' -DestinationPath '" + dest.replace(/'/g, "''") + "' -Force"], { timeout: 900000, windowsHide: true }, (err) => err ? sendJson({ ok: false, error: "Expand-Archive: " + (err.message || err) }) : done());
            else cp.execFile("unzip", ["-o", zipPath, "-d", dest], { timeout: 900000 }, (err) => err ? cp.execFile("tar", ["-xf", zipPath, "-C", dest], { timeout: 900000 }, (e2) => e2 ? sendJson({ ok: false, error: "unzip/tar failed" }) : done()) : done());
        }); return; }
    }

    if (req.method === "POST" && req.url === "/outlook/rule") { readJson(d => petfbiBridge.outlook.runRule((d || {}).name).then(sendJson).catch(e => sendJson({ ok: false, error: String(e && e.message || e) }))); return; }
    if (petfbiRoutes.part4(req, res, { _fireHookOnOk, petfbiBridge, readJson, sendJson }) !== NEXT) return;   // /petfbi/
    // v960 — connect-notification routing config
    if (req.method === "GET" && req.url === "/toasts/config") { sendJson({ ok: true, ...toastCfg() }); return; }
    if (req.method === "POST" && req.url === "/toasts/config") {
        readJson(d => {
            const c = toastCfg();
            if (d && typeof d.connectNotify === "string" && ["internal", "pc", "both", "off"].includes(d.connectNotify)) c.connectNotify = d.connectNotify;
            if (d && d.cooldownMs != null) c.cooldownMs = Math.max(0, parseInt(d.cooldownMs) || 0);
            saveToastCfg(c);
            sendJson({ ok: true, ...c });
        });
        return;
    }
    if (req.method === "GET" && req.url === "/gauge/state") {
        sendJson({ ok: true, gauges: gaugeState, ts: Date.now() });
        return;
    }
    if (req.method === "POST" && req.url === "/gauge/set") {
        readJson(d => {
            try {
                const key = String(d?.key || "").trim();
                if (!key) { sendJson({ ok: false, error: "missing key" }, 400); return; }
                gaugeState[key] = {
                    value:   Number.isFinite(+d.value) ? +d.value : 0,
                    max:     Number.isFinite(+d.max) && +d.max > 0 ? +d.max : 100,
                    label:   d.label != null ? String(d.label).slice(0, 16) : key,
                    isCount: !!d.isCount,
                    ts:      Date.now(),
                };
                sendJson({ ok: true, key, gauge: gaugeState[key] });
            } catch (e) { sendJson({ ok: false, error: String(e?.message || e) }, 500); }
        });
        return;
    }
    if (req.method === "POST" && req.url === "/gauge/clear") {
        readJson(d => {
            const key = d && d.key ? String(d.key) : null;
            if (key) delete gaugeState[key]; else for (const k of Object.keys(gaugeState)) delete gaugeState[k];
            sendJson({ ok: true, cleared: key || "all" });
        });
        return;
    }
    if (avatarRoutes.part1(req, res, { live, sendJson }) !== NEXT) return;   // /avatar/current
    // v1480 — PersonaPlex persona handoff. PersonaPlex (NVIDIA, speech-to-speech) is
    // conditioned on a VOICE prompt + a TEXT persona prompt. This builds that text
    // prompt from the engine's current avatar, in the casual style PersonaPlex is
    // trained on ("You enjoy having a good conversation. You are <Name>..."), so it
    // can be pasted into the PersonaPlex WebUI's text-prompt box. It is NOT a chat API.
    if (req.method === "GET" && req.url.startsWith("/personaplex/persona")) {
        let name = "";
        try {
            if (currentAvatarUrl) {
                const base = String(currentAvatarUrl).split(/[\\/]/).pop().replace(/\.(glb|gltf|vrm)$/i, "");
                name = base.replace(/[._-]+/g, " ").replace(/\s+/g, " ").trim();
            }
        } catch {}
        const who = name || "the friendly on-screen companion";
        const persona = "You enjoy having a good conversation. You are " + who +
            " of the SweK Engine. Stay in character, be warm and curious, and keep your replies conversational.";
        sendJson({
            ok: true, persona, avatarName: name || null, avatarUrl: currentAvatarUrl || null,
            voices: ["NATF0", "NATF1", "NATF2", "NATF3", "NATM0", "NATM1", "NATM2", "NATM3", "VARF0", "VARF1", "VARF2", "VARF3", "VARF4", "VARM0", "VARM1", "VARM2", "VARM3", "VARM4"],
            webui: "https://localhost:8998",
        });
        return;
    }
    if (avatarRoutes.part2(req, res, { avatarMood, broadcastAll, live, pushAvatarEvent, sendJson }) !== NEXT) return;   // /avatar/events and the 2 after it
    // v1263 — PS3 (webMAN MOD) control. POST /ps3/config {enabled,host,port};
    //   GET /ps3/status; GET /ps3/detect; POST /ps3/cmd { action, arg }.
    if (req.method === "GET" && req.url.split("?")[0] === "/ps3/status") { sendJson(ps3Bridge.status()); return; }
    if (req.method === "GET" && req.url.split("?")[0] === "/ps3/detect") { ps3Bridge.detect().then(sendJson).catch(e => sendJson({ ok: false, error: String(e) })); return; }
    if (req.method === "POST" && req.url === "/ps3/config") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 2048) req.destroy(); });
        req.on("end", () => { let d = {}; try { d = JSON.parse(body || "{}"); } catch { return sendJson({ ok: false, error: "invalid_json" }); }
            sendJson({ ok: true, config: ps3Bridge.setConfig(d) }); });
        return;
    }
    if (req.method === "POST" && req.url === "/ps3/cmd") {
        let body = ""; req.on("data", c => { body += c; if (body.length > 2048) req.destroy(); });
        req.on("end", () => { let d = {}; try { d = JSON.parse(body || "{}"); } catch { return sendJson({ ok: false, error: "invalid_json" }); }
            ps3Bridge.action(d.action, d.arg).then(sendJson).catch(e => sendJson({ ok: false, error: String(e) })); });
        return;
    }
    if (sysRoutes.part1(req, res, { _armBlameNow, live, sendJson, SYS_LOG, SYS_LOG_MAX, sysadminBridge, sysLogClients, sysLogPush }) !== NEXT) return;   // /sys/firewall/status and the 17 after it
    if (updateRoutes.part3(req, res, { assetDiscovery, assetSync, fs, path, readJson, sendJson, sysadminBridge }) !== NEXT) return;   // /update/offer and the 4 after it
    if (sysRoutes.part2(req, res, { _introduceSelfToReachable, assetDiscovery, assetSync, githubBridge, packagerBridge, readJson, sendJson, sysadminBridge }) !== NEXT) return;   // /sys/deno-version and the 6 after it
    if (req.method === "GET"  && req.url === "/go2rtc/firewall/status") { sysadminBridge.go2rtcFirewallStatus().then(sendJson).catch(e => sendJson({ ok: false, error: String(e) })); return; }
    if (req.method === "POST" && req.url === "/go2rtc/firewall/allow")  { sysadminBridge.go2rtcFirewallAllow().then(sendJson).catch(e => sendJson({ ok: false, error: String(e) })); return; }
    if (req.method === "POST" && req.url === "/sys/update/github/fetch") { readJson(d => sysadminBridge.githubPull(!!(d && d.force)).then(sendJson).catch(e => sendJson({ ok: false, error: String(e) }))); return; }
    // v1534 — boot-mode preference: which page a launcher opens by default. Stored in
    // ~/.voxelbridge/boot-mode.json so it survives engine updates. Open-Engine.bat reads
    // GET /boot/mode and opens .url; server.html's dropdown POSTs the chosen mode.
    // v1682 — download THIS build's zip (newest EngineProject_vNNN.zip sitting in the user's Downloads).
    if (androidPeerBridge.handle(req, res)) return;   /* v2922 android-peer (install) */
    if (selfRoutes.part2(req, res, { fs, packagerBridge }) !== NEXT) return;   // /self/zip
    // v1682 — is THIS request arriving via the remote tunnel? (for the "(Remote)" header tag)
    // v1914 — remote visitor names + geo. (a) trusted: name/rename a remote IP from the peer panel.
    // (b) self-name: a remote can set its own display name (used by an optional greeting). (c) list.
    if (req.method === "POST" && req.url === "/remotes/name") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => { d = d || {}; sendJson(remoteVisitors.setName(d.ip, d.name)); });
        return;
    }
    if (req.method === "POST" && req.url === "/remotes/self-name") {
        // a through-tunnel visitor names THEMSELVES (their own cf ip); harmless for a LAN user (no-op-ish)
        (async () => {
            try {
                if (!_isRemoteReq(req)) { sendJson({ ok: false, error: "not a remote session" }); return; }
                const ip = req.headers["cf-connecting-ip"] || req.headers["cf-ray"] || "remote";
                let body = ""; await new Promise(r => { req.on("data", c => { body += c; if (body.length > 512) req.destroy(); }); req.on("end", r); });
                let d = {}; try { d = JSON.parse(body || "{}"); } catch {}
                const r = remoteVisitors.setName(ip, d.name);
                try { const e = _remoteSeen.get(ip); if (e && r.ok && r.name) e.name = r.name; } catch {}
                sendJson(r);
            } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        })();
        return;
    }
    if (req.method === "GET" && req.url === "/remotes/list") { sendJson({ ok: true, remotes: _remoteList() }); return; }
    // v1919 — persistent visitor log (history that survives restarts, unlike the 5-min _remoteSeen window)
    if (req.method === "GET" && req.url.split("?")[0] === "/remotes/log") {
        const limit = parseInt(new URLSearchParams(req.url.split("?")[1] || "").get("limit") || "200", 10) || 200;
        let log = []; try { log = remoteVisitors.visitLog(limit); } catch {}
        sendJson({ ok: true, log });
        return;
    }
    if (req.method === "POST" && req.url === "/remotes/log/clear") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        try { sendJson(remoteVisitors.clearLog()); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); }
        return;
    }
    if (req.method === "POST" && req.url === "/remotes/forget") {
        if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; }
        readJson(d => { try { sendJson(remoteVisitors.forgetVisitor(String((d && d.ip) || ""))); } catch (e) { sendJson({ ok: false, error: String(e && e.message || e) }); } });
        return;
    }
    if (selfRoutes.part3(req, res, { _driveConfig, _isLocalReq, _isRemoteReq, _remoteCount, _selfId, _selfLanIps, _sessionName, authEnabled, hostingBridge, peerIdentity, sendJson }) !== NEXT) return;   // /self/whoami
    if (hostingRoutes.part7(req, res, { hostingBridge, readJson, sendJson }) !== NEXT) return;   // /hosting/landing
    if (req.url.split("?")[0] === "/boot/mode") {
        const BM_PATH = path.join(os.homedir(), ".voxelbridge", "boot-mode.json");
        const MODES = { server: "/server.html", full: "/index.html?forceEngine=1", avatar: "/avatar-server.html", head: "/index.html?forceEngine=1&head=1", comics: "/comics.html", pipboy: "/pipboy-models.html", fallout: "/fallout.html" };
        const readMode = () => { try { const m = JSON.parse(fs.readFileSync(BM_PATH, "utf8")).mode; return MODES[m] ? m : "server"; } catch { return "server"; } };
        if (req.method === "GET") { const m = readMode(); sendJson({ ok: true, mode: m, url: MODES[m], modes: Object.keys(MODES) }); return; }
        if (req.method === "POST") { readJson(d => { let m = (d && d.mode) || "server"; if (!MODES[m]) m = "server"; try { fs.mkdirSync(path.dirname(BM_PATH), { recursive: true }); fs.writeFileSync(BM_PATH, JSON.stringify({ mode: m })); } catch (e) {} sendJson({ ok: true, mode: m, url: MODES[m] }); }); return; }
    }
    if (sysRoutes.part4(req, res, { _isTrustedReq, sendJson, sysadminBridge }) !== NEXT) return;   // /sys/update/config-debug
    // *** v3755 -- THE STEP-0 LOOP SCOPE. The panel DECLARES a scope; tools/ship/loopScope.mjs RE-CHECKS it,
    // and loopSearch takes it as an ARGUMENT rather than reading the disk. A page that grants permission by
    // being clicked is a control that can be wrong; this one records a choice the runner tests for itself.
    // The route REFUSES a scope that is not ready, BY NAME -- the selector lists 2..5 so the menu is honest
    // about what exists, not so they can be chosen. ***
    if (req.method === "GET" && req.url === "/loop/scope") {
        import("../tools/ship/loopScope.mjs").then(m => sendJson({ ok: true, scope: m.currentScope(), scopes: m.SCOPES }))
            .catch(e => sendJson({ ok: false, error: String(e && e.message) }));
        return;
    }
    if (req.method === "POST" && req.url === "/loop/scope") {
        let b = ""; req.on("data", c => { b += c; if (b.length > 512) req.destroy(); });
        req.on("end", () => {
            let d = {}; try { d = JSON.parse(b || "{}"); } catch { return sendJson({ ok: false, error: "invalid_json" }); }
            import("../tools/ship/loopScope.mjs")
                .then(m => { const n = m.setScope(Number(d.scope)); sendJson({ ok: true, scope: n }); })
                .catch(e => sendJson({ ok: false, error: String(e && e.message) }));
        });
        return;
    }
    if (sysRoutes.part5(req, res, { sendJson, sysadminBridge }) !== NEXT) return;   // /sys/update/config
    // v1257 (#6) — FPS control path (Option C: browser-authoritative, VBA mirrors).
    //   POST /fps/state  { pos:[x,y,z], yaw, pitch, vel?:[x,y,z], src? }  — engine publishes its camera pose
    //   GET  /fps/state  -> { ok, pose, ts, ageMs }                       — VBA / any surface mirrors it
    //   GET  /fps/status -> { ok, has, ts, ageMs }
    if (req.method === "POST" && req.url === "/fps/state") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 4096) { req.destroy(); } });
        req.on("end", () => {
            let d; try { d = JSON.parse(body || "{}"); } catch { return sendJson({ ok: false, error: "invalid_json" }); }
            const num = (x) => (typeof x === "number" && Number.isFinite(x)) ? x : 0;
            const arr3 = (a) => Array.isArray(a) ? [num(a[0]), num(a[1]), num(a[2])] : [0, 0, 0];
            fpsPose = { pos: arr3(d.pos), yaw: num(d.yaw), pitch: num(d.pitch), vel: d.vel ? arr3(d.vel) : [0, 0, 0], src: String(d.src || "engine").slice(0, 32) };
            fpsTs = Date.now();
            sendJson({ ok: true, ts: fpsTs });
        });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/fps/state") {
        sendJson({ ok: true, pose: fpsPose, ts: fpsTs, ageMs: fpsTs ? (Date.now() - fpsTs) : null });
        return;
    }
    if (req.method === "GET" && req.url.split("?")[0] === "/fps/status") {
        sendJson({ ok: true, has: !!fpsPose, ts: fpsTs, ageMs: fpsTs ? (Date.now() - fpsTs) : null });
        return;
    }
    if (avatarRoutes.part3(req, res, { _ollamaQuip, broadcast, ENGINE_ROOT, externalAssetsDir, fs, live, os, path, pushAvatarEvent, sendJson }) !== NEXT) return;   // /avatar/quip and the 3 after it
    if (taskerRoutes.part1(req, res, { fs, live, pushTaskerEvent, readJson, saveTaskerState, sendJson, TASKER_EVENTS_FILE, taskerDispatch }) !== NEXT) return;   // /tasker/trigger and the 7 after it
    // v943 — Join direct push. Body {text,title,url,icon} + optional apikey/deviceId
    // (falls back to the Settings-configured Join creds). Pushes a notification to
    // the phone — separate from /tasker/trigger which runs a Tasker command.
    if (req.method === "POST" && req.url === "/join/push") {
        readJson((m) => {
            const c = taskerState.config || {};
            const apikey = (m && m.apikey) || c.joinKey || "";
            const deviceId = (m && m.deviceId) || c.joinDevice || "";
            if (!apikey || !deviceId) { sendJson({ ok: false, error: "need Join apikey + deviceId (set in Settings → Tasker, or pass in body)" }, 400); return; }
            const url = joinPushUrl({ apikey, deviceId, text: m && m.text, title: m && m.title, url: m && m.url, icon: m && m.icon });
            httpJson(url, "GET", null, (err, code) => sendJson({ ok: !err && (code || 0) < 400, code: code || 0, error: err ? err.message : null }));
        });
        return;
    }
    if (tvRoutes.part2(req, res, { live, pushAvatarEvent, sendJson, TV_MQTT_TOPIC, TV_OVERLAY_URL, tvMqttPublish, tvNotifyBody, tvOverlayPost }) !== NEXT) return;   // /tv/notify
    // v933 — phone→engine "open this URL" channel. The phone POSTs a URL + mode;
    // the engine page (Shield/PC) polls GET /open-url and acts on a new seq:
    //   mode "iframe" (default) → show an in-engine overlay iframe (no popup blocker)
    //   mode "tab"      → window.open in a new tab
    //   mode "download" → trigger a download (e.g. an .apk served from the engine root)
    //   mode "close"    → close the overlay / opened tab
    if (req.method === "GET" && req.url === "/open-url") {
        sendJson({ ok: true, cmd: openCmd });
        return;
    }
    if (req.method === "POST" && req.url === "/open-url") {
        readJson(d => {
            const mode = ["iframe", "tab", "download", "close"].includes(d && d.mode) ? d.mode : "iframe";
            const url = (d && d.url != null) ? String(d.url).slice(0, 2000) : "";
            if (mode !== "close" && !url) { sendJson({ ok: false, error: "missing url" }, 400); return; }
            openCmd = { url, mode, seq: ++openSeq, ts: Date.now() };
            sendJson({ ok: true, cmd: openCmd });
        });
        return;
    }
    // v1047 — Weather forecast for the "THE WEATHER" panel. Location defaults
    // to IP auto-detect (no geolocation prompt); falls back to Warwick, RI if
    // that fails, or honours explicit ?lat=&lon=. Pulls a 7-day daily forecast
    // + current conditions from Open-Meteo (free, no key). Returns raw WMO
    // codes; the panel/engine map them to weather states + visuals.
    if (req.method === "GET" && req.url.startsWith("/weather/forecast")) {
        const u = new URL(req.url, "http://localhost");
        const qlat = u.searchParams.get("lat"), qlon = u.searchParams.get("lon");
        const getJSON = (proto, target) => new Promise((resolve) => {
            try {
                const lib = require(proto === "https" ? "https" : "http");
                const r = lib.get(target, { headers: { "User-Agent": "SweKEngine/710" } }, (resp) => {
                    let b = ""; resp.on("data", c => b += c); resp.on("end", () => { try { resolve(JSON.parse(b)); } catch { resolve(null); } });
                });
                r.on("error", () => resolve(null));
                r.setTimeout(6000, () => { try { r.destroy(); } catch {} resolve(null); });
            } catch { resolve(null); }
        });
        (async () => {
            let lat = qlat ? +qlat : null, lon = qlon ? +qlon : null, place = null, detected = false;
            if (lat == null || lon == null || isNaN(lat) || isNaN(lon)) {
                const geo = await getJSON("http", "http://ip-api.com/json/?fields=status,lat,lon,city,regionName");
                if (geo && geo.status === "success") { lat = geo.lat; lon = geo.lon; place = [geo.city, geo.regionName].filter(Boolean).join(", "); detected = true; }
            }
            if (lat == null || lon == null || isNaN(lat) || isNaN(lon)) { lat = 41.7001; lon = -71.4162; place = place || "Warwick, RI"; }
            const wurl = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&current=temperature_2m,weather_code,cloud_cover,pressure_msl,wind_speed_10m,is_day,snow_depth&daily=weather_code,temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=7`;   // v3770 -- is_day drives the compact weather gauge's sun/moon
            const w = await getJSON("https", wurl);
            res.writeHead(w && w.daily ? 200 : 502, { "Content-Type": "application/json" });
            if (!w || !w.daily) { res.end(JSON.stringify({ ok: false, error: "forecast fetch failed (check the rig's network)", place, lat, lon, detected })); return; }
            const days = (w.daily.time || []).map((d, i) => ({ date: d, code: w.daily.weather_code[i], tMax: Math.round(w.daily.temperature_2m_max[i]), tMin: Math.round(w.daily.temperature_2m_min[i]) }));
            const current = w.current ? { code: w.current.weather_code, tempF: Math.round(w.current.temperature_2m), cloud: w.current.cloud_cover, pressure: w.current.pressure_msl != null ? Math.round(w.current.pressure_msl) : null, windMph: w.current.wind_speed_10m != null ? Math.round(w.current.wind_speed_10m) : null, isDay: w.current.is_day != null ? !!w.current.is_day : null, snowM: w.current.snow_depth != null ? w.current.snow_depth : null } : null;   // v3770 -- isDay for the compact weather gauge
            res.end(JSON.stringify({ ok: true, place: place || `${lat.toFixed(2)},${lon.toFixed(2)}`, lat, lon, detected, units: "F", current, days }));
        })();
        return;
    }
    if (cameraRoutes.part3(req, res, { __dirname, cameraDiscoverBridge, cameraVisionBridge, fs, path, readJson, sendJson }) !== NEXT) return;   // /camera/config
    if (discordRoutes.part2(req, res, { __dirname, discordVoice, fs, live, path, ttsBridge }) !== NEXT) return;   // /discord/voice/config

    // v1052 — runtime info + "Use Bun on boot" preference. The bridge can't
    // hot-swap its own runtime (it's already running under whatever launched
    // it), so the toggle just writes a flag file (use_bun.flag) that the
    // runtime-aware launcher (Start_Everything.bat) reads at the NEXT boot.
    if (req.method === "GET"  && req.url === "/meshy/key") { sendJson({ ok: true, ...meshyBridge.keyStatus() }); return; }
    if (req.method === "POST" && req.url === "/meshy/key") { readJson(d => { meshyBridge.setKey((d && d.key) || ""); sendJson({ ok: true, ...meshyBridge.keyStatus() }); }); return; }
    // v1357 — Ball alert manager: config, manual event/test, used by the ball-alerts panel.
    if (req.method === "GET"  && req.url === "/ball/config") { sendJson({ ok: true, config: ballAlerts.getConfig(), events: ballAlerts.EVENTS }); return; }
    if (req.method === "POST" && req.url === "/ball/config") { readJson(d => sendJson({ ok: true, config: ballAlerts.setConfig((d && d.config) || d || {}) })); return; }
    if (req.method === "POST" && req.url === "/ball/event")  { readJson(d => { Promise.resolve(ballAlerts.fire(String((d && d.event) || ""))).then(r => sendJson(r || { ok: true })).catch(e => sendJson({ ok: false, error: String((e && e.message) || e) })); }); return; }
    // v1868 — TV auto-toast config (which engine events pop a toast on the TV).
    if (req.method === "GET" && req.url === "/tvnotify/config") { sendJson(tvNotify.getConfig()); return; }
    if (req.method === "POST" && req.url === "/tvnotify/config") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => sendJson(tvNotify.setConfig(d || {}))); return; }
    if (req.method === "POST" && req.url === "/tvnotify/test") { if (!_isTrustedReq(req)) { sendJson({ ok: false, error: "trusted only" }, 403); return; } readJson(d => { tvNotify.onEvent(String((d && d.event) || "genDone"), (d && d.detail) || {}).then(r => sendJson(r || { ok: true })).catch(e => sendJson({ ok: false, error: String(e && e.message || e) })); }); return; }
    if (req.method === "POST" && req.url === "/ball/test")   { readJson(d => { Promise.resolve(ballAlerts.pulse(String((d && d.style) || "blip"), (d && d.color) || null)).then(r => sendJson(r || { ok: true })).catch(e => sendJson({ ok: false, error: String((e && e.message) || e) })); }); return; }
    // v1355 — sandbox scenes (placed assets + terrain edits), shareable across devices.
    if (req.method === "GET" && req.url === "/sandbox/scenes") {
        let m = {}; try { m = JSON.parse(fs.readFileSync(path.join(__dirname, "sandbox-scenes.json"), "utf8")); } catch {}
        sendJson({ ok: true, scenes: m }); return;
    }
    if (req.method === "POST" && req.url === "/sandbox/scene") {
        readJson(d => {
            const name = d && d.name;
            if (!name) { sendJson({ ok: false, error: "no name" }); return; }
            let m = {}; try { m = JSON.parse(fs.readFileSync(path.join(__dirname, "sandbox-scenes.json"), "utf8")); } catch {}
            m[String(name)] = (d && d.scene) || {};
            try { fs.writeFileSync(path.join(__dirname, "sandbox-scenes.json"), JSON.stringify(m, null, 2)); } catch (e) {}
            sendJson({ ok: true });
        }); return;
    }
    if (dioramaRoutes.part1(req, res, { __dirname, fs, path, readJson, sendJson }) !== NEXT) return;   // /diorama/propose and the 4 after it
    if (bridgeRoutes.part1(req, res, { bridgeState, fs, KPOP_SENTINEL, lanBaseUrl, PORT, sendJson, wss }) !== NEXT) return;   // /bridge/health and the 1 after it
    if (installRoutes.part3(req, res, { _installHistory, ENGINE_ROOT, sendJson }) !== NEXT) return;   // /install/history
    if (runtimeRoutes.part1(req, res, { __dirname, fs, JSONH, live, os, path }) !== NEXT) return;   // /runtime
    if (brainRoutes.part2(req, res, { ENGINE_ROOT, path, sendJson }) !== NEXT) return;   // /brain/lessons
    if (runtimeRoutes.part2(req, res, { __dirname, ENGINE_ROOT, fs, JSONH, os, path, sendJson }) !== NEXT) return;   // /runtime/surface and the 4 after it
    try { _markPageServed(req.url); } catch {}
    try { _timeRequest(req, res); } catch {}
    if (sysRoutes.part6(req, res, { _blameReport, _lagReport, _slowReport, sendJson }) !== NEXT) return;   // /sys/slow and the 2 after it
// v3476 -- THE GPU PROBE, OFF THE REQUEST PATH. Refreshed at most every 5s, never awaited by a request, and
// guarded by an in-flight flag so a slow probe cannot pile up behind itself -- which is how a 1.5s call becomes
// a 129s one when requests arrive faster than it returns.
// v3771 -- UNPRIVILEGED GPU-UTILIZATION READERS, one per platform, for the boxes nvidia-smi never covers.
// EACH RETURNS null ON ANY DOUBT AND A NUMBER ONLY WHEN IT POSITIVELY PARSED A UTILIZATION FIELD. That is the
// whole discipline of Keith's "poll them and if a number comes back, use it": a reader that returns 0 on a
// failed parse is indistinguishable from an idle GPU -- the emptiest pass this tree keeps catching -- so a
// failed read must be null, never 0. The picked reading is SOURCE-TAGGED (gpuUtilSource) so the dashboard can
// say WHERE the number came from, and so a reader stuck at a constant can be spotted rather than trusted.
// None of these needs elevated privileges. The one privileged path (macOS `powermetrics`, root) is deliberately
// NOT swept here; it stays opt-in behind a setting because auto-spawning sudo is a non-starter.
function _readGpuUtilDarwin(cb) {
    // ioreg exposes IOAccelerator/AGXAccelerator PerformanceStatistics; "Device Utilization %" is 0..100 and
    // reads WITHOUT sudo. Whether the key is populated is macOS-version-dependent -> null when absent.
    try {
        require("child_process").exec("ioreg -r -c IOAccelerator -d 1 -w0 2>/dev/null", { timeout: 4000, maxBuffer: 8 * 1024 * 1024, encoding: "utf8" }, (e, out) => {
            if (e || !out) return cb(null);
            const s = String(out);
            const m = s.match(/"Device Utilization %"\s*=\s*(\d+)/) || s.match(/"GPU Activity\(%\)"\s*=\s*(\d+)/) || s.match(/"GPU Core Utilization"\s*=\s*(\d+)/);
            if (!m) return cb(null);
            const v = parseInt(m[1], 10);
            if (!Number.isFinite(v) || v < 0 || v > 100) return cb(null);   // out-of-range = a field we do not understand, not a reading
            cb({ utilPct: v, source: "ioreg" });
        });
    } catch { cb(null); }
}
function _readGpuUtilWin(cb) {
    // The same counter Task Manager's GPU graph reads; no admin. Instances are per-engine (3D/Compute/Copy/...);
    // the MAX across engines is the figure people expect, and is naturally 0..100 (a sum would double-count).
    try {
        require("child_process").exec('typeperf "\\GPU Engine(*)\\Utilization Percentage" -sc 1', { timeout: 6000, maxBuffer: 8 * 1024 * 1024, encoding: "utf8" }, (e, out) => {
            if (e || !out) return cb(null);
            const dataRow = String(out).split(/\r?\n/).map(l => l.trim()).find(l => /^"\d/.test(l));   // the row that starts with a quoted timestamp
            if (!dataRow) return cb(null);
            const nums = dataRow.split(",").slice(1).map(x => parseFloat(x.replace(/"/g, ""))).filter(n => Number.isFinite(n));
            if (!nums.length) return cb(null);
            const v = Math.max(...nums);
            if (!Number.isFinite(v) || v < 0) return cb(null);
            cb({ utilPct: Math.min(100, Math.round(v)), source: "typeperf" });
        });
    } catch { cb(null); }
}
function _readGpuUtilLinux(cb) {
    // AMD exposes gpu_busy_percent (0..100) in sysfs; a plain file read, no privilege. Intel has no equally
    // clean unprivileged counter, so this covers AMD and returns null elsewhere rather than guessing.
    try {
        const fsx = require("fs");
        for (const c of ["card0", "card1", "card2", "card3"]) {
            const p = "/sys/class/drm/" + c + "/device/gpu_busy_percent";
            try { const v = parseInt(String(fsx.readFileSync(p, "utf8")).trim(), 10); if (Number.isFinite(v) && v >= 0 && v <= 100) return cb({ utilPct: v, source: "amd-sysfs" }); } catch {}
        }
    } catch {}
    cb(null);
}

const _gpuCache = { value: null, at: 0, error: null, inflight: false };
function _refreshGpuAsync() {
    if (_gpuCache.inflight) return;
    if (_gpuCache.at && Date.now() - _gpuCache.at < 5000) return;
    _gpuCache.inflight = true;
    let settled = false;
    const done = (val, err) => {
        if (settled) return; settled = true;
        _gpuCache.inflight = false; _gpuCache.at = Date.now();
        if (val) { _gpuCache.value = val; _gpuCache.error = null; } else { _gpuCache.error = err || null; }
    };
    // A HARD WALL CLOCK ON TOP OF THE CHILD TIMEOUT, because the child timeout does not cover process CREATION
    // and creation is exactly what was slow (v3476).
    const wall = setTimeout(() => done(null, "gpu-util probe did not answer within 4.5s (abandoned, not awaited)"), 4500);
    if (wall.unref) wall.unref();
    // v3771 -- pick the reader by the accel the name-detector already established, so we do NOT spawn a doomed
    // nvidia-smi every 5s on a Mac. Unknown/not-yet-primed accel still tries nvidia first, then the platform.
    const accel = _capsGpuAccelName();
    const platform = () => {
        const cb = (r) => {
            clearTimeout(wall);
            if (r && Number.isFinite(r.utilPct)) done({ utilPct: r.utilPct, memUsedMB: r.memUsedMB || 0, memTotalMB: r.memTotalMB || 0, tempC: r.tempC || 0, name: _capsGpuName() || "GPU", accel: accel || null, source: r.source });
            else done(null, "no unprivileged GPU-util source answered on this platform");
        };
        if (process.platform === "darwin") return _readGpuUtilDarwin(cb);
        if (process.platform === "win32") return _readGpuUtilWin(cb);
        return _readGpuUtilLinux(cb);
    };
    const nvidiaFirst = (accel === "cuda" || accel === "rocm" || !accel || accel === "cpu");
    if (!nvidiaFirst) return platform();
    try {
        require("child_process").execFile("nvidia-smi", [
            "--query-gpu=utilization.gpu,memory.used,memory.total,temperature.gpu,name",
            "--format=csv,noheader,nounits",
        ], { timeout: 3000, encoding: "utf8" }, (err, stdout) => {
            if (err) return platform();   // nvidia-smi absent/failed -> try the platform reader before giving up
            const line = String(stdout).split("\n").map((l) => l.trim()).filter(Boolean)[0];
            if (!line) return platform();
            clearTimeout(wall);
            const [util, memUsed, memTotal, tempC, ...nameParts] = line.split(",").map((x) => x.trim());
            done({
                utilPct: parseInt(util, 10) || 0,
                memUsedMB: parseInt(memUsed, 10) || 0,
                memTotalMB: parseInt(memTotal, 10) || 0,
                tempC: parseInt(tempC, 10) || 0,
                name: nameParts.join(",") || "GPU",
                source: "nvidia-smi",
            });
        });
    } catch (e) { platform(); }
}
    if (systemRoutes.part1(req, res, { _bootAt, _capsGpuAccelName, _capsGpuName, _gpuCache, _ollamaHostPort, _refreshGpuAsync, http, isPidAlive, live, os, sampleCpuPct }) !== NEXT) return;   // /system/stats
    if (kpopRoutes.part4(req, res, { ENGINE_ROOT, fs, isPidAlive, live, path, pushPsLog }) !== NEXT) return;   // /kpop/repl-start and the 5 after it
    if (mpRoutes.part1(req, res, { BOMB_COOLDOWN_MS, broadcastSharedOgre, getSessionLeaderboardSnapshot, live, makePlayerId, PLAYER_MAX_HP, players, recordSessionDamage, respawnTimers, scheduleNextWave, sharedOgre, WAVE_HP_GROWTH, wss }) !== NEXT) return;   // /mp/state and the 3 after it
    if (demosRoutes.part2(req, res, { ENGINE_ROOT, fs, path }) !== NEXT) return;   // /demos/save
    if (assetsRoutes.part3(req, res, { ENGINE_ROOT, fs, path }) !== NEXT) return;   // /assets/list

    // v732 — benchmark results storage. POST /benchmark/store accepts a
    // result blob; appends to ai-bridge/benchmark-results.json. GET
    // /benchmark/list returns all stored results sorted newest-first.
    // Cap the file at 200 entries so it doesn't grow unbounded.
    if (req.method === "POST" && req.url === "/benchmark/store") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 100000) { req.destroy(); } });
        req.on("end", () => {
            let blob; try { blob = JSON.parse(body); }
            catch { res.writeHead(400, {"Content-Type":"application/json"}); res.end('{"ok":false,"error":"invalid_json"}'); return; }
            const file = path.join(__dirname, "benchmark-results.json");
            let all = [];
            try { all = JSON.parse(fs.readFileSync(file, "utf8")); } catch {}
            if (!Array.isArray(all)) all = [];
            blob.timestamp = blob.timestamp || Date.now();
            blob.ip = (req.socket?.remoteAddress || "").replace(/^::ffff:/, "");
            all.unshift(blob);
            if (all.length > 200) all.length = 200;
            try {
                fs.writeFileSync(file, JSON.stringify(all, null, 2));
                res.writeHead(200, {"Content-Type":"application/json"});
                res.end(JSON.stringify({ ok: true, count: all.length }));
            } catch (e) {
                res.writeHead(500, {"Content-Type":"application/json"});
                res.end(JSON.stringify({ ok: false, error: e.message }));
            }
        });
        return;
    }
    if (req.method === "GET" && req.url === "/benchmark/list") {
        const file = path.join(__dirname, "benchmark-results.json");
        let all = [];
        try { all = JSON.parse(fs.readFileSync(file, "utf8")); } catch {}
        if (!Array.isArray(all)) all = [];
        res.writeHead(200, {"Content-Type":"application/json"});
        res.end(JSON.stringify({ ok: true, count: all.length, results: all }));
        return;
    }
    if (clientsRoutes.part1(req, res, { wss }) !== NEXT) return;   // /clients and the 1 after it

    // Round 26 — /mods/list enumerates JSON files in mods/ directory.
    // /mods/load?name=X returns the parsed JSON contents.
    if (req.method === "GET" && req.url === "/mods/list") {
        const modsDir = path.join(ENGINE_ROOT, "mods");
        let names = [];
        try {
            if (fs.existsSync(modsDir)) {
                names = fs.readdirSync(modsDir)
                    .filter(f => f.toLowerCase().endsWith(".json"))
                    .map(f => f.slice(0, -5));
            }
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: e.message }));
            return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, mods: names }));
        return;
    }

    if (req.method === "GET" && req.url.startsWith("/mods/load")) {
        const u = new URL(req.url, `http://${req.headers.host}`);
        const name = u.searchParams.get("name") ?? "";
        // Sanitize to prevent path traversal — only allow alphanum/dash/underscore
        const safeName = name.replace(/[^a-z0-9_\-]/gi, "");
        if (!safeName) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: "invalid name" }));
            return;
        }
        const modPath = path.join(ENGINE_ROOT, "mods", `${safeName}.json`);
        try {
            if (!fs.existsSync(modPath)) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "mod not found" }));
                return;
            }
            const text = fs.readFileSync(modPath, "utf8");
            const parsed = JSON.parse(text);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, mod: parsed }));
        } catch (e) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false, error: e.message }));
        }
        return;
    }
    if (modelsRoutes.part1(req, res, { ENGINE_ROOT, fs, path }) !== NEXT) return;   // /models/list and the 1 after it
    if (assetsRoutes.part4(req, res, { ENGINE_ROOT, fs, path }) !== NEXT) return;   // /assets/save-obj
    if (bridgeRoutes.part2(req, res, { bridgeState, broadcast }) !== NEXT) return;   // /bridge/game_tick and the 2 after it

    if (req.method === "POST" && req.url === "/voxel-update") {
        let body = "";
        req.on("data", chunk => { body += chunk.toString(); });
        req.on("end", () => {
            let msg;
            try { msg = JSON.parse(body); }
            catch (e) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: "bad json" }));
                return;
            }
            broadcast(msg);
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, relayed: true }));
        });
        return;
    }

    // Static file serving — GET and HEAD go through here. HEAD is needed
    // for the gpuAssetLoader's existence probes (Round 60 fix: previously
    // HEAD requests fell straight through to 404, so any asset only
    // available as a single .glb at /GPU_Assets/ root would fail even when
    // the file was readable).
    if (req.method === "GET" || req.method === "HEAD") {
        if (serveStaticFile(req, res)) return;
        // Round 59 - diagnostic when a /GPU_Assets/ URL falls through to
        // 404. Logs the resolved disk path + reason so missing files are
        // easier to track (e.g., server's `/assets/list` says it's there
        // but URL serves 404 — happens when the file has a trailing
        // extension typo like RobotExpressive.glb.txt).
        // v721 — list .glb files in GPU_Assets/ so the city builder (and
        // anything else that wants to enumerate available 3D models) can
        // discover them without hardcoding a manifest.
        //
        // v724 — optional subfolder support. Asset packs live in their
        // own subfolders so they can be added/removed cleanly:
        //   GET /GPU_Assets/list           → top-level (RobotExpressive etc.)
        //   GET /GPU_Assets/list/city      → GPU_Assets/city/ (downtown kit)
        //   GET /GPU_Assets/list/nature    → GPU_Assets/nature/ (etc.)
        // Path traversal blocked: only [a-z0-9_-] in subfolder names.
        if (req.url === "/GPU_Assets/list" || req.url.startsWith("/GPU_Assets/list/")) {
            try {
                let sub = "";
                if (req.url.startsWith("/GPU_Assets/list/")) {
                    sub = req.url.slice("/GPU_Assets/list/".length).split("?")[0];
                    // Sanitize — strip anything that isn't a safe folder char
                    sub = sub.replace(/[^a-z0-9_\-]/gi, "");
                }
                // v978 — union the external assets dir (if set) with the in-tree
                // GPU_Assets so the user's downloaded avatars show up in lists.
                const dirs = [];
                const ext = externalAssetsDir();
                if (ext) dirs.push(sub ? path.join(path.resolve(ext), sub) : path.resolve(ext));
                dirs.push(sub ? path.join(ENGINE_ROOT, "GPU_Assets", sub) : path.join(ENGINE_ROOT, "GPU_Assets"));
                const seen = new Set();
                for (const d of dirs) {
                    try { for (const f of fs.readdirSync(d)) { const lf = f.toLowerCase(); if (lf.endsWith(".glb") || lf.endsWith(".gltf")) seen.add(f); } } catch {}
                }
                const files = [...seen];
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true, subfolder: sub || null, files }));
            } catch (e) {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: false, error: e.message, files: [] }));
            }
            return;
        }

        if (req.url.startsWith("/GPU_Assets/")) {
            try {
                const urlPath = decodeURIComponent(req.url.split("?")[0]);
                const abs = path.join(ENGINE_ROOT, urlPath);
                let reason = "stat failed";
                try {
                    const s = fs.statSync(abs);
                    reason = s.isDirectory() ? "is a directory, no index.html" : "file path resolves but isFile=false";
                } catch (e) {
                    reason = e.code === "ENOENT" ? "no such file" : `stat error: ${e.code}`;
                }
                // v1105 — log each missing asset path ONCE. Stale saved prefs
                // (e.g. an avatar that isn't in this build) get re-requested on
                // every mount/reconnect; without dedupe they flood the console.
                if (!server._seen404) server._seen404 = new Set();
                if (!server._seen404.has(urlPath)) {
                    server._seen404.add(urlPath);
                    const line = `[404 ${req.method}] ${req.url}  →  ${abs}  (${reason}) [repeats silenced]`;
                    try { broadcastDebug(line); } catch {}
                    if (VERBOSE) console.warn(line);
                }
            } catch {}
        }
    }

    res.writeHead(404); res.end("not found");
});

// v521 — pick the transport: HTTPS if requested + a cert is available, else the
// plain HTTP server. The WS server + listen both bind to whichever we choose,
// reusing the same request handler.
let appServer = server, appScheme = "http", wsScheme = "ws";
if (USE_HTTPS) {
    const creds = getCreds();
    if (creds) { appServer = https.createServer(creds, server.listeners("request")[0]); appScheme = "https"; wsScheme = "wss"; console.log("[relay] HTTPS/WSS enabled"); }
    else console.warn("[relay] HTTPS requested but no cert — run `npm install` (adds selfsigned) or drop certs/key.pem+cert.pem, then restart. Falling back to HTTP.");
}
// v2200 -- the BZFlag proxy claims `/bz/ws` upgrades before the engine's own WebSocketServer sees them.
// `WebSocketServer({ server })` would otherwise take every upgrade on the port, including this one.
appServer.on("upgrade", (req, socket, head) => {
    if (!bzProxy.owns(req.url)) return;   // not ours -> fall through to wss
    if (_halt(req)) { try { socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n"); } catch (_) {} return; }   // 2026-12-27 -- a browser lets any website open a socket to this computer, and read it
    // A proxy that dials arbitrary TCP must never be reachable from the internet. Same trust gate as the
    // rest of the bridge, handed in rather than imported.
    try { bzProxy.upgrade(req, socket, head, { isTrusted: _isTrustedReq, log: (...a) => console.log("[bz-proxy]", ...a) }); }
    catch (e) { try { socket.destroy(); } catch (_) {} }
});

const wss = !WebSocketServer ? { clients: new Set(), on() {}, close() {}, handleUpgrade() {}, emit() {} } : new WebSocketServer({
    server: appServer,
    // *** v3737 -- COMPRESSION, AND IT IS A BIGGER WIN THAN CHANGING THE WIRE FORMAT WOULD BE. `ws` has
    // shipped perMessageDeflate OFF BY DEFAULT since v7, and this construction never passed the option, so
    // every frame the engine has ever sent went out uncompressed. MEASURED on the 30 Hz WAD state broadcast
    // (8 players): 656 bytes compact JSON per frame -> 246 gzipped, which is 1153 KB/min -> 432 KB/min, a
    // 63% cut for one option and no format change. A TOON-style tabular re-encode of the same payload gets
    // 329 bytes uncompressed (50%) -- LESS than compression buys, and it would need an encoder and a decoder
    // on both ends. THE TWO COMPOSE (211 bytes, 68%), so the format question stays open; it is just no
    // longer the first thing to do.
    // THRESHOLD IS DELIBERATE: below ~256 bytes deflate's own framing costs more than it saves on a payload
    // this small, and most of SweK's control messages are tiny. concurrencyLimit caps the zlib pool so a
    // burst of peers cannot pin the one core this box has.
    perMessageDeflate: {
        threshold: 256,
        concurrencyLimit: 4,
        zlibDeflateOptions: { level: 6, memLevel: 7 },
        serverNoContextTakeover: false,   // context takeover is where the repeated-key win actually comes from
        clientNoContextTakeover: false,
    },
    // v1581 — accept WS upgrades from the SAME trusted set the HTTP gates use: the machine itself,
    // a logged-in session, OR a LAN client when "allow LAN without password" is on. Previously this
    // checked reqAuthed() ALONE, so once a password was set EVERY socket (even the local host and
    // LAN-exempt PCs) was rejected with 401 -> the engine's ws:// kept failing. (No-op when auth off.)
    // 2026-12-27 -- and never from a page of another website: a browser lets any page open a socket to this computer, and read what comes out of it
    verifyClient: (info, cb) => { try { if (_halt(info.req)) cb(false, 403, "Forbidden"); else if (String(info.req.url || "").split("?")[0] === "/tv/peer/live") { info.req.tvPeer = _tvPeerNear(info.req) ? tvPeers.known(info.req.headers["x-swek-tv"], "live") : null; cb(!!info.req.tvPeer, 401, "Unauthorized"); } else cb(_isTrustedReq(info.req), 401, "Unauthorized"); } catch { cb(false, 401, "Unauthorized"); } },
});
let eventsRelayed = 0;
// v748 — one-shot toast on first WS client. Reset only on bridge restart.
let engineToastFired = false;

// v960 — connect-notification routing. A NEW client triggers at most one
// notification per IP per cooldown, routed per ~/.voxelbridge/toasts.json
// { connectNotify: "internal"|"pc"|"both"|"off", cooldownMs }. Default
// "internal" → an IN-ENGINE toast (no native beeping): the engine renders the
// {type:"viewer:connected"} message through window._toaster. This replaces the
// noisy native-toast-on-connect experience with a quiet, deduped one.
const TOASTS_CFG = path.join(os.homedir(), ".voxelbridge", "toasts.json");
function toastCfg() { let c = {}; try { if (fs.existsSync(TOASTS_CFG)) c = JSON.parse(fs.readFileSync(TOASTS_CFG, "utf8")); } catch {} return { connectNotify: c.connectNotify || "internal", cooldownMs: c.cooldownMs != null ? c.cooldownMs : 60000 }; }
function saveToastCfg(c) { try { fs.mkdirSync(path.dirname(TOASTS_CFG), { recursive: true }); fs.writeFileSync(TOASTS_CFG, JSON.stringify(c)); return true; } catch (e) { console.warn("[toasts] save failed:", e.message); return false; } }
const _connectSeen = new Map();   // ip → last-notified ms (dedupe reconnect spam)
function notifyNewClient(newWs, role, ip, label) {
    const cfg = toastCfg();
    if (cfg.connectNotify === "off") return;
    const now = Date.now(), key = ip || "?";
    if (now - (_connectSeen.get(key) || 0) < cfg.cooldownMs) return;   // deduped within cooldown
    _connectSeen.set(key, now);
    const cleanIp = (ip || "").replace(/^::ffff:/, "");
    // v1041 — present the CLIENT DEVICE, not the app role (commander/builder/...).
    const dev = newWs && newWs._clientDevice;
    const device = dev === "phone" ? "Phone" : dev === "shield" ? "Shield" : dev === "pc" ? "PC" : "Remote client";
    if (cfg.connectNotify === "internal" || cfg.connectNotify === "both") {
        const payload = JSON.stringify({ type: "viewer:connected", role, device, ip: cleanIp, label, count: wss.clients.size });
        for (const c of wss.clients) { if (c !== newWs && c.readyState === 1) { try { c.send(payload); } catch {} } }
    }
    if (cfg.connectNotify === "pc" || cfg.connectNotify === "both") {
        try {
            const KPOP_PIPE = process.platform === "win32" ? "\\\\.\\pipe\\KPopListenerPipe" : "/tmp/KPopListenerPipe.sock";
            const body = JSON.stringify({ Title: device + " connected", Message: cleanIp ? `(${cleanIp})` : "", ToastType: "info", Duration: 3000 });
            const c = kpopPipeConnect(KPOP_PIPE);
            const cleanup = () => { try { c.destroy(); } catch {} };
            c.setTimeout(1200, cleanup); c.on("error", cleanup);
            c.on("connect", () => { try { c.write(body, "utf8", () => { try { c.end(); } catch {} }); } catch {} });
        } catch {}
    }
}

// Round 118 — fan out PowerShell log lines to every connected client.
// Tied to the module-level broadcastPsLog stub set up at the top of
// the file (where the ring buffer lives); rebinding here so we have
// access to wss after it's constructed.
broadcastPsLog = function(line) {
    const payload = JSON.stringify({ type: "ps_log", ...line });
    for (const client of wss.clients) {
        if (client.readyState === 1) client.send(payload);
    }
};

// Round 184 — wire the spectator viewer-count broadcaster. Fires when
// a viewer announces / disconnects, lets every connected client (host
// badge + other viewers) update their UI without polling.
broadcastSpectatorViewerCount = function() {
    const payload = JSON.stringify({ type: "spectator:viewers", count: spectatorViewers.size });
    for (const client of wss.clients) {
        if (client.readyState === 1) {
            try { client.send(payload); } catch {}
        }
    }
};

// v743 — bridge stdout intercept. Wraps console.log/info/warn/error so
// every bridge-side log line also flows into the unified debug stream.
// Recursion guard via _bridgeConsoleInside flag (set during fanout, so
// nested console.log calls inside broadcastDebug don't loop). Only fans
// out when at least one debug subscriber is connected — saves CPU on
// formatting when nobody's listening.
(function setupBridgeConsoleIntercept() {
    const ORIG_LOG   = console.log.bind(console);
    const ORIG_INFO  = console.info.bind(console);
    const ORIG_WARN  = console.warn.bind(console);
    const ORIG_ERROR = console.error.bind(console);
    let inside = false;
    function hasSubscriber() {
        for (const c of wss.clients) if (c._debugSub) return true;
        return false;
    }
    function fmt(args) {
        try {
            return args.map(a => {
                if (typeof a === "string") return a;
                if (a instanceof Error)    return a.message + (a.stack ? "\n" + a.stack.split("\n").slice(0, 4).join("\n") : "");
                try { return JSON.stringify(a); } catch { return String(a); }
            }).join(" ");
        } catch { return "(unserializable)"; }
    }
    function mirror(level, args) {
        if (inside) return;            // prevent recursion through broadcastDebug
        if (!hasSubscriber()) return;  // nothing to do
        inside = true;
        try {
            broadcastDebug({ src: "bridge", level, line: fmt(args).slice(0, 2000) });
        } catch {}
        inside = false;
    }
    console.log   = (...a) => { ORIG_LOG(...a);   mirror("log",   a); };
    console.info  = (...a) => { ORIG_INFO(...a);  mirror("info",  a); };
    console.warn  = (...a) => { ORIG_WARN(...a);  mirror("warn",  a); };
    console.error = (...a) => { ORIG_ERROR(...a); mirror("error", a); };
    ORIG_INFO("[bridge-console] intercept installed — node stdout flows to debug stream when subscribers connect");
})();

wss.on("connection", (ws, req) => {
    // /tv/live -- the page's canvas, encoded in the page, to the TVs it names (ai-bridge/tvs.js attachLive). Taken here, inside the one WebSocketServer,
    // rather than by a second "upgrade" listener: ws answers every upgrade on the port, so a second listener would fight it for the socket. The
    // server's verifyClient has already applied the bridge's trust rule to this socket.
    // 2026-12-25 -- and as with the lamps: nobody through a tunnel until there is a password.
    if (String(req.url || "").split("?")[0] === "/tv/live") { if (tunnelVisitor.viaTunnel(req) && !authEnabled()) ws.close(); else tvs.attachLive(ws, { owner: _isOwner(req) }); return; }
    if (String(req.url || "").split("?")[0] === "/tv/peer/live") { if (req.tvPeer) tvPeers.line(ws, req.tvPeer); else ws.close(); return; }   // 2026-12-29 -- another SweK's picture for a TV of ours; verifyClient has seen that it may
    // v1234 — swallow per-client WS errors (client dropped off network, etc.) so
    // they don't bubble to uncaughtException. Without this, a phone leaving wifi
    // mid-send raises an unhandled 'error' on the ws.
    ws.on("error", (err) => { const c = err && err.code; if (c && c !== "ECONNRESET" && c !== "EPIPE") { try { console.warn("[relay] ws client error (ignored):", c); } catch {} } });
    if (((req.url || "").split("?")[0]) === "/term") {   // v1154/v1156 — terminal socket (localhost always; LAN only with opt-in + password)
        if (!atHome(req)) { ws.close(1008, "the terminal is opened from this bridge's own pages"); return; }   // 2026-12-25 -- a socket carries no other hint of which website opened it
        const local = _isLocalReq(req);
        const onLan = _isLan(req);
        const lanOk = terminalBridge.lanAllowed() && onLan && authEnabled() && reqAuthed(req);
        return terminalBridge.handle(ws, req, { local, lanOk, lanAttempt: onLan && !local });
    }
    console.log(`[relay] WS client connected (${wss.clients.size} total)`);

    // v748 — engine-online toast. Fire ONE toast on first WS client of
    // this bridge process so the KPop Listener dashboard log shows that
    // the engine ↔ bridge round-trip works. Best-effort: if the listener
    // isn't running, the pipe write times out silently.
    if (!engineToastFired) {
        engineToastFired = true;
        try {
            // v752 — cross-platform IPC; see comment at the /kpop/toast handler
            const KPOP_PIPE = process.platform === "win32"
                ? "\\\\.\\pipe\\KPopListenerPipe"
                : "/tmp/KPopListenerPipe.sock";
            const payload = JSON.stringify({
                Title: "Engine online",
                Message: `EngineProject bridge running on :8787 — ${wss.clients.size} client(s) connected`,
                ToastType: "info",
                Duration: 4500,
            });
            const c = kpopPipeConnect(KPOP_PIPE);
            const cleanup = () => { try { c.destroy(); } catch {} };
            c.setTimeout(1200, cleanup);
            c.on("error", cleanup);
            c.on("connect", () => {
                try { c.write(payload, "utf8", () => { try { c.end(); } catch {} }); } catch {}
            });
        } catch { /* silent */ }
    }

    // v728 — tag every connection with metadata for /clients enumeration.
    // Role is auto-detected from User-Agent (heuristic: mobile UA → "phone",
    // SHIELD-android-tv → "shield", everything else → "pc"). Clients can
    // self-identify via {type:"client:identify", role, label} to override.
    const ua = (req?.headers?.["user-agent"]) || "";
    const ip = (req?.socket?.remoteAddress) || "";
    let autoRole = "pc";
    if (/SHIELD|AndroidTV|GoogleTV/i.test(ua))      autoRole = "shield";
    else if (/Mobile|Android|iPhone|iPad/i.test(ua)) autoRole = "phone";
    ws._clientId    = ws._playerId || makePlayerId();   // reuse playerId where available
    ws._clientRole  = autoRole;
    ws._clientDevice = autoRole;   // v1041 — device class (phone/shield/pc), kept even after the app role overrides _clientRole
    ws._clientLabel = autoRole.toUpperCase() + " (" + ip.replace(/^::ffff:/, "") + ")";
    ws._clientUA    = ua.slice(0, 200);
    ws._clientIp    = ip;
    ws._connectedAt = Date.now();
    // v960 — deduped, routable "new viewer" notification (in-engine by default)
    try { notifyNewClient(ws, ws._clientRole, ip, ws._clientLabel); } catch {}

    // Round 129 — multiplayer onboarding. Assign playerId immediately
    // so subsequent messages from this socket are identified. Send a
    // welcome with the current snapshot of other players so this
    // client can spawn ghosts for everyone already in the world.
    // Round 131 — also include current sharedOgre state if active so
    // late-joiners immediately know about an in-progress OGRE.
    const playerId = makePlayerId();
    ws._playerId = playerId;
    try {
        ws.send(JSON.stringify({
            type: "player:welcome",
            playerId,
            // Existing players (name + color + last known position)
            players: Array.from(players.entries()).map(([id, p]) => ({
                playerId: id,
                name: p.name,
                color: p.color,
                pos: p.pos,
                yaw: p.yaw,
                drivingKaiju: p.drivingKaiju,
            })),
            sharedOgre: sharedOgre.active ? {
                active: true,
                ogreHp:    sharedOgre.ogreHp,
                ogreMaxHp: sharedOgre.ogreMaxHp,
                wave:      sharedOgre.wave,
            } : { active: false },
        }));
    } catch (e) {
        console.warn("[relay] welcome send failed:", e?.message);
    }

    ws.on("message", (raw, isBinary) => {
        // Round 182 — spectatorCast binary frames. Any binary message
        // arriving here is treated as a JPEG snapshot of the sender's
        // WebGL canvas. Store the most recent frame for HTTP polling
        // (Excel/VBA path) and rebroadcast to every OTHER WS client
        // (spectator.html viewers). Last-writer-wins on the stored
        // frame — fine for the single-host case; multi-host routing
        // can be added later if needed.
        // Round 184 — bug fix: was checking `isBinary || Buffer.isBuffer(raw)`
        // which is always true in ws v8 (data is always a Buffer, even
        // for text frames). That silently broke every JSON dispatch
        // below since v182 — multiplayer player:state, OGRE damage,
        // every typed message. The authoritative flag is `isBinary`
        // alone. Text frames have isBinary=false and need toString().
        if (isBinary) {
            const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
            latestSpectatorFrame = {
                buffer:   buf,
                mime:     "image/jpeg",
                ts:       Date.now(),
                fromId:   playerId,
                bytes:    buf.length,
            };
            // Forward to every other connected client (not back to
            // the sender — they already have the bytes).
            for (const c of wss.clients) {
                if (c === ws) continue;
                if (c.readyState !== 1 /* OPEN */) continue;
                try { c.send(buf, { binary: true }); } catch {}
            }
            return;
        }
        let msg;
        try { msg = JSON.parse(raw.toString()); }
        catch { return; }
        if (!msg || !msg.type) return;

        // v728 — clients self-identify (overrides UA auto-detection)
        if (msg.type === "client:identify") {
            if (typeof msg.role === "string" && msg.role.length < 32) {
                ws._clientRole = msg.role.replace(/[^a-z0-9_\-]/gi, "");
            }
            if (typeof msg.label === "string" && msg.label.length < 80) {
                ws._clientLabel = msg.label;
            }
            return;
        }

        // v742 — unified debug pipeline. Any client (engine, phone TV
        // Remote, browser viewer) can subscribe to receive consolidated
        // debug lines from all sources. Sources push debug:push messages;
        // bridge fans them out to all subscribers tagged with _debugSub.
        if (msg.type === "debug:subscribe") {
            ws._debugSub = true;
            try { ws.send(JSON.stringify({ type: "debug:status", ok: true, subscribed: true, backlogCount: debugRing.length })); } catch {}
            // v743 — replay ring buffer of recent lines so the viewer
            // doesn't start with an empty screen. Sent as a single
            // debug:backlog payload (array) so the viewer can mark them
            // visually distinct if it wants.
            if (debugRing.length > 0) {
                try { ws.send(JSON.stringify({ type: "debug:backlog", lines: debugRing.slice() })); } catch {}
            }
            // Send a hello banner
            broadcastDebug({ src: "bridge", level: "info", line: `[bridge] new subscriber ${ws._clientId} (${ws._clientRole || "unknown"})` });
            return;
        }
        if (msg.type === "debug:unsubscribe") {
            ws._debugSub = false;
            try { ws.send(JSON.stringify({ type: "debug:status", ok: true, subscribed: false })); } catch {}
            return;
        }
        // v745 — clear in-memory ring + truncate disk log + remove archive
        if (msg.type === "debug:ring:clear") {
            debugRing.length = 0;
            try { fs.unlinkSync(DEBUG_LOG_PATH); } catch {}
            try { fs.unlinkSync(DEBUG_LOG_ARCHIVE); } catch {}
            debugDiskBytes = 0;
            broadcastDebug({ src: "bridge", level: "info", line: `[bridge] debug ring + disk log cleared by ${ws._clientId}` });
            try { ws.send(JSON.stringify({ type: "debug:status", ok: true, cleared: true })); } catch {}
            return;
        }
        // Source-pushed lines from engine / phone / etc. Tags: src, level,
        // line. Bridge stamps ts + originClientId then broadcasts.
        if (msg.type === "debug:push") {
            broadcastDebug({
                src: String(msg.src || ws._clientRole || "unknown").slice(0, 24),
                level: String(msg.level || "log").slice(0, 8),
                line: String(msg.line || "").slice(0, 2000),
                originId: ws._clientId,
                originLabel: ws._clientLabel || "",
            });
            return;
        }
        // Engine console-capture toggle. The PowerShell dashboard / debug
        // viewer can flip this on/off; the engine listens for the broadcast
        // and starts/stops mirroring its console output.
        if (msg.type === "debug:capture:set") {
            const on = !!msg.on;
            broadcastAll({ type: "debug:capture:state", on });
            return;
        }
        if (msg.type === "debug:capture:get") {
            // No persistent state — viewers/dashboard track this themselves.
            // This handler exists so a viewer can ping and expect a status.
            try { ws.send(JSON.stringify({ type: "debug:status", ok: true, note: "state is broadcast-only" })); } catch {}
            return;
        }

        // v735 — live-streaming logcat. Spawns `adb logcat` as a child
        // process, pipes each line back to the requesting WS client as
        // a `shield:logcat:line` message. One stream per WS connection
        // (start while running = no-op + warn). Default filter targets
        // Chromium browser logs (which is where the engine's console.log
        // calls end up on the Android TV Device's WebView).
        if (msg.type === "shield:logcat:start") {
            const ip = String(msg.ip || "").trim();
            if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
                try { ws.send(JSON.stringify({ type: "shield:logcat:status", ok: false, error: "invalid IP" })); } catch {}
                return;
            }
            if (ws._logcatProc) {
                try { ws.send(JSON.stringify({ type: "shield:logcat:status", ok: true, already: true })); } catch {}
                return;
            }
            // Filter spec — default to chromium-only at verbose. User can
            // override via msg.filter (must be a safe regex-friendly string).
            let filter = String(msg.filter || "chromium:V *:S");
            // Strict whitelist: tags can contain letters/digits/colons/V/D/I/W/E/S and spaces, asterisks. No shell metacharacters.
            if (!/^[A-Za-z0-9_:*VDIWES\s.\-]{1,200}$/.test(filter)) {
                filter = "chromium:V *:S";
            }
            const target = `${ip}:5555`;
            const { spawn } = require("child_process");
            const args = ["-s", target, "shell", "logcat", "-v", "time"].concat(filter.split(/\s+/));
            let child;
            try {
                child = spawn("adb", args, { stdio: ["ignore", "pipe", "pipe"] });
            } catch (e) {
                try { ws.send(JSON.stringify({ type: "shield:logcat:status", ok: false, error: e.message })); } catch {}
                return;
            }
            ws._logcatProc = child;
            ws._logcatBuf = "";
            try { ws.send(JSON.stringify({ type: "shield:logcat:status", ok: true, pid: child.pid, ip, filter })); } catch {}
            console.log(`[logcat] WS ${ws._clientId} → ${ip} stream started (pid ${child.pid})`);
            child.stdout.on("data", (chunk) => {
                ws._logcatBuf += chunk.toString();
                let idx;
                while ((idx = ws._logcatBuf.indexOf("\n")) >= 0) {
                    const line = ws._logcatBuf.slice(0, idx).trimEnd();
                    ws._logcatBuf = ws._logcatBuf.slice(idx + 1);
                    if (line && ws.readyState === 1) {
                        try { ws.send(JSON.stringify({ type: "shield:logcat:line", line })); } catch {}
                        // v742 — tee into unified debug fanout
                        broadcastDebug({ src: "shield", level: "log", line, originId: ws._clientId });
                    }
                }
            });
            child.stderr.on("data", (chunk) => {
                const text = chunk.toString().trim();
                if (text && ws.readyState === 1) {
                    try { ws.send(JSON.stringify({ type: "shield:logcat:line", line: "[stderr] " + text.slice(0, 400), stderr: true })); } catch {}
                }
            });
            child.on("close", (code) => {
                if (ws.readyState === 1) {
                    try { ws.send(JSON.stringify({ type: "shield:logcat:status", ok: false, ended: true, code })); } catch {}
                }
                ws._logcatProc = null;
                ws._logcatBuf = "";
                console.log(`[logcat] WS ${ws._clientId} stream ended (code ${code})`);
            });
            child.on("error", (e) => {
                if (ws.readyState === 1) {
                    try { ws.send(JSON.stringify({ type: "shield:logcat:status", ok: false, error: e.message })); } catch {}
                }
                ws._logcatProc = null;
            });
            return;
        }
        if (msg.type === "shield:logcat:stop") {
            if (ws._logcatProc) {
                try { ws._logcatProc.kill(); } catch {}
                ws._logcatProc = null;
                ws._logcatBuf = "";
                try { ws.send(JSON.stringify({ type: "shield:logcat:status", ok: true, stopped: true })); } catch {}
            }
            return;
        }

        // v519/v520 — remote control bridge. control + sensor flow phone→engine;
        // engineState flows engine→phone. All relayed to OTHER clients so the
        // sender never re-handles its own message.
        // v615 — any "phone:*" type also broadcast so the new picker channel
        // (phone:picker:arm / :orient / :tap / :disarm / :recalibrate) reaches
        // the engine WSBridge without each subtype needing a separate allowlist entry.
        if (msg.type === "control" || msg.type === "engineState" || msg.type === "sensor" || msg.type === "phoneCam"
            || (typeof msg.type === "string" && msg.type.startsWith("phone:"))) {
            broadcastToOthers(ws, msg);
            return;
        }
        // v935 — PC settings remote: relay settings:* between the phone and the PC
        // engine. phone→PC: settings:describe / settings:set ; PC→phone:
        // settings:schema / settings:setResult. This branch was missing, so the
        // phone's settings:describe never reached the engine and the panel showed
        // "no reply from PC" / couldn't retrieve.
        if (typeof msg.type === "string" && msg.type.startsWith("settings:")) {
            broadcastToOthers(ws, msg);
            return;
        }

        // v732 — multiplayer RPS. Three message types:
        //   rps:join  → server assigns species by join order (R=0, P=1, S=2)
        //               and replies to sender with their species. Broadcasts
        //               player count to all so UIs can update.
        //   rps:paint → broadcasts paint event (x, y, species) to others;
        //               each client applies it to their local sim for
        //               near-identical state across devices.
        //   rps:seed  → broadcasts a new shared seed value; all clients
        //               reseed their RNG using it so they start from the
        //               same random state.
        if (typeof msg.type === "string" && msg.type.startsWith("rps:")) {
            if (msg.type === "rps:join") {
                // Count current rps participants (clients with rps:joined flag)
                let count = 0;
                for (const c of wss.clients) { if (c._rpsJoined) count++; }
                ws._rpsJoined = true;
                ws._rpsSpecies = count % 3;   // 0=Rock,1=Paper,2=Scissors
                try { ws.send(JSON.stringify({ type: "rps:welcome", species: ws._rpsSpecies, playerId: ws._clientId })); } catch {}
                broadcastAll({ type: "rps:players", count: count + 1 }, ws._clientId);
                return;
            }
            broadcastToOthers(ws, msg);
            return;
        }

        // Round 184 — spectator viewer onboarding. Browser spectators
        // (spectator.html) send this on WS open so we can count them
        // separately from regular multiplayer participants. Reply with
        // an ack carrying the current count + frame state so the viewer
        // UI can paint immediately without an extra HTTP roundtrip.
        if (msg.type === "spectator:viewer-hello") {
            spectatorViewers.add(ws);
            try {
                ws.send(JSON.stringify({
                    type: "spectator:viewer-ack",
                    count:    spectatorViewers.size,
                    hasFrame: !!latestSpectatorFrame,
                }));
            } catch {}
            broadcastSpectatorViewerCount();
            return;
        }

        // Round 129 — player announce: client tells us its name + color.
        // First-time setup; recipients store this for label rendering.
        // Round 151 — also initialize HP and alive state. Respawning
        // dead players uses these fields directly.
        if (msg.type === "player:announce") {
            const data = msg.data || {};
            const entry = players.get(playerId) || {};
            entry.name  = data.name  || "anon";
            entry.color = data.color || "#9cf";
            entry.lastUpdate = Date.now();
            if (entry.hp == null) {
                entry.hp     = PLAYER_MAX_HP;
                entry.maxHp  = PLAYER_MAX_HP;
                entry.alive  = true;
                entry.deaths = 0;
            }
            players.set(playerId, entry);
            // Broadcast joined event to everyone else
            broadcastToOthers(ws, {
                type: "player:join",
                playerId,
                name: entry.name,
                color: entry.color,
            });
            // Send the joining player the current player roster so they
            // can render existing HP bars without waiting for the next
            // broadcast cycle.
            try {
                ws.send(JSON.stringify({
                    type: "players:roster",
                    players: Array.from(players.entries()).map(([id, p]) => ({
                        playerId: id,
                        name: p.name,
                        color: p.color,
                        hp: p.hp,
                        maxHp: p.maxHp,
                        alive: p.alive !== false,
                    })),
                }));
            } catch {}
            return;
        }

        // Round 129 — player state update: position + yaw + driven kaiju.
        // Stored in the registry; the 10Hz broadcaster fans out.
        if (msg.type === "player:state") {
            const data = msg.data || {};
            const entry = players.get(playerId) || { name: "anon", color: "#9cf" };
            entry.pos          = data.pos          || entry.pos;
            entry.yaw          = (data.yaw != null) ? data.yaw : entry.yaw;
            entry.drivingKaiju = data.drivingKaiju || null;
            entry.lastUpdate   = Date.now();
            players.set(playerId, entry);
            return;
        }

        // Round 131 — shared OGRE: start. Initializes the shared pool
        // if not already active (first player to start an OGRE wins
        // priority). Subsequent ogre:start calls while active are
        // treated as "join the existing OGRE" — no reset.
        if (msg.type === "ogre:start") {
            const data = msg.data || {};
            if (!sharedOgre.active) {
                sharedOgre.active    = true;
                sharedOgre.ogreMaxHp = data.maxHp || 200;
                sharedOgre.ogreHp    = sharedOgre.ogreMaxHp;
                sharedOgre.wave      = data.wave || 1;
                sharedOgre.startedAt = Date.now();
                sharedOgre.contributors.clear();
                // Round 148 — initialize canonical position. Spawn at
                // a fixed offset from the starting player, or use the
                // explicit spawnX/Y/Z if provided. Server-side simulation
                // takes over from here.
                // Round 154 — if we have WAD player starts, spawn the
                // OGRE on the far side of the level from the first start
                // so the player has to chase it down.
                if (data.spawnX != null) {
                    sharedOgre.pos.x = data.spawnX;
                    sharedOgre.pos.z = data.spawnZ ?? 25;
                } else if (levelPlayerStarts.length > 0 && levelGeometry?.bounds) {
                    const b = levelGeometry.bounds;
                    const s = levelPlayerStarts[0];
                    // Mirror the start position across the level center
                    sharedOgre.pos.x = (b.minX + b.maxX) - s.x;
                    sharedOgre.pos.z = (b.minZ + b.maxZ) - s.z;
                } else {
                    sharedOgre.pos.x = 25;
                    sharedOgre.pos.z = 25;
                }
                sharedOgre.pos.y = data.spawnY ?? 0;
                sharedOgre.vel.x = 0; sharedOgre.vel.y = 0; sharedOgre.vel.z = 0;
                sharedOgre.yaw = 0;
                sharedOgre.targetId = null;
                sharedOgre.spawnedAt = Date.now();
                sharedOgre.lastTick = Date.now();
                lastOgreAttackAt = 0;
                lastOgreRetargetAt = 0;
                console.log(`[relay] OGRE shared pool initialized: ${sharedOgre.ogreMaxHp} HP, wave ${sharedOgre.wave}, by ${playerId}, at (${sharedOgre.pos.x.toFixed(1)}, ${sharedOgre.pos.z.toFixed(1)})`);
            }
            broadcastSharedOgre();
            return;
        }

        // Round 131 — shared OGRE: damage. Any connected player can
        // damage the shared OGRE. Damage is summed into the pool and
        // attributed to the sender for contributor tracking.
        // Round 151 — dead players can't deal damage; session totals
        // accumulate across waves; on kill, schedule the next wave.
        if (msg.type === "ogre:damage") {
            if (!sharedOgre.active) return;
            const me = players.get(playerId);
            if (me && me.alive === false) return;   // dead players deal no damage
            const data = msg.data || {};
            const amount = +data.amount || 0;
            if (amount <= 0) return;
            const prev = sharedOgre.ogreHp;
            sharedOgre.ogreHp = Math.max(0, sharedOgre.ogreHp - amount);
            const applied = prev - sharedOgre.ogreHp;
            sharedOgre.contributors.set(
                playerId,
                (sharedOgre.contributors.get(playerId) || 0) + applied
            );
            // Kill broadcast (separate from state) so clients can
            // play the proper FX. The state broadcast fires too
            // (HP transition from prev to 0).
            if (prev > 0 && sharedOgre.ogreHp <= 0) {
                const breakdown = Array.from(sharedOgre.contributors.entries())
                    .map(([id, dmg]) => ({ playerId: id, damage: dmg }))
                    .sort((a, b) => b.damage - a.damage);
                // Record cumulative session damage + kill credit before
                // we send the broadcast so the leaderboard snapshot is
                // up-to-date
                recordSessionDamage(breakdown);
                const killPayload = JSON.stringify({
                    type: "ogre:killed",
                    wave: sharedOgre.wave,
                    contributors: breakdown,
                    leaderboard: getSessionLeaderboardSnapshot(),
                });
                for (const client of wss.clients) {
                    if (client.readyState === 1) client.send(killPayload);
                }
                console.log(`[relay] OGRE shared pool KILLED at wave ${sharedOgre.wave}; contributors:`, breakdown);
                // Auto-spawn the next wave after a countdown
                scheduleNextWave(sharedOgre.wave, sharedOgre.ogreMaxHp);
                sharedOgre.active = false;
            }
            // Always broadcast new state so HUDs update
            broadcastSharedOgre();
            return;
        }

        // Round 131 — shared OGRE: stop. Used when a player explicitly
        // ends their scenario (without killing the OGRE). Resets the
        // pool. Solo: trivial. Multiplayer: any player calling stop
        // resets the shared pool — could be tightened later but for
        // round 35 we trust everyone.
        if (msg.type === "ogre:stop") {
            if (sharedOgre.active) {
                console.log(`[relay] OGRE shared pool stopped by ${playerId}`);
                sharedOgre.active = false;
                sharedOgre.contributors.clear();
                broadcastSharedOgre();
            }
            return;
        }
    });

    ws.on("close", () => {
        console.log(`[relay] WS client disconnected (${wss.clients.size} total)`);
        // Round 184 — drop spectator viewer registration + broadcast
        // updated count so the host badge ticks down immediately.
        if (spectatorViewers.has(ws)) {
            spectatorViewers.delete(ws);
            broadcastSpectatorViewerCount();
        }
        // Round 129 — remove from registry + announce departure
        if (players.has(playerId)) {
            players.delete(playerId);
            broadcastToOthers(ws, {
                type: "player:leave",
                playerId,
            });
        }
        // Round 151 — cancel any pending respawn for this player
        if (respawnTimers.has(playerId)) {
            clearTimeout(respawnTimers.get(playerId));
            respawnTimers.delete(playerId);
        }
        // v735 — kill any running logcat stream owned by this WS so we
        // don't leak adb processes when clients reconnect/refresh.
        if (ws._logcatProc) {
            try { ws._logcatProc.kill(); } catch {}
            ws._logcatProc = null;
            console.log(`[logcat] WS ${ws._clientId} closed — killed orphan stream`);
        }
        // Cancel the OGRE if there are no players left, to avoid the
        // simulation running on an empty server burning CPU
        if (wss.clients.size === 0) {
            if (pendingNextWave) {
                clearTimeout(pendingNextWave);
                pendingNextWave = null;
            }
            sharedOgre.active = false;
            console.log("[relay] no players left — OGRE deactivated");
        }
    });
});

// Round 148 (multiplayer round 36) — server-side OGRE simulation tick.
// Runs at 20Hz. Picks the closest player as the target (or rotates
// every ~2.5s for variety), moves toward them, broadcasts position
// alongside HP in the existing ogre:state message. Damage to nearest
// player applied when within attack range. All clients see the same
// canonical position; the per-client local OGRE simulation is now
// disabled in multiplayer mode (see multiplayer/sharedOgreClient.js).
// Round 156 — pick a relocate spot for a stuck OGRE. Prefers a player
// start that's far from the current position so we don't immediately
// re-stick in the same impass. Falls back to level center if no
// player starts exist.
function pickOgreRelocateSpot() {
    const cx = sharedOgre.pos.x;
    const cz = sharedOgre.pos.z;
    if (levelPlayerStarts && levelPlayerStarts.length > 0) {
        let best = null, bestD = -Infinity;
        for (const s of levelPlayerStarts) {
            const d = Math.hypot((s.x ?? 0) - cx, (s.z ?? 0) - cz);
            if (d > bestD) { bestD = d; best = s; }
        }
        if (best) return { x: best.x, z: best.z };
    }
    if (levelGeometry?.bounds) {
        const b = levelGeometry.bounds;
        return { x: (b.minX + b.maxX) * 0.5, z: (b.minZ + b.maxZ) * 0.5 };
    }
    return { x: 25, z: 25 };
}

function tickOgreSimulation() {
    if (!sharedOgre.active) return;
    const now = Date.now();
    const dt = Math.max(0, Math.min(0.2, (now - sharedOgre.lastTick) / 1000));
    sharedOgre.lastTick = now;
    if (dt <= 0) return;

    // Retarget periodically
    if (now - lastOgreRetargetAt > OGRE_RETARGET_PERIOD * 1000 || sharedOgre.targetId == null) {
        lastOgreRetargetAt = now;
        // v1461 — Phase 2: if a recruited AI worker has a fresh decision for this
        // enemy, use it; otherwise the host computes locally (unchanged fallback).
        const _wi = mpAiBrain.intentFor("ogre0");
        if (_wi && _wi.targetId && players.has(_wi.targetId)) {
            sharedOgre.targetId = _wi.targetId;
        } else {
            let bestId = null, bestD = Infinity;
            for (const [pid, p] of players.entries()) {
                if (!p.pos) continue;
                if (p.observerOnly) continue;   // Excel observers aren't targets
                if (p.alive === false) continue; // dead players aren't either
                const dx = p.pos.x - sharedOgre.pos.x;
                const dz = p.pos.z - sharedOgre.pos.z;
                const d  = Math.hypot(dx, dz);
                if (d < bestD) { bestD = d; bestId = pid; }
            }
            sharedOgre.targetId = bestId;
        }
    }

    _squadDrift(dt);

    // Move toward target
    let tx = sharedOgre.pos.x, tz = sharedOgre.pos.z;
    if (sharedOgre.targetId && players.has(sharedOgre.targetId)) {
        const t = players.get(sharedOgre.targetId);
        if (t.pos) { tx = t.pos.x; tz = t.pos.z; }
    }
    const dx = tx - sharedOgre.pos.x;
    const dz = tz - sharedOgre.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.5) {
        // Smooth heading toward target
        const desiredYaw = Math.atan2(dx, dz);
        let dyaw = desiredYaw - sharedOgre.yaw;
        while (dyaw >  Math.PI) dyaw -= 2 * Math.PI;
        while (dyaw < -Math.PI) dyaw += 2 * Math.PI;
        const maxTurn = OGRE_TURN_RATE * dt;
        if (Math.abs(dyaw) > maxTurn) dyaw = Math.sign(dyaw) * maxTurn;
        sharedOgre.yaw += dyaw;

        // Move forward unless inside attack range
        if (dist > OGRE_ATTACK_RANGE) {
            sharedOgre.vel.x = Math.sin(sharedOgre.yaw) * OGRE_SPEED;
            sharedOgre.vel.z = Math.cos(sharedOgre.yaw) * OGRE_SPEED;
        } else {
            // Slow to a stop within attack range so it doesn't overrun
            sharedOgre.vel.x *= 0.7;
            sharedOgre.vel.z *= 0.7;
        }
    } else {
        sharedOgre.vel.x *= 0.7;
        sharedOgre.vel.z *= 0.7;
    }
    // Round 154 — clip move against WAD walls so the OGRE pursues
    // through corridors rather than walking through geometry. If
    // we hit a wall, also dampen velocity so we don't keep ramming
    // it on every frame.
    const targetX = sharedOgre.pos.x + sharedOgre.vel.x * dt;
    const targetZ = sharedOgre.pos.z + sharedOgre.vel.z * dt;
    if (levelWalls.length > 0) {
        const clipped = wadGeom.clipMovement(
            sharedOgre.pos.x, sharedOgre.pos.z,
            targetX, targetZ,
            levelWalls, 0.5
        );
        sharedOgre.pos.x = clipped.x;
        sharedOgre.pos.z = clipped.z;
        if (clipped.hitWall) {
            // Slide along the wall instead of stopping cold:
            // damp the velocity component toward the wall
            sharedOgre.vel.x *= 0.3;
            sharedOgre.vel.z *= 0.3;
        }
    } else {
        sharedOgre.pos.x = targetX;
        sharedOgre.pos.z = targetZ;
    }

    // Round 156 — stuck detection. If the OGRE has barely moved over
    // OGRE_STUCK_CHECK_MS but a target exists and we're outside
    // attack range, we're wedged in geometry. Teleport to a player
    // start (or the level center if no starts exist). This breaks
    // the "spawn → die at impass → respawn at same spot" loop.
    if (now - sharedOgre._stuckCheckAt > OGRE_STUCK_CHECK_MS) {
        const moved = Math.hypot(
            sharedOgre.pos.x - sharedOgre._stuckRefX,
            sharedOgre.pos.z - sharedOgre._stuckRefZ);
        const hasTarget = sharedOgre.targetId && players.has(sharedOgre.targetId);
        const targetFar = hasTarget && (() => {
            const t = players.get(sharedOgre.targetId);
            if (!t?.pos) return false;
            const td = Math.hypot(t.pos.x - sharedOgre.pos.x, t.pos.z - sharedOgre.pos.z);
            return td > OGRE_ATTACK_RANGE * 1.5;
        })();
        if (moved < OGRE_STUCK_MIN_MOVE && targetFar) {
            sharedOgre._stuckTeleports++;
            const spot = pickOgreRelocateSpot();
            console.log(`[OGRE] stuck at (${sharedOgre.pos.x.toFixed(1)}, ${sharedOgre.pos.z.toFixed(1)}) — relocating to (${spot.x.toFixed(1)}, ${spot.z.toFixed(1)}) [teleport #${sharedOgre._stuckTeleports}]`);
            sharedOgre.pos.x = spot.x;
            sharedOgre.pos.z = spot.z;
            sharedOgre.vel.x = 0;
            sharedOgre.vel.z = 0;
            // Force a retarget so we pick the new nearest player
            lastOgreRetargetAt = 0;
        }
        sharedOgre._stuckCheckAt = now;
        sharedOgre._stuckRefX = sharedOgre.pos.x;
        sharedOgre._stuckRefZ = sharedOgre.pos.z;
    }

    // Periodic attack — within range, the OGRE strikes the nearest
    // player. Round 151 — damage now actually reduces server-tracked
    // player HP; ogre:attack still broadcasts so clients see the
    // strike animation, plus player:hp broadcasts the new HP, and
    // player:died fires when a player drops to zero.
    if (dist <= OGRE_ATTACK_RANGE && now - lastOgreAttackAt > OGRE_ATTACK_PERIOD * 1000) {
        lastOgreAttackAt = now;
        const target = sharedOgre.targetId;
        const tgt = target ? players.get(target) : null;
        // Only attack alive players. If the current target is dead,
        // force a retarget on the next tick.
        if (target && tgt && tgt.alive !== false) {
            const attackPayload = JSON.stringify({
                type: "ogre:attack",
                targetPlayerId: target,
                damage: OGRE_ATTACK_DAMAGE,
                fromX: sharedOgre.pos.x,
                fromZ: sharedOgre.pos.z,
            });
            for (const client of wss.clients) {
                if (client.readyState === 1) client.send(attackPayload);
            }
            // Apply damage to the target
            const prevHp = tgt.hp;
            tgt.hp = Math.max(0, prevHp - OGRE_ATTACK_DAMAGE);
            broadcastPlayerHp(target, tgt.hp, tgt.maxHp);
            if (prevHp > 0 && tgt.hp <= 0) {
                tgt.alive = false;
                tgt.deaths = (tgt.deaths || 0) + 1;
                schedulePlayerRespawn(target);
                const deathPayload = JSON.stringify({
                    type: "player:died",
                    playerId: target,
                    deaths: tgt.deaths,
                    respawnInMs: PLAYER_RESPAWN_DELAY,
                });
                for (const client of wss.clients) {
                    if (client.readyState === 1) client.send(deathPayload);
                }
                console.log(`[relay] player ${target} died (deaths=${tgt.deaths})`);
                // Force retarget so the OGRE doesn't keep beating on a corpse
                sharedOgre.targetId = null;
            }
        } else if (target && tgt && tgt.alive === false) {
            // Current target is dead — clear it so the next tick picks
            // a fresh living player
            sharedOgre.targetId = null;
        }
    }
}

// Round 151 — broadcast a single player's HP change to all clients.
// Compact payload so it can fire often without dominating bandwidth.
function broadcastPlayerHp(pid, hp, maxHp) {
    const payload = JSON.stringify({
        type: "player:hp",
        playerId: pid,
        hp,
        maxHp,
    });
    for (const client of wss.clients) {
        if (client.readyState === 1) client.send(payload);
    }
}

// Round 151 — schedule a player respawn. Uses respawnTimers map so we
// can cancel on disconnect (avoid resurrecting a player who left).
function schedulePlayerRespawn(pid) {
    // Cancel any prior pending timer for the same player
    if (respawnTimers.has(pid)) {
        clearTimeout(respawnTimers.get(pid));
    }
    const timer = setTimeout(() => {
        respawnTimers.delete(pid);
        const p = players.get(pid);
        if (!p) return;   // player disconnected during respawn timer
        p.hp = p.maxHp;
        p.alive = true;
        const payload = JSON.stringify({
            type: "player:respawned",
            playerId: pid,
            hp: p.hp,
            maxHp: p.maxHp,
        });
        for (const client of wss.clients) {
            if (client.readyState === 1) client.send(payload);
        }
        console.log(`[relay] player ${pid} respawned`);
    }, PLAYER_RESPAWN_DELAY);
    respawnTimers.set(pid, timer);
}

// Round 151 — session leaderboard. Each kill folds the wave's
// contributors into the cumulative session totals; broadcast on
// ogre:killed so clients can render the running scoreboard.
function recordSessionDamage(contributors) {
    for (const c of contributors) {
        const p = players.get(c.playerId);
        const entry = sessionLeaderboard.get(c.playerId) || {
            name: p?.name || "anon",
            totalDamage: 0,
            kills: 0,
        };
        entry.totalDamage += c.damage;
        sessionLeaderboard.set(c.playerId, entry);
    }
    // Award the kill to the top contributor
    const top = [...contributors].sort((a, b) => b.damage - a.damage)[0];
    if (top) {
        const entry = sessionLeaderboard.get(top.playerId);
        if (entry) entry.kills += 1;
    }
}

function getSessionLeaderboardSnapshot() {
    return Array.from(sessionLeaderboard.entries())
        .map(([pid, e]) => ({
            playerId: pid,
            name: e.name,
            totalDamage: Math.round(e.totalDamage),
            kills: e.kills,
        }))
        .sort((a, b) => b.totalDamage - a.totalDamage)
        .slice(0, SESSION_LEADERBOARD_LIMIT);
}

// Round 151 — schedule the next wave after a kill. Server-driven, so
// every connected client sees the countdown synchronized.
function scheduleNextWave(prevWave, prevMaxHp) {
    if (pendingNextWave) {
        clearTimeout(pendingNextWave);
        pendingNextWave = null;
    }
    const nextWave  = prevWave + 1;
    const nextMaxHp = Math.round(prevMaxHp * WAVE_HP_GROWTH);
    // Broadcast a countdown so clients can show a banner
    const countdownPayload = JSON.stringify({
        type: "wave:countdown",
        nextWave,
        nextMaxHp,
        startsInMs: WAVE_COUNTDOWN_MS,
    });
    for (const client of wss.clients) {
        if (client.readyState === 1) client.send(countdownPayload);
    }
    pendingNextWave = setTimeout(() => {
        pendingNextWave = null;
        // Only spawn if there's still at least one connected player
        if (wss.clients.size === 0) return;
        sharedOgre.active    = true;
        sharedOgre.ogreMaxHp = nextMaxHp;
        sharedOgre.ogreHp    = nextMaxHp;
        sharedOgre.wave      = nextWave;
        sharedOgre.startedAt = Date.now();
        sharedOgre.contributors.clear();
        // Re-spawn at a fresh offset; rotate around to mix things up
        const angle = Math.random() * Math.PI * 2;
        sharedOgre.pos.x = Math.cos(angle) * 30 + 25;
        sharedOgre.pos.z = Math.sin(angle) * 30 + 25;
        sharedOgre.vel.x = 0; sharedOgre.vel.z = 0;
        sharedOgre.yaw = 0;
        sharedOgre.targetId = null;
        sharedOgre.spawnedAt = Date.now();
        sharedOgre.lastTick = Date.now();
        lastOgreAttackAt = 0;
        lastOgreRetargetAt = 0;
        console.log(`[relay] auto-wave ${nextWave}: ${nextMaxHp} HP at (${sharedOgre.pos.x.toFixed(1)}, ${sharedOgre.pos.z.toFixed(1)})`);
        broadcastSharedOgre();
    }, WAVE_COUNTDOWN_MS);
}

// Round 152 — apply a bomb's AoE damage to the OGRE. Damage scales
// linearly from full at the center to half at the edge of the radius.
// Source credit goes into the contributor map so leaderboard tracks
// the Excel commander alongside in-game players.
//
// Returns { ok, hpDealt?, ogreHp?, killed?, error?, retryAfterMs? }.
function applyBombDamage({ x, z, radius, damage, source }) {
    const now = Date.now();
    if (now - lastBombAt < BOMB_GLOBAL_COOLDOWN_MS) {
        return {
            ok: false,
            error: "cooldown",
            retryAfterMs: BOMB_GLOBAL_COOLDOWN_MS - (now - lastBombAt),
        };
    }
    if (!sharedOgre.active) {
        return { ok: false, error: "no_active_wave" };
    }
    // Clamp inputs to server-side caps
    const r   = Math.max(1,  Math.min(BOMB_MAX_RADIUS,  +radius || 8));
    const d0  = Math.max(1,  Math.min(BOMB_MAX_DAMAGE,  +damage || 40));
    const src = String(source || "anon_commander").slice(0, 32);

    lastBombAt = now;
    // Falloff: full damage if OGRE is at center, half if at radius edge
    const dx = sharedOgre.pos.x - x;
    const dz = sharedOgre.pos.z - z;
    const dist = Math.hypot(dx, dz);
    let dealt = 0;
    if (dist <= r) {
        const falloff = 1 - (dist / r) * 0.5;   // 1.0 at center, 0.5 at edge
        dealt = Math.round(d0 * falloff);
        const prev = sharedOgre.ogreHp;
        sharedOgre.ogreHp = Math.max(0, prev - dealt);
        const applied = prev - sharedOgre.ogreHp;
        sharedOgre.contributors.set(
            src,
            (sharedOgre.contributors.get(src) || 0) + applied
        );
    }

    // Record the bomb for visual fade across clients
    const bomb = { x, z, radius: r, damage: dealt, source: src, t: now };
    recentBombs.push(bomb);
    while (recentBombs.length > BOMB_HISTORY_SIZE) recentBombs.shift();

    // Broadcast to all WS clients for visual FX
    const broadcastPayload = JSON.stringify({
        type: "ogre:bombed",
        x, z, radius: r,
        damage: dealt,
        source: src,
        ogreHp:    sharedOgre.ogreHp,
        ogreMaxHp: sharedOgre.ogreMaxHp,
    });
    for (const client of wss.clients) {
        if (client.readyState === 1) client.send(broadcastPayload);
    }
    broadcastSharedOgre();

    // Handle kill — same path as ogre:damage when HP crosses 0
    let killed = false;
    if (sharedOgre.ogreHp <= 0 && dealt > 0) {
        killed = true;
        const breakdown = Array.from(sharedOgre.contributors.entries())
            .map(([id, dmg]) => ({ playerId: id, damage: dmg }))
            .sort((a, b) => b.damage - a.damage);
        recordSessionDamage(breakdown);
        const killPayload = JSON.stringify({
            type: "ogre:killed",
            wave: sharedOgre.wave,
            contributors: breakdown,
            leaderboard: getSessionLeaderboardSnapshot(),
        });
        for (const client of wss.clients) {
            if (client.readyState === 1) client.send(killPayload);
        }
        console.log(`[relay] OGRE killed by ${src}'s bomb at wave ${sharedOgre.wave}`);
        scheduleNextWave(sharedOgre.wave, sharedOgre.ogreMaxHp);
        sharedOgre.active = false;
    }

    return {
        ok: true,
        hpDealt:    dealt,
        ogreHp:     sharedOgre.ogreHp,
        ogreMaxHp:  sharedOgre.ogreMaxHp,
        wave:       sharedOgre.wave,
        killed,
        distFromCenter: +dist.toFixed(2),
    };
}

// Round 152 — JSON snapshot for HTTP polling. Read-only view of the
// current multiplayer state for non-WebSocket observers (Excel).
function getMultiplayerStateSnapshot() {
    const now = Date.now();
    return {
        ogre: sharedOgre.active ? {
            active: true,
            x: +sharedOgre.pos.x.toFixed(2),
            y: +sharedOgre.pos.y.toFixed(2),
            z: +sharedOgre.pos.z.toFixed(2),
            yaw: +sharedOgre.yaw.toFixed(3),
            hp: sharedOgre.ogreHp,
            maxHp: sharedOgre.ogreMaxHp,
            wave: sharedOgre.wave,
            targetId: sharedOgre.targetId,
        } : { active: false, wave: sharedOgre.wave },
        players: Array.from(players.entries()).map(([id, p]) => ({
            playerId: id,
            name: p.name,
            color: p.color,
            x: p.pos ? +p.pos.x.toFixed(2) : 0,
            y: p.pos ? +p.pos.y.toFixed(2) : 0,
            z: p.pos ? +p.pos.z.toFixed(2) : 0,
            hp: p.hp ?? 0,
            maxHp: p.maxHp ?? PLAYER_MAX_HP,
            alive: p.alive !== false,
        })),
        leaderboard: getSessionLeaderboardSnapshot(),
        bombs: recentBombs.map(b => ({
            x: b.x, z: b.z, radius: b.radius,
            damage: b.damage, source: b.source,
            ageMs: now - b.t,
        })),
        bombCooldownRemainingMs: Math.max(0, BOMB_GLOBAL_COOLDOWN_MS - (now - lastBombAt)),
        wave: {
            current: sharedOgre.wave,
            countdownMs: pendingNextWave
                ? Math.max(0, WAVE_COUNTDOWN_MS - (now - (sharedOgre.startedAt || now)))
                : null,
        },
    };
}

// Round 152 — line-oriented format for VBA. Way easier to parse with
// Split() than JSON. One record per line, space-separated key=value:
//   OGRE active=1 x=25.3 z=25.7 hp=156 maxHp=200 wave=2
//   PLAYER pid=p_abc x=12.0 z=18.0 hp=85 maxHp=100 alive=1 name=Player_42
//   BOMB x=20 z=24 radius=8 damage=30 ageMs=420 source=EXCEL
//   LB pid=p_abc dmg=156 kills=1 name=Player_42
//   COOLDOWN ms=1620
// Comment lines start with #. The whole response is text/plain.
function getMultiplayerStateLines() {
    const snap = getMultiplayerStateSnapshot();
    const lines = [];
    lines.push(`# multiplayer state · t=${Date.now()}`);
    if (snap.ogre.active) {
        lines.push(`OGRE active=1 x=${snap.ogre.x} z=${snap.ogre.z} hp=${snap.ogre.hp} maxHp=${snap.ogre.maxHp} wave=${snap.ogre.wave} yaw=${snap.ogre.yaw}`);
    } else {
        lines.push(`OGRE active=0 wave=${snap.ogre.wave}`);
    }
    for (const p of snap.players) {
        const nm = (p.name || "anon").replace(/\s+/g, "_");
        lines.push(`PLAYER pid=${p.playerId} x=${p.x} z=${p.z} hp=${p.hp} maxHp=${p.maxHp} alive=${p.alive ? 1 : 0} name=${nm}`);
    }
    for (const b of snap.bombs) {
        const sr = b.source.replace(/\s+/g, "_");
        lines.push(`BOMB x=${b.x} z=${b.z} radius=${b.radius} damage=${b.damage} ageMs=${b.ageMs} source=${sr}`);
    }
    for (const e of snap.leaderboard) {
        const nm = (e.name || "anon").replace(/\s+/g, "_");
        lines.push(`LB pid=${e.playerId} dmg=${e.totalDamage} kills=${e.kills} name=${nm}`);
    }
    lines.push(`COOLDOWN ms=${snap.bombCooldownRemainingMs}`);
    return lines.join("\n") + "\n";
}

// Round 153 — software-rendered perspective frame for the Excel
// frame view. Server does all the 3D math (look-at view + perspective
// project) and bakes a sky/ground gradient + entity sprites into a
// 50×35 RGB pixel grid. Returned as line-oriented hex so VBA can
// parse + paint cells without any image decoder.
//
// Camera orbits the OGRE slowly (or world center if no active wave),
// looking inward. Entities are projected, sorted back-to-front, and
// drawn as filled discs with HP bars overhead.

function _renderFrame(width, height) {
    const px = new Uint8Array(width * height * 3);
    const horizonRow = Math.floor(height * 0.42);

    // Sky + ground gradient (rows)
    for (let r = 0; r < height; r++) {
        let sr, sg, sb;
        if (r < horizonRow) {
            // Sky: deeper blue at top → pale at horizon
            const t = r / Math.max(1, horizonRow);
            sr = (60  + (200 - 60)  * t) | 0;
            sg = (100 + (200 - 100) * t) | 0;
            sb = (180 + (220 - 180) * t) | 0;
        } else {
            // Ground: pale brown at horizon → dark at foreground
            const t = (r - horizonRow) / Math.max(1, height - horizonRow);
            sr = (140 + (60 - 140) * t) | 0;
            sg = (120 + (50 - 120) * t) | 0;
            sb = (80  + (30 - 80)  * t) | 0;
        }
        for (let c = 0; c < width; c++) {
            const i = (r * width + c) * 3;
            px[i] = sr; px[i + 1] = sg; px[i + 2] = sb;
        }
    }

    // Camera: slow orbit around the target
    const target = sharedOgre.active
        ? { x: sharedOgre.pos.x, y: 0, z: sharedOgre.pos.z }
        : { x: 25, y: 0, z: 25 };
    const angle = (Date.now() / 8000) % (Math.PI * 2);
    const camRadius = 28, camY = 14;
    const cam = {
        x: target.x + Math.cos(angle) * camRadius,
        y: camY,
        z: target.z + Math.sin(angle) * camRadius,
    };

    // Look-at basis
    let fx = target.x - cam.x;
    let fy = (target.y + 1) - cam.y;   // slight tilt down toward target
    let fz = target.z - cam.z;
    const fLen = Math.hypot(fx, fy, fz) || 1;
    fx /= fLen; fy /= fLen; fz /= fLen;
    // right = fwd × worldUp
    let rx = fy * 0 - fz * 1;
    let ry = fz * 0 - fx * 0;
    let rz = fx * 1 - fy * 0;
    const rLen = Math.hypot(rx, ry, rz) || 1;
    rx /= rLen; ry /= rLen; rz /= rLen;
    // up = right × fwd
    const ux = ry * fz - rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy - ry * fx;

    const fov = Math.PI / 3;
    const f = 1 / Math.tan(fov / 2);
    const aspect = width / height;

    function project(p) {
        const vx = p.x - cam.x;
        const vy = (p.y || 0) - cam.y;
        const vz = p.z - cam.z;
        const camR = vx * rx + vy * ry + vz * rz;
        const camU = vx * ux + vy * uy + vz * uz;
        const camF = vx * fx + vy * fy + vz * fz;
        if (camF <= 0.5) return null;        // behind / too close
        const ndcX = (camR / camF) * f / aspect;
        const ndcY = (camU / camF) * f;
        const sx = (ndcX + 1) * 0.5 * width;
        const sy = (1 - (ndcY + 1) * 0.5) * height;
        // Sprite scale shrinks with distance; clamp to keep things visible
        const scale = Math.max(1.2, 14 / Math.max(1, camF * 0.4));
        return { sx, sy, depth: camF, scale };
    }

    function paintBlob(sx, sy, radius, cr, cg, cb) {
        const cx = sx | 0, cy = sy | 0;
        const r2 = radius * radius;
        const rCeil = Math.ceil(radius);
        for (let dy = -rCeil; dy <= rCeil; dy++) {
            const py = cy + dy;
            if (py < 0 || py >= height) continue;
            for (let dx = -rCeil; dx <= rCeil; dx++) {
                if (dx * dx + dy * dy > r2) continue;
                const pxc = cx + dx;
                if (pxc < 0 || pxc >= width) continue;
                const i = (py * width + pxc) * 3;
                // Edge softens to background slightly for visual smoothing
                const d = Math.sqrt(dx * dx + dy * dy) / Math.max(1, radius);
                const k = d < 0.7 ? 1 : 1 - (d - 0.7) / 0.3;
                px[i]     = (px[i]     * (1 - k) + cr * k) | 0;
                px[i + 1] = (px[i + 1] * (1 - k) + cg * k) | 0;
                px[i + 2] = (px[i + 2] * (1 - k) + cb * k) | 0;
            }
        }
    }

    function paintHPBar(sx, sy, radius, frac) {
        const barY = (sy | 0) - Math.ceil(radius) - 2;
        if (barY < 0 || barY >= height) return;
        const barW = Math.max(5, Math.ceil(radius * 2.2));
        const barX = (sx | 0) - (barW >> 1);
        for (let i = 0; i < barW; i++) {
            const pxc = barX + i;
            if (pxc < 0 || pxc >= width) continue;
            const idx = (barY * width + pxc) * 3;
            const filled = (i / barW) <= frac;
            if (filled) {
                px[idx]     = frac > 0.5 ? 60  : 240;
                px[idx + 1] = frac > 0.5 ? 220 : 100;
                px[idx + 2] = 50;
            } else {
                px[idx] = 30; px[idx + 1] = 30; px[idx + 2] = 30;
            }
        }
    }

    // Collect + project entities
    const items = [];
    if (sharedOgre.active) {
        const hpFrac = sharedOgre.ogreMaxHp > 0
            ? sharedOgre.ogreHp / sharedOgre.ogreMaxHp : 1;
        items.push({
            pos: { x: sharedOgre.pos.x, y: 1.5, z: sharedOgre.pos.z },
            cr: 200 + ((55 * hpFrac) | 0),
            cg: 40,
            cb: 30,
            sizeMult: 2.2,
            hp: sharedOgre.ogreHp,
            maxHp: sharedOgre.ogreMaxHp,
        });
    }
    for (const [pid, p] of players.entries()) {
        if (!p.pos) continue;
        const alive = p.alive !== false;
        items.push({
            pos: { x: p.pos.x, y: 1.0, z: p.pos.z },
            cr: alive ? 120 : 80,
            cg: alive ? 220 : 80,
            cb: alive ? 230 : 90,
            sizeMult: alive ? 1.0 : 0.5,
            hp: p.hp ?? 0,
            maxHp: p.maxHp ?? PLAYER_MAX_HP,
        });
    }

    const projected = items
        .map(it => ({ ...it, proj: project(it.pos) }))
        .filter(it => it.proj)
        .sort((a, b) => b.proj.depth - a.proj.depth);

    for (const it of projected) {
        const radius = Math.max(1, it.proj.scale * it.sizeMult);
        paintBlob(it.proj.sx, it.proj.sy, radius, it.cr, it.cg, it.cb);
        if (it.maxHp > 0) {
            paintHPBar(it.proj.sx, it.proj.sy, radius, it.hp / it.maxHp);
        }
    }

    // Recent bombs as orange flashes on the ground, fading by age
    const now = Date.now();
    for (const b of recentBombs) {
        const ageMs = now - b.t;
        if (ageMs > 4000) continue;
        const proj = project({ x: b.x, y: 0, z: b.z });
        if (!proj) continue;
        const alpha = 1 - ageMs / 4000;
        const radius = Math.max(2, proj.scale * 1.3 * alpha);
        const cr = (255 * alpha + 80 * (1 - alpha)) | 0;
        const cg = (160 * alpha + 60 * (1 - alpha)) | 0;
        const cb = (30  * alpha + 40 * (1 - alpha)) | 0;
        paintBlob(proj.sx, proj.sy, radius, cr, cg, cb);
    }

    return px;
}

// Line-format encoder for frame data. Returns a text/plain payload:
//   FRAME w=50 h=35 t=1234567890 wave=2 ogreHp=156 ogreMaxHp=200
//   ROW r=0 px=4080d04080d0...      (6-char hex per pixel × W pixels)
//   ROW r=1 px=...
//   ...
function getFrameLines(width, height) {
    const px = _renderFrame(width, height);
    const lines = [];
    const ogreLine = sharedOgre.active
        ? ` wave=${sharedOgre.wave} ogreHp=${sharedOgre.ogreHp} ogreMaxHp=${sharedOgre.ogreMaxHp} ogreActive=1`
        : ` ogreActive=0`;
    lines.push(`FRAME w=${width} h=${height} t=${Date.now()}${ogreLine} players=${players.size}`);
    const hexChars = "0123456789abcdef";
    for (let r = 0; r < height; r++) {
        let buf = `ROW r=${r} px=`;
        for (let c = 0; c < width; c++) {
            const i = (r * width + c) * 3;
            const R = px[i], G = px[i + 1], B = px[i + 2];
            buf += hexChars[R >> 4] + hexChars[R & 15];
            buf += hexChars[G >> 4] + hexChars[G & 15];
            buf += hexChars[B >> 4] + hexChars[B & 15];
        }
        lines.push(buf);
    }
    return lines.join("\n") + "\n";
}

// Round 148 — 20Hz OGRE position broadcast (state + position fan-out).
// Faster than the 10Hz player snapshot because the OGRE moves and the
// extra frequency makes client-side interpolation noticeably smoother
// without much bandwidth cost (one entity broadcast vs N players).
setInterval(() => {
    tickOgreSimulation();
    if (sharedOgre.active && wss.clients.size > 0) {
        broadcastSharedOgre();
    }
}, 50);


// Round 129 — 10Hz multiplayer broadcast. Sends each client the full
// player state snapshot (name + position + driven kaiju info for
// every connected player including themselves; clients filter their
// own id out client-side). 10Hz balances bandwidth (~100 bytes/player
// × N players × 10 Hz) against perceived responsiveness — typical
// netcode runs anywhere from 10 to 60 Hz; 10 is conservative and
// covers small group play (~5–10 players) without flooding.
setInterval(() => {
    if (wss.clients.size === 0) return;
    const snapshot = {
        type: "players:state",
        players: Array.from(players.entries()).map(([id, p]) => ({
            playerId: id,
            pos: p.pos,
            yaw: p.yaw,
            drivingKaiju: p.drivingKaiju,
        })),
    };
    const payload = JSON.stringify(snapshot);
    for (const client of wss.clients) {
        if (client.readyState === 1) client.send(payload);
    }
}, 100);

function broadcast(msg) {
    const payload = JSON.stringify(msg);
    let delivered = 0;
    for (const client of wss.clients) {
        if (client.readyState === 1 /* OPEN */) {
            client.send(payload);
            delivered++;
        }
    }
    eventsRelayed++;
    mqttMirror(msg);
    console.log(`[relay] -> ${delivered} client(s):`, msg.type, msg.x, msg.y, msg.z);
}

// v1234 — connection robustness. A client dropping off the network mid-response
// (phone leaving wifi, tab closed, Shield sleeping) raises ECONNRESET / EPIPE on
// that socket. With no per-socket 'error' listener it bubbles to uncaughtException
// ("[bridge] uncaughtException (continuing): Error" under Bun, stack "at serve").
// These guards swallow transient per-connection errors so they never reach the
// global handler — they do NOT affect real server/listen errors below.
// v1541 — per-link transmit meter. Samples each accepted TCP socket's bytesRead/bytesWritten
// (this node's view: read = inbound FROM the remote, written = outbound TO the remote), attributes
// the delta to the remote IP, and keeps a smoothed bytes/sec rate. Captures every link where
// someone connects TO this bridge (a peer pulling assets, a phone casting, a browser). Exposed at
// GET /net/stats. The reverse direction (this node pulling FROM a peer) shows on THAT peer's meter.
const netMeter = (() => {
    const live = new Set();
    const byIp = new Map();   // ip -> { inBps, outBps, totalIn, totalOut }
    const pend = new Map();   // ip -> { r, w } noted (fetch) bytes awaiting the next 1s tick
    let gInBps = 0, gOutBps = 0, gIn = 0, gOut = 0;
    function rec(ip) { let r = byIp.get(ip); if (!r) { r = { inBps: 0, outBps: 0, totalIn: 0, totalOut: 0 }; byIp.set(ip, r); } return r; }
    function track(socket) {
        if (!socket || socket._mTracked) return; socket._mTracked = true;   // idempotent (keep-alive / outbound reuse)
        const ip = String(socket.remoteAddress || "?").replace(/^::ffff:/, "");
        socket._mIp = ip; socket._mR = socket.bytesRead || 0; socket._mW = socket.bytesWritten || 0; live.add(socket);
        rec(ip);
        socket.on("close", () => { drain(socket); live.delete(socket); });
    }
    function drain(s) {
        const r = Math.max(0, (s.bytesRead || 0) - (s._mR || 0)), w = Math.max(0, (s.bytesWritten || 0) - (s._mW || 0));
        s._mR = s.bytesRead || 0; s._mW = s.bytesWritten || 0;
        if (r || w) { const rr = rec(s._mIp); rr.totalIn += r; rr.totalOut += w; gIn += r; gOut += w; }
        return { ip: s._mIp, r, w };
    }
    // v1542 — note OUTBOUND fetch() bytes (undici bypasses http.request sockets). in = received
    // from the host, out = sent to it. Best-effort (Content-Length); socket links stay exact.
    function note(ip, inB, outB) {
        ip = String(ip || "?").replace(/^::ffff:/, ""); inB = inB || 0; outB = outB || 0;
        if (!inB && !outB) return;
        const rr = rec(ip); rr.totalIn += inB; rr.totalOut += outB; gIn += inB; gOut += outB;
        const p = pend.get(ip) || { r: 0, w: 0 }; p.r += inB; p.w += outB; pend.set(ip, p);
    }
    const _t = setInterval(() => {
        const tick = new Map();
        for (const s of live) { const d = drain(s); const p = tick.get(d.ip) || { r: 0, w: 0 }; p.r += d.r; p.w += d.w; tick.set(d.ip, p); }
        for (const [ip, p] of pend) { const t = tick.get(ip) || { r: 0, w: 0 }; t.r += p.r; t.w += p.w; tick.set(ip, t); }
        pend.clear();
        let gi = 0, go = 0;
        for (const [ip, rr] of byIp) { const d = tick.get(ip) || { r: 0, w: 0 }; rr.inBps = rr.inBps * 0.5 + d.r * 0.5; rr.outBps = rr.outBps * 0.5 + d.w * 0.5; gi += d.r; go += d.w; }
        gInBps = gInBps * 0.5 + gi * 0.5; gOutBps = gOutBps * 0.5 + go * 0.5;
    }, 1000);
    if (_t.unref) _t.unref();
    function _isLanIp(ip) {
        // v1853 — a "peer link" is a LAN box, not a public host. The fetch() metering records the
        // URL HOSTNAME as the ip (so outbound to api.github.com lands here once a GitHub token is set),
        // which then leaked into the peer list as "api.github.com:8787 · linked". Global in/out totals
        // still count everything; only the per-peer list is restricted to real LAN addresses + loopback.
        const s = String(ip || "");
        if (s === "127.0.0.1" || s === "::1" || s === "localhost") return true;
        const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
        if (!m) return false;                          // any hostname (api.github.com, etc.) is NOT a peer
        const a = +m[1], b = +m[2];
        if (a === 192 && b === 168) return true;
        if (a === 10) return true;
        if (a === 172 && b === 16) return true;        // real 172.16/16 slice; 17-31 are docker/wsl
        if (a === 127) return true;
        return false;                                  // public IPs / 172.17-31 / 169.254 excluded from peers
    }
    function stats() {
        const peers = [];
        for (const [ip, r] of byIp) { if (!_isLanIp(ip)) continue; if (r.totalIn || r.totalOut || r.inBps > 1 || r.outBps > 1) peers.push({ ip, inBps: Math.round(r.inBps), outBps: Math.round(r.outBps), totalIn: r.totalIn, totalOut: r.totalOut }); }
        peers.sort((a, b) => (b.inBps + b.outBps) - (a.inBps + a.outBps));
        return { ok: true, inBps: Math.round(gInBps), outBps: Math.round(gOutBps), totalIn: gIn, totalOut: gOut, sockets: live.size, peers };
    }
    return { track, note, stats };
})();
// v1542 — OUTBOUND metering. (a) http(s).request client sockets -> exact bytes via netMeter.track
// (the socket's remoteAddress is the peer). (b) global fetch (undici) bypasses those sockets, so
// wrap it to add a Content-Length byte estimate. Loopback (ollama/comfyui) is skipped to keep the
// meter peer-focused. Wrapping never touches the response body, so consumers are unaffected.
function _ipOnlyHost(u) { try { return new URL(u).hostname; } catch { return String(u || "").replace(/^https?:\/\//, "").replace(/[:\/].*/, ""); } }
(function patchOutbound() {
    try {
        for (const mod of [http, https]) {
            const orig = mod.request;
            mod.request = function (...args) { const req = orig.apply(this, args); try { req.on("socket", (s) => { const reg = () => { try { netMeter.track(s); } catch {} }; if (s.connecting) s.once("connect", reg); else reg(); }); } catch {} return req; };
        }
    } catch (e) { console.warn("[netMeter] http patch skipped:", e && e.message); }
    try {
        const _origFetch = globalThis.fetch;
        if (typeof _origFetch === "function") {
            globalThis.fetch = async function (input, init) {
                const res = await _origFetch(input, init);
                try {
                    const url = typeof input === "string" ? input : (input && input.url) || "";
                    const ip = _ipOnlyHost(url);
                    if (ip && ip !== "127.0.0.1" && ip !== "::1" && ip !== "localhost") {
                        let outB = 0; const b = init && init.body; if (typeof b === "string") outB = Buffer.byteLength(b); else if (b && b.byteLength != null) outB = b.byteLength;
                        let inB = 0; try { const cl = res.headers && res.headers.get && res.headers.get("content-length"); if (cl) inB = parseInt(cl, 10) || 0; } catch {}
                        netMeter.note(ip, inB, outB);
                    }
                } catch {}
                return res;
            };
        }
    } catch (e) { console.warn("[netMeter] fetch wrap skipped:", e && e.message); }
})();
appServer.on("connection", (socket) => {
    try { netMeter.track(socket); } catch {}
    socket.on("error", (err) => {
        const code = err && err.code;
        if (code !== "ECONNRESET" && code !== "EPIPE" && code !== "ETIMEDOUT" && code !== "ECONNABORTED") {
            console.warn("[bridge] socket error (ignored):", code || (err && err.message) || err);
        }
        // else: silent — a client simply went away
    });
});
appServer.on("clientError", (err, socket) => {
    // Malformed request line / headers, or a socket that errored before the
    // request completed. Best-effort 400 then close; never throw.
    try { if (socket && socket.writable) socket.end("HTTP/1.1 400 Bad Request\r\n\r\n"); else if (socket) socket.destroy(); } catch {}
});

appServer.on("error", (e) => {
    if (e && e.code === "EADDRINUSE") {
        console.error("");
        console.error("==================================================================");
        console.error(`[bridge] PORT ${PORT} is ALREADY IN USE.`);
        console.error("[bridge] Another engine / ai-bridge (or KPopListener) instance is");
        console.error("[bridge] still running and holding the port. This new launch can't");
        console.error("[bridge] bind, so it is exiting (the OLD instance is still serving).");
        console.error("[bridge]");
        console.error("[bridge] To run THIS build, free the port first (Windows):");
        console.error(`[bridge]     netstat -ano | findstr :${PORT}`);
        console.error("[bridge]     (note the PID in the last column, then)");
        console.error("[bridge]     taskkill /PID <pid> /F");
        console.error("[bridge] ...or just close the other engine/console window. Then relaunch.");
        console.error("==================================================================");
        console.error("");
        process.exit(1);
    }
    console.error("[bridge] server error:", (e && e.stack) || e);
    process.exit(1);
});
// v1240 — reap idle HTTP connections so they can't pile up in CLOSE_WAIT and
// eventually wedge the bridge into an unkillable LISTENING zombie (the "PID stuck
// on 8787 with dozens of CLOSE_WAIT" case Geek hit). The frequent pollers (policy
// every 3s, mood, status) + phone open many short connections; without a keep-alive
// timeout the server holds each socket open after the client FINs -> CLOSE_WAIT
// accumulates until handle exhaustion. These are HTTP-level only; WebSocket sockets
// are detached after upgrade and are NOT subject to keepAliveTimeout, so the engine/
// debug/terminal live sockets are unaffected.
try { appServer.keepAliveTimeout = 8000; } catch {}    // drop idle keep-alive HTTP conns after 8s
try { appServer.headersTimeout   = 12000; } catch {}   // must exceed keepAliveTimeout
try { appServer.requestTimeout   = 0; } catch {}       // never kill a legitimately long request (uploads/streams)

// v2224 — make auto-updates LAND. On EADDRINUSE (the old server still holds :8787 during a
// version handoff) this no longer exits 1; it waits for the old one to release the port, and if
// it hasn't after a grace period, frees the port itself. The listen(PORT, cb) success callback
// below stays registered and fires once the bind finally succeeds.
try { require("./portHandoff.js").installHandoff(appServer, PORT, { log: console.log }); } catch (e) { console.warn("[bridge] port handoff not installed:", e && e.message); }

appServer.listen(PORT, () => {
    // The Brain Job Repo Report Runner starts ONLY when its saved config says enabled (the default is off: no process, no network). A few seconds after the bind so boot is not slowed.
    try { setTimeout(() => { try { peerJobsBridge.startIfEnabled(); } catch {} }, 8000).unref(); process.on("exit", () => { try { peerJobsBridge.stop(); } catch {} }); } catch {}
    // v3522 -- the bind SUCCEEDED, which is the one outcome the old server cannot infer from anywhere else.
    try { require("./bootTrace.js").record("bind-ok", { root: require("path").join(__dirname, ".."), port: PORT }); } catch {}
    // *** v4028 -- THE PORT BEACON, AND IT EXISTS BECAUSE v4014 BROKE THE BRAIN WITHOUT NOTICING. ***
    // Keith's rig: the GPU Brain sat at "errors=168 and climbing", every request refused, while the engine was
    // healthy -- because he had launched a CLONE and v4014's launch() deliberately starts it on a FRESH FREE
    // PORT ("side by side, never over the top"). The engine came up on 54026; brain.js defaults to 8787 and
    // nothing had ever needed to tell it otherwise. THE FEATURE THAT AVOIDS A PORT COLLISION CREATED A
    // DISCOVERY PROBLEM AND SHIPPED WITHOUT THE OTHER HALF.
    //
    // /net/info already serves the port and is useless here: reaching it means already knowing the port. So the
    // bridge writes where it is, at the one moment it is certain -- the bind callback, after success.
    //
    // ONE FILE, LAST WRITER WINS, AND THAT LIMIT IS THE REASON BRAIN_BRIDGE STILL EXISTS. Two engines side by
    // side (exactly what v4014 makes easy) leave the newer one named here. That is the honest answer for a
    // process with no other information, and it is NOT a guess dressed as a fact: the record carries the pid
    // and root that wrote it, so a reader can tell WHICH engine it found, and an explicit BRAIN_BRIDGE always
    // wins over it.
    try {
        const os = require("os"), fs2 = require("fs"), p2 = require("path");
        fs2.writeFileSync(p2.join(os.tmpdir(), "swek_bridge_port.json"), JSON.stringify({
            port: PORT, pid: process.pid, root: p2.resolve(__dirname, ".."), at: Date.now(),
            note: "written by the bridge on a SUCCESSFUL bind. Last writer wins; set BRAIN_BRIDGE to override.",
        }));
    } catch {}
    // v3527 -- RESTORE THE KPOP LISTENER, BUT ONLY IF THIS MACHINE ALREADY HAD IT.
    // An auto-update starts THE ENGINE ONLY (launcherName), so the listener has never come back on its own;
    // the two things that start it are a double-click and a button. The old server recorded whether it was
    // alive just before stepping aside, and kpopHandoff decides -- was running, is not now, handoff was
    // recent. THE RECORD IS CONSUMED either way, so a second boot cannot act on it again.
    //
    // IT GOES THROUGH /kpop/launch RATHER THAN SPAWNING DIRECTLY: that route already owns single-instance
    // handling, the engine select and the not-found refusal, and a second spawn here would be a SECOND
    // DECLARATION OF HOW TO START THE LISTENER -- the shape this tree names more than any other. The
    // successor asks its own server through the same door a person's button uses.
    setTimeout(() => {
        try {
            const KH = require("./kpopHandoff.js");
            const rec = KH.readHandoffRecord();
            const d = KH.shouldRestart({ wasAlive: rec.wasAlive, isAliveNow: _kpopAlive(), flagAgeMs: rec.flagAgeMs });
            if (rec.wasAlive !== null) KH.clearHandoffRecord();
            if (!d.restart) { if (rec.wasAlive !== null) console.log("[kpop] not restarting - " + d.reason); return; }
            console.log("[kpop] restarting after update - " + d.reason);
            const req2 = require("http").request(
                { host: "127.0.0.1", port: PORT, path: "/kpop/launch", method: "POST" },
                (r) => { let b = ""; r.on("data", (c) => b += c); r.on("end", () => console.log("[kpop] " + b.slice(0, 160))); });
            req2.on("error", (e) => console.log("[kpop] restart failed: " + (e && e.message)));
            req2.end();
        } catch (e) { console.log("[kpop] restart check failed: " + (e && e.message)); }
    }, 4000);
    // v1768 - if we just auto-updated, announce "updated to vNNNN" to peers once we are back up, then clear the marker.
    setTimeout(() => { try { const _fs = require("fs"); const mp = _updateMarkerPath(); if (mp && _fs.existsSync(mp)) { let m = {}; try { m = JSON.parse(_fs.readFileSync(mp, "utf8")); } catch {} const ver = (m && m.toVersion) || _currentVersion(); _announceUpdateStatus("updated", ver); try { _fs.unlinkSync(mp); } catch {} } } catch (e) {} }, 6000);
    // v1569 — tab-aware relaunch. The launcher skips opening a tab after a restart/auto-update on the
    // ASSUMPTION that an existing page reconnects onto the new build. But on an auto-update from a
    // download there may be no live tab, so nothing appeared. A few seconds after boot, if NO browser
    // is connected — neither the engine (WebSocket: index.html/phone.html) nor the server console
    // (SSE on /sys/logs/stream: server.html) — open server.html ourselves. If one reconnected, leave it
    // (no duplicate tab). This is the real "is a tab open?" check the blunt flag never did.
    // v1599 — ALWAYS run this check-and-open (was gated on _WAS_RELAUNCH). The wsN+sseN===0 test below is
    // the real "is a server.html tab already open?" check (server.html holds an SSE on /sys/logs/stream;
    // index/control hold a WebSocket), so running it every boot can't create a duplicate tab — it only
    // opens server.html when NOTHING is connected. Fixes the case where a peer-pulled auto-update relaunched
    // with no live tab, or a launcher's own open didn't fire, and no console appeared.
    {
        // v2330 -- POLL instead of a single 10s shot, and treat a recent /server.html fetch as "a tab is here"
        // even before its SSE connects. On a slow Mac paint the old check fired before the tab reconnected and
        // opened a SECOND window; worse, it opened 127.0.0.1 while the launcher/user tab is localhost (a
        // DIFFERENT browser origin), so it always looked like a brand-new tab. Now: open only if, after up to
        // ~40s of polling, NOTHING is connected AND nobody fetched server.html recently -- and open localhost
        // to match the origin every other opener uses, so we never split localhost vs 127.0.0.1.
        const _tabPresent = () => {
            const wsN = (typeof wss !== "undefined" && wss && wss.clients) ? wss.clients.size : 0;
            const sseN = (typeof sysLogClients !== "undefined" && sysLogClients) ? sysLogClients.size : 0;
            const recentHit = (Date.now() - _lastConsoleHit) < 20000;   // a tab loaded server.html in the last 20s
            return (wsN + sseN) > 0 || recentHit;
        };
        let _openTries = 0;
        const _openTick = () => {
            _openTries++;
            if (_tabPresent()) { console.log("[open] a console tab is present (connected or loading) \u2014 not opening a new one"); return; }
            if (_openTries < 4) { setTimeout(_openTick, 10000); return; }   // 10/20/30/40s grace before giving up
            if (_WAS_RELAUNCH && process.env.SWEK_OPEN_ON_UPDATE !== "1") {
                    // v2551 -- A MACHINE ASKED FOR THIS BOOT, NOT A PERSON. See the note above: this deliberately
                    // reverses v1599, which opened whenever nothing was connected. "Nothing connected" does not
                    // mean "the tab died" -- it also means NOBODY IS HERE, and that is the common case on a box
                    // that runs for weeks in someone else's house. SWEK_OPEN_ON_UPDATE=1 restores v1599.
                    console.log("[open] no browser tab after ~40s (update/restart) \u2014 NOT opening one. " +
                                "A machine asked for this boot, not a person. Set SWEK_OPEN_ON_UPDATE=1 to open anyway.");
                    return;
                }
                console.log("[open] no browser tab after ~40s " + (_WAS_RELAUNCH ? "(update/restart)" : "(boot)") + " \u2014 opening server.html");
            const url = "http://localhost:" + PORT + "/server.html";   // match the launcher/user origin -- never 127.0.0.1
            const cp = require("child_process");
            try {
                if (process.platform === "win32") cp.spawn("cmd", ["/c", "start", "", url], { detached: true, windowsHide: true, stdio: "ignore" }).unref();
                else if (process.platform === "darwin") cp.spawn("open", [url], { detached: true, stdio: "ignore" }).unref();
                else cp.spawn("xdg-open", [url], { detached: true, stdio: "ignore" }).unref();
            } catch (e) { console.warn("[open] spawn:", e && e.message); }
        };
        setTimeout(_openTick, 10000);
    }
    // v1590 — Geek's real boot handshake. Arm the periodic asset/image sync only once BOTH (a) the peer
    // version check has run AND (b) the engine PAGE reported it booted (blank sandbox engaged) via
    // POST /boot/ready. A 90s fallback still arms it for headless / no-engine-tab setups.
    let _autoSyncArmed = false, _versionChecked = false, _engineBooted = false;
    const _armAutoSync = (why) => { if (_autoSyncArmed) return; _autoSyncArmed = true; try { const started = assetSync.startAutoSync(syncRoot, PORT, () => assetDiscovery.discovered().map(d => d.url)); if (started) console.log("[assetSync] periodic auto-sync ARMED every", assetSync.getSettings().autoSyncMin, "min (" + (why || "boot grace") + ")"); } catch (e) { console.warn("[assetSync] autosync init:", e && e.message); }
        // v3280 — warm the (now persisted) hash cache in the background so the FIRST auto-sync tick
        // doesn't pay the whole library's read+hash on the event loop. Delayed + async: never blocks boot.
        try { setTimeout(() => { assetSync.warmHashCache(syncRoot()).then(r => { if (r && r.ok && !r.already) console.log("[assetSync] hash cache warmed:", r.cached, "files"); }).catch(() => {}); }, 15000); } catch {} };
    const _maybeArmSync = () => { if (_versionChecked && _engineBooted) _armAutoSync("version checked + engine booted"); };
    _markEngineBooted = () => { if (_engineBooted) return; _engineBooted = true; console.log("[boot] engine reported ready (blank sandbox engaged) - sync may arm now"); _maybeArmSync(); };
    try { applyDiscovery(); if (assetDiscovery.isOn()) console.log("[assetDiscovery] LAN beacon ON (UDP " + assetDiscovery.DISC_PORT + ")"); } catch (e) { console.warn("[assetDiscovery] init:", e && e.message); }
    // v1532 — auto-pull the engine from the NEWEST newer peer on the LAN. Runs only
    // when discovery is on AND this machine opted into auto-pull (update.enabled &&
    // update.autoPullPeers). pullNewestPeer lands the zip in Downloads; the existing
    // apply flow installs it on the next poll/restart, so the whole fleet rolls
    // forward on its own. v1589 — this is the FIRST network action and gates the image sync:
    // discovery needs ~20-30s to find peers, so the first check runs at 30s, and the periodic
    // asset/image sync is armed only once this returns (or a 60s fallback below).
    const _peerPullTick = (gate) => {
        const done = () => { if (gate) { _versionChecked = true; _maybeArmSync(); } };
        // v2288 -- box3d rides the SAME peer cadence: on startup (30s), every 5 min, and on every peer-discovery
        // (check-on-connect). No-op when box3d is already built here, so this only reaches out when it's missing
        // -- e.g. Galaxina (no WSL) auto-pulls the WASM the moment the Mac (which built it) shows up on the LAN.
        try { _box3dAutoHeal("peer tick"); } catch (e) {}
        try {
            if (!sysadminBridge.autoPullPeersOn || !sysadminBridge.autoPullPeersOn()) { done(); return; }
            // v1962 — merge LIVE discovery with the SAVED roster + probe each peer's live version, mirroring
            // the /update/pull-peers fix (v1909). The old code used ONLY assetDiscovery.discovered() (the UDP
            // beacon list), which is reliably EMPTY on wireless boxes that don't receive the broadcast — so
            // a wireless peer like PurtyGF would auto-pull-check against an empty list forever and never roll
            // forward, even while it was a perfectly reachable saved peer. Now the scheduled pull sees the
            // same peers the manual check does.
            (async () => {
                try {
                    const merged = new Map();
                    try { for (const d of (assetDiscovery.discovered() || [])) { if (d && d.url) { const u = String(d.url).replace(/\/+$/, ""); merged.set(u, { url: u, caps: d.caps || {} }); } } } catch {}
                    try { for (const u of (assetSync.loadPeers() || [])) { const full = /^https?:/.test(u) ? String(u).replace(/\/+$/, "") : ("http://" + String(u).replace(/^https?:\/\//, "").replace(/\/+$/, "")); if (!merged.has(full)) merged.set(full, { url: full, caps: {} }); } } catch {}
                    try { for (const u of (tunnelRegistry.aliveUrls() || [])) { const full = String(u).replace(/\/+$/, ""); if (!merged.has(full)) merged.set(full, { url: full, caps: {} }); } } catch {}   // v2194 — external (tunnel) peers join the version check, so cross-internet boxes roll forward too
                    const peers = Array.from(merged.values());
                    if (!peers.length) { done(); return; }
                    await Promise.all(peers.map(async (p) => {
                        try { const r = await fetch(p.url + "/package/info", { signal: AbortSignal.timeout(4000) }); if (r.ok) { const j = await r.json(); if (j && j.version) { p.caps = p.caps || {}; p.caps.version = (String(j.version).match(/(\d+)/) || [])[1] | 0; } if (j && j.id) { p.caps = p.caps || {}; p.caps.id = j.id; } } } catch {}
                    }));
                    // v2068 -- peer dedup BY IDENTITY: one physical box answers on
                    // its LAN IP, its tunnel URL, and each VM/Hyper-V adapter, and
                    // the URL-keyed merge above counted each as a separate peer (the
                    // "8 peers" when there are 1-2 boxes). Collapse by the stable
                    // sha256-derived id from /package/info; peers too old to report
                    // one keep their URL as key, so nothing is dropped.
                    const _self = (() => { try { return peerIdentity.self().id; } catch { return null; } })();
                    const byId = new Map();
                    for (const p of peers) {
                        const key = (p.caps && p.caps.id) || p.url;
                        if (_self && p.caps && p.caps.id === _self) continue;   // never count ourselves
                        if (!byId.has(key)) byId.set(key, p);
                    }
                    const dedupPeers = Array.from(byId.values());
                    const collapsed = peers.length - dedupPeers.length;

                    // v3405 -- *** PER-PEER DEBOUNCE. THE 15-SECOND ONE ABOVE IS GLOBAL AND IT IS THE WRONG
                    // GRANULARITY: it either blocks a genuinely new peer or admits a FULL THIRTEEN-PEER SWEEP. ***
                    //
                    // Keith's boot log carries dozens of `[autoPull] peer connected (/net/introduce from
                    // 192.168.10.42) - running version check now` and after EACH one a full
                    // `checking 13 peer(s)` ... `no newer peer`. ONE PEER ANNOUNCING ITSELF RE-INTERROGATED THE
                    // WHOLE FLEET, over and over, on a box whose event loop was already blocking for minutes.
                    //
                    // THE SKIP IS SAFE BECAUSE THE PEER ITSELF SUPPLIES THE VERSION. The roster carries a fresh
                    // caps.version per peer (probed from /package/info a few lines up), so "this peer says the
                    // same version it said 90 seconds ago" is a fact READ FROM THE PEER, not an assumption about
                    // it. If the version MOVED, or the window has passed, it is checked.
                    //
                    // *** AND UNKNOWN IS NOT UNCHANGED: a peer reporting NO version is never skipped. *** That is
                    // the one case where remembering would be guessing, and it is exactly the peer most likely to
                    // be an old build worth pulling from.
                    const NOW = Date.now(), RECHECK_MS = 90000;
                    const skipped = [];
                    const toCheck = dedupPeers.filter((p) => {
                        const key = (p.caps && p.caps.id) || p.url;
                        const v = (p.caps && p.caps.version) || null;
                        if (!v) return true;                                  // unknown is not unchanged
                        const seen = _peerSeen.get(key);
                        if (!seen || seen.version !== v || (NOW - seen.at) >= RECHECK_MS) return true;
                        skipped.push(key);
                        return false;
                    });
                    for (const p of toCheck) {
                        const key = (p.caps && p.caps.id) || p.url;
                        const v = (p.caps && p.caps.version) || null;
                        if (v) _peerSeen.set(key, { at: NOW, version: v });
                    }
                    console.log("[autoPull] checking " + toCheck.length + " of " + dedupPeers.length + " peer(s) (live+roster" + (collapsed > 0 ? ", " + collapsed + " duplicate URL(s) collapsed by identity" : "") + (skipped.length ? ", " + skipped.length + " unchanged in the last " + (RECHECK_MS / 1000) + "s" : "") + ") for a newer build...");
                    // NO done() HERE: the enclosing try has `finally { done(); }`, so calling it on this path
                    // would release the guard TWICE. Caught by reading the block rather than by running it,
                    // which is the wrong way round and worth saying.
                    if (!toCheck.length) { console.log("[autoPull] every peer reported the same version it reported last time -- nothing to ask."); return; }
                    const r = await sysadminBridge.pullNewestPeer(toCheck);
                    // v1989 — was `r.pulled`, a field pullFrom never sets (it returns `saved`), so successful
                    // pulls logged NOTHING and auto-pull looked dead even when it worked.
                    if (r && r.ok && !r.skipped && r.saved) console.log("[autoPull] fetched v" + r.peerVersion + " from " + r.from + " -> " + r.saved + " (applies per update settings)");
                    else if (r && r.skipped && r.reason) console.log("[autoPull] " + r.reason);
                    else if (r && r.ok === false && r.error) console.warn("[autoPull] pull from " + (r.from || "peer") + " failed: " + r.error);
                } catch (e) { console.warn("[autoPull] tick:", e && e.message); }
                finally { done(); }
            })();
        } catch (e) { console.warn("[autoPull] tick:", e && e.message); done(); }
    };
    setTimeout(() => _peerPullTick(true), 30000);
    setInterval(() => _peerPullTick(false), 5 * 60 * 1000);
    // v1989 — check-on-connect. Debounced (15s) so a burst of discovery beacons / introduces from the
    // same boot doesn't stack pulls; the 3s delay lets addPeer land before the tick reads loadPeers().
    // pullNewestPeer is already idempotent per version (_lastPeerPull), so extra calls are cheap.
    let _pullReqAt = 0;
    const _peerSeen = new Map();   // v3405 -- identity -> { at, version } for the per-peer debounce above
    // v3271 -- *** THE PAGE COMES FIRST. ***
    // Keith, from a boot: "[fetchCap] pool has been FULL with 33 request(s) waiting for 20s" -- and the fix is
    // not the browser's. The server was working: contacting up to TWELVE PEERS for a version check, triggered
    // afresh every time one announced itself, WHILE server.html's own pollers queued behind it. The page was
    // waiting on a server busy asking other machines whether they were newer.
    //
    // "we may want to not run some startup step until after the server.html is live" -- exactly that. A version
    // check is NEVER urgent: the peer will still be newer in ninety seconds. THE PAGE LOADING IS urgent, because
    // it is the thing a person is looking at.
    //
    // *** GATED ON THE PAGE, WITH A TIMEOUT, BECAUSE A HEADLESS BOX HAS NO PAGE. *** A gate with no fallback
    // would mean a box nobody opens never updates again -- trading a slow boot for a fleet that silently stops
    // taking builds, which is far worse and much harder to notice.
    _requestPeerPull = (why) => {
        try {
            if (Date.now() - _pullReqAt < 15000) return;
            _pullReqAt = Date.now();
            const why2 = _bootDeferReason();
            const waited = Date.now() - _bootAt;
            if (why2) {
                // SAID ONCE PER REQUEST, WITH THE REASON. A deferral nobody can see reads as a version check
                // that stopped working -- and this tree has spent a session on things that failed silently.
                console.log("[autoPull] peer connected (" + (why || "discovery") + ") - DEFERRED: " + why2 +
                    " (" + Math.round(waited / 1000) + "s since boot). The page comes first; a version check is " +
                    "never urgent.");
                return;
            }
            console.log("[autoPull] peer connected (" + (why || "discovery") + ") - running version check now" +
                (_statsAsked ? "" : " (page had its grace; not waiting further)"));
            setTimeout(() => _peerPullTick(false), 3000);
        } catch {}
    };
    // Fallback: headless / no engine tab (server.html only) -> still arm the sync after a boot grace.
    setTimeout(() => _armAutoSync("boot grace fallback"), 90000);
    try { assetSync.onEvent((ev) => {
        try { broadcastAll({ type: "asset:sync", phase: ev.phase, peer: ev.peer, total: ev.total, done: ev.done, current: ev.current, pulled: ev.pulled, errors: ev.errors }); } catch {}   // structured stream -> engine progress pill
        try {
            const who = (() => { try { return new URL(ev.peer).host; } catch { return ev.peer || "a peer"; } })();
            if (ev.phase === "start" && ev.total > 0) { pushAvatarEvent({ kind: "toast", title: "\u21c4 Asset sync", message: "Pulling " + ev.total + " model(s) from " + who }); _psToast("Asset sync", "Pulling " + ev.total + " models from " + who, "Info"); }
            else if (ev.phase === "done" && (ev.pulled > 0 || ev.errors > 0)) { const m = ev.pulled + " model(s) synced" + (ev.errors ? ", " + ev.errors + " error(s)" : ""); pushAvatarEvent({ kind: "toast", title: "\u2713 Asset sync", message: m + " from " + who }); _psToast("Asset sync", m + " from " + who, ev.errors ? "Warning" : "Success"); }
        } catch {}
    }); } catch (e) { console.warn("[assetSync] toast hook:", e && e.message); }
    try { assetDiscovery.onPeer((url) => { try { assetSync.addPeer(url); } catch {} try { broadcastAll({ type: "asset:peer", url }); } catch {} try { const who = (() => { try { return new URL(url).host; } catch { return url; } })(); pushAvatarEvent({ kind: "toast", title: "\u21c4 SweK engine found", message: who + " is on your network" }); } catch {} try { _requestPeerPull("UDP discovery: " + url); } catch {} }); } catch {}
    console.log(`[relay] ${appScheme.toUpperCase()}+WS+static on :${PORT}`);
    console.log(`[relay] page:        ${appScheme}://localhost:${PORT}/`);
    console.log(`[relay] health:      ${appScheme}://localhost:${PORT}/health`);
    console.log(`[relay] VBA POST:    ${appScheme}://localhost:${PORT}/voxel-update`);
    console.log(`[relay] AI bridge:   POST /bridge/game_tick  (VBA -> directives)`);
    console.log(`[relay]              POST /bridge/directive  (brain -> queue)`);
    console.log(`[relay]              GET  /bridge/state      (latest state)`);
    console.log(`[relay] WS:          ${wsScheme}://localhost:${PORT}`);
    console.log(`[relay] engine root: ${ENGINE_ROOT}`);

    // v688 — proactive adb presence check so you don't first discover this by
    // tapping a Shield panel button and getting a cryptic ENOENT. Same pattern
    // as the LAN-IP log block below.
    try {
        const adbProbe = require("child_process").spawnSync("adb", ["version"], { encoding: "utf8", timeout: 3000 });
        if (adbProbe.error && adbProbe.error.code === "ENOENT") {
            console.log("[shield] adb NOT in PATH. To use the Android TV Device panel buttons, install Android Platform Tools:");
            console.log("[shield]   winget install -e --id Google.PlatformTools");
            console.log("[shield] or via the Android TV Device panel's 'Install ADB' button (uses winget under the hood).");
            console.log("[shield] After install, restart the AI bridge so the new PATH propagates.");
        } else if (adbProbe.status === 0) {
            const first = (adbProbe.stdout || "").split("\n")[0].trim();
            console.log(`[shield] adb OK: ${first}`);
        }
    } catch (e) { /* non-fatal */ }

    // Q1 — the server already binds ALL interfaces (listen with no host arg),
    // so it IS reachable across the LAN; print the actual phone-reachable URL
    // so you don't have to guess the IP, plus the one firewall rule that's the
    // usual blocker.
    try {
        const nets = require("os").networkInterfaces();
        const isVirtual = (name, addr) => {
            const n = String(name || "").toLowerCase();
            const vn = /(vethernet|virtualbox|vmware|hyper-?v|\bwsl\b|loopback|default switch|tailscale|zerotier|tap-|tun|npcap|docker|bluetooth|awdl|llw|bridge\d|p2p|anpi)/.test(n);
            return vn || /\.1$/.test(addr) || /^169\.254\./.test(addr);   // .1 host-only subnets + link-local
        };
        const real = [], virtual = [];
        for (const name of Object.keys(nets)) {
            for (const ni of (nets[name] || [])) {
                if (ni.family === "IPv4" && !ni.internal) (isVirtual(name, ni.address) ? virtual : real).push(ni.address);
            }
        }
        for (const ip of real) {
            console.log(`[relay] LAN access:  ${appScheme}://${ip}:${PORT}/   <- open this on your phone / Shield`);
        }
        for (const ip of virtual) {
            console.log(`[relay] (virtual):   ${appScheme}://${ip}:${PORT}/   <- VM/Hyper-V adapter — usually NOT reachable; don't use this one`);
        }
        if (!real.length && virtual.length) {
            console.log(`[relay] note:        only virtual adapters found above — your phone likely can't reach them. On the PC itself use ${appScheme}://127.0.0.1:${PORT}/`);
        }
        if (real.length || virtual.length) {
            console.log(`[relay] phone note:  if it won't load, allow inbound TCP ${PORT} in Windows Firewall (run once, as admin):`);
            console.log(`[relay]   netsh advfirewall firewall add rule name="VoxelBridge ${PORT}" dir=in action=allow protocol=TCP localport=${PORT}`);
        }
    } catch (e) { console.log(`[relay] (LAN IP probe failed: ${e.message})`); }

    // Optional MQTT mirror — no-op unless KPOP_MQTT is set.
    initMqttMirror();
    if (!MQTT_URL) console.log("[mqtt] mirror off (set KPOP_MQTT=mqtt://localhost:1883 to enable)");

    // v448 — Gemini Vision commentator startup hint + optional auto-start.
    const gKey = (process.env.GEMINI_API_KEY || "").trim();
    console.log(`[gemini] Vision commentary: ${gKey ? "key found in env" : "no key yet"} · POST /ai/commentary/{key,start,stop} · GET /ai/commentary/status`);
    if (gKey && (process.env.GEMINI_AUTOSTART || "").trim() === "1") {
        geminiCommentator.start();
    } else if (gKey) {
        console.log(`[gemini] key present but idle — POST /ai/commentary/start to begin (or set GEMINI_AUTOSTART=1).`);
    }

    // Round 97 — bridge self-announce. Best-effort pipe write so a
    // running KPopListener sees a "Bridge online" toast as soon as the
    // server binds. Fires after a 700ms delay because Start_Everything.bat
    // launches the listener and bridge in parallel — give the listener
    // a head start so its pipe server is ready. If pipe is missing
    // (listener not running OR not yet up), we silently drop the write.
    setTimeout(() => {
        try {
            // v752 — cross-platform IPC; pipe on Windows, Unix socket on POSIX
            const KPOP_PIPE = process.platform === "win32"
                ? "\\\\.\\pipe\\KPopListenerPipe"
                : "/tmp/KPopListenerPipe.sock";
            const payload = JSON.stringify({
                Title:     "AI bridge online",
                Message:   `SweK Engine relay listening on :${PORT}`,
                ToastType: "Success",
            });
            const c = kpopPipeConnect(KPOP_PIPE);
            c.setTimeout(800, () => { try { c.destroy(); } catch {} });
            c.on("error", () => { /* listener not up — ignore */ });
            c.on("connect", () => {
                try {
                    c.write(payload, "utf8", () => { c.end(); });
                } catch { try { c.destroy(); } catch {} }
            });
        } catch (e) {
            // Pipe API unavailable on this platform — silent
        }
    }, 700);

    // Auto-launch browser if --open flag is passed. Useful for direct
    // `node server.js --open` runs; the Start_Everything launcher
    // doesn't pass this since it opens the browser itself.
    if (process.argv.includes("--open")) {
        const url = `http://localhost:${PORT}/`;
        const { exec } = require("child_process");
        const cmd =
            process.platform === "win32" ? `start "" "${url}"` :
            process.platform === "darwin" ? `open "${url}"` :
            `xdg-open "${url}"`;
        exec(cmd, () => { /* ignore */ });
        console.log(`[relay] browser launched: ${url}`);
    }
});
