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

/** The settings file of ours (-Ini): the Remote Control plugin on, as a player, on the given port. Nothing else, so Keith's own settings are never touched.
 *  ROUND O (brain/VPX_PROBE_WIP.md section 6): with setupDone true it also says `[Frontend] SetupDone = 1`, the key VPX's source says ends the Startup Wizard's auto-opening; the DEFAULT text is the same bytes as Round I's. */
export function iniText({ port = DEFAULT_PORT, setupDone = false } = {}) {
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`vpxProbe: port ${port} is not 1 to 65535`);
    return ["[Plugin.RemoteControl]", "Enable = 1", "RunMode = 2", `Port = ${port}`, ...(setupDone === true ? ["", "[Frontend]", "SetupDone = 1"] : []), ""].join("\r\n");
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

// ============================================================================================================================================================================
// ROUND N (brain/VPX_PROBE_WIP.md section 4, registered at 0d993ee06 before any of this code): WHY WAS THE BALL UNREAD FOR 26 SECONDS?
// Everything below is PURE too. It reads VPX's own log lines (kept with the probe-clock time they were read at by tools/ship/vpxProbe.mjs) and the ball records, and says what the unread stretch is.
// DECIDED WHILE BUILDING, BEFORE ANY REAL RUN, and none of it moves a registered number (section 0's BOUNDS and FORECAST are unchanged):
//   * `Pausing Game`, `Unpausing Game` and `Startup done` lines are ALWAYS kept (`gameLines`); the cap of 400 applies to every other line that is not ours (`log`, with the number dropped counted).
//   * a line's own time of day (`stamp`, when it starts with HH:MM:SS.mmm or has a date before it) is kept next to the time it was READ at, so the log's own clock can be compared with ours.
//   * NB3 reads the REGISTERED presses (`rec.presses.firstMs`, the first AddCredit): the conditional step's Pause datagram is a separate reading (`nudges`) and is not NB3's datagram.
//   * NB4's sentence says the gap "starts within 2 s AFTER a Pausing Game line"; the game's own order is the other way (section 2 saw `Pausing Game` immediately AFTER the fourth ball line, so the last record
//     before the silence comes BEFORE the pause line), so NB4 is read as the gap's start within 2 s of a pausing line IN EITHER DIRECTION and the gap's end within 2 s of an unpausing line in either direction. The
//     offsets are printed for every gap so a reader can apply the literal sentence. Said here before the read, not after it.
//   * a gap is a silence of 3 s or more BETWEEN two ball records; a silence from the last record to the end of the watch is the TAIL, printed and not counted as a gap (the second read's case).
// ============================================================================================================================================================================

/** Round N's own numbers (mine, not derived; the register fixes the stall rule at 45 s and the steps 10 s apart, each read for 5 s). */
export const STALL_MS = 45000, NUDGE_GAP_MS = 10000, NUDGE_READ_MS = 5000, GAP_MIN_MS = 3000, LOG_CAP = 400, NB4_TOL_MS = 2000, NB6_MS = 45000;

/** The three phrases of VPX's own log that say what the game is doing (Player::SetPlayState and the end of startup, read from source, not run until Round N). */
export const GAME_LINES = Object.freeze({ pausing: /\bPausing Game\b/, unpausing: /\bUnpausing Game\b/, startup: /\bStartup done\b/ });
/** "pausing", "unpausing", "startup" or null for one line of a log. */
export function gameLineKind(text) {
    const s = String(text);
    if (GAME_LINES.unpausing.test(s)) return "unpausing";
    if (GAME_LINES.pausing.test(s)) return "pausing";
    if (GAME_LINES.startup.test(s)) return "startup";
    return null;
}
/** The time of day, in ms since midnight, of a log line that begins with `HH:MM:SS.mmm` (a date and a space or T may come first); null when it does not. */
export function stampOf(text) {
    const m = /^\s*(?:\d{4}-\d{2}-\d{2}[ T])?(\d{2}):(\d{2}):(\d{2})[.,](\d{1,3})(?!\d)/.exec(String(text).slice(0, 48));
    if (!m) return null;
    return ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + Number(m[4].padEnd(3, "0"));
}

