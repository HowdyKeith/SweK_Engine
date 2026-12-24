// WebGLEngine/tools/ship/headToHead190.mjs -- Round H190 (brain/HEAD_TO_HEAD.md): several cloth steps sent without waiting, the card forming each next
// start itself (nedoResident.steps, nedoResidentChain.mjs). The library its command and gate share.
import * as H35 from "./headToHead135.mjs";
import { median } from "./headToHead177.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { packStep } from "../../physics/learned/nedoResident.mjs";
import { planeRuleOf } from "../../physics/learned/nedoResidentChain.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";

export const STEPS = 300, BATCH = 5, MIN_PAIR_STEPS = 10, AHEAD_USED = 0.95, FRAME = 16.7;
export const WORTH = 0.8, COSTS = 1.02, WORSE = 1.05, BUSY = 0.8, FIVE = 5;
// lab: the iterations the lab picks for that sheet. pairs: whether the sheet must touch itself (null: not asked)
export const CELLS = Object.freeze([["HANG", 5], ["HANG", 10], ["TWIST", 5], ["TWIST", 20], ["DRAPE", 5], ["DRAPE", 10], ["FOLD", 5]]
    .map(([sheet, iterations]) => Object.freeze({ key: `${sheet} ${iterations}`, sheet, iterations, lab: iterations === H35.sceneFor(sheet).iterations, pairs: ["HANG", "TWIST"].includes(sheet) ? false : iterations === H35.sceneFor(sheet).iterations ? true : null })));
export const ARMS = Object.freeze({ ONE: null, EACH: Object.freeze({ together: false }), TOGETHER: Object.freeze({ together: true }) });
export const HOST = Object.freeze(["pack", "encode", "submit", "ahead", "wait", "post"]);
const AT = Object.keys(ARMS);
// H192 (2026-12-24): every function that reads the arm table takes one, defaulting to ARMS -- so H190 reruns exactly as recorded and a later
// round can add an arm without a copy of this harness.
/** The lab's device step (nedoLabScene.makeCloth), and for an arm that chains, how its steps are sent. */
export const optionsOf = (S, id, arms = ARMS) => ({ gradient: LAB_GRADIENT, selfContact: S.contact, devicePairs: true, pairBoxes: true, encodeAhead: true, ...(arms[id] ? { chain: { steps: BATCH, planes: planeRuleOf(S.sc), planesAt: S.sc.planesAt, ...arms[id] } } : {}) });
export const sameBits = (a, b) => { const p = new Uint32Array(a.buffer, a.byteOffset, 2 * a.length), q = new Uint32Array(b.buffer, b.byteOffset, 2 * b.length); return p.length === q.length && p.every((w, i) => w === q[i]); };

