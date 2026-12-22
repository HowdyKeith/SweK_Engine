// WebGLEngine/tools/ship/headToHead177-selfcheck.mjs -- gate for Round H177 (brain/HEAD_TO_HEAD.md) and for the resident step's
// pair search on the device: physics/learned/nedoResidentPairs.mjs and nedoResident.mjs's devicePairs, dispatch and network options.
// Rows 1-6 touch no GPU; rows 7-10 run the step headless, with the tiled network because it is the quickest here.
// SABOTAGED 2026-12-22 in a scratch worktree, 18 ways, each red by name. nedoResidentPairs.mjs: face box at half the query radius (7, 8); the
// 2-ring filter without an edge's far end (7, 8); rows left unsorted (7, 8); no search after an iteration's refresh (8); none after a prepare
// refresh (7, 8); the edge test without its clamp (7, 8); the contact count read as the capacity (4); a 1-ring filter (3, 7, 8).
// nedoResident.mjs: overflow ignored (7, 7b, 8); the retake from the moved state (7b); a loaded state not searched (7c, NOT CAUGHT AT FIRST: every
// sheet then moved enough to refresh, so row 7c, a sheet at rest, was added); DAT fractions not reset (8); pair gradient dropped (8); the
// fused network's scratch too small (9). headToHead177.mjs: G and L swapped (2); the odd pairs' distance unchecked (2b); pins unchecked (2b);
// one scene enough for WORTH IT (2).
// 2026-12-22, rows 2c, 6b, 9b added; clock not differenced [6b], arm D on the other network [1, 6b], simulators never freed [6b], the paired difference taken from the lab path [9b]: red by name.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead177.mjs";
import * as H35 from "./headToHead135.mjs";
import * as RP from "../../physics/learned/nedoResidentPairs.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { packContact } from "../../physics/learned/nedoResidentContact.mjs";
import { makeNedoGpuFused } from "../../physics/learned/nedoWgslFused.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { SELF_CONTACT } from "../../physics/xpbd/clothSelfContact.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "  -- " + d : ""}`); if (!c) fails++; };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i0 = reg.indexOf("## Round H177, REGISTERED"), j0 = reg.indexOf("\n## ", i0 + 5), sec = i0 < 0 ? "" : reg.slice(i0, j0 > 0 ? j0 : undefined);
ok("1 the registration's numbers and arms are the library's", ["150 steps", "**5e-6 m**", "**1e-6 m**", "0.02 m query radius", "0.8 x L", "0.8 x LT", "0.8 x I", "at least 10 DRAPE steps", "DRAPE (10 iterations) and FOLD (5)", "TWIST (20 iterations)"].every((x) => sec.includes(x))
   && JSON.stringify([H.STEPS, H.PAIRED_TOL, H.EDGE_TOL, H.WORTH, H.MIN_CONTACT_STEPS, SELF_CONTACT.queryRadius]) === "[150,0.000005,0.000001,0.8,10,0.02]" && ["DRAPE", "FOLD", "TWIST"].map((s) => H35.sceneFor(s).iterations).join() === "10,5,20"
   && JSON.stringify(H.ARMS) === '{"L":["host","fused"],"R":["resident","fused",{}],"G":["resident","fused",{"devicePairs":true}],"LT":["host","tiled"],"GT":["resident","tiled",{"devicePairs":true}],"I":["resident","fused",{"dispatch":"indirect"}],"D":["resident","fused",{"dispatch":"direct"}],"L0":["host","fused"],"DT":["resident","tiled",{"dispatch":"direct"}]}'
   && JSON.stringify(H.SCENE_ARMS) === '{"DRAPE":["L","R","G","LT","GT"],"FOLD":["L","R","G","LT","GT"],"TWIST":["I","D","L0","DT"]}');

// 2: checks and verdict on a hand reading
const arm = (median) => ({ steps: 150, median, contactSteps: 10, finite: true, pins: true }), good = () => ({ adapter: "nvidia / pascal", paired: Object.fromEntries(["DRAPE", "FOLD"].map((s) => [s, { steps: 150, worst: 5e-6, same: 0, oddPairs: 1, oddWorst: 1e-6, finite: true }])),
    scenes: { DRAPE: { L: arm(10), R: arm(99), G: arm(8), LT: arm(5), GT: arm(4) }, FOLD: { L: arm(10), R: arm(99), G: arm(8), LT: arm(5), GT: arm(4) }, TWIST: { I: arm(10), D: arm(8), L0: arm(1), DT: arm(1) } } });
const V = (f) => { const r = good(); f(r); return H.verdictOf(r); };
ok("2 the verdict's three parts: each at 0.8 passes; one scene over it fails its own part alone", V(() => {}) === "SELF-CONTACT: WORTH IT; WITH THE TILED NETWORK: WORTH IT; INDIRECT DISPATCH: THE COST"
   && V((r) => { r.scenes.FOLD.G.median = 8.1; }) === "SELF-CONTACT: NOT WORTH IT; WITH THE TILED NETWORK: WORTH IT; INDIRECT DISPATCH: THE COST" && V((r) => { r.scenes.DRAPE.GT.median = 4.1; }) === "SELF-CONTACT: WORTH IT; WITH THE TILED NETWORK: NOT WORTH IT; INDIRECT DISPATCH: THE COST"
   && V((r) => { r.scenes.TWIST.D.median = 8.1; }) === "SELF-CONTACT: WORTH IT; WITH THE TILED NETWORK: WORTH IT; INDIRECT DISPATCH: NOT THE COST");
const bad = [[1, (r) => { r.adapter = "google / swiftshader"; }], [2, (r) => { r.scenes.TWIST.DT.steps = 149; }], [2, (r) => { r.scenes.DRAPE.R.finite = false; }], [2, (r) => { r.scenes.FOLD.GT.pins = false; }], [2, (r) => { delete r.scenes.FOLD.R; }], [3, (r) => { r.scenes.DRAPE.G.contactSteps = 9; }], [3, (r) => { r.scenes.DRAPE.L.contactSteps = 9; }],
    [4, (r) => { r.paired.DRAPE.worst = 5.1e-6; }], [4, (r) => { r.paired.FOLD.worst = NaN; }], [4, (r) => { r.paired.FOLD.oddWorst = 1.1e-6; }], [4, (r) => { r.paired.DRAPE.steps = 149; }], [4, (r) => { delete r.paired.FOLD; }], [4, (r) => { r.paired.DRAPE.finite = false; }]];
ok("2b each check fails alone, by number, and the verdict is then NOT WEIGHED", bad.every(([id, f]) => V(f).startsWith(`NOT WEIGHED (${id};`)), bad.filter(([id, f]) => !V(f).startsWith(`NOT WEIGHED (${id};`)).map(([id]) => id).join());

// 3: the search's neighbour bits against the host detector's filter
const S = H35.sceneFor("DRAPE"), { faces: F, edges: E } = S.model, n = S.model.n, nf = F.length / 3, ne = E.length / 2, near = RP.packSearch(E, n), bit = (v, w) => (near.data[2 * ne + v * near.W + (w >> 5)] >>> (w & 31)) & 1;
let badVt = 0, badEe = 0;
for (let v = 0; v < n; v++) for (let f = 0; f < nf; f++) if (!!(bit(v, F[3 * f]) | bit(v, F[3 * f + 1]) | bit(v, F[3 * f + 2])) !== S.contact.filter.vt.has(v * nf + f)) badVt++;
for (let a = 0; a < ne; a++) for (let b = a + 1; b < ne; b++) if (!!(bit(E[2 * a], E[2 * b]) | bit(E[2 * a], E[2 * b + 1]) | bit(E[2 * a + 1], E[2 * b]) | bit(E[2 * a + 1], E[2 * b + 1])) !== S.contact.filter.ee.has(a * ne + b)) badEe++;
ok("3 the neighbour bits drop exactly the pairs the host's 2-ring filter drops", badVt === 0 && badEe === 0 && same(Array.from(near.data.subarray(0, 2 * ne)), Array.from(E)), `${n * nf} vertex-face and ${ne * (ne - 1) / 2} edge pairs`);
const cw = RP.contactWgslOnDevice();
ok("4 the contact kernels take their count from the device; both shaders bind at most 8 storage buffers; no atomic append", (cw.match(/np\(\)/g) || []).length === 4 && !/>= (12u \* )?PU\.count/.test(cw) && [cw, RP.PAIRS_WGSL].every((t) => (t.match(/var<storage/g) || []).length <= 8) && !/atomicAdd\(&wk\[2\]|atomicAdd\(&wk\[0\]/.test(RP.PAIRS_WGSL));

// A sheet folded into layers with a jitter, so a search has plenty to find.
const folded = (seed, gap, sc = S) => { const x = Float64Array.from(sc.sc.rest), m = sc.model.n, lo = [0, 1, 2].map((q) => Math.min(...Array.from({ length: m }, (_, i) => x[3 * i + q]))), hi = [0, 1, 2].map((q) => Math.max(...Array.from({ length: m }, (_, i) => x[3 * i + q])));
    const ext = hi.map((h, q) => h - lo[q]), u = ext.indexOf(Math.max(...ext)), t = ext.indexOf(Math.min(...ext)), P = ext[u] / 3; let r = seed * 7919 + 1; const rnd = () => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return r / 4294967296 - 0.5; };
    for (let i = 0; i < m; i++) { const a = x[3 * i + u] - lo[u], k = Math.min(2, Math.floor(a / P)), b = a - k * P; x[3 * i + u] = lo[u] + (k % 2 ? P - b : b) + 0.004 * rnd(); x[3 * i + t] += k * gap + 0.004 * rnd(); } return x; };
{ // 5: the distance the paired check uses is the detector's own
    const x = folded(3, 0.0185), p = S.contact.detect(x), list = H.listOf(p, F, E), ds = list.map((q) => H.pairDistance(x, q)), host = new Set(list.map((q) => q.join()));
    let outside = Infinity; for (let v = 0; v < n; v += 7) for (let f = 0; f < nf; f += 3) { const q = [0, v, F[3 * f], F[3 * f + 1], F[3 * f + 2]]; if (!S.contact.filter.vt.has(v * nf + f) && !host.has(q.join())) outside = Math.min(outside, H.pairDistance(x, q)); }
    const g = H.pairGap(list, list.slice(1), x), z = H.pairGap(list, list, x);
    ok("5 pairDistance puts every detected pair inside the query radius and every other outside; pairGap measures a missing pair from it", list.length > 200 && Math.max(...ds) < 0.02 && outside >= 0.02 && g.odd === 1 && Math.abs(g.worst - (0.02 - ds[0])) < 1e-15 && z.odd === 0 && z.worst === 0, `${list.length} pairs, up to ${Math.max(...ds).toFixed(5)} m; nearest other ${outside.toFixed(5)} m`);
}
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead177Cmd.mjs"), "utf8");
ok("6 the command has no exports, refuses a software adapter without --allow-software, and a smoke writes no file", !/^export /m.test(cmd) && /!H\.adapterIsHardware\(name\) && !SMOKE/.test(cmd) && /if \(SMOKE\) return;/.test(cmd) && /i >= 0 && SMOKE \? args\[i \+ 1\] : d/.test(cmd));

{ const said = H.report(good()); ok("2c the report has a line per scene and check and ends on the verdict; without a reading it says NOT RUN", said.length === 1 + 3 + H.checks(good()).length + 1 && said.at(-1) === "VERDICT " + H.verdictOf(good()) && said[1] === "DRAPE: L 10.00, R 99.00, G 8.00, LT 5.00, GT 4.00 ms per step" && /^NOT RUN: x$/.test(H.report({ notRun: "x" })[1])); }
{ // 6b the timing loop, on stand-ins that log what each arm was bound with and cost a known time
    let clock = 0; const log = [], made = (net, ms) => ({ bind: (m, g, o) => { const e = { net, dispatch: o.dispatch, steps: 0, gone: false }; log.push(e); return { stats: { pairs: 0, submissions: 1, halts: 0, retakes: 0 }, step: async () => { e.steps++; clock += o.dispatch === "indirect" ? 7 : ms; }, destroy: () => { e.gone = true; } }; } });
    const still = async (i) => { clock += 0.1; return { update: new Float64Array(i.gradient.length), logScale: [-9, -9, -9] }; }, t = await H.runScene("TWIST", { networks: { fused: still, tiled: null }, residents: { fused: made("fused", 5), tiled: made("tiled", 3) } }, { steps: 3, now: () => clock });
    ok("6b runScene books each arm's time under its own name, with the network and dispatch its name stands for", Object.keys(t).join() === "I,D,L0,DT" && t.I.median === 7 && t.D.median === 5 && t.DT.median === 3 && Math.abs(t.L0.median - 2) < 1e-9 && log.map((e) => `${e.net}/${e.dispatch}/${e.steps}/${e.gone}`).join(" ") === "fused/indirect/3/true fused/direct/3/true tiled/direct/3/true" && H.CONTACT_SCENES.join() === "DRAPE,FOLD", JSON.stringify(Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v.median])))); }
{ // 6c (2026-12-22): H179 runs the same arms through the exported stepper
    const sim = { stats: { pairs: 7 } }, got = [], parts = { networks: { tiled: null }, residents: { tiled: { bind: (m, g, o) => { got.push(o); return sim; } } } }, host = H.stepper(S, "LT", parts, true), dev = H.stepper(S, "GT", parts, true), two = { pairs: { vt: [1], ee: [2, 3] } };
    ok("6c stepper gives the per-iteration path no simulator and counts its pairs on the state; the device path binds once and counts them on the device", host.sim === null && host.pairs(two) === 3 && host.pairs({}) === 0 && dev.sim === sim && dev.pairs(two) === 7 && got.length === 1 && got[0].devicePairs === true && got[0].selfContact === S.contact); }
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  7-10 not run: " + skip);
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h177gate = inst;
    const dev = await (await inst.requestAdapter()).requestDevice(), d = path.join(ENG, "physics/learned/nedo"); let errors = 0; dev.addEventListener("uncapturederror", (e) => { if (!errors++) console.log("  GPU: " + e.error.message.slice(0, 300)); });
    const o = { manifest: JSON.parse(fs.readFileSync(path.join(d, "nedo-2026-12-08.manifest.json"), "utf8")), bytes: new Uint8Array(fs.readFileSync(path.join(d, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const tiled = makeNedoResident(dev, { ...o, network: "tiled" }), opts = { gradient: "exact", selfContact: S.contact }, bind = (extra = {}, sc = S) => tiled.bind(sc.model, sc.graph, { ...opts, ...extra }), st = (x) => createState(x, Float64Array.from(x, (_, i) => 1.5 * Math.sin(0.7 * i) - (i % 3 === 1 ? 1 : 0)));   // moving fast enough to refresh the snapshot
    const packed = (p) => { const { count: c, cap, data } = p; return [c, ...data.subarray(0, 5 * c), ...data.subarray(5 * cap, 5 * cap + n + 1), ...data.subarray(5 * cap + n + 1, 5 * cap + n + 1 + 4 * c)]; };
    const hostPacked = (pairs) => { const h = packContact(pairs, F, E, n); return [h.count, ...h.data]; };
    // 7: a step with no iterations is the prepare rounds alone: the pairs left behind are the snapshot's
    let all = true, note = []; const big = bind({ devicePairs: true, pairCapacity: 8192 }), small = bind({ devicePairs: true, pairCapacity: 60 });
    let first = null;
    for (const [seed, gap] of [[1, 0.0185], [2, 0.012], [3, 0.03]]) {
        const s = st(folded(seed, gap)); big.load(s); await big.step(s, H35.ctxAt(S, s.positions, 0), { iterations: 0 }); const p = await big.readPairs(); await big.sync(s);
        const h = hostPacked(S.contact.detect(s.reference)); all = all && same(packed(p), h) && H35.maxDiff(s.reference, folded(seed, gap)) > 1e-3; note.push(p.count); if (!first) first = { p: packed(p), x: s.positions };
    }
    ok("7 the device's pairs, their order and every vertex's row are the host detector's at the same refreshed snapshot, on three folded sheets", all && Math.max(...note) > 500, `${note.join(", ")} pairs`);
    { const x = folded(1, 0.0185), s = createState(x, new Float64Array(x.length)); big.load(s); await big.step(s, H35.ctxAt(S, s.positions, 0), { iterations: 0 }); const p = await big.readPairs(); await big.sync(s);
      ok("7c a loaded sheet at rest is searched although its snapshot never refreshes", H35.maxDiff(s.reference, x) < 1e-6 && same(packed(p), hostPacked(S.contact.detect(s.reference))) && p.count > 1000, `${p.count} pairs`); }
    { const s = st(folded(1, 0.0185)); small.load(s); await small.step(s, H35.ctxAt(S, s.positions, 0), { iterations: 0 }); const p = await small.readPairs();
      ok("7b a buffer of 60 pairs overflows, the step is taken again with room, and it ends with the same positions and pairs", small.stats.retakes === 1 && p.cap > 60 && same(packed(p), first.p) && same(s.positions, first.x), `${p.count} pairs, capacity ${p.cap}, ${small.stats.retakes} retake`); }
    // 8: whole steps against H135's halting step, from a state in contact, then a second step carried on by each
    { const R = bind(), a = st(folded(1, 0.0185)), b = H35.cloneState(a), c = H35.cloneState(a), pr = []; let eq = true; R.load(a); big.load(b); small.load(c);
      const s0 = big.stats.submissions;
      for (let k = 0; k < 2; k++) {
          await R.step(a, H35.ctxAt(S, a.positions, k), { iterations: 2 }); await big.step(b, H35.ctxAt(S, b.positions, k), { iterations: 2 }); await small.step(c, H35.ctxAt(S, c.positions, k), { iterations: 2 });
          const hp = hostPacked(R.pairs); eq = eq && same(a.positions, b.positions) && same(a.positions, c.positions) && same(packed(await big.readPairs()), hp); pr.push(R.pairs.vt.length + R.pairs.ee.length);
      }
      ok("8 two steps in contact are the halting step's bit for bit, pairs included, with one submission a step and no halt", eq && Math.min(...pr) > 100 && R.stats.halts > 0 && big.stats.halts === 0 && big.stats.submissions - s0 === 2, `${pr.join(", ")} pairs; the old step halted ${R.stats.halts} times; same bits ${eq}`); R.destroy(); }
    // 9: direct against indirect dispatch with no self-contact, and the fused network inside the step
    { const W = H35.sceneFor("TWIST"), I = tiled.bind(W.model, W.graph, { gradient: "exact", dispatch: "indirect" }), D = tiled.bind(W.model, W.graph, { gradient: "exact", dispatch: "direct" }), a = st(Float64Array.from(W.sc.rest)), b = H35.cloneState(a);
      const fused = makeNedoResident(dev, { ...o, network: "fused" }).bind(W.model, W.graph, { gradient: "exact", dispatch: "direct" }), passes = makeNedoResident(dev, o).bind(W.model, W.graph, { gradient: "exact" }), e = H35.cloneState(a), f = H35.cloneState(a);
      for (let k = 0; k < 2; k++) { await I.step(a, H35.ctxAt(W, a.positions, k), { iterations: 2 }); await D.step(b, H35.ctxAt(W, b.positions, k), { iterations: 2 }); }
      await fused.step(e, H35.ctxAt(W, e.positions, 0), { iterations: 1 }); await passes.step(f, H35.ctxAt(W, f.positions, 0), { iterations: 1 });
      ok("9 direct and indirect dispatch give the same bits on TWIST, and so do the fused network and H119's", same(a.positions, b.positions) && same(e.positions, f.positions) && H35.maxDiff(a.positions, W.sc.rest) > 1e-6); }
    { const F = makeNedoGpuFused(dev, o), parts = { networks: { fused: (i, p, g) => F.forward(i, p, g) }, dat: makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }), residents: { fused: makeNedoResident(dev, { ...o, network: "fused" }) } }, p = await H.runPaired("FOLD", parts, { steps: 2 });
      ok("9b runPaired takes both resident steps from the lab path's state and finds them the same on FOLD's first two steps", p.steps === 2 && p.finite && p.worst <= H.PAIRED_TOL && p.oddWorst <= H.EDGE_TOL && p.worstL > 0 && p.worstL < 1e-4, `worst ${p.worst.toExponential(1)} m, against the lab path ${p.worstL.toExponential(1)} m`); }
    const refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
    ok("10 refused: device pairs without self-contact, direct dispatch on a step that can halt, an unknown dispatch or network; and the device reported no error", refuses(() => tiled.bind(S.model, S.graph, { devicePairs: true }), /needs selfContact/) && refuses(() => bind({ dispatch: "direct" }), /can halt/) && refuses(() => bind({ dispatch: "x" }), /no dispatch/) && refuses(() => makeNedoResident(dev, { ...o, network: "x" }), /no network/) && errors === 0);
}
const resF = path.join(ENG, "brain/rig-results/head-to-head177.json");
if (!fs.existsSync(resF)) console.log("  ----  11 not run: no result yet");
else { const r = JSON.parse(fs.readFileSync(resF, "utf8")); ok("11 the recorded result re-grades to its own checks and verdict", !!r.scenes && JSON.stringify(H.checks(r)) === JSON.stringify(r.checks) && H.verdictOf(r) === r.verdict, r.verdict); }
console.log(fails ? `[h177] ${fails} FAILED` : "[h177] all checks pass");
exitCleanly(fails ? 1 : 0);
