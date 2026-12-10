// WebGLEngine/tools/ship/headToHead115.mjs -- Round H115 (backlog: xpbd-compliance-sweep) of brain/HEAD_TO_HEAD.md: DOES ANY XPBD COMPLIANCE
// GET CLOSE TO NEDO'S PER-STEP MINIMUM? H96's scenes, measure, step gap and arm, graded on H101's reference, over a grid of stretch compliance
// (structural = shear) by bending compliance by iterations. Imports H96 and changes none of it. Reads nothing from disk except, for check 5,
// the H101 run of H96 that the caller hands in.
"use strict";
import * as H from "./headToHead96.mjs";

export const REFERENCE = "h101";
export const STRETCH = Object.freeze([["0.25x", 0.25], ["1x", 1], ["4x", 4]]);   // multiples of H96's matched 1/15 m/N
export const BENDING = Object.freeze([0.01, 1, 100]);
export const ITERS = Object.freeze([5, 20, 200]);
export const CONTROL = Object.freeze({ s: "1x", b: 0.01 });
export const armId = (s, b, it) => `XPBD-S${s}-B${b}-${it}`;
export const complianceOf = (s, b) => { const m = STRETCH.find(([k]) => k === s)[1] * H.MATCHED.structural; return { structural: m, shear: m, bending: b }; };
export const ARMS = () => STRETCH.flatMap(([s]) => BENDING.flatMap((b) => ITERS.map((it) => H.xpbdArm(armId(s, b, it), complianceOf(s, b), it))));
export const ARM_IDS = Object.freeze(STRETCH.flatMap(([s]) => BENDING.flatMap((b) => ITERS.map((it) => armId(s, b, it)))));

export const REFERENCES_ALLOWED = Object.freeze(["h101", "h116"]);   // H116 (2026-12-10): H115 re-graded on H101's reference with a memory-400 fallback
export const runScene = (name, opts = {}) => H.runScene(name, opts.arms || ARMS(), { steps: opts.steps ?? H.STEPS, reference: opts.reference || REFERENCE, apart: false });

const med = (R, sc, id) => (R[sc] && R[sc].arms[id] ? H.gapStats(R[sc].arms[id]).median : null);
const f4 = (v) => (v === null || v === undefined ? "n/a" : v.toFixed(4));
const grid = () => STRETCH.flatMap(([s]) => BENDING.map((b) => ({ s, b })));

export function verdictOf(R) {
    const best = (sc) => grid().map((g) => ({ ...g, m: med(R, sc, armId(g.s, g.b, 20)) })).filter((g) => g.m !== null).sort((p, q) => p.m - q.m)[0];
    const A = "AT 20 ITERATIONS THE SMALLEST MEDIAN STEP GAP: " + H.SCENES.map((sc) => { const g = best(sc); return g ? `${sc} ${f4(g.m)} (${g.s}, ${g.b})` : `${sc} n/a`; }).join(" / ");
    const under = grid().map((g) => ({ ...g, worst: Math.max(...H.SCENES.map((sc) => med(R, sc, armId(g.s, g.b, 20)) ?? Infinity)) })).filter((g) => g.worst < 0.5).sort((p, q) => p.worst - q.worst);
    const B = `ONE COMPLIANCE HAS A MEDIAN GAP BELOW 0.5 AT 20 ITERATIONS IN ALL THREE SCENES: ${under.length ? `YES (${under[0].s}, ${under[0].b})` : "NO"}`;
    const spread = (xs) => { const v = xs.filter((x) => x !== null); return v.length ? Math.max(...v) - Math.min(...v) : 0; };
    const bendWins = H.SCENES.filter((sc) => spread(BENDING.map((b) => med(R, sc, armId("1x", b, 20)))) > spread(STRETCH.map(([s]) => med(R, sc, armId(s, 0.01, 20))))).length;
    const C = `BENDING MOVES THE GAP MORE THAN STRETCH AT 20 ITERATIONS IN ${bendWins} OF 3 SCENES`;
    const mean = (g) => H.SCENES.reduce((a, sc) => a + (med(R, sc, armId(g.s, g.b, 20)) ?? Infinity), 0) / 3;
    const top = grid().slice().sort((p, q) => mean(p) - mean(q))[0];
    const falls = H.SCENES.every((sc) => { const m = ITERS.map((it) => med(R, sc, armId(top.s, top.b, it))); return m.every((v) => v !== null) && m[0] > m[1] && m[1] > m[2]; });
    const D = `THE BEST COMPLIANCE (${top.s}, ${top.b}), THE GAP FALLS FROM 5 TO 20 TO 200 IN EVERY SCENE: ${falls ? "YES" : "NO"}`;
    const E = "THE CONTROL AT 5 ITERATIONS: " + H.SCENES.map((sc) => `${sc} ${f4(med(R, sc, armId(CONTROL.s, CONTROL.b, 5)))}`).join(" / ");
    return [A, B, C, D, E].join("; ");
}

