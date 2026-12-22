// WebGLEngine/tools/ship/headToHead177.mjs -- Round H177 of brain/HEAD_TO_HEAD.md (registered 2026-12-22)
// ---------------------------------------------------------------------------------------------------------------
// THE RESIDENT STEP WITH ITS CONTACT PAIRS FOUND ON THE DEVICE (physics/learned/nedoResidentPairs.mjs, bind option devicePairs)
// against the lab's per-iteration path and H135's halting step, and direct against indirect dispatch on a sheet without contact.
// Opens no device: the command (headToHead177Cmd.mjs) hands the arms' parts in.
// ---------------------------------------------------------------------------------------------------------------
import * as H35 from "./headToHead135.mjs";
import { median, adapterIsHardware } from "./headToHead139.mjs";
import { createState, stepAsync } from "../../physics/learned/nedoSolver.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";
import { triangleClosest, edgeEdgeClosest, SELF_CONTACT } from "../../physics/xpbd/clothSelfContact.mjs";

export { median, adapterIsHardware };
export const STEPS = 150, WORTH = 0.8, PAIRED_TOL = 5e-6, EDGE_TOL = 1e-6, MIN_CONTACT_STEPS = 10;
export const CONTACT_SCENES = Object.freeze(["DRAPE", "FOLD"]);
const PLAIN_SCENE = "TWIST";
// arm: [path, network, bind options]
export const ARMS = Object.freeze({
    L: ["host", "fused"], R: ["resident", "fused", {}], G: ["resident", "fused", { devicePairs: true }], LT: ["host", "tiled"], GT: ["resident", "tiled", { devicePairs: true }],
    I: ["resident", "fused", { dispatch: "indirect" }], D: ["resident", "fused", { dispatch: "direct" }], L0: ["host", "fused"], DT: ["resident", "tiled", { dispatch: "direct" }] });
export const SCENE_ARMS = Object.freeze({ DRAPE: ["L", "R", "G", "LT", "GT"], FOLD: ["L", "R", "G", "LT", "GT"], TWIST: ["I", "D", "L0", "DT"] });

// parts: { networks: { fused, tiled } (input, pinned, graph) -> Promise, residents: { fused, tiled }, dat }
export function stepper(S, arm, parts, contact) {
    const [path, net, o] = ARMS[arm];
    if (path === "host") return { sim: null, step: (s, n) => stepAsync(s, S.model, H35.ctxAt(S, s.positions, n), { iterations: S.iterations, graph: S.graph, network: parts.networks[net], gradient: LAB_GRADIENT, ...(contact ? { selfContact: S.contact, dat: parts.dat } : {}) }),
                                  pairs: (s) => (s.pairs ? s.pairs.vt.length + s.pairs.ee.length : 0) };
    const sim = parts.residents[net].bind(S.model, S.graph, { gradient: LAB_GRADIENT, ...(contact ? { selfContact: S.contact } : {}), ...o });
    return { sim, step: (s, n) => sim.step(s, H35.ctxAt(S, s.positions, n), { iterations: S.iterations }), pairs: (s) => (o.devicePairs ? sim.stats.pairs : s.pairs ? s.pairs.vt.length + s.pairs.ee.length : 0) };
}
/** Every arm of a scene from rest on its own trajectory, one step each in turn, the first arm rotating. Returns { ARM: summary }. */
export async function runScene(name, parts, { steps = STEPS, now = () => performance.now() } = {}) {
    const S = H35.sceneFor(name), contact = CONTACT_SCENES.includes(name), ids = SCENE_ARMS[name];
    const runs = ids.map((id) => ({ id, ...stepper(S, id, parts, contact), s: createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n)), ms: [], np: [], finite: true, pins: true }));
    for (let n = 0; n < steps; n++) for (let j = 0; j < runs.length; j++) {
        const r = runs[(j + n) % runs.length], t = now(); await r.step(r.s, n); r.ms.push(now() - t); r.np.push(r.pairs(r.s));
        r.finite = r.finite && r.s.positions.every(Number.isFinite); r.pins = r.pins && H35.pinsOn(S, r.s.positions, n);
    }
    const out = {};
    for (const r of runs) {
        const c = r.ms.filter((_, i) => r.np[i] > 0), st = r.sim && r.sim.stats;
        out[r.id] = { steps: r.ms.length, median: median(r.ms), contactMedian: c.length ? median(c) : null, contactSteps: c.length, maxPairs: Math.max(0, ...r.np), finite: r.finite, pins: r.pins,
                      ...(st ? { submissions: st.submissions, halts: st.halts, retakes: st.retakes } : {}) };
        if (r.sim) r.sim.destroy();
    }
    return out;
}

