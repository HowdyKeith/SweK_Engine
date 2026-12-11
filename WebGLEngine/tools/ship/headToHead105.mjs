// WebGLEngine/tools/ship/headToHead105.mjs -- H105's library (brain/HEAD_TO_HEAD.md, Round H105)
// ---------------------------------------------------------------------------------------------------------------
// Is the reference the lowest minimum near contact? H101's reference along its own cold trajectory, each step solved
// from six starts on the same energy: COLD (the inertial prediction -- the reference itself), STILL (x_n), NOISE-1..4
// (the inertial prediction plus seeded uniform noise of +-2.5 mm on every free coordinate, halved up to 3 times if the
// start's energy is not finite). Per step: low = (E_ref - E_best) / den over the converged starts. No arm runs.
// Reads nothing from disk.
// ---------------------------------------------------------------------------------------------------------------

import * as X96 from "./headToHead96.mjs";
import { evaluate, difference } from "../../physics/xpbd/incrementalPotential.mjs";

export const REFERENCE = "h101", STEPS = X96.STEPS, NOISE = 0.0025;
const HALVINGS = 3;
export const STARTS = Object.freeze(["COLD", "STILL", "NOISE-1", "NOISE-2", "NOISE-3", "NOISE-4"]);
export const AGREE = 1e-9, SAFE = 1e-3;
const COLD_BAR = 0.995, MIN_CONVERGED = 3, CONVERGED_SHARE = 0.95, INVALID_SHARE = 0.05;

// mulberry32: a small seeded generator, so a start is the same on every box.
export function mulberry32(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const seedOf = (sceneName, n, k) => 100000 * X96.SCENES.indexOf(sceneName) + 10 * n + k;

const finiteEnergy = (model, x, ctx) => { const e = evaluate(model, x, ctx, { gradient: false }).total; return Number.isFinite(e); };

// The start points for one step. Each is { id, x0 } or { id, invalid: true }.
export function startsOf(scene, model, pc, x, n, sceneName) {
    const out = [{ id: "COLD", x0: pc.x0 }];
    out.push({ id: "STILL", x0: X96.placePins(scene, Float64Array.from(x), pc.targets) });
    for (let k = 1; k <= 4; k++) {
        const rnd = mulberry32(seedOf(sceneName, n, k)), u = new Float64Array(x.length);
        for (let i = 0; i < u.length; i++) u[i] = 2 * rnd() - 1;
        let a = NOISE, got = null;
        for (let h = 0; h <= HALVINGS && !got; h++, a /= 2) {
            const x0 = new Float64Array(x.length);
            for (let i = 0; i < x0.length; i++) x0[i] = pc.x0[i] + a * u[i];
            X96.placePins(scene, x0, pc.targets);
            if (finiteEnergy(model, x0, pc.ctx)) got = { id: `NOISE-${k}`, x0, amplitude: a };
        }
        out.push(got || { id: `NOISE-${k}`, invalid: true });
    }
    return out;
}

// One sheet along the reference's cold trajectory. rows[n] = { den, low, dist, best, converged, invalid, E }.
export function runSheet(sceneName, opts = {}) {
    const steps = opts.steps ?? STEPS, cfg = X96.REFERENCES[opts.reference || REFERENCE];
    const scene = X96.sceneOf(sceneName), model = X96.modelOf(scene);
    let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n);
    const rows = [];
    for (let n = 0; n < steps; n++) {
        const pc = X96.stepProblem(scene, x, v, n), starts = startsOf(scene, model, pc, x, n, sceneName);
        const solved = starts.map((s) => (s.invalid ? s : { ...s, r: X96.lbfgs(model, pc.ctx, s.x0, cfg) }));
        const cold = solved[0].r, den = difference(model, pc.x0, cold.x, pc.ctx);
        const ok = solved.filter((s) => s.r && s.r.converged);
        let best = null, bestD = 0;
        for (const s of ok) { if (s.id === "COLD") continue; const d = difference(model, cold.x, s.r.x, pc.ctx); if (d > bestD) { bestD = d; best = s; } }
        let dist = 0;
        if (best) for (let i = 0; i < model.n; i++) dist = Math.max(dist, Math.hypot(best.r.x[3 * i] - cold.x[3 * i], best.r.x[3 * i + 1] - cold.x[3 * i + 1], best.r.x[3 * i + 2] - cold.x[3 * i + 2]));
        rows.push({ n, den, coldOk: cold.converged, graded: den >= X96.GAP_FLOOR && cold.converged,
                    low: den >= X96.GAP_FLOOR ? bestD / den : null, dist, best: best ? best.id : null,
                    converged: ok.length, invalid: starts.filter((s) => s.invalid).length,
                    E: solved.map((s) => (s.r ? s.r.E : null)) });
        const xn = cold.x, vn = new Float64Array(xn.length);
        for (let i = 0; i < xn.length; i++) vn[i] = (xn[i] - x[i]) / X96.DT;
        x = xn; v = vn;
    }
    return { scene: sceneName, reference: opts.reference || REFERENCE, steps, rows };
}

