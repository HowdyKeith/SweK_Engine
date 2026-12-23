// WebGLEngine/tools/ship/headToHead191.mjs -- Round H191 (brain/HEAD_TO_HEAD.md)
// ---------------------------------------------------------------------------------------------------------------
// LOOSE BOXES THAT KNOCK INTO EACH OTHER AND LINKS THAT FOLD ONTO EACH OTHER. H178's loose boxes and chain never bring two bodies together, so
// contact is asked in two scenes where they meet: three boxes thrown together in the air, and a chain let go to pile up on the floor. The contact
// is H187's (nedoBoxContact.mjs), less the pairs a hinge joins; the solvers' steps and the reference are H178's. Two questions, kept apart:
//   ownRun         a solver runs the scene by itself: do bodies sink into each other, do hinges open, is sideways momentum kept?
//   sameProblems   every solver answers the same steps, those of the converged run, from the same start: which answer is closer?
// ---------------------------------------------------------------------------------------------------------------
import * as H78 from "./headToHead178.mjs";
import * as R from "../../physics/learned/nedoRigid.mjs";
import { deepestOverlap, boxContacts } from "../../physics/learned/nedoBoxContact.mjs";
import { REFERENCES } from "./headToHead96.mjs";
import { median } from "./headToHead177.mjs";

export const SCENES = Object.freeze(["KNOCK", "PILE"]), ITERS = H78.ITERS, STEPS = Object.freeze({ KNOCK: 180, PILE: 300 }), WHOLE = "LBFGS-2000";
export const CONVERGED = 0.995, NEGATIVE = -1e-6, GRADIENT = 1e-5, MEET = 40, SUNK = 0.04, DEEPER = 1.5, DEEPER_BY = 1e-3, KEPT = 0.01, KEPT_WHOLE = 1e-6;
export const SHORT = Object.freeze(["RIGID", "LBFGS"].flatMap((a) => ITERS.map((k) => `${a}-${k}`))), ARMS = Object.freeze([...SHORT, WHOLE]);
export const worldOf = (scene, options) => (scene === "KNOCK" ? R.knockWorld(options) : R.pileWorld(options));
const finite = (p) => p.pos.every(Number.isFinite) && p.quat.every(Number.isFinite), touching = (w, s) => boxContacts(w.half, s.pos, s.quat, w.cfg.band, w.hinged).length > 0;

/** The lowest corner of any body. */
export const lowest = (world, s) => Math.min(...world.corners.flatMap((list, b) => list.map((c) => s.pos[3 * b + 1] + R.rotate(Array.from(s.quat.slice(4 * b, 4 * b + 4)), c)[1])));
const sideways = (world, vel) => [0, 2].map((c) => world.mass.reduce((t, m, b) => t + m * vel[3 * b + c], 0));
/** One solver's own run: { finite, touched (steps two bodies are within the band), deepest (m), open (m, the widest hinge), drift (the most the sideways
 *  momentum strays before any corner is within the band of the floor, over the sum of m |v| at the start), airborne (steps), speed (m/s, at the end) }. */
export function ownRun(scene, id, W, steps = STEPS[scene]) {
    const w = worldOf(scene), s = R.rigidState(w), [kind, k] = id.split("-"), start = sideways(w, w.vel), size = w.mass.reduce((t, m, b) => t + m * Math.hypot(...w.vel.slice(3 * b, 3 * b + 3)), 0);
    const o = { steps: 0, finite: true, touched: 0, deepest: 0, open: 0, drift: 0, airborne: 0, speed: 0 }; let air = size > 0;
    for (let n = 0; n < steps; n++) {
        H78.rigidAdvance(w, W, s, kind, Number(k)); o.steps++; if (!finite(s)) { o.finite = false; break; }
        o.touched += touching(w, s) ? 1 : 0; o.deepest = Math.max(o.deepest, deepestOverlap(w.half, s.pos, s.quat, w.hinged)); o.open = Math.max(o.open, R.openHinge(w, s)); o.speed = Math.max(...s.vel.map(Math.abs));
        if (air && lowest(w, s) < w.cfg.contactRadius) air = false;
        if (air) { o.airborne++; o.drift = Math.max(o.drift, Math.hypot(...sideways(w, s.vel).map((v, i) => v - start[i])) / size); }
    }
    return o;
}
/** Every short arm on the steps of the converged run: { steps, meet (steps in which two bodies are within the band, at the start or the end), converged,
 *  gaps: { ARM: [per step: { g (null where the step has nothing to solve), meet }] } }. NeDO keeps its own history from step to step. */