/** The pauses the log says: from each `Pausing Game` to the next `Unpausing Game`; a pause with no end is { open: true }. lines: [{ tMs, kind, stamp }] in the order read. */
export function pauseIntervals(lines) {
    const out = []; let open = null;
    for (const l of lines || []) {
        if (l.kind === "pausing") { if (!open) open = { startMs: l.tMs, startStamp: l.stamp ?? null }; }
        else if (l.kind === "unpausing" && open) {
            const both = open.startStamp !== null && l.stamp !== null && l.stamp !== undefined;
            out.push({ startMs: open.startMs, endMs: l.tMs, lengthMs: l.tMs - open.startMs, stampLengthMs: both ? ((l.stamp - open.startStamp) + 86400000) % 86400000 : null, open: false });
            open = null;
        }
    }
    if (open) out.push({ startMs: open.startMs, endMs: null, lengthMs: null, stampLengthMs: null, open: true });
    return out;
}
/** Lines that do not fit the pairing: a `Pausing Game` while already paused (repeated) and an `Unpausing Game` while not paused (stray). */
export function pauseOddities(lines) {
    let paused = false, repeated = 0, stray = 0;
    for (const l of lines || []) {
        if (l.kind === "pausing") { if (paused) repeated++; paused = true; }
        else if (l.kind === "unpausing") { if (!paused) stray++; paused = false; }
    }
    return { repeated, stray };
}
/** Silences of minMs or more BETWEEN two ball records, in the order read: [{ fromMs, toMs, gapMs }]. */
export function ballGaps(balls, minMs = GAP_MIN_MS) {
    const t = (balls || []).map((b) => b.tMs).filter(finite).sort((a, b) => a - b), out = [];
    for (let i = 1; i < t.length; i++) if (t[i] - t[i - 1] >= minMs) out.push({ fromMs: t[i - 1], toMs: t[i], gapMs: t[i] - t[i - 1] });
    return out;
}
/** The silence from the last ball record to the end of the watch, if it is minMs or more: { fromMs, observedMs, gapMs } or null. */
export function tailGap(balls, observedMs, minMs = GAP_MIN_MS) {
    const t = (balls || []).map((b) => b.tMs).filter(finite);
    if (!t.length || !finite(observedMs)) return null;
    const last = Math.max(...t);
    return observedMs - last >= minMs ? { fromMs: last, observedMs, gapMs: observedMs - last } : null;
}
/** The stall rule of 4.3: the log says the game is paused (the last pause is open) and no ball record has arrived for stallMs (or none ever, counted from the start). */
export function isStalled({ pauses, balls, nowMs, stallMs = STALL_MS }) {
    const last = pauses && pauses.length ? pauses[pauses.length - 1] : null;
    if (!last || !last.open) return false;
    const t = (balls || []).map((b) => b.tMs).filter(finite), lastBall = t.length ? Math.max(...t) : 0;
    return nowMs - lastBall >= stallMs;
}
/** What followed a step at atMs within readMs: the first `Unpausing Game` line or the first ball record after it, whichever came first: { by: "unpause" | "ball" | null, ms }. */
export function nudgeEffect({ atMs, readMs = NUDGE_READ_MS, gameLines, balls }) {
    const inWin = (t) => finite(t) && t > atMs && t <= atMs + readMs;
    const u = (gameLines || []).filter((l) => l.kind === "unpausing" && inWin(l.tMs)).map((l) => l.tMs), b = (balls || []).filter((x) => inWin(x.tMs)).map((x) => x.tMs);
    const tu = u.length ? Math.min(...u) : Infinity, tb = b.length ? Math.min(...b) : Infinity;
    if (tu === Infinity && tb === Infinity) return { by: null, ms: null };
    return tu <= tb ? { by: "unpause", ms: tu - atMs } : { by: "ball", ms: tb - atMs };
}
/** The nearest pausing line to a gap's start and the nearest unpausing line to its end, with the offsets (line time minus gap time; negative = the line came first). */
export function gapExplained(gap, gameLines, tolMs = NB4_TOL_MS) {
    const nearest = (kind, t) => { let best = null; for (const l of gameLines || []) if (l.kind === kind && finite(l.tMs)) { const d = l.tMs - t; if (best === null || Math.abs(d) < Math.abs(best)) best = d; } return best; };
    const startDelta = nearest("pausing", gap.fromMs), endDelta = nearest("unpausing", gap.toMs);
    return { startDelta, endDelta, explained: startDelta !== null && endDelta !== null && Math.abs(startDelta) <= tolMs && Math.abs(endDelta) <= tolMs };
}
/** Everything the record says about the unread stretch, derived from the lines, the ball records and the sends (nothing here reads a file or a clock). */
export function pauseReading(rec) {
    const lines = Array.isArray(rec.gameLines) ? rec.gameLines : [], balls = Array.isArray(rec.balls) ? rec.balls : [];
    const pauses = pauseIntervals(lines), gaps = ballGaps(balls);
    return {
        pauses, firstPause: pauses[0] || null, gaps, tail: tailGap(balls, rec.observedMs), explained: gaps.map((g) => ({ ...g, ...gapExplained(g, lines) })), oddities: pauseOddities(lines),
        pausingLines: lines.filter((l) => l.kind === "pausing").length, unpausingLines: lines.filter((l) => l.kind === "unpausing").length, startupLines: lines.filter((l) => l.kind === "startup").length,
        firstUnpauseMs: (lines.find((l) => l.kind === "unpausing") || {}).tMs ?? null, firstActionMs: rec.presses && finite(rec.presses.firstMs) ? rec.presses.firstMs : null,
        actionTimes: (Array.isArray(rec.sent) ? rec.sent : []).filter((s) => s.kind === "press").map((s) => ({ tMs: s.tMs, action: s.action, down: s.down })),
        nudges: Array.isArray(rec.nudges) ? rec.nudges : [], logKept: Array.isArray(rec.log) ? rec.log.length : 0, logDropped: rec.logDropped || 0,
    };
}