// ---------- the same step ----------
const d2 = (a, b) => a.reduce((s, v, q) => s + (v - b[q]) ** 2, 0), at = (x, i) => [x[3 * i], x[3 * i + 1], x[3 * i + 2]];
/** The distance clothSelfContact.detect compares with the query radius, for a packed pair [kind, i0, i1, i2, i3]. */
export function pairDistance(x, [kind, i0, i1, i2, i3]) {
    const p = [i0, i1, i2, i3].map((i) => at(x, i)), mix = (w, ps) => [0, 1, 2].map((q) => ps.reduce((s, v, k) => s + w[k] * v[q], 0));
    if (kind === 0) return Math.sqrt(d2(p[0], mix(triangleClosest(...p[0], ...p[1], ...p[2], ...p[3]), p.slice(1))));
    const [s, t] = edgeEdgeClosest(...p[0], ...p[1], ...p[2], ...p[3]);
    return Math.sqrt(d2(mix([1 - s, s], [p[0], p[1]]), mix([1 - t, t], [p[2], p[3]])));
}
export const listOf = (pairs, faces, edges) => [...pairs.vt.map(([v, f]) => [0, v, faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]]), ...pairs.ee.map(([a, b]) => [1, edges[2 * a], edges[2 * a + 1], edges[2 * b], edges[2 * b + 1]])];
/** Pairs in one list and not the other, and how far the worst of them is from the query radius at x (the snapshot searched). */
export function pairGap(hostList, deviceList, x) {
    const key = (p) => p.join(), A = new Set(hostList.map(key)), B = new Set(deviceList.map(key)), odd = [...hostList.filter((p) => !B.has(key(p))), ...deviceList.filter((p) => !A.has(key(p)))];
    return { odd: odd.length, worst: Math.max(0, ...odd.map((p) => Math.abs(pairDistance(x, p) - SELF_CONTACT.queryRadius))) };
}
/** L drives; at each step R and G take it from L's state. The worst R-G difference, the pair lists, and G against L (reported). */
export async function runPaired(name, parts, { steps = STEPS, onStep = null } = {}) {
    const S = H35.sceneFor(name), L = stepper(S, "L", parts, true), R = stepper(S, "R", parts, true), G = stepper(S, "G", parts, true);
    const w = createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n)), o = { steps: 0, worst: 0, worstStep: -1, same: 0, oddPairs: 0, oddWorst: 0, maxPairs: 0, worstL: 0, worstLStep: -1, finite: true };
    for (let n = 0; n < steps; n++) {
        const r = H35.cloneState(w), g = H35.cloneState(w); R.sim.load(r); G.sim.load(g);
        await L.step(w, n); await R.step(r, n); await G.step(g, n);
        const d = H35.maxDiff(r.positions, g.positions), dl = H35.maxDiff(w.positions, g.positions), p = await G.sim.readPairs();
        await R.sim.sync(r);
        const dev = Array.from({ length: p.count }, (_, k) => Array.from(p.data.subarray(5 * k, 5 * k + 5))), q = pairGap(listOf(r.pairs, S.model.faces, S.model.edges), dev, r.reference);
        o.steps++; if (d === 0) o.same++; if (!(d <= o.worst)) { o.worst = d; o.worstStep = n; } if (dl > o.worstL) { o.worstL = dl; o.worstLStep = n; }
        o.oddPairs += q.odd; o.oddWorst = Math.max(o.oddWorst, q.worst); o.maxPairs = Math.max(o.maxPairs, p.count); o.finite = o.finite && g.positions.every(Number.isFinite);
        if (onStep) onStep(n, d, p.count);
    }
    R.sim.destroy(); G.sim.destroy();
    return o;
}

