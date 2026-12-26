// WebGLEngine/brain/vpxLoop.mjs -- UNNUMBERED (the version is chosen at ship time). Round Q, a trained brain plays VPX: brain/VPX_LOOP_WIP.md (registered at 67c320e99, before any of this code).
// Used by tools/ship/vpxLoop.mjs (the command) and tools/ship/vpxLoopStandin.mjs (a stand-in for the sandbox); gated by tools/ship/vpxLoop-selfcheck.mjs and tools/ship/vpxLoopRun-selfcheck.mjs.
//
// THIS FILE IS PURE: numbers and text in, numbers and text out. It starts nothing, opens no socket and reads no file.
//
// Everything about VPX's example table below is READ from its pack (src/assets/exampleTable.vpz of github.com/vpinball/vpinball at 4ae9a46, kept outside this repository) and is the register's
// section 0, copied here as numbers. The way in and the way out are round I's (brain/vpxProbe.mjs), imported and not edited.
//
// BUILD DECISIONS MADE HERE, AFTER THE REGISTER AND BEFORE ANY RUN (none moves a registered bound):
//   * OUR SCRIPT WRITES ONE `rec` LINE A TICK: the script clock, both flippers' CurrentAngle, the number of balls and each ball's x, y, vx, vy as x0= y0= vx0= vy0= x1= ... (round I's parser reads keys
//     with digits). A `drain` line comes from Drain_Hit, the table's own drain, after its first line. A table with no Drain_Hit anchor is refused (the loop cannot end a ball without it).
//   * THE BALL IN PLAY IS THE LOWEST ONE (largest Y). A record with no ball is a record with nothing to act on: the flippers are released.
//   * "VELOCITY FROM ITS POSITIONS 30 MS OR MORE EARLIER" IS READ AS: the newest earlier record of the SAME ball count whose script time is at least 0.030 s older; with none (the first records of a
//     ball), the velocity is 0. The script clock (VBScript's Timer) has a resolution the run will show; a gap of 0 is never divided by.
//   * A BALL IS "NEW" after a `drain` line (and at the start). The launch rule's "in the lane" is X >= LANE_X_VPX; "quiet" uses round I's speed (the length of VelX, VelY) under 1 for 1 s of script clock.
//   * THE TEST: midranks for ties; exact (the full permutation distribution of the rank sum, by counting) when both sides have 20 or fewer, else the normal approximation with the tie-corrected
//     variance and no continuity correction (the register named none). Two-sided p = min(1, 2 x the smaller tail).
"use strict";
import { scripted, none } from "./pinball/pinballPlayers.mjs";
import { MARKER, parseOursLine } from "./vpxProbe.mjs";

// ---- the register's numbers (section 0 and section 1) ----------------------------------------------------------------------------------------------------------------------------------------------
export const TABLE_VPX = Object.freeze({
    width: 952, height: 2162, ballRadius: 25,
    left: Object.freeze({ x: 278.2138, y: 1803.2714, start: 120.5, end: 70.0, length: 114.65 }),
    right: Object.freeze({ x: 595.8690, y: 1803.2711, start: -120.5, end: -70.0, length: 114.65 }),
    drain: Object.freeze({ x: 527.99, y: 2038.19 }), release: Object.freeze({ x: 840.88, y: 1844.46 }), plunger: Object.freeze({ x: 901.0, y: 2093.31 }),
});
export const SIM_PIVOTS = Object.freeze({ left: Object.freeze({ x: 4.9, y: 4.2 }), right: Object.freeze({ x: 13.7, y: 4.2 }), length: 3.2 });
export const SCALE = (SIM_PIVOTS.right.x - SIM_PIVOTS.left.x) / (TABLE_VPX.right.x - TABLE_VPX.left.x);   // 8.8 / 317.6552 = 0.027703 sim units a VP unit
export const LANE_X_VPX = 870, LIMIT_S = 60, HOLD_LIMIT_S = 1.5, VEL_MIN_DT_S = 0.030;
export const LAUNCH = Object.freeze({ holdMs: 1000, retryMs: 4000, maxPresses: 5, quietS: 1, quietSpeed: 1 });
export const PLAYERS = Object.freeze(["L600", "NONE", "SCRIPTED"]);   // lexical order: the order PERMS are counted in
export const PLAY = Object.freeze({ maxPlayMs: 45 * 60 * 1000, perPlayer: 40, minPerPlayer: 20, jobLimitS: 3600 });
export const L600 = Object.freeze({ file: "brain/pinball12Round.jsonl", seed: 4, weightsHash: "35bdaa52f15e2460c8218334f1ed3b84dd0c3f436b1b7ba1619bf331c29eefd1", hidden: [16, 16], obsDim: 6, actDim: 3 });
export const ALPHA = 0.01, EXACT_MAX_N = 20;
export const BOUNDS = Object.freeze({ unpauseS: 30, medianTickMs: 25, tickWindowS: 10, flipFrac: 0.9, flipMs: 250, flipShare: 0.9, launchShare: 0.9, launchPresses: 3, jobS: 3600 });
export const FORECAST = Object.freeze({ Q0: 80, QM: 60, QL: 55, QN: 60, QS: 60, Q1: Object.freeze({ LONGER: 15, CANNOT: 55, SHORTER: 30 }), Q2: 50, QT: 85 });
export const REGISTRATION = Object.freeze({ file: "brain/VPX_LOOP_WIP.md", commit: "67c320e99" });