export function sameProblems(scene, W, { steps = STEPS[scene], arms = SHORT, log = null } = {}) {
    const w = worldOf(scene), s = R.rigidState(w), memory = Object.fromEntries(arms.map((id) => [id, { past: null, logScale: null }])), out = { steps: 0, meet: 0, converged: 0, gaps: Object.fromEntries(arms.map((id) => [id, []])) };
    let was = touching(w, s);
    for (let n = 0; n < steps; n++) {
        const problem = R.rigidProblem(w, s), E = (a, b) => R.rigidDifference(w, a, b, problem.ctx);
        const answers = arms.map((id) => { const [kind, k] = id.split("-"); return kind === "RIGID" ? R.rigidIterate(w, memory[id], problem, W, Number(k)) : H78.rigidLbfgs(w, problem, problem.start, { ...REFERENCES.h101, maxIterations: Number(k) }).pose; });
        const ref = H78.pickReference([problem.target, problem.start].map((p) => H78.rigidLbfgs(w, problem, p)), (b, a) => E(b.pose, a.pose)), room = E(problem.target, ref.pose);
        R.rigidFinish(w, s, ref.pose); const is = touching(w, s), meet = was || is; was = is; out.steps++; out.meet += meet ? 1 : 0; out.converged += ref.converged ? 1 : 0;
        arms.forEach((id, i) => out.gaps[id].push({ g: H78.gapOf({ above: E(answers[i], ref.pose), room }), meet }));
        if (log && n % 60 === 59) log(`${scene} step ${n + 1}: ${out.meet} steps in contact, reference ${out.converged} of ${out.steps}`);
    }
    return out;
}
const gapsOf = (list, meet) => list.filter((x) => x.g !== null && (!meet || x.meet)).map((x) => x.g);
/** An arm's median gap over the steps in contact (or over all of them): null when there are none. */
export const medianOf = (list, meet = true) => { const l = gapsOf(list, meet); return l.length ? median(l) : null; };
/** The deepest two bodies (not hinged to each other) sink into each other when contact is left out: what it has to prevent. */
export function without(scene, steps = STEPS[scene]) {
    const w = worldOf(scene, { collide: false }), s = R.rigidState(w); let deepest = 0;
    for (let k = 0; k < steps; k++) { H78.rigidAdvance(w, null, s, "LBFGS", 20); deepest = Math.max(deepest, deepestOverlap(w.half, s.pos, s.quat, w.hinged)); }
    return deepest;
}
/** The energy's gradient against central differences at the first step of a run whose bodies press on each other: { error (relative), pressed, step }. */
export function gradientAt(scene) {
    const w = worldOf(scene), s = R.rigidState(w), h = 1e-7; let p, at, E, pressed = false, step = 0;
    for (; step < STEPS[scene] && !pressed; step++) {
        H78.rigidAdvance(w, null, s, "LBFGS", 60); p = R.rigidProblem(w, s); if (!p.ctx.contacts.length) continue;
        at = R.moved(s.pos, s.quat, Float64Array.from({ length: 6 * w.n }, (_, i) => 3e-4 * Math.sin(3 * i + 1))); E = R.rigidEnergy(w, at.pos, at.quat, p.ctx); pressed = E.terms.contact > R.rigidEnergy(w, at.pos, at.quat, { ...p.ctx, contacts: [] }).terms.contact;
    }
    if (!pressed) return { error: Infinity, pressed, step };
    const to = (i, v) => { const d = new Float64Array(6 * w.n); d[i] = v; return R.moved(at.pos, at.quat, d); }; let bad = 0, size = 0;
    for (let i = 0; i < 6 * w.n; i++) { bad = Math.max(bad, Math.abs(R.rigidDifference(w, to(i, h), to(i, -h), p.ctx) / (2 * h) - E.grad[i])); size = Math.max(size, Math.abs(E.grad[i])); }
    return { error: bad / size, pressed, step };
}

/** A run's gaps as the record keeps them ({ g, meet: "0110.." } an arm), and back. */
export const packed = (same) => ({ ...same, gaps: Object.fromEntries(Object.entries(same.gaps).map(([id, l]) => [id, { g: l.map((x) => x.g), meet: l.map((x) => (x.meet ? 1 : 0)).join("") }])) });
export const unpacked = (same) => ({ ...same, gaps: Object.fromEntries(Object.entries(same.gaps).map(([id, { g, meet }]) => [id, g.map((v, i) => ({ g: v, meet: meet[i] === "1" }))])) });

