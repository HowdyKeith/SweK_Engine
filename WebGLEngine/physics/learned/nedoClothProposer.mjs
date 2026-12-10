// WebGLEngine/physics/learned/nedoClothProposer.mjs -- H102 part I
// ---------------------------------------------------------------------------------------------------------------
// THE CLOTH SCENE'S ROUNDHOUSE PROPOSER: NEDO'S ITERATION COUNT, ADJUDICATED BY H96'S STEP GAP.
//
// H98 put H96's three sheets on physics-lab.html with a switch between XPBD and NeDO and an iteration slider (5, 10,
// 20). The proposer turns that slider. Its SCORE is steps per second of the CPU path, so it always wants the fewest
// iterations; its ADJUDICATOR is the one thing on the cloth scene NeDO never sees -- a converged implicit-Euler
// minimiser of the same energy (H96's reference, with H101's stopping rule) -- and it passes a count only when NeDO's
// steps land near that minimum:
//
//     run the scene `steps` steps from rest with NeDO at the candidate count (60 by default, 0.2 s);
//     at every step, solve the SAME step problem to the reference and form H96's step gap
//         gap = (E(x_nedo) - E*) / (E(x_inertial) - E*)
//     pass iff median gap <= 0.01 AND max gap <= 0.1 AND every position finite AND every pin on its target.
//
// The thresholds are round numbers chosen after H99's run printed NeDO's gaps (brain/HEAD_TO_HEAD.md, H102 §3), and
// that is said there.
//
// ONE PROPOSER PER SHEET, because the route (/roundhouse/lab-scene-run) runs every proposer whose instrument is the
// scene's and hands them no page parameters -- it cannot say which of HANG, DRAPE and TWIST the page is showing. So
// the cloth scene has three proposers, one per sheet, all on the instrument `nedo-cloth` (H102 AMENDED before build).
//
// THE KNOB IS THE SLIDER'S INDEX (0, 1, 2 -> 5, 10, 20 iterations), so the adaptive search bisects the three values
// the page offers and never asks for a count the page cannot show. The SCORE is a measured constant per iteration
// (CPU_MS_PER_ITERATION), not a stopwatch per call: runAdaptiveProposer checks the search's direction against the
// score before it bisects, and a timed score could flip that check on a busy box.
//
// The proposer cannot reach the reference. propose / score / search.make build candidates from an iteration count
// and the weights; only adjudicate() calls lbfgs. A candidate is { iterations, index, arm } where arm is
// { id, make(scene, model) -> stepper } -- the same shape H96 and H97 hand runScene -- so the gate can hand the
// adjudicator XPBD's arm as a "candidate" and watch it refuse.
// ---------------------------------------------------------------------------------------------------------------

import * as X96 from "../../tools/ship/headToHead96.mjs";
import { difference } from "../xpbd/incrementalPotential.mjs";
import { meshGraph, loadWeights } from "./nedoNet.mjs";
import { createState, step } from "./nedoSolver.mjs";

export const INSTRUMENT = "nedo-cloth";
export const CLOTH_ITERS = Object.freeze([5, 10, 20]);
export const KEY = Object.freeze({ steps: 60, medianGap: 0.01, maxGap: 0.1 });
// 2026-12-10 -- H104: THE LAB'S WINDOW IS 300 STEPS, NOT KEY.steps. H102 registered and ran a 60-step window (KEY.steps stays 60: it is
// H102's, and H102's command passes it). H104 ran the same key over the full 300 steps on Greener and DRAPE's 10 iterations, accepted over 60,
// went over the 0.1 limit at step 80 (so did 20) -- the sheet settling onto the floor, after the 60-step window closed. A proposer that
// answers the page has to have seen the whole run, so the route's default is H104's 300. It costs about five times H102's per candidate.
export const LAB_STEPS = 300;
// Measured at H102's build: NeDO's CPU path on HANG, median of 20 steps, 78 ms per iteration at 5 and 88 at 20, with
// H101's three runs sharing the box's four cores. The score uses it only for its ORDER (fewer iterations, more steps
// per second), so the box's load moves the number and never the ranking. (H102's registration said "about 80 ms" for
// a whole 20-iteration step; that was wrong by twenty times, and its AMENDED note says so.)
export const CPU_MS_PER_ITERATION = 80;
export const WEIGHTS_FILES = Object.freeze({ manifest: "nedo-2026-12-08.manifest.json", bin: "nedo-2026-12-08.f32.bin" });
export const proposerId = (scene) => "nedo-cloth-" + scene.toLowerCase();

