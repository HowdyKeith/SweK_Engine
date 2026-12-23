// WebGLEngine/tools/ship/headToHead188-selfcheck.mjs -- the gate for Round H188 (brain/HEAD_TO_HEAD.md and tools/ship/headToHead188.mjs), for the
// tetrahedra's kernels it brought to the device step (physics/learned/nedoResidentTets.mjs) and for the flat soft energy (nedoSoftBody.flatSoft).
// Rows 1 to 7 open no device. Row 8 takes real steps headless and says so when there is no device.
// SABOTAGED 2026-12-23 in scratch worktrees beside an unbroken control, 64 ways, 64 red by name. With row 8 left out, 52: the bars, the blocks and
// the curve (1, 1b, 7d); a step's time and the equal count (4 to 4c); the device run's trace, clock, options and release (5, 5b); a replay a step
// late, ungraded strides, the last pose's volume (6 to 6c); every check loosened and every part's sign, block or condition (7b to 7i); the flat
// energy's kept point, transposed F, lost constant, base corner and one-sided difference (2, 2b), its refusal (2c); the device's rows, slots, volumes
// and material (3, 3b). On the device, one at a time, 12: the stress, its cofactors, J less one, a corner's force, the inverse by column, the gather,
// the displacements, the dispatch and its counts (8), self-contact let through (8d).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead188.mjs";
import * as X from "./headToHead178.mjs";
import { packTets, TETS_WGSL, TETS_ENTRIES, TWG } from "../../physics/learned/nedoResidentTets.mjs";
import * as B from "../../physics/learned/nedoSoftBody.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), J = JSON.stringify, throws = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
let fails = 0;
const ok = (name, cond, detail = "") => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), weights = { released: loadWeights(manifest, bytes) };

// ---- 1: the registration
const MD = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = MD.slice(MD.indexOf("## Round H188, REGISTERED")).split("\n## ")[0], has = (...l) => l.every((t) => sec.includes(t));
ok("1 the registration's numbers are the library's", has("90 steps of 1/300 s", "runs its 90 steps five times", "at 5, 10 and 20 iterations", "at 5, 7, 10, 14, 20, 28, 40, 56, 80, 112 and 160 iterations", "twice NeDO-20's time", "every third for SOFT8, every sixth for SOFT12", "within 2e-6 m", "ten states", "every ninth step", "at least 99.5%", "below -1e-6", "within 15%", "at most 1/300 s")
   && H.STEPS === 90 && H.REPEATS === 5 && J(H.ITERS) === J([5, 10, 20]) && J(H.CURVE) === J([5, 7, 10, 14, 20, 28, 40, 56, 80, 112, 160]) && H.AGREE === 2e-6 && H.AGREE_AT === 10 && H.AGREE_EVERY === 9 && H.CONVERGED === 0.995 && H.NEGATIVE === -1e-6 && H.EQUAL_WITHIN === 0.15 && Math.abs(H.REAL_MS - 1000 / 300) < 1e-9);
const sizes = H.CELLS.map((c) => { const m = H.modelOf(c); return [c.key, c.young, m.n, m.volume.length, c.stride]; });
ok("1b the blocks, the arms and the parts are the registration's", J(sizes) === J([["SOFT", 3e4, 216, 625, 1], ["STIFF", 6e5, 216, 625, 1], ["SOFT8", 3e4, 729, 2560, 3], ["SOFT12", 3e4, 2197, 8640, 6]]) && has("(5 cells a side, 216 vertices, 30 kPa)", "600 kPa", "8 cells, 729 vertices", "12 cells, 2,197 vertices") && J(H.ARMS) === J(["NEDO-5", "EQUAL-5", "NEDO-10", "EQUAL-10", "NEDO-20", "EQUAL-20"]) && J(H.AGREE_ON) === J(["SOFT", "STIFF"]) && H.PARTS.length === 6 && sec.includes("**NEDO AHEAD AT EQUAL TIME ON SOFT, ON STIFF, ON SOFT8, ON SOFT12:**") && has("**REAL TIME:**", "**SAFE:**"), J(sizes));