/**
 * The registered rows NB1 to NB7 over the launches of one read (recs: the records of the real launches, normally two). Each { id, text, state: HELD | MISSED | NOT READ, detail }; NOT READ when the rows' own
 * premise is absent (no pause to end, no gap, no unpause). NB rows are READINGS; the stand-in's reading of the same functions is asserted by the Run gate (NA1 to NA3).
 */
export function gapRows(recs) {
    const rows = [], NR = "NOT READ", two = Array.isArray(recs) && recs.length === 2;
    const row = (id, text, state, detail) => rows.push({ id, text, state, detail });
    const D = (recs || []).map((r) => ({ r, d: pauseReading(r) }));
    const s1 = (ms) => (finite(ms) ? (ms / 1000).toFixed(1) + " s" : "n/a");
    row("NB1", "the log of each of the two real launches holds at least one `Pausing Game` line", two ? (D.every((x) => x.d.pausingLines >= 1) ? "HELD" : "MISSED") : NR, D.map((x, i) => `launch ${i + 1}: ${x.d.pausingLines} pausing, ${x.d.unpausingLines} unpausing, ${x.d.startupLines} startup line(s)`).join("; "));
    row("NB2", "at least one launch holds a `Pausing Game` followed by an `Unpausing Game`", two ? (D.some((x) => x.d.pauses.some((p) => !p.open)) ? "HELD" : "MISSED") : NR, D.map((x, i) => `launch ${i + 1}: ${x.d.pauses.length ? x.d.pauses.map((p) => (p.open ? `open from ${s1(p.startMs)}` : `${s1(p.startMs)} to ${s1(p.endMs)} (${s1(p.lengthMs)})`)).join(", ") : "no pause"}`).join("; "));
    const unp = D.filter((x) => x.d.firstUnpauseMs !== null);
    const nb3 = unp.map((x) => x.d.firstActionMs === null || x.d.firstUnpauseMs < x.d.firstActionMs);
    row("NB3", "in every launch where an `Unpausing Game` is read, it was read before the launch's first registered action datagram", unp.length ? (nb3.every(Boolean) ? "HELD" : "MISSED") : NR, D.map((x, i) => `launch ${i + 1}: first unpause ${s1(x.d.firstUnpauseMs)}, first registered press ${s1(x.d.firstActionMs)}`).join("; "));
    const gl = D.filter((x) => x.d.gaps.length);
    row("NB4", "in every launch that has a gap of 3 s or more between ball records, the gap starts within 2 s of a `Pausing Game` line and ends within 2 s of an `Unpausing Game` line (either direction; the literal sentence says `after`, see the module header)", gl.length ? (gl.every((x) => x.d.explained.every((g) => g.explained)) ? "HELD" : "MISSED") : NR,
        D.map((x, i) => `launch ${i + 1}: ${x.d.explained.length ? x.d.explained.map((g) => `gap ${s1(g.fromMs)} to ${s1(g.toMs)} (${s1(g.gapMs)}; pausing line ${g.startDelta === null ? "none" : g.startDelta.toFixed(0) + " ms from its start"}, unpausing line ${g.endDelta === null ? "none" : g.endDelta.toFixed(0) + " ms from its end"})`).join(", ") : "no gap"}${x.d.tail ? `; TAIL of ${s1(x.d.tail.gapMs)} from ${s1(x.d.tail.fromMs)}` : ""}`).join("; "));
    const firsts = D.map((x) => x.d.firstPause);
    const both = two && firsts.every((p) => p && !p.open);
    row("NB5", "the two launches' pauses differ by less than half of the longer", both ? (Math.abs(firsts[0].lengthMs - firsts[1].lengthMs) < Math.max(firsts[0].lengthMs, firsts[1].lengthMs) / 2 ? "HELD" : "MISSED") : NR, both ? `${s1(firsts[0].lengthMs)} and ${s1(firsts[1].lengthMs)}` : "a launch has no pause, or its pause did not end while watched");
    const ends = firsts.map((p, i) => (!p ? null : !p.open ? p.lengthMs <= NB6_MS : (finite(D[i].r.observedMs) && D[i].r.observedMs - p.startMs >= NB6_MS ? false : null)));
    row("NB6", "in both launches the pause ends within 45 s of its start", two && ends.every((e) => e !== null) ? (ends.every(Boolean) ? "HELD" : "MISSED") : (two && ends.some((e) => e === false) ? "MISSED" : NR), firsts.map((p, i) => `launch ${i + 1}: ${!p ? "no pause" : p.open ? "never ended while watched" : s1(p.lengthMs)}`).join("; "));
    const p6 = D.map((x) => ((x.r.rows || []).find((r) => r.id === "P6") || {}).state || NR);
    row("NB7", "in both launches the probe's P6 reading holds", two ? (p6.every((s) => s === "HELD") ? "HELD" : p6.some((s) => s === "MISSED") ? "MISSED" : NR) : NR, p6.map((s, i) => `launch ${i + 1}: P6 ${s}`).join("; "));
    return rows;
}

