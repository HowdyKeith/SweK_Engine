// WebGLEngine/tools/ship/headToHead186.mjs -- Round H186 (brain/HEAD_TO_HEAD.md): the device step with a search that skips far blocks
// (pairBoxes) and with the next step's commands written while the card is busy (encodeAhead). The library its command and gate share.
import * as H35 from "./headToHead135.mjs";
import { median } from "./headToHead177.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";

export const STEPS = 300, MIN_PAIR_STEPS = 10, AHEAD_USED = 0.95;
export const WORTH = 0.9, GONE = 0.5, COSTS = 1.05, FIFTH = 0.8, LEFT = 0.2, FOUR = 4, THREE = 3;
export const CELLS = Object.freeze([["HANG", 5], ["HANG", 20], ["TWIST", 5], ["TWIST", 20], ["DRAPE", null], ["FOLD", null]]
    .map(([sheet, it]) => Object.freeze({ key: it ? `${sheet} ${it}` : sheet, sheet, iterations: it ?? H35.sceneFor(sheet).iterations, pairs: !it })));
export const ARMS = Object.freeze({ N: { dispatch: "direct" }, A: {}, B: { pairBoxes: true }, E: { encodeAhead: true }, BE: { pairBoxes: true, encodeAhead: true }, S: { searchOnce: true } });
export const armsOf = (c) => Object.keys(ARMS).filter((a) => a !== "S" || !c.pairs);
export const HOST = Object.freeze(["pack", "encode", "submit", "ahead", "wait", "post"]);

/** Every arm of a cell from rest, one step each in turn. resident: makeNedoResident's. { steps, arms: { ID: summary } } */
export async function runCell(c, resident, { steps = STEPS, stampable = true, now = () => performance.now() } = {}) {
    const S = { ...H35.sceneFor(c.sheet), iterations: c.iterations };
    const runs = armsOf(c).map((id) => ({ id, s: createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n)), ms: [], host: [], pairSteps: 0, most: 0, finite: true, pins: true, apart: 0,
        sim: resident.bind(S.model, S.graph, { gradient: LAB_GRADIENT, ...(id === "N" ? {} : { selfContact: S.contact, devicePairs: true }), ...ARMS[id], hostClock: true, ...(stampable ? { stampSteps: steps } : {}) }) }));
    const a = runs.find((r) => r.id === "A");
    for (let k = 0; k < steps; k++) {
        for (let j = 0; j < runs.length; j++) {
            const r = runs[(j + k) % runs.length], ctx = H35.ctxAt(S, r.s.positions, k), t = now();
            await r.sim.step(r.s, ctx, { iterations: S.iterations });
            r.ms.push(now() - t); r.host.push(r.sim.stats.host); if (r.sim.stats.pairs > 0) r.pairSteps++; r.most = Math.max(r.most, r.sim.stats.pairs);
            r.finite = r.finite && r.s.positions.every(Number.isFinite); r.pins = r.pins && H35.pinsOn(S, r.s.positions, k);
        }
        for (const r of runs) if (r.id !== "N") r.apart = Math.max(r.apart, H35.maxDiff(r.s.positions, a.s.positions));
    }
    const arms = {};
    for (const r of runs) {
        const gpu = stampable ? (await r.sim.readStamps()).filter((v) => v > 0).map((v) => v / 1e6) : [], st = r.sim.stats;
        arms[r.id] = { steps: r.ms.length, wall: median(r.ms), gpu: gpu.length ? median(gpu) : null, stamps: gpu.length, host: Object.fromEntries(HOST.map((h) => [h, median(r.host.map((x) => x[h]))])),
                       pairSteps: r.pairSteps, mostPairs: r.most, searches: st.searches, retakes: st.retakes, ahead: st.ahead, finite: r.finite, pins: r.pins, apart: r.apart };
        r.sim.destroy();
    }
    return { steps, arms };
}

