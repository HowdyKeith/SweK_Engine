// WebGLEngine/tools/ship/headToHead193-selfcheck.mjs -- the gate for Round H193 (brain/HEAD_TO_HEAD.md and tools/ship/headToHead193.mjs) and for the
// reference tools/ship/headToHead178.mjs takes by name since it. Rows 1 to 7 open no device. Row 8 takes real steps headless and says so when there is
// no device. H193_NODEVICE=1 leaves row 8 out.
// SABOTAGED 2026-12-24 in scratch worktrees beside an unbroken control, 56 ways, 56 red by name (rows 1 to 7; row 8 left out). The curve, the reference and
// the three ways (1 to 4d); the count at least as dear and the one below (3, 3b); where the curve starts and stops (3c); the inverted tetrahedron's step,
// place and first (4, 4b); the halved run's dt, count, planes, stiffness and release (4c, 4d); a replay a step late, the least of the last step alone, the
// rescue not carried (5 to 5c); every check loosened (6c to 6h); every part's bar, its counts and its sign (7 to 7d); the verdict, the ratio and the software
// card (7e to 7g); H178's reference ignored, defaulted, forgiven, never falling back, and its answer or its count dropped (2 to 2d, 5c). One went 0 red at
// first: a fallback that ran on every solve. Every step row 2c then had ended on the first pass, before the fallback is asked; row 2e is there for it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead193.mjs";
import * as H188 from "./headToHead188.mjs";
import * as X from "./headToHead178.mjs";
import * as B from "../../physics/learned/nedoSoftBody.mjs";
import { step } from "../../physics/learned/nedoSolver.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), J = JSON.stringify, throws = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
let fails = 0;
const ok = (name, cond, detail = "") => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), weights = { released: loadWeights(manifest, bytes) };
const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

// ---- 1: the registration
const MD = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), part1 = (t) => { const i = MD.indexOf(t); return i < 0 ? "" : MD.slice(i).split("\n## ")[0]; }, reg = part1("## Round H193, REGISTERED"), amd = part1("## Round H193, AMENDED BEFORE ITS RUN");
ok("1 the registration's numbers are the library's", ["90 steps, five repeats", "For each of 5, 10 and 20 iterations", "**H193 times counts 1, 2, 3 and 4 as well**", "memory 400, 20 restarts, stall 2000", "at least 99.5%", "to 2e-6 m on SOFT and STIFF, over ten states nine steps apart", "at or above -1e-6", "whether it goes away at 20 iterations, at 40, or with the step halved (two half steps for one)"].every((t) => reg.includes(t))
   && H.STEPS === 90 && H.REPEATS === 5 && J(H.ITERS) === J([5, 10, 20]) && J(H.CURVE) === J([1, 2, 3, 4, 5, 7, 10, 14, 20, 28, 40, 56, 80, 112, 160]) && H.AGREE === 2e-6 && H.AGREE_AT === 10 && H188.AGREE_EVERY === 9 && J(H.AGREE_ON) === J(["SOFT", "STIFF"]) && H.CONVERGED === 0.995 && H.NEGATIVE === -1e-6);
ok("1b the blocks, the arms, the ways and the parts are the registration's", J(H.CELLS.map((c) => { const m = H.modelOf(c); return [c.key, c.young, c.cells ** 3, m.volume.length, c.stride]; })) === J([["SOFT", 3e4, 125, 625, 1], ["STIFF", 6e5, 125, 625, 1], ["SOFT8", 3e4, 512, 2560, 3], ["SOFT12", 3e4, 1728, 8640, 6]])
   && reg.includes("SOFT (125 cells, Young 3e4), STIFF (125, 6e5), SOFT8 (512), SOFT12 (1,728)") && J(H.ARMS) === J(["NEDO-5", "OVER-5", "NEDO-10", "OVER-10", "NEDO-20", "OVER-20"]) && J(H.MENDS) === J([{ id: "IT-20", iterations: 20, per: 1 }, { id: "IT-40", iterations: 40, per: 1 }, { id: "HALF", iterations: 10, per: 2 }]) && H.INVERT_ON === "SOFT12" && H.BASE === "NEDO-10"
   && J(H.PARTS) === J(["NEDO AHEAD AT EQUAL TIME ON SOFT", "NEDO AHEAD AT EQUAL TIME ON STIFF", "NEDO AHEAD AT EQUAL TIME ON SOFT8", "NEDO AHEAD AT EQUAL TIME ON SOFT12", "REAL TIME", "SAFE", "THE INVERSION MENDS"]) && ["`NEDO AHEAD AT EQUAL TIME ON <cell>`", "`REAL TIME`", "`SAFE`", "`THE INVERSION MENDS`"].every((t) => reg.includes(t)));
