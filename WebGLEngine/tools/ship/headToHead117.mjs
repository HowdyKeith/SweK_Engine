// WebGLEngine/tools/ship/headToHead117.mjs -- Round H117 (backlog: xpbd-substeps) of brain/HEAD_TO_HEAD.md: DO SUBSTEPS CLOSE XPBD'S STEP GAP
// WHERE MORE ITERATIONS DID NOT? H96's scenes, measure and step gap, on H116's reference (H101's with the memory-400 fallback), over bending
// compliance x substeps x iterations per substep, stretch at H96's matched 1/15. Imports H96 and H115 and changes neither. Reads nothing from
// disk except, for check 5, H115's H116 run that the caller hands in.
"use strict";
import * as H from "./headToHead96.mjs";
import { complianceOf } from "./headToHead115.mjs";

export const REFERENCE = "h116";
export const STRETCH = "1x";
export const BENDING = Object.freeze([0.01, 1, 100]);
export const SUBSTEPS = Object.freeze([1, 4, 20]);
export const ITERS = Object.freeze([1, 5, 20]);
export const CONTROL = Object.freeze({ b: 0.01, S: 1, k: 5 });
export const armId = (b, S, k) => `XPBD-B${b}-S${S}-K${k}`;
export const h115Id = (b, k) => `XPBD-S${STRETCH}-B${b}-${k}`;   // the same arm in H115's grid (S = 1, k 5 or 20)

// The substep arm. S = 1 is H96's xpbdArm, called as is (check 5 rests on it). S > 1: S sub-frames of dt/S, each placing the pins at its own end
// time (the last at exactly (n+1)dt), predicting over dt/S, k sweeps with lambda reset, finalising over dt/S.
export function substepArm(id, compliance, S, k) {
    if (S === 1) return H.xpbdArm(id, compliance, k);
    return {
        id, make(scene, model) {
            const setup = H.xpbdSetup(scene, model, compliance), gvec = [0, -scene.gravity, 0], h = H.DT / S;
            return (x, v, n) => {
                const buf = { pos: Float64Array.from(x), vel: Float64Array.from(v), pred: new Float64Array(x.length), prev: new Float64Array(x.length) };
                for (let j = 0; j < S; j++) {
                    const t = j === S - 1 ? (n + 1) * H.DT : n * H.DT + (j + 1) * h;
                    H.placePins(scene, buf.pos, scene.pinTargets(t));
                    H.xpbdFrame(buf, setup, { dt: h, iterations: k, gravity: gvec, sphere: scene.sphere });
                }
                return { x: buf.pos, v: buf.vel };
            };
        },
    };
}

const cells = () => BENDING.flatMap((b) => SUBSTEPS.flatMap((S) => ITERS.map((k) => ({ b, S, k }))));
export const ARM_IDS = Object.freeze(cells().map(({ b, S, k }) => armId(b, S, k)));
export const ARMS = () => cells().map(({ b, S, k }) => substepArm(armId(b, S, k), complianceOf(STRETCH, b), S, k));
export const CHECK5_ARMS = Object.freeze(BENDING.flatMap((b) => [5, 20].map((k) => ({ id: armId(b, 1, k), h115: h115Id(b, k) }))));
export const runScene = (name, opts = {}) => H.runScene(name, opts.arms || ARMS(), { steps: opts.steps ?? H.STEPS, reference: opts.reference || REFERENCE, apart: false });

const med = (R, sc, id) => (R[sc] && R[sc].arms[id] ? H.gapStats(R[sc].arms[id]).median : null);
const f4 = (v) => (v === null || v === undefined ? "n/a" : v.toFixed(4));
export const H115_BEST = Object.freeze({ HANG: 0.8412, DRAPE: 0.6417, TWIST: 0.8619 });   // H115's 20-iteration bests, as its weighed verdict printed them

