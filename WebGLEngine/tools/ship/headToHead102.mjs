// WebGLEngine/tools/ship/headToHead102.mjs -- H102's library (brain/HEAD_TO_HEAD.md, Round H102)
// ---------------------------------------------------------------------------------------------------------------
// PART I: the cloth scene's Roundhouse proposers (physics/learned/nedoClothProposer.mjs), run per sheet through the
// registry's own runProposer. Every count (5, 10, 20) is adjudicated once, directly, so the table is complete; the
// proposer then runs with its adjudicator answered from that table, so the search's answer is the Roundhouse's own
// (runAdaptiveProposer's bisection) and costs nothing extra.
//
// PART II: H96's reference along its own (cold) trajectory, every solve done twice from the same state -- COLD from
// the inertial prediction, WARM from NeDO's 20-iteration step of that state. NeDO starts each step from a fresh
// state (createState(x, v): no history carried), because the trajectory is the reference's, not NeDO's.
//
// Reads nothing from disk: the command hands in the weights.
// ---------------------------------------------------------------------------------------------------------------

import * as X96 from "./headToHead96.mjs";
import { difference } from "../../physics/xpbd/incrementalPotential.mjs";
import { meshGraph } from "../../physics/learned/nedoNet.mjs";
import { createState, step } from "../../physics/learned/nedoSolver.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";
import { registerProposer, runProposer, resetRegistry } from "../../physics/proposers.mjs";

export const WARM_ITERS = 20, AGREE = 1e-9, PART2_STEPS = X96.STEPS;

// ---------- part I ----------
// table[k] = adjudicateOn(scene, candidate at k). Then the registry's own search, answered from the table.
export function partOne(sceneName, W, opts = {}) {
    C.setWeights(W);
    const table = {};
    for (let i = 0; i < C.CLOTH_ITERS.length; i++) {
        // H102 and H104 measured the full energy with NeDO's own gradient, and keep both: H124 moved the lab's DRAPE yardstick
        // and H128 the proposer's gradient (candidateOf now feeds the exact one), so the arm is built here with NeDO's own.
        const k = C.CLOTH_ITERS[i], cand = { index: i, iterations: k, arm: C.nedoArm(k, W) };
        const t0 = Date.now(), v = C.adjudicateOn(sceneName, cand, { yardstick: "full", ...opts });
        table[C.CLOTH_ITERS[i]] = { ...v, seconds: (Date.now() - t0) / 1000 };
    }
    return { scene: sceneName, table, search: searchFrom(sceneName, table) };
}

// The Roundhouse's answer for one sheet, its adjudicator replaced by a lookup in the table (a count the table does
// not hold is refused by name, so a search that strayed would say so rather than be answered by a guess).
export function searchFrom(sceneName, table) {
    const spec = C.proposerSpecs().find((s) => s.id === C.proposerId(sceneName));
    resetRegistry();
    registerProposer({ ...spec, ready: null, adjudicate: (c) => (table[c.iterations] ? { pass: table[c.iterations].pass, reason: table[c.iterations].reason } : { pass: false, reason: "not in the table: " + c.iterations }) });
    const r = runProposer(spec.id);
    const greedy = C.CLOTH_ITERS[0];
    return { greedy, greedyPass: !!(table[greedy] && table[greedy].pass), accepted: r.accepted ? r.accepted.iterations : null,
             probed: r.scored.map((e) => e.candidate.iterations), boundaryVerified: r.searched ? r.searched.boundaryVerified : null, directionOk: r.searched ? r.searched.directionOk : null };
}

export const cheapestPassing = (table) => { for (const k of C.CLOTH_ITERS) if (table[k] && table[k].pass) return k; return null; };

