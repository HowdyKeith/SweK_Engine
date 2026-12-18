// WebGLEngine/tools/ship/headToHead120-selfcheck.mjs -- H120 and H122: the float32 emulation (physics/learned/nedoF32.mjs)
// and the rounds' library (tools/ship/headToHead120.mjs).
//
// Without a GPU: both modes of the emulation within float32 of the float64 port on H97's fixtures; its helpers against
// float64 ones; SwiftShader's exp on fixed points; an unknown mode refused; a short real run of BASE against H113's first
// CPU rows and an F32SS arm that runs; the bands, leadingEqual, both rounds' checks failing by name, the golden verdicts;
// the command export-free, writing both rounds' files and never a short run over them.
// On this box's GPU (skipped by name without one): SwiftShader's exp and its constant-division rule reproduced on 4,096
// inputs, and the swiftshader mode bit-identical to H98's kernel on the three fixtures.
//
// SABOTAGE LOG (each in an isolated copy of the file, never the live tree):
//   S1 one coefficient of SwiftShader's exp polynomial off by one bit -> rows 10 and 11 red by name.
//   S2 the swiftshader mode dividing by 10 exactly (no reciprocal multiply) -> row 11 red by name.
//   S3 leadingEqual within 1e-12 instead of exact -> NOT CAUGHT at first (the only near miss differed by 1e-10);
//      a case 2^-50 apart added to row 6 -> red by name.
//   S4 the lower band at 0.45 -> row 7 red by name.
//   S5 H120's check 3 strict (< half) -> rows 7 and 8 red by name.
//   S6 the gradient not packed to float32 -> NOT CAUGHT at first (H97's fixtures are already float32 values); row 1b
//      added (inputs moved under half float32's spacing must not move the update) -> red by name.
//   S6b, S6c the history, the last update not packed -> NOT CAUGHT by row 1b at 2^-27 (the divide-by-rms rounding
//      swallowed it); the history and last update moved by 2^-26 instead -> both red by name.
//   S7 runArm never setting the emulated network (F32SS runs the port) -> row 5 red by name.
//   S8 the pooled mean summed over vertices in reverse -> row 11 red by name.
import fs from "node:fs";
import * as H from "./headToHead120.mjs";
import * as E from "../../physics/learned/nedoF32.mjs";
import { loadWeights, forward, meshGraph, erf } from "../../physics/learned/nedoNet.mjs";
import { makeNedoGpu } from "../../physics/learned/nedoWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const J = JSON.stringify, f = Math.fround;
const DIR = new URL("../../physics/learned/nedo/", import.meta.url);
const manifest = JSON.parse(fs.readFileSync(new URL("nedo-2026-12-08.manifest.json", DIR), "utf8"));
const bytes = new Uint8Array(fs.readFileSync(new URL("nedo-2026-12-08.f32.bin", DIR))), W = loadWeights(manifest, bytes);
const fixtures = JSON.parse(fs.readFileSync(new URL("./nedo-fixtures.json", import.meta.url), "utf8"));
const h113 = JSON.parse(fs.readFileSync(new URL("../../brain/rig-results/head-to-head113.json", import.meta.url), "utf8"));
const inputOf = (c) => ({ gradient: c.gradient, lastGradient: c.lastGradient, lastUpdate: c.lastUpdate, logScale: c.logScale });

{ const rows = fixtures.network.map((c) => { const g = meshGraph(c.n, c.edges), p = forward(W, inputOf(c), c.pinned, g), big = Math.max(...Array.from(p.update, Math.abs));
      const d = (m) => { const r = E.forwardF32(W, inputOf(c), c.pinned, g, { mode: m }); return { u: Math.max(...Array.from(r.update, (v, i) => Math.abs(v - p.update[i]))) / big, ls: Math.max(...r.logScale.map((v, q) => Math.abs(v - p.logScale[q]))), f32: Array.from(r.update).every((v) => f(v) === v) }; };
      return { correct: d("correct"), ss: d("swiftshader") }; });
  ok("1 both modes stay within float32 of the float64 port on H97's three fixtures (update under 2e-5 of the largest, log scale under 1e-5), every update value a float32",
     rows.every((r) => [r.correct, r.ss].every((x) => x.u < 2e-5 && x.ls < 1e-5 && x.f32)), rows.map((r) => `${r.correct.u.toExponential(1)}/${r.ss.u.toExponential(1)}`).join(" ")); }