ok("1c what was put right before the run is on record, and the library has it", ["1/300 s, 3.33 ms", "neither CONVERGED", "at least doubles", "NeDO's twelve arms", "below -1e-6 in this run's own NEDO-10"].every((t) => amd.includes(t)) && Math.abs(H.REAL_MS - 1000 / 300) < 1e-9 && H.REFERENCE === "h116");

// ---- 2: the reference H178 takes by name
const block = (key) => H.CELLS.find((c) => c.key === key), one = (key, arm, at, reference) => X.runScene(key, {}, { model: H.modelOf(block(key)), steps: at, stride: at, arms: [arm], reference }).arms[arm];
const plain = one("SOFT8", "LBFGS-7", 54), named = one("SOFT8", "LBFGS-7", 54, "h101"), strong = one("SOFT8", "LBFGS-7", 54, "h116");
ok("2 unnamed, the reference is H101's to the last bit, and it misses step 54 of the 512-cell block", plain.solves === 1 && plain.converged === 0 && !("rescued" in plain) && plain.gmax > 1e-3 && plain.gmax === named.gmax && eq(plain.gaps, named.gaps) && eq(plain.end, named.end), `largest gradient ${plain.gmax}`);
ok("2b H116's rescues that step by its fallback, and the arm it grades has not moved", strong.converged === 1 && strong.rescued === 1 && strong.gmax <= 1e-8 && eq(strong.end, plain.end), `largest gradient ${strong.gmax}, gap ${strong.gaps[0]} against ${plain.gaps[0]}`);
const easy = one("SOFT", "LBFGS-7", 3), same = one("SOFT", "LBFGS-7", 3, "h116");
ok("2c a step H101's reference finishes is the same under H116's, bit for bit, with nothing rescued", easy.converged === 1 && eq(easy.gaps, same.gaps) && easy.gmax === same.gmax && !("rescued" in same));
const hardest = [2, 3].flatMap((cells) => [2, 5, 9].map((at) => ["h101", "h116"].map((reference) => X.runScene("SOFT", {}, { model: X.blockModel(2e9, { ...X.SOFT, cells }), steps: at, stride: at, arms: ["LBFGS-7"], reference }).arms["LBFGS-7"])));
ok("2e where rounding stops H101's reference above its tolerance of 1e-10 and inside the bar of 1e-8 it has converged, and the fallback leaves it alone", hardest.every(([p, q]) => p.converged === 1 && p.gmax > 1e-10 && p.gmax === q.gmax && eq(p.gaps, q.gaps) && !("rescued" in q)), hardest.map(([p]) => p.gmax.toExponential(1)).join(", "));
ok("2d a reference nobody registered is refused", /no reference called h999/.test(throws(() => one("SOFT", "LBFGS-1", 1, "h999"))));

