// WebGLEngine/brain/vpxLoopV.mjs -- UNNUMBERED (the version is chosen at ship time). ROUND V, a brain trained on a VPX-shaped simulator flies on VPX (brain/VPX_LOOP_V_WIP.md, registered at
// 9e9425ea9 before any of this code). PURE: it imports no Node built-in, starts nothing and opens nothing. The command is tools/ship/vpxLoopV.mjs; the gates are tools/ship/vpxLoopV-selfcheck.mjs
// (pure) and tools/ship/vpxLoopVRun-selfcheck.mjs (the stand-in, and VPX where it is installed). The simulator half is tools/ship/pinballX.mjs.
//
// What is Round Q's to U's is IMPORTED, unchanged. What is new here is what the register's section 1 changes, and nothing else:
//   * THE PLAYERS: NONE, SCRIPTED and X (round V's champion, from brain/pinballXRound.jsonl by its sha), in lexical order, Round Q's permutations over them;
//   * THE ESCAPE: Round S's pulse unchanged; when two pulses (or escapes) in a row there, the lowest ball within 30 VP units of where the other found it, did not free the ball, the next one
//     there is an escape -- the flipper whose pivot is nearer held 1,000 ms, released 200 ms, then three presses of 100 ms on, 100 ms off; freed when the ball's speed is above 50 VP units a
//     second within 2 s after it ends;
//   * THE STRIKE: a rise through 0.1 of a flipper's fraction by SCRIPTED, the ball in play within 3.7 of that pivot, after which (100 ms later, same segment, in play) the ball moves up and is
//     at least 10 units/s faster than at the rise; the read is that later speed, the measure its median;
//   * THE REFERENCE: SCRIPTED on VX audit tables 501 to 512, the first 10 balls of each, every 8 steps, in PinballSimX; Round U's four measures again against it, and the strike;
//   * the rows V0, VK, VE, VG, VP, VH, VN, V1, V2, VT (VR and VA are the simulator half's) and the words.
"use strict";
import { PLAY, ALPHA, BOUNDS, TABLE_VPX, lowestBall, inLane, mannWhitney, median } from "./vpxLoop.mjs";
import { PULSE, PulseRule } from "./vpxLoopS.mjs";
import { SpeedFromPositions } from "./vpxLoopR.mjs";
import { scripted, none } from "./pinball/pinballPlayers.mjs";
import { scriptedOn } from "./pinball/pinballVariant.mjs";
import { makeVariantX, PinballSimX, H_X } from "./pinball/pinballVariantX.mjs";
import { MEASURE, vpxSample, simSample, inPlay, speedsOf, gravityOf, speedOf, kicksAgainstAsks } from "./vpxLoopU.mjs";

export const REGISTRATION_V = Object.freeze({ file: "brain/VPX_LOOP_V_WIP.md", commit: "9e9425ea9", sha256: "91b547600aede77641defa987da1af4dca3afe4aebb95478a5a4afbb570d9c7c" });
/** X: the champion of the simulator half's records (round 8's rule), pinned by its seed and weights sha once those records were committed. */
export const X_BRAIN = Object.freeze({ file: "brain/pinballXRound.jsonl", seed: 7, weightsHash: "6582e02ae8c000edb56a3242382aa1d0280a92f72ed526a62f919700de405389", hidden: Object.freeze([16, 16]) });
export const PLAYERS_V = Object.freeze(["NONE", "SCRIPTED", "X"]);   // lexical order: the order PERMS_V are counted in
export const PERMS_V = Object.freeze((() => { const out = []; const go = (pre, rest) => { if (!rest.length) { out.push(Object.freeze(pre)); return; } rest.forEach((p, i) => go([...pre, p], rest.filter((_, j) => j !== i))); }; go([], [...PLAYERS_V]); return out; })());
/** The player of ball i (from 0): block floor(i / 3) uses PERMS_V[block mod 6] (Round Q's rule over round V's players). */
export const playerOfV = (i) => PERMS_V[Math.floor(i / 3) % 6][i % 3];
/** A player as (obs, sim) -> [left, right]; brainAct(obs) -> outputs for X. */
export function playerFnV(name, brainAct = null) {
    if (name === "NONE") return () => none();
    if (name === "SCRIPTED") return (obs, sim) => scripted(obs, sim);
    if (name === "X") { if (typeof brainAct !== "function") throw new Error("vpxLoopV: X needs its brain"); return (obs) => { const a = brainAct(obs); return [a[0] > 0, a[1] > 0]; }; }
    throw new Error(`vpxLoopV: no player ${name}`);
}

