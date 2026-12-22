// WebGLEngine/brain/vpxLoopR.mjs -- UNNUMBERED (the version is chosen at ship time). ROUND R, the trained brain plays Visual Pinball X, second try (brain/VPX_LOOP_R_WIP.md, registered at
// e2b86d982 before any of this code). PURE: it imports no Node built-in, starts nothing and opens nothing. The command is tools/ship/vpxLoopR.mjs; the gates are tools/ship/vpxLoopR-selfcheck.mjs
// (pure) and tools/ship/vpxLoopRRun-selfcheck.mjs (the stand-in, and VPX where it is installed).
//
// What is Round Q's is IMPORTED from brain/vpxLoop.mjs, unchanged: the map, the record parser, the inputs, the coil rule, the players, the order, the test and the words of the question. What is
// new here is what the register's section 1 changes: the ball's states (released, in the lane, in play, back in the lane, ended by drain, limit or still; unlaned; the job stalled), stage F (the
// flippers asked before the play), the trace, the coil hold on the script clock, and the rows R0 to RT with their minimum counts.
"use strict";
import { LANE_X_VPX, LIMIT_S, LAUNCH, PLAYERS, PLAY, ALPHA, BOUNDS, Q1_WORDS, lowestBall, inLane, vpxSpeed, flipFraction, mannWhitney, median } from "./vpxLoop.mjs";

export const REGISTRATION_R = Object.freeze({ file: "brain/VPX_LOOP_R_WIP.md", commit: "e2b86d982", sha256: "de1d166324b89fed9db34a891cae93831dc109b4328fa49b6bfd16a8fa34eee1" });
/** Section 1's new numbers. Speeds from positions are in VP units a second of script clock. */
export const RULES = Object.freeze({ unlanedS: 10, stillSpeed: 50, stillS: 10, stallS: 120, speedMinDtS: 0.030, traceEveryS: 1 });
export const STAGE_F = Object.freeze({ pressMs: 400, releaseMs: 600, pressesEach: 5, sides: Object.freeze(["left", "right"]), liftFrac: 0.1 });
/** Section 2's minimums and thresholds (the shares and timings not named here are Round Q's BOUNDS). */
export const MIN = Object.freeze({ RF: 10, RL: 10, RM: 20 });
export const ROWS = Object.freeze({ rfReached: 8, rmHeldMs: 250 });
export const FORECAST_R = Object.freeze({ R0: 85, RF: 60, RL: 60, RM: 55, RN: 45, RS: 55, R1: Object.freeze({ LONGER: 15, CANNOT: 55, SHORTER: 30 }), R2: 50, RT: 85 });
export const ROW_IDS = Object.freeze(["R0", "RF", "RL", "RM", "RN", "RS", "R1", "R2", "RT"]);

/** A speed from positions: the distance to the oldest kept sample at least speedMinDtS older, over that time. null until such a sample exists. */
export class SpeedFromPositions {
    constructor() { this.hist = []; }
    reset() { this.hist = []; }
    push(t, x, y) {
        this.hist.push({ t, x, y });
        let pick = null;
        for (let i = this.hist.length - 1; i >= 0; i--) if (t - this.hist[i].t >= RULES.speedMinDtS) { pick = i; break; }
        if (pick === null) return null;
        const o = this.hist[pick];
        this.hist = this.hist.slice(pick);   // keep the picked sample and newer: the next pick is never older
        return Math.hypot(x - o.x, y - o.y) / (t - o.t);
    }
}

/**
 * The ball's book for Round R, fed every record (script clock t) and every drain, in order. It sends nothing; the command asks it what to do.
 *   state: "released" (a new ball, not yet seen in the lane) | "lane" (in the lane before its first play) | "play" | "back" (in play, back in the lane: its clock stops) | "over" (ended before
 *          its drain: limit, still or unlaned -- NONE plays it until the drain) | "done" (drained)
 *   onRec(rec) -> { state, started (first left the lane on this record), backNow, leftBack, ended: null | the booked ball, launchEpisode: null | the episode that just closed (left the lane) }
 *   onDrain(t) -> the booked ball if this drain ends it (state play or back), else null (a ball already booked, or one that never played)
 *   wantLaunch(nowMs), pressed(nowMs), stuck(nowMs): Round Q's rule, for the current episode (the first launch, or one back in the lane, each with a fresh count of presses)
 */