{ const xs = Array.from({ length: 401 }, (_, i) => f(-8 + i * 0.04)); E.forwardF32(W, inputOf(fixtures.network[0]), fixtures.network[0].pinned, meshGraph(fixtures.network[0].n, fixtures.network[0].edges), { mode: "correct" });
  const worst = (a, b) => Math.max(...xs.map((x) => Math.abs(a(x) - b(x)) / Math.max(1e-30, Math.abs(b(x)), 1e-3)));
  const t = worst(E.tanhF, Math.tanh), e = worst(E.erfF, erf), s = worst(E.siluF, (v) => v / (1 + Math.exp(-v)));
  ok("2 the correct mode's helpers (the kernel's tanh, erf series and SiLU) agree with float64 ones to float32 (under 1e-6, relative, on [-8, 8])", t < 1e-6 && e < 1e-6 && s < 1e-6, `tanh ${t.toExponential(1)} erf ${e.toExponential(1)} silu ${s.toExponential(1)}`); }

ok("3 SwiftShader's exp2 on fixed points: exactly 1 at 0, 2 at 1, 0.5 at -1 and 1024 at 10; exp overflows to Infinity at 200 and underflows to 0 at -200, as float32 does; it is not the correctly rounded exp everywhere",
   E.exp2SwiftShader(0) === 1 && E.exp2SwiftShader(1) === 2 && E.exp2SwiftShader(-1) === 0.5 && E.exp2SwiftShader(10) === 1024 && E.expSwiftShader(200) === Infinity && E.expSwiftShader(-200) === 0 &&
   Array.from({ length: 200 }, (_, i) => f(-5 + i * 0.05)).some((x) => E.expSwiftShader(x) !== E.expCorrect(x)));

{ const c = fixtures.network[1], g = meshGraph(c.n, c.edges), x = inputOf(c), y = { ...x, gradient: Array.from(c.gradient, (v, i) => v * (1 + 2 ** -27 * (1 - (i % 3) / 3))), lastGradient: Array.from(c.lastGradient, (v) => v * (1 + 2 ** -26)), lastUpdate: Array.from(c.lastUpdate, (v) => v * (1 + 2 ** -26)) };   // under half float32's spacing (at least 2^-25 relative): packing rounds it away
  const same = (m) => { const a = E.forwardF32(W, x, c.pinned, g, { mode: m }), b = E.forwardF32(W, y, c.pinned, g, { mode: m }); return Array.from(a.update).every((v, i) => Object.is(v, b.update[i])); };
  const p1 = forward(W, x, c.pinned, g), p2 = forward(W, y, c.pinned, g);
  ok("1b the inputs are packed to float32 first, as packInput does: a float64 gradient and history moved below float32's spacing give the same update in both modes, where the float64 port's moves",
     same("correct") && same("swiftshader") && Array.from(p1.update).some((v, i) => v !== p2.update[i])); }

ok("4 an unknown mode is refused by name; MODES are correct and swiftshader; the arms are BASE, F32ALL, F32SS with F32ALL correct and F32SS swiftshader",
   (() => { try { E.forwardF32(W, inputOf(fixtures.network[0]), fixtures.network[0].pinned, [[]], { mode: "fast" }); return false; } catch (e) { return /no mode fast/.test(e.message); } })() &&
   J(E.MODES) === '["correct","swiftshader"]' && J(H.ARMS) === '["BASE","F32ALL","F32SS"]' && H.MODE.F32ALL === "correct" && H.MODE.F32SS === "swiftshader");

{ const b = await H.runArm("BASE", 5, W, { steps: 2 }), s = await H.runArm("F32SS", 5, W, { steps: 2 }), p = h113.pairs.find((x) => x.k === 5);
  const d = H.distances(b, s);
  ok("5 a short real run: BASE-5's first two rows equal H113's CPU rows; F32SS-5 runs through the network path, finite, its pins held, and its distances from BASE are the two steps' largest",
     b.rows.length === 2 && b.rows.every((r, n) => r.inScope === p.cpu[n].inScope && r.all === p.cpu[n].all) && s.path === "webgpu" && s.rows.every((r) => r.finite && r.pins && r.clothPins) && d.length === 2 && d.every((x) => x >= 0 && x < 1e-4), J(d)); }

