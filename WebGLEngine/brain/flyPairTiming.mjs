// WebGLEngine/brain/flyPairTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyPair-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 37 (committed at 32b938b3a, before this file existed).
//
// THE SECOND LEVEL OF DETAIL, RE-TESTED. One LAUNCH is one page on a fresh browser and device holding 35's three fields -- B (1 body), F1 (1024, one level), F2 (1024, subdiv 2 below r / d 0.05) -- counted, its
// ball levels read, then rounds: B first, then F1 and F2, their order swapped every round (F1, F2 in round 1; F2, F1 in round 2). Pipelined blocks only (brain/flyManyTiming.mjs's handle and pipeBlock). Per launch:
// the GAIN median(F1) - median(F2) and the COST median(F1) - median(B). Across launches: mean, standard deviation, standard error and a 95 percent t interval. Pure but for ./flyManyTiming.mjs (itself pure).
// NOTHING IS ASSERTED ON TIME.
"use strict";
import { manyStats, pipeBlock } from "./flyManyTiming.mjs";

/** Register 37's configuration. */
export const PAIR_REGISTERED = Object.freeze({ size: 256, bodies: 1024, launches: 8, rounds: 2, reps: 10, warmup: 2, frames: 6, advance: 1.5, ring: 2, coarse: Object.freeze({ subdiv: 2, threshold: 0.05 }) });
/** The ways and their fields (35's). */
export const PAIR_WAYS = Object.freeze(["B", "F1", "F2"]);
export const PAIR_FIELDS = Object.freeze({ B: Object.freeze({ bodies: 1, coarse: null }), F1: Object.freeze({ bodies: 1024, coarse: null }), F2: Object.freeze({ bodies: 1024, coarse: PAIR_REGISTERED.coarse }) });
/** The thresholds of register 37. */
export const PAIR_THRESHOLDS = Object.freeze({ fineShare: 0.1, gainMin: 0.4, overCost: 0.2, sdMax: 0.5, costLo: 0.5, costHi: 1.4 });
/** What one lone frame claims for every way. */
export const PAIR_CLAIM = Object.freeze({ calls: 1, cbs: 2 });
/** t(0.975, df) for df 1 to 30 (two-sided 95 percent). */
export const T975 = Object.freeze([12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093, 2.086, 2.080, 2.074, 2.069, 2.064, 2.060, 2.056, 2.052, 2.048, 2.045, 2.042]);

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };

/** The order of round r (0-based): B, then F1, F2 on even rounds and F2, F1 on odd. */
export const roundOrder = (r) => (r % 2 === 0 ? ["B", "F1", "F2"] : ["B", "F2", "F1"]);

/**
 * One launch on `h` (flyManyTiming.makeManyHandle with ladder PAIR_WAYS) and `levels(w)` (the ball fleet's instances per level of way w after its frame): every way counted and its levels read, then `rounds`
 * rounds in roundOrder. Returns { rounds, reps, warmup, counted, levels, order: [[ways]], pipe: { w: stats }, perRound: { w: [medians] }, gain, cost }.
 */
export async function runPairLaunch(h, { levels, rounds = PAIR_REGISTERED.rounds, reps = PAIR_REGISTERED.reps, warmup = PAIR_REGISTERED.warmup } = {}) {
    whole("runPairLaunch", "rounds", rounds, 1); whole("runPairLaunch", "reps", reps, 1); whole("runPairLaunch", "warmup", warmup, 0);
    if (typeof levels !== "function") throw new Error("runPairLaunch: levels(way) reads a way's instances per level");
    if (h.ladder.length !== PAIR_WAYS.length || !PAIR_WAYS.every((w, i) => h.ladder[i] === w)) throw new Error("runPairLaunch: the handle's ladder must be " + PAIR_WAYS.join(", "));
    const counted = {}, lev = {};
    for (const w of PAIR_WAYS) { counted[w] = await h.count(w, 0); lev[w] = await levels(w); }
    const pooled = Object.fromEntries(PAIR_WAYS.map((w) => [w, []])), perRound = Object.fromEntries(PAIR_WAYS.map((w) => [w, []])), order = [];
    for (let r = 0; r < rounds; r++) { const o = roundOrder(r); order.push(o); for (const w of o) { const ms = await pipeBlock(h, w, { reps, warmup }); pooled[w].push(...ms); perRound[w].push(manyStats(ms).median); } }
    const pipe = Object.fromEntries(PAIR_WAYS.map((w) => [w, manyStats(pooled[w])]));
    return { rounds, reps, warmup, counted, levels: lev, order, pipe, perRound, gain: pipe.F1.median - pipe.F2.median, cost: pipe.F1.median - pipe.B.median };
}