// ---- 2: the flat energy is H178's, bit for bit
let seed = 9; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296 - 0.5; };
const small = X.blockModel(6e5, { ...X.SOFT, cells: 3, lift: -0.002 }), shake = (x, k) => x.map((v) => v + k * rnd()), ctxOf = (x) => ({ ...X.softContext(x), bodyStiffness: small.contactStiffness, inertial: shake(x, 0.002), current: shake(x, 2e-4) });
const flat = B.flatSoft(small), eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
let alike = true, touched = false;
for (let k = 0; k < 6; k++) {
    const x = shake(small.rest, 0.012), y = shake(x, 5e-4), ctx = ctxOf(x), f = flat(ctx), a = B.softEnergy(small, x, ctx, { gradient: "exact" }), g = f.evaluate(x);
    alike &&= a.total === g.total && a.terms.elastic === g.terms.elastic && eq(a.grad, g.grad) && f.difference(y, x) === B.softDifference(small, y, x, ctx) && f.difference(x, y) === B.softDifference(small, x, y, ctx) && eq(f.evaluate(y).grad, B.softEnergy(small, y, ctx, { gradient: "exact" }).grad);
    touched ||= a.terms.body_contact > 0;
}
ok("2 the flat energy, its gradient and its difference are the plain ones bit for bit, on six squeezed blocks on the floor", alike && touched);
const xs = [0, 1, 2, 3].map(() => shake(small.rest, 0.01)), ctx0 = ctxOf(xs[0]), f0 = flat(ctx0), first = f0.evaluate(xs[0]).total;
for (const x of xs) f0.evaluate(x);
const moved = Float64Array.from(xs[0]); moved[7] += 1e-9;
ok("2b what it keeps of a point is that point's: asked again after others it answers the same, and a point moved in place is a new one", f0.evaluate(xs[0]).total === first && f0.evaluate(moved).terms.elastic === B.softEnergy(small, moved, ctx0).terms.elastic && f0.evaluate(moved).terms.elastic !== f0.evaluate(xs[0]).terms.elastic && (() => { const z = Float64Array.from(xs[1]); f0.evaluate(z); z[4] += 1e-3; return f0.evaluate(z).total === B.softEnergy(small, z, ctx0).total; })());
ok("2c a model whose surface touches is refused", /no surface contact/.test(throws(() => B.flatSoft({ ...small, touch: {} }))));

// ---- 3: the device's lists
const p = packTets(small), T = small.volume.length, n = small.n, row = p.topo.slice(4 * T, 4 * T + n + 1), slots = p.topo.slice(4 * T + n + 1);
ok("3 every corner of every tetrahedron is in its vertex's row, once", p.T === T && p.topo.length === 8 * T + n + 1 && row[0] === 0 && row[n] === 4 * T && new Set(slots).size === 4 * T && Array.from({ length: n }, (_, v) => v).every((v) => slots.slice(row[v], row[v + 1]).every((s) => small.tets[s] === v)) && small.tets.every((v, i) => p.topo[i] === v));
ok("3b the rest inverses, volumes and material are the model's", p.rest.length === 10 * T && small.inv.every((v, i) => p.rest[i] === Math.fround(v)) && small.volume.every((v, i) => p.rest[9 * T + i] === Math.fround(v)) && new Uint32Array(p.uniforms)[0] === T && new Float32Array(p.uniforms)[1] === Math.fround(small.mu) && new Float32Array(p.uniforms)[2] === Math.fround(small.lambda));
ok("3c two kernels, eight storage-and-uniform bindings, seven of them storage at most", J(TETS_ENTRIES) === J(["k_tets", "k_tgather"]) && TETS_ENTRIES.every((e) => TETS_WGSL.includes(`fn ${e}(`)) && (TETS_WGSL.match(/@binding\(\d\)/g) || []).length === 8 && (TETS_WGSL.match(/var<storage/g) || []).length === 6 && TWG === 64 && TETS_WGSL.split(`@workgroup_size(${TWG})`).length === 3);

// ---- 4: equal time
const curve = [[5, 1], [7, 1.4], [10, 2], [14, 5], [20, 4]];
ok("4 L-BFGS gets the count whose time is NeDO's, rounded down, and the curve's ends are said", J(H.equalCount(curve, 1.7)) === J({ count: 8, edge: null }) && J(H.equalCount(curve, 1)) === J({ count: 5, edge: null }) && J(H.equalCount(curve, 0.9)) === J({ count: 5, edge: "below" }) && J(H.equalCount(curve, 4)) === J({ count: 20, edge: "above" }) && J(H.equalCount(curve, 9)) === J({ count: 20, edge: "above" }));
ok("4b a hiccup in one count's timing costs L-BFGS nothing", J(H.settled(curve)) === J([[5, 1], [7, 1.4], [10, 2], [14, 4], [20, 4]]) && H.equalCount(curve, 3).count === 12 && H.equalCount([[5, 9], [7, 1.4], [10, 2]], 1.7).count === 8);
ok("4c a step's time is its median over the runs, an arm's the mean of its steps", H.timeOf([[1, 10], [2, 20], [90, 30]].map((ms) => ({ ms }))) === 11);