// ---- 3: equal time
const curve = [[1, 1], [2, 1.4], [3, 2], [4, 5], [5, 4], [7, 9]];
ok("3 the equal-time count is the cheapest that costs at least NeDO's step; the one below is said", J(H.around(curve, 1.7)) === J({ over: { count: 3, ms: 2 }, under: { count: 2, ms: 1.4 } }) && J(H.around(curve, 2)) === J({ over: { count: 3, ms: 2 }, under: { count: 2, ms: 1.4 } }) && J(H.around(curve, 2.001)) === J({ over: { count: 4, ms: 4 }, under: { count: 3, ms: 2 } }));
ok("3b where one iteration already costs as much there is none below, and where none does there is none above", J(H.around(curve, 0.5)) === J({ over: { count: 1, ms: 1 }, under: null }) && J(H.around(curve, 9.1)) === J({ over: null, under: { count: 7, ms: 9 } }));
const asked = [], costs = (f) => { asked.length = 0; return H.curveOf((k) => { asked.push(k); return f(k); }, 3); };
ok("3c the curve starts at one iteration and stops at the first count costing twice NeDO-20's step", J(costs((k) => k)) === J([[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [7, 7]]) && J(asked) === J([1, 2, 3, 4, 5, 7]) && J(costs((k) => (k === 4 ? 6 : 1))) === J([[1, 1], [2, 1], [3, 1], [4, 6]]) && J(costs(() => 5.9).map((p) => p[0])) === J(H.CURVE));

// ---- 4: the inverted tetrahedron
const small = X.blockModel(3e4, { ...X.SOFT, cells: 3 }), rest = Float64Array.from(small.rest);
/** The rest pose with tetrahedron t's fourth corner pushed through its base by `by` of its height, so its determinant is 1 - by. */
const push = (t, by) => { const x = Float64Array.from(rest), p = [0, 1, 2, 3].map((c) => 3 * small.tets[4 * t + c]), at = (c, q) => rest[p[c] + q], u = [0, 1, 2].map((q) => at(1, q) - at(0, q)), v = [0, 1, 2].map((q) => at(2, q) - at(0, q)), w = [0, 1, 2].map((q) => at(3, q) - at(0, q)), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], h = (n[0] * w[0] + n[1] * w[1] + n[2] * w[2]) / (n[0] ** 2 + n[1] ** 2 + n[2] ** 2); for (let q = 0; q < 3; q++) x[p[3] + q] -= by * h * n[q]; return x; };
const lone = small.volume.length - 1, bad = push(lone, 1.5), worse = push(lone, 2), near = push(lone, 0.5), li = (tr, per) => H.inversionOf(small, tr, per);
const seen = li([worse, rest, near, bad, worse, near]);
ok("4 a run's worst tetrahedron: its determinant, when, which, and when the first went below zero; the pose it starts from does not count", Math.abs(seen.least + 1) < 1e-9 && seen.step === 4 && seen.first === 3 && seen.tet === [...Array(small.volume.length).keys()].find((t) => B.leastVolume({ ...small, volume: small.volume.slice(t, t + 1), tets: small.tets.slice(4 * t, 4 * t + 4), inv: small.inv.slice(9 * t, 9 * t + 9) }, worse) === seen.least), J(seen));
ok("4b a run that keeps its shape has no first, and half steps are counted in whole ones", J([li([rest, near]).first, li([rest, near]).step]) === J([null, 1]) && J([li([rest, rest, rest, bad, worse, near, near], 2)].map((q) => [q.first, q.step])) === J([[2, 2]]) && li([rest, rest, rest, bad], 2).first === 2);
const log = [], stand = { bind: (model, graph, opts) => { log.push(["bind", opts, graph]); return { destroy() { log.push(["destroy"]); }, async step(s, ctx, o) { log.push([o.iterations, ctx.dt, ctx.bodyStiffness, ctx.gravity, eq(ctx.planes.points, X.softContext(s.positions).planes.points)]); s.positions = log.length === 4 ? Float64Array.from(bad) : s.positions.map((v) => v + 0.25); } }; } };
const half = await H.mendRun(small, "GRAPH", stand, H.MENDS[2], 3), g = X.softContext(rest).gravity;
ok("4c the halved run takes two steps of 1/600 s for each of the scene's, with the block's own contact stiffness and planes under where it now is", J(log[0]) === J(["bind", { gradient: "exact", dispatch: "direct", encodeAhead: true }, "GRAPH"]) && log.length === 8 && log.at(-1)[0] === "destroy" && log.slice(1, 7).every((q) => q[0] === 10 && Math.abs(q[1] - 1 / 600) < 1e-15 && q[2] === small.contactStiffness && q[3] === g && q[4]) && half.first === 2 && half.finite, J(half));
log.length = 0; const more = await H.mendRun(small, "GRAPH", stand, H.MENDS[1], 2);
ok("4d and the others take one of 1/300 s at their own iterations", log.length === 4 && log.slice(1, 3).every((q) => q[0] === 40 && Math.abs(q[1] - 1 / 300) < 1e-15) && more.finite && !(await H.mendRun(small, "G", { bind: () => ({ destroy() {}, async step(s) { s.positions = s.positions.map(() => NaN); } }) }, H.MENDS[0], 1)).finite);

