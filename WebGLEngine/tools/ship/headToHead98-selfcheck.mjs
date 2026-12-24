// WebGLEngine/tools/ship/headToHead98-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/headToHead98-selfcheck.mjs      (seconds: the kernel on node-webgpu, H97's fixtures, hand-built results)
//
// THE GATE OF tools/ship/headToHead98.mjs, physics/learned/nedoWgsl.mjs AND physics/learned/nedoLabScene.mjs (Round H98 of
// brain/HEAD_TO_HEAD.md: NeDO's network in WGSL, the solver driven by it, and a cloth scene with an XPBD/NeDO switch on
// physics-lab.html).
//   1 CONSTANTS   2 THE KERNEL'S TEXT AND PACKING   3 THE KERNEL ON A DEVICE (and a broken one)   4 THE SOLVER STEP'S TWO DRIVERS
//   5 THE LAB SCENE   6 THE PAGE   7 THE BROWSER RESULT   8 VERDICT AND CHECKS (each row broken)   9 REPORT AND GOLDEN LINES
// SABOTAGE LOG (2026-12-09, serial mutation passes in isolated copies of the tree, one mutant per code line and operator, each file
//   restored and compared byte for byte):
//   headToHead98.mjs: 64 mutants, 48 red first. The pass showed this gate never ran timing() and never checked forwardCompare's
//     scaling; rows now do both (a fake ticking clock; a network 1.001 times the port's), plus the 1e-5 and 1e-6 edges of checks 1
//     and 2 and a NaN timing. Re-mutated: 4 alive, all equivalent (the timing input's wave values, a port loop's extra untimed call,
//     the server-only filter's some/every over one pattern).
//   nedoLabScene.mjs: 70 mutants, 40 red first. Rows added for the drawing edges, the pin and finite flags (and that a good step does
//     not set them back), and the iteration switch. Re-mutated: 14 alive -- error-message text (2) and the page entry's 30 ms CPU
//     throttle, busy flag, status text and loaded() (12): the page's frame loop is NOT CHECKED here beyond what check 5's browser run
//     shows.
//   nedoSolver.mjs (the step/stepAsync generator, lines 60-120, with H97's gate): 26 mutants, 24 red; the 2 alive write one past the end
//     of a Float64Array, which JavaScript ignores.
//   nedoWgsl.mjs: 204 mutants, 168 red. The 36 alive are NOT each classified: 25 move a WGSL loop or reduction bound by one (an extra
//     write into scratch that a later phase overwrites, or one WebGPU's bounds rule discards), 4 a sign select at exactly 0, 4 the
//     scratch layout offsets, 3 the JavaScript packing (buffer rounding, the cached size, the raw gradient's loop). The three
//     sabotaged kernels below stay the gate's direct test of the kernel.
// NOT CHECKED, said plainly: the 300-step lab runs and the browser load (headToHead98Cmd.mjs run does both; smoke-run here at 3
//   steps, every check green); a hardware GPU (this box's adapter is SwiftShader; the rig's is the reading that times C); the
//   kernel on a mesh large enough to need more than one workgroup's worth of patience.
"use strict";
import fs from "node:fs";
let fails = 0, finished = false;
const died = (e) => { console.log("  FAIL  !! THE GATE THREW before it finished: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); process.exitCode = 1; };
process.on("uncaughtException", died); process.on("unhandledRejection", died);
process.on("exit", () => { if (!finished) { console.log("  FAIL  !! THE GATE ENDED BEFORE IT FINISHED"); process.exitCode = 1; } });
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const sec = (t) => console.log("\n" + t);
const J = JSON.stringify;
import * as H from "./headToHead98.mjs";
import * as X96 from "./headToHead96.mjs";
import * as NN from "../../physics/learned/nedoNet.mjs";
import * as NS from "../../physics/learned/nedoSolver.mjs";
import * as NW from "../../physics/learned/nedoWgsl.mjs";
import * as LS from "../../physics/learned/nedoLabScene.mjs";
import { buildClothModel } from "../../physics/xpbd/incrementalPotential.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
const FX = JSON.parse(fs.readFileSync(new URL("./nedo-fixtures.json", import.meta.url), "utf8"));
const MANIFEST = JSON.parse(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.manifest.json", import.meta.url), "utf8"));
const BYTES = new Uint8Array(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.f32.bin", import.meta.url)));
const HTML = fs.readFileSync(new URL("../../physics-lab.html", import.meta.url), "utf8"), BENCH = fs.readFileSync(new URL("../../physics/labBench.mjs", import.meta.url), "utf8");   // 2026-12-24: the scenes moved to the second
const W = NN.loadWeights(MANIFEST, BYTES);
console.log("headToHead98-selfcheck -- Round H98\n");

sec("1. CONSTANTS");
ok("!! the registered tolerances: an update within 1e-5 of the largest, a log scale within 1e-5, a step within 1e-6 m; 300 lab steps, 60 browser frames; one workgroup of 256, 96 wide",
    J(H.TOL) === J({ update: 1e-5, logScale: 1e-5, step: 1e-6 }) && H.LAB_STEPS === 300 && H.BROWSER_FRAMES === 60 && NW.WG === 256 && NW.WIDTH === 96);
ok("!! the lab scene's three sheets are H96's, at 5, 10 and 20 iterations, XPBD or NeDO", J(LS.LAB_SCENES) === J(X96.SCENES) && J(LS.LAB_ITERS) === "[5,10,20]" && J(LS.SOLVERS) === J(["XPBD", "NEDO"]));

sec("2. THE KERNEL'S TEXT AND PACKING");
{
    const code = NW.nedoKernel(MANIFEST);
    const offs = NW.TENSORS.map((t) => { const m = code.match(new RegExp("const O_" + t.replace(/[^A-Za-z0-9]/g, "_") + ": u32 = (\\d+)u;")); return m ? +m[1] : null; });
    ok("!! every one of the network's 24 tensors is a constant in the kernel at the manifest's offset, and they are all of the manifest's tensors",
        NW.TENSORS.length === 24 && MANIFEST.tensors.length === 24 && offs.every((o, i) => o === MANIFEST.tensors.find((t) => t.name === NW.TENSORS[i]).offset));
    ok("!! five bindings at fixed indices: 0 scr read_write, 1 U uniform, 2 W, 3 inp, 4 topo read; one workgroup of 256",
        /@binding\(0\) var<storage, read_write> scr/.test(code) && /@binding\(1\) var<uniform> U/.test(code) && /@binding\(2\) var<storage, read> W/.test(code) && /@binding\(3\) var<storage, read> inp/.test(code) && /@binding\(4\) var<storage, read> topo/.test(code) && /@workgroup_size\(256\)/.test(code));
    const other = { ...MANIFEST, tensors: MANIFEST.tensors.map((t) => ({ ...t, offset: t.offset + 7 })) };
    ok("!! a different checkpoint of the same architecture is a different kernel (the offsets move with the manifest)", NW.nedoKernel(other) !== code && NW.nedoKernel(other).includes(`const O_input_encoder_0_weight: u32 = 7u;`));
    let missing = "", wide = "";
    try { NW.nedoKernel({ ...MANIFEST, tensors: MANIFEST.tensors.slice(1) }); } catch (e) { missing = e.message; }
    try { NW.nedoKernel({ ...MANIFEST, config: { width: 64 } }); } catch (e) { wide = e.message; }
    ok("!! a manifest without a tensor is refused by name, and a width that is not 96 is refused", missing === "nedoWgsl: the manifest has no tensor input_encoder.0.weight" && wide === "nedoWgsl: width 64, the kernel is built for 96");
    const L = NW.layout(5);
    ok("!! the scratch layout for 5 vertices: update 15, log scale 4, features 45, h and a 480 each, b 1920, pooled 96, s1 96, rms 4 -- 3140 floats",
        J(L) === J({ update: 0, logScale: 15, feat: 19, h: 64, a: 544, b: 1024, pooled: 2944, s1: 3040, rms: 3136, total: 3140 }));
    const t = NW.packTopology(Uint8Array.from([1, 0, 0]), [[1, 0], [0, 2, 1], [1, 2]]);
    ok("!! the topology for three vertices (vertex 0 pinned): pinned 1 0 0 | row starts 0 2 5 7 | neighbours in the graph's own order", J(Array.from(t)) === J([1, 0, 0, 0, 2, 5, 7, 1, 0, 0, 2, 1, 1, 2]));
    const p = NW.packInput({ gradient: [1, 2, 3, 4, 5, 6], lastGradient: [7, 8, 9, 10, 11, 12], lastUpdate: [13, 14, 15, 16, 17, 18], logScale: [-1, -2, -3] }, 2);
    ok("!! the input for two vertices: gradient, last gradient, last update, then the log scale (22 floats)", p.length === 22 && J(Array.from(p)) === J([...Array.from({ length: 18 }, (_, i) => i + 1), -1, -2, -3, 0]));
    const u = NW.unpack(Float32Array.from([1, 2, 3, 4, 5, 6, -7, -8, -9, 99]), 2);
    ok("!! the read-back: the first 3n floats are the update and the next three the log scale", J(Array.from(u.update)) === "[1,2,3,4,5,6]" && J(u.logScale) === "[-7,-8,-9]");
}

sec("3. THE KERNEL ON A DEVICE (node-webgpu), AND A BROKEN ONE");
const skip = headlessGpuSkipReason();
let network = null, dev = null, G = globalThis;
if (skip) { ok("*** node-webgpu reached a GPU *** -- NOT A PASS", false, skip); }
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(); const inst = mod.create([]); globalThis.__h98Instance = inst; G = mod.globals || globalThis;
    const adapter = await inst.requestAdapter(); dev = await adapter.requestDevice();
    const net = NW.makeNedoGpu(dev, { manifest: MANIFEST, bytes: BYTES, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
    network = (i, p, g) => net.forward(i, p, g);
    const fw = await H.forwardCompare(FX, W, network);
    ok("!! check 1 on this box's adapter: every network fixture's update within 1e-5 of the largest, its log scale within 1e-5", fw.length === 3 && fw.every((c) => c.update <= 1e-5 && c.logScale <= 1e-5), fw.map((c) => `${c.case} ${c.update.toExponential(2)}/${c.logScale.toExponential(2)}`).join(", "));
    ok("!! and not by accident: every update differs from the port's by more than zero (float32 against float64)", fw.every((c) => c.update > 0));
    const off = await H.forwardCompare(FX, W, (i, p, g) => { const o = NN.forward(W, i, p, g); return { update: o.update.map((v) => v * 1.001), logScale: o.logScale.map((v) => v + 1e-4) }; });
    ok("!! the comparison's arithmetic: a network whose update is the port's times 1.001 and whose log scale is 1e-4 off reads 1e-3 of the largest and 1e-4 on each fixture",
        off.length === 3 && off.every((c) => Math.abs(c.update - 1e-3) < 1e-12 && Math.abs(c.logScale - 1e-4) < 1e-12), J(off.map((c) => [c.update, c.logScale])));
    { let clock = 0, calls = 0; const tm = await H.timing(W, async () => { calls++; clock += 10; return null; }, 4, () => clock++);
      ok("!! the timing's arithmetic on a fake clock that ticks 1 a reading and 10 a network call: one warm-up then 4 calls each; the port (4 + 1 - 1) / 4 = 0.25 ms, the network (40 + 1) / 4 = 10.25 ms, on HANG's 441 vertices",
          calls === 5 && tm.gpuMs === 10.25 && tm.jsMs === 0.25 && tm.reps === 4 && tm.n === 441, J({ calls, ...tm })); }
    // v4943 (definitionGates named these three exports as unnamed): the timing's input and repetitions, and what the browser check forgives.
    { const ti = H.timingInput(), ti2 = H.timingInput();
      ok("!! timingInput is H96's HANG sheet, 441 vertices, its log scale -9, and the same every call (a fixed input, not a random one)",
          ti.n === 441 && J(ti.input.logScale) === J([-9, -9, -9]) && ti.input.gradient.length === 3 * 441 && J(Array.from(ti.input.gradient)) === J(Array.from(ti2.input.gradient)) && ti.pinned.length === 441);
      ok("!! TIMING_REPS is the 5 the round registered, and SERVER_ONLY forgives the lab's own endpoint and nothing else",
          H.TIMING_REPS === 5 && H.SERVER_ONLY.length === 1 && H.SERVER_ONLY[0].test("http://x/roundhouse/lab-scenes") && !H.SERVER_ONLY[0].test("http://x/physics/learned/nedo/nedo-2026-12-08.f32.bin")); }
    const c0 = FX.network[1], g0 = NN.meshGraph(c0.n, c0.edges), inp = { gradient: c0.gradient, lastGradient: c0.lastGradient, lastUpdate: c0.lastUpdate, logScale: c0.logScale };
    const r0 = await network(inp, c0.pinned, g0);
    ok("!! the raw gradient handed back is the gradient with the pinned vertices zeroed, as the port's", J(Array.from(r0.rawGradient)) === J(Array.from(NN.forward(W, inp, c0.pinned, g0).rawGradient)));
    const broken = async (from, to) => {
        const code = NW.nedoKernel(MANIFEST); if (!code.includes(from)) return null;
        const b = NW.makeNedoGpu(dev, { manifest: MANIFEST, bytes: BYTES, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, code: code.replace(from, to) });
        const r = await H.forwardCompare(FX, W, (i, p, g) => b.forward(i, p, g)); b.destroy(); return r;
    };
    const clip = await broken("return 10.0 * tanh_(v / 10.0);", "return 9.0 * tanh_(v / 9.0);");
    const mean = await broken("scr[L_b() + k] = s / f32(r1 - r0); }", "scr[L_b() + k] = s / f32(r1 - r0 + 1u); }");
    const pool = await broken("scr[L_pooled() + c] = s / f32(n); }", "scr[L_pooled() + c] = s / f32(n + 1u); }");
    ok("!! a kernel with the soft clip at 9, a neighbour mean over one too many, or the pooled mean over n + 1 is out of tolerance on at least one fixture",
        [clip, mean, pool].every((r) => r && r.some((c) => !(c.update <= 1e-5 && c.logScale <= 1e-5))), [clip, mean, pool].map((r) => r ? Math.max(...r.map((c) => c.update)).toExponential(1) : "no edit").join(", "));
}

sec("4. THE SOLVER STEP'S TWO DRIVERS");
{
    const c = FX.solver[0], m = buildClothModel(c.rest, c.faces, c.pinned), graph = NN.meshGraph(m.n, m.edges);
    const a = NS.createState(c.rest, c.velocity), b = NS.createState(c.rest, c.velocity), calls = [];
    const ctx = { dt: X96.DT, gravity: c.gravity, planes: null, pinTargets: c.steps[0].targets };
    NS.step(a, m, ctx, { iterations: 5, weights: W, graph });
    await NS.stepAsync(b, m, ctx, { iterations: 5, graph, network: async (i, p, g) => { calls.push(g === graph); return NN.forward(W, i, p, g); } });
    ok("!! stepAsync handed the port's own network is step to the bit: five network calls, on the solver's graph, positions and history the same",
        calls.length === 5 && calls.every(Boolean) && J(Array.from(a.positions)) === J(Array.from(b.positions)) && J(a.history.logScale) === J(b.history.logScale) && J(Array.from(a.velocity)) === J(Array.from(b.velocity)));
    const d = NS.createState(c.rest, c.velocity);
    await NS.stepAsync(d, m, ctx, { iterations: 5, graph, network: async (i, p, g) => { const o = NN.forward(W, i, p, g); return { ...o, update: o.update.map((v) => 2 * v) }; } });
    ok("!! and a network that doubles its update gives a different step (the driver uses what the network returns)", Math.max(...d.positions.map((v, i) => Math.abs(v - a.positions[i]))) > 1e-9);
    if (network) {
        const sv = await H.solverCompare(FX, W, network);
        ok("!! check 2 on this box's adapter: hang and fast within 1e-6 m for three steps, twist's first step within 1e-6 m", ["hang", "fast"].every((k) => sv[k].every((x) => x <= 1e-6)) && sv.twist[0] <= 1e-6,
            Object.entries(sv).map(([k, v]) => `${k} ${Math.max(...v).toExponential(2)}`).join(", "));
    }
}

sec("5. THE LAB SCENE");
{
    const lab = H.labRuns(W, 2);
    ok("!! the lab scene runs two steps of every scene with each solver: finite, pins at their targets, XPBD on the xpbd path and NeDO on the CPU path",
        LS.LAB_SCENES.every((s) => LS.SOLVERS.every((v) => { const x = lab[`${s}/${v}`]; return x.frames === 2 && x.finite && x.pinsOk && x.path === (v === "XPBD" ? "xpbd" : "cpu"); })));
    const c = LS.makeCloth({ scene: "HANG", solver: "XPBD", iterations: 5, weights: W });
    for (let k = 0; k < 3; k++) c.step();
    const x3 = Float64Array.from(c.x);
    c.setSolver("NEDO"); c.step();
    const ref = LS.makeCloth({ scene: "HANG", solver: "XPBD", iterations: 5, weights: W }); for (let k = 0; k < 3; k++) ref.step();
    const nst = NS.createState(x3, ref.v), sc = X96.sceneOf("HANG"), m = X96.modelOf(sc);
    NS.step(nst, m, { dt: X96.DT, gravity: sc.gravity, planes: null, pinTargets: sc.pinTargets(4 * X96.DT) }, { iterations: 5, weights: W, graph: NN.meshGraph(m.n, m.edges) });
    ok("!! switching XPBD to NeDO after three steps carries the sheet over: the fourth step is NeDO's from XPBD's third state, frame 4", c.frame === 4 && c.path === "cpu" && J(Array.from(c.x)) === J(Array.from(nst.positions)));
    let e1 = "", e2 = "", e3 = "";
    try { c.setIterations(7); } catch (e) { e1 = e.message; }
    try { LS.makeCloth({ scene: "FLAG" }); } catch (e) { e2 = e.message; }
    try { LS.makeCloth({ scene: "HANG", solver: "NEDO" }).step(); } catch (e) { e3 = e.message; }
    ok("!! 7 iterations, a scene that is not H96's, and NeDO with neither weights nor a network are refused by name",
        e1 === "nedoLabScene: iterations are 5, 10 or 20" && e2 === "nedoLabScene: no scene FLAG" && e3 === "nedoLabScene: NeDO needs the weights or a network");
    { const m = X96.modelOf(X96.sceneOf("DRAPE")), d = LS.makeCloth({ scene: "DRAPE", solver: "XPBD" }), E = d.edges;
      ok("!! the sheet's edges for drawing are the model's edge list in pairs, every one of them and no more", E.length === m.edges.length / 2 && J(E[0]) === J([m.edges[0], m.edges[1]]) && J(E[E.length - 1]) === J([m.edges[m.edges.length - 2], m.edges[m.edges.length - 1]]) && E.every((p) => Number.isInteger(p[0]) && Number.isInteger(p[1]))); }
    { const mk = () => { const d = LS.makeCloth({ scene: "HANG", solver: "XPBD" }); d.step(); return d; }, sc = X96.sceneOf("HANG"), pin = sc.pins[0];
      const feed = (d, edit, then) => { const real = d.xpbd; d.xpbd = (x, v, n) => { const r = real(x, v, n), y = Float64Array.from(r.x); edit(y); return { x: y, v: r.v }; }; d.step(); d.xpbd = real; if (then) d.step(); return d; };
      const yOff = feed(mk(), (y) => { y[3 * pin + 1] += 1e-9; }, true), oneNaN = feed(mk(), (y) => { y[3 * 200 + 2] = NaN; }, false), fine = feed(mk(), () => {}, true);
      ok("!! the scene's flags: a pin 1e-9 m off in y alone clears pinsOk and a good step after it does not set it back; one coordinate NaN (on the last step: NaN spreads to the pins on the next) clears finite alone; an untouched run keeps both",
          !yOff.pinsOk && yOff.finite && yOff.frame === 3 && !oneNaN.finite && oneNaN.pinsOk && fine.pinsOk && fine.finite && fine.frame === 3); }
    { const d = LS.makeCloth({ scene: "HANG", solver: "XPBD", iterations: 5 }); d.step(); const arm = d.xpbd; d.setIterations(5); const same = d.xpbd === arm; d.setIterations(10);
      ok("!! the same iteration count keeps the XPBD arm; a new one rebuilds it", same && d.xpbd === null && d.iterations === 10); }
    // the page's entry
    let release; const gate = new Promise((r) => { release = r; });
    const def = LS.labSceneDef(() => gate.then(() => ({ weights: W, network: null })));
    const s = def.build(), p = { scene: 0, solver: 1, iters: 1 };
    def.step(s, p);
    ok("!! before the weights arrive the scene runs XPBD and says it is loading NeDO", s.cloth.solver === "XPBD" && s.cloth.frame === 1 && /XPBD matched, 5 it.*\(loading NeDO\.\.\.\)/.test(def.status(s)));
    release(); await gate; await new Promise((r) => setTimeout(r, 0));
    def.step(s, p);
    // 2026-12-10: the status names the self-contact switch (on by default; physics/learned/nedoLabFold-selfcheck.mjs holds it).
    ok("!! once they arrive it runs NeDO on the CPU and says so", s.cloth.solver === "NEDO" && s.cloth.frame === 2 && /^HANG  NeDO on the CPU \(JavaScript port\), 5 it  self-contact on \(\d+ pairs\)  t 0\.007 s/.test(def.status(s)));
    s.lastCpu = 0; p.scene = 2; def.step(s, p);
    ok("!! a new scene starts again from rest (frame 1 of TWIST), positions drawn at four times the sheet's size", s.cloth.scene === "TWIST" && s.cloth.frame === 1 && Math.abs(s.state.pos[3 * 220] - 4 * s.cloth.x[3 * 220]) < 1e-15 && s.state.invMass[0] === 0 && s.state.invMass[1] === 1);
    const fdef = LS.labSceneDef(async () => ({ weights: W, network: async () => { throw new Error("device lost"); } }));
    const fs2 = fdef.build(); await new Promise((r) => setTimeout(r, 0));
    fdef.step(fs2, { scene: 0, solver: 1, iters: 1 }); await new Promise((r) => setTimeout(r, 5));
    fs2.lastCpu = 0; fdef.step(fs2, { scene: 0, solver: 1, iters: 1 });
    ok("!! a network that fails mid-step drops the page to the CPU port and says why", fs2.cloth.path === "cpu" && fs2.cloth.frame === 1 && /WebGPU failed, on the CPU now: device lost/.test(fdef.status(fs2)));
    const edef = LS.labSceneDef(async () => { throw new Error("404"); }); const es = edef.build(); await new Promise((r) => setTimeout(r, 0)); edef.step(es, { scene: 0, solver: 1, iters: 1 });
    ok("!! weights that fail to load leave XPBD running, with the reason on the status line", es.cloth.solver === "XPBD" && /NeDO unavailable: 404/.test(edef.status(es)));
    // 2026-12-16: the slider's 0 is AUTO (each sheet at the cloth proposer's count); 1, 2, 3 are 5, 10, 20 by hand
    // Sabotages (2026-12-16, scratch tree): A1 auto always 5, A2 TWIST's auto 10, A3 the status line silent about auto -> this row; A4 the
    // slider's 0 read as by hand -> the gate threw (no count 0) and says so by name.
    { const adef = LS.labSceneDef(() => new Promise(() => {})), at = adef.build(), seen = [];
      for (const [scene, iters] of [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [0, 2], [2, 3]]) { const q = { scene, solver: 0, iters, contact: 1 }; adef.step(at, q); seen.push(`${at.cloth.scene}:${at.cloth.iterations}${at.want.auto ? "a" : ""}`); if (seen.length === 1) seen.said = / 10 it \(auto\)/.test(adef.status(at)); if (seen.length === 5) seen.hand = / 5 it /.test(adef.status(at)) && !/auto/.test(adef.status(at)); }
      const built = adef.build();
      ok("!! iterations AUTO (the slider's default) opens HANG 10, DRAPE 10, TWIST 20 and FOLD 5, said on the status line; 1, 2, 3 are 5, 10, 20 by hand",
         JSON.stringify(LS.LAB_AUTO_ITERS) === '{"HANG":10,"DRAPE":10,"TWIST":20,"FOLD":5}' && built.cloth.iterations === 10 && seen.join(" ") === "HANG:10a DRAPE:10a TWIST:20a FOLD:5a HANG:5 HANG:10 TWIST:20" && seen.said && seen.hand, `${seen.join(" ")}; status says auto ${seen.said}, by hand ${seen.hand}`); }
}

// SABOTAGE (2026-12-16, scratch worktree): P1 the page put back on makeNedoGpu (import and call) -> the real-page row red.
sec("6. THE PAGE");
{
    const w = H.pageWiring(HTML, BENCH);
    ok("!! check 4 on the real page: imported, in SCENES, loading the weights and asking for WebGPU", w.imported && w.inScenes && w.loader);
    const cut = (from, to = "") => H.pageWiring(HTML, BENCH.replace(from, to));
    ok("!! and each half removed is seen: the import, the SCENES entry, the WebGPU request",
        !cut('import { labSceneDef } from "./learned/nedoLabScene.mjs";').imported && !H.pageWiring(HTML.replace("./physics/labBench.mjs", "./physics/other.mjs"), BENCH).imported && !cut("  cloth: labSceneDef(loadNedo),\n").inScenes && !cut("makeNedoGpuTiled(dev, { manifest, bytes })", "null").loader && !cut("makeNedoGpuTiled } from \"./learned/nedoWgslTiled.mjs\"", "makeNedoGpuFused } from \"./learned/nedoWgslFused.mjs\"").imported);
}

sec("7. THE BROWSER RESULT");
{
    const good = { errors: [{ kind: "http", url: "http://127.0.0.1:9/roundhouse/lab-scenes", status: 404 }], status: "cloth  |  frame 60  |  HANG  NeDO on WebGPU, 5 it  t 0.003 s  1500 ms/step" };
    ok("!! 60 frames of NeDO with its clock past 0 and only the lab's own server endpoint missing is a pass", H.browserOk(good));
    const bad = [
        { ...good, errors: [{ kind: "pageerror", message: "ReferenceError: x" }] },
        { ...good, errors: [{ kind: "http", url: "http://127.0.0.1:9/physics/learned/nedo/nedo-2026-12-08.f32.bin", status: 404 }] },
        { ...good, status: good.status.replace("frame 60", "frame 59") },
        { ...good, status: good.status.replace("t 0.003 s", "t 0.000 s") },
        { ...good, status: good.status.replace("NeDO on WebGPU", "XPBD matched") },
        { ...good, status: good.status + "  NOT FINITE" },
        null, { errors: [], status: 5 },
    ];
    ok("!! and each failure is seen: a page error, the weights missing, 59 frames, no NeDO step, XPBD only, not finite, no result", bad.every((b) => !H.browserOk(b)));
}

sec("8. VERDICT AND CHECKS");
const R = {
    steps: 3, adapter: "test / gate / hand-built",
    forward: [{ case: "a", n: 16, update: 4e-6, logScale: 2e-6 }, { case: "b", n: 30, update: 9e-6, logScale: 1e-6 }, { case: "c", n: 9, update: 5e-6, logScale: 9e-7 }],
    solver: { hang: [4e-9, 2e-8, 4e-8], twist: [1e-9, 4e-9, 2e-6], fast: [8e-9, 2e-8, 1e-7] },
    timing: { n: 441, reps: 5, gpuMs: 300, jsMs: 80 },
    lab: Object.fromEntries(LS.LAB_SCENES.flatMap((s) => LS.SOLVERS.map((v) => [`${s}/${v}`, { frames: 3, finite: true, pinsOk: true, path: v === "XPBD" ? "xpbd" : "cpu" }]))),
    page: { imported: true, inScenes: true, loader: true },
    browser: { errors: [], status: "cloth  |  frame 61  |  HANG  NeDO on the CPU (JavaScript port), 5 it  t 0.020 s  300 ms/step", path: "cpu" },
};
{
    ok("!! the hand-built run: every check passes at 3 steps (twist's third step is 2e-6 m, reported and not weighed)", H.checksOf(R, { steps: 3 }).every((c) => c.ok));
    const brk = (f) => { const r = JSON.parse(J(R)); f(r); return H.checksOf(r, { steps: 3 }).filter((c) => !c.ok).map((c) => c.name[0]); };
    const rows = [
        [(r) => { r.forward[1].update = 1.1e-5; }, "1"], [(r) => { r.forward[2].logScale = NaN; }, "1"], [(r) => { r.forward.pop(); }, "1"],
        [(r) => { r.solver.hang[2] = 1.1e-6; }, "2"], [(r) => { r.solver.twist[0] = 2e-6; }, "2"], [(r) => { r.solver.hang.pop(); }, "2"],
        [(r) => { r.lab["DRAPE/NEDO"].finite = false; }, "3"], [(r) => { r.lab["TWIST/XPBD"].pinsOk = false; }, "3"], [(r) => { r.lab["HANG/NEDO"].frames = 2; }, "3"], [(r) => { delete r.lab["HANG/XPBD"]; }, "3"],
        [(r) => { r.page.loader = false; }, "4"], [(r) => { r.browser.errors.push({ kind: "pageerror", message: "x" }); }, "5"],
    ];
    ok("!! each check broken goes red alone: 3 ways for 1, 3 for 2, 4 for 3, 1 each for 4 and 5", rows.every(([f, want]) => J(brk(f)) === J([want])));
    ok("!! the edges are within: a fixture at exactly 1e-5 passes check 1, a HANG step at exactly 1e-6 m passes check 2", J(brk((r) => { r.forward[2].update = 1e-5; r.forward[0].logScale = 1e-5; r.solver.hang[2] = 1e-6; })) === "[]");
    ok("!! and check 3 counts the steps it was told: the same run read at 300 steps fails 3 alone", J(H.checksOf(R).filter((c) => !c.ok).map((c) => c.name[0])) === '["3"]');
    ok("!! the verdict, all three parts", H.verdictOf(R) === "WGSL FORWARD WITHIN FLOAT32 TOLERANCE OF THE PORT ON 3 OF 3 FIXTURES; GPU-DRIVEN SOLVER ON HANG WITHIN 1E-6 M OF THE PORT: YES; GPU NETWORK PER ITERATION ON A 21X21 SHEET: 300.0 MS AGAINST JAVASCRIPT 80.0 MS -- SLOWER");
    const v = (f) => { const r = JSON.parse(J(R)); f(r); return H.verdictOf(r).split("; "); };
    ok("!! A counts the fixtures within both tolerances (1e-5 exactly is within; one NaN is not)", v((r) => { r.forward[0].update = 1e-5; r.forward[1].logScale = NaN; })[0] === "WGSL FORWARD WITHIN FLOAT32 TOLERANCE OF THE PORT ON 2 OF 3 FIXTURES");
    ok("!! B is NO when any of hang's three steps is past 1e-6 m or one is missing, YES at exactly 1e-6",
        v((r) => { r.solver.hang[1] = 1.01e-6; })[1].endsWith("NO") && v((r) => { r.solver.hang = [1e-6, 1e-6]; })[1].endsWith("NO") && v((r) => { r.solver.hang = [1e-6, 1e-6, 1e-6]; })[1].endsWith("YES") && v((r) => { delete r.solver; })[1].endsWith("NO"));
    ok("!! C is FASTER only when the GPU's milliseconds are below JavaScript's; a tie or no timing reads SLOWER with ? for what is missing",
        v((r) => { r.timing.gpuMs = 79.9; })[2].endsWith("79.9 MS AGAINST JAVASCRIPT 80.0 MS -- FASTER") && v((r) => { r.timing.gpuMs = 80; })[2].endsWith("-- SLOWER") && v((r) => { delete r.timing; })[2] === "GPU NETWORK PER ITERATION ON A 21X21 SHEET: ? MS AGAINST JAVASCRIPT ? MS -- SLOWER");
    ok("!! a NaN millisecond count is no timing (?), and with no forward results A reads 0 OF 3",
        v((r) => { r.timing.gpuMs = NaN; })[2] === "GPU NETWORK PER ITERATION ON A 21X21 SHEET: ? MS AGAINST JAVASCRIPT ? MS -- SLOWER" && v((r) => { r.forward = []; })[0].endsWith("ON 0 OF 3 FIXTURES") && v((r) => { delete r.forward; })[0].endsWith("ON 0 OF 3 FIXTURES"));
}

sec("9. REPORT AND GOLDEN LINES");
{
    const L = H.report(R, { steps: 3 });
    const GOLD = [
        "FORWARD a (16 vertices): update 4.00e-6 of the largest, log scale 2.00e-6",
        "FORWARD b (30 vertices): update 9.00e-6 of the largest, log scale 1.00e-6",
        "FORWARD c (9 vertices): update 5.00e-6 of the largest, log scale 9.00e-7",
        "SOLVER hang: 4.00e-9 / 2.00e-8 / 4.00e-8 m after steps 1-3",
        "SOLVER twist: 1.00e-9 / 4.00e-9 / 2.00e-6 m after steps 1-3 (three-step distance REPORTED)",
        "SOLVER fast: 8.00e-9 / 2.00e-8 / 1.00e-7 m after steps 1-3",
        "TIMING 441 vertices, 5 calls: GPU 300.0 ms, JavaScript 80.0 ms",
        "ADAPTER test / gate / hand-built",
        "BROWSER cpu: cloth  |  frame 61  |  HANG  NeDO on the CPU (JavaScript port), 5 it  t 0.020 s  300 ms/step",
        "PASS  CHECK 1 THE WGSL FORWARD PASS ON EVERY NETWORK FIXTURE: UPDATE WITHIN 1E-5 OF THE LARGEST, LOG SCALE WITHIN 1E-5",
        "PASS  CHECK 2 THE GPU-DRIVEN SOLVER: HANG THREE STEPS AND TWIST'S FIRST WITHIN 1E-6 M OF THE PORT",
        "PASS  CHECK 3 THE LAB SCENE: EVERY SCENE WITH EACH SOLVER RAN EVERY STEP, FINITE, EVERY PIN AT ITS TARGET",
        "PASS  CHECK 4 THE PRESET IS IN physics-lab.html AND WIRED (IMPORTED, IN SCENES, LOADING THE WEIGHTS AND ASKING FOR WEBGPU)",
        "PASS  CHECK 5 A BROWSER LOADS THE PAGE, SELECTS THE SCENE AND RUNS 60 FRAMES OF NEDO WITH NO ERROR",
        "VERDICT WGSL FORWARD WITHIN FLOAT32 TOLERANCE OF THE PORT ON 3 OF 3 FIXTURES; GPU-DRIVEN SOLVER ON HANG WITHIN 1E-6 M OF THE PORT: YES; GPU NETWORK PER ITERATION ON A 21X21 SHEET: 300.0 MS AGAINST JAVASCRIPT 80.0 MS -- SLOWER",
    ];
    ok("!! golden lines, frozen (15, checked by hand against the hand-built run)", L.length === 15 && J(L) === J(GOLD), L.find((l, i) => l !== GOLD[i]) || "");
    const r2 = JSON.parse(J(R)); r2.lab["HANG/XPBD"].finite = false; delete r2.browser; delete r2.adapter;
    const L2 = H.report(r2, { steps: 3 });
    ok("!! a failed check prints FAIL on its own line and NOT WEIGHED in place of the verdict (no browser result is check 5 failing too), and a run without an adapter or browser prints neither line",
        L2.includes("FAIL  CHECK 3 THE LAB SCENE: EVERY SCENE WITH EACH SOLVER RAN EVERY STEP, FINITE, EVERY PIN AT ITS TARGET") && L2[L2.length - 1] === "NOT WEIGHED: 2 check(s) failed -- 3, 5" && !L2.some((l) => /^VERDICT/.test(l)) && !L2.some((l) => /^(ADAPTER|BROWSER)/.test(l)));
}

finished = true;
console.log(`\n${fails ? "SOME CHECKS FAILED: " + fails : "all checks pass"}`);
exitCleanly(fails ? 1 : 0);