// ---- 5: the runs, on stand-ins and a clock that ticks once a question
let tick = 0; const now = () => ++tick, log = [];
const stand = { bind: (model, graph, opts) => { log.push(["bind", opts, model.n, graph]); return { load() {}, destroy() { log.push(["destroy"]); }, async step(s, ctx, o) { log.push(["step", o.iterations, ctx.bodyStiffness, ctx.planes.points.length]); tick += 4; s.velocity = s.positions.map(() => 0); s.positions = s.positions.map((v) => v + 1); } }; } };
const dr = await H.deviceRun(small, "GRAPH", stand, 10, now, 3);
ok("5 a device run times each awaited step and keeps where each ended", J(dr.ms) === J([5, 5, 5]) && dr.trace.length === 4 && dr.trace.every((x, k) => x.every((v, i) => Math.abs(v - small.rest[i] - k - dr.trace[0][i] + small.rest[i]) < 1e-12)) && log.length === 5 && log.at(-1)[0] === "destroy" && log[0][3] === "GRAPH");
ok("5b the step under test is the lab's: exact gradient, one pass, commands written ahead; the block's own contact stiffness", J(log[0][1]) === J({ gradient: "exact", dispatch: "direct", encodeAhead: true }) && log[1][1] === 10 && log[1][2] === small.contactStiffness && log[1][3] === 3 * small.n);
const cr = H.cpuRun(small, {}, "LBFGS", 5, now, 4), byHand = X.softStart(small); for (let k = 0; k < 4; k++) X.softAdvance(small, {}, byHand, "LBFGS", 5);
ok("5c a CPU run times each step of H178's arm", cr.ms.length === 4 && cr.ms.every((v) => v === 1) && cr.finite === true && !H.cpuRun(small, { replay: (x) => x.map(() => NaN) }, "REPLAY", 0, now, 1).finite);

// ---- 6: a replayed run is graded as the arm that made it
const cell = { ...H.CELLS[0], stride: 2 }, model = H.modelOf(cell), s = X.softStart(model), trace = [Float64Array.from(s.positions)];
for (let k = 0; k < 6; k++) { X.softAdvance(model, {}, s, "LBFGS", 7); trace.push(Float64Array.from(s.positions)); }
const direct = H.grade(cell, weights, { count: 7, steps: 6 }), replayed = H.grade(cell, weights, { trace, steps: 6 }), near = direct.gaps.every((g, i) => (g === null) === (replayed.gaps[i] === null) && (g === null || Math.abs(g - replayed.gaps[i]) <= 1e-6 * Math.max(Math.abs(g), 1e-6)));
ok("6 replaying a run's trace gives that run's gaps", near && direct.solves === 3 && direct.converged === 3 && direct.finite && replayed.solves === 3 && direct.median > 1e-8, `${J(direct.gaps)} against ${J(replayed.gaps)}`);
// a stride of 2 grades steps 1, 3 and 5 of 0 to 5, and step 5 ends on trace[6]
const spoilt = trace.map((x) => Float64Array.from(x)); spoilt[6][100] += 1e-4; const bent = H.grade(cell, weights, { trace: spoilt, steps: 6 }).gaps;
ok("6b and a trace that ends elsewhere has another gap, larger, at that step alone", bent[2] > 2 * replayed.gaps[2] && bent[0] === replayed.gaps[0] && bent[1] === replayed.gaps[1], J(bent));
ok("6c the least volume is over the whole run", (() => { const flip = Float64Array.from(trace[0]); flip[3 * small.tets[0]] += 1; const l = H.leastOf(model, [trace[0], flip, trace[1]]); return l < 0 && Math.abs(H.leastOf(model, [trace[0]]) - 1) < 1e-9; })());