/** A batch of steps from step k on: the state after each. ONE takes them one call at a time, the others in one call. */
export async function takeBatch(S, sim, s, k, steps, id, arms = ARMS) {
    const ends = [];
    if (arms[id]) return (await sim.steps(s, Array.from({ length: steps }, (_, i) => { const { planes, ...ctx } = H35.ctxAt(S, S.sc.rest, k + i); return ctx; }), { iterations: S.iterations })).taken;
    for (let i = 0; i < steps; i++) { await sim.step(s, H35.ctxAt(S, s.positions, k + i), { iterations: S.iterations }); ends.push({ positions: s.positions, velocity: s.velocity, pairs: sim.stats.pairs, host: sim.stats.host }); }
    return ends;
}
/** The words in which the card's own start for the last step differs from packStep's. before: the states after the last four steps, oldest first. */
export function startOff(S, words, before, k) {
    const [older, old] = before.slice(-3), want = new Uint32Array(packStep(S.model, old.positions, old.velocity, older.velocity, H35.ctxAt(S, old.positions, k)).buffer);
    return want.length !== words.length ? want.length : want.reduce((c, w, i) => c + (w !== words[i] ? 1 : 0), 0);
}
/** Every arm of a cell from rest, a batch each in turn. resident: makeNedoResident's. { steps, arms: { ID: summary } } */
export async function runCell(c, resident, { steps = STEPS, stampable = true, now = () => performance.now(), arms: ARMSET = ARMS, at: ATSET = null } = {}) {
    const ARMS = ARMSET, AT = ATSET || Object.keys(ARMSET);   // shadowed on purpose: the body below reads the table it was given
    const S = { ...H35.sceneFor(c.sheet), iterations: c.iterations }, spare = 8 * BATCH;   // stamps for steps a full buffer spoils
    const runs = AT.map((id) => ({ id, s: createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n)), ms: [], host: [], stamps: [], pairSteps: 0, most: 0, finite: true, pins: true, off: 0, start: null,
        sim: resident.bind(S.model, S.graph, { ...optionsOf(S, id, ARMS), hostClock: true, ...(stampable ? { stampSteps: steps + spare } : {}) }) }));
    let track = [];
    for (let k = 0, b = 0; k < steps; k += BATCH, b++) {
        const m = Math.min(BATCH, steps - k), ends = {};
        for (let j = 0; j < runs.length; j++) {
            const r = runs[(j + b) % runs.length], from = r.sim.stats.stamped, t = now(), e = (ends[r.id] = await takeBatch(S, r.sim, r.s, k, m, r.id, ARMS));
            r.ms.push((now() - t) / m); r.stamps.push([from, r.sim.stats.stamped]);
            const parts = ARMS[r.id] ? [r.sim.stats.host] : e.map((x) => x.host); r.host.push(Object.fromEntries(HOST.map((h) => [h, parts.reduce((q, x) => q + x[h], 0) / m])));
            e.forEach((x, i) => { r.finite = r.finite && x.positions.every(Number.isFinite); r.pins = r.pins && H35.pinsOn(S, x.positions, k + i); if (!ARMS[r.id]) { r.pairSteps += x.pairs > 0 ? 1 : 0; r.most = Math.max(r.most, x.pairs); } });
        }
        for (const r of runs) if (ARMS[r.id]) r.off += ends[r.id].filter((e, i) => !sameBits(e.positions, ends.ONE[i].positions) || !sameBits(e.velocity, ends.ONE[i].velocity)).length;
        track = [...track, ...ends.ONE].slice(-3);
    }
    const arms = {};
    for (const r of runs) {
        if (ARMS[r.id] && steps > 2) r.start = startOff(S, await r.sim.readStart(), track, steps - 1);
        const gpu = stampable ? (await r.sim.readStamps()).map((v) => v / 1e6) : [], st = r.sim.stats, per = r.stamps.map(([a, z]) => gpu.slice(a, z).reduce((q, v) => q + v, 0));
        arms[r.id] = { steps: r.ms.length * BATCH - (steps % BATCH ? BATCH - (steps % BATCH) : 0), ms: median(r.ms), batch: median(r.ms) * BATCH, gpu: gpu.length ? median(gpu) : null, stamps: gpu.length, busy: gpu.length ? median(per.map((v, i) => v / (r.ms[i] * BATCH))) : null,
                       host: Object.fromEntries(HOST.map((h) => [h, median(r.host.map((x) => x[h]))])), ...(ARMS[r.id] ? { off: r.off, start: r.start } : { pairSteps: r.pairSteps, mostPairs: r.most }),
                       pairs: st.pairs, searches: st.searches, retakes: st.retakes, ahead: st.ahead, submissions: st.submissions, buffers: st.buffers, finite: r.finite, pins: r.pins };
        r.sim.destroy();
    }
    return { steps, arms };
}