// ---- the map -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** A VP position -> our table's units (y up), by the similarity anchored on the two flipper pivots. Exact at the pivots, nothing elsewhere. */
export const toSim = (X, Y) => [SIM_PIVOTS.left.x + SCALE * (X - TABLE_VPX.left.x), SIM_PIVOTS.left.y + SCALE * (TABLE_VPX.left.y - Y)];
/** Our units -> a VP position (the stand-in's direction). */
export const toVpx = (x, y) => [TABLE_VPX.left.x + (x - SIM_PIVOTS.left.x) / SCALE, TABLE_VPX.left.y - (y - SIM_PIVOTS.left.y) / SCALE];
/** The angle our script writes when CurrentAngle cannot be read (and recordOf's value for a number that is not finite). */
export const UNREAD_ANGLE = -999;
/** A flipper's CurrentAngle (degrees) -> its raised fraction, 0 at its start angle and 1 at its end angle, clamped. An unread angle (UNREAD_ANGLE) is 0, not a clamped end: found by the Run gate's
 *  noangle run, where -999 clamped to 1 on the LEFT flipper (its angles fall as it rises) and read as a press that reached 0.9 at once -- and would have told the brain the left flipper was up. */
export function flipFraction(side, angle) {
    const f = side === "left" ? TABLE_VPX.left : side === "right" ? TABLE_VPX.right : null;
    if (!f) throw new Error(`vpxLoop: no flipper ${side}`);
    if (!Number.isFinite(angle) || angle === UNREAD_ANGLE) return 0;
    const u = (f.start - angle) / (f.start - f.end);
    return u < 0 ? 0 : u > 1 ? 1 : u;
}
/** The fraction -> a CurrentAngle (the stand-in's direction). */
export const flipAngle = (side, u) => { const f = side === "left" ? TABLE_VPX.left : TABLE_VPX.right; return f.start - u * (f.start - f.end); };