// ---------- part II ----------
export function partTwo(sceneName, W, opts = {}) {
    const steps = opts.steps ?? PART2_STEPS, refName = opts.reference || C.reference(), cfg = X96.REFERENCES[refName];
    const scene = X96.sceneOf(sceneName), model = X96.modelOf(scene), graph = meshGraph(model.n, model.edges);
    let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n);
    const rows = [];
    for (let n = 0; n < steps; n++) {
        const t0 = Date.now(), ns = createState(x, v);
        step(ns, model, { dt: X96.DT, gravity: scene.gravity, planes: scene.planesAt(x), pinTargets: scene.pinTargets((n + 1) * X96.DT) }, { iterations: WARM_ITERS, weights: W, graph });
        const nedoMs = Date.now() - t0;
        const pc = X96.stepProblem(scene, x, v, n), t1 = Date.now(), rc = X96.lbfgs(model, pc.ctx, pc.x0, cfg), coldMs = Date.now() - t1;
        const pw = X96.stepProblem(scene, x, v, n, { warm: ns.positions }), t2 = Date.now(), rw = X96.lbfgs(model, pw.ctx, pw.x0, cfg), warmMs = Date.now() - t2;
        const den = difference(model, pc.x0, rc.x, pc.ctx);
        let dist = 0;
        for (let i = 0; i < model.n; i++) dist = Math.max(dist, Math.hypot(rw.x[3 * i] - rc.x[3 * i], rw.x[3 * i + 1] - rc.x[3 * i + 1], rw.x[3 * i + 2] - rc.x[3 * i + 2]));
        const dE = difference(model, rw.x, rc.x, pc.ctx);
        rows.push({ coldIt: rc.iterations, warmIt: rw.iterations, coldOk: rc.converged, warmOk: rw.converged, den, dE, rel: den >= X96.GAP_FLOOR ? dE / den : null, dist, nedoMs, coldMs, warmMs,
                    warmFinite: ns.positions.every(Number.isFinite) });
        const xn = rc.x, vn = new Float64Array(xn.length);
        for (let i = 0; i < xn.length; i++) vn[i] = (xn[i] - x[i]) / X96.DT;
        x = xn; v = vn;
    }
    return { scene: sceneName, reference: refName, steps, rows };
}

const med = (a) => { const s = a.slice().sort((p, q) => p - q); return s.length ? X96.quantile(s, 0.5) : null; };
export function partTwoSummary(parts) {
    const rows = parts.flatMap((p) => p.rows);
    const both = rows.filter((r) => r.coldOk && r.warmOk), graded = both.filter((r) => r.rel !== null);
    return {
        solves: rows.length,
        coldMedian: med(rows.map((r) => r.coldIt)), warmMedian: med(rows.map((r) => r.warmIt)),
        coldTotal: rows.reduce((a, r) => a + r.coldIt, 0), warmTotal: rows.reduce((a, r) => a + r.warmIt, 0),
        coldConverged: rows.filter((r) => r.coldOk).length, warmConverged: rows.filter((r) => r.warmOk).length,
        both: both.length, leftOut: both.length - graded.length,
        worstRel: graded.length ? Math.max(...graded.map((r) => Math.abs(r.rel))) : null,
        worstDist: both.length ? Math.max(...both.map((r) => r.dist)) : null,
        agree: graded.length > 0 && graded.every((r) => Math.abs(r.rel) < AGREE),
        disagree: graded.filter((r) => !(Math.abs(r.rel) < AGREE)).length,
        nedoMs: med(rows.map((r) => r.nedoMs)), coldMs: med(rows.map((r) => r.coldMs)), warmMs: med(rows.map((r) => r.warmMs)),
        warmNonFinite: rows.filter((r) => !r.warmFinite).length,
    };
}

// ---------- verdicts ----------
export function verdictOne(p1) {
    const s = p1.search;
    return `ROUNDHOUSE ON CLOTH (${p1.scene}): SEARCH WANTED ${s.greedy} -- ${s.greedyPass ? "ACCEPTED" : "REFUSED"}; THE CHEAPEST ACCEPTED COUNT ${cheapestPassing(p1.table) ?? "NONE"}`;
}
export function verdictTwo(sum) {
    const fewer = sum.warmMedian !== null && sum.coldMedian !== null && sum.warmMedian < sum.coldMedian;
    return `WARM START: MEDIAN ITERATIONS ${sum.warmMedian} AGAINST COLD ${sum.coldMedian} -- ${fewer ? "FEWER" : "NOT FEWER"}; ` +
           `CONVERGED ${sum.warmConverged} AGAINST ${sum.coldConverged} OF ${sum.solves}; THE TWO MINIMISERS AGREE: ${sum.agree ? "YES" : "NO"}`;
}