export const ESCAPE = Object.freeze({ afterFails: 2, nearVp: 30, holdMs: 1000, releaseMs: 200, taps: 3, tapOnMs: 100, tapOffMs: 100, freedSpeed: 50, freedWithinS: 2 });
export const ESCAPE_MS = ESCAPE.holdMs + ESCAPE.releaseMs + ESCAPE.taps * (ESCAPE.tapOnMs + ESCAPE.tapOffMs);
export const STRIKE = Object.freeze({ faster: 10, afterS: 0.1 });
export const REFERENCE_V = Object.freeze({ tables: Object.freeze([501, 512]), ballsPerTable: 10, seedBase: 1020001, seedPerTable: 100, timeLimit: 60, strength: 0.5 });
export const FIELD_V = Object.freeze({ x0: 0, x1: 20, y0: 0, y1: H_X });
export const BANDS_V = Object.freeze({ g: Object.freeze([32, 40]), ratio: Object.freeze([0.67, 1.5]), inside: 0.95, freedShare: 0.5 });
export const MIN_V = Object.freeze({ VK: 1, VE: 3, VG: 50, VP: 1000, VH: 30 });
export const FORECAST_V = Object.freeze({ VR: 95, VA: Object.freeze({ LONGER: 25, CANNOT: 45, SHORTER: 30 }), V0: 90, VK: 85, VE: 40, VG: 85, VP: 45, VH: 40, VN: 50, V1: Object.freeze({ LONGER: 8, CANNOT: 37, SHORTER: 55 }), V2: 35, VT: 85 });
export const ROW_IDS_V = Object.freeze(["V0", "VK", "VE", "VG", "VP", "VH", "VN", "V1", "V2", "VT"]);
export const V1_WORDS = Object.freeze({
    LONGER: "ON VPX'S OWN TABLE THE BRAIN TRAINED ON A VPX-SHAPED SIMULATOR KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT",
    SHORTER: "ON VPX'S OWN TABLE THE BRAIN TRAINED ON A VPX-SHAPED SIMULATOR KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT",
    CANNOT: "ON VPX'S OWN TABLE THE BRAIN TRAINED ON A VPX-SHAPED SIMULATOR CANNOT BE TOLD APART FROM THE SCRIPT",
});

// ---- the escape -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The flipper whose pivot is nearer (VP units): 0 left, 1 right; a tie to the left. */
export const nearerSide = (x, y) => (Math.hypot(x - TABLE_VPX.left.x, y - TABLE_VPX.left.y) <= Math.hypot(x - TABLE_VPX.right.x, y - TABLE_VPX.right.y) ? 0 : 1);
/** The escape's press on its side at ms after it began: true held, false released; null once it is over. */
export function escapeHeldAt(ms) {
    if (ms < 0 || ms >= ESCAPE_MS) return null;
    if (ms < ESCAPE.holdMs) return true;
    if (ms < ESCAPE.holdMs + ESCAPE.releaseMs) return false;
    const k = (ms - ESCAPE.holdMs - ESCAPE.releaseMs) % (ESCAPE.tapOnMs + ESCAPE.tapOffMs);
    return k < ESCAPE.tapOnMs;
}
/** Round S's pulse with the escape. step(rec, state) -> null, { kind: "pulse" } or { kind: "escape", side }. Every attempt is kept in .attempts with its freed (true, false, or null not read). */
export class DeadSpotRule {
    constructor() { this.pulse = new PulseRule(); this.speed = new SpeedFromPositions(); this.lastN = null; this.attempts = []; this.pendingEscape = null; }
    /** Two attempts in a row that did not free the ball, near each other, and the ball near the latest of them. */
    escapeDue(b) {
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
        const sp = b ? this.speed.push(t, b.x, b.y) : null;
        const e = this.pendingEscape;
        if (e) {
            const end = e.t + ESCAPE_MS / 1000;
            if (t > end && sp !== null && sp > ESCAPE.freedSpeed) { e.freed = true; this.pendingEscape = null; }
            else if (t - end > ESCAPE.freedWithinS) { e.freed = b ? false : null; this.pendingEscape = null; }
        }
        if (!this.pulse.step(rec, state)) return null;
        const p = this.pulse.pulses[this.pulse.pulses.length - 1];
        if (e && this.pendingEscape === e) { e.freed = null; this.pendingEscape = null; }   // a new attempt before the last escape was read: that one is not read
        if (this.escapeDue(b)) {
            if (this.pulse.pending === p) this.pulse.pending = null;   // the escape is read by its own rule, not the pulse's
            const side = nearerSide(b.x, b.y), a = { kind: "escape", t, x: p.x, y: p.y, side, state, freed: null };
            p.escape = true;
            this.attempts.push(a); this.pendingEscape = a;
            return { kind: "escape", side };
        }
        p.kind = "pulse";
        this.attempts.push(p);   // the pulse's own object: its freed is set by Round S's rule
        return { kind: "pulse" };
    }
    get escapes() { return this.attempts.filter((a) => a.kind === "escape"); }
}

