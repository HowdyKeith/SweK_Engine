// WebGLEngine/brain/vpxLoopT.mjs -- UNNUMBERED (the version is chosen at ship time). ROUND T, the trained brain plays Visual Pinball X, fourth try (brain/VPX_LOOP_T_WIP.md, registered at
// c9d1c17d5 before any of this code). PURE: it imports no Node built-in, starts nothing and opens nothing. The command is tools/ship/vpxLoopT.mjs; the gates are tools/ship/vpxLoopT-selfcheck.mjs
// (pure) and tools/ship/vpxLoopTRun-selfcheck.mjs (the stand-in, and VPX where it is installed).
//
// What is Round Q's, R's or S's is IMPORTED, unchanged. What is new here is what the register's section 1 changes, and nothing else:
//   * THE KICKER LET GO AS THE TABLE LETS IT GO: every ball outside the lane, each under 50 VP units a second, for 20 s, and one within 30 VP units of Kicker1's centre -> the loop asks, and our
//     script calls the table's OWN Gate_Hit (the table's release of Kicker1), then writes a `kick t=... ok=` line. At most one ask every 20 s. Freed: some ball above 50 within 2 s of the line.
//   * our script: Round S's copy with one more sub, SwekKickCheck, called after SwekTick, that looks for the ask file once a second of script clock.
//   * every ball recorded: the trace's points carry every ball; the command keeps every ball's position at each pulse and each ask.
//   * the rows T0 to TT: TD counts only pulses with the lowest ball more than 30 VP units from Kicker1; TK is the kick's row.
"use strict";
import { PLAYERS, PLAY, ALPHA, BOUNDS, Q1_WORDS, lowestBall, inLane, mannWhitney, median } from "./vpxLoop.mjs";
import { parseOursLine } from "./vpxProbe.mjs";
import { SpeedFromPositions, flippersDead, ROWS, RULES } from "./vpxLoopR.mjs";
import { patchLoopScriptS, recordOfS, PULSE } from "./vpxLoopS.mjs";

export const REGISTRATION_T = Object.freeze({ file: "brain/VPX_LOOP_T_WIP.md", commit: "c9d1c17d5", sha256: "917cb772c63a438cd63bda8ac99813bebfc91b7e2103bf91ed44115b56bb94f6" });
/** Kicker1 as the example table's parts say (VP units). */
export const KICKER = Object.freeze({ x: 448.67, y: 959.02 });
/** Section 1's kick. Speeds from positions in VP units a second; times in seconds of script clock. */
export const KICK = Object.freeze({ stillSpeed: 50, stillS: 20, nearKicker: 30, everyS: 20, freedSpeed: 50, freedWithinS: 2, checkEveryS: 1 });
/** Section 2's minimums, shares and forecasts. */
export const MIN_T = Object.freeze({ TF: 10, TL: 10, TM: 20, TD: 5, TK: 3 });
export const SHARE_T = Object.freeze({ TD: 0.5, TK: 0.5 });
export const FORECAST_T = Object.freeze({ T0: 90, TF: 90, TL: 90, TM: 85, TD: 55, TK: 70, TN: 60, TS: 55, T1: Object.freeze({ LONGER: 10, CANNOT: 60, SHORTER: 30 }), T2: 40, TT: 85 });
export const ROW_IDS_T = Object.freeze(["T0", "TF", "TL", "TM", "TD", "TK", "TN", "TS", "T1", "T2", "TT"]);

export const nearKicker = (x, y) => Math.hypot(x - KICKER.x, y - KICKER.y) <= KICK.nearKicker;