// ---------- checks: is the run what was registered ----------
export function checksOf(r) {
    const rows = [];
    const add = (name, pass, detail) => rows.push({ name, pass: !!pass, detail });
    const p1 = r.partOne || [];
    add("1 PART I RAN ON THE REGISTERED REFERENCE OR WAS NOT RUN BY THE PRECONDITION",
        r.partOneStatus === "NOT RUN" ? p1.length === 0 : p1.length === 3 && p1.every((p) => C.CLOTH_ITERS.every((k) => p.table[k] && p.table[k].reference === r.reference)),
        r.partOneStatus === "NOT RUN" ? "not run: " + (r.partOneWhy || "?") : "reference " + r.reference);
    add("2 EVERY ADJUDICATION RAN THE REGISTERED 60 STEPS (OR STOPPED ON A NON-FINITE POSITION)",
        p1.every((p) => C.CLOTH_ITERS.every((k) => p.table[k].steps === C.KEY.steps && (p.table[k].ran === C.KEY.steps || !p.table[k].finite))),
        p1.map((p) => p.scene + " " + C.CLOTH_ITERS.map((k) => p.table[k].ran).join("/")).join(", ") || "part I not run");
    add("3 THE SEARCH ADJUDICATED ONLY COUNTS THE PAGE OFFERS, CHEAP END FIRST BY ITS SCORE",
        p1.every((p) => p.search.directionOk === true && p.search.probed.every((k) => C.CLOTH_ITERS.includes(k))),
        p1.map((p) => p.scene + " probed " + p.search.probed.join("/")).join(", ") || "part I not run");
    const p2 = r.partTwo || [];
    add("4 PART II SOLVED EVERY STEP TWICE ON ALL THREE SHEETS", r.part2Steps === PART2_STEPS && p2.length === 3 && p2.every((p) => p.rows.length === r.part2Steps && p.reference === r.reference),
        p2.map((p) => p.scene + " " + p.rows.length).join(", "));
    add("5 THE WEIGHTS ARE THE RELEASED ONES", r.weightsOk === true, r.weightsSha || "?");
    return rows;
}

const g = (v) => (v === null || v === undefined ? "n/a" : Math.abs(v) >= 0.01 || v === 0 ? v.toFixed(4) : v.toExponential(2));
export function report(r) {
    const L = [];
    L.push(`[h102] reference ${r.reference}; part I ${r.partOneStatus}${r.partOneWhy ? " (" + r.partOneWhy + ")" : ""}; part II ${r.part2Steps} steps per sheet`);
    for (const p of r.partOne || []) {
        L.push(`  ${p.scene}: ` + C.CLOTH_ITERS.map((k) => `${k} it: median ${g(p.table[k].median)} max ${g(p.table[k].max)} ${p.table[k].pass ? "PASS" : "refused"} (${p.table[k].refConverged}/${p.table[k].ran} ref solves converged, ${p.table[k].seconds.toFixed(0)} s)`).join(" | "));
        L.push(`    the Roundhouse's search probed ${p.search.probed.join(", ")} and accepted ${p.search.accepted ?? "nothing"}; the table's cheapest passing count is ${cheapestPassing(p.table) ?? "none"} -- ${p.search.accepted === cheapestPassing(p.table) ? "THE SAME" : "DIFFERENT (the search assumes the key is monotone in the count)"}`);
    }
    if (r.partTwoSummary) {
        const s = r.partTwoSummary;
        L.push(`  part II: iterations total warm ${s.warmTotal} against cold ${s.coldTotal}; worst energy difference ${g(s.worstRel)} of the denominator over ${s.both} solves both converged (${s.leftOut} left out below the floor), ${s.disagree} above ${AGREE}; worst vertex distance ${g(s.worstDist)} m`);
        L.push(`  part II, per step (median ms): NeDO ${s.nedoMs} -- cold solve ${s.coldMs}, warm solve ${s.warmMs}; NeDO non-finite ${s.warmNonFinite}. Wall time is printed, not weighed (H102 §7).`);
        for (const p of r.partTwo) { const q = partTwoSummary([p]); L.push(`    ${p.scene}: median iterations warm ${q.warmMedian} cold ${q.coldMedian}; converged warm ${q.warmConverged} cold ${q.coldConverged} of ${q.solves}`); }
    }
    const checks = checksOf(r), ok = checks.filter((c) => c.pass).length;
    for (const c of checks) L.push(`  ${c.pass ? "PASS" : "FAIL"}  ${c.name}  -- ${c.detail}`);
    L.push(`CHECKS ${ok} OF ${checks.length}${ok === checks.length ? "" : " (NOT WEIGHED)"}`);
    if (ok === checks.length) {
        for (const p of r.partOne || []) L.push(verdictOne(p));
        if (r.partOneStatus === "NOT RUN") L.push("ROUNDHOUSE ON CLOTH: NOT RUN -- " + (r.partOneWhy || ""));
        if (r.partTwoSummary) L.push(verdictTwo(r.partTwoSummary));
    }
    return L;
}

// The arguments a per-sheet child of the command is spawned with: only a leading "run" verb is dropped, never a flag's value
// (moved here from headToHead102Cmd.mjs at v4943 so the command keeps no exports and the orphan census has nothing to record).
export function childArgs(a) { return a[0] === "run" ? a.slice(1) : a.slice(); }