/** The registered words of 4.5, from the rows and the numbers (capitals). */
export function gapWords(recs, rows) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r])), D = (recs || []).map((r) => pauseReading(r));
    const secs = D.map((d) => (d.firstPause && !d.firstPause.open ? (d.firstPause.lengthMs / 1000).toFixed(1) : "N/A"));
    const anyGap = D.some((d) => d.gaps.length);
    const out = [];
    if (by.NB2 && by.NB2.state === "HELD" && by.NB4 && by.NB4.state === "HELD") out.push(`THE UNREAD STRETCH IS A PAUSE THE GAME LOGS ITSELF: ${secs[0]} S AND ${secs[1]} S IN THE TWO LAUNCHES`);
    else if (anyGap) out.push("A GAP IN THE BALL RECORDS THAT THE LOG'S OWN PAUSE LINES DO NOT EXPLAIN");
    else out.push("NO UNREAD STRETCH IN EITHER LAUNCH (THE 26 S DID NOT REPEAT)");
    const unp = D.filter((d) => d.firstUnpauseMs !== null);
    if (unp.length) out.push(unp.every((d) => d.firstActionMs === null || d.firstUnpauseMs < d.firstActionMs) ? "THE FIRST ACTION DATAGRAM CAME AFTER THE UNPAUSE (THE PRESSES DID NOT UNPAUSE IT)" : "THE FIRST ACTION DATAGRAM CAME BEFORE THE UNPAUSE");
    const steps = D.flatMap((d) => d.nudges);
    if (steps.length) { const ended = steps.filter((n) => n.followedBy); out.push(`STALL ENDED BY: ${ended.length ? (ended[0].kind === "window" ? "THE WINDOW TO THE FRONT" : "THE PAUSE ACTION") : "NEITHER"}`); }
    return out.join(". ");
}