// au: { steps, results (runScene's by scene), constants }; h96h101: brain/rig-results/head-to-head96-h101.json's parsed content (or null).
// H116 AMENDED (2026-12-10, after its result; the user's decision): on the control arm's own trajectory (which does not depend on the reference),
// the steps H101's reference finishes at 1e-8 N. Written once to brain/rig-results/head-to-head115-control-h101.json by the command's `mask`.
export function controlMask(steps = H.STEPS, scenes = H.SCENES) {
    const out = {};
    for (const sc of scenes) {
        const scene = H.sceneOf(sc), model = H.modelOf(scene), step = H.xpbdArm("control", complianceOf(CONTROL.s, CONTROL.b), 5).make(scene, model);
        let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n); const ok = [];
        for (let n = 0; n < steps; n++) { const p = H.stepProblem(scene, x, v, n); ok.push(H.lbfgs(model, p.ctx, p.x0, H.REFERENCES.h101).converged); const r = step(x, v, n); x = r.x; v = r.v; }
        out[sc] = ok;
    }
    return { reference: "h101", arm: armId(CONTROL.s, CONTROL.b, 5), steps, converged: out };
}
export const AMENDED_LEFT_OUT_MAX = 0.01, AMENDED_GAP_TOL = 1e-6;
// the amended check 5 on a run's control against H101's run of H96's matched arm, given the mask: { ok, left: ["DRAPE 56", ...], detail }
export function amendedControl(R, h96h101, mask) {
    if (!h96h101 || !mask) return { ok: false, left: [], detail: !mask ? "no control mask (head-to-head115-control-h101.json) handed in" : "no H101 run of H96 handed in" };
    const ctl = armId(CONTROL.s, CONTROL.b, 5), left = [], bad = []; let total = 0;
    for (const sc of H.SCENES) {
        const a = R[sc].arms[ctl], b = h96h101.results[sc] && h96h101.results[sc].arms["XPBD-MATCHED-5"], m = mask.converged[sc];
        if (!a || !b || !m || a.gaps.length !== b.gaps.length || m.length !== a.gaps.length) return { ok: false, left, detail: `${sc}: the control, H101's run or the mask is missing or of another length` };
        a.gaps.forEach((g, i) => { total++; if (m[i]) { if (g !== b.gaps[i]) bad.push(`${sc} ${i} differs on a step H101 finished`); } else { left.push(`${sc} ${i}`); if (!(Math.abs(g - b.gaps[i]) <= AMENDED_GAP_TOL)) bad.push(`${sc} ${i} left out but differs by ${Math.abs(g - b.gaps[i]).toExponential(2)}`); } });
    }
    const ok = bad.length === 0 && left.length <= AMENDED_LEFT_OUT_MAX * total;
    return { ok, left, detail: `${left.length} of ${total} steps left out (H101 did not finish them)${left.length ? ": " + left.join(", ") : ""}${bad.length ? "; " + bad.slice(0, 4).join("; ") : ""}${left.length > AMENDED_LEFT_OUT_MAX * total ? "; more than 1 percent left out" : ""}` };
}
export function checksOf(au, h96h101, mask = null) {
    const R = au.results, steps = au.steps, ids = ARM_IDS;
    const solves = H.SCENES.reduce((a, sc) => [a[0] + R[sc].solves.converged, a[1] + R[sc].solves.count], [0, 0]);
    let excess = 0, neg = 0, n = 0;
    for (const sc of H.SCENES) for (const id of ids) { const a = R[sc].arms[id]; if (!a) continue; excess = Math.max(excess, a.excess); const st = H.gapStats(a); neg += st.negative; n += st.n; }
    const ctl = armId(CONTROL.s, CONTROL.b, 5);
    const same = !!h96h101 && H.SCENES.every((sc) => { const a = R[sc].arms[ctl], b = h96h101.results[sc] && h96h101.results[sc].arms["XPBD-MATCHED-5"]; return a && b && a.gaps.length === b.gaps.length && a.gaps.every((g, i) => g === b.gaps[i]); });
    const c = au.constants || {};
    return [
        { name: "1 EVERY ARM RAN EVERY STEP IN EVERY SCENE, EVERY POSITION FINITE", ok: H.SCENES.every((sc) => R[sc].ref.finite && R[sc].ref.steps === steps && ids.every((id) => R[sc].arms[id] && R[sc].arms[id].ran === steps && R[sc].arms[id].finite)) },
        { name: `2 ${(c.reference || REFERENCE).toUpperCase()}'S REFERENCE CONVERGED ON AT LEAST 99.5 PERCENT OF ITS SOLVES, ITS ENERGY ESTIMATE BELOW 1e-9 OF EVERY DENOMINATOR`, ok: solves[1] > 0 && solves[0] >= 0.995 * solves[1] && excess < 1e-9, detail: `${solves[0]} of ${solves[1]}, worst estimate ${excess.toExponential(2)}` },
        { name: "3 THE REFERENCE IS NOT BEATEN (AT MOST 0.5 PERCENT OF STEPS BELOW -1e-6)", ok: n > 0 && neg <= 0.005 * n, detail: `${neg} of ${n}` },
        { name: "4 EVERY PIN AT ITS TARGET AT EVERY STEP IN EVERY ARM", ok: H.SCENES.every((sc) => R[sc].ref.pins && ids.every((id) => R[sc].arms[id] && R[sc].arms[id].pins)) },
        c.reference === "h116"
            ? (() => { const a = amendedControl(R, h96h101, mask); return { name: "5 (AMENDED AFTER H116'S RESULT) THE CONTROL IS H101'S RUN OF H96'S MATCHED ARM AT 5 TO THE LAST DIGIT ON EVERY STEP H101 FINISHED; AT MOST 1 PERCENT LEFT OUT, EACH WITHIN 1e-6", ok: a.ok, detail: a.detail }; })()
            : { name: "5 THE CONTROL IS H101'S RUN OF H96'S MATCHED ARM AT 5, GAP FOR GAP TO THE LAST DIGIT", ok: same, detail: h96h101 ? "" : "no H101 run of H96 handed in" },
        { name: "6 THE SCENES, dt, STEPS AND REFERENCE ARE THE REGISTERED ONES", ok: steps === 300 && REFERENCES_ALLOWED.includes(c.reference) && H.SCENES.every((sc) => (R[sc].reference || "h96") === c.reference) && c.DT === 1 / 300 && c.SIDE === 21 && c.STEPS === 300 && Math.abs(c.matched - 1 / 15) < 1e-15 },
    ];
}

