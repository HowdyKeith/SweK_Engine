// WebGLEngine/brain/vpxProbe.mjs -- UNNUMBERED (the version is chosen at ship time). Round I, the VPX probe: brain/VPX_PROBE_WIP.md (registered at 441d1ca28, before any of this code).
// Used by tools/ship/vpxProbe.mjs (the command), tools/ship/vpxStandin.mjs (a stand-in program for the sandbox) and gated by tools/ship/vpxProbe-selfcheck.mjs and tools/ship/vpxProbeRun-selfcheck.mjs.
//
// THIS FILE IS PURE: bytes, text and numbers in, bytes, text and numbers out. It starts nothing, opens no socket and reads no file.
//
// WHAT IT KNOWS, AND HOW IT KNOWS IT. Everything about VPX below is READ from VPX's own source (a read-only copy of github.com/vpinball/vpinball at commit c6e1424b0, kept outside this
// repository; nothing of it is vendored here) and NOT YET RUN:
//   * the Remote Control plugin (plugins/remote-control/RemoteControl.cpp): in player mode (`[Plugin.RemoteControl] Enable = 1, RunMode = 2, Port = <n>`) it receives a datagram that is a C struct
//     StateMsg { uint16 version = 1; uint32 sequence; VPXInputState state } and accepts it only when its length is sizeof(StateMsg) and the version is 1; a sequence that is not newer than the last is
//     dropped (the first must be at least 1); it answers each accepted datagram with ONE byte; and it treats the link as lost after more than four consecutive 500 ms receive timeouts once connected.
//   * VPXInputState (plugins/plugins/VPXPlugin.h) { uint64 actionMask; uint64 actionState; uint16 stateMask; float plungerPosition, plungerVelocity, nudgeAccelerationX, nudgeAccelerationY,
//     nudgeDisplacementX, nudgeDisplacementY }. With the alignment of a 64-bit compiler that is 56 bytes for the StateMsg: version at 0, sequence at 4, actionMask at 8, actionState at 16, stateMask at 24,
//     the six floats at 28, 32, 36, 40, 44 and 48, tail padding to 56. THE 56 IS ARITHMETIC FROM THE DEFINITIONS, NOT A MEASUREMENT, and a mismatch is one of the things the rig read can find.
//   * SetInputState (src/core/VPXPluginAPIImpl.cpp): the bit for an action is 1 << (the enum's value); an action whose bit is set in actionMask is driven to the bit's value in actionState (a press
//     sets both, a release sets the mask bit and clears the state bit); a stateMask of 0 releases the plunger and nudge overrides.
//   * the enum values (VPXAction in VPXPlugin.h): LeftFlipper 0, RightFlipper 1, ... LaunchBall 6, ... AddCredit 11, AddCredit2 12, StartGame 13, ...
//   * `Debug.Print` in a table script writes `Script.Print '<text>'` to vpinball.log in the preferences folder (-PrefPath), when EnableLog and LogScriptOutput are on, and both default to on.
//   * a file `<table file name with .vbs>` next to the table overrides the table's script (src/parts/pintable.cpp); `-ExtractVBS <table>` writes the table's own script that way.
//   * the example table (src/assets/exampleTable.vpz, a pack folder in the repository) creates its ball in `Sub Table1_Init()` and has a 10 ms timer `Sub RollingTimer_Timer()` that already calls GetBalls.
//
// BUILD DECISIONS MADE HERE, BEFORE ANY RUN (the register left them open; none moves a registered bound):
//   * THE SIDECAR SCRIPT IS THE TABLE'S OWN SCRIPT PLUS OURS. A script that replaces the table's script entirely would lose the table's flippers and plunger. So the command extracts the table's script
//     (-ExtractVBS, or the pack's script.vbs), and patchScript() adds one call after `Sub Table1_Init()` and one after `Sub RollingTimer_Timer()` and appends our subs. If an anchor is missing the
//     patch says which, and a stand-alone script that only says hello is written instead (P3 can then be read and P4 cannot be).
//   * OUR LINES GO TO TWO PLACES: Debug.Print (vpinball.log) and, with On Error Resume Next, a file of ours opened, appended and closed on every line (Scripting.FileSystemObject; whether the BGFX
//     flavour runs it is one of the unknowns). The command reads both and keeps the first sighting of each line.
//   * "WITHIN 5 S" OF P6 IS READ AS: within 5 s after the LaunchBall press is sent, counting every ball record from the first press on. "BELOW 1 IN THE 2 S BEFORE THE FIRST PRESS" NEEDS RECORDS: a window
//     with no ball record in it is NOT below 1. Speed is the length of (VelX, VelY).
//   * THE PROBE WAITS FOR THE BALL TO SETTLE (speed below 1 for 2 s, at most 40 s) before the first press, because the example table kicks its ball at start; it keeps the link alive with a message that
//     drives no action every 400 ms; and it sends nothing at all until P4's window has been watched (the first ball record, plus one second, at most 60 s from the start).
//   * "UP TO FIVE PRESSES" OF P7: the registered LaunchBall is the first; up to four more LaunchBall presses follow (hold 200 ms), each only after the ball has been below 1 for 1 s, and each press's trip
//     is the time from its send to the first ball record of speed 1 or more. Fewer than five is what the run gets if the ball does not settle.
//   * UNREGISTERED, DECIDED NOW: if P6 is MISSED the probe also sends ONE longer LaunchBall pull (held 1500 ms) and reports whether the ball moved as X1, so the next round learns whether the plunger needs
//     a longer pull (the registered press is a 200 ms pull, which may be too short for the example table's plunger). And it always runs every stage it can, whatever the stages before it did, and prints
//     the readings past the first miss as UNREGISTERED: the SCORING is the registered sequence (a row is read only if the stage before it held; the rest are NOT READ, never MISSED).
"use strict";