export function verdictOf(R) {
    const eq = [[1, 20], [4, 5], [20, 1]];
    let subWins = 0; const eqLines = [];
    for (const sc of H.SCENES) for (const b of BENDING) {
        const m = eq.map(([S, k]) => med(R, sc, armId(b, S, k)));
        if (m.every((v) => v !== null) && m[2] < m[0] && m[2] < m[1]) subWins++;
        eqLines.push(`${sc} ${b}: ${m.map(f4).join(" / ")}`);
    }
    const A = `AT EQUAL WORK 20 (S1 K20 / S4 K5 / S20 K1): ${eqLines.join(", ")}: S20 K1 THE SMALLEST IN ${subWins} OF 9`;
    const worst = (id) => Math.max(...H.SCENES.map((sc) => med(R, sc, id) ?? Infinity));
    const under = ARM_IDS.filter((id) => worst(id) < 0.5).sort((p, q) => worst(p) - worst(q));
    const B = `ONE ARM HAS A MEDIAN GAP BELOW 0.5 IN ALL THREE SCENES: ${under.length ? `YES (${under[0]})` : "NO"}`;
    const best = (sc) => ARM_IDS.map((id) => ({ id, m: med(R, sc, id) })).filter((g) => g.m !== null).sort((p, q) => p.m - q.m)[0];
    const C = "THE SMALLEST MEDIAN STEP GAP: " + H.SCENES.map((sc) => { const g = best(sc); return g ? `${sc} ${f4(g.m)} (${g.id}, H115 ${f4(H115_BEST[sc])})` : `${sc} n/a`; }).join(" / ");
    let falls = 0;
    for (const sc of H.SCENES) for (const b of BENDING) { const m = SUBSTEPS.map((S) => med(R, sc, armId(b, S, 1))); if (m.every((v) => v !== null) && m[0] > m[1] && m[1] > m[2]) falls++; }
    const D = `AT ONE ITERATION, THE GAP FALLS FROM S 1 TO 4 TO 20 IN ${falls} OF 9`;
    const E = "THE CONTROL (S1, K5, BENDING 0.01): " + H.SCENES.map((sc) => `${sc} ${f4(med(R, sc, armId(CONTROL.b, CONTROL.S, CONTROL.k)))}`).join(" / ");
    return [A, B, C, D, E].join("; ");
}

// au: { steps, results, constants }; h115: brain/rig-results/head-to-head115-h116.json's parsed content (or null).
export function checksOf(au, h115) {
    const R = au.results, steps = au.steps, ids = ARM_IDS;
    const solves = H.SCENES.reduce((a, sc) => [a[0] + R[sc].solves.converged, a[1] + R[sc].solves.count], [0, 0]);
    let excess = 0, neg = 0, n = 0;
    for (const sc of H.SCENES) for (const id of ids) { const a = R[sc].arms[id]; if (!a) continue; excess = Math.max(excess, a.excess); const st = H.gapStats(a); neg += st.negative; n += st.n; }
    const diff = [];
    const same = !!h115 && (h115.constants || {}).reference === REFERENCE && H.SCENES.every((sc) => CHECK5_ARMS.every(({ id, h115: hid }) => {
        const a = R[sc].arms[id], b = h115.results[sc] && h115.results[sc].arms[hid];
        const ok = a && b && a.gaps.length === b.gaps.length && a.gaps.every((g, i) => g === b.gaps[i]); if (!ok) diff.push(`${sc} ${id}`); return ok;
    }));
    const c = au.constants || {};
    const grid = JSON.stringify([c.BENDING, c.SUBSTEPS, c.ITERS, c.STRETCH]) === JSON.stringify([BENDING, SUBSTEPS, ITERS, STRETCH]);
    return [
        { name: "1 EVERY ARM RAN EVERY STEP IN EVERY SCENE, EVERY POSITION FINITE", ok: H.SCENES.every((sc) => R[sc].ref.finite && R[sc].ref.steps === steps && ids.every((id) => R[sc].arms[id] && R[sc].arms[id].ran === steps && R[sc].arms[id].finite)) },
        { name: "2 H116'S REFERENCE CONVERGED ON AT LEAST 99.5 PERCENT OF ITS SOLVES, ITS ENERGY ESTIMATE BELOW 1e-9 OF EVERY DENOMINATOR", ok: solves[1] > 0 && solves[0] >= 0.995 * solves[1] && excess < 1e-9, detail: `${solves[0]} of ${solves[1]}, worst estimate ${excess.toExponential(2)}` },
        { name: "3 THE REFERENCE IS NOT BEATEN (AT MOST 0.5 PERCENT OF STEPS BELOW -1e-6)", ok: n > 0 && neg <= 0.005 * n, detail: `${neg} of ${n}` },
        { name: "4 EVERY PIN AT ITS TARGET AT EVERY STEP IN EVERY ARM", ok: H.SCENES.every((sc) => R[sc].ref.pins && ids.every((id) => R[sc].arms[id] && R[sc].arms[id].pins)) },
        { name: "5 EVERY S = 1 ARM H115 ALSO RAN HAS H115'S H116-RUN GAPS TO THE LAST DIGIT", ok: same, detail: !h115 ? "no H115 H116 run handed in" : diff.length ? "differ: " + diff.slice(0, 6).join(", ") : `${CHECK5_ARMS.length} arms x 3 scenes` },
        { name: "6 THE SCENES, dt, STEPS, REFERENCE AND GRID ARE THE REGISTERED ONES", ok: steps === 300 && c.reference === REFERENCE && H.SCENES.every((sc) => R[sc].reference === REFERENCE) && c.DT === 1 / 300 && c.SIDE === 21 && c.STEPS === 300 && grid },
    ];
}