// ---- our script: Round S's copy, and the kick check ------------------------------------------------------------------------------------------------------------------------------------------
const q = (s) => String(s).replace(/"/g, '""');
/** The kick check, VBScript, ASCII: once a second of script clock it looks for the ask file; if it is there, deletes it, calls the table's own Gate_Hit and writes the kick line. */
export function kickCode({ askFile }) {
    if (/[\r\n]/.test(askFile) || /[^\x20-\x7E]/.test(askFile)) throw new Error("vpxLoopT: the ask file path must be printable ASCII on one line");
    const a = q(askFile);
    return [
        "' ---- SweK loop, round T (ours): the kicker let go as the table lets it go -- it calls the table's own Gate_Hit ----",
        "Dim SwekNextAsk",
        "Sub SwekKickCheck()",
        "    Dim ok",
        "    If IsEmpty(SwekNextAsk) Then SwekNextAsk = 0",
        `    If Timer < SwekNextAsk And SwekNextAsk - Timer < ${KICK.checkEveryS * 2} Then Exit Sub`,
        `    SwekNextAsk = Timer + ${KICK.checkEveryS}`,
        "    On Error Resume Next",
        "    If IsEmpty(SwekFso) Then Set SwekFso = CreateObject(\"Scripting.FileSystemObject\")",
        `    If Not SwekFso.FileExists("${a}") Then`,
        "        Err.Clear",
        "        On Error Goto 0",
        "        Exit Sub",
        "    End If",
        `    SwekFso.DeleteFile "${a}"`,
        "    Err.Clear",
        "    ok = 1",
        "    Gate_Hit",
        "    If Err.Number <> 0 Then ok = 0",
        "    Err.Clear",
        "    On Error Goto 0",
        "    SwekOut \"kick t=\" & SwekF(Timer) & \" ok=\" & ok",
        "End Sub",
        "",
    ].join("\r\n");
}
/** Round S's patch, then the kick check called right after the SwekTick call and its sub appended. { text, hooked, why }. */
export function patchLoopScriptT(scriptText, { logFile, askFile }) {
    const p = patchLoopScriptS(scriptText, { logFile });
    if (p.why) return p;
    const eol = p.text.includes("\r\n") ? "\r\n" : "\n", call = eol + "    SwekTick" + eol;
    const at = p.text.indexOf(call);
    if (at < 0 || p.text.indexOf(call, at + 1) >= 0) return { ...p, why: "the SwekTick call not found once in the patched text" };
    const text = p.text.slice(0, at) + call + "    SwekKickCheck" + eol + p.text.slice(at + call.length);
    return { ...p, text: text + (text.endsWith(eol) ? "" : eol) + kickCode({ askFile }).replace(/\r\n/g, eol) };
}
/** A parsed line -> Round S's record, or { kind: "kick", t, ok: 1 | 0 | null }. */
export function recordOfT(p) {
    if (p && p.kind === "kick") return Number.isFinite(p.t) ? { kind: "kick", t: p.t, ok: p.ok === 1 || p.ok === 0 ? p.ok : null } : null;
    return recordOfS(p);
}
export const lineRecordT = (line) => recordOfT(parseOursLine(line));

// ---- the kick rule ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * Fed every record in play (any state of the ball). step(rec) -> true when an ask is due now (the command writes the ask file). onKick(t, ok) records a kick line.
 *   asks: { t, balls: [[x, y], ...] } (every ball, whole VP units); kicks: { t, ok, freed: true | false | null }.
 * Each ball has its own speed from positions, by its place in the record; when the number of balls changes every history is emptied.
 */
export class KickRule {
    constructor() { this.speeds = []; this.lastN = null; this.stillSince = null; this.lastAskT = null; this.asks = []; this.kicks = []; this.pending = null; }
    step(rec) {
        const t = rec.t, bs = rec.balls;
        if (bs.length !== this.lastN) { this.speeds = bs.map(() => new SpeedFromPositions()); this.lastN = bs.length; this.stillSince = null; }
        const sps = bs.map((b, i) => this.speeds[i].push(t, b.x, b.y));
        if (this.pending) {
            const k = this.pending;
            if (sps.some((s) => s !== null && s > KICK.freedSpeed)) { k.freed = true; this.pending = null; }
            else if (t - k.t > KICK.freedWithinS) { k.freed = bs.length ? false : null; this.pending = null; }
        }
        if (!bs.length || bs.some((b) => inLane(b))) { this.stillSince = null; return false; }
        if (sps.some((s) => s === null)) return false;
        if (sps.some((s) => s >= KICK.stillSpeed)) { this.stillSince = null; return false; }
        if (this.stillSince === null) { this.stillSince = t; return false; }
        if (t - this.stillSince < KICK.stillS) return false;
        if (!bs.some((b) => nearKicker(b.x, b.y))) return false;
        if (this.lastAskT !== null && t - this.lastAskT < KICK.everyS) return false;
        this.lastAskT = t; this.stillSince = t;
        this.asks.push({ t, balls: bs.map((b) => [Math.round(b.x), Math.round(b.y)]) });
        return true;
    }
    onKick(t, ok) {
        const k = { t, ok, freed: null };
        if (this.pending) this.pending.freed = null;
        this.pending = k;
        this.kicks.push(k);
        return k;
    }
}

/** The trace with every ball: one point a second of script clock -> [t, X, Y, n, state, [[x, y], ...]] (X, Y the lowest ball, whole VP units). */
export class TraceT {
    constructor() { this.points = []; this.nextT = null; }
    push(rec, state) {
        if (this.nextT !== null && rec.t < this.nextT) return;
        this.nextT = (this.nextT === null ? rec.t : this.nextT) + RULES.traceEveryS;
        const b = lowestBall(rec.balls);
        this.points.push([Math.round(rec.t * 10) / 10, b ? Math.round(b.x) : null, b ? Math.round(b.y) : null, rec.balls.length, state, rec.balls.map((x) => [Math.round(x.x), Math.round(x.y)])]);
    }
}

// ---- the rows ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** rec: Round S's record, with pulses [{ x, y, freed }] and kicks [{ freed }]. The rows T0 to TT. */
export function scoreRowsT(rec, B = BOUNDS) {
    const rows = [], row = (id, status, read, extra = {}) => rows.push({ id, status, read, forecast: FORECAST_T[id], ...extra });
    const awake = !!rec.startup && Number.isFinite(rec.startup.unpauseMs) && Number.isFinite(rec.startup.startupDoneMs) && rec.startup.unpauseMs >= rec.startup.startupDoneMs && rec.startup.unpauseMs <= B.unpauseS * 1000;
    const tickMed = median(rec.tickGapsMs || []);
    const t0 = awake && Number.isFinite(tickMed) && tickMed <= B.medianTickMs;
    row("T0", t0 ? "HELD" : "MISSED", `unpause ${rec.startup && Number.isFinite(rec.startup.unpauseMs) ? (rec.startup.unpauseMs / 1000).toFixed(1) + " s" : "never"}; median tick ${Number.isFinite(tickMed) ? tickMed.toFixed(1) + " ms" : "none"}`);
    const rest = ["TF", "TL", "TM", "TD", "TK", "TN", "TS", "T1", "T2"];
    if (!t0) { for (const id of rest) row(id, "NOT READ", "T0 missed"); }
    else {
        const f = rec.stageF || [], fOk = f.filter((p) => Number.isFinite(p.reachedMs) && p.reachedMs <= B.flipMs).length;
        row("TF", f.length < MIN_T.TF ? "NOT READ" : fOk >= ROWS.rfReached ? "HELD" : "MISSED", `${fOk} of ${f.length} stage-F presses reached ${B.flipFrac} within ${B.flipMs} ms (minimum ${MIN_T.TF})`);
        if (flippersDead(f)) { for (const id of rest.slice(1)) row(id, "NOT READ", "the flippers did not answer the plugin"); }
        else {
            const la = rec.launches || [], lOk = la.filter((l) => l.left && l.presses <= B.launchPresses).length;
            row("TL", la.length < MIN_T.TL ? "NOT READ" : lOk / la.length >= B.launchShare ? "HELD" : "MISSED", `${lOk} of ${la.length} launches left the lane within ${B.launchPresses} presses (minimum ${MIN_T.TL})`);
            const fl = rec.flips || [], mOk = fl.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= B.flipMs).length;
            row("TM", fl.length < MIN_T.TM ? "NOT READ" : mOk / fl.length >= B.flipShare ? "HELD" : "MISSED", `${mOk} of ${fl.length} presses in play reached ${B.flipFrac} within ${B.flipMs} ms (minimum ${MIN_T.TM}; pulses not among them)`);
            const all = rec.pulses || [], away = all.filter((p) => !nearKicker(p.x, p.y)), pu = away.filter((p) => p.freed === true || p.freed === false), dOk = pu.filter((p) => p.freed === true).length;
            row("TD", pu.length < MIN_T.TD ? "NOT READ" : dOk / pu.length >= SHARE_T.TD ? "HELD" : "MISSED", `${dOk} of ${pu.length} pulses read away from the kicker freed the ball within ${PULSE.freedWithinS} s (minimum ${MIN_T.TD}; ${all.length - away.length} at the kicker, ${away.length - pu.length} not read)`);
            const ks = (rec.kicks || []).filter((k) => k.freed === true || k.freed === false), kOk = ks.filter((k) => k.freed === true).length;
            row("TK", ks.length < MIN_T.TK ? "NOT READ" : kOk / ks.length >= SHARE_T.TK ? "HELD" : "MISSED", `${kOk} of ${ks.length} kicks read freed the table within ${KICK.freedWithinS} s (minimum ${MIN_T.TK}; asks ${(rec.asks || []).length}, kicks ${(rec.kicks || []).length})`);
            const counted = (rec.balls || []).filter((b) => b.end === "drain" || b.end === "limit");
            const by = Object.fromEntries(PLAYERS.map((p) => [p, counted.filter((b) => b.player === p).map((b) => b.inPlayS)]));
            const nMin = Math.min(...PLAYERS.map((p) => by[p].length));
            row("TN", nMin >= PLAY.minPerPlayer ? "HELD" : "MISSED", PLAYERS.map((p) => `${p} ${by[p].length}`).join(", "));
            if (nMin < PLAY.minPerPlayer) { for (const id of ["TS", "T1", "T2"]) row(id, "NOT READ", "TN missed"); }
            else {
                const qs = mannWhitney(by.SCRIPTED, by.NONE), q1 = mannWhitney(by.L600, by.SCRIPTED), q2 = mannWhitney(by.L600, by.NONE);
                row("TS", qs.p < ALPHA && qs.direction === "A" ? "HELD" : "MISSED", `SCRIPTED against NONE p ${qs.p.toExponential(3)} (${qs.method})`);
                const word = q1.p < ALPHA ? (q1.direction === "A" ? "LONGER" : "SHORTER") : "CANNOT";
                row("T1", word, `L600 against SCRIPTED p ${q1.p.toExponential(3)} (${q1.method}), mean ranks ${q1.meanRankA.toFixed(1)} / ${q1.meanRankB.toFixed(1)}`, { word });
                row("T2", q2.p < ALPHA && q2.direction === "A" ? "HELD" : "MISSED", `L600 against NONE p ${q2.p.toExponential(3)} (${q2.method})`);
            }
        }
    }
    row("TT", Number.isFinite(rec.jobSeconds) && rec.jobSeconds <= B.jobS ? "HELD" : "MISSED", `${Number.isFinite(rec.jobSeconds) ? rec.jobSeconds.toFixed(0) : "?"} s against ${B.jobS}`);
    return rows;
}
export function wordsT(rows, rec = {}) {
    const get = (id) => rows.find((r) => r.id === id) || {};
    if (get("T0").status !== "HELD") return "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE";
    if (flippersDead(rec.stageF || [])) return "THE FLIPPERS DID NOT ANSWER THE PLUGIN";
    if (get("TN").status !== "HELD") return `TOO FEW BALLS WERE PLAYED TO ASK (${get("TN").read}; ended: ${rec.ended || "?"})`;
    return Q1_WORDS[get("T1").word] || "NO WORDS";
}
