// WebGLEngine/tools/ship/headToHead183.mjs -- Round H183 of brain/HEAD_TO_HEAD.md (registered 2026-12-23)
// ---------------------------------------------------------------------------------------------------------------
// WHERE HANG'S EXTRA 9 ms GO. H181 timed the device step on HANG at 12.45 ms a step with self-contact on and 3.45 with it off, though
// HANG never forms a pair. Two things cost time on a pairless sheet: the brute-force contact search that runs whenever DAT refreshes its
// snapshot (physics/learned/nedoResidentPairs.mjs: 441 vertices x 800 faces + 1,240 edges x their successors, about 1.1 million distance
// tests), and the contact kernels, which are dispatched at the pair buffer's CAPACITY (2,048) in every prepare round and iteration however
// few pairs there are. Four arms separate them: A self-contact off, B the tree as it stands, C no search after the first (searchOnce),
// D capacity 16. On a sheet that never forms a pair, C and D cannot change the step -- check 3 holds that on the card.
// Opens no device: the command (headToHead183Cmd.mjs) hands the arms' parts in.
// ---------------------------------------------------------------------------------------------------------------
import * as H35 from "./headToHead135.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { median } from "./headToHead177.mjs";
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";

export { median };
export const STEPS = 150, SHARE = 0.6, ADDS_TOL = 0.25, ONE_COST = 2.5, REPRO = 0.3, SMALL_CAP = 16;
/** The bind options of each arm, on H176's tiled network with the lab's exact gradient. A has no self-contact at all. */
export const ARMS = Object.freeze({
    A: Object.freeze({ contact: false, bind: Object.freeze({ dispatch: "direct" }) }),
    B: Object.freeze({ contact: true, bind: Object.freeze({ devicePairs: true }) }),
    C: Object.freeze({ contact: true, bind: Object.freeze({ devicePairs: true, searchOnce: true }) }),
    D: Object.freeze({ contact: true, bind: Object.freeze({ devicePairs: true, pairCapacity: SMALL_CAP }) }),
});
export const ALL_ARMS = Object.freeze(["A", "B", "C", "D"]), AB = Object.freeze(["A", "B"]);
// The sheets that never form a pair (H107's filter, measured again by check 3) carry all four arms; DRAPE and FOLD carry A and B, since C
// would use a stale list and D would spend the run growing its buffer.
export const PLAIN = Object.freeze(["HANG", "TWIST"]), TOUCHING = Object.freeze(["DRAPE", "FOLD"]), COUNTS = Object.freeze([5, 20]);
const cell = (sheet, iterations, arms) => Object.freeze({ key: `${sheet} ${iterations}`, sheet, iterations, arms, plain: PLAIN.includes(sheet) });
export const CELLS = Object.freeze([...PLAIN.flatMap((s) => COUNTS.map((k) => cell(s, k, ALL_ARMS))), ...TOUCHING.map((s) => cell(s, 5, AB))]);
/** What H181 and H179 measured on the GTX 1080 for arms A and B, for check 4: [A, B] median ms a step. */
export const RIG = Object.freeze({ "HANG 5": [3.449, 12.453], "HANG 20": [11.803, 23.679], "TWIST 5": [3.238, 4.826], "TWIST 20": [11.646, 17.313] });