/** The report lines of one launch: the pause intervals, the gaps and tail, the oddities, the registered press times, the conditional steps, and the log's size. */
export function formatGapReport(rec) {
    const d = pauseReading(rec), s1 = (ms) => (finite(ms) ? (ms / 1000).toFixed(2) + " s" : "n/a"), out = [];
    out.push(`  GAP READING: ${d.pausingLines} \`Pausing Game\`, ${d.unpausingLines} \`Unpausing Game\`, ${d.startupLines} \`Startup done\` line(s); oddities ${JSON.stringify(d.oddities)}; kept ${d.logKept} other line(s), dropped ${d.logDropped}`);
    out.push(`  PAUSES (probe clock, from the line read to the line read): ${d.pauses.length ? d.pauses.map((p) => (p.open ? `${s1(p.startMs)} to never (open while watched)` : `${s1(p.startMs)} to ${s1(p.endMs)} = ${s1(p.lengthMs)}${p.stampLengthMs !== null ? ` (the log's own stamps: ${s1(p.stampLengthMs)})` : ""}`)).join("; ") : "none"}`);
    out.push(`  BALL-RECORD GAPS of ${GAP_MIN_MS / 1000} s or more: ${d.explained.length ? d.explained.map((g) => `${s1(g.fromMs)} to ${s1(g.toMs)} = ${s1(g.gapMs)}, pausing line ${g.startDelta === null ? "none" : g.startDelta.toFixed(0) + " ms"}, unpausing line ${g.endDelta === null ? "none" : g.endDelta.toFixed(0) + " ms"}, ${g.explained ? "within 2 s of both" : "NOT within 2 s of both"}`).join("; ") : "none"}${d.tail ? `; TAIL ${s1(d.tail.gapMs)} from ${s1(d.tail.fromMs)} to the end of the watch at ${s1(d.tail.observedMs)}` : ""}`);
    out.push(`  ACTION DATAGRAMS (${d.actionTimes.length}): ${d.actionTimes.slice(0, 12).map((a) => `${a.action}${a.down ? "v" : "^"} ${s1(a.tMs)}`).join(", ")}${d.actionTimes.length > 12 ? ", ..." : ""}; first registered press ${s1(d.firstActionMs)}; first unpause ${s1(d.firstUnpauseMs)}`);
    if (d.nudges.length) out.push(`  CONDITIONAL STEPS: ${d.nudges.map((n) => `${n.kind} at ${s1(n.atMs)}${n.ok === false ? " (could not be done: " + (n.note || "") + ")" : ""} -> ${n.followedBy ? `followed by ${n.followedBy} after ${finite(n.afterMs) ? n.afterMs.toFixed(0) : "?"} ms` : "nothing followed"}`).join("; ")}`);
    else out.push("  CONDITIONAL STEPS: none (the launch was not stalled by the rule)");
    return out;
}