// reading: { adapter, cells: { KEY: { steps, arms } } }
const arm = (r, c, a) => (((r.cells || {})[c.key] || {}).arms || {})[a] || {}, pos = (v) => Number.isFinite(v) && v > 0, EMPTY = CELLS.filter((c) => !c.pairs);
export function checks(r) {
    const all = (f) => CELLS.every((c) => armsOf(c).every((a) => f(arm(r, c, a), c, a)));
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: all((d) => d.steps === STEPS && d.finite && d.pins && pos(d.wall) && pos(d.gpu)), what: `every arm took ${STEPS} steps, finite, on its pins, stamped` },
        { id: 3, pass: all((d, c, a) => a === "N" || d.apart === 0), what: "every arm with self-contact ends every step bit-for-bit where A does" },
        { id: 4, pass: CELLS.every((c) => (c.pairs ? arm(r, c, "A").pairSteps >= MIN_PAIR_STEPS : arm(r, c, "A").pairSteps === 0)), what: `pairs in at least ${MIN_PAIR_STEPS} steps of DRAPE and FOLD, none elsewhere` },
        { id: 5, pass: all((d, c, a) => (ARMS[a].encodeAhead ? d.ahead >= AHEAD_USED * STEPS : d.ahead === 0)), what: `the ahead arms used commands written ahead in at least ${100 * AHEAD_USED}% of steps, the others in none` },
    ];
}
export const PARTS = Object.freeze(["BOXES ARE WORTH IT", "MOST OF THE SEARCH IS GONE", "BOXES NEVER COST", "WRITING AHEAD IS WORTH IT", "WRITING AHEAD NEVER COSTS", "TOGETHER, A FIFTH OFF", "WHAT IS LEFT IS WAITING"]);
/** The share of a step's wall that is neither the card's pass nor the host's own work: submission and the round trip. */
export const waiting = (d) => (d.host.submit + d.host.ahead + d.host.wait - d.gpu) / d.wall;
export function partsOf(r) {
    const n = (l, f) => l.filter(f).length, gpu = (c, a) => arm(r, c, a).gpu, wall = (c, a) => arm(r, c, a).wall;
    const answers = [
        n(CELLS, (c) => gpu(c, "B") <= WORTH * gpu(c, "A")) >= FOUR,
        n(EMPTY, (c) => gpu(c, "A") > gpu(c, "S") && (gpu(c, "A") - gpu(c, "B")) / (gpu(c, "A") - gpu(c, "S")) >= GONE) >= THREE,
        CELLS.every((c) => gpu(c, "B") <= COSTS * gpu(c, "A")),
        n(CELLS, (c) => wall(c, "E") <= WORTH * wall(c, "A")) >= FOUR,
        CELLS.every((c) => wall(c, "E") <= COSTS * wall(c, "A")),
        n(CELLS, (c) => wall(c, "BE") <= FIFTH * wall(c, "A")) >= FOUR,
        n(CELLS, (c) => arm(r, c, "BE").host && waiting(arm(r, c, "BE")) >= LEFT) >= FOUR,
    ];
    return Object.fromEntries(PARTS.map((p, i) => [p, answers[i]]));
}
export const verdictOf = (r) => (checks(r).some((c) => !c.pass) ? "NOT WEIGHED" : Object.entries(partsOf(r)).map(([p, a]) => (a ? p : "NOT " + p)).join("; "));
export function report(r) {
    if (r.notRun) return ["NOT RUN: " + r.notRun];
    const soft = !adapterIsHardware(r.adapter), f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : "-");
    if (soft && !r.smoke) return [`adapter ${r.adapter}: software, measuring nothing (H103's rule)`];
    const out = soft ? [`adapter ${r.adapter}: software -- a rehearsal, the times mean nothing`] : [`adapter ${r.adapter}`, ...checks(r).map((c) => `check ${c.id} ${c.pass ? "ok" : "FAILED"}: ${c.what}`)];
    for (const c of CELLS) for (const a of armsOf(c)) {
        const d = arm(r, c, a); if (!d.steps) continue;
        out.push(`${c.key} ${a}: pass ${f(d.gpu)} ms, wall ${f(d.wall)} ms | ${HOST.map((h) => `${h} ${f(d.host[h])}`).join(", ")} | ${f(d.searches / d.steps, 1)} searches a step, ${d.mostPairs} pairs at most in ${d.pairSteps} steps, ${d.ahead} ahead, ${d.retakes} retakes, ${d.apart} m from A`);
    }
    return [...out, soft ? "VERDICT: none (a rehearsal)" : "VERDICT: " + verdictOf(r)];
}
