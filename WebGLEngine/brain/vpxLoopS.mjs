// WebGLEngine/brain/vpxLoopS.mjs -- UNNUMBERED (the version is chosen at ship time). ROUND S, the trained brain plays Visual Pinball X, third try (brain/VPX_LOOP_S_WIP.md, registered at
// 057845fb5 before any of this code). PURE: it imports no Node built-in, starts nothing and opens nothing. The command is tools/ship/vpxLoopS.mjs; the gates are tools/ship/vpxLoopS-selfcheck.mjs
// (pure) and tools/ship/vpxLoopSRun-selfcheck.mjs (the stand-in, and VPX where it is installed).
//
// What is Round Q's or Round R's is IMPORTED from brain/vpxLoop.mjs and brain/vpxLoopR.mjs, unchanged. What is new here is what the register's section 1 changes, and nothing else:
//   * our script's `drain` line says how many balls there were when the drain came (n=, from GetBalls, the draining ball included). Round Q's script text is patched as Q patches it and then this
//     one sub is replaced in the copy; Round Q's module is not edited.
//   * THE DEAD-BALL PULSE: the lowest ball outside the lane, under 50 VP units a second for 5 s (since it stopped, or since the last pulse) -> both flippers pressed 200 ms, for every player, in
//     every state of the ball. At most one pulse every 5 s. Whether it freed the ball is read within 2 s.
//   * THE MULTIBALL STAYS WITH ITS PLAYER: a drain with n of 2 or more does not end the ball; n of 1, or n not read, ends it as Round R did.
//   * the rows S0 to ST with their minimums and forecasts, and the words in their order.
"use strict";
import { LIMIT_S, PLAYERS, PLAY, ALPHA, BOUNDS, Q1_WORDS, lowestBall, inLane, recordOf, patchLoopScript, mannWhitney, median } from "./vpxLoop.mjs";
import { parseOursLine } from "./vpxProbe.mjs";
import { BallBookR, SpeedFromPositions, flippersDead, RULES, ROWS } from "./vpxLoopR.mjs";

export const REGISTRATION_S = Object.freeze({ file: "brain/VPX_LOOP_S_WIP.md", commit: "057845fb5", sha256: "f7f2c47e5b4a43a614bbec8304e617bca8e916d9c3bac573574c916d8c2d6ab0" });
/** Section 1's pulse. Speeds from positions in VP units a second of script clock; times in seconds of script clock, except the press, which is ms of the loop's own clock. */
export const PULSE = Object.freeze({ stillSpeed: 50, stillS: 5, everyS: 5, pressMs: 200, freedSpeed: 50, freedWithinS: 2 });
/** Section 2's minimums, the SD share and the forecasts. */
export const MIN_S = Object.freeze({ SF: 10, SL: 10, SM: 20, SD: 5 });
export const SD_SHARE = 0.5;
export const FORECAST_S = Object.freeze({ S0: 90, SF: 85, SL: 80, SM: 80, SD: 50, SN: 50, SS: 65, S1: Object.freeze({ LONGER: 10, CANNOT: 45, SHORTER: 45 }), S2: 35, ST: 85 });
export const ROW_IDS_S = Object.freeze(["S0", "SF", "SL", "SM", "SD", "SN", "SS", "S1", "S2", "ST"]);

// ---- our script: Round Q's, with the drain line saying n ----------------------------------------------------------------------------------------------------------------------------------------
const DRAIN_Q = ["Sub SwekDrain()", "    SwekOut \"drain t=\" & SwekF(Timer)", "End Sub"];
export const DRAIN_S = Object.freeze([
    "Function SwekBallsAtDrain()",
    "    Dim b",
    "    On Error Resume Next",
    "    b = GetBalls",
    "    SwekBallsAtDrain = UBound(b) + 1",
    "    If Err.Number <> 0 Then SwekBallsAtDrain = -1",
    "    Err.Clear",
    "    On Error Goto 0",
    "End Function",
    "Sub SwekDrain()",
    "    SwekOut \"drain t=\" & SwekF(Timer) & \" n=\" & SwekBallsAtDrain()",
    "End Sub",
]);
/** Round Q's patch (the same anchors, the same calls), then Round Q's drain sub replaced by Round S's in the copy. { text, hooked, why }. */
export function patchLoopScriptS(scriptText, { logFile }) {
    const p = patchLoopScript(scriptText, { logFile });
    const eol = p.text.includes("\r\n") ? "\r\n" : "\n", from = DRAIN_Q.join(eol);
    const at = p.text.lastIndexOf(from);
    if (at < 0 || p.text.indexOf(from) !== at) return { ...p, why: p.why || "Round Q's drain sub not found once in the patched text" };
    return { ...p, text: p.text.slice(0, at) + DRAIN_S.join(eol) + p.text.slice(at + from.length) };
}
/** A parsed line -> Round Q's record, but a drain keeps its n (an integer of 1 or more; anything else, -1 included, is null: not read). */
export function recordOfS(p) {
    const r = recordOf(p);
    if (!r || r.kind !== "drain") return r;
    return { kind: "drain", t: r.t, n: Number.isInteger(p.n) && p.n >= 1 ? p.n : null };
}
export const lineRecordS = (line) => recordOfS(parseOursLine(line));
/** A drain inside a multiball: n read and 2 or more. */
export const multiDrain = (n) => Number.isInteger(n) && n >= 2;

