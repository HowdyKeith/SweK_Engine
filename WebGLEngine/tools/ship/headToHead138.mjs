// WebGLEngine/tools/ship/headToHead138.mjs -- H138: a crossing count that means what DAT can see (brain/HEAD_TO_HEAD.md)
// ---------------------------------------------------------------------------------------------------------------
// clothSelfContact.intersections' new `visible` field: a crossing none of whose 5 witnesses is filtered. Measured at
// every step's end on DRAPE and FOLD, H136's 5 starts, two paths: C (the lab's CPU path, H137's, watched by H137's
// classifier too) and R (the resident step with self-contact).
// ---------------------------------------------------------------------------------------------------------------

import * as H35 from "./headToHead135.mjs";
import * as H37 from "./headToHead137.mjs";
import { SEEDS, startFor } from "./headToHead136.mjs";
import { createState, stepAsync, datRadius } from "../../physics/learned/nedoSolver.mjs";
import { datFractions, intersections } from "../../physics/xpbd/clothSelfContact.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";

export { SEEDS };
export const SCENES = Object.freeze(["DRAPE", "FOLD"]);
export const PATHS = Object.freeze(["C", "R"]);
export const STEPS = 150;
export const H137_CROSS_STEPS = Object.freeze([30, 0, 57, 98, 9]);

// Is crossing (e, f) visible: neither end filtered against f, and the edge filtered against none of f's edges.
export function isVisible(e, f, edges, filter, topo) {
    const a = edges[2 * e], b = edges[2 * e + 1];
    return !filter.vt.has(a * topo.nf + f) && !filter.vt.has(b * topo.nf + f) && topo.faceEdges[f].every((g) => !filter.ee.has(e * topo.ne + g));
}

// A projection's classified onsets (H137's classifyProjection) as this round records them, each with its visibility.
export const onsetRecords = (classified, step, edges, filter, topo) =>
    classified.onsets.map((o) => ({ step, status: o.status, kind: o.kind, visible: isVisible(o.e, o.f, edges, filter, topo) }));

// One run. path "C": nedoSolver with forward (the SIMD network), DAT on the CPU, H137's classifier on every projection.
// path "R": arms.resident (makeNedoResident). Returns per-step counts and, for C, the onsets with their visibility.
export async function runOne(scene, path, seed, { forward, resident } = {}, { steps = STEPS, onStep = null } = {}) {
    const S = H35.sceneFor(scene), { faces, edges } = S.model, filter = S.contact.filter, topo = H37.topology(faces, edges), datR = datRadius();
    const s = createState(startFor(S.sc.rest, seed), new Float64Array(3 * S.model.n));
    const sim = path === "R" ? resident.bind(S.model, S.graph, { gradient: LAB_GRADIENT, selfContact: S.contact }) : null;
    const onsets = [];
    let fate = new Map(), n = 0;
    const onProject = (from, to, pairs, reference) => {
        onsets.push(...onsetRecords(H37.classifyProjection(from, to, { filter, pairs, fate, reference, faces, edges, topo, datR }), n, edges, filter, topo));
        fate = new Map();
    };
    const dat = { fractions: (o, d, p, f, e, g) => datFractions(o, d, p, f, e, g, (kind, i, st) => fate.set(kind + ":" + i, st)) };
    const rows = [];
    let finite = true, pins = true;
    for (n = 0; n < steps; n++) {
        if (sim) await sim.step(s, H35.ctxAt(S, s.positions, n), { iterations: S.iterations });
        else await stepAsync(s, S.model, H35.ctxAt(S, s.positions, n), { iterations: S.iterations, graph: S.graph, network: async (i, p) => forward(i, p), gradient: LAB_GRADIENT, selfContact: S.contact, dat, onProject });
        const x = s.positions, c = intersections(x, faces, edges, filter);
        rows.push({ all: c.all, inScope: c.inScope, visible: c.visible });
        finite = finite && x.every(Number.isFinite); pins = pins && H35.pinsOn(S, x, n);
        if (onStep) onStep({ step: n, ...c });
    }
    if (sim) sim.destroy();
    const sum = (k) => rows.reduce((a, r) => a + r[k], 0), firstVisible = rows.findIndex((r) => r.visible > 0);
    return { scene, path, seed, steps: rows.length, finite, pins, all: sum("all"), inScope: sum("inScope"), visible: sum("visible"),
             visibleOverScope: rows.filter((r) => r.visible > r.inScope).length, firstVisible, onsets: path === "C" ? onsets : null };
}

// reading: { steps, runs: [runOne results] }
const runOf = (reading, scene, path, seed) => reading.runs.find((r) => r.scene === scene && r.path === path && r.seed === seed);
export function checks(reading) {
    const out = [], runs = reading.runs;
    const cd = SEEDS.map((k) => runOf(reading, "DRAPE", "C", k));
    out.push({ id: 1, pass: reading.steps === STEPS && cd.every((r, i) => r && r.inScope === H137_CROSS_STEPS[i]),
               what: `C on DRAPE, old count: [${cd.map((r) => (r ? r.inScope : "-")).join(", ")}] against H137's [${H137_CROSS_STEPS.join(", ")}]` });
    const leaks = cd.flatMap((r) => (r ? r.onsets.filter((o) => o.status === "FILTERED" && o.visible) : [])), over = runs.reduce((a, r) => a + r.visibleOverScope, 0);
    out.push({ id: 2, pass: cd.every(Boolean) && !leaks.length && !over, what: `${leaks.length} filtered-route onset(s) counted visible; ${over} step(s) with visible above inScope` });
    const full = SCENES.every((sc) => PATHS.every((p) => SEEDS.every((k) => runOf(reading, sc, p, k))));
    out.push({ id: 3, pass: full && runs.every((r) => r.steps === reading.steps && r.finite && r.pins),
               what: `${runs.length} of ${SCENES.length * PATHS.length * SEEDS.length} runs; short ${runs.filter((r) => r.steps !== reading.steps).length}, non-finite ${runs.filter((r) => !r.finite).length}, pin misses ${runs.filter((r) => !r.pins).length}` });
    const dirty = runs.filter((r) => r.visible > 0);
    out.push({ id: 4, pass: full && !dirty.length, what: dirty.length ? "visible crossings on " + dirty.map((r) => `${r.scene} ${r.path} seed ${r.seed} (${r.visible}, first at step ${r.firstVisible})`).join("; ") : "no visible crossing on any run" });
    return out;
}
export function verdictOf(reading) {
    const c = checks(reading);
    if (c.slice(0, 3).some((x) => !x.pass)) return "NOT WEIGHED";
    return c[3].pass ? "CLEAN" : "NOT CLEAN (" + reading.runs.filter((r) => r.visible > 0).map((r) => `${r.scene} ${r.path} seed ${r.seed} from step ${r.firstVisible}`).join(", ") + ")";
}
export function report(reading) {
    const lines = [`H138 -- the visible crossing count, ${reading.steps} steps (${reading.adapter || "adapter unknown"})`];
    for (const r of reading.runs)
        lines.push(`  ${r.scene} ${r.path} seed ${r.seed}: crossing-steps ${r.all} in all, ${r.inScope} in reach (old), ${r.visible} visible${r.onsets ? `; ${r.onsets.length} onsets, ${r.onsets.filter((o) => o.visible).length} visible` : ""}${r.finite ? "" : ", NON-FINITE"}${r.pins ? "" : ", PIN MISS"}`);
    for (const c of checks(reading)) lines.push(`  ${c.pass ? "PASS" : "FAIL"}  ${c.id}: ${c.what}`);
    lines.push("  verdict: " + verdictOf(reading));
    return lines;
}