// ---- 5: grading
const cellOf = { ...block("SOFT"), stride: 2 }, model = H.modelOf(cellOf), s = X.softStart(model), trace = [Float64Array.from(s.positions)];
for (let k = 0; k < 6; k++) { X.softAdvance(model, {}, s, "LBFGS", 7); trace.push(Float64Array.from(s.positions)); }
const direct = H.grade(cellOf, weights, { count: 7, steps: 6 }), again = H188.grade(cellOf, weights, { count: 7, steps: 6 }), replayed = H.grade(cellOf, weights, { trace, steps: 6 }), least = Math.min(...trace.slice(1).map((x) => B.leastVolume(model, x)));
ok("5 an arm at a count is graded as H188 grades it, and a run's trace as the run", eq(direct.gaps, again.gaps) && direct.solves === 3 && direct.converged === 3 && direct.rescued === 0 && direct.lowest === again.lowest && direct.median === again.median && direct.finite && replayed.solves === 3 && direct.gaps.every((q, i) => Math.abs(q - replayed.gaps[i]) <= 1e-6 * Math.max(Math.abs(q), 1e-6)));
const dent = trace.map((x) => Float64Array.from(x)); dent[3][3 * model.tets[3] + 1] -= 0.004; const dented = B.leastVolume(model, dent[3]);
ok("5b its least determinant is over every step, the ungraded ones too", direct.least === least && dented < least && H.grade(cellOf, weights, { trace: dent, steps: 6 }).least === dented, `${direct.least}, dented ${dented}`);
const hard = H.grade({ ...block("SOFT8"), stride: 54 }, weights, { count: 7, steps: 54 });
ok("5c and it is graded by H116's reference: the step H101's misses is converged and counted as rescued", hard.solves === 1 && hard.converged === 1 && hard.rescued === 1 && hard.median === strong.gaps[0]);