export const PROTOCOL_VERSION = 1;
export const STATE_MSG_BYTES = 56;
export const DEFAULT_PORT = 48871;
export const MARKER = "SWEKPROBE";

/** VPXAction in plugins/plugins/VPXPlugin.h, in enum order: the index IS the enum value, and the mask bit is 1 << index. */
export const ACTION_NAMES = Object.freeze(["LeftFlipper", "RightFlipper", "StagedLeftFlipper", "StagedRightFlipper", "LeftMagnaSave", "RightMagnaSave", "LaunchBall", "LeftNudge", "CenterNudge", "RightNudge", "Tilt", "AddCredit", "AddCredit2", "StartGame", "Lockbar", "Pause", "PerfOverlay", "OpenInGameUI", "ExitGame", "InGameUI", "VolumeDown", "VolumeUp", "VRRecenter", "VRUp", "VRDown"]);
export const actionIndex = (name) => { const i = ACTION_NAMES.indexOf(name); if (i < 0) throw new Error(`vpxProbe: no action named ${name}`); return i; };
export const actionBit = (name) => 1n << BigInt(actionIndex(name));

/** The registered presses (register, "P6"): AddCredit, StartGame, LaunchBall in that order, 300 ms apart, each held 200 ms. keepAliveMs is mine: under the plugin's 500 ms receive timeout. */
export const PRESS_PLAN = Object.freeze({ order: Object.freeze(["AddCredit", "StartGame", "LaunchBall"]), spacingMs: 300, holdMs: 200, keepAliveMs: 400 });

/** The registered bounds the rows read (register, P1 to P8). Nothing here is moved after a read. */
export const BOUNDS = Object.freeze({ aliveMs: 15000, scriptMs: 30000, ballMs: 60000, ackMs: 2000, speedLow: 1, speedHigh: 5, settleBeforeMs: 2000, afterLaunchMs: 5000, tripMs: 150, gateSeconds: 240, maxPresses: 5 });

/** The forecasts of the register, percent, before any code ran. */
export const FORECAST = Object.freeze({ P1: 90, P2: 55, P3: 40, P4: 30, P5: 50, P6: 20, P7: 30, P8: 70 });

/** The unregistered pull, decided before any run: held this long if P6 is MISSED. */
export const LONG_PULL_MS = 1500;

// ---- the datagram ------------------------------------------------------------------------------------------------------------------------------------------------------------

