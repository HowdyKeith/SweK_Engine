// WebGLEngine/brain/vpxLoopW.mjs -- UNNUMBERED (the version is chosen at ship time). ROUND W, the same brain flies on VPX again (brain/VPX_LOOP_W_WIP.md, registered at da004bbd6 before any of
// this code). PURE: it imports no Node built-in, starts nothing and opens nothing. The command is tools/ship/vpxLoopW.mjs; the gates are tools/ship/vpxLoopW-selfcheck.mjs (pure) and
// tools/ship/vpxLoopWRun-selfcheck.mjs (the stand-in, and VPX where it is installed).
//
// What is Round Q's to V's is IMPORTED, unchanged (the players and X, the escape's presses, the strike, the reference's balls, the sampler). What is new here is the register's section 1:
//   * THE KICK BY NUMBERED ASKS: ask n is the file `<our log>.kick.<n>`; our script looks for the number it waits for with FileExists and nothing else, goes to the next number on seeing it, calls
//     the table's own Gate_Hit (not for ask 0, the channel test) and writes `kick t= n= ok= err=`; if FileExists itself fails it writes one `kickerr` line;
//   * WHEN TO ASK: every ball outside the lane and under 50 VP/s for 3 s on end with one within 30 VP of Kicker1; again every 5 s;
//   * NO PULSE AND NO ESCAPE AT THE KICKER, and THE ESCAPE FIRST at the left flipper's base (289, 1753);
//   * GRAVITY FROM MOVING WINDOWS: Round U's measure over windows whose path is at least 0.5 of our units;
//   * the PowerShell text that puts VPX's own windows behind all others (behindScript: text only; the command runs it);
//   * the rows W0 to WT and the words.
//
// DECIDED WHILE BUILDING, before any run on VPX, and none of it moves a registered number:
//   * WK: an ask whose 3 s had not passed at the last record is not read (it is counted apart); a kick whose number was never asked, or came twice, is a miss.
//   * VBScript goes INTO an If block when its condition raises an error under On Error Resume Next, so the script reads FileExists into a variable first and looks at Err before it uses it.
//   * WC, WK and WF read the asks from 1 on for the kick; ask 0 is WC's alone.
"use strict";
import { PLAY, ALPHA, BOUNDS, SCALE, lowestBall, inLane, mannWhitney, median } from "./vpxLoop.mjs";
import { PULSE, patchLoopScriptS, recordOfS } from "./vpxLoopS.mjs";
import { SpeedFromPositions } from "./vpxLoopR.mjs";
import { parseOursLine } from "./vpxProbe.mjs";
import { KICKER } from "./vpxLoopT.mjs";
import { MEASURE, inPlay, speedsOf } from "./vpxLoopU.mjs";
import { X_BRAIN, PLAYERS_V, ESCAPE, ESCAPE_MS, nearerSide, REFERENCE_V, referenceSamplesV, measureV, wordOf, V1_WORDS } from "./vpxLoopV.mjs";
import { H_X } from "./pinball/pinballVariantX.mjs";

export const REGISTRATION_W = Object.freeze({ file: "brain/VPX_LOOP_W_WIP.md", commit: "da004bbd6", sha256: "ac84a33e70b75e9d741352a3bbf4750cc2ea9e2e00569adfc84055bacd00b060" });
export const PLAYERS_W = PLAYERS_V;
/** Section 1's kick. Speeds from positions in VP units a second; times in seconds of script clock, but the channel test's, which is the loop's clock. */
export const KICK_W = Object.freeze({ stillSpeed: 50, stillS: 3, nearKicker: 30, everyS: 5, answerWithinS: 3, freedSpeed: 50, freedWithinS: 2, checkEveryS: 1, channelMs: 10000 });
export const LEFT_BASE = Object.freeze({ x: 289, y: 1753, near: 30 });
export const MOVING_PATH = 0.5;   // of our units, a gravity window's least path
export const BEHIND = Object.freeze({ againMs: 5000, minPlayS: 60, medianGapMs: 25 });
export const BANDS_W = Object.freeze({ g: Object.freeze([32, 40]), ratio: Object.freeze([0.67, 1.5]), inside: 0.95, freedShare: 0.5 });
export const MIN_W = Object.freeze({ WK: 1, WF: 3, WE: 3, WG: 50, WP: 1000, WH: 30 });
export const FORECAST_W = Object.freeze({ W0: 90, WC: 85, WK: 80, WF: 75, WE: 60, WB: 75, WG: 75, WP: 45, WH: 35, WN: 60, W1: Object.freeze({ LONGER: 5, CANNOT: 35, SHORTER: 60 }), W2: 45, WT: 85 });
export const ROW_IDS_W = Object.freeze(["W0", "WC", "WK", "WF", "WE", "WB", "WG", "WP", "WH", "WN", "W1", "W2", "WT"]);
export const DEAF = "the kick channel is deaf";

