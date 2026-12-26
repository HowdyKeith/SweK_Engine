// WebGLEngine/tools/ship/headToHead186-selfcheck.mjs -- the gate for Round H186 (brain/HEAD_TO_HEAD.md and tools/ship/headToHead186.mjs), and for
// the options it brings: nedoResident.mjs's pairBoxes, encodeAhead and hostClock, nedoResidentPairs.mjs's boxed search.
// Rows 1 to 5 open no device. Rows 6 to 9 run a folded, touching sheet headless and say so when there is no device.
//
// SABOTAGED 2026-12-23, each break in a scratch worktree beside an unbroken control that passed:
//   the round's library, 31 breaks: 30 red by name at once. "THE FLOOR ABOVE A READ AS GONE" got through; row 4c now holds a cell where S is
//     slower than A, and it is red there.
//   the device step and the boxed search, 19 breaks: 16 red (one, the boxed search never used, by stopping the gate). "A LOADED SHEET STEPPED ON OLD
//     COMMANDS" got through; row 8a loads another sheet mid-run and is red on it, and on `forced` alone left out of the key. Two change nothing and stay:
//     the buffer count left out of the key (a buffer only grows on a retake, whose `again` already misses) and the stamp left out (the next pair of
//     stamps is known when the commands are written, and nothing takes one in between).
// Row 7 first ran on a sheet whose pins began off their targets. The host puts such pins in place under a pair list already made, so a retake, which
// searches again, ended 2.6 mm from a run that needed none. Held pins, as every round has them, end bit for bit together, whichever step overflows.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead186.mjs";
import * as H35 from "./headToHead135.mjs";
import * as RP from "../../physics/learned/nedoResidentPairs.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), J = JSON.stringify;
let fails = 0;
const ok = (name, cond, detail = "") => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };

// ---- 1: the registration
const MD = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = MD.slice(MD.indexOf("## Round H186, REGISTERED")).split("\n## ")[0], has = (...l) => l.every((t) => sec.includes(t));
ok("1 the registration's numbers are the library's", has("300 steps from rest", "at least 10 steps", "at least 95% of their steps", "at most 0.9 x A's in four cells of six", "at least 0.5 in three pairless cells of four", "at most 1.05 x A's in every cell", "at most 0.8 x A's in four cells of six", "at least a fifth of the wall in four cells of six", "16 consecutive faces or edges")
   && H.STEPS === 300 && H.MIN_PAIR_STEPS === 10 && H.AHEAD_USED === 0.95 && H.WORTH === 0.9 && H.GONE === 0.5 && H.COSTS === 1.05 && H.FIFTH === 0.8 && H.LEFT === 0.2 && H.FOUR === 4 && H.THREE === 3 && RP.BOX === 16);
ok("1b the cells, arms and parts are the registration's", J(H.CELLS.map((c) => [c.key, c.iterations, c.pairs])) === J([["HANG 5", 5, false], ["HANG 20", 20, false], ["TWIST 5", 5, false], ["TWIST 20", 20, false], ["DRAPE", 10, true], ["FOLD", 5, true]]) && J(H.armsOf(H.CELLS[0])) === J(["N", "A", "B", "E", "BE", "S"]) && J(H.armsOf(H.CELLS[4])) === J(["N", "A", "B", "E", "BE"])
   && J(H.ARMS) === J({ N: { dispatch: "direct" }, A: {}, B: { pairBoxes: true }, E: { encodeAhead: true }, BE: { pairBoxes: true, encodeAhead: true }, S: { searchOnce: true } }) && H.PARTS.length === 7 && H.PARTS.every((p) => sec.includes(`**${p}:**`)));

// ---- 2: the count of tests the registration quotes, on the sheets themselves
{ const S = H35.sceneFor("HANG"), x = S.sc.rest, f = S.contact.faces, e = S.contact.edges, n = S.model.n, F = f.length / 3, E = e.length / 2, K = RP.BOX, R = 0.02;
  const box = (ids) => [Math.min, Math.max].map((m) => [0, 1, 2].map((q) => ids.reduce((s, v) => m(s, x[3 * v + q]), m === Math.min ? 1e9 : -1e9))), apart = (a, b) => [0, 1, 2].some((q) => a[0][q] > b[1][q] + R || b[0][q] > a[1][q] + R);
  const cut = (l, w, N) => Array.from({ length: Math.ceil(N / K) }, (_, b) => box(Array.from(l.slice(w * K * b, w * Math.min(K * (b + 1), N))))), fb = cut(f, 3, F), eb = cut(e, 2, E); let t = 0;
  for (let v = 0; v < n; v++) fb.forEach((b, i) => { t += 1 + (apart(box([v]), b) ? 0 : Math.min(K, F - i * K)); });
  for (let i = 0; i < E; i++) for (let b = Math.floor((i + 1) / K); b < eb.length; b++) t += 1 + (apart(box([e[2 * i], e[2 * i + 1]]), eb[b]) ? 0 : Math.min(K, E - b * K));
  ok("2 the tests a search makes, plain and boxed, are the registration's", n * F + E * (E - 1) / 2 === 1120980 && t === 156997 && has("1,120,980", "156,997") && RP.boxCount(F, E) === 128 && RP.boxCount(17, 16) === 3, `${t} of ${n * F + E * (E - 1) / 2}`); }