// reading: { adapter, scenes: { DRAPE: { L, R, G, LT, GT }, FOLD, TWIST: { I, D, L0, DT } }, paired: { DRAPE, FOLD } }
export function checks(r) {
    const every = Object.entries(SCENE_ARMS).flatMap(([s, ids]) => ids.map((a) => (r.scenes[s] || {})[a])), dr = r.scenes.DRAPE || {}, P = CONTACT_SCENES.map((s) => (r.paired || {})[s]);
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: every.every((x) => x && x.steps === STEPS && x.finite && x.pins && x.median > 0), what: `${every.filter((x) => x && x.steps === STEPS && x.finite && x.pins && x.median > 0).length} of ${every.length} arms ran 150 steps, finite, on their pins` },
        { id: 3, pass: ["L", "G"].every((a) => dr[a] && dr[a].contactSteps >= MIN_CONTACT_STEPS), what: `DRAPE contact steps: L ${dr.L && dr.L.contactSteps}, G ${dr.G && dr.G.contactSteps}` },
        { id: 4, pass: P.every((p) => p && p.steps === STEPS && p.finite && p.worst <= PAIRED_TOL && p.oddWorst <= EDGE_TOL), what: CONTACT_SCENES.map((s, i) => (P[i] ? `${s}: worst ${P[i].worst.toExponential(2)} m, same bits on ${P[i].same} of ${P[i].steps}, ${P[i].oddPairs} pair(s) in one list only (${P[i].oddWorst.toExponential(1)} m from the radius)` : `${s}: none`)).join("; ") },
    ];
}
const under = (r, scenes, a, b) => scenes.every((s) => { const x = r.scenes[s] || {}; return !!(x[a] && x[b]) && x[a].median <= WORTH * x[b].median; });
const partsOf = (r) => ({ contact: under(r, CONTACT_SCENES, "G", "L"), tiled: under(r, CONTACT_SCENES, "GT", "LT"), indirect: under(r, [PLAIN_SCENE], "D", "I") });
export function verdictOf(r) {
    const p = partsOf(r), t = `SELF-CONTACT: ${p.contact ? "" : "NOT "}WORTH IT; WITH THE TILED NETWORK: ${p.tiled ? "" : "NOT "}WORTH IT; INDIRECT DISPATCH: ${p.indirect ? "" : "NOT "}THE COST`, bad = checks(r).filter((c) => !c.pass);
    return bad.length ? `NOT WEIGHED (${bad.map((c) => c.id).join(", ")}; unweighed: ${t})` : t;
}
export function report(r) {
    if (!r.scenes) return [`ADAPTER ${r.adapter || "none"}`, `NOT RUN: ${r.notRun || "not a hardware adapter (H103's rule); --allow-software for a smoke"}`];
    const f = (x) => (x ? x.median.toFixed(2) : "-");
    return [`ADAPTER ${r.adapter}`, ...Object.entries(SCENE_ARMS).map(([s, ids]) => `${s}: ${ids.map((a) => `${a} ${f((r.scenes[s] || {})[a])}`).join(", ")} ms per step`),
        ...checks(r).map((c) => `${c.pass ? "ok  " : "FAIL"} ${c.id} ${c.what}`), `VERDICT ${verdictOf(r)}${r.smoke ? " (SMOKE ON A SOFTWARE ADAPTER: NOT THE ROUND)" : ""}`];
}