/** The 56-byte StateMsg, little endian (the layout above). actionMask and actionState are BigInt or number; sequence is an unsigned 32-bit number. Padding bytes are zero. */
export function buildStateMsg(o = {}) {
    const buf = new Uint8Array(STATE_MSG_BYTES), dv = new DataView(buf.buffer);
    const seq = Number(o.sequence);
    if (!Number.isInteger(seq) || seq < 0 || seq > 0xFFFFFFFF) throw new Error(`vpxProbe: sequence ${o.sequence} is not an unsigned 32-bit integer`);
    dv.setUint16(0, o.version === undefined ? PROTOCOL_VERSION : o.version, true);
    dv.setUint32(4, seq, true);
    dv.setBigUint64(8, BigInt(o.actionMask || 0), true);
    dv.setBigUint64(16, BigInt(o.actionState || 0), true);
    dv.setUint16(24, o.stateMask || 0, true);
    dv.setFloat32(28, o.plungerPosition || 0, true);
    dv.setFloat32(32, o.plungerVelocity || 0, true);
    dv.setFloat32(36, o.nudgeAccelerationX || 0, true);
    dv.setFloat32(40, o.nudgeAccelerationY || 0, true);
    dv.setFloat32(44, o.nudgeDisplacementX || 0, true);
    dv.setFloat32(48, o.nudgeDisplacementY || 0, true);
    return buf;
}

/** The inverse, for the gates and the stand-in: null when the length is not 56 (the plugin drops those too). */
export function decodeStateMsg(bytes) {
    if (!bytes || bytes.length !== STATE_MSG_BYTES) return null;
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return { version: dv.getUint16(0, true), sequence: dv.getUint32(4, true), actionMask: dv.getBigUint64(8, true), actionState: dv.getBigUint64(16, true), stateMask: dv.getUint16(24, true),
        plungerPosition: dv.getFloat32(28, true), plungerVelocity: dv.getFloat32(32, true), nudgeAccelerationX: dv.getFloat32(36, true), nudgeAccelerationY: dv.getFloat32(40, true),
        nudgeDisplacementX: dv.getFloat32(44, true), nudgeDisplacementY: dv.getFloat32(48, true) };
}

/** A message that drives no action and no plunger or nudge (a keep-alive: it keeps the link up and releases nothing it does not own). */
export const keepAliveMsg = (sequence) => buildStateMsg({ sequence, actionMask: 0n, actionState: 0n, stateMask: 0 });
/** A press or a release of ONE action. */
export const actionMsg = (sequence, action, down) => buildStateMsg({ sequence, actionMask: actionBit(action), actionState: down ? actionBit(action) : 0n, stateMask: 0 });

/** The registered presses as a timeline of { tMs, action, down }, in time order, from 0: press i at i * spacing, its release holdMs later. */
export function pressTimeline(plan = PRESS_PLAN) {
    const t = [];
    plan.order.forEach((action, i) => { t.push({ tMs: i * plan.spacingMs, action, down: true }); t.push({ tMs: i * plan.spacingMs + plan.holdMs, action, down: false }); });
    return t.sort((a, b) => a.tMs - b.tMs || (a.down ? 1 : 0) - (b.down ? 1 : 0));
}

// ---- the ini and the script --------------------------------------------------------------------------------------------------------------------------------------------------

/** The settings file of ours (-Ini): the Remote Control plugin on, as a player, on the given port. Nothing else, so Keith's own settings are never touched. */
export function iniText({ port = DEFAULT_PORT } = {}) {
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`vpxProbe: port ${port} is not 1 to 65535`);
    return ["[Plugin.RemoteControl]", "Enable = 1", "RunMode = 2", `Port = ${port}`, ""].join("\r\n");
}

/** The two lines the patch looks for, case-insensitive, whole line. */
export const ANCHORS = Object.freeze({ init: /^[ \t]*Sub[ \t]+Table1_Init[ \t]*\([ \t]*\)[ \t]*$/im, tick: /^[ \t]*Sub[ \t]+RollingTimer_Timer[ \t]*\([ \t]*\)[ \t]*$/im });