const plain = RP.searchPlan(441, 1240, 2048), boxed = RP.searchPlan(441, 1240, 2048, 128);
ok("2b the plain search is dispatched as before, the boxed one adds the boxes after the positions", J(plain.map((p) => p[0])) === J(["d_pos", "d_count", "d_scan", "d_write", "d_rows", "d_fill", "d_sort"]) && J(boxed.filter((p) => p[0] !== "d_box")) === J(plain) && J(boxed[1]) === J(["d_box", 128]) && !RP.PAIRS_WGSL.includes("d_box"));
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
ok("2c the boxed search refuses a plain one it no longer recognises", throws(() => RP.pairsWgslBoxed(RP.PAIRS_WGSL.replace("for (var f = 0u;", "for (var ff = 0u;")), /has moved/));

// ---- 3: the loop, on stand-in arms
const binds = [], stand = { bind(model, graph, o) {
    const me = { o, k: 0, gone: false }; binds.push(me); const stats = { pairs: 0, searches: 0, retakes: 0, ahead: 0, host: null }, cost = (o.selfContact ? 6 : 3) - (o.pairBoxes ? 2 : 0) - (o.encodeAhead ? 1 : 0);
    return { stats, destroy() { me.gone = true; }, readStamps: async () => Array.from({ length: me.k }, (_, i) => (i === 1 ? -5 : 1e6 * (cost - 1))),
             async step(s, ctx) { me.k++; T += cost + (me.k === 3 ? 50 : 0); stats.pairs = me.k === 2 ? 7 : 0; stats.searches += 2; if (o.encodeAhead && me.k > 1) stats.ahead++; stats.host = { pack: 1, encode: o.encodeAhead ? 0 : 2, submit: 3, ahead: 4, wait: 5, post: me.k === 3 ? 99 : 6 };
                 const x = Float64Array.from(s.positions, (v) => v + 1e-3); let r = 0; for (let i = 0; i < model.n; i++) if (model.pinned[i]) { for (let q = 0; q < 3; q++) x[3 * i + q] = ctx.pinTargets[3 * r + q]; r++; } if (me.k === 4 && o.nudge) x[5] += o.nudge; if (o.lose && me.k === 4) x[7] = NaN; if (o.slip && me.k === 4) x[3 * model.pinned.indexOf(1)] += 1; s.positions = x; } };
} };
let T = 0; const turn = async (extra = {}, only = null, o = {}) => { binds.length = 0; T = 0; return H.runCell(H.CELLS[0], { bind: (m, g, b) => stand.bind(m, g, !only || (only === "B" ? b.pairBoxes && !b.encodeAhead : false) ? { ...b, ...extra } : b) }, { steps: 9, now: () => T, ...o }); };
const L = await turn();
ok("3 every arm is bound as its name says, clocked and stamped, takes its steps in turn and is released", binds.length === 6 && binds.every((b) => b.gone && b.k === 9 && b.o.hostClock && b.o.stampSteps === 9) && binds[0].o.dispatch === "direct" && !binds[0].o.selfContact && binds.slice(1).every((b) => b.o.selfContact && b.o.devicePairs) && binds[2].o.pairBoxes && binds[3].o.encodeAhead && binds[4].o.pairBoxes && binds[4].o.encodeAhead && binds[5].o.searchOnce);
ok("3b medians, not means, of the wall, the stamps that are times, and each host part", L.arms.A.wall === 6 && L.arms.B.wall === 4 && L.arms.BE.wall === 3 && L.arms.N.wall === 3 && L.arms.A.gpu === 5 && L.arms.A.stamps === 8 && L.arms.E.host.encode === 0 && L.arms.A.host.encode === 2 && L.arms.A.host.post === 6 && J(Object.keys(L.arms.A.host)) === J(H.HOST) && L.arms.E.ahead === 8 && L.arms.A.searches === 18 && L.arms.A.pairSteps === 1 && L.arms.A.mostPairs === 7);
const nudged = await turn({ nudge: 1e-12 }, "B"), lost = await turn({ lose: true }, "B"), slip = await turn({ slip: true }, "B"), dark = await turn({}, null, { stampable: false });
ok("3c a step that ends elsewhere, breaks or leaves its pin is noticed, on that arm alone", nudged.arms.B.apart > 0 && nudged.arms.BE.apart === 0 && L.arms.B.apart === 0 && !lost.arms.B.finite && lost.arms.A.finite && !slip.arms.B.pins && slip.arms.A.pins && dark.arms.A.gpu === null && binds.every((b) => !("stampSteps" in b.o)));
{ binds.length = 0; const order = [], probe = { bind: (m, g, o) => { const id = order.ids = (order.ids || 0) + 1, b = stand.bind(m, g, o), step = b.step; b.step = async (s, c) => { order.push(id); return step(s, c); }; return b; } }; await H.runCell(H.CELLS[4], probe, { steps: 2, now: () => T }); ok("3d the first arm rotates", J([...order]) === J([1, 2, 3, 4, 5, 2, 3, 4, 5, 1])); }