export class BallBookR {
    constructor() {
        this.state = "released"; this.releaseT = null; this.lastT = null; this.playS = 0; this.startT = null;
        this.quietSince = null; this.presses = []; this.episodes = 0; this.backs = 0; this.stillSince = null; this.maxBalls = 0; this.booked = null;
        this.speed = new SpeedFromPositions();
    }
    _book(end, t) {
        this.booked = { inPlayS: end === "limit" ? LIMIT_S : Math.min(LIMIT_S, this.playS), end, startT: this.startT, endT: t, backs: this.backs, maxBalls: this.maxBalls };
        this.state = "over";
        return this.booked;
    }
    onRec(rec) {
        const b = lowestBall(rec.balls), t = rec.t, out = { state: this.state, started: false, backNow: false, leftBack: false, ended: null, launchEpisode: null };
        this.maxBalls = Math.max(this.maxBalls, rec.balls.length);
        if (this.releaseT === null) this.releaseT = t;
        const dt = this.lastT === null ? 0 : Math.max(0, t - this.lastT);
        this.lastT = t;
        const sp = b ? this.speed.push(t, b.x, b.y) : null;
        const lane = !!b && inLane(b);
        if (this.state === "released") {
            if (lane) { this.state = "lane"; this.presses = []; this.quietSince = null; }
            else if (t - this.releaseT >= RULES.unlanedS) { out.ended = this._book("unlaned", t); out.ended.inPlayS = 0; }
        }
        if (this.state === "lane" || this.state === "back") {
            if (b && !lane) {
                out.launchEpisode = { kind: this.state === "lane" ? "first" : "back", presses: this.presses.length, lastPressMs: this.presses.length ? this.presses[this.presses.length - 1] : null };
                if (this.state === "lane") { this.state = "play"; this.startT = t; out.started = true; } else { this.state = "play"; out.leftBack = true; }
                this.presses = []; this.quietSince = null; this.stillSince = null;
            } else if (lane && vpxSpeed(b) < LAUNCH.quietSpeed) { if (this.quietSince === null) this.quietSince = t; }
            else this.quietSince = null;
        } else if (this.state === "play") {
            if (lane) { this.state = "back"; this.backs++; this.presses = []; this.quietSince = vpxSpeed(b) < LAUNCH.quietSpeed ? t : null; out.backNow = true; }
            else {
                this.playS += dt;
                if (this.playS >= LIMIT_S) out.ended = this._book("limit", t);
                else if (sp !== null && sp < RULES.stillSpeed) { if (this.stillSince === null) this.stillSince = t; else if (t - this.stillSince >= RULES.stillS) out.ended = this._book("still", t); }
                else if (sp !== null) this.stillSince = null;
            }
        }
        out.state = this.state;
        return out;
    }
    onDrain(t) {
        if (this.state === "play" || this.state === "back") { const bk = this._book("drain", t); this.state = "done"; return bk; }
        this.state = "done";
        return null;
    }
    /** In the lane (first or back), quiet 1 s for the first press, 4 s after the last for the next, up to 5. */
    wantLaunch(nowMs) {
        if (this.state !== "lane" && this.state !== "back") return false;
        if (this.presses.length >= LAUNCH.maxPresses) return false;
        if (this.presses.length === 0) return this.quietSince !== null && this.lastT - this.quietSince >= LAUNCH.quietS;
        return nowMs - this.presses[this.presses.length - 1] >= LAUNCH.retryMs;
    }
    pressed(nowMs) { this.presses.push(nowMs); }
    stuck(nowMs) { return (this.state === "lane" || this.state === "back") && this.presses.length >= LAUNCH.maxPresses && nowMs - this.presses[this.presses.length - 1] >= LAUNCH.retryMs; }
    /** The player's clock runs only in play. */
    get playing() { return this.state === "play"; }
}