/** Mean, standard deviation (n - 1), standard error and the 95 percent t interval of `xs`. Pure. */
export function interval(xs) {
    if (!Array.isArray(xs) || xs.length < 2 || !xs.every(Number.isFinite)) throw new Error("interval: at least two finite values");
    const n = xs.length, mean = xs.reduce((s, x) => s + x, 0) / n, sd = Math.sqrt(xs.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1)), se = sd / Math.sqrt(n);
    if (n - 1 > T975.length) throw new Error(`interval: ${n} values -- the t table runs to ${T975.length + 1}`);
    const t = T975[n - 2];
    return { n, mean, sd, se, t, lo: mean - t * se, hi: mean + t * se };
}

/** Across launches: the gains and costs in launch order, and the interval of each. Pure. */
export function pairStats(launches) {
    if (!Array.isArray(launches) || launches.length < 2) throw new Error("pairStats: at least two launches");
    const gains = launches.map((x) => x.gain), costs = launches.map((x) => x.cost);
    return { gains, costs, gain: interval(gains), cost: interval(costs) };
}

// ---- the forecasts of register 37 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const sum = (a) => (Array.isArray(a) ? a.reduce((s, x) => s + x, 0) : NaN);

/** The rows of register 37: Z1 on any device, Z2 to Z6 on hardware (r.software false). Z7 is the gate's. r = { software, launches: [runPairLaunch] }. */
export function forecastRows(r) {
    const th = PAIR_THRESHOLDS, soft = r.software !== false, rows = [], L = r.launches || [], want = PAIR_REGISTERED.launches;
    const split = (x) => { const a = x.levels.F1, b = x.levels.F2; return Array.isArray(a) && Array.isArray(b) && a.length === 1 && b.length === 2 && sum(b) === sum(a) && sum(a) > 0 && b[0] <= th.fineShare * sum(a); };
    rows.push({ id: "Z1", text: `all ${want} launches ran; every way ${PAIR_CLAIM.calls} call and ${PAIR_CLAIM.cbs} buffers; F2's ball instances equal F1's in every launch, at most ${100 * th.fineShare} percent fine`,
        held: L.length === want && L.every((x) => PAIR_WAYS.every((w) => x.counted[w] && x.counted[w].calls === PAIR_CLAIM.calls && x.counted[w].cbs === PAIR_CLAIM.cbs) && split(x)),
        detail: `${L.length} launches; levels ` + L.map((x) => `F1 ${JSON.stringify(x.levels.F1)} F2 ${JSON.stringify(x.levels.F2)}`).filter((s, i, a) => a.indexOf(s) === i).join(" | ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const st = L.length >= 2 ? pairStats(L) : null, G = st && st.gain, C = st && st.cost;
    hw("Z2", "the 95 percent interval of the mean gain lies above zero", () => ({ held: !!G && G.lo > 0, detail: G ? `${f(G.mean)} ms, ${f(G.lo)} to ${f(G.hi)}` : "fewer than two launches" }));
    hw("Z3", `the mean gain is at least ${th.gainMin} ms`, () => ({ held: !!G && G.mean >= th.gainMin, detail: G ? f(G.mean) + " ms" : "fewer than two launches" }));
    hw("Z4", `the mean gain is at most the mean cost + ${th.overCost} ms`, () => ({ held: !!G && G.mean <= C.mean + th.overCost, detail: G ? `${f(G.mean)} against ${f(C.mean)} ms` : "fewer than two launches" }));
    hw("Z5", `the gain's standard deviation across launches is under ${th.sdMax} ms`, () => ({ held: !!G && G.sd < th.sdMax, detail: G ? f(G.sd) + " ms" : "fewer than two launches" }));
    hw("Z6", `the mean cost is ${th.costLo} to ${th.costHi} ms`, () => ({ held: !!C && C.mean >= th.costLo && C.mean <= th.costHi, detail: C ? `${f(C.mean)} ms (${f(C.lo)} to ${f(C.hi)})` : "fewer than two launches" }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], R = r.launches[0];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; ${r.launches.length} launches, each a fresh page: ${R.rounds} rounds (B, then F1 and F2 in swapped order), ${R.warmup} warm-up and ${R.reps} pipelined steps a block`);
    r.launches.forEach((x, i) => L.push(`  ----  launch ${i + 1}: medians B ${f(x.pipe.B.median)}, F1 ${f(x.pipe.F1.median)}, F2 ${f(x.pipe.F2.median)}; round medians F1 ${x.perRound.F1.map(f).join(", ")}, F2 ${x.perRound.F2.map(f).join(", ")}; GAIN ${f(x.gain)}, cost ${f(x.cost)}; levels F2 ${JSON.stringify(x.levels.F2)}`));
    if (r.launches.length >= 2) {
        const s = pairStats(r.launches);
        L.push(`  ----  the gain F1 - F2 over ${s.gain.n} launches: mean ${f(s.gain.mean)}, sd ${f(s.gain.sd)}, se ${f(s.gain.se)}, 95 percent ${f(s.gain.lo)} to ${f(s.gain.hi)} ms (t ${s.gain.t}); the cost F1 - B: mean ${f(s.cost.mean)}, sd ${f(s.cost.sd)}, 95 percent ${f(s.cost.lo)} to ${f(s.cost.hi)} ms`);
    }
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