// ---- our script -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({
    init: /^[ \t]*Sub[ \t]+Table1_Init[ \t]*\([ \t]*\)[ \t]*$/im,
    tick: /^[ \t]*Sub[ \t]+RollingTimer_Timer[ \t]*\([ \t]*\)[ \t]*$/im,
    drain: /^[ \t]*Sub[ \t]+Drain_Hit[ \t]*\([ \t]*\)[ \t]*$/im,
});
const q = (s) => String(s).replace(/"/g, '""');
/** Our subs, VBScript, ASCII. One `rec` line a tick, a `drain` line a drain, an `init` line at the table's start. Nothing here comes from a table. */
export function loopCode({ logFile }) {
    if (/[\r\n]/.test(logFile) || /[^\x20-\x7E]/.test(logFile)) throw new Error("vpxLoop: the log file path must be printable ASCII on one line");
    return [
        "' ---- SweK loop (ours): appended to a copy of the table's script; nothing below comes from a table ----",
        "Dim SwekFso",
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
        "    SwekOut \"init t=\" & SwekF(Timer)",
        "End Sub",
        "Sub SwekDrain()",
        "    SwekOut \"drain t=\" & SwekF(Timer)",
        "End Sub",
        "Sub SwekTick()",
        "    Dim b, n, i, s, la, ra",
        "    On Error Resume Next",
        "    b = GetBalls",
        "    n = UBound(b) + 1",
        "    If Err.Number <> 0 Then n = 0",
        "    Err.Clear",
        "    la = LeftFlipper.CurrentAngle",
        "    If Err.Number <> 0 Then la = -999",
        "    Err.Clear",
        "    ra = RightFlipper.CurrentAngle",
        "    If Err.Number <> 0 Then ra = -999",
        "    Err.Clear",
        "    On Error Goto 0",
        "    s = \"rec t=\" & SwekF(Timer) & \" la=\" & SwekF(la) & \" ra=\" & SwekF(ra) & \" n=\" & n",
        "    For i = 0 To n - 1",
        "        s = s & \" x\" & i & \"=\" & SwekF(b(i).X) & \" y\" & i & \"=\" & SwekF(b(i).Y) & \" vx\" & i & \"=\" & SwekF(b(i).VelX) & \" vy\" & i & \"=\" & SwekF(b(i).VelY)",
        "    Next",
        "    SwekOut s",
        "End Sub",
        "",
    ].join("\r\n");
}
/** The table's script with our three calls after the three anchor lines and our subs appended. { text, hooked, why }. All three anchors are needed. */
export function patchLoopScript(scriptText, { logFile }) {
    const text0 = String(scriptText), eol = text0.includes("\r\n") ? "\r\n" : "\n";
    const hooked = { init: false, tick: false, drain: false };
    let text = text0;
    for (const [key, call] of [["init", "SwekInit"], ["tick", "SwekTick"], ["drain", "SwekDrain"]]) {
        const m = ANCHORS[key].exec(text);
        if (!m) continue;
        const at = m.index + m[0].length;
        text = text.slice(0, at) + eol + "    " + call + text.slice(at);
        hooked[key] = true;
    }
    const missing = Object.keys(hooked).filter((k) => !hooked[k]);
    const body = loopCode({ logFile }).replace(/\r\n/g, eol);
    return { text: text + (text.endsWith("\n") ? "" : eol) + eol + body, hooked, why: missing.length ? `anchor not found: ${missing.join(", ")}` : "" };
}

// ---- the records ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** A parsed line (round I's parseOursLine) -> null, { kind: "drain", t }, { kind: "init", t } or { kind: "rec", t, la, ra, balls: [{ x, y, vx, vy }] } (balls with any non-finite number dropped). */
export function recordOf(p) {
    if (!p || !Number.isFinite(p.t)) return null;
    if (p.kind === "drain" || p.kind === "init") return { kind: p.kind, t: p.t };
    if (p.kind !== "rec") return null;
    const n = Number.isInteger(p.n) && p.n >= 0 ? p.n : 0, balls = [];
    for (let i = 0; i < n; i++) {
        const b = { x: p["x" + i], y: p["y" + i], vx: p["vx" + i], vy: p["vy" + i] };
        if ([b.x, b.y, b.vx, b.vy].every(Number.isFinite)) balls.push(b);
    }
    return { kind: "rec", t: p.t, la: Number.isFinite(p.la) ? p.la : -999, ra: Number.isFinite(p.ra) ? p.ra : -999, balls };
}
export const lineRecord = (line) => recordOf(parseOursLine(line));
/** The ball the loop plays: the lowest (largest Y), or null. */
export const lowestBall = (balls) => (balls && balls.length ? balls.reduce((a, b) => (b.y > a.y ? b : a)) : null);
export const vpxSpeed = (b) => Math.hypot(b.vx, b.vy);
export const inLane = (b) => !!b && b.x >= LANE_X_VPX;

/** Keeps the recent records of the ball in play and gives the brain's six inputs, the sim's own formula on the mapped ball. */
export class InputBuilder {
    constructor() { this.hist = []; }
    reset() { this.hist = []; }
    /** rec: a `rec` record. Returns { obs, ball, simVel, vpxVelRatio } or { obs: null } with no ball. */
    push(rec) {
        const b = lowestBall(rec.balls);
        if (!b) { this.hist = []; return { obs: null, ball: null }; }
        const [x, y] = toSim(b.x, b.y), n = rec.balls.length;
        let vx = 0, vy = 0, dt = 0;
        for (let i = this.hist.length - 1; i >= 0; i--) {
            const h = this.hist[i];
            if (h.n !== n) break;
            if (rec.t - h.t >= VEL_MIN_DT_S) { dt = rec.t - h.t; vx = (x - h.x) / dt; vy = (y - h.y) / dt; break; }
        }
        this.hist.push({ t: rec.t, x, y, n });
        if (this.hist.length > 64) this.hist.shift();
        const lf = flipFraction("left", rec.la), rf = flipFraction("right", rec.ra);
        const obs = [x / 10 - 1, y / 20 - 1, vx / 40, vy / 40, lf, rf];
        const vpxSp = vpxSpeed(b), simSp = Math.hypot(vx, vy);
        return { obs, ball: b, sim: { x, y, vx, vy }, dt, vpxVelRatio: dt > 0 && vpxSp > 0.5 ? (simSp / SCALE) / vpxSp : null };
    }
}

/** The coil timeout: a flipper held HOLD_LIMIT_S drops and lifts again only after it is released. step(want, t) -> what is sent. */
export class CoilRule {
    constructor(limitS = HOLD_LIMIT_S) { this.limit = limitS; this.since = [null, null]; this.locked = [false, false]; }
    step(want, t) {
        return want.map((w, i) => {
            if (!w) { this.since[i] = null; this.locked[i] = false; return false; }
            if (this.since[i] === null) this.since[i] = t;
            if (t - this.since[i] >= this.limit) this.locked[i] = true;
            return !this.locked[i];
        });
    }
}

// ---- the players --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** A player as (obs, sim) -> [left, right]. brainAct is (obs) -> outputs for L600 (built by the command from the weights). sim is { x, y, vx, vy } in our units. */
export function playerFn(name, brainAct = null) {
    if (name === "NONE") return () => none();
    if (name === "SCRIPTED") return (obs, sim) => scripted(obs, sim);
    if (name === "L600") { if (typeof brainAct !== "function") throw new Error("vpxLoop: L600 needs its brain"); return (obs) => { const a = brainAct(obs); return [a[0] > 0, a[1] > 0]; }; }
    throw new Error(`vpxLoop: no player ${name}`);
}
/** The six permutations of PLAYERS in lexical order. */
export const PERMS = Object.freeze((() => { const out = []; const go = (pre, rest) => { if (!rest.length) { out.push(Object.freeze(pre)); return; } rest.forEach((p, i) => go([...pre, p], rest.filter((_, j) => j !== i))); }; go([], [...PLAYERS]); return out; })());
/** The player of ball i (from 0): block floor(i / 3) uses PERMS[block mod 6]. */
export const playerOf = (i) => PERMS[Math.floor(i / 3) % 6][i % 3];

// ---- the ball, start to end ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * The ball's book, fed every record and every drain, in order. It never sends anything; the command asks it what to do.
 *   phase "lane" (a new ball, not yet out of the lane), "play" (out of the lane, the player's), "over" (past the limit, NONE's until it drains)
 *   onRec(rec) -> { phase, started (the ball came out of the lane on this record), overNow (the limit passed on this record) }
 *   onDrain(t) -> the finished ball { inPlayS, end: "drain" | "limit", ... } or null if no ball was in play (a drain from the lane, or a second drain)
 *   wantLaunch(nowMs) -> true when the rule says press LaunchBall now (the command presses and calls pressed(nowMs))
 */
export class BallBook {
    constructor() { this.phase = "lane"; this.startT = null; this.lastT = null; this.quietSince = null; this.presses = []; this.lastRecInLane = true; this.maxBalls = 0; }
    onRec(rec) {
        const b = lowestBall(rec.balls);
        this.maxBalls = Math.max(this.maxBalls, rec.balls.length);
        this.lastT = rec.t;
        let started = false, overNow = false;
        if (this.phase === "lane") {
            if (b && !inLane(b)) { this.phase = "play"; this.startT = rec.t; started = true; }
            else if (b && inLane(b) && vpxSpeed(b) < LAUNCH.quietSpeed) { if (this.quietSince === null) this.quietSince = rec.t; }
            else this.quietSince = null;
            this.lastRecInLane = !!b && inLane(b);
        } else if (this.phase === "play" && rec.t - this.startT >= LIMIT_S) { this.phase = "over"; overNow = true; }
        return { phase: this.phase, started, overNow };
    }
    onDrain(t) {
        if (this.phase === "lane") return null;
        const end = this.phase === "over" ? "limit" : "drain";
        const inPlayS = end === "limit" ? LIMIT_S : Math.max(0, Math.min(LIMIT_S, t - this.startT));
        return { inPlayS, end, startT: this.startT, drainT: t, presses: this.presses.length, maxBalls: this.maxBalls };
    }
    /** The script-clock time of the last record; launch decisions use the command's clock in ms for the press spacing and the script clock for "quiet". */
    wantLaunch(nowMs) {
        if (this.phase !== "lane" || !this.lastRecInLane) return false;
        if (this.presses.length >= LAUNCH.maxPresses) return false;
        if (this.presses.length === 0) return this.quietSince !== null && this.lastT - this.quietSince >= LAUNCH.quietS;
        return nowMs - this.presses[this.presses.length - 1] >= LAUNCH.retryMs;
    }
    pressed(nowMs) { this.presses.push(nowMs); }
    /** Stuck: five presses and the ball still in the lane a full retry gap after the last one. (Found by the Run gate's nolaunch run: the first version said stuck the moment the fifth press was SENT,
     *  so the fifth press never had its chance, and the command left LaunchBall held as it stopped.) */
    stuck(nowMs) { return this.phase === "lane" && this.presses.length >= LAUNCH.maxPresses && nowMs - this.presses[this.presses.length - 1] >= LAUNCH.retryMs; }
}

// ---- the test -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Midranks of the pooled values. */
export function midranks(values) {
    const idx = values.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), r = new Array(values.length);
    for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; const m = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = m; i = j + 1; }
    return r;
}
const normalCdf = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804014327 * Math.exp(-z * z / 2), p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
/**
 * Two-sided Mann-Whitney of a against b: { nA, nB, U (a's), meanRankA, meanRankB, p, method, direction: "A" | "B" | "same" }. Exact by counting the rank-sum distribution of doubled midranks when
 * both sides have EXACT_MAX_N or fewer; else the normal approximation with the tie-corrected variance, no continuity correction.
 */