// ---- the samples and the measures -------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Round U's sampler with the player of each sample (null between balls): a new segment when the number of balls changes or a new ball begins. */
export class VpxSamplerV {
    constructor(max = 400000) { this.samples = []; this.seg = 0; this.lastN = null; this.max = max; this.dropped = 0; this.newBalls = 0; }
    newBall() { this.seg++; this.newBalls++; }
    push(rec, player = null) { const n = rec.balls.length; if (this.lastN !== null && n !== this.lastN) this.seg++; this.lastN = n; if (this.samples.length >= this.max) { this.dropped++; return; } this.samples.push({ ...vpxSample(rec, this.seg), p: player }); }
}
/** SCRIPTED on the VX reference tables, every 8 steps: the samples (each marked SCRIPTED) and the pivots per segment. */
export function referenceSamplesV(R = REFERENCE_V) {
    const samples = [], pivots = [];
    let seg = 0;
    for (let k = R.tables[0]; k <= R.tables[1]; k++) {
        const table = makeVariantX(k), ctl = scriptedOn(table);
        for (let i = 0; i < R.ballsPerTable; i++) {
            const s = new PinballSimX({ table, seed: R.seedBase + R.seedPerTable * (k - R.tables[0]) + i, strength: R.strength, timeLimit: R.timeLimit });
            pivots[seg] = table.flippers.map((f) => ({ x: f.x, y: f.y }));
            samples.push({ ...simSample(s, seg), p: "SCRIPTED" });
            while (!s.done) { const [l, r] = ctl(s.observe(), s); s.tick(l, r); samples.push({ ...simSample(s, seg), p: "SCRIPTED" }); }
            seg++;
        }
    }
    return { samples, pivots };
}
/** The strikes: SCRIPTED's rises through 0.1 within 3.7 of that pivot, the ball in play, after which (100 ms later, same segment, in play) it moves up and is 10 units/s faster. pivotsOf(seg) -> [l, r]. */
export function strikesOf(samples, pivotsOf, sp = speedsOf(samples)) {
    const reads = [];
    let rises = 0;
    for (let i = 1; i < samples.length; i++) {
        const s = samples[i], p = samples[i - 1];
        if (p.seg !== s.seg || !inPlay(s) || s.p !== "SCRIPTED" || !sp[i]) continue;
        const pv = pivotsOf(s.seg);
        for (const side of [0, 1]) {
            const a = side === 0 ? p.lf : p.rf, b = side === 0 ? s.lf : s.rf;
            if (!(a < MEASURE.rise && b >= MEASURE.rise)) continue;
            if (Math.hypot(s.x - pv[side].x, s.y - pv[side].y) > MEASURE.reach) continue;
            rises++;
            for (let j = i + 1; j < samples.length && samples[j].seg === s.seg; j++) {
                if (samples[j].t - s.t >= STRIKE.afterS - 1e-9) { const q = sp[j]; if (inPlay(samples[j]) && q && q.vy > 0 && q.v - sp[i].v >= STRIKE.faster) reads.push(q.v); break; }
            }
        }
    }
    return { median: reads.length ? median(reads) : null, n: reads.length, rises };
}
/** The share of samples in play inside VX's playfield (x 0 to 20, y 0 to 55). */
export function placeOfV(samples) {
    const F = FIELD_V; let n = 0, inside = 0;
    for (const s of samples) { if (!inPlay(s)) continue; n++; if (s.x >= F.x0 && s.x <= F.x1 && s.y >= F.y0 && s.y <= F.y1) inside++; }
    return { n, inside: n ? inside / n : null };
}
const r4 = (v) => (Number.isFinite(v) ? Math.round(v * 1e4) / 1e4 : null);
/** Gravity, speed, the strike and the place on one list of samples. */
export function measureV(samples, pivotsOf) {
    const sp = speedsOf(samples), g = gravityOf(samples), v = speedOf(samples, sp), k = strikesOf(samples, pivotsOf, sp), p = placeOfV(samples);
    return { gravity: { g: r4(g.g), kept: g.kept, windows: g.windows }, speed: { median: r4(v.median), p90: r4(v.p90), n: v.n }, strike: { median: r4(k.median), n: k.n, rises: k.rises }, place: { n: p.n, inside: r4(p.inside) }, samples: samples.length };
}
let refCache = null;
/** The VX reference's measures (worked out once a process, handed out as a fresh copy). */
export function referenceMeasuresV(R = REFERENCE_V) {
    if (R === REFERENCE_V && refCache) return JSON.parse(refCache);
    const { samples, pivots } = referenceSamplesV(R), m = measureV(samples, (seg) => pivots[seg]);
    if (R === REFERENCE_V) refCache = JSON.stringify(m);
    return m;
}