// ---- the ball's book -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * Round R's book with the multiball: onDrainN(t, n) -> { multi, booked }. A drain inside a multiball changes nothing (the ball plays on, its clock runs on); any other drain is Round R's onDrain.
 * When the number of balls changes the lowest ball may be another ball, so the speed's history is emptied (a jump between two balls is not a speed).
 */
export class BallBookS extends BallBookR {
    constructor() { super(); this.lastN = null; this.multiDrains = 0; }
    onRec(rec) {
        if (rec.balls.length !== this.lastN) { this.speed.reset(); this.lastN = rec.balls.length; }
        return super.onRec(rec);
    }
    onDrainN(t, n) {
        if (multiDrain(n)) { this.multiDrains++; return { multi: true, booked: null }; }
        return { multi: false, booked: this.onDrain(t) };
    }
}

// ---- the pulse -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * Fed every record in play (any state of the ball). step(rec, state) -> true when a pulse is due now. It keeps the pulses: { t, x, y, state, freed: true | false | null }.
 *   freed: true when the ball's speed from positions goes above 50 within 2 s of the pulse; false when 2 s pass without; null when it could not be read (no ball, or the job ended first).
 */
export class PulseRule {
    constructor() { this.speed = new SpeedFromPositions(); this.lastN = null; this.stillSince = null; this.lastPulseT = null; this.pending = null; this.pulses = []; }
    step(rec, state) {
        const t = rec.t, b = lowestBall(rec.balls);
        if (rec.balls.length !== this.lastN) { this.speed.reset(); this.lastN = rec.balls.length; }
        const sp = b ? this.speed.push(t, b.x, b.y) : null;
        if (this.pending) {
            const p = this.pending;
            if (sp !== null && sp > PULSE.freedSpeed) { p.freed = true; this.pending = null; }
            else if (t - p.t > PULSE.freedWithinS) { p.freed = b ? false : null; this.pending = null; }
        }
        if (!b || inLane(b)) { this.stillSince = null; return false; }
        if (sp === null) return false;
        if (sp >= PULSE.stillSpeed) { this.stillSince = null; return false; }
        if (this.stillSince === null) { this.stillSince = t; return false; }
        if (t - this.stillSince < PULSE.stillS) return false;
        if (this.lastPulseT !== null && t - this.lastPulseT < PULSE.everyS) return false;
        this.lastPulseT = t; this.stillSince = t;
        const p = { t, x: Math.round(b.x), y: Math.round(b.y), state, freed: null };
        if (this.pending) this.pending.freed = null;
        this.pending = p;
        this.pulses.push(p);
        return true;
    }
}

// ---- the rows ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * rec: Round R's record, and pulses: [{ freed }]. The rows S0 to ST; a row whose stage was not reached, or with fewer events than its minimum, is NOT READ.
 */