function sheetSummary(s) {
    const graded = s.rows.filter((r) => r.graded), dis = graded.filter((r) => r.low > AGREE);
    let worst = null;
    for (const r of graded) if (!worst || r.low > worst.low) worst = r;
    return { scene: s.scene, solves: s.rows.length, coldConverged: s.rows.filter((r) => r.coldOk).length, graded: graded.length,
             disagree: dis.length, disagreeSteps: dis.map((r) => r.n), worstLow: worst ? worst.low : null, worstAt: worst ? worst.n : null,
             worstDist: worst ? worst.dist : null, worstBy: worst ? worst.best : null,
             enoughConverged: graded.filter((r) => r.converged >= MIN_CONVERGED).length,
             invalid: s.rows.reduce((a, r) => a + r.invalid, 0), noiseStarts: 4 * s.rows.length };
}

export function verdictOf(r) {
    const sums = r.sheets.map(sheetSummary);
    let worst = null;
    for (const s of sums) if (s.worstLow !== null && (!worst || s.worstLow > worst.worstLow)) worst = s;
    const safe = sums.every((s) => s.graded > 0) && (!worst || worst.worstLow < SAFE);
    return { safe, sums, worst, line: `THE REFERENCE IS SAFE NEAR CONTACT: ${safe ? "YES" : "NO"}` +
        (worst ? ` (largest low ${worst.worstLow.toExponential(2)} on ${worst.scene} step ${worst.worstAt}, from ${worst.worstBy})` : "") };
}

// determinism: { a: [E arrays], b: [E arrays] } from two short HANG runs.
export function checksOf(r) {
    const v = verdictOf(r), sums = v.sums;
    const solves = sums.reduce((a, s) => a + s.solves, 0), cold = sums.reduce((a, s) => a + s.coldConverged, 0);
    const graded = sums.reduce((a, s) => a + s.graded, 0), enough = sums.reduce((a, s) => a + s.enoughConverged, 0);
    const invalid = sums.reduce((a, s) => a + s.invalid, 0), noise = sums.reduce((a, s) => a + s.noiseStarts, 0);
    const det = r.determinism && r.determinism.a.length > 0 && r.determinism.a.length === r.determinism.b.length &&
        r.determinism.a.every((row, i) => row.length === r.determinism.b[i].length && row.every((e, j) => Object.is(e, r.determinism.b[i][j])));
    return [
        { id: 1, name: `cold solve converges on >= ${COLD_BAR * 100}% of solves`, pass: solves === X96.SCENES.length * STEPS && cold / solves >= COLD_BAR, detail: `${cold} of ${solves}` },
        { id: 2, name: `>= ${MIN_CONVERGED} of 6 starts converge on >= ${CONVERGED_SHARE * 100}% of graded steps`, pass: graded > 0 && enough / graded >= CONVERGED_SHARE, detail: `${enough} of ${graded}` },
        { id: 3, name: `invalid noise starts <= ${INVALID_SHARE * 100}%`, pass: noise > 0 && invalid / noise <= INVALID_SHARE, detail: `${invalid} of ${noise}` },
        { id: 4, name: "determinism: HANG's first steps twice, bit-identical energies", pass: !!det, detail: det ? "identical" : "differ or missing" },
    ];
}

export function report(r) {
    const v = verdictOf(r), checks = checksOf(r), L = [];
    const g = (x) => (x === null ? "-" : x.toExponential(2));
    if (checks.every((c) => c.pass)) L.push(v.line);
    else L.push("NOT WEIGHED: " + checks.filter((c) => !c.pass).map((c) => `check ${c.id} (${c.name}: ${c.detail})`).join("; "));
    for (const s of v.sums)
        L.push(`  ${s.scene}: ${s.disagree} of ${s.graded} graded steps disagree (low > ${AGREE}); largest low ${g(s.worstLow)} at step ${s.worstAt ?? "-"}` +
               ` (${s.worstBy ?? "-"}, ${s.worstDist === null ? "-" : (s.worstDist * 1000).toFixed(3) + " mm"}); cold converged ${s.coldConverged}/${s.solves}` +
               (s.disagree ? `; steps ${s.disagreeSteps.slice(0, 20).join(",")}${s.disagreeSteps.length > 20 ? ",..." : ""}` : ""));
    for (const c of checks) L.push(`  check ${c.id} ${c.pass ? "PASS" : "FAIL"}: ${c.name} -- ${c.detail}`);
    if (r.short) L.push("  SHORT RUN: check 1 reads red by design");
    return L;
}