// ---- 6: the checks, each bar from both sides
const inv = (l, first = null) => ({ least: l, step: 30, tet: 7, first, finite: true });
const reading = (edit = () => {}) => {
    const cells = Object.fromEntries(H.CELLS.map((c) => { const n = Math.floor(90 / c.stride), arm = (median) => ({ median, solves: n, converged: n, rescued: 0, lowest: -1e-9, finite: true, least: 0.5 }); return [c.key, { n: 1, tets: 1, same: true, times: { "NEDO-5": 1.6, "NEDO-10": 2.6, "NEDO-20": 3.2 }, curve: [[1, 0.5], [2, 1], [3, 1.5], [4, 2], [5, 2.5], [7, 3.5], [10, 6.5]], around: { 5: { over: { count: 4, ms: 2 }, under: { count: 3, ms: 1.5 } }, 10: { over: { count: 7, ms: 3.5 }, under: { count: 5, ms: 2.5 } }, 20: { over: { count: 7, ms: 3.5 }, under: { count: 5, ms: 2.5 } } }, arms: Object.fromEntries(H.ARMS.map((id) => [id, arm(id.startsWith("NEDO") ? 1e-4 : 1e-2)])) }]; }));
    const r = { adapter: "nvidia / pascal", agreement: { SOFT: Array(10).fill(1e-7), STIFF: Array(10).fill(1e-7) }, cells, inversion: inv(-0.02, 28), mends: { "IT-20": inv(0.1), "IT-40": inv(0.2), HALF: inv(0.3) } }; edit(r); return r;
};
const pass = (id, edit) => H.checks(reading(edit)).find((c) => c.id === id).pass, said = (name, edit) => H.partsOf(reading(edit))[name];
/** The edit fails check id, and no other. */
const alone = (id, edit) => { const bad = H.checks(reading(edit)).filter((c) => !c.pass).map((c) => c.id); return J(bad) === J([id]); };
ok("6 a full reading passes all six checks and reads YES on every part", H.checks(reading()).length === 6 && H.checks(reading()).every((c, i) => c.pass && c.id === i + 1) && Object.values(H.partsOf(reading())).every((v) => v === true) && H.verdictOf(reading()) === H.PARTS.join("; "));
ok("6b check 1: a software card fails", alone(1, (r) => { r.adapter = "google / swiftshader"; }));
ok("6c check 2: 3 misses of a small block's 540 fail and 2 pass; one of the largest's 90 fails", alone(2, (r) => { r.cells.SOFT.arms["OVER-5"].converged = 87; }) && pass(2, (r) => { r.cells.SOFT.arms["OVER-5"].converged = 88; }) && alone(2, (r) => { r.cells.SOFT12.arms["NEDO-20"].converged = 14; }) && Math.abs(H.rateOf(reading((r) => { r.cells.SOFT.arms["OVER-5"].converged = 87; }).cells.SOFT) - 537 / 540) < 1e-12);
const none = (key, k) => (r) => { const d = r.cells[key]; d.around[k].over = null; delete d.arms[`OVER-${k}`]; d.curve = H.CURVE.map((n) => [n, 0.01 * n]); };
ok("6d where no count costs as much the block is asked for the arms it has, and the curve must have run to its last count", J(H.wanted(reading(none("SOFT8", 20)).cells.SOFT8)) === J(["NEDO-5", "OVER-5", "NEDO-10", "OVER-10", "NEDO-20"]) && H.checks(reading(none("SOFT8", 20))).every((c) => c.pass) && !H.checks(reading((r) => { none("SOFT8", 20)(r); r.cells.SOFT8.curve.pop(); }))[4].pass && !pass(2, (r) => { delete r.cells.SOFT8.arms["OVER-20"]; }) && !pass(2, (r) => { delete r.cells.SOFT12; }) && !pass(4, (r) => { delete r.cells.STIFF.arms["NEDO-5"]; }));
ok("6e check 3: one state 2.1e-6 m apart, nine states or none fail, on either block", alone(3, (r) => { r.agreement.STIFF[9] = 2.1e-6; }) && pass(3, (r) => { r.agreement.STIFF[9] = 2e-6; }) && alone(3, (r) => { r.agreement.SOFT.pop(); }) && alone(3, (r) => { delete r.agreement.SOFT; }));
ok("6f check 4: runs that end apart, an arm that broke, too few graded steps, a gap below -1e-6 and a way not run or broken fail", alone(4, (r) => { r.cells.SOFT8.same = false; }) && alone(4, (r) => { r.cells.STIFF.arms["OVER-20"].finite = false; }) && alone(4, (r) => { const a = r.cells.SOFT12.arms["NEDO-5"]; a.solves = a.converged = 14; }) && alone(4, (r) => { r.cells.SOFT8.arms["OVER-20"].lowest = -1.1e-6; }) && pass(4, (r) => { r.cells.SOFT8.arms["OVER-20"].lowest = -1e-6; }) && H.MENDS.every((m) => alone(4, (r) => { delete r.mends[m.id]; }) && alone(4, (r) => { r.mends[m.id].finite = false; }) && alone(4, (r) => { r.mends[m.id].least = NaN; })) && alone(4, (r) => { delete r.mends; }));
ok("6g check 5: an equal-time arm that cost less than its NeDO arm fails, at each count; the same time passes; a missing NeDO time fails", H.ITERS.every((k) => alone(5, (r) => { r.cells.STIFF.around[k].over.ms = r.cells.STIFF.times[`NEDO-${k}`] - 0.001; }) && pass(5, (r) => { r.cells.STIFF.around[k].over.ms = r.cells.STIFF.times[`NEDO-${k}`]; }) && alone(5, (r) => { r.cells.SOFT.times[`NEDO-${k}`] = null; })));
ok("6h check 6: a curve that does not start at one iteration, skips a count, holds no time or never doubles fails", alone(6, (r) => { r.cells.SOFT.curve.shift(); }) && alone(6, (r) => { r.cells.SOFT.curve.splice(2, 1); }) && alone(6, (r) => { r.cells.SOFT12.curve[1][1] = 0; }) && alone(6, (r) => { r.cells.SOFT12.curve = [[1, 3.3], [2, 6.5]]; }) && pass(6, (r) => { r.cells.SOFT12.curve = [[1, 3.25], [2, 6.5]]; }) && alone(6, (r) => { r.cells.SOFT12.curve = [[1, 1], [2, 9], [3, 1.9]]; }));