// ---------- grading ----------
// r: { runs: { SCENE: { ARM: ownRun } }, same: { SCENE: sameProblems }, gradients: { SCENE: gradientAt }, without: { SCENE: m } }
const pct = (v) => (100 * v).toFixed(2) + "%", mm = (v) => (1000 * v).toFixed(2) + " mm", sci = (v) => (v === null ? "n/a" : Math.abs(v) >= 0.001 ? v.toFixed(4) : v.toExponential(1));
export function checksOf(r) {
    const whole = SCENES.every((s) => r.runs[s] && ARMS.every((id) => r.runs[s][id]) && r.same[s] && SHORT.every((id) => r.same[s].gaps[id])), lows = SCENES.flatMap((s) => (r.same[s] ? Object.values(r.same[s].gaps).flatMap((l) => gapsOf(l, false)) : []));
    const thrown = whole ? r.runs.KNOCK[WHOLE] : null;
    return [
        { name: "the gradient matches central differences to 1e-5 where bodies press on each other", ok: SCENES.every((s) => r.gradients[s].pressed && r.gradients[s].error <= GRADIENT), detail: SCENES.map((s) => `${s} ${r.gradients[s].error.toExponential(1)}`).join(", ") },
        { name: "the reference converges on at least 99.5% of each scene's steps", ok: whole && SCENES.every((s) => r.same[s].steps === STEPS[s] && r.same[s].converged / r.same[s].steps >= CONVERGED), detail: whole ? SCENES.map((s) => `${s} ${r.same[s].converged} of ${r.same[s].steps}`).join(", ") : "n/a" },
        { name: "every run is finite to its last step, and no gap is below -1e-6", ok: whole && SCENES.every((s) => ARMS.every((id) => r.runs[s][id].finite && r.runs[s][id].steps === STEPS[s])) && lows.every((v) => v >= NEGATIVE), detail: `lowest ${Math.min(...lows).toExponential(1)}` },
        { name: `two bodies meet in at least ${MEET} steps of each converged run, and sink over 4 cm into each other without the contact`, ok: whole && SCENES.every((s) => r.same[s].meet >= MEET && r.without[s] > SUNK), detail: whole ? SCENES.map((s) => `${s} ${r.same[s].meet} steps, ${mm(r.without[s])}`).join(", ") : "n/a" },
        { name: "run to its end, the step keeps the thrown boxes' sideways momentum to one part in a million", ok: !!thrown && thrown.airborne > 30 && thrown.drift <= KEPT_WHOLE, detail: thrown ? `${thrown.drift.toExponential(1)} over ${thrown.airborne} steps in the air` : "n/a" },
    ];
}
const near = (r, s, id, k) => r.runs[s][id][k] <= DEEPER * r.runs[s][WHOLE][k] + DEEPER_BY;
export const partsOf = (r) => [
    { name: "NEDO LETS NOTHING THROUGH", yes: SCENES.every((s) => near(r, s, "RIGID-10", "deepest")) },
    { name: "NEDO HOLDS THE HINGES", yes: near(r, "PILE", "RIGID-10", "open") },
    { name: "NEDO KEEPS MOMENTUM", yes: r.runs.KNOCK["RIGID-10"].drift <= KEPT },
    ...SCENES.map((s) => ({ name: `NEDO AHEAD IN CONTACT ON ${s}`, yes: medianOf(r.same[s].gaps["RIGID-10"]) < medianOf(r.same[s].gaps["LBFGS-10"]) })),
];
export const verdictOf = (r, checks) => (checks.every((k) => k.ok) ? partsOf(r).map((p) => (p.yes ? "" : "NOT: ") + p.name).join("; ") : "NOT WEIGHED");
export function report(r, checks) {
    return [...SCENES.filter((s) => r.runs[s]).flatMap((s) => Object.entries(r.runs[s]).map(([id, a]) => { const l = r.same[s] && r.same[s].gaps[id]; return `${s} ${id}: ${l ? `median gap in contact ${sci(medianOf(l))} over ${gapsOf(l, true).length} steps (all steps ${sci(medianOf(l, false))}); ` : ""}own run: deepest ${mm(a.deepest)}${s === "PILE" ? `, hinges open ${mm(a.open)}` : `, momentum off by ${sci(a.drift)} in ${a.airborne} steps`}, touching ${a.touched} of ${a.steps} steps, ends at ${a.speed.toFixed(2)} m/s`; })),
        ...checks.map((k, i) => `check ${i + 1} ${k.ok ? "holds" : "FAILS"}: ${k.name} (${k.detail})`), "VERDICT: " + verdictOf(r, checks)];
}