// ---- 7: the checks and the parts, each bar from both sides
const arm = (median) => ({ median, solves: 0, converged: 0, lowest: -1e-9, finite: true });
const reading = (edit = () => {}) => {
    const cells = Object.fromEntries(H.CELLS.map((c) => { const arms = Object.fromEntries(H.ARMS.map((id) => [id, { ...arm(id.startsWith("NEDO") ? 1e-4 : 1e-2), solves: Math.floor(H.STEPS / c.stride), converged: Math.floor(H.STEPS / c.stride) }])); return [c.key, { n: 1, tets: 1, same: true, finite: true, least: 0.5, curve: [[5, 1], [160, 30]], cpuNedo: 90, equal: { 5: { count: 6, edge: null }, 10: { count: 9, edge: null }, 20: { count: 14, edge: null } }, times: { "NEDO-5": 1.6, "EQUAL-5": 1.5, "NEDO-10": 3, "EQUAL-10": 2.8, "NEDO-20": 6, "EQUAL-20": 6.2 }, arms }]; }));
    const r = { adapter: "nvidia / pascal", agreement: { SOFT: Array(10).fill(1e-7), STIFF: Array(10).fill(1e-7) }, cells }; edit(r); return r;
};
const pass = (id, edit) => H.checks(reading(edit)).find((c) => c.id === id).pass, part = (name, edit) => H.partsOf(reading(edit))[name];
ok("7 the whole story reads YES on every part, and as a verdict", H.checks(reading()).length === 5 && H.checks(reading()).every((c) => c.pass) && Object.values(H.partsOf(reading())).every((v) => v === true) && H.verdictOf(reading()) === H.PARTS.join("; "));
ok("7b check 1: a software card fails", !pass(1, (r) => { r.adapter = "google / swiftshader"; }) && pass(1));
ok("7c check 2: runs that end apart, a broken arm, a missing time or too few graded steps fail", !pass(2, (r) => { r.cells.SOFT8.same = false; }) && !pass(2, (r) => { r.cells.SOFT.finite = false; }) && !pass(2, (r) => { r.cells.STIFF.arms["EQUAL-20"].finite = false; }) && !pass(2, (r) => { r.cells.SOFT12.times["EQUAL-5"] = null; }) && !pass(2, (r) => { r.cells.SOFT12.arms["NEDO-5"].solves = 14; }) && !pass(2, (r) => { delete r.cells.SOFT12; }) && !pass(2, (r) => { delete r.cells.SOFT.arms["NEDO-20"]; }) && pass(2));
ok("7d check 3: one state 2.1e-6 m apart, nine states or none fail, on either block", !pass(3, (r) => { r.agreement.STIFF[9] = 2.1e-6; }) && pass(3, (r) => { r.agreement.STIFF[9] = 2e-6; }) && !pass(3, (r) => { r.agreement.SOFT.pop(); }) && !pass(3, (r) => { delete r.agreement.SOFT; }));
ok("7e check 4: a reference that misses 3 of 540 fails and 2 passes; a gap below -1e-6 fails", pass(4, (r) => { r.cells.SOFT.arms["NEDO-5"].converged = 88; }) && !pass(4, (r) => { r.cells.SOFT.arms["NEDO-5"].converged = 87; }) && !pass(4, (r) => { r.cells.SOFT12.arms["EQUAL-5"].converged = 14; }) && !pass(4, (r) => { r.cells.SOFT8.arms["EQUAL-20"].lowest = -1.1e-6; }) && pass(4, (r) => { r.cells.SOFT8.arms["EQUAL-20"].lowest = -9e-7; }));
ok("7f check 5: an EQUAL arm 16% off its NeDO arm fails either way, and is let off at the curve's ends", [1.16, 0.84].every((k) => !pass(5, (r) => { r.cells.SOFT8.times["EQUAL-10"] = 3 * k; })) && pass(5, (r) => { r.cells.SOFT8.times["EQUAL-10"] = 3 * 1.14; }) && pass(5, (r) => { r.cells.SOFT8.times["EQUAL-10"] = 9; r.cells.SOFT8.equal[10].edge = "below"; }));
ok("7g AHEAD is asked at ten iterations, block by block", H.CELLS.every((c, i) => { const e = (r) => { r.cells[c.key].arms["NEDO-10"].median = 1e-2; }; return H.PARTS.every((name, k) => part(name, e) === (k !== i)); }) && part("NEDO AHEAD AT EQUAL TIME ON SOFT", (r) => { r.cells.SOFT.arms["NEDO-5"].median = r.cells.SOFT.arms["NEDO-20"].median = 1; }) === true);
ok("7h REAL TIME asks the two small blocks for a step in 3.33 ms; SAFE asks every block", part("REAL TIME", (r) => { r.cells.STIFF.times["NEDO-10"] = 3.4; }) === false && part("REAL TIME", (r) => { r.cells.SOFT.times["NEDO-10"] = 3.4; }) === false && part("REAL TIME", (r) => { r.cells.SOFT.times["NEDO-10"] = 3.33; r.cells.SOFT8.times["NEDO-10"] = 30; }) === true && part("SAFE", (r) => { r.cells.SOFT12.least = -0.01; }) === false);
const text = H.report(reading()).join("\n"), soft = reading((r) => { r.adapter = "google / swiftshader"; });
ok("7i a failed check gives no verdict, a lost part is said, and a software card prints nothing it could be quoted on", H.verdictOf(reading((r) => { r.cells.SOFT.same = false; })) === "NOT WEIGHED" && H.verdictOf(reading((r) => { r.cells.SOFT.least = 0; })).endsWith("NOT SAFE") && text.includes("VERDICT: " + H.PARTS.join("; ")) && text.includes("NeDO 10 it: 3.00 ms, gap 1.0e-4 | L-BFGS 9 it: 2.80 ms, gap 0.0100") && H.report(reading((r) => { r.cells.SOFT.equal[5].edge = "below"; })).join("\n").includes("L-BFGS 6 it (below the curve)") && H.report(soft).length === 1 && H.report(soft)[0].includes("measuring nothing") && H.report({ ...soft, smoke: true }).at(-1) === "VERDICT: none (a rehearsal)" && H.report({ notRun: "no device" })[0] === "NOT RUN: no device");