/** The lines of the log around the first pause: from 2 s before its first line to 5 s after the first ball record that follows the first gap (or after the pause's end, or its start when open), at most max. */
export function aroundPause(rec, { beforeMs = 2000, afterMs = 5000, max = 80 } = {}) {
    const d = pauseReading(rec), all = [...(rec.gameLines || []), ...(rec.log || [])].sort((a, b) => a.tMs - b.tMs);
    if (!d.firstPause) return { note: "no `Pausing Game` line: the first lines kept instead", lines: all.slice(0, 40).map((l) => `${(l.tMs / 1000).toFixed(3)} s  ${l.text}`) };
    const from = d.firstPause.startMs - beforeMs, end = d.gaps.length ? d.gaps[0].toMs : !d.firstPause.open ? d.firstPause.endMs : d.firstPause.startMs, to = end + afterMs;
    const sel = all.filter((l) => l.tMs >= from && l.tMs <= to), cut = sel.length > max;
    return { note: `${sel.length} line(s) from ${(from / 1000).toFixed(2)} s to ${(to / 1000).toFixed(2)} s${cut ? `; the first ${max} printed` : ""}`, lines: sel.slice(0, max).map((l) => `${(l.tMs / 1000).toFixed(3)} s  ${l.text}`) };
}

// ---- ROUND O (brain/VPX_PROBE_WIP.md section 6, registered at 80fa67216 before any of this code): THE WIZARD OFF. Round N's `gapRows` reads the FIRST pause of a launch, which in VPX's real log is one of two 0.02 s startup flickers
// (section 5.3); the readings below read the pause that FOLLOWS THE LAST `Startup done` line. Nothing above is changed: `gapRows` and the Round N rows are as scored.

/** The first registered press must be sent within this many ms of the launch for OB5 (the settle step no longer waits on a paused game). Mine, from the register's 30 s. */
export const FIRST_PRESS_MS = 30000;