const q = (s) => String(s).replace(/"/g, '""');

/** Our subs, VBScript, ASCII. logFile is the path our own file lines go to. Nothing here is taken from a table. */
export function probeCode({ logFile }) {
    if (/[\r\n]/.test(logFile) || /[^\x20-\x7E]/.test(logFile)) throw new Error("vpxProbe: the log file path must be printable ASCII on one line");
    return [
        "' ---- SweK probe (ours): appended to a copy of the table's script; nothing below comes from a table ----",
        "Dim SwekN, SwekFso",
        "Function SwekF(v)",
        "    SwekF = Replace(CStr(Round(v, 4)), \",\", \".\")",
        "End Function",
        "Sub SwekOut(s)",
        `    Debug.Print "${MARKER} " & s`,
        "    Dim f",
        "    On Error Resume Next",
        "    If IsEmpty(SwekFso) Then Set SwekFso = CreateObject(\"Scripting.FileSystemObject\")",
        `    Set f = SwekFso.OpenTextFile("${q(logFile)}", 8, True)`,
        `    f.WriteLine "${MARKER} " & s`,
        "    f.Close",
        "    On Error Goto 0",
        "End Sub",
        "Sub SwekInit()",
        "    SwekN = 0",
        "    SwekOut \"init t=\" & SwekF(Timer)",
        "End Sub",
        "Sub SwekTick()",
        "    Dim b, n, i",
        "    SwekN = SwekN + 1",
        "    If SwekN Mod 2 <> 0 Then Exit Sub",
        "    On Error Resume Next",
        "    b = GetBalls",
        "    n = UBound(b) + 1",
        "    If Err.Number <> 0 Then n = 0",
        "    Err.Clear",
        "    On Error Goto 0",
        "    For i = 0 To n - 1",
        "        SwekOut \"ball t=\" & SwekF(Timer) & \" n=\" & n & \" i=\" & i & \" x=\" & SwekF(b(i).X) & \" y=\" & SwekF(b(i).Y) & \" vx=\" & SwekF(b(i).VelX) & \" vy=\" & SwekF(b(i).VelY)",
        "    Next",
        "End Sub",
        "",
    ].join("\r\n");
}

/** The table's script with our calls added after the two anchor lines and our subs appended. { text, hooked: { init, tick }, why }: why names the anchors that were not found. */
export function patchScript(scriptText, { logFile }) {
    const text0 = String(scriptText);
    const eol = text0.includes("\r\n") ? "\r\n" : "\n";
    const hooked = { init: false, tick: false };
    let text = text0;
    for (const [key, call] of [["init", "SwekInit"], ["tick", "SwekTick"]]) {
        const m = ANCHORS[key].exec(text);
        if (!m) continue;
        const at = m.index + m[0].length;
        text = text.slice(0, at) + eol + "    " + call + text.slice(at);
        hooked[key] = true;
    }
    const missing = Object.keys(hooked).filter((k) => !hooked[k]);
    const body = probeCode({ logFile }).replace(/\r\n/g, eol);
    return { text: text + (text.endsWith("\n") ? "" : eol) + eol + body, hooked, why: missing.length ? `anchor not found: ${missing.map((k) => (k === "init" ? "Sub Table1_Init()" : "Sub RollingTimer_Timer()")).join(", ")}` : "" };
}

/** A script that only says hello once, for a table whose script has no anchor to hook (P3 can be read from it; P4 cannot). */
export function standaloneScript({ logFile }) {
    return ["Option Explicit", "Sub Table1_Init()", "    SwekInit", "End Sub", probeCode({ logFile })].join("\r\n");
}

// ---- the log -----------------------------------------------------------------------------------------------------------------------------------------------------------------

/** One line of either log -> null (not ours) or { kind, ...numbers }. Tolerant of whatever the logger puts before and after: it looks for MARKER, then a word, then key=value pairs. */
export function parseOursLine(line) {
    const s = String(line);
    const at = s.indexOf(MARKER);
    if (at < 0) return null;
    const m = /^SWEKPROBE\s+(\w+)\s*(.*?)'?\s*$/.exec(s.slice(at));
    if (!m) return null;
    const out = { kind: m[1] };
    for (const kv of m[2].matchAll(/(\w+)=(-?[0-9]+(?:[.,][0-9]+)?(?:[eE][-+]?[0-9]+)?|[A-Za-z_]+)/g)) {
        const v = kv[2].replace(",", ".");
        out[kv[1]] = /^-?[0-9]/.test(v) ? Number(v) : v;
    }
    return out;
}

/** The ball record of a parsed line, or null: all of x, y, vx, vy must be finite numbers. */
export function ballOf(p) {
    if (!p || p.kind !== "ball") return null;
    const { x, y, vx, vy } = p;
    return [x, y, vx, vy].every((v) => typeof v === "number" && Number.isFinite(v)) ? { i: Number.isFinite(p.i) ? p.i : 0, x, y, vx, vy } : null;
}
export const speedOf = (b) => Math.hypot(b.vx, b.vy);

/** Splits a growing file's new bytes into whole lines. carry is what the last call left over (a line not yet ended); returns { lines, carry }. */
export function splitLines(carry, chunk) {
    const parts = (carry + chunk).split(/\r\n|\n|\r/);
    return { carry: parts.pop(), lines: parts };
}

// ---- the rows ----------------------------------------------------------------------------------------------------------------------------------------------------------------

const finite = (v) => typeof v === "number" && Number.isFinite(v);
const median = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const maxSpeed = (balls, lo, hi) => { let m = null; for (const b of balls) if (b.tMs >= lo && b.tMs <= hi) { const s = speedOf(b); if (m === null || s > m) m = s; } return m; };

/**
 * The registered rows P1 to P8 from a record. rec (all times in ms from the start of the VPX process, on the command's own clock):
 *   found, version { exit, text }, aliveAt15s, ours [{ tMs, text }], balls [{ tMs, x, y, vx, vy }], sent [{ tMs, sequence, kind, action, ackMs }],
 *   presses { firstMs, launchMs } (the registered presses' send times), trips [ms], seconds (the command's whole run), rig (true on the rig).
 * Each row: { id, text, forecast, state: HELD | MISSED | NOT READ, detail }. A row is read only if the stage before it held (P1, P2, P8 always).
 */
export function scoreRows(rec, bounds = BOUNDS) {
    const rows = [];
    const row = (id, text, state, detail) => { rows.push({ id, text, forecast: FORECAST[id], state, detail }); return state === "HELD"; };
    const NR = "NOT READ";
    const balls = Array.isArray(rec.balls) ? rec.balls : [], sent = Array.isArray(rec.sent) ? rec.sent : [], ours = Array.isArray(rec.ours) ? rec.ours : [];
    const p1 = !!rec.found && !!rec.version && rec.version.exit === 0 && /\d+\.\d+/.test(String(rec.version.text || ""));
    row("P1", "the VPX executable is found under .swek\\vpx and -v exits 0 and prints a version", p1 ? "HELD" : "MISSED", !rec.found ? "not found" : `-v exit ${rec.version && rec.version.exit}, text "${String((rec.version && rec.version.text) || "").slice(0, 80)}"`);
    const p2 = rec.aliveAt15s === true;
    row("P2", "-Play of the example table, with our ini and preferences folder, is still running 15 s after it started", p2 ? "HELD" : "MISSED", p2 ? "alive at 15 s" : "not alive at 15 s");
    const sinceFirstSend = sent.length ? Math.min(...sent.map((s) => s.tMs)) : Infinity;
    let ok = p2;
    const p3 = ok && ours.some((l) => finite(l.tMs) && l.tMs <= bounds.scriptMs);
    if (!ok) row("P3", "our sidecar script ran: a line of ours reached a file of ours or VPX's log within 30 s of the start", NR, "P2 did not hold"); else row("P3", "our sidecar script ran: a line of ours reached a file of ours or VPX's log within 30 s of the start", p3 ? "HELD" : "MISSED", `${ours.length} line(s) of ours, first at ${ours.length ? Math.min(...ours.map((l) => l.tMs)) : "-"} ms`);
    ok = ok && p3;
    const firstBall = balls.filter((b) => finite(b.tMs) && b.tMs <= bounds.ballMs && b.tMs < sinceFirstSend && [b.x, b.y, b.vx, b.vy].every(finite));
    const p4 = ok && firstBall.length > 0;
    if (!ok) row("P4", "the ball can be read: a ball record with X, Y, VelX, VelY, all finite, within 60 s of the start, with no input sent", NR, "P3 did not hold"); else row("P4", "the ball can be read: a ball record with X, Y, VelX, VelY, all finite, within 60 s of the start, with no input sent", p4 ? "HELD" : "MISSED", `${firstBall.length} record(s) before the first datagram; ${balls.length} in all`);
    ok = ok && p4;
    const acked = sent.filter((s) => finite(s.ackMs) && s.ackMs >= 0 && s.ackMs <= bounds.ackMs);
    const p5 = ok && acked.length > 0;
    if (!ok) row("P5", "the player-mode plugin acknowledged a 56-byte datagram of ours within 2 s", NR, "P4 did not hold"); else row("P5", "the player-mode plugin acknowledged a 56-byte datagram of ours within 2 s", p5 ? "HELD" : "MISSED", `${sent.length} datagram(s) sent, ${acked.length} acknowledged within 2 s`);
    ok = ok && p5;
    const pr = rec.presses || {};
    const before = finite(pr.firstMs) ? maxSpeed(balls, pr.firstMs - bounds.settleBeforeMs, pr.firstMs - 1) : null;
    const after = finite(pr.firstMs) && finite(pr.launchMs) ? maxSpeed(balls, pr.firstMs, pr.launchMs + bounds.afterLaunchMs) : null;
    const p6 = ok && before !== null && before < bounds.speedLow && after !== null && after > bounds.speedHigh;
    if (!ok) row("P6", "after the registered presses a ball's speed exceeded 5 within 5 s, having been below 1 in the 2 s before the first press", NR, "P5 did not hold"); else row("P6", "after the registered presses a ball's speed exceeded 5 within 5 s, having been below 1 in the 2 s before the first press", p6 ? "HELD" : "MISSED", `speed in the 2 s before: ${before === null ? "no record" : before.toFixed(3)}; highest within 5 s after the LaunchBall: ${after === null ? "no record" : after.toFixed(3)}`);
    ok = ok && p6;
    const trips = (Array.isArray(rec.trips) ? rec.trips : []).filter(finite);
    const med = trips.length ? median(trips) : null;
    const p7 = ok && med !== null && med <= bounds.tripMs;
    if (!ok) row("P7", "the round trip is short: the median of the send-to-first-ball-record times over up to five presses is 150 ms or less", NR, "P6 did not hold"); else row("P7", "the round trip is short: the median of the send-to-first-ball-record times over up to five presses is 150 ms or less", p7 ? "HELD" : "MISSED", med === null ? "no press showed a change" : `median ${med.toFixed(1)} ms over ${trips.length} press(es): ${trips.map((t) => t.toFixed(0)).join(", ")}`);
    if (rec.rig === true) row("P8", "the Run gate takes 240 s or less on the rig", finite(rec.seconds) && rec.seconds <= bounds.gateSeconds ? "HELD" : "MISSED", `${finite(rec.seconds) ? rec.seconds.toFixed(1) : "?"} s`);
    else row("P8", "the Run gate takes 240 s or less on the rig", NR, "not the rig");
    return rows;
}

/** The registered words: the deepest stage reached, one line, capitals; P6 held adds the median round trip. */
export function words(rows, rec = {}) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    const st = (id) => (by[id] ? by[id].state : "NOT READ");
    if (st("P1") !== "HELD") return "VPX WAS NOT FOUND OR WOULD NOT RUN ON THE RIG";
    if (st("P2") !== "HELD") return "VPX WAS FOUND BUT DID NOT STAY RUNNING UNDER THE PEER RUNNER";
    if (st("P3") !== "HELD") return "VPX RAN BUT OUR SCRIPT DID NOT RUN IN IT";
    if (st("P4") !== "HELD") return "OUR SCRIPT RUNS IN VPX BUT NO BALL WAS READ WITHOUT INPUT (THIS DOES NOT SAY A BALL CANNOT BE READ)";
    if (st("P5") !== "HELD") return "THE PLUGIN DID NOT ANSWER OUR DATAGRAM (THE LAYOUT, THE SETTINGS OR THE PLUGIN IS WRONG; THIS DOES NOT SAY WHICH)";
    if (st("P6") !== "HELD") return "THE BALL CAN BE READ AND THE PLUGIN ANSWERS, BUT THE PRESSES DID NOT MOVE A BALL";
    const trips = (Array.isArray(rec.trips) ? rec.trips : []).filter(finite);
    return "THE RIG CAN PRESS A BUTTON IN VPX AND SEE THE BALL MOVE" + (trips.length ? `; MEDIAN ROUND TRIP ${median(trips).toFixed(0)} MS OVER ${trips.length} PRESS(ES)` : "; NO ROUND TRIP WAS TIMED");
}

/** The report lines: the rows, the words, and the readings that are not the registered rows. */
export function formatReport(rec, rows) {
    const out = [];
    for (const r of rows) out.push(`  ${r.state === "HELD" ? "HELD  " : r.state === "MISSED" ? "MISSED" : "NOT READ"}  ${r.id} (forecast ${r.forecast}): ${r.text} -- ${r.detail}`);
    out.push(`  WORDS: ${words(rows, rec)}`);
    if (rec.x1) out.push(`  UNREGISTERED reading X1 (the long pull of ${LONG_PULL_MS} ms, tried because P6 was MISSED): ${rec.x1.moved ? "the ball moved" : "the ball did not move"} -- highest speed ${finite(rec.x1.maxSpeed) ? rec.x1.maxSpeed.toFixed(3) : "no record"}`);
    if (Array.isArray(rec.beyond) && rec.beyond.length) for (const l of rec.beyond) out.push(`  UNREGISTERED reading past the first miss: ${l}`);
    return out;
}