// ---- 7: the parts, the verdict and the report
ok("7 AHEAD is asked at all three counts, block by block; a tie is ahead, and a block with no equal-time arm is not", H.CELLS.every((c, i) => H.ITERS.every((k) => { const e = (r) => { r.cells[c.key].arms[`NEDO-${k}`].median = 1.01e-2; }; return H.PARTS.every((name, q) => said(name, e) === (q !== i)); }) && said(H.PARTS[i], (r) => { r.cells[c.key].arms["NEDO-5"].median = 1e-2; }) === true && said(H.PARTS[i], none(c.key, 20)) === false));
ok("7b REAL TIME asks every NeDO arm of every block for a step inside 3.33 ms, and the report says which counts fit", H.CELLS.every((c) => H.ITERS.every((k) => said("REAL TIME", (r) => { r.cells[c.key].times[`NEDO-${k}`] = 3.34; }) === false && said("REAL TIME", (r) => { r.cells[c.key].times[`NEDO-${k}`] = 1000 / 300; }) === true)) && J(H.fits(reading((r) => { r.cells.SOFT.times["NEDO-20"] = 4.4; }).cells.SOFT)) === J([5, 10]));
ok("7c SAFE is NeDO's arms, each of the twelve; an L-BFGS arm that inverts does not decide it", H.CELLS.every((c) => H.ITERS.every((k) => said("SAFE", (r) => { r.cells[c.key].arms[`NEDO-${k}`].least = -1.1e-6; }) === false && said("SAFE", (r) => { r.cells[c.key].arms[`NEDO-${k}`].least = -1e-6; }) === true && said("SAFE", (r) => { r.cells[c.key].arms[`OVER-${k}`].least = -1; }) === true)));
const all3 = (l) => (r) => { for (const m of H.MENDS) r.mends[m.id].least = l; };
ok("7d THE INVERSION MENDS takes one way of the three, and needs an inversion to mend", H.MENDS.every((m) => said("THE INVERSION MENDS", (r) => { all3(-0.01)(r); r.mends[m.id].least = 0.01; }) === true) && said("THE INVERSION MENDS", all3(-0.01)) === false && said("THE INVERSION MENDS", all3(-1.1e-6)) === false && said("THE INVERSION MENDS", all3(-1e-6)) === true && said("THE INVERSION MENDS", (r) => { r.inversion.least = -1e-6; }) === false && said("THE INVERSION MENDS", (r) => { delete r.inversion; }) === false);
const text = H.report(reading((r) => { r.cells.SOFT.times["NEDO-20"] = 4.4; r.cells.SOFT.around[20] = { over: { count: 10, ms: 6.5 }, under: { count: 7, ms: 3.5 } }; r.cells.SOFT.arms["NEDO-5"].rescued = 2; r.cells.SOFT.arms["OVER-5"].rescued = 1; })).join("\n"), soft = reading((r) => { r.adapter = "google / swiftshader"; });
ok("7e a failed check gives no verdict and names itself; a lost part is said", H.verdictOf(reading((r) => { r.cells.SOFT.same = false; r.agreement.SOFT.pop(); })) === "NOT WEIGHED (check 3, 4)" && H.verdictOf(reading((r) => { r.cells.SOFT.arms["NEDO-5"].least = -1; })) === H.PARTS.map((q) => (q === "SAFE" ? "NOT SAFE" : q)).join("; "));
ok("7f the report gives each arm's time and gap, the count below, what fits, what was rescued and the four runs of the inversion", ["inside its 3.33 ms at 5, 10 iterations; the reference's fallback rescued 3 steps", "NeDO 5: 1.6000 ms, gap 1.0e-4, least determinant 0.5000 | L-BFGS 4: 2.0000 ms, gap 0.0100, least determinant 0.5000 (the count below, 3, costs 1.5000 ms) -- L-BFGS's gap is 100.0x NeDO's", "SOFT12 at 10 iterations: least determinant -0.0200 at step 30 in tetrahedron 7, first below zero at step 28", "HALF: least determinant 0.3000 at step 30 in tetrahedron 7, none below zero", "check 6 ok", "VERDICT: NEDO AHEAD AT EQUAL TIME ON SOFT; NEDO AHEAD AT EQUAL TIME ON STIFF; NEDO AHEAD AT EQUAL TIME ON SOFT8; NEDO AHEAD AT EQUAL TIME ON SOFT12; NOT REAL TIME; SAFE; THE INVERSION MENDS"].every((t) => text.includes(t)) && H.report(reading(none("SOFT", 20))).join("\n").includes("L-BFGS never costs as much (the count below, 5, costs"), text.split("\n").find((l) => l.includes("NeDO 5")));
ok("7g a software card prints nothing it could be quoted on, and a rehearsal says it is one", H.report(soft).length === 1 && H.report(soft)[0].includes("measuring nothing") && H.report({ ...soft, smoke: true }).at(-1) === "VERDICT: none (a rehearsal)" && !H.report({ ...soft, smoke: true }).some((l) => l.startsWith("check ")) && H.report({ notRun: "no device" })[0] === "NOT RUN: no device");