// THE REFERENCE. H102 §2: H101's if its check 5 passes in all three re-graded rounds, H96's if H101 is not needed;
// if check 5 fails under H101's, part I is NOT RUN. Fixed here at build to H101's (the stronger of the two; H101's
// runs are in flight at build) and recorded with every verdict so the reading says which one judged it.
let REFERENCE = "h101";
export const reference = () => REFERENCE;
export function setReference(name) { if (!X96.REFERENCES[name]) throw new Error("nedoClothProposer: no reference " + name); REFERENCE = name; }

// ---- the weights: handed in (a gate, a page) or read from disk by ready() in node ----
let WEIGHTS = null;
export function setWeights(w) { WEIGHTS = w; }
export const weights = () => WEIGHTS;
export async function ready() {
    if (WEIGHTS) return true;
    const fs = await import("node:fs"), url = await import("node:url"), path = await import("node:path");
    const dir = path.dirname(url.fileURLToPath(import.meta.url)) + "/nedo";
    const manifest = JSON.parse(fs.readFileSync(dir + "/" + WEIGHTS_FILES.manifest, "utf8"));
    WEIGHTS = loadWeights(manifest, new Uint8Array(fs.readFileSync(dir + "/" + WEIGHTS_FILES.bin)));
    return true;
}
const NOT_READY = "the NeDO weights are not loaded -- await nedoClothProposer.ready() (node) or setWeights() first";

// A NeDO arm at k iterations (H97's nedoArm, inline so this module does not import a tool's gate library).
export function nedoArm(k, W) {
    return {
        id: "NEDO-" + k, make(scene, model) {
            const graph = meshGraph(model.n, model.edges);
            let state = null;
            return (x, v, n) => {
                if (!state) state = createState(x, v);
                step(state, model, { dt: X96.DT, gravity: scene.gravity, planes: scene.planesAt(x), pinTargets: scene.pinTargets((n + 1) * X96.DT) }, { iterations: k, weights: W, graph });
                return { x: state.positions, v: state.velocity };
            };
        },
    };
}

export function candidateOf(index) {
    const k = CLOTH_ITERS[index];
    if (k === undefined) throw new Error("nedoClothProposer: the slider's index is 0, 1 or 2");
    return { index, iterations: k, arm: WEIGHTS ? nedoArm(k, WEIGHTS) : null };
}

// THE SCORE: steps per second of the CPU path. Bigger is better; the fewest iterations always score highest.
export function score(c) {
    if (!c || !Number.isFinite(c.iterations) || c.iterations <= 0) return -Infinity;
    return 1000 / (c.iterations * CPU_MS_PER_ITERATION);
}

// A gate that drives the ROUTE (which passes no options) shortens the window through SWEK_NEDO_CLOTH_STEPS. Every
// verdict records the steps it ran; H102's check refuses any part I reading that is not its registered 60, which its command passes.
const envSteps = () => { const v = typeof process !== "undefined" && process.env ? +process.env.SWEK_NEDO_CLOTH_STEPS : NaN; return Number.isInteger(v) && v > 0 ? v : null; };