export function mannWhitney(a, b) {
    const nA = a.length, nB = b.length;
    if (!nA || !nB) return { nA, nB, U: NaN, p: NaN, method: "none", direction: "same" };
    const r = midranks([...a, ...b]), RA = r.slice(0, nA).reduce((s, v) => s + v, 0), U = RA - nA * (nA + 1) / 2, N = nA + nB;
    const meanRankA = RA / nA, meanRankB = r.slice(nA).reduce((s, v) => s + v, 0) / nB;
    const direction = meanRankA > meanRankB ? "A" : meanRankA < meanRankB ? "B" : "same";
    let p, method;
    if (nA <= EXACT_MAX_N && nB <= EXACT_MAX_N) {
        method = "exact";
        const w = r.map((v) => Math.round(v * 2)), total = w.reduce((s, v) => s + v, 0);
        // count[k][s]: ways to choose k of the pooled values with doubled midranks summing to s (as floats; up to C(40,20) ~ 1.4e11, exact in a double)
        let count = Array.from({ length: nA + 1 }, () => new Float64Array(total + 1));
        count[0][0] = 1;
        for (const wi of w) for (let k = Math.min(nA, N) - 1; k >= 0; k--) { const src = count[k], dst = count[k + 1]; for (let s = total - wi; s >= 0; s--) if (src[s]) dst[s + wi] += src[s]; }
        const dist = count[nA], obs = Math.round(RA * 2);
        let all = 0, lo = 0, hi = 0;
        for (let s = 0; s <= total; s++) { const c = dist[s]; if (!c) continue; all += c; if (s <= obs) lo += c; if (s >= obs) hi += c; }
        p = Math.min(1, 2 * Math.min(lo, hi) / all);
    } else {
        method = "normal";
        const counts = new Map(); for (const v of [...a, ...b]) counts.set(v, (counts.get(v) || 0) + 1);
        let ties = 0; for (const c of counts.values()) ties += c * c * c - c;
        const mu = nA * nB / 2, varU = nA * nB / 12 * ((N + 1) - ties / (N * (N - 1)));
        p = varU > 0 ? Math.min(1, 2 * normalCdf(-Math.abs(U - mu) / Math.sqrt(varU))) : 1;
    }
    return { nA, nB, U, meanRankA, meanRankB, p, method, direction };
}