/** One arm of a cell: the device step bound as the arm says. parts: { networks: { tiled }, residents: { tiled } }. */
export function stepper(S, id, parts) {
    const a = ARMS[id], sim = parts.residents.tiled.bind(S.model, S.graph, { gradient: LAB_GRADIENT, ...(a.contact ? { selfContact: S.contact } : {}), ...a.bind });
    return { sim, step: (s, n) => sim.step(s, H35.ctxAt(S, s.positions, n), { iterations: S.iterations }) };
}
/** A cell: its arms from rest on their own trajectories, one step each in turn with the first rotating, then B against C and D bit for bit. */
export async function runCell(c, parts, { steps = STEPS, now = () => performance.now() } = {}) {
    const S = { ...H35.sceneFor(c.sheet), iterations: c.iterations }, n = S.model.n;
    const runs = c.arms.map((id) => ({ id, ...stepper(S, id, parts), s: createState(Float64Array.from(S.sc.rest), new Float64Array(3 * n)), ms: [], np: [], xs: [], finite: true, pins: true }));
    for (let k = 0; k < steps; k++) for (let j = 0; j < runs.length; j++) {
        const r = runs[(j + k) % runs.length], t = now();
        await r.step(r.s, k);
        r.ms.push(now() - t); r.np.push(r.sim.stats.pairs); r.xs.push(Float64Array.from(r.s.positions));
        r.finite = r.finite && r.s.positions.every(Number.isFinite); r.pins = r.pins && H35.pinsOn(S, r.s.positions, k);
    }
    const B = runs.find((r) => r.id === "B"), arms = {};
    for (const r of runs) {
        arms[r.id] = { steps: r.ms.length, median: median(r.ms), maxPairs: Math.max(0, ...r.np), finite: r.finite, pins: r.pins,
                       searches: r.sim.stats.searches, perStep: r.sim.stats.searches / r.ms.length, submissions: r.sim.stats.submissions, retakes: r.sim.stats.retakes,
                       offB: r.id === "B" || !B ? 0 : Math.max(...r.xs.map((x, i) => H35.maxDiff(x, B.xs[i]))) };
        r.sim.destroy();
    }
    return { arms };
}

// reading: { adapter, cells: { KEY: { arms } } }
const at = (r, c) => (r.cells || {})[c.key], pos = (v) => Number.isFinite(v) && v > 0;
const ms = (r, c, id) => { const a = at(r, c); return a && a.arms && a.arms[id] ? a.arms[id].median : NaN; };
export function checks(r) {
    const full = (c) => { const f = at(r, c).arms[c.arms[0]]; if (!f) return false; const n = f.steps; return n > 0 && c.arms.every((id) => { const x = at(r, c).arms[id]; return x && x.steps === n && x.finite && x.pins && pos(x.median); }); };
    const ran = CELLS.filter((c) => at(r, c) && full(c));
    const arm = (c, id) => { const a = at(r, c); return a && a.arms ? a.arms[id] : null; };
    const plain = CELLS.filter((c) => c.plain), exact = plain.filter((c) => at(r, c) && c.arms.every((id) => arm(c, id) && arm(c, id).maxPairs === 0) && ["C", "D"].every((id) => arm(c, id) && arm(c, id).offB === 0));
    const refs = Object.keys(RIG).filter((k) => CELLS.some((c) => c.key === k)), close = refs.filter((k) => { const c = CELLS.find((x) => x.key === k); return AB.every((id, i) => pos(ms(r, c, id)) && Math.abs(ms(r, c, id) - RIG[k][i]) <= REPRO * RIG[k][i]); });
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: ran.length === CELLS.length, what: `${ran.length} of ${CELLS.length} cells ran every arm to the end, finite, on their pins` },
        { id: 3, pass: exact.length === plain.length, what: `${exact.length} of ${plain.length} pairless cells: no arm found a pair, and C and D end every step where B does (${plain.map((c) => `${c.key} C ${arm(c, "C") ? arm(c, "C").offB : "-"} D ${arm(c, "D") ? arm(c, "D").offB : "-"}`).join("; ")})` },
        { id: 4, pass: refs.length === Object.keys(RIG).length && close.length === refs.length, what: `${close.length} of ${refs.length} cells have A and B within ${100 * REPRO}% of H181's and H179's medians` },
    ];
}
/** A cell's extra time with self-contact on, and what each probe gives back. */
export function sharesOf(r, c) {
    const A = ms(r, c, "A"), B = ms(r, c, "B"), C = ms(r, c, "C"), D = ms(r, c, "D"), extra = B - A;
    const per = at(r, c) && at(r, c).arms && at(r, c).arms.B ? at(r, c).arms.B.perStep : NaN;
    return { A, B, C, D, extra, search: (B - C) / extra, capacity: (B - D) / extra, msPerSearch: pos(per) ? (B - C) / per : NaN, perStep: per,
             addsUp: Number.isFinite(extra) && extra > 0 && Math.abs((B - C) + (B - D) - extra) <= ADDS_TOL * extra };
}
const whereOf = (s) => (!Number.isFinite(s.search) || !Number.isFinite(s.capacity) ? "NOT READ"
    : s.search >= SHARE && s.search >= s.capacity ? "SEARCH" : s.capacity >= SHARE ? "CAPACITY" : "SPLIT");