// THE ADJUDICATOR for one sheet. opts.steps shortens the window (a gate); opts.reference overrides the module's.
export function adjudicateOn(sceneName, c, opts = {}) {
    if (!c || !c.arm) return { pass: false, reason: c && c.iterations ? NOT_READY : "no candidate" };
    const steps = opts.steps ?? envSteps() ?? LAB_STEPS, refName = opts.reference || REFERENCE, cfg = X96.REFERENCES[refName];
    if (!cfg) return { pass: false, reason: "no reference " + refName };
    const scene = X96.sceneOf(sceneName), model = X96.modelOf(scene), stepper = c.arm.make(scene, model);
    let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n), finite = true, pins = true, converged = 0;
    const gaps = [];
    for (let n = 0; n < steps; n++) {
        const p = X96.stepProblem(scene, x, v, n), r = X96.lbfgs(model, p.ctx, p.x0, cfg);
        if (r.converged) converged++;
        const nx = stepper(x, v, n);
        finite = finite && nx.x.every(Number.isFinite) && nx.v.every(Number.isFinite);
        if (!finite) break;
        const t = scene.pinTargets((n + 1) * X96.DT);
        pins = pins && scene.pins.every((q, i) => nx.x[3 * q] === t[3 * i] && nx.x[3 * q + 1] === t[3 * i + 1] && nx.x[3 * q + 2] === t[3 * i + 2]);
        const num = difference(model, nx.x, r.x, p.ctx), den = difference(model, p.x0, r.x, p.ctx);
        gaps.push(den < X96.GAP_FLOOR ? null : num / den);
        x = Float64Array.from(nx.x); v = Float64Array.from(nx.v);
    }
    const j = judge({ gaps, finite, pins });
    return { pass: j.pass, reason: j.reason, scene: sceneName, arm: c.arm.id, iterations: c.iterations ?? null,
             steps, ran: gaps.length, median: j.median, max: j.max, leftOut: j.leftOut, finite, pins, reference: refName, refConverged: converged,
             ...(opts.keepGaps ? { gaps } : {}) };   // H104: the per-step gaps, only when asked
}

// THE KEY, on a run's readings: { gaps (null where the denominator is below the floor), finite, pins }.
export function judge({ gaps, finite, pins }) {
    const s = X96.gapStats({ gaps }), median = s.median, max = s.max;
    const pass = finite && pins && median !== null && median <= KEY.medianGap && max <= KEY.maxGap;
    const why = !finite ? "a position went non-finite" : !pins ? "a pin left its target" : median === null ? "no step had a gap" :
        median > KEY.medianGap ? `median step gap ${median.toExponential(2)} > ${KEY.medianGap}` :
        max > KEY.maxGap ? `largest step gap ${max.toExponential(2)} > ${KEY.maxGap}` : "within the key";
    return { pass, reason: (pass ? "ACCEPTED: " : "REFUSED: ") + why, median, max, leftOut: s.leftOut };
}

// The three proposers' registration records (knobRegistry.registerAll hands each to registerProposer).
export function proposerSpecs() {
    return X96.SCENES.map((sc) => ({
        id: proposerId(sc), instrument: INSTRUMENT, knobs: ["iters"], defaultTier: "propose",
        propose: () => CLOTH_ITERS.map((_, i) => candidateOf(i)),
        score: (c) => score(c),
        adjudicate: (c, opts) => adjudicateOn(sc, c, opts),
        search: { make: (i) => candidateOf(i), cheap: 0, costly: CLOTH_ITERS.length - 1, integer: true },
        ready,
        notes: `H102: NeDO's iteration count on the cloth scene's ${sc} sheet (slider index 0/1/2 -> 5/10/20). Score = ` +
               `CPU steps per second (${CPU_MS_PER_ITERATION} ms per iteration, measured), so the fewest iterations win. ` +
               `Key = ${LAB_STEPS} steps from rest (H104; H102 used ${KEY.steps}), each solved to H96's converged reference (H101's stopping rule): ` +
               `median step gap <= ${KEY.medianGap}, largest <= ${KEY.maxGap}, finite, pins on target. NeDO never sees the reference.`,
    }));
}