// ---- 4: checks and parts, each bar from both sides
const D = (gpu, wall, extra = {}) => ({ steps: 300, wall, gpu, host: { pack: 0.1, encode: 0.1, submit: 0.5, ahead: 1, wait: wall - 2, post: 0.1 }, pairSteps: 0, mostPairs: 0, searches: 600, retakes: 0, ahead: 0, finite: true, pins: true, apart: 0, ...extra });
const reading = (edit = () => {}) => { const cells = Object.fromEntries(H.CELLS.map((c) => [c.key, { steps: 300, arms: { N: D(2, 4), A: D(5, 10, { pairSteps: c.pairs ? 200 : 0 }), B: D(3, 8), E: D(5, 7, { ahead: 299 }), BE: D(3, 6, { ahead: 299 }), ...(c.pairs ? {} : { S: D(2.5, 7) }) } }])), r = { adapter: "nvidia / pascal", cells }; edit(r, (n, f) => H.CELLS.slice(0, n).forEach((c) => f(cells[c.key].arms, c))); return r; };
const pass = (id, e) => H.checks(reading(e)).find((c) => c.id === id).pass, part = (p, e) => H.partsOf(reading(e))[p], set = (n, a, k, v) => (r, each) => each(n, (x) => { x[a][k] = v; });
ok("4 the good reading passes every check, and its verdict is every part", H.checks(reading()).every((c) => c.pass) && H.verdictOf(reading()) === H.PARTS.join("; "));
ok("4b each check fails on what it names", !pass(1, (r) => { r.adapter = "google / swiftshader"; }) && [["steps", 299], ["finite", false], ["pins", false], ["wall", 0], ["gpu", null]].every(([k, v]) => !pass(2, (r) => { r.cells["TWIST 5"].arms.S[k] = v; })) && !pass(2, (r) => { delete r.cells.FOLD; }) && ["B", "E", "BE", "S"].every((a) => !pass(3, (r) => { r.cells["HANG 20"].arms[a].apart = 1e-15; })) && pass(3, (r) => { r.cells["HANG 20"].arms.N.apart = 1; })
   && !pass(4, (r) => { r.cells.FOLD.arms.A.pairSteps = 9; }) && !pass(4, (r) => { r.cells["TWIST 20"].arms.A.pairSteps = 1; }) && pass(4, (r) => { r.cells.FOLD.arms.A.pairSteps = 10; }) && !pass(5, (r) => { r.cells.DRAPE.arms.BE.ahead = 284; }) && pass(5, (r) => { r.cells.DRAPE.arms.BE.ahead = 286; }) && !pass(5, (r) => { r.cells.DRAPE.arms.A.ahead = 1; }));
