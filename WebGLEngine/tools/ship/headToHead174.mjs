// WebGLEngine/tools/ship/headToHead174.mjs -- Round H174 (brain/HEAD_TO_HEAD.md): the cloth proposer's adjudication, unchanged, with NeDO's
// released weights (R) and Greener's trained weights from H114 (T). Graded by headToHead174-selfcheck.mjs; run by headToHead174Cmd.mjs.
import * as P from "../../physics/learned/nedoClothProposer.mjs";
import { LAB_AUTO_ITERS } from "../../physics/learned/nedoLabScene.mjs";

export const SCENES = Object.freeze(["HANG", "DRAPE", "TWIST"]), WEIGHT_SETS = Object.freeze(["R", "T"]), ITERS = P.CLOTH_ITERS;
export const FILES = Object.freeze({ R: "nedo-2026-12-08", T: "nedo-h114-greener" });
export const T_SHA = "51b0adcccfdfe97d0b0c3dd0189b41594a48df6fa3280cf51927be3d20c12979";
export const STEPS = P.LAB_STEPS, MIN_CONVERGED = 0.97, LAB_COUNTS = Object.freeze({ HANG: LAB_AUTO_ITERS.HANG, DRAPE: LAB_AUTO_ITERS.DRAPE, TWIST: LAB_AUTO_ITERS.TWIST });

/** One adjudication: the proposer's own candidate at slider index i, with weights W, on a sheet. */
export function adjudicate(set, scene, i, W, opts = {}) {
    const arm = P.nedoArm(ITERS[i], W, { gradient: P.PROPOSER_GRADIENT });
    const r = P.adjudicateOn(scene, { index: i, iterations: ITERS[i], arm }, { steps: opts.steps ?? STEPS });
    return { set, scene, iterations: ITERS[i], arm: r.arm, pass: r.pass, reason: r.reason, ran: r.ran, steps: r.steps, median: r.median, max: r.max, finite: r.finite, pins: r.pins, refConverged: r.refConverged, reference: r.reference, yardstick: r.yardstick };
}

/** The fewest iterations accepted on a sheet for a weight set, or null. */
export const countOf = (rows, set, scene) => { const a = rows.filter((r) => r.set === set && r.scene === scene && r.pass).map((r) => r.iterations); return a.length ? Math.min(...a) : null; };

export function checks(reading) {
    const rows = reading.rows || [], full = WEIGHT_SETS.every((s) => SCENES.every((sc) => ITERS.every((k) => rows.some((r) => r.set === s && r.scene === sc && r.iterations === k)))) && rows.length === 18;
    const low = rows.filter((r) => !(r.refConverged >= MIN_CONVERGED * r.steps));
    return [
        { id: "V1", pass: reading.tSha === T_SHA && reading.tLoaded === true, what: `T's sha256 ${String(reading.tSha).slice(0, 16)}... (H114's ${T_SHA.slice(0, 16)}...), loaded ${reading.tLoaded}` },
        { id: "V2", pass: full && rows.every((r) => r.steps === STEPS && r.ran === STEPS && r.finite && r.pins), what: `${rows.length} of 18 adjudications; short ${rows.filter((r) => r.ran !== STEPS).length}, non-finite ${rows.filter((r) => !r.finite).length}, pin misses ${rows.filter((r) => !r.pins).length}` },
        { id: "V3", pass: full && !low.length, what: low.length ? "reference converged below 97% on " + low.map((r) => `${r.set} ${r.scene} ${r.iterations} (${r.refConverged})`).join(", ") : "every reference converged on at least 97% of its steps" },
        { id: "V4", pass: SCENES.every((sc) => countOf(rows, "R", sc) === LAB_COUNTS[sc]), what: `R's counts ${SCENES.map((sc) => `${sc} ${countOf(rows, "R", sc) ?? "NONE"}`).join(", ")} (the lab's ${SCENES.map((sc) => LAB_COUNTS[sc]).join("/")})` },
    ];
}

export function verdictOf(reading) {
    const c = checks(reading);
    if (!c.every((x) => x.pass)) return { weighed: false, verdict: "NOT WEIGHED (" + c.filter((x) => !x.pass).map((x) => x.id).join(", ") + ")" };
    const diff = SCENES.filter((sc) => countOf(reading.rows, "T", sc) !== countOf(reading.rows, "R", sc));
    return { weighed: true, same: !diff.length, counts: Object.fromEntries(SCENES.map((sc) => [sc, { R: countOf(reading.rows, "R", sc), T: countOf(reading.rows, "T", sc) }])),
             verdict: diff.length ? "DIFFERENT COUNTS (" + diff.map((sc) => `${sc}: R ${countOf(reading.rows, "R", sc) ?? "NONE"}, T ${countOf(reading.rows, "T", sc) ?? "NONE"}`).join("; ") + ")" : "SAME COUNTS" };
}

export function report(reading) {
    const out = (reading.rows || []).map((r) => `[h174] ${r.set} ${r.scene.padEnd(5)} ${String(r.iterations).padStart(2)}: ${r.pass ? "ACCEPTED" : "refused "} median ${r.median == null ? "-" : r.median.toExponential(2)} largest ${r.max == null ? "-" : r.max.toExponential(2)} ref converged ${r.refConverged}/${r.ran}`);
    for (const c of checks(reading)) out.push(`[h174] ${c.pass ? "ok  " : "FAIL"} ${c.id} ${c.what}`);
    out.push("[h174] VERDICT: " + verdictOf(reading).verdict);
    return out;
}