export function scoreRowsS(rec, B = BOUNDS) {
    const rows = [], row = (id, status, read, extra = {}) => rows.push({ id, status, read, forecast: FORECAST_S[id], ...extra });
    const awake = !!rec.startup && Number.isFinite(rec.startup.unpauseMs) && Number.isFinite(rec.startup.startupDoneMs) && rec.startup.unpauseMs >= rec.startup.startupDoneMs && rec.startup.unpauseMs <= B.unpauseS * 1000;
    const tickMed = median(rec.tickGapsMs || []);
    const s0 = awake && Number.isFinite(tickMed) && tickMed <= B.medianTickMs;
    row("S0", s0 ? "HELD" : "MISSED", `unpause ${rec.startup && Number.isFinite(rec.startup.unpauseMs) ? (rec.startup.unpauseMs / 1000).toFixed(1) + " s" : "never"}; median tick ${Number.isFinite(tickMed) ? tickMed.toFixed(1) + " ms" : "none"}`);
    const rest = ["SF", "SL", "SM", "SD", "SN", "SS", "S1", "S2"];
    if (!s0) { for (const id of rest) row(id, "NOT READ", "S0 missed"); }
    else {
        const f = rec.stageF || [], fOk = f.filter((p) => Number.isFinite(p.reachedMs) && p.reachedMs <= B.flipMs).length;
        row("SF", f.length < MIN_S.SF ? "NOT READ" : fOk >= ROWS.rfReached ? "HELD" : "MISSED", `${fOk} of ${f.length} stage-F presses reached ${B.flipFrac} within ${B.flipMs} ms (minimum ${MIN_S.SF})`);
        if (flippersDead(f)) { for (const id of rest.slice(1)) row(id, "NOT READ", "the flippers did not answer the plugin"); }
        else {
            const la = rec.launches || [], lOk = la.filter((l) => l.left && l.presses <= B.launchPresses).length;
            row("SL", la.length < MIN_S.SL ? "NOT READ" : lOk / la.length >= B.launchShare ? "HELD" : "MISSED", `${lOk} of ${la.length} launches left the lane within ${B.launchPresses} presses (minimum ${MIN_S.SL})`);
            const fl = rec.flips || [], mOk = fl.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= B.flipMs).length;
            row("SM", fl.length < MIN_S.SM ? "NOT READ" : mOk / fl.length >= B.flipShare ? "HELD" : "MISSED", `${mOk} of ${fl.length} presses in play reached ${B.flipFrac} within ${B.flipMs} ms (minimum ${MIN_S.SM}; pulses not among them)`);
            const pu = (rec.pulses || []).filter((p) => p.freed === true || p.freed === false), dOk = pu.filter((p) => p.freed === true).length;
            row("SD", pu.length < MIN_S.SD ? "NOT READ" : dOk / pu.length >= SD_SHARE ? "HELD" : "MISSED", `${dOk} of ${pu.length} pulses read freed the ball within ${PULSE.freedWithinS} s (minimum ${MIN_S.SD}; ${(rec.pulses || []).length - pu.length} not read)`);
            const counted = (rec.balls || []).filter((b) => b.end === "drain" || b.end === "limit");
            const by = Object.fromEntries(PLAYERS.map((p) => [p, counted.filter((b) => b.player === p).map((b) => b.inPlayS)]));
            const nMin = Math.min(...PLAYERS.map((p) => by[p].length));
            row("SN", nMin >= PLAY.minPerPlayer ? "HELD" : "MISSED", PLAYERS.map((p) => `${p} ${by[p].length}`).join(", "));
            if (nMin < PLAY.minPerPlayer) { for (const id of ["SS", "S1", "S2"]) row(id, "NOT READ", "SN missed"); }
            else {
                const qs = mannWhitney(by.SCRIPTED, by.NONE), q1 = mannWhitney(by.L600, by.SCRIPTED), q2 = mannWhitney(by.L600, by.NONE);
                row("SS", qs.p < ALPHA && qs.direction === "A" ? "HELD" : "MISSED", `SCRIPTED against NONE p ${qs.p.toExponential(3)} (${qs.method})`);
                const word = q1.p < ALPHA ? (q1.direction === "A" ? "LONGER" : "SHORTER") : "CANNOT";
                row("S1", word, `L600 against SCRIPTED p ${q1.p.toExponential(3)} (${q1.method}), mean ranks ${q1.meanRankA.toFixed(1)} / ${q1.meanRankB.toFixed(1)}`, { word });
                row("S2", q2.p < ALPHA && q2.direction === "A" ? "HELD" : "MISSED", `L600 against NONE p ${q2.p.toExponential(3)} (${q2.method})`);
            }
        }
    }
    row("ST", Number.isFinite(rec.jobSeconds) && rec.jobSeconds <= B.jobS ? "HELD" : "MISSED", `${Number.isFinite(rec.jobSeconds) ? rec.jobSeconds.toFixed(0) : "?"} s against ${B.jobS}`);
    return rows;
}
export function wordsS(rows, rec = {}) {
    const get = (id) => rows.find((r) => r.id === id) || {};
    if (get("S0").status !== "HELD") return "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE";
    if (flippersDead(rec.stageF || [])) return "THE FLIPPERS DID NOT ANSWER THE PLUGIN";
    if (get("SN").status !== "HELD") return `TOO FEW BALLS WERE PLAYED TO ASK (${get("SN").read}; ended: ${rec.ended || "?"})`;
    return Q1_WORDS[get("S1").word] || "NO WORDS";
}
export { LIMIT_S, RULES };