/** Stage F's plan: the presses, in order, each { side, downAtMs, upAtMs } from the stage's own start. */
export function stageFPlan() {
    const out = [], step = STAGE_F.pressMs + STAGE_F.releaseMs;
    STAGE_F.sides.forEach((side, si) => { for (let k = 0; k < STAGE_F.pressesEach; k++) { const at = (si * STAGE_F.pressesEach + k) * step; out.push({ side, downAtMs: at, upAtMs: at + STAGE_F.pressMs }); } });
    return out;
}
/** Reads one stage-F press from the records seen while it was down (and up to its next press): { side, maxFrac, reachedMs (ms from the send to the first record at 0.9 or more) | null }. */
export function readPress(side, sendMs, recs) {
    let maxFrac = 0, reachedMs = null;
    for (const r of recs) { const u = flipFraction(side, side === "left" ? r.la : r.ra); if (u > maxFrac) maxFrac = u; if (reachedMs === null && u >= BOUNDS.flipFrac) reachedMs = r.tMs - sendMs; }
    return { side, maxFrac, reachedMs };
}
export const flippersDead = (presses) => presses.length > 0 && presses.every((p) => p.maxFrac <= STAGE_F.liftFrac);

/** The coil hold on the script clock: feed each record's t and the held state AFTER the coil rule; it keeps the longest run of held per side, in ms. */
export class HoldMeter {
    constructor() { this.since = [null, null]; this.max = [0, 0]; }
    step(t, held) { held.forEach((h, i) => { if (h && this.since[i] === null) this.since[i] = t; else if (!h && this.since[i] !== null) { this.max[i] = Math.max(this.max[i], Math.round((t - this.since[i]) * 1000)); this.since[i] = null; } }); }
}

/** The trace: one point a second of script clock -> [t, X, Y, n, state] with whole VP units. */
export class Trace {
    constructor() { this.points = []; this.nextT = null; }
    push(rec, state) {
        if (this.nextT !== null && rec.t < this.nextT) return;
        this.nextT = (this.nextT === null ? rec.t : this.nextT) + RULES.traceEveryS;
        const b = lowestBall(rec.balls);
        this.points.push([Math.round(rec.t * 10) / 10, b ? Math.round(b.x) : null, b ? Math.round(b.y) : null, rec.balls.length, state]);
    }
}

/**
 * The rows from a job's record. rec: { startup: { startupDoneMs, unpauseMs }, tickGapsMs, stageF: [{ side, maxFrac, reachedMs }], launches: [{ kind, left, presses }], flips: [{ fracReachedMs | null }]
 * (presses in play held 250 ms or more, or that reached 0.9), balls: [{ player, inPlayS, end }], jobSeconds, ended }.
 */