export const atKicker = (b) => !!b && Math.hypot(b.x - KICKER.x, b.y - KICKER.y) <= KICK_W.nearKicker;
export const atLeftBase = (b) => !!b && Math.hypot(b.x - LEFT_BASE.x, b.y - LEFT_BASE.y) <= LEFT_BASE.near;

// ---- our script ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const q = (s) => String(s).replace(/"/g, '""');
/** Ask n's file, beside our log. */
export const askFileOf = (askBase, n) => `${askBase}.${n}`;
/** The kick check, VBScript, ASCII: once a second it looks for the file of the number it waits for. It reads no date and deletes nothing. No failure is silent. */
export function kickCodeW({ askBase }) {
    if (/[\r\n]/.test(askBase) || /[^\x20-\x7E]/.test(askBase)) throw new Error("vpxLoopW: the ask file path must be printable ASCII on one line");
    return [
        "' ---- SweK loop, round W (ours): the kick by numbered asks -- one kick per number, heard by FileExists alone; it calls the table's own Gate_Hit (not for ask 0, the channel test) ----",
        "Dim SwekNextLook, SwekAskN, SwekAskErrSaid",
        "Sub SwekKickCheck()",
        "    Dim seen, e, ok, n",
        "    If IsEmpty(SwekNextLook) Then SwekNextLook = 0",
        "    If IsEmpty(SwekAskN) Then SwekAskN = 0",
        `    If Timer < SwekNextLook And SwekNextLook - Timer < ${KICK_W.checkEveryS * 2} Then Exit Sub`,
        `    SwekNextLook = Timer + ${KICK_W.checkEveryS}`,
        "    seen = False",
        "    On Error Resume Next",
        "    Err.Clear",
        "    If IsEmpty(SwekFso) Then Set SwekFso = CreateObject(\"Scripting.FileSystemObject\")",
        `    seen = SwekFso.FileExists("${q(askBase)}." & SwekAskN)`,
        "    e = Err.Number",
        "    Err.Clear",
        "    On Error Goto 0",
        "    If e <> 0 Then",
        "        If IsEmpty(SwekAskErrSaid) Then",
        "            SwekAskErrSaid = 1",
        "            SwekOut \"kickerr t=\" & SwekF(Timer) & \" n=\" & SwekAskN & \" err=\" & e",
        "        End If",
        "        Exit Sub",
        "    End If",
        "    If Not seen Then Exit Sub",
        "    n = SwekAskN",
        "    SwekAskN = n + 1",
        "    ok = 1",
        "    If n > 0 Then",
        "        On Error Resume Next",
        "        Err.Clear",
        "        Gate_Hit",
        "        e = Err.Number",
        "        Err.Clear",
        "        On Error Goto 0",
        "        If e <> 0 Then ok = 0",
        "    End If",
        "    SwekOut \"kick t=\" & SwekF(Timer) & \" n=\" & n & \" ok=\" & ok & \" err=\" & e",
        "End Sub",
        "",
    ].join("\r\n");
}
/** Round S's patch, then the kick check called right after the SwekTick call and its sub appended. { text, hooked, why }. */
export function patchLoopScriptW(scriptText, { logFile, askBase }) {
    const p = patchLoopScriptS(scriptText, { logFile });
    if (p.why) return p;
    const eol = p.text.includes("\r\n") ? "\r\n" : "\n", call = eol + "    SwekTick" + eol;
    const at = p.text.indexOf(call);
    if (at < 0 || p.text.indexOf(call, at + 1) >= 0) return { ...p, why: "the SwekTick call not found once in the patched text" };
    const text = p.text.slice(0, at) + call + "    SwekKickCheck" + eol + p.text.slice(at + call.length);
    return { ...p, text: text + (text.endsWith(eol) ? "" : eol) + kickCodeW({ askBase }).replace(/\r\n/g, eol) };
}
/** A parsed line -> Round S's record, or { kind: "kick", t, n, ok, err }, or { kind: "kickerr", t, n, err }. A kick or kickerr without its number is null. */
export function recordOfW(p) {
    if (p && (p.kind === "kick" || p.kind === "kickerr")) {
        if (!Number.isFinite(p.t) || !Number.isInteger(p.n) || p.n < 0) return null;
        const err = Number.isFinite(p.err) ? p.err : null;
        return p.kind === "kick" ? { kind: "kick", t: p.t, n: p.n, ok: p.ok === 1 || p.ok === 0 ? p.ok : null, err } : { kind: "kickerr", t: p.t, n: p.n, err };
    }
    return recordOfS(p);
}
export const lineRecordW = (line) => recordOfW(parseOursLine(line));

