// WebGLEngine/brain/flyLodTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyLod-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 35 (committed at 9b68f54cf, before this file existed).
//
// A SECOND LEVEL OF DETAIL FOR THE MANY BODIES. 2p's one-pass atlas frame (brain/flyManyTiming.mjs's handle, its pipelined block and lone steps) on three fields, ALTERNATED in rounds in the order B, F1, F2:
//   (B) 2p's 1-body field, one level.   (F1) 2p's 1024 bodies, one level (subdiv 4).   (F2) the same 1024 bodies, two levels: subdiv 4 while r / d >= 0.05, subdiv 2 below (buildMovingFields' `coarse`).
// Counted: calls and buffers of one lone frame per way, and after it the ball fleet's instances per level over the six faces. The picture: F2's words repeat; per frame the largest cone-average change F2 against F1,
// beside F1 against B. Pure but for ./flyManyTiming.mjs (itself pure): no node import. NOTHING IS ASSERTED ON TIME.
"use strict";
import { manyStats, pipeBlock, loneSteps } from "./flyManyTiming.mjs";

/** Register 35's configuration. */
export const LOD_REGISTERED = Object.freeze({ size: 256, bodies: 1024, rounds: 3, reps: 10, warmup: 2, lone: 4, frames: 6, advance: 1.5, ring: 2, coarse: Object.freeze({ subdiv: 2, threshold: 0.05 }) });
/** The ways, in the order each round runs them: the field's bodies and its levels. */
export const LOD_WAYS = Object.freeze(["B", "F1", "F2"]);
export const LOD_FIELDS = Object.freeze({ B: Object.freeze({ bodies: 1, coarse: null }), F1: Object.freeze({ bodies: 1024, coarse: null }), F2: Object.freeze({ bodies: 1024, coarse: LOD_REGISTERED.coarse }) });
/** The thresholds of register 35. */
export const LOD_THRESHOLDS = Object.freeze({ fineShare: 0.1, pictureShare: 0.1, f1Lo: 2.6, f1Hi: 4.6, gain: 1.5, overB: 0.5, p90OverMedian: 2 });
/** What one lone frame claims for every way. */
export const LOD_CLAIM = Object.freeze({ calls: 1, cbs: 2 });

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));

/** The largest change of a cone average (word 3k, k < n) between two gathers' words. Pure. */
export function maxConeChange(a, b, n) {
    whole("maxConeChange", "n", n, 1);
    if (!(a && b) || a.length < 3 * n || b.length < 3 * n) throw new Error(`maxConeChange: two gathers of at least ${3 * n} words`);
    let m = 0; for (let k = 0; k < n; k++) { const d = Math.abs(a[3 * k] - b[3 * k]); if (!(d <= m)) m = d; }
    return m;
}

/** The fleet `fleet`'s instances per level, summed over `scenes` (each a gpuDriven scene after a frame: readCountsByFleet). [count at level 0, level 1, ...]. */
export async function fleetLevels(scenes, fleet = "ball") {
    if (!Array.isArray(scenes) || !scenes.length) throw new Error("fleetLevels: at least one scene");
    let sum = null;
    for (const sc of scenes) {
        const by = await sc.readCountsByFleet();
        const f = by && by.find((x) => x.name === fleet);
        if (!f) throw new Error(`fleetLevels: no fleet ${fleet} in a scene's counts`);
        sum = sum ? sum.map((x, i) => x + f.counts[i]) : [...f.counts];
    }
    return sum;
}

/**
 * The whole measurement on `h` (flyManyTiming.makeManyHandle with ladder LOD_WAYS) and `levels(w)` (the ball fleet's instances per level of way w's field after its last frame; fleetLevels of its scenes), `n` the
 * gather's axes: every way counted and its levels read after that frame; every way's words for every flight frame, F2's twice; then `rounds` rounds of B, F1, F2, each a pipelined block and `lone` lone steps.
 * Returns { ways, rounds, reps, warmup, lone, frames, counted, levels, repeat: [bool], change: [{ f2f1, f1b }], pipe, alone, perRound }.
 */
export async function runLod(h, { levels, n, rounds = LOD_REGISTERED.rounds, reps = LOD_REGISTERED.reps, warmup = LOD_REGISTERED.warmup, lone = LOD_REGISTERED.lone } = {}) {
    whole("runLod", "rounds", rounds, 1); whole("runLod", "reps", reps, 1); whole("runLod", "warmup", warmup, 0); whole("runLod", "lone", lone, 1); whole("runLod", "n", n, 1);
    if (typeof levels !== "function") throw new Error("runLod: levels(way) reads a way's instances per level");
    if (!LOD_WAYS.every((w, i) => h.ladder[i] === w) || h.ladder.length !== LOD_WAYS.length) throw new Error("runLod: the handle's ladder must be " + LOD_WAYS.join(", "));
    const counted = {}, lev = {};
    for (const w of LOD_WAYS) { counted[w] = await h.count(w, 0); lev[w] = await levels(w); }
    const words = {}; for (const w of LOD_WAYS) { words[w] = []; for (let k = 0; k < h.F; k++) words[w].push(Float32Array.from(await h.raw(w, k))); }
    const repeat = []; for (let k = 0; k < h.F; k++) repeat.push(same(words.F2[k], Float32Array.from(await h.raw("F2", k))));
    const change = words.F2.map((w, k) => ({ f2f1: maxConeChange(w, words.F1[k], n), f1b: maxConeChange(words.F1[k], words.B[k], n) }));
    const pooled = Object.fromEntries(LOD_WAYS.map((w) => [w, []])), alone = Object.fromEntries(LOD_WAYS.map((w) => [w, []])), perRound = Object.fromEntries(LOD_WAYS.map((w) => [w, []]));
    for (let r = 0; r < rounds; r++) for (const w of LOD_WAYS) {
        const ms = await pipeBlock(h, w, { reps, warmup }); pooled[w].push(...ms); perRound[w].push(manyStats(ms).median);
        alone[w].push(...(await loneSteps(h, w, lone)));
    }
    return { ways: [...LOD_WAYS], rounds, reps, warmup, lone, frames: h.F, counted, levels: lev, repeat, change, pipe: Object.fromEntries(LOD_WAYS.map((w) => [w, manyStats(pooled[w])])), alone: Object.fromEntries(LOD_WAYS.map((w) => [w, manyStats(alone[w])])), perRound };
}