// ---- the rows and the words ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
const median = (xs) => { if (!xs.length) return NaN; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export { median };
/**
 * The registered rows from a job's record. rec: { startup: { startupDoneMs, unpauseMs }, tickGapsMs (the first 10 s after the unpause), flips: [{ fracReachedMs | null }], launches: [{ left, presses }],
 * balls: [{ player, inPlayS, end }], jobSeconds, stuck }. Each row: { id, status: HELD | MISSED | NOT READ, read, forecast }.
 */
export function scoreRows(rec, B = BOUNDS) {
    const rows = [], row = (id, status, read) => rows.push({ id, status, read, forecast: FORECAST[id] });
    const awake = !!rec.startup && Number.isFinite(rec.startup.unpauseMs) && Number.isFinite(rec.startup.startupDoneMs) && rec.startup.unpauseMs >= rec.startup.startupDoneMs && rec.startup.unpauseMs <= B.unpauseS * 1000;
    const tickMed = median(rec.tickGapsMs || []);
    const q0 = awake && Number.isFinite(tickMed) && tickMed <= B.medianTickMs;
    row("Q0", q0 ? "HELD" : "MISSED", `unpause ${rec.startup && Number.isFinite(rec.startup.unpauseMs) ? (rec.startup.unpauseMs / 1000).toFixed(1) + " s" : "never"}; median tick ${Number.isFinite(tickMed) ? tickMed.toFixed(1) + " ms" : "none"}`);
    if (!q0) { for (const id of ["QM", "QL", "QN", "QS", "Q1", "Q2"]) row(id, "NOT READ", "Q0 missed"); }
    else {
        const fl = rec.flips || [], ok = fl.filter((f) => Number.isFinite(f.fracReachedMs) && f.fracReachedMs <= B.flipMs).length;
        row("QM", fl.length && ok / fl.length >= B.flipShare ? "HELD" : "MISSED", `${ok} of ${fl.length} presses reached ${B.flipFrac} within ${B.flipMs} ms`);
        const la = rec.launches || [], lok = la.filter((l) => l.left && l.presses <= B.launchPresses).length;
        row("QL", la.length && lok / la.length >= B.launchShare ? "HELD" : "MISSED", `${lok} of ${la.length} new balls left the lane within ${B.launchPresses} presses`);
        const by = Object.fromEntries(PLAYERS.map((p) => [p, (rec.balls || []).filter((b) => b.player === p).map((b) => b.inPlayS)]));
        const nMin = Math.min(...PLAYERS.map((p) => by[p].length));
        row("QN", nMin >= PLAY.minPerPlayer ? "HELD" : "MISSED", PLAYERS.map((p) => `${p} ${by[p].length}`).join(", "));
        if (nMin < PLAY.minPerPlayer) { for (const id of ["QS", "Q1", "Q2"]) row(id, "NOT READ", "QN missed"); }
        else {
            const qs = mannWhitney(by.SCRIPTED, by.NONE), q1 = mannWhitney(by.L600, by.SCRIPTED), q2 = mannWhitney(by.L600, by.NONE);
            row("QS", qs.p < ALPHA && qs.direction === "A" ? "HELD" : "MISSED", `SCRIPTED against NONE p ${qs.p.toExponential(3)} (${qs.method}), mean ranks ${qs.meanRankA.toFixed(1)} / ${qs.meanRankB.toFixed(1)}`);
            const word = q1.p < ALPHA ? (q1.direction === "A" ? "LONGER" : "SHORTER") : "CANNOT";
            rows.push({ id: "Q1", status: word, read: `L600 against SCRIPTED p ${q1.p.toExponential(3)} (${q1.method}), mean ranks ${q1.meanRankA.toFixed(1)} / ${q1.meanRankB.toFixed(1)}`, forecast: FORECAST.Q1, word });
            row("Q2", q2.p < ALPHA && q2.direction === "A" ? "HELD" : "MISSED", `L600 against NONE p ${q2.p.toExponential(3)} (${q2.method})`);
        }
    }
    row("QT", Number.isFinite(rec.jobSeconds) && rec.jobSeconds <= B.jobS ? "HELD" : "MISSED", `${Number.isFinite(rec.jobSeconds) ? rec.jobSeconds.toFixed(0) : "?"} s against ${B.jobS}`);
    return rows;
}
export const Q1_WORDS = Object.freeze({
    LONGER: "ON VPX'S OWN TABLE THE TRAINED BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT",
    SHORTER: "ON VPX'S OWN TABLE THE TRAINED BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT",
    CANNOT: "ON VPX'S OWN TABLE THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT",
});
/** The one line of words. */
export function words(rows) {
    const get = (id) => rows.find((r) => r.id === id) || {};
    if (get("Q0").status !== "HELD") return "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE";
    if (get("QN").status !== "HELD") return `TOO FEW BALLS WERE PLAYED TO ASK (${get("QN").read})`;
    return Q1_WORDS[get("Q1").word] || "NO WORDS";
}