// ---- the window -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * PowerShell for `-Command`, with no double quote in it: every visible top-level window of process pid (and of no other) goes to the bottom of the order, not activated, moved, sized or minimized.
 * It prints one line: `BEHIND windows=<n> moved=<n> front=<0|1>` (front: the foreground window is still that process's, read after). SetWindowPos flags: NOSIZE 1, NOMOVE 2, NOACTIVATE 16.
 */
export function behindScript(pid) {
    if (!Number.isInteger(pid) || pid <= 0) throw new Error("vpxLoopW: a window helper needs a process id");
    const cs = [
        "using System; using System.Runtime.InteropServices;",
        "public static class SwekBehind {",
        "  delegate bool EnumProc(IntPtr h, IntPtr l);",
        "  [DllImport(~user32.dll~)] static extern bool EnumWindows(EnumProc e, IntPtr l);",
        "  [DllImport(~user32.dll~)] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);",
        "  [DllImport(~user32.dll~)] static extern bool IsWindowVisible(IntPtr h);",
        "  [DllImport(~user32.dll~)] static extern IntPtr GetForegroundWindow();",
        "  [DllImport(~user32.dll~)] static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);",
        "  public static string Run(uint pid) {",
        "    int n = 0, moved = 0;",
        "    EnumWindows(delegate(IntPtr h, IntPtr l) { uint p; GetWindowThreadProcessId(h, out p); if (p == pid && IsWindowVisible(h)) { n++; if (SetWindowPos(h, new IntPtr(1), 0, 0, 0, 0, 19)) moved++; } return true; }, IntPtr.Zero);",
        "    uint f; GetWindowThreadProcessId(GetForegroundWindow(), out f);",
        "    return ~BEHIND windows=~ + n + ~ moved=~ + moved + ~ front=~ + (f == pid ? 1 : 0);",
        "  }",
        "}",
    ].join(" ");
    return `$ErrorActionPreference='Stop'; Add-Type -TypeDefinition ('${cs}'.Replace('~',[string][char]34)); [SwekBehind]::Run(${pid})`;
}
/** The helper's line -> { windows, moved, front } or null. */
export function behindRead(text) {
    const m = /BEHIND windows=(\d+) moved=(\d+) front=([01])/.exec(String(text || ""));
    return m ? { windows: Number(m[1]), moved: Number(m[2]), front: Number(m[3]) } : null;
}
/** Put behind: at least one window, and every one moved. */
export const wasPutBehind = (r) => !!r && r.windows >= 1 && r.moved === r.windows;

// ---- the kick rule ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Round T's rule with round W's numbers. step(rec) -> the ask (with its number, from 1) when one is due now, else null. onKick(rec) records a kick line of number 1 or more. */
export class KickRuleW {
    constructor() { this.speeds = []; this.lastN = null; this.stillSince = null; this.lastAskT = null; this.asks = []; this.kicks = []; this.pending = null; this.lastT = null; }
    step(rec) {
        const t = rec.t, bs = rec.balls; this.lastT = t;
        if (bs.length !== this.lastN) { this.speeds = bs.map(() => new SpeedFromPositions()); this.lastN = bs.length; this.stillSince = null; }
        const sps = bs.map((b, i) => this.speeds[i].push(t, b.x, b.y));
        if (this.pending) {
            const k = this.pending;
            if (sps.some((s) => s !== null && s > KICK_W.freedSpeed)) { k.freed = true; this.pending = null; }
            else if (t - k.t > KICK_W.freedWithinS) { k.freed = bs.length ? false : null; this.pending = null; }
        }
        if (!bs.length || bs.some((b) => inLane(b))) { this.stillSince = null; return null; }
        if (sps.some((s) => s === null)) return null;
        if (sps.some((s) => s >= KICK_W.stillSpeed)) { this.stillSince = null; return null; }
        if (this.stillSince === null) { this.stillSince = t; return null; }
        if (t - this.stillSince < KICK_W.stillS) return null;
        if (!bs.some((b) => atKicker(b))) return null;
        if (this.lastAskT !== null && t - this.lastAskT < KICK_W.everyS) return null;
        this.lastAskT = t;
        const a = { n: this.asks.length + 1, t, balls: bs.map((b) => [Math.round(b.x), Math.round(b.y)]) };
        this.asks.push(a);
        return a;
    }
    onKick(r) {
        const k = { t: r.t, n: r.n, ok: r.ok, err: r.err, freed: null };
        if (this.pending) this.pending.freed = null;
        this.pending = k;
        this.kicks.push(k);
        return k;
    }
}
/** WK's read, by number: { read (asks whose 3 s had passed by lastT, or that were answered), answered (once, within 3 s, ok=1), notYet, stray (kicks never asked for), twice, ok }. */
export function asksAnswered(asks, kicks, lastT = Infinity) {
    let read = 0, answered = 0, notYet = 0, twice = 0;
    for (const a of asks) {
        const ks = kicks.filter((k) => k.n === a.n);
        if (!ks.length && lastT - a.t <= KICK_W.answerWithinS) { notYet++; continue; }
        read++;
        if (ks.length > 1) twice++;
        if (ks.length === 1 && ks[0].ok === 1 && ks[0].t - a.t >= -1e-9 && ks[0].t - a.t <= KICK_W.answerWithinS) answered++;
    }
    const stray = kicks.filter((k) => !asks.some((a) => a.n === k.n)).length;
    return { read, answered, notYet, stray, twice, ok: answered === read && stray === 0 };
}

// ---- the dead spots -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * Round V's rule (Round S's pulse at 5 s still and every 5 s; two attempts in a row there READ as failed, then an escape) with round W's two changes: nothing while the lowest ball lies within 30 VP of
 * the kicker, and at the left flipper's base an escape from the first attempt on. step(rec, state) -> null, or the attempt: { kind: "pulse" | "escape", side, t, x, y, state, freed }.
 */
export class DeadSpotRuleW {
    constructor() { this.speed = new SpeedFromPositions(); this.lastN = null; this.stillSince = null; this.lastT = null; this.pending = null; this.attempts = []; }
    escapeDue(b) {
        if (atLeftBase(b)) return true;
        const n = this.attempts.length; if (n < ESCAPE.afterFails) return false;
        const last = this.attempts.slice(n - ESCAPE.afterFails);
        if (!last.every((a) => a.freed === false)) return false;
        for (let i = 1; i < last.length; i++) if (Math.hypot(last[i].x - last[i - 1].x, last[i].y - last[i - 1].y) > ESCAPE.nearVp) return false;
        const z = last[last.length - 1];
        return Math.hypot(b.x - z.x, b.y - z.y) <= ESCAPE.nearVp;
    }
    step(rec, state) {
        const t = rec.t, b = lowestBall(rec.balls);
        if (rec.balls.length !== this.lastN) { this.speed.reset(); this.lastN = rec.balls.length; }
        const sp = b ? this.speed.push(t, b.x, b.y) : null, p = this.pending;
        if (p) {
            const esc = p.kind === "escape", from = esc ? p.t + ESCAPE_MS / 1000 : p.t;   // an escape is read from its end, a pulse from its start
            if ((!esc || t > from) && sp !== null && sp > PULSE.freedSpeed) { p.freed = true; this.pending = null; }
            else if (t - from > PULSE.freedWithinS) { p.freed = b ? false : null; this.pending = null; }
        }
        if (!b || inLane(b) || atKicker(b)) { this.stillSince = null; return null; }
        if (sp === null) return null;
        if (sp >= PULSE.stillSpeed) { this.stillSince = null; return null; }
        if (this.stillSince === null) { this.stillSince = t; return null; }
        if (t - this.stillSince < PULSE.stillS) return null;
        if (this.lastT !== null && t - this.lastT < PULSE.everyS) return null;
        this.lastT = t; this.stillSince = t;
        const escape = this.escapeDue(b);
        const a = { kind: escape ? "escape" : "pulse", side: escape ? nearerSide(b.x, b.y) : null, t, x: Math.round(b.x), y: Math.round(b.y), state, freed: null };
        this.pending = a;   // an attempt not read when the next one comes stays null: not read
        this.attempts.push(a);
        return a;
    }
    get escapes() { return this.attempts.filter((a) => a.kind === "escape"); }
    get pulses() { return this.attempts.filter((a) => a.kind === "pulse"); }
}

// ---- the measures ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Round U's gravity over windows whose path (the sum of the steps between samples) is at least minPath: { g (median of -2c), kept, windows (long enough), still (left out) }. At minPath 0 it is Round U's. */
export function gravityMovingOf(samples, minPath = MOVING_PATH) {
    const gs = [];
    let windows = 0, still = 0, w = [];
    const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const close = () => {
        if (w.length >= MEASURE.minWindowSamples) {
            let path = 0; for (let i = 1; i < w.length; i++) path += Math.hypot(w[i].x - w[i - 1].x, w[i].y - w[i - 1].y);
            if (path < minPath) still++;
            else {
                windows++;
                const tm = (w[0].t + w[w.length - 1].t) / 2;
                let S0 = 0, S1 = 0, S2 = 0, S3 = 0, S4 = 0, Y0 = 0, Y1 = 0, Y2 = 0;
                for (const s of w) { const u = s.t - tm, u2 = u * u; S0++; S1 += u; S2 += u2; S3 += u2 * u; S4 += u2 * u2; Y0 += s.y; Y1 += s.y * u; Y2 += s.y * u2; }
                const D = det([[S0, S1, S2], [S1, S2, S3], [S2, S3, S4]]);
                if (Math.abs(D) > 1e-18) {
                    const a = det([[Y0, S1, S2], [Y1, S2, S3], [Y2, S3, S4]]) / D, b = det([[S0, Y0, S2], [S1, Y1, S3], [S2, Y2, S4]]) / D, c = det([[S0, S1, Y0], [S1, S2, Y1], [S2, S3, Y2]]) / D;
                    let ss = 0; for (const s of w) { const u = s.t - tm, r = s.y - (a + b * u + c * u * u); ss += r * r; }
                    if (Math.sqrt(ss / w.length) <= MEASURE.rms) gs.push(-2 * c);
                }
            }
        }
        w = [];
    };
    for (const s of samples) {
        const ok = inPlay(s) && s.y >= MEASURE.yLo && s.y <= MEASURE.yHi;
        if (!ok || (w.length && s.seg !== w[0].seg)) { w = []; if (!ok) continue; }
        w.push(s);
        if (s.t - w[0].t >= MEASURE.windowS - 1e-9) close();
    }
    return { g: gs.length ? median(gs) : null, kept: gs.length, windows, still };
}
/** Seconds each player's ball spent in play under 50 VP/s (from one sample to the next in the same segment). */
export function stillSecondsOf(samples, sp = speedsOf(samples)) {
    const out = Object.fromEntries(PLAYERS_W.map((p) => [p, 0])), slow = PULSE.stillSpeed * SCALE;
    for (let i = 1; i < samples.length; i++) { const s = samples[i], h = samples[i - 1]; if (s.seg === h.seg && s.p && s.p === h.p && inPlay(s) && sp[i] && sp[i].v < slow) out[s.p] += s.t - h.t; }
    for (const p of PLAYERS_W) out[p] = Math.round(out[p] * 10) / 10;
    return out;
}
const r4 = (v) => (Number.isFinite(v) ? Math.round(v * 1e4) / 1e4 : null);
/** Round V's measures with gravity from moving windows; Round U's own gravity kept beside it as gravityU. */
export function measureW(samples, pivotsOf) {
    const m = measureV(samples, pivotsOf), g = gravityMovingOf(samples);
    return { ...m, gravityU: m.gravity, gravity: { g: r4(g.g), kept: g.kept, windows: g.windows, still: g.still } };
}
let refCache = null;
/** The VX reference's measures (Round V's balls; worked out once a process, handed out as a fresh copy). */
export function referenceMeasuresW() {
    if (!refCache) { const { samples, pivots } = referenceSamplesV(REFERENCE_V); refCache = JSON.stringify(measureW(samples, (seg) => pivots[seg])); }
    return JSON.parse(refCache);
}
/** Rescues per player: every kick, pulse and escape that came while the player's ball was in play, and how many were read as freeing it. */
export function rescuesOf(rec) {
    const out = Object.fromEntries(PLAYERS_W.map((p) => [p, { kicks: 0, kicksFreed: 0, pulses: 0, pulsesFreed: 0, escapes: 0, escapesFreed: 0 }]));
    for (const [key, list] of [["kicks", rec.kicks], ["pulses", rec.pulses], ["escapes", rec.escapes]]) for (const a of list || []) if (out[a.player]) { out[a.player][key]++; if (a.freed === true) out[a.player][key + "Freed"]++; }
    return out;
}

// ---- the rows ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const inBand = (v, [lo, hi]) => Number.isFinite(v) && v >= lo && v <= hi;
const ratio = (a, b) => (Number.isFinite(a) && Number.isFinite(b) && b > 0 ? a / b : null);
const countedOf = (rec) => (rec.balls || []).filter((b) => b.end === "drain" || b.end === "limit");
/** rec: the command's record with channel, asks, kicks, escapes, behind, measures (VPX's) and reference (VX's). The rows W0 to WT. */
export function scoreRowsW(rec, B = BOUNDS) {
    const rows = [], row = (id, status, read, extra = {}) => rows.push({ id, status, read, forecast: FORECAST_W[id], ...extra });
    const awake = !!rec.startup && Number.isFinite(rec.startup.unpauseMs) && Number.isFinite(rec.startup.startupDoneMs) && rec.startup.unpauseMs >= rec.startup.startupDoneMs && rec.startup.unpauseMs <= B.unpauseS * 1000;
    const tickMed = median(rec.tickGapsMs || []);
    const w0 = awake && Number.isFinite(tickMed) && tickMed <= B.medianTickMs;
    row("W0", w0 ? "HELD" : "MISSED", `unpause ${rec.startup && Number.isFinite(rec.startup.unpauseMs) ? (rec.startup.unpauseMs / 1000).toFixed(1) + " s" : "never"}; median tick ${Number.isFinite(tickMed) ? tickMed.toFixed(1) + " ms" : "none"}`);
    const ch = rec.channel || {}, chMs = Number.isFinite(ch.answeredMs) && Number.isFinite(ch.sentMs) ? ch.answeredMs - ch.sentMs : null, heard = chMs !== null && chMs <= KICK_W.channelMs;
    const errs = (rec.kickErrs || []).length ? `; kickerr ${rec.kickErrs.map((e) => `n=${e.n} err=${e.err}`).join(", ")}` : "";
    const rest = ["WK", "WF", "WE", "WB", "WG", "WP", "WH", "WN", "W1", "W2"];
    if (!w0) { for (const id of ["WC", ...rest]) row(id, "NOT READ", "W0 missed"); }
    else {
        row("WC", !Number.isFinite(ch.sentMs) ? "NOT READ" : heard ? "HELD" : "MISSED", `ask 0 ${!Number.isFinite(ch.sentMs) ? "never written" : chMs === null ? `not answered in ${KICK_W.channelMs / 1000} s` : `answered in ${(chMs / 1000).toFixed(2)} s`}${errs}`);
        if (!heard) { for (const id of rest) row(id, "NOT READ", Number.isFinite(ch.sentMs) ? "WC missed" : "WC not read"); }
        else {
            const asks = rec.asks || [], kicks = rec.kicks || [], m = asksAnswered(asks, kicks, Number.isFinite(rec.lastT) ? rec.lastT : Infinity);
            row("WK", m.read < MIN_W.WK && !m.stray ? "NOT READ" : m.ok ? "HELD" : "MISSED", `${m.answered} of ${m.read} asks answered once within ${KICK_W.answerWithinS} s with ok=1 (${m.twice} answered twice, ${m.stray} kicks never asked for, ${m.notYet} asks not yet due at the end)${errs}`);
            const kr = kicks.filter((k) => k.freed === true || k.freed === false), kf = kr.filter((k) => k.freed === true).length;
            row("WF", kr.length < MIN_W.WF ? "NOT READ" : kf >= BANDS_W.freedShare * kr.length ? "HELD" : "MISSED", `${kf} of ${kr.length} kicks read freed the table within ${KICK_W.freedWithinS} s (${kicks.length} in all; minimum ${MIN_W.WF})`);
            const eb = (rec.escapes || []).filter((e) => atLeftBase(e)), er = eb.filter((e) => e.freed === true || e.freed === false), ef = er.filter((e) => e.freed === true).length;
            row("WE", er.length < MIN_W.WE ? "NOT READ" : ef >= BANDS_W.freedShare * er.length ? "HELD" : "MISSED", `${ef} of ${er.length} escapes read at the left base freed the ball within ${ESCAPE.freedWithinS} s (${eb.length} there, ${(rec.escapes || []).length} in all; minimum ${MIN_W.WE})`);
            const bh = rec.behind;
            if (!bh || !(bh.tries || []).length) row("WB", "NOT READ", "the windows were not asked to go behind (not Windows)");
            else if (!Number.isFinite(bh.sinceMs)) row("WB", "MISSED", `the windows were not put behind: ${bh.tries.map((x) => (x.read ? `${x.read.moved} of ${x.read.windows} moved` : x.err || "no answer")).join("; ")}`);
            else {
                const pauses = (rec.gameLines || []).filter((g) => g.kind === "pausing" && g.tMs > bh.sinceMs).length;
                row("WB", !(bh.playS >= BEHIND.minPlayS) ? "NOT READ" : Number.isFinite(bh.medianGapMs) && bh.medianGapMs <= BEHIND.medianGapMs && pauses === 0 ? "HELD" : "MISSED", `behind from ${(bh.sinceMs / 1000).toFixed(1)} s; median record gap ${Number.isFinite(bh.medianGapMs) ? bh.medianGapMs.toFixed(1) + " ms" : "none"} over ${Number.isFinite(bh.playS) ? bh.playS.toFixed(0) : "?"} s after it; ${pauses} pauses after it`);
            }
            const M = rec.measures, F = rec.reference;
            if (!M || !F) { for (const id of ["WG", "WP", "WH"]) row(id, "NOT READ", "no measures"); }
            else {
                const g = M.gravity.g;
                row("WG", M.gravity.kept < MIN_W.WG ? "NOT READ" : inBand(g, BANDS_W.g) ? "HELD" : "MISSED", `VPX ${Number.isFinite(g) ? g.toFixed(2) : "none"} units/s^2 from ${M.gravity.kept} of ${M.gravity.windows} moving windows (${M.gravity.still} still ones left out), against ${BANDS_W.g.join(" to ")} (minimum ${MIN_W.WG})`);
                row("WP", M.place.n < MIN_W.WP ? "NOT READ" : Number.isFinite(M.place.inside) && M.place.inside >= BANDS_W.inside ? "HELD" : "MISSED", `${Number.isFinite(M.place.inside) ? (100 * M.place.inside).toFixed(1) : "?"} percent of ${M.place.n} samples in play inside VX's playfield (x 0 to 20, y 0 to ${H_X}; minimum ${MIN_W.WP})`);
                const rh = ratio(M.strike.median, F.strike.median);
                row("WH", M.strike.n < MIN_W.WH || rh === null ? "NOT READ" : inBand(rh, BANDS_W.ratio) ? "HELD" : "MISSED", `after-strike speed VPX ${M.strike.median} / VX ${F.strike.median} = ${rh === null ? "none" : rh.toFixed(3)}; ${M.strike.n} strikes of ${M.strike.rises} rises by SCRIPTED (minimum ${MIN_W.WH})`);
            }
            const counted = countedOf(rec), by = Object.fromEntries(PLAYERS_W.map((p) => [p, counted.filter((b) => b.player === p).map((b) => b.inPlayS)])), nMin = Math.min(...PLAYERS_W.map((p) => by[p].length));
            row("WN", nMin >= PLAY.minPerPlayer ? "HELD" : "MISSED", PLAYERS_W.map((p) => `${p} ${by[p].length}`).join(", ") + `; ended: ${rec.ended}`);
            if (nMin < PLAY.minPerPlayer) { row("W1", "NOT READ", "WN missed"); row("W2", "NOT READ", "WN missed"); }
            else {
                const q1 = mannWhitney(by.X, by.SCRIPTED), w = wordOf(q1), q2 = mannWhitney(by.X, by.NONE);
                row("W1", w, `X against SCRIPTED p ${q1.p.toExponential(3)} (${q1.method}), mean ranks ${q1.meanRankA.toFixed(1)} / ${q1.meanRankB.toFixed(1)}; medians ${PLAYERS_W.map((p) => `${p} ${median(by[p]).toFixed(2)} s`).join(", ")}`, { word: w });
                row("W2", wordOf(q2) === "LONGER" ? "HELD" : "MISSED", `X against NONE p ${q2.p.toExponential(3)} (${q2.method}), mean ranks ${q2.meanRankA.toFixed(1)} / ${q2.meanRankB.toFixed(1)}: ${wordOf(q2)}`);
            }
        }
    }
    row("WT", Number.isFinite(rec.jobSeconds) && rec.jobSeconds <= B.jobS ? "HELD" : "MISSED", `${Number.isFinite(rec.jobSeconds) ? rec.jobSeconds.toFixed(0) : "?"} s against ${B.jobS}`);
    return rows;
}
/** The words, in the register's order. */
export function wordsW(rows, rec = {}) {
    const get = (id) => rows.find((r) => r.id === id) || {};
    if (get("W0").status !== "HELD") return "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE";
    if (get("WC").status !== "HELD") return "OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED";
    if (get("WN").status !== "HELD") return `TOO FEW BALLS WERE PLAYED TO ASK (${PLAYERS_W.map((p) => `${p} ${countedOf(rec).filter((b) => b.player === p).length}`).join(", ")} per player; ended: ${rec.ended || "unknown"})`;
    return V1_WORDS[get("W1").word];
}
export { X_BRAIN, V1_WORDS as W1_WORDS };
