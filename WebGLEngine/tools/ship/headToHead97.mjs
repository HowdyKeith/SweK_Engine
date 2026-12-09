// WebGLEngine/tools/ship/headToHead97.mjs -- Round H97 of brain/HEAD_TO_HEAD.md (registered before this was built, amended twice before any run).
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S RELEASED WEIGHTS RUN IN SWEK. NeDO's learned optimizer (physics/learned/nedoNet.mjs, nedoSolver.mjs; the
// converted checkpoint 2026-12-08 in physics/learned/nedo/, Apache-2.0, see NOTICE there) as a third solver on H96's
// three scenes, at 5, 10 and 20 iterations a step, beside REF and XPBD (matched) at the same iterations, graded by
// H96's own runScene, gap and drift. The ports are held to NeDO's own Python (tools/ship/nedo-fixtures.json):
// the forward pass to PyTorch in float64 and float32, the solver step to NeDO's float32 solver on the CPU.
// Reads nothing from disk: the command hands in the weights, the manifest and the fixtures.
// ---------------------------------------------------------------------------------------------------------------
import crypto from "node:crypto";
import * as X96 from "./headToHead96.mjs";
import { buildClothModel, evaluate } from "../../physics/xpbd/incrementalPotential.mjs";
import { loadWeights, forward, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { createState, step, datProject, datRadius } from "../../physics/learned/nedoSolver.mjs";

export const CHECKPOINT_SHA256 = "5df65e05d5b5f9247aa3b35abc78bd22505d395375afcaa14f8263476f85762a";
export const PARAMETERS = 113574;
export const NEDO_ITERS = Object.freeze([5, 10, 20]);
export const SPEED_LIMIT = 10;
export const ARM_IDS = Object.freeze(["REF", ...NEDO_ITERS.map((k) => `XPBD-MATCHED-${k}`), ...NEDO_ITERS.map((k) => `NEDO-${k}`)]);
export const TOL = Object.freeze({ f64: 1e-12, f32: 1e-5, step: 1e-6, move: 1e-8, logScale: 1e-5, update: 1e-4 });

// A NeDO arm: the solver's own state (history, DAT snapshot, previous velocity) carried across the scene's steps.
export function nedoArm(id, iterations, weights) {
    return {
        id, make(scene, model) {
            const graph = meshGraph(model.n, model.edges);
            let state = null;
            return (x, v, n) => {
                if (!state) state = createState(x, v);
                step(state, model, { dt: X96.DT, gravity: scene.gravity, planes: scene.planesAt(x), pinTargets: scene.pinTargets((n + 1) * X96.DT) }, { iterations, weights, graph });
                return { x: state.positions, v: state.velocity };
            };
        },
    };
}

export const ARMS = (weights) => [...X96.XPBD_ARMS().filter((a) => NEDO_ITERS.some((k) => a.id === `XPBD-MATCHED-${k}`)), ...NEDO_ITERS.map((k) => nedoArm(`NEDO-${k}`, k, weights))];

// ---------- the ports against NeDO ----------
export function weightsCheck(manifest, bytes) {
    const sha = crypto.createHash("sha256").update(bytes).digest("hex");
    const count = manifest.tensors.reduce((a, t) => a + t.count, 0);
    return { sha, binOk: sha === manifest.binSha256, checkpointOk: manifest.checkpointSha256 === CHECKPOINT_SHA256, count, countOk: count === PARAMETERS && manifest.parameters === PARAMETERS && 4 * count === bytes.length };
}

export function forwardAgreement(fixtures, W) {
    let f64 = 0, f32 = 0, logScale64 = 0;
    for (const c of fixtures.network) {
        const out = forward(W, { gradient: c.gradient, lastGradient: c.lastGradient, lastUpdate: c.lastUpdate, logScale: c.logScale }, c.pinned, meshGraph(c.n, c.edges));
        for (const [label, sink] of [["f64", (v) => { f64 = Math.max(f64, v); }], ["f32", (v) => { f32 = Math.max(f32, v); }]]) {
            const ref = c[label].update, big = Math.max(...ref.map(Math.abs));
            sink(Math.max(...ref.map((v, i) => Math.abs(v - out.update[i]))) / big);
        }
        logScale64 = Math.max(logScale64, ...c.f64.logScale.map((s, q) => Math.abs(s - out.logScale[q])));
    }
    return { f64, f32, logScale64, cases: fixtures.network.length };
}

// (3a) whole steps from rest against NeDO's solver; (3b) every iteration from NeDO's own recorded state.
export function solverAgreement(fixtures, W) {
    const cases = {};
    for (const c of fixtures.solver) {
        const m = buildClothModel(c.rest, c.faces, c.pinned), graph = meshGraph(m.n, m.edges), st = createState(c.rest, c.velocity);
        const steps = c.steps.map((s) => {
            step(st, m, { dt: X96.DT, gravity: c.gravity, planes: null, pinTargets: s.targets }, { iterations: 5, weights: W, graph });
            return Math.max(...s.positions.map((v, i) => Math.abs(v - st.positions[i])));
        });
        let move = 0, logScale = 0, update = 0, iters = 0;
        c.trace.forEach((t, k) => {
            const out = forward(W, { gradient: t.grad, lastGradient: t.lastGradient, lastUpdate: t.lastUpdate, logScale: t.logScale }, m.pinned, graph);
            const big = Math.max(...t.update.map(Math.abs));
            update = Math.max(update, Math.max(...t.update.map((v, i) => Math.abs(v - out.update[i]))) / big);
            logScale = Math.max(logScale, ...out.logScale.map((s, q) => Math.abs(s - t.newLogScale[q])));
            const prop = t.candidate.map((v, i) => v + t.update[i]), tg = c.steps[Math.floor(k / 5)].targets;
            let r = 0; c.pinned.forEach((p, v) => { if (p) { prop[3 * v] = tg[3 * r]; prop[3 * v + 1] = tg[3 * r + 1]; prop[3 * v + 2] = tg[3 * r + 2]; r++; } });
            const p = datProject(t.reference, prop, t.candidate, datRadius());
            move = Math.max(move, Math.max(...p.positions.map((v, i) => Math.abs(v - t.proposal[i]))));
            iters++;
        });
        cases[c.case] = { steps, move, logScale, update, iterations: iters };
    }
    return cases;
}

// ---------- readings ----------
const f3 = (v) => (v === null || v === undefined ? "n/a" : Math.abs(v) >= 0.01 || v === 0 ? v.toFixed(4) : v.toExponential(2));
const med = (res, s, id) => (res[s].arms[id] ? X96.gapStats(res[s].arms[id]).median : null);
export const bounded = (arm) => !!arm && arm.finite && arm.ran === arm.gaps.length && arm.vmax <= SPEED_LIMIT;

export function verdictOf(res, steps = X96.STEPS) {
    const S = X96.SCENES;
    const A = `NEDO AT 5 ITERATIONS, MEDIAN STEP GAP: ${S.map((s) => `${s} ${f3(med(res, s, "NEDO-5"))}`).join(" / ")}`;
    let wins = 0;
    for (const s of S) for (const k of NEDO_ITERS) { const a = med(res, s, `NEDO-${k}`), b = med(res, s, `XPBD-MATCHED-${k}`); if (a !== null && b !== null && a < b) wins++; }
    const B = `NEDO HAS THE SMALLER MEDIAN GAP THAN XPBD (MATCHED) AT THE SAME ITERATIONS IN ${wins} OF 9`;
    const falls = S.every((s) => { const m = NEDO_ITERS.map((k) => med(res, s, `NEDO-${k}`)); return m.every((v) => v !== null) && m[0] > m[1] && m[1] > m[2]; });
    const C = `NEDO'S GAP FALLS FROM 5 TO 10 TO 20 IN EVERY SCENE: ${falls ? "YES" : "NO"}`;
    const D = `NEDO STAYS BOUNDED AT 5 ITERATIONS IN EVERY SCENE: ${S.every((s) => bounded(res[s].arms["NEDO-5"]) && res[s].arms["NEDO-5"].ran === steps) ? "YES" : "NO"}`;
    const E = `DRIFT FROM IMPLICIT EULER AFTER 1 S, NEDO AT 5: ${S.map((s) => `${s} ${f3(res[s].arms["NEDO-5"] && res[s].arms["NEDO-5"].drift)}`).join(" / ")}`;
    const closer = S.filter((s) => { const a = res[s].arms["NEDO-5"], b = res[s].arms["XPBD-MATCHED-5"]; return a && b && a.drift !== null && b.drift !== null && a.drift < b.drift; }).length;
    const F = `NEDO AT 5 IS CLOSER TO IMPLICIT EULER AFTER 1 S THAN XPBD (MATCHED) AT 5 IN ${closer} OF 3`;
    return [A, B, C, D, E, F].join("; ");
}

// Everything but the scene runs: the weights, the two ports against NeDO, and H96's own readings.
export function agreements(fixtures, weightsInput) {
    const W = loadWeights(weightsInput.manifest, weightsInput.bytes);
    return { weights: weightsCheck(weightsInput.manifest, weightsInput.bytes), forward: forwardAgreement(fixtures, W), solver: solverAgreement(fixtures, W), energy: X96.energyAgreement(fixtures), gradient: X96.gradientAgreement(fixtures), frame: X96.frameIdentity(), constants: X96.constantsOf(), nedo: constantsOf() };
}


export function constantsOf() { return { NEDO_ITERS: NEDO_ITERS.slice(), SPEED_LIMIT, TOL: { ...TOL }, PARAMETERS, CHECKPOINT_SHA256 }; }

const XPBD_IDS = NEDO_ITERS.map((k) => `XPBD-MATCHED-${k}`);

export function checksOf(au, opts = {}) {
    const steps = opts.steps ?? X96.STEPS, w = au.weights, fw = au.forward, sv = au.solver, T = au.nedo.TOL;
    const h96 = X96.checksOf(au, { armIds: XPBD_IDS, steps }).filter((c) => /^(1|4|5|6|7|8|9|10) /.test(c.name));
    const sameFns = X96.SCENES.every((s) => Object.values(au.results[s].arms).every((a) => Array.isArray(a.gaps) && "drift" in a && "excess" in a));
    const stepOk = sv.hang && sv.fast && sv.twist && sv.hang.steps.length === 3 && sv.fast.steps.length === 3 && sv.hang.steps.every((d) => d <= T.step) && sv.fast.steps.every((d) => d <= T.step) && sv.twist.steps[0] <= T.step;
    const iterOk = ["hang", "twist", "fast"].every((k) => sv[k] && sv[k].iterations === 15 && sv[k].move <= T.move && sv[k].logScale <= T.logScale && sv[k].update <= T.update);
    const c = au.nedo;
    return [
        { name: "1 THE WEIGHTS ARE THE CHECKPOINT'S: THE FILE'S SHA256 THE MANIFEST'S, THE CHECKPOINT'S THE REGISTERED ONE, 113574 OF THEM", ok: w.binOk && w.checkpointOk && w.countOk },
        { name: "2 THE FORWARD PASS IS NEDO'S: FLOAT64 WITHIN 1e-12, FLOAT32 WITHIN 1e-5 OF THE LARGEST UPDATE (THREE GRAPHS)", ok: fw.cases === 3 && fw.f64 <= T.f64 && fw.f32 <= T.f32, detail: `${fw.f64.toExponential(2)} / ${fw.f32.toExponential(2)}` },
        { name: "3 THE SOLVER IS NEDO'S: (3a) HANG AND FAST THREE STEPS AND TWIST ONE WITHIN 1e-6 M; (3b) EVERY ITERATION FROM NEDO'S STATE: MOVE 1e-8 M, LOG SCALE 1e-5, UPDATE 1e-4", ok: stepOk && iterOk,
            detail: sv.hang && sv.twist && sv.fast ? `steps ${[...sv.hang.steps, ...sv.fast.steps, sv.twist.steps[0]].map((d) => d.toExponential(1)).join(" ")}; twist after 3 steps ${sv.twist.steps[2].toExponential(2)} m (REPORTED)` : "missing" },
        ...h96.map((r) => ({ ...r, name: "4." + r.name })),
        { name: "5 THE GAP AND DRIFT ARE H96'S (EVERY ARM CARRIES H96'S RECORD)", ok: sameFns },
        { name: "6 THE NEDO CONSTANTS ARE THE REGISTERED ONES (5, 10, 20 ITERATIONS; 10 M/S; THE TOLERANCES)", ok: J(c.NEDO_ITERS) === "[5,10,20]" && c.SPEED_LIMIT === 10 && J(c.TOL) === J({ f64: 1e-12, f32: 1e-5, step: 1e-6, move: 1e-8, logScale: 1e-5, update: 1e-4 }) && c.PARAMETERS === 113574 && c.CHECKPOINT_SHA256 === CHECKPOINT_SHA256 },
    ];
}
const J = JSON.stringify;

export function report(au, opts = {}) {
    const R = au.results, lines = [];
    for (const s of X96.SCENES) {
        const iters = R[s].solves.iterations.slice().sort((a, b) => a - b);
        lines.push(`REF ${s}: ${R[s].solves.count} solves, ${R[s].solves.converged} converged at 1e-8 N, ${R[s].solves.tight} at 1e-10 N, iterations median ${X96.quantile(iters, 0.5)} largest ${iters[iters.length - 1]}`);
        for (const k of NEDO_ITERS) for (const id of [`XPBD-MATCHED-${k}`, `NEDO-${k}`]) {
            const a = R[s].arms[id];
            if (!a) { lines.push(`GAP ${s} ${id}: missing`); continue; }
            const st = X96.gapStats(a);
            lines.push(`GAP ${s} ${id}: median ${f3(st.median)} p90 ${f3(st.p90)} largest ${f3(st.max)} left out ${st.leftOut}; DRIFT ${f3(a.drift)}; ran ${a.ran}${a.finite ? "" : " NOT FINITE"}; fastest vertex ${f3(a.vmax)} m/s; ${(a.ms / (id.startsWith("NEDO") ? k : 1)).toFixed(2)} ms ${id.startsWith("NEDO") ? "an iteration" : "a step"}`);
        }
    }
    const checks = checksOf(au, opts), bad = checks.filter((c) => !c.ok);
    for (const c of checks) lines.push(`CHECK ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    lines.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}` : `VERDICT: ${verdictOf(R, opts.steps ?? X96.STEPS)}`);
    return lines;
}