export function scoreRowsR(rec, B = BOUNDS) {
    const rows = [], row = (id, status, read, extra = {}) => rows.push({ id, status, read, forecast: FORECAST_R[id], ...extra });
    const awake = !!rec.startup && Number.isFinite(rec.startup.unpauseMs) && Number.isFinite(rec.startup.startupDoneMs) && rec.startup.unpauseMs >= rec.startup.startupDoneMs && rec.startup.unpauseMs <= B.unpauseS * 1000;
    const tickMed = median(rec.tickGapsMs || []);
    const r0 = awake && Number.isFinite(tickMed) && tickMed <= B.medianTickMs;
    row("R0", r0 ? "HELD" : "MISSED", `unpause ${rec.startup && Number.isFinite(rec.startup.unpauseMs) ? (rec.startup.unpauseMs / 1000).toFixed(1) + " s" : "never"}; median tick ${Number.isFinite(tickMed) ? tickMed.toFixed(1) + " ms" : "none"}`);
    const rest = ["RF", "RL", "RM", "RN", "RS", "R1", "R2"];
    if (!r0) { for (const id of rest) row(id, "NOT READ", "R0 missed"); }
    else {
        const f = rec.stageF || [], fOk = f.filter((p) => Number.isFinite(p.reachedMs) && p.reachedMs <= B.flipMs).length;
        row("RF", f.length < MIN.RF ? "NOT READ" : fOk >= ROWS.rfReached ? "HELD" : "MISSED", `${fOk} of ${f.length} stage-F presses reached ${B.flipFrac} within ${B.flipMs} ms (minimum ${MIN.RF})`);
        if (flippersDead(f)) { for (const id of rest.slice(1)) row(id, "NOT READ", "the flippers did not answer the plugin"); }
        else {
            const la = rec.launches || [], lOk = la.filter((l) => l.left && l.presses <= B.launchPresses).length;
            row("RL", la.length < MIN.RL ? "NOT READ" : lOk / la.length >= B.launchShare ? "HELD" : "MISSED", `${lOk} of ${la.length} launches left the lane within ${B.launchPresses} presses (minimum ${MIN.RL})`);
            const fl = rec.flips || [], mOk = fl.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= B.flipMs).length;
            row("RM", fl.length < MIN.RM ? "NOT READ" : mOk / fl.length >= B.flipShare ? "HELD" : "MISSED", `${mOk} of ${fl.length} presses in play reached ${B.flipFrac} within ${B.flipMs} ms (minimum ${MIN.RM})`);
            const counted = (rec.balls || []).filter((b) => b.end === "drain" || b.end === "limit");
            const by = Object.fromEntries(PLAYERS.map((p) => [p, counted.filter((b) => b.player === p).map((b) => b.inPlayS)]));
            const nMin = Math.min(...PLAYERS.map((p) => by[p].length));
            row("RN", nMin >= PLAY.minPerPlayer ? "HELD" : "MISSED", PLAYERS.map((p) => `${p} ${by[p].length}`).join(", "));
            if (nMin < PLAY.minPerPlayer) { for (const id of ["RS", "R1", "R2"]) row(id, "NOT READ", "RN missed"); }
            else {
                const qs = mannWhitney(by.SCRIPTED, by.NONE), q1 = mannWhitney(by.L600, by.SCRIPTED), q2 = mannWhitney(by.L600, by.NONE);
                row("RS", qs.p < ALPHA && qs.direction === "A" ? "HELD" : "MISSED", `SCRIPTED against NONE p ${qs.p.toExponential(3)} (${qs.method})`);
                const word = q1.p < ALPHA ? (q1.direction === "A" ? "LONGER" : "SHORTER") : "CANNOT";
                row("R1", word, `L600 against SCRIPTED p ${q1.p.toExponential(3)} (${q1.method}), mean ranks ${q1.meanRankA.toFixed(1)} / ${q1.meanRankB.toFixed(1)}`, { word });
                row("R2", q2.p < ALPHA && q2.direction === "A" ? "HELD" : "MISSED", `L600 against NONE p ${q2.p.toExponential(3)} (${q2.method})`);
            }
        }
    }
    row("RT", Number.isFinite(rec.jobSeconds) && rec.jobSeconds <= B.jobS ? "HELD" : "MISSED", `${Number.isFinite(rec.jobSeconds) ? rec.jobSeconds.toFixed(0) : "?"} s against ${B.jobS}`);
    return rows;
}
export function wordsR(rows, rec = {}) {
    const get = (id) => rows.find((r) => r.id === id) || {};
    if (get("R0").status !== "HELD") return "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE";
    if (flippersDead(rec.stageF || [])) return "THE FLIPPERS DID NOT ANSWER THE PLUGIN";
    if (get("RN").status !== "HELD") return `TOO FEW BALLS WERE PLAYED TO ASK (${get("RN").read}; ended: ${rec.ended || "?"})`;
    return Q1_WORDS[get("R1").word] || "NO WORDS";
}
export { LANE_X_VPX };