// ---- the forecasts of register 35 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const g = (x) => (Number.isFinite(x) ? x.toPrecision(3) : String(x));
const sum = (a) => (Array.isArray(a) ? a.reduce((s, x) => s + x, 0) : NaN);

/** The rows of register 35: L1 to L3 on any device, L4 to L7 on hardware (r.software false). L8 is the gate's. */
export function forecastRows(r) {
    const th = LOD_THRESHOLDS, soft = r.software !== false, rows = [], pm = (w) => (r.pipe[w] ? r.pipe[w].median : NaN);
    rows.push({ id: "L1", text: `every way: one lone frame is ${LOD_CLAIM.calls} call and ${LOD_CLAIM.cbs} command buffers`, held: LOD_WAYS.every((w) => r.counted[w] && r.counted[w].calls === LOD_CLAIM.calls && r.counted[w].cbs === LOD_CLAIM.cbs), detail: LOD_WAYS.map((w) => `${w} ${r.counted[w] ? r.counted[w].calls + "/" + r.counted[w].cbs : "not counted"}`).join("; ") });
    const l1 = r.levels.F1, l2 = r.levels.F2;
    rows.push({ id: "L2", text: `frame 0: F2's ball instances in all equal F1's, and F2's at the fine level are at most ${100 * th.fineShare} percent of them`, held: Array.isArray(l1) && Array.isArray(l2) && l1.length === 1 && l2.length === 2 && sum(l2) === sum(l1) && sum(l1) > 0 && l2[0] <= th.fineShare * sum(l1), detail: `F1 ${JSON.stringify(l1)}, F2 ${JSON.stringify(l2)} (fine, coarse)` });
    const C = r.change || [], Rp = r.repeat || [];
    rows.push({ id: "L3", text: `every flight frame: F2's words repeat, and its largest cone-average change from F1 is at most ${th.pictureShare} x F1's from B`, held: C.length > 0 && Rp.length === C.length && Rp.every((x) => x === true) && C.every((c) => c.f2f1 <= th.pictureShare * c.f1b), detail: C.map((c, k) => `frame ${k} ${Rp[k] ? "repeats" : "DOES NOT REPEAT"}, ${g(c.f2f1)} against ${g(c.f1b)}`).join("; ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    hw("L4", `F1's pipelined median is ${th.f1Lo} to ${th.f1Hi} ms`, () => ({ held: pm("F1") >= th.f1Lo && pm("F1") <= th.f1Hi, detail: f(pm("F1")) + " ms" }));
    hw("L5", `F2's pipelined median <= F1's - ${th.gain} ms`, () => ({ held: pm("F2") <= pm("F1") - th.gain, detail: `${f(pm("F2"))} against ${f(pm("F1"))} ms` }));
    hw("L6", `F2's pipelined median <= B's + ${th.overB} ms`, () => ({ held: pm("F2") <= pm("B") + th.overB, detail: `${f(pm("F2"))} against ${f(pm("B"))} ms` }));
    hw("L7", `F2's pipelined p90 <= ${th.p90OverMedian} x its median`, () => ({ held: r.pipe.F2.p90 <= th.p90OverMedian * pm("F2"), detail: `p90 ${f(r.pipe.F2.p90)}, median ${f(pm("F2"))} ms` }));
    return rows;
}

const NAMES = Object.freeze({ B: "(B) 1 body, one level", F1: "(F1) 1024 bodies, one level", F2: "(F2) 1024 bodies, two levels" });

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], c = LOD_REGISTERED.coarse;
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; the one-pass atlas frame, B, F1 and F2 (subdiv ${c.subdiv} below r / d ${c.threshold}), ALTERNATED in ${r.rounds} rounds: ${r.warmup} warm-up and ${r.reps} pipelined steps, then ${r.lone} lone, per way`);
    L.push(`  ----  counted for one lone frame: ` + r.ways.map((w) => `${w} ${r.counted[w].calls}/${r.counted[w].cbs}`).join("; ") + `; ball instances per level over the six faces, frame 0: ` + r.ways.map((w) => `${w} ${JSON.stringify(r.levels[w])}`).join(", "));
    for (const w of r.ways) {
        const p = r.pipe[w], a = r.alone[w];
        L.push(`  ----  ${NAMES[w]}: pipelined median ${f(p.median)}, p90 ${f(p.p90)}, max ${f(p.max)} (min ${f(p.min)}) ms of ${p.n}; lone median ${f(a.median)}, p90 ${f(a.p90)}, max ${f(a.max)} ms of ${a.n}; round medians ${r.perRound[w].map(f).join(", ")}`);
    }
    L.push(`  ----  the picture, the largest cone-average change per frame, F2 against F1 (F1 against B): ` + r.change.map((x, k) => `frame ${k} ${g(x.f2f1)} (${g(x.f1b)})${r.repeat[k] ? "" : " F2 DID NOT REPEAT"}`).join("; "));
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}