// ---- 8: real steps
const skip = process.env.H193_NODEVICE ? "H193_NODEVICE" : headlessGpuSkipReason();
if (skip) console.log("  ----  rows 8 and 8b NOT RUN: " + skip);
else {
    configureVulkanIcd(); const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h193gate = inst;
    const dev = await (await inst.requestAdapter()).requestDevice(), wrong = []; dev.onuncapturederror = (e) => wrong.push(e.error.message.slice(0, 200));
    const R = makeNedoResident(dev, { manifest, bytes, network: "tiled", BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage }), nets = X.softForwards(small, weights), ends = [];
    const spy = { bind: (...a) => { const sim = R.bind(...a); return { destroy: () => sim.destroy(), async step(st, ctx, o) { await sim.step(st, ctx, o); ends.push(Float64Array.from(st.positions)); } }; } };
    const got = await H.mendRun(small, nets.graph, spy, H.MENDS[2], 3), st = X.softStart(small); let far = 0, moved = 0;
    for (let k = 0; k < 6; k++) { const before = Float64Array.from(st.positions), ctx = X.softContext(st.positions); step(st, small, { ...ctx, dt: ctx.dt / 2, bodyStiffness: small.contactStiffness }, { graph: nets.graph, energy: B.softEnergy, gradient: "exact", selfContact: null, iterations: 10, forward: nets.RELEASED }); far = Math.max(far, ...st.positions.map((v, i) => Math.abs(v - ends[k][i]))); moved = Math.max(moved, ...st.positions.map((v, i) => Math.abs(v - before[i]))); }
    ok("8 the halved run on the device ends each half step within 2e-6 m of the CPU's at 1/600 s", ends.length === 6 && far <= H.AGREE && far > 0 && moved > 50 * far && got.finite && got.first === null && got.least > 0.9, `${far} m apart, moving up to ${moved} m a half step`);
    ok("8b and the device had no complaint", wrong.length === 0, wrong.join(" | "));
}

// ---- 9: everything the library exports has a row above
ok("9 every export is named here", J(Object.keys(H).sort()) === J(["AGREE", "AGREE_AT", "AGREE_ON", "ARMS", "BASE", "CELLS", "CONVERGED", "CURVE", "INVERT_ON", "ITERS", "MENDS", "NEGATIVE", "PARTS", "REAL_MS", "REFERENCE", "REPEATS", "STEPS", "around", "checks", "curveOf", "fits", "grade", "inversionOf", "mendRun", "modelOf", "partsOf", "rateOf", "report", "verdictOf", "wanted"]));
console.log(fails ? `FAILED: ${fails}` : "all checks pass"); exitCleanly(fails ? 1 : 0);