export function partsOf(r) {
    const C = (sheet, k) => CELLS.find((c) => c.sheet === sheet && c.iterations === k), S = (sheet, k) => sharesOf(r, C(sheet, k));
    const out = { where: {}, addsUp: {}, agrees: {}, oneCost: {} };
    for (const k of COUNTS) {
        const h = S("HANG", k), t = S("TWIST", k);
        out.where[k] = whereOf(h); out.addsUp[k] = h.addsUp;
        out.agrees[k] = Number.isFinite(h.search) && Number.isFinite(t.search) && (h.search >= h.capacity) === (t.search >= t.capacity);
        const a = h.msPerSearch, b = t.msPerSearch;
        out.oneCost[k] = pos(a) && pos(b) && Math.max(a / b, b / a) <= ONE_COST;
    }
    return out;
}
export function verdictOf(r) {
    if (checks(r).some((c) => !c.pass)) return "NOT WEIGHED";
    const p = partsOf(r), yes = (b) => (b ? "" : "NOT ");
    return [...COUNTS.map((k) => `WHERE ${k}: ${p.where[k]}`), `${yes(COUNTS.every((k) => p.addsUp[k]))}ADDS UP`,
            `${yes(COUNTS.every((k) => p.agrees[k]))}TWIST AGREES`, `${yes(COUNTS.every((k) => p.oneCost[k]))}ONE COST`].join("; ");
}
export function report(r) {
    if (r.notRun) return ["NOT RUN: " + r.notRun];
    const soft = !adapterIsHardware(r.adapter);
    // A software adapter measures no time (H103's rule). A rehearsal still prints the rows, so the probes can be read there: whether an arm
    // found a pair, whether C and D end where B does, how often the search ran. Its milliseconds are not a reading and no verdict is given.
    if (soft && !r.smoke) return [`adapter ${r.adapter}: software, measuring nothing (H103's rule)`];
    const out = soft ? [`adapter ${r.adapter}: software -- a rehearsal, so the rows below are plumbing only and the times mean nothing`]
        : [`adapter ${r.adapter}`, ...checks(r).map((c) => `check ${c.id} ${c.pass ? "ok" : "FAILED"}: ${c.what}`)];
    for (const c of CELLS) {
        const a = at(r, c); if (!a) continue;
        const s = sharesOf(r, c), f = (v) => (Number.isFinite(v) ? v.toFixed(2) : "-"), pct = (v) => (Number.isFinite(v) ? (100 * v).toFixed(0) + "%" : "-");
        out.push(`${c.key}: ${c.arms.map((id) => `${id} ${f(a.arms[id].median)}`).join("  ")} ms  |  extra ${f(s.extra)}  search ${pct(s.search)}  capacity ${pct(s.capacity)}  | B searches a step ${f(s.perStep)}, ${f(s.msPerSearch)} ms each  | pairs ${a.arms.B ? a.arms.B.maxPairs : "-"}${c.plain ? `, C and D off B by ${["C", "D"].map((id) => a.arms[id] ? a.arms[id].offB : "-").join(" and ")} m` : ""}`);
    }
    if (soft) return out;
    const p = partsOf(r);
    out.push(...COUNTS.map((k) => `at ${k} iterations: ${p.where[k]}, adds up ${p.addsUp[k]}, TWIST agrees ${p.agrees[k]}, one cost ${p.oneCost[k]}`));
    out.push(`VERDICT: ${verdictOf(r)}`);
    return out;
}