/** The value of `SetupDone` under `[Frontend]` in an ini's text (section and key names case-insensitive), as the string written, or null when the key is not there. */
export function iniKeyKept(text) {
    let sec = "", out = null;
    for (const line of String(text ?? "").split(/\r?\n/)) {
        const h = /^\s*\[([^\]]*)\]\s*$/.exec(line);
        if (h) { sec = h[1].trim().toLowerCase(); continue; }
        const kv = /^\s*([^=;#\s][^=]*?)\s*=\s*(.*?)\s*$/.exec(line);
        if (kv && sec === "frontend" && kv[1].trim().toLowerCase() === "setupdone") out = kv[2];
    }
    return out;
}

/**
 * What the log and the ball records say about the game AFTER its startup (pure): the time of the last `Startup done` line, whether an `Unpausing Game` came at or after it, the first pause that BEGINS after it
 * (start, end or open, length; an open one counts as the watch's length from its start), and the longest silence between ball records from the first record that follows startup to the end of the watch
 * (a launch with no record after startup counts from the startup line). started is false when no `Startup done` line was read: the rows that need it say NOT READ.
 */
export function postStartup(rec) {
    const lines = Array.isArray(rec && rec.gameLines) ? rec.gameLines : [], balls = Array.isArray(rec && rec.balls) ? rec.balls : [], obs = rec && finite(rec.observedMs) ? rec.observedMs : null;
    const starts = lines.filter((l) => l.kind === "startup" && finite(l.tMs));
    if (!starts.length) return { started: false, startupMs: null, unpausedAfter: false, pause: null, pauseMs: null, firstBallMs: null, longestGapMs: null };
    const startupMs = Math.max(...starts.map((l) => l.tMs));
    const pause = pauseIntervals(lines).find((p) => p.startMs > startupMs) || null;
    const pauseMs = !pause ? 0 : pause.open ? (obs === null ? null : obs - pause.startMs) : pause.lengthMs;
    const after = balls.filter((b) => finite(b.tMs) && b.tMs >= startupMs), t = after.map((b) => b.tMs).sort((a, b) => a - b);
    let longest = null;
    if (t.length) { longest = 0; for (let i = 1; i < t.length; i++) longest = Math.max(longest, t[i] - t[i - 1]); if (obs !== null) longest = Math.max(longest, obs - t[t.length - 1]); }
    else if (obs !== null) longest = obs - startupMs;
    return { started: true, startupMs, unpausedAfter: lines.some((l) => l.kind === "unpausing" && finite(l.tMs) && l.tMs >= startupMs), pause, pauseMs, firstBallMs: t.length ? t[0] : null, longestGapMs: longest };
}

/**
 * The registered rows OB1 to OB8 over the launches of one read (recs: the records of the real launches, normally two). Each { id, text, state: HELD | MISSED | NOT READ, detail }. OB2 and OB3 need a `Startup done` line in
 * every launch (NOT READ otherwise); OB8 is Keith's own word and is never read here. READINGS, not assertions.
 */
export function wizardRows(recs) {
    const rows = [], NR = "NOT READ", two = Array.isArray(recs) && recs.length === 2;
    const row = (id, text, state, detail) => rows.push({ id, text, state, detail });
    const D = (recs || []).map((r) => ({ r, w: postStartup(r), p: pauseReading(r) }));
    const s1 = (ms) => (finite(ms) ? (ms / 1000).toFixed(1) + " s" : "n/a");
    const allStarted = two && D.every((x) => x.w.started);
    row("OB1", "in both real launches the log holds `Startup done` and an `Unpausing Game` after it (the game starts)", two ? (allStarted && D.every((x) => x.w.unpausedAfter) ? "HELD" : "MISSED") : NR,
        D.map((x, i) => `launch ${i + 1}: ${x.w.started ? `startup at ${s1(x.w.startupMs)}, unpaused after it: ${x.w.unpausedAfter}` : "no `Startup done` line"}`).join("; "));
    row("OB2", "in neither launch is there a pause after the last `Startup done` of 3 s or more (a pause open at the end of the watch counts as 3 s or more): the long pause is gone", allStarted ? (D.every((x) => !x.w.pause || (!x.w.pause.open && x.w.pause.lengthMs < GAP_MIN_MS)) ? "HELD" : "MISSED") : NR,
        D.map((x, i) => `launch ${i + 1}: ${!x.w.started ? "no startup line" : !x.w.pause ? "no pause after startup" : x.w.pause.open ? `a pause from ${s1(x.w.pause.startMs)}, OPEN to the end of the watch (${s1(x.w.pauseMs)})` : `a pause from ${s1(x.w.pause.startMs)} of ${s1(x.w.pause.lengthMs)}`}`).join("; "));
    row("OB3", "in neither launch is there a gap between consecutive ball records (the tail to the end of the watch included) of 3 s or more after the first record that follows `Startup done`", allStarted ? (D.every((x) => finite(x.w.longestGapMs) && x.w.longestGapMs < GAP_MIN_MS) ? "HELD" : "MISSED") : NR,
        D.map((x, i) => `launch ${i + 1}: longest silence after startup ${s1(x.w.longestGapMs)}`).join("; "));
    const p = (id) => D.map((x) => ((x.r.rows || []).find((r) => r.id === id) || {}).state || NR);
    const both = (arr) => (arr.length === 2 && arr.every((s) => s === "HELD") ? "HELD" : arr.some((s) => s === "MISSED") ? "MISSED" : NR);
    row("OB4", "in both launches the probe's P6 reading holds", two ? both(p("P6")) : NR, p("P6").map((s, i) => `launch ${i + 1}: P6 ${s}`).join("; "));
    const first = D.map((x) => (x.r.presses && finite(x.r.presses.firstMs) ? x.r.presses.firstMs : null));
    row("OB5", `in both launches the first registered action datagram goes out within ${FIRST_PRESS_MS / 1000} s of the launch`, two && first.every((v) => v !== null) ? (first.every((v) => v <= FIRST_PRESS_MS) ? "HELD" : "MISSED") : NR, first.map((v, i) => `launch ${i + 1}: first registered press ${s1(v)}`).join("; "));
    row("OB6", "in both launches the median round trip of up to five presses is 150 ms or less (P7)", two ? both(p("P7")) : NR, p("P7").map((s, i) => `launch ${i + 1}: P7 ${s}`).join("; "));
    row("OB7", "the conditional step (window to the front, then the `Pause` action) does not run in either launch", two ? (D.every((x) => x.p.nudges.length === 0) ? "HELD" : "MISSED") : NR, D.map((x, i) => `launch ${i + 1}: ${x.p.nudges.length} step(s)`).join("; "));
    row("OB8", "Keith says no welcome screen appeared in either launch (his words after the run)", NR, "scored by hand from Keith's words, never read by the gate");
    return rows;
}

/** The registered words of 6.5 (capitals), from the rows and the numbers; the ini sentence reads each launch's `iniAfter` ({ value }) when the record has one. */
export function wizardWords(recs, rows) {
    const by = Object.fromEntries(rows.map((r) => [r.id, r])), W = (recs || []).map((r) => postStartup(r)), out = [];
    const s1 = (ms) => (finite(ms) ? (ms / 1000).toFixed(1) : "N/A");
    if (W.length && W.some((w) => !w.started)) out.push("A LAUNCH DID NOT FINISH STARTING");
    else if (by.OB2 && by.OB3 && by.OB2.state === "HELD" && by.OB3.state === "HELD") out.push("THE LONG PAUSE WAS THE STARTUP WIZARD: NONE AFTER STARTUP WITH THE SETUP KEY SET");
    else if (by.OB2 && by.OB2.state === "MISSED") out.push(`A PAUSE AFTER STARTUP REMAINS WITH THE SETUP KEY SET: ${W.map((w) => s1(w.pauseMs)).join(" S AND ")} S (OPEN COUNTS AS THE WATCH'S LENGTH)`);
    else out.push(`A GAP IN THE BALL RECORDS AFTER STARTUP REMAINS WITH THE SETUP KEY SET: ${W.map((w) => s1(w.longestGapMs)).join(" S AND ")} S`);
    const kept = (recs || []).map((r) => (r && r.iniAfter && "value" in r.iniAfter ? r.iniAfter.value : undefined));
    if (kept.length && kept.every((v) => v === undefined)) out.push("THE INI WAS NOT READ AFTER THE LAUNCH");
    else if (kept.length) out.push(kept.every((v) => typeof v === "string") ? `THE KEY WAS KEPT: ${kept.join(" AND ")}` : "THE KEY WAS NOT IN THE INI AFTER THE LAUNCH");
    return out.join(". ");
}

/** The report lines of one launch for the Round O reading: the startup line, the pause after it, the longest silence, the first press, the steps and the key as VPX left it. */
export function formatWizardReport(rec) {
    const w = postStartup(rec), s = (ms) => (finite(ms) ? (ms / 1000).toFixed(2) + " s" : "n/a"), out = [];
    if (!w.started) { out.push("  WIZARD READING: no `Startup done` line was read in this launch"); return out; }
    out.push(`  WIZARD READING: startup done at ${s(w.startupMs)}; an unpause at or after it: ${w.unpausedAfter}; the pause that begins after it: ${!w.pause ? "none" : w.pause.open ? `from ${s(w.pause.startMs)}, OPEN to the end of the watch (${s(w.pauseMs)})` : `from ${s(w.pause.startMs)} to ${s(w.pause.endMs)} = ${s(w.pause.lengthMs)}`}; longest silence of the ball records after startup ${s(w.longestGapMs)}; first ball record after startup ${s(w.firstBallMs)}`);
    out.push(`  WIZARD READING: first registered press ${s(rec.presses && rec.presses.firstMs)}; conditional steps ${(rec.nudges || []).length}; the ini as VPX left it: Frontend.SetupDone = ${rec.iniAfter && "value" in rec.iniAfter ? JSON.stringify(rec.iniAfter.value) : "not read"}`);
    return out;
}