// ---- the rows ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const inBand = (v, [lo, hi]) => Number.isFinite(v) && v >= lo && v <= hi;
const ratio = (a, b) => (Number.isFinite(a) && Number.isFinite(b) && b > 0 ? a / b : null);
export const wordOf = (t) => (t.p < ALPHA ? (t.direction === "A" ? "LONGER" : "SHORTER") : "CANNOT");
/** rec: the command's record with asks, kicks, escapes, measures (VPX's) and reference (VX's). The rows V0 to VT. */
export function scoreRowsV(rec, B = BOUNDS) {
    const rows = [], row = (id, status, read, extra = {}) => rows.push({ id, status, read, forecast: FORECAST_V[id], ...extra });
    const awake = !!rec.startup && Number.isFinite(rec.startup.unpauseMs) && Number.isFinite(rec.startup.startupDoneMs) && rec.startup.unpauseMs >= rec.startup.startupDoneMs && rec.startup.unpauseMs <= B.unpauseS * 1000;
    const tickMed = median(rec.tickGapsMs || []);
    const v0 = awake && Number.isFinite(tickMed) && tickMed <= B.medianTickMs;
    row("V0", v0 ? "HELD" : "MISSED", `unpause ${rec.startup && Number.isFinite(rec.startup.unpauseMs) ? (rec.startup.unpauseMs / 1000).toFixed(1) + " s" : "never"}; median tick ${Number.isFinite(tickMed) ? tickMed.toFixed(1) + " ms" : "none"}`);
    const rest = ["VK", "VE", "VG", "VP", "VH", "VN", "V1", "V2"];
    if (!v0) { for (const id of rest) row(id, "NOT READ", "V0 missed"); }
    else {
        const asks = rec.asks || [], kicks = rec.kicks || [], m = kicksAgainstAsks(asks, kicks);
        row("VK", asks.length < MIN_V.VK ? "NOT READ" : m.ok ? "HELD" : "MISSED", `asks ${asks.length}, kicks ${kicks.length} (answering ${m.answered}, a second kick on one ask ${m.twice}, answering none ${m.unanswered})`);
        const esc = (rec.escapes || []).filter((e) => e.freed === true || e.freed === false), freed = esc.filter((e) => e.freed === true).length;
        row("VE", esc.length < MIN_V.VE ? "NOT READ" : freed >= BANDS_V.freedShare * esc.length ? "HELD" : "MISSED", `${freed} of ${esc.length} escapes read freed the ball within ${ESCAPE.freedWithinS} s (${(rec.escapes || []).length} escapes in all; minimum ${MIN_V.VE})`);
        const M = rec.measures, F = rec.reference;
        if (!M || !F) { for (const id of ["VG", "VP", "VH"]) row(id, "NOT READ", "no measures"); }
        else {
            const g = M.gravity.g;
            row("VG", M.gravity.kept < MIN_V.VG ? "NOT READ" : inBand(g, BANDS_V.g) ? "HELD" : "MISSED", `VPX ${Number.isFinite(g) ? g.toFixed(2) : "none"} units/s^2 from ${M.gravity.kept} of ${M.gravity.windows} windows, against VX's ${BANDS_V.g.join(" to ")} (minimum ${MIN_V.VG})`);
            row("VP", M.place.n < MIN_V.VP ? "NOT READ" : Number.isFinite(M.place.inside) && M.place.inside >= BANDS_V.inside ? "HELD" : "MISSED", `${Number.isFinite(M.place.inside) ? (100 * M.place.inside).toFixed(1) : "?"} percent of ${M.place.n} samples in play inside VX's playfield (x 0 to 20, y 0 to ${H_X}; minimum ${MIN_V.VP})`);
            const rh = ratio(M.strike.median, F.strike.median);
            row("VH", M.strike.n < MIN_V.VH || rh === null ? "NOT READ" : inBand(rh, BANDS_V.ratio) ? "HELD" : "MISSED", `after-strike speed VPX ${M.strike.median} / VX ${F.strike.median} = ${rh === null ? "none" : rh.toFixed(3)}; ${M.strike.n} strikes of ${M.strike.rises} rises by SCRIPTED (minimum ${MIN_V.VH})`);
        }
        const counted = (rec.balls || []).filter((b) => b.end === "drain" || b.end === "limit");
        const by = Object.fromEntries(PLAYERS_V.map((p) => [p, counted.filter((b) => b.player === p).map((b) => b.inPlayS)]));
        const nMin = Math.min(...PLAYERS_V.map((p) => by[p].length));
        row("VN", nMin >= PLAY.minPerPlayer ? "HELD" : "MISSED", PLAYERS_V.map((p) => `${p} ${by[p].length}`).join(", ") + `; ended: ${rec.ended}`);
        if (nMin < PLAY.minPerPlayer) { row("V1", "NOT READ", "VN missed"); row("V2", "NOT READ", "VN missed"); }
        else {
            const q1 = mannWhitney(by.X, by.SCRIPTED), w = wordOf(q1), q2 = mannWhitney(by.X, by.NONE);
            row("V1", w, `X against SCRIPTED p ${q1.p.toExponential(3)} (${q1.method}), mean ranks ${q1.meanRankA.toFixed(1)} / ${q1.meanRankB.toFixed(1)}; medians ${PLAYERS_V.map((p) => `${p} ${median(by[p]).toFixed(2)} s`).join(", ")}`, { word: w });
            row("V2", wordOf(q2) === "LONGER" ? "HELD" : "MISSED", `X against NONE p ${q2.p.toExponential(3)} (${q2.method}), mean ranks ${q2.meanRankA.toFixed(1)} / ${q2.meanRankB.toFixed(1)}: ${wordOf(q2)}`);
        }
    }
    row("VT", Number.isFinite(rec.jobSeconds) && rec.jobSeconds <= B.jobS ? "HELD" : "MISSED", `${Number.isFinite(rec.jobSeconds) ? rec.jobSeconds.toFixed(0) : "?"} s against ${B.jobS}`);
    return rows;
}
/** The words, in the register's order. */
export function wordsV(rows, rec = {}) {
    const get = (id) => rows.find((r) => r.id === id) || {};
    if (get("V0").status !== "HELD") return "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE";
    if (get("VN").status !== "HELD") {
        const counted = (rec.balls || []).filter((b) => b.end === "drain" || b.end === "limit"), n = PLAYERS_V.map((p) => `${p} ${counted.filter((b) => b.player === p).length}`).join(", ");
        return `TOO FEW BALLS WERE PLAYED TO ASK (${n} per player; ended: ${rec.ended || "unknown"})`;
    }
    return V1_WORDS[get("V1").word];
}
export { PULSE };