// ---- 8: real steps
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  rows 8 to 8d NOT RUN: " + skip);
else {
    configureVulkanIcd(); const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h188gate = inst;
    const dev = await (await inst.requestAdapter()).requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } }), wrong = []; dev.onuncapturederror = (e) => wrong.push(e.error.message.slice(0, 200));
    const R = makeNedoResident(dev, { manifest, bytes, network: "tiled", BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage });
    const on = {}; for (const key of H.AGREE_ON) { const m = H.modelOf(H.CELLS.find((c) => c.key === key)); on[key] = await H.agreement(m, X.softForwards(m, weights), R, { every: 24, states: 3 }); }
    ok("8 one device step ends within 2e-6 m of the CPU's, falling, landing and squashed, soft and stiff", H.AGREE_ON.every((k) => on[k].length === 3 && on[k].every((v) => v > 0 && v <= H.AGREE)), J(on));
    const tiny = X.blockModel(3e4, { ...X.SOFT, cells: 3 }), nets = X.softForwards(tiny, weights), a = await H.deviceRun(tiny, nets.graph, R, 5, () => performance.now(), 4), c = await H.deviceRun(tiny, nets.graph, R, 5, () => performance.now(), 4), before = X.softStart(tiny), after = X.softStart(tiny);
    ok("8b the same run ends bit for bit where it did", eq(a.trace.at(-1), c.trace.at(-1)) && a.ms.every((v) => v > 0) && !eq(a.trace[4], a.trace[3]));
    const sim = R.bind(tiny, nets.graph, { gradient: "exact", dispatch: "direct" }); await sim.step(before, { ...X.softContext(before.positions), bodyStiffness: tiny.contactStiffness }, { iterations: 5 }); sim.destroy();
    ok("8c writing the commands ahead moves nothing", eq(before.positions, a.trace[1]) && after.positions.length === 3 * tiny.n);
    ok("8d a soft body with self-contact, or on the other dispatch, is refused, and the device had no complaint", /direct dispatch/.test(throws(() => R.bind(tiny, nets.graph, { gradient: "exact", dispatch: "direct", selfContact: { capacity: 8 }, devicePairs: true }))) && /direct dispatch/.test(throws(() => R.bind(tiny, nets.graph, { gradient: "exact" }))) && wrong.length === 0, wrong.join(" | "));
}
console.log(fails ? `FAILED: ${fails}` : "all checks pass"); exitCleanly(fails ? 1 : 0);