// reading: { adapter, cells: { KEY: { steps, arms } } }
const arm = (r, c, a) => (((r.cells || {})[c.key] || {}).arms || {})[a] || {}, pos = (v) => Number.isFinite(v) && v > 0;
export function checks(r) {
    const all = (f) => CELLS.every((c) => AT.every((a) => f(arm(r, c, a), c, a)));
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: all((d) => d.steps === STEPS && d.finite === true && d.pins === true && pos(d.ms) && pos(d.gpu) && d.stamps >= STEPS), what: `every arm took ${STEPS} steps, finite, on its pins, stamped` },
        { id: 3, pass: all((d, c, a) => !ARMS[a] || (d.off === 0 && d.start === 0)), what: "EACH and TOGETHER end every step where ONE does, bit for bit, and the last start the card formed is the host's word for word" },
        { id: 4, pass: CELLS.every((c) => { const p = arm(r, c, "ONE").pairSteps; return c.pairs === null ? true : c.pairs ? p >= MIN_PAIR_STEPS : p === 0; }), what: `pairs in at least ${MIN_PAIR_STEPS} steps of DRAPE 10 and FOLD 5, none of HANG and TWIST` },
        { id: 5, pass: all((d) => d.ahead >= AHEAD_USED * STEPS), what: `commands written ahead used in at least ${100 * AHEAD_USED}% of every arm's steps` },
    ];
}
export const PARTS = Object.freeze(["NOT WAITING IS WORTH IT", "NOT WAITING NEVER COSTS", "ONE SUBMISSION IS WORSE", "THE CARD IS KEPT BUSY", "REAL TIME AT FIVE ITERATIONS", "REAL TIME AT THE LAB'S ITERATIONS"]);
export function partsOf(r) {
    const n = (f) => CELLS.filter(f).length, ms = (c, a) => arm(r, c, a).ms, real = (l) => l.every((c) => ms(c, "EACH") * BATCH <= FRAME);
    const answers = [
        n((c) => ms(c, "EACH") <= WORTH * ms(c, "ONE")) >= FIVE,
        CELLS.every((c) => ms(c, "EACH") <= COSTS * ms(c, "ONE")),
        n((c) => ms(c, "TOGETHER") >= WORSE * ms(c, "EACH")) >= FIVE,
        n((c) => arm(r, c, "EACH").busy >= BUSY) >= FIVE,
        real(CELLS.filter((c) => c.iterations === 5)),
        real(CELLS.filter((c) => c.lab)),
    ];
    return Object.fromEntries(PARTS.map((p, i) => [p, answers[i]]));
}
export const verdictOf = (r) => (checks(r).some((c) => !c.pass) ? "NOT WEIGHED" : Object.entries(partsOf(r)).map(([p, a]) => (a ? p : "NOT: " + p)).join("; "));
export function report(r) {
    if (r.notRun) return ["NOT RUN: " + r.notRun];
    const soft = !adapterIsHardware(r.adapter), f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : "-");
    if (soft && !r.smoke) return [`adapter ${r.adapter}: software, measuring nothing (H103's rule)`];
    const out = soft ? [`adapter ${r.adapter}: software -- a rehearsal, the times mean nothing`] : [`adapter ${r.adapter}`, ...checks(r).map((c) => `check ${c.id} ${c.pass ? "ok" : "FAILED"}: ${c.what}`)];
    for (const c of CELLS) for (const a of AT) {
        const d = arm(r, c, a), one = arm(r, c, "ONE"); if (!d.steps) continue;
        out.push(`${c.key} ${a}: ${f(d.ms)} ms a step (${f(d.ms / one.ms)} of ONE), ${f(d.batch, 1)} ms for ${BATCH}; pass ${f(d.gpu)} ms, card busy ${f(100 * d.busy, 0)}% | ${HOST.map((h) => `${h} ${f(d.host[h])}`).join(", ")} | ` +
                 (ARMS[a] ? `${d.off} steps off, ${d.start} start words off` : `${d.mostPairs} pairs at most in ${d.pairSteps} steps`) + `, ${d.retakes} retakes, ${d.ahead} ahead, ${d.submissions} submissions`);
    }
    return [...out, soft ? "VERDICT: none (a rehearsal)" : "VERDICT: " + verdictOf(r)];
}