export function constantsOf(reference = REFERENCE) { return { reference, DT: H.DT, SIDE: H.SIDE, STEPS: H.STEPS, matched: H.MATCHED.structural, STRETCH: STRETCH.map((x) => x.slice()), BENDING: BENDING.slice(), ITERS: ITERS.slice() }; }

export function report(au, h96h101, mask = null) {
    const R = au.results, lines = [];
    if (au.constants && au.constants.reference === "h116") {
        const t = H.SCENES.reduce((a, sc) => [a[0] + R[sc].solves.converged, a[1] + R[sc].solves.count, a[2] + (R[sc].solves.fallback || 0), a[3] + (R[sc].solves.rescued || 0)], [0, 0, 0, 0]);
        lines.push(`H116'S REFERENCE CONVERGED ON ${t[0]} OF ${t[1]} SOLVES (${(100 * t[0] / t[1]).toFixed(2)} PERCENT); THE FALLBACK RAN ON ${t[2]} AND RESCUED ${t[3]}`);
    }
    for (const sc of H.SCENES) {
        const it = R[sc].solves.iterations.slice().sort((a, b) => a - b);
        lines.push(`REF ${sc}: ${R[sc].solves.count} solves, ${R[sc].solves.converged} converged, iterations median ${H.quantile(it, 0.5)} largest ${it[it.length - 1]}`);
        for (const id of ARM_IDS) { const a = R[sc].arms[id]; if (!a) continue; const st = H.gapStats(a); lines.push(`GAP ${sc} ${id}: median ${f4(st.median)} p90 ${f4(st.p90)} largest ${f4(st.max)} left out ${st.leftOut}; DRIFT ${f4(a.drift)}`); }
        lines.push(`REPORTED ${sc} 20-iteration medians, stretch down, bending ${BENDING.join(" / ")} across:`);
        for (const [s] of STRETCH) lines.push(`  ${s.padEnd(5)} ${BENDING.map((b) => f4(med(R, sc, armId(s, b, 20)))).join("  ")}`);
    }
    const checks = checksOf(au, h96h101, mask), bad = checks.filter((c) => !c.ok);
    for (const c of checks) lines.push(`CHECK ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    lines.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}` : `VERDICT: ${verdictOf(R)}`);
    return lines;
}