ok("6 leadingEqual counts the leading steps whose distance equals the GPU series exactly (as float64 numbers), stopping at the first that does not",
   H.leadingEqual([1, 2, 3], [1, 2, 3]) === 3 && H.leadingEqual([1, 2, 3.0000000001], [1, 2, 3]) === 2 && H.leadingEqual([1e-9 * (1 + 2 ** -50), 1e-9], [1e-9, 1e-9]) === 0 && H.leadingEqual([0.5], [1]) === 0 && H.leadingEqual([], [1]) === 0 && H.leadingEqual([1, 2], [1]) === 1);

const fake = (scale5, scale20, lead = 0) => {
    const ks = {};
    for (const k of H.ITERS) {
        const g = h113.pairs.find((x) => x.k === k), sc = k === 5 ? scale5 : scale20;
        const dist = (s) => g.distance.map((x, i) => (i < lead ? x : x * s));
        const arm = (d) => ({ rows: g.cpu.slice(0, 300).map((r) => ({ ...r, finite: true, pins: true, clothPins: true })), distance: d, ms: 1000 });
        ks[k] = { arms: { BASE: arm(g.distance.map(() => 0)), F32ALL: arm(dist(sc)), F32SS: arm(dist(sc)) } };
    }
    return { steps: 300, adapter: "google / swiftshader / SwiftShader driver 5.0.0", fixtures: [{ case: "a", port: 4e-6, f32all: 1e-6, f32ss: 0, ssIdentical: true }, { case: "b", port: 8e-6, f32all: 4e-6, f32ss: 0, ssIdentical: true }, { case: "c", port: 5e-6, f32all: 2e-6, f32ss: 0, ssIdentical: true }], ks };
};
{ const v = H.verdict120(fake(1, 0.6), h113), w = H.verdict122(fake(0.49, 2.01), h113), x = H.verdict122(fake(1.5, 1.5, 7), h113), y = H.verdict122(fake(1, 1), h113);
  ok("7 the bands: 1/2 to 2 MATCHES THE GPU, below STILL SHORT, above OVERSHOOTS; H122's B counts the leading exact steps (0 when every step differs, 7 when the first 7 equal, 300 when all do)",
     v.weighed && v.line === "AT 5 ITERATIONS F32ALL IS 1.00 OF THE GPU'S (MATCHES THE GPU); AT 20 ITERATIONS F32ALL IS 0.60 OF THE GPU'S (MATCHES THE GPU)" &&
     w.weighed && w.line === "AT 5 ITERATIONS F32SS IS 0.49 OF THE GPU'S (STILL SHORT); AT 20 ITERATIONS F32SS IS 2.01 OF THE GPU'S (OVERSHOOTS); F32SS FOLLOWS H113'S GPU SERIES EXACTLY FOR THE FIRST 0 STEPS AT 5 ITERATIONS AND 0 AT 20" &&
     x.weighed && /IS 1\.50 OF THE GPU'S \(MATCHES THE GPU\).*FIRST 7 STEPS AT 5 ITERATIONS AND 7 AT 20$/.test(x.line) && /FIRST 300 STEPS AT 5 ITERATIONS AND 300 AT 20$/.test(y.line), w.line); }

{ const fail120 = (mut) => { const r = fake(1, 1); mut(r); return H.checks120(r, h113).filter((c) => !c.ok).map((c) => c.name.split(" ")[0]).join(","); };
  const fail122 = (mut) => { const r = fake(1, 1); mut(r); return H.checks122(r, h113).filter((c) => !c.ok).map((c) => c.name.split(" ")[0]).join(","); };
  ok("8 each check fails by name: a non-finite row or a moved pin (1), BASE off H113's CPU crossings (2), H120: F32ALL more than half the port's on a fixture (3), H122: a fixture not identical or no adapter (3), a GPU series missing (4); a green run fails none",
     fail120(() => {}) === "" && fail122(() => {}) === "" && fail120((r) => { r.ks[5].arms.F32ALL.rows[40].finite = false; }) === "1" && fail122((r) => { r.ks[20].arms.F32SS.rows[3].clothPins = false; }) === "1" &&
     fail120((r) => { r.ks[5].arms.BASE.rows[9] = { ...r.ks[5].arms.BASE.rows[9], all: r.ks[5].arms.BASE.rows[9].all + 1 }; }) === "2" &&
     fail120((r) => { r.fixtures[1].f32all = 0.51 * r.fixtures[1].port; }) === "3" && fail120((r) => { r.fixtures[1].f32all = 0.5 * r.fixtures[1].port; }) === "" && fail120((r) => { r.fixtures.pop(); }) === "3" &&
     fail122((r) => { r.fixtures[2].ssIdentical = false; }) === "3" && fail122((r) => { r.adapter = null; }) === "3" && fail122((r) => { r.fixtures[2].f32all = r.fixtures[2].port; }) === "" &&
     (() => { const r = fake(1, 1), hh = JSON.parse(JSON.stringify(h113)); hh.pairs[0].distance = hh.pairs[0].distance.slice(0, 299); return H.checks120(r, hh)[3].ok === false && H.checks122(r, hh)[3].ok === false; })()); }

{ const cmd = fs.readFileSync(new URL("./headToHead120Cmd.mjs", import.meta.url), "utf8");
  ok("9 the command is export-free, writes head-to-head120 and -122 from one run, and a short run never overwrites the round's files",
     !/\nexport /.test(cmd) && /for \(const r of \[120, 122\]\)/.test(cmd) && /SHORT \? OUT\(r\)\.replace\(\/\\\.json\$\/, "-short\.json"\) : OUT\(r\)/.test(cmd)); }

const skip = headlessGpuSkipReason();
if (skip) console.log(`  SKIP  10-11 (no GPU here: ${skip})`);
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h120Gate = inst;
    const ad = await inst.requestAdapter(), dev = await ad.requestDevice(), name = [ad.info.vendor, ad.info.architecture, ad.info.description].filter(Boolean).join(" / ");
    if (!/swiftshader/i.test(name)) console.log(`  SKIP  10-11 (the adapter here is ${name}, not SwiftShader: its exp is its own)`);
    else {
        const N = 4096, xs = new Float32Array(N); for (let i = 0; i < N; i++) xs[i] = f(-30 + 60 * i / N + 1e-3 * Math.sin(i));
        const code = `@group(0) @binding(0) var<storage, read> X: array<f32>; @group(0) @binding(1) var<storage, read_write> O: array<f32>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3<u32>) { let i = g.x; if (i >= ${N}u) { return; } O[i] = exp(X[i]); O[${N}u + i] = X[i] / 10.0; O[${2 * N}u + i] = X[i] / 96.0; }`;
        const SB = G.GPUBufferUsage, bx = dev.createBuffer({ size: N * 4, usage: SB.STORAGE | SB.COPY_DST }); dev.queue.writeBuffer(bx, 0, xs);
        const bo = dev.createBuffer({ size: 3 * N * 4, usage: SB.STORAGE | SB.COPY_SRC }), br = dev.createBuffer({ size: 3 * N * 4, usage: SB.COPY_DST | SB.MAP_READ });
        const pipe = dev.createComputePipeline({ layout: "auto", compute: { module: dev.createShaderModule({ code }), entryPoint: "main" } });
        const bg = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [bx, bo].map((b, i) => ({ binding: i, resource: { buffer: b } })) });
        const e = dev.createCommandEncoder(), p = e.beginComputePass(); p.setPipeline(pipe); p.setBindGroup(0, bg); p.dispatchWorkgroups(N / 64); p.end(); e.copyBufferToBuffer(bo, 0, br, 0, 3 * N * 4); dev.queue.submit([e.finish()]);
        await br.mapAsync(G.GPUMapMode.READ); const o = new Float32Array(br.getMappedRange().slice(0));
        let ex = 0, d10 = 0, d96 = 0; for (let i = 0; i < N; i++) { if (o[i] === E.expSwiftShader(xs[i])) ex++; if (o[N + i] === f(xs[i] * f(0.1))) d10++; if (o[2 * N + i] === f(xs[i] * f(1 / 96))) d96++; }
        ok("10 ON THIS BOX'S ADAPTER (SwiftShader): its exp equals expSwiftShader, and x / 10.0 and x / 96.0 equal the reciprocal multiply, on 4,096 inputs each", ex === N && d10 === N && d96 === N, `${ex} ${d10} ${d96} of ${N}`);
        const gpu = makeNedoGpu(dev, { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
        const cmp = await H.fixtureCompare(fixtures, W, (i, pp, g) => gpu.forward(i, pp, g));
        ok("11 ON THIS BOX'S ADAPTER the swiftshader mode is bit-identical to H98's kernel on H97's three fixtures, and the correct mode is not", cmp.length === 3 && cmp.every((c) => c.ssIdentical && c.f32ss === 0 && c.f32all > 0), cmp.map((c) => `${c.case} ss ${c.f32ss} all ${c.f32all.toExponential(1)}`).join("; "));
        gpu.destroy();
    }
}

console.log(fails ? `${fails} check(s) FAILED` : "all checks pass");
exitCleanly(fails ? 1 : 0);