ok("4c the boxes' three parts", part("BOXES ARE WORTH IT", set(2, "B", "gpu", 4.55)) === true && part("BOXES ARE WORTH IT", set(3, "B", "gpu", 4.55)) === false && part("BOXES ARE WORTH IT", set(6, "B", "gpu", 4.45)) === true && part("MOST OF THE SEARCH IS GONE", set(1, "B", "gpu", 3.8)) === true && part("MOST OF THE SEARCH IS GONE", set(2, "B", "gpu", 3.8)) === false && part("MOST OF THE SEARCH IS GONE", set(4, "B", "gpu", 3.7)) === true && part("MOST OF THE SEARCH IS GONE", set(2, "S", "gpu", 6)) === false && part("MOST OF THE SEARCH IS GONE", (r, each) => each(2, (x) => { x.S.gpu = 6; x.B.gpu = 7; })) === false
   && part("BOXES NEVER COST", set(1, "B", "gpu", 5.3)) === false && part("BOXES NEVER COST", set(6, "B", "gpu", 5.2)) === true);
ok("4d writing ahead's two parts, both together, and the waiting", part("WRITING AHEAD IS WORTH IT", set(2, "E", "wall", 9.1)) === true && part("WRITING AHEAD IS WORTH IT", set(3, "E", "wall", 9.1)) === false && part("WRITING AHEAD NEVER COSTS", set(1, "E", "wall", 10.6)) === false && part("WRITING AHEAD NEVER COSTS", set(6, "E", "wall", 10.4)) === true && part("TOGETHER, A FIFTH OFF", set(3, "BE", "wall", 8.1)) === false && part("TOGETHER, A FIFTH OFF", set(6, "BE", "wall", 7.9)) === true
   && Math.abs(H.waiting(D(3, 6)) - 2.5 / 6) < 1e-12 && part("WHAT IS LEFT IS WAITING", set(3, "BE", "gpu", 4.4)) === false && part("WHAT IS LEFT IS WAITING", set(6, "BE", "gpu", 4.2)) === true && part("WHAT IS LEFT IS WAITING", set(2, "BE", "gpu", 4.4)) === true);
// ---- 5: what is printed
const soft = reading((r) => { r.adapter = "google / swiftshader"; });
ok("5 a failed check gives no verdict and a software card nothing to quote", H.verdictOf(reading((r) => { r.cells.FOLD.arms.B.apart = 1; })) === "NOT WEIGHED" && H.verdictOf(reading(set(3, "B", "gpu", 4.55))).startsWith("NOT BOXES ARE WORTH IT; ") && J(H.report(soft)) === J(["adapter google / swiftshader: software, measuring nothing (H103's rule)"]) && H.report({ ...soft, smoke: true }).at(-1) === "VERDICT: none (a rehearsal)" && J(H.report({ notRun: "x" })) === J(["NOT RUN: x"]) && H.report(reading()).join("\n").includes("HANG 5 BE: pass 3.00 ms, wall 6.00 ms | pack 0.10, encode 0.10"));