export function constantsOf() { return { reference: REFERENCE, DT: H.DT, SIDE: H.SIDE, STEPS: H.STEPS, STRETCH, BENDING: BENDING.slice(), SUBSTEPS: SUBSTEPS.slice(), ITERS: ITERS.slice() }; }

export function report(au, h115) {
    const R = au.results, lines = [];
    const t = H.SCENES.reduce((a, sc) => [a[0] + R[sc].solves.converged, a[1] + R[sc].solves.count, a[2] + (R[sc].solves.fallback || 0), a[3] + (R[sc].solves.rescued || 0)], [0, 0, 0, 0]);
    lines.push(`H116'S REFERENCE CONVERGED ON ${t[0]} OF ${t[1]} SOLVES (${(100 * t[0] / Math.max(t[1], 1)).toFixed(2)} PERCENT); THE FALLBACK RAN ON ${t[2]} AND RESCUED ${t[3]}`);
    for (const sc of H.SCENES) {
        const it = R[sc].solves.iterations.slice().sort((a, b) => a - b);
        lines.push(`REF ${sc}: ${R[sc].solves.count} solves, ${R[sc].solves.converged} converged, iterations median ${H.quantile(it, 0.5)} largest ${it[it.length - 1]}`);
        for (const id of ARM_IDS) { const a = R[sc].arms[id]; if (!a) continue; const st = H.gapStats(a); lines.push(`GAP ${sc} ${id}: median ${f4(st.median)} p90 ${f4(st.p90)} largest ${f4(st.max)} left out ${st.leftOut}; DRIFT ${f4(a.drift)}`); }
        for (const b of BENDING) {
            lines.push(`REPORTED ${sc} bending ${b} medians, substeps ${SUBSTEPS.join(" / ")} down, iterations ${ITERS.join(" / ")} across:`);
            for (const S of SUBSTEPS) lines.push(`  S${String(S).padEnd(3)} ${ITERS.map((k) => f4(med(R, sc, armId(b, S, k)))).join("  ")}`);
        }
    }
    const checks = checksOf(au, h115), bad = checks.filter((c) => !c.ok);
    for (const c of checks) lines.push(`CHECK ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    lines.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}` : `VERDICT: ${verdictOf(R)}`);
    return lines;
}