// ---- 6 to 9: the options themselves, on a sheet folded in three so that it touches itself
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  rows 6 to 9 NOT RUN: " + skip);
else {
    configureVulkanIcd(); const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h186gate = inst;
    const ad = await inst.requestAdapter(), stamps = ad.features.has("timestamp-query"), dev = await ad.requestDevice(stamps ? { requiredFeatures: ["timestamp-query"] } : {}), dir = path.join(ENG, "physics/learned/nedo"); let errors = 0; dev.addEventListener("uncapturederror", (e) => { if (!errors++) console.log("  GPU: " + e.error.message.slice(0, 300)); });
    const o = { manifest: JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const S = H35.sceneFor("FOLD"), n = S.model.n, R = makeNedoResident(dev, { ...o, network: "tiled", edgeForm: "cross" }), bind = (x = {}) => R.bind(S.model, S.graph, { gradient: "exact", selfContact: S.contact, devicePairs: true, pairCapacity: 8192, ...x });
    const folded = (seed, gap) => { let s = seed; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296 - 0.5; }, x = Float64Array.from(S.sc.rest), ext = [0, 1, 2].map((q) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < n; i++) { lo = Math.min(lo, x[3 * i + q]); hi = Math.max(hi, x[3 * i + q]); } return [hi - lo, lo]; });
        const t = ext.map((v) => v[0]).indexOf(Math.min(...ext.map((v) => v[0]))), u = [0, 1, 2].find((q) => q !== t), P = ext[u][0] / 3; for (let i = 0; i < n; i++) { const a = x[3 * i + u] - ext[u][1], k = Math.min(2, Math.floor(a / P)), b = a - k * P; x[3 * i + u] = ext[u][1] + (k % 2 ? P - b : b) + 0.004 * rnd(); x[3 * i + t] += k * gap + 0.004 * rnd(); } return x; };
    const st = (x) => createState(x, Float64Array.from(x, (_, i) => 1.5 * Math.sin(0.7 * i) - (i % 3 === 1 ? 1 : 0))), words = (p) => J([p.count, ...p.data.subarray(0, 5 * p.count), ...p.data.subarray(5 * p.cap, 5 * p.cap + n + 1 + 4 * p.count)]);
    // the fold's pins are held where the sheet starts: one that begins off its target is put there by the host, which moves the snapshot under the pairs
    const held = (s, k) => { const c = H35.ctxAt(S, s.positions, k); c.pinTargets = Float64Array.from(S.sc.pins.flatMap((v) => Array.from(s.positions.subarray(3 * v, 3 * v + 3)))); return c; };
    const A = bind(), B = bind({ pairBoxes: true }), E = bind({ encodeAhead: true, hostClock: true, ...(stamps ? { stampSteps: 2 } : {}) }), tiny = bind({ pairBoxes: true, encodeAhead: true, pairCapacity: 60 }), mid = bind({ pairBoxes: true, encodeAhead: true, pairCapacity: 7700 });
    let eq = true; const seen = [];
    for (const [seed, gap] of [[1, 0.0185], [2, 0.012], [3, 0.016]]) { const x = folded(seed, gap), l = []; for (const sim of [A, B]) { const s = st(Float64Array.from(x)); sim.load(s); await sim.step(s, held(s, 0), { iterations: 0 }); l.push(await sim.readPairs()); } eq = eq && words(l[0]) === words(l[1]); seen.push(l[0].count); }
    ok("6 the boxed search leaves the same words as the plain one -- pairs, order and rows -- on three folded sheets", eq && Math.min(...seen) > 200, `${seen.join(", ")} pairs; same words ${eq}`);
    const runs = [A, B, E, tiny, mid].map((sim) => { const s = st(folded(1, 0.0185)); sim.load(s); return { sim, s, a0: sim.stats.ahead }; }); let gap = 0;
    const late = []; for (let k = 0; k < 4; k++) { late.push(mid.stats.retakes); for (const r of runs) await r.sim.step(r.s, held(r.s, k), { iterations: k === 3 ? 2 : 1 }); for (const r of runs.slice(1)) gap = Math.max(gap, H35.maxDiff(r.s.positions, runs[0].s.positions)); }
    ok("7 four steps in contact end bit-for-bit together: plain, boxed, written ahead, and both with a buffer that overflows, on the first step or a later one", gap === 0 && A.stats.pairs > 300 && tiny.stats.retakes >= 1 && late[1] === 0 && mid.stats.retakes === 1, `${A.stats.pairs} pairs, ${tiny.stats.retakes} retakes and ${mid.stats.retakes} mid-run, ${gap} m apart`);
    // steps 2 and 3 use what the step before wrote; step 1 follows a load (its pairs are searched first) and step 4 changes the iterations
    ok("8 the commands written ahead are used for a step like the last, and not after a load, a change of iterations or a new buffer", E.stats.ahead === 2 && A.stats.ahead === 0 && B.stats.ahead === 0 && tiny.stats.ahead >= 1 && tiny.stats.ahead <= 2 && (!stamps || (E.stats.stamped === 2 && (await E.readStamps()).length === 2)), `${E.stats.ahead} of 4, ${tiny.stats.ahead} of 4 with the overflow`);
    const used = E.stats.ahead, swap = []; for (const sim of [A, E]) { const s = st(folded(2, 0.012)); sim.load(s); await sim.step(s, held(s, 0), { iterations: 2 }); swap.push(s.positions); }
    ok("8a another sheet loaded in between is searched afresh: the commands written for the last one are not used", E.stats.ahead === used && H35.maxDiff(...swap) === 0, `${E.stats.ahead - used} used, ${H35.maxDiff(...swap)} m apart`);
    const h = E.stats.host; ok("8b the host clock's parts are all there, and off unless asked", J(Object.keys(h)) === J(H.HOST) && H.HOST.every((k) => h[k] >= 0) && h.wait > 0 && h.ahead > 0 && A.stats.host === null);
    const W = H35.sceneFor("TWIST"), ind = (x) => () => R.bind(W.model, W.graph, { gradient: "exact", ...x });
    ok("9 refused where they cannot work, and the device reported no error", throws(ind({ pairBoxes: true }), /pairBoxes needs devicePairs/) && throws(ind({ encodeAhead: true }), /encodeAhead needs the direct/) && throws(ind({ hostClock: true }), /hostClock needs the direct/) && errors === 0);
}
console.log(fails ? `FAILED: ${fails}` : "all checks pass"); exitCleanly(fails ? 1 : 0);
