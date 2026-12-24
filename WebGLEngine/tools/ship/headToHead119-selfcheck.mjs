// WebGLEngine/tools/ship/headToHead119-selfcheck.mjs -- H119: the phase-split kernel (physics/learned/nedoWgslWide.mjs)
// and the round's library (tools/ship/headToHead119.mjs).
//
// On this box's GPU (SwiftShader; skipped by name where node-webgpu cannot open one): the wide kernel BIT-IDENTICAL to
// H98's one-workgroup kernel on H97's three fixtures and a 21x21 sheet, and a kernel with one dispatch dropped caught.
// Without a GPU: H98's kernel text unchanged by the preamble split, every phase an entry point, the grid's 65535 split,
// the identity rule, the timing loop's order and counts on fake networks, the golden verdict, the NOT RUN lines, the
// five checks failing by name, the command's rig phase and the rig order entry.
//
// SABOTAGE LOG (each in an isolated copy of the file, never the live tree):
//   S1 the neighbour mean divided by (count + 1) in the wide kernel -> row 11 red by name (identity on the GPU).
//   S2 gridOf without the x-by-y split above 65535 workgroups -> row 3 red by name.
//   S3 identical() with == instead of Object.is (-0 equal to 0) -> row 5 red by name.
//   S4 timingAt timing WIDE before ONE -> row 6 red by name.
//   S5 check 5's band widened from 2x to 3x -> row 9 red by name.
//   S6 H98's preamble changed (TINY 1e-38 -> 1e-37) -> row 1 red by name.
//   S7 two phases swapped in PHASES -> row 2 red by name.
//   S8 the MLP's hidden layer bounded at n*C instead of n*4C (three quarters of it never computed) -> row 11 red by name.
// 2026-12-22, rows 10b-10d and 11b added and row 11 made to depend on the adapter (registered in brain/HEAD_TO_HEAD.md after an Intel UHD 620 read both identity rows red); each in an isolated checkout, restored md5-identical:
//   A1 any NVIDIA claims identity -> 10b. A2 a value that is not finite passes on an unmeasured adapter -> 10b. A3 withinPort ignores the log scale -> 10c. A4 a tolerance ten times looser -> 10c.
//   A5 the printed difference not divided by the largest -> 10d. A6 a missing case passes -> 10b. A8 the adapter renamed to an Intel AND the wide kernel's neighbour mean broken -> 11b alone (row 11 says NOT CLAIMED), so a broken
//   kernel is still caught where identity is not claimed. Control A7, the adapter renamed and the kernels sound: exit 0, row 11 NOT CLAIMED.
import fs from "node:fs";
import crypto from "node:crypto";
import * as H from "./headToHead119.mjs";
import { forwardCompare } from "./headToHead98.mjs";
import * as K from "../../physics/learned/nedoWgsl.mjs";
import * as WK from "../../physics/learned/nedoWgslWide.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const J = JSON.stringify;
const DIR = new URL("../../physics/learned/nedo/", import.meta.url);
const manifest = JSON.parse(fs.readFileSync(new URL("nedo-2026-12-08.manifest.json", DIR), "utf8"));
const bytes = new Uint8Array(fs.readFileSync(new URL("nedo-2026-12-08.f32.bin", DIR))), W = loadWeights(manifest, bytes);

// H98's kernel text before the preamble was factored out (the sha of nedoKernel's output at commit f0bff5e45).
const H98_SHA = "be992d1b8159cffac5105e9a5745b65b78394b51862367d463f2b122df896515";
{ const sha = crypto.createHash("sha256").update(K.nedoKernel(manifest)).digest("hex");
  ok("1 H98's kernel text is unchanged by the preamble split (sha256 of nedoKernel's output as before H119)", sha === H98_SHA, sha.slice(0, 16)); }

{ const code = WK.nedoKernelWide(manifest), entries = [...code.matchAll(/@compute @workgroup_size\(\d+\)\s*fn (\w+)/g)].map((m) => m[1]);
  ok("2 the wide kernel has exactly the 17 phases, in PHASES' order, each an entry point; it starts from H98's preamble", J(entries) === J(WK.PHASES.map((p) => p[0])) && WK.PHASES.length === 17 && code.includes(K.kernelPreamble(manifest)), entries.length + " entries"); }

ok("3 the grid: one workgroup for up to 256 elements, ceil(e/256) up to 65535 workgroups in x, then split into x by y with x*y covering every workgroup and neither over 65535",
   J(WK.gridOf(1)) === "[1,1]" && J(WK.gridOf(256)) === "[1,1]" && J(WK.gridOf(257)) === "[2,1]" && J(WK.gridOf(65535 * 256)) === "[65535,1]" &&
   (() => { for (const e of [65536 * 256, 4 * 96 * 161 * 161, 3e8]) { const [x, y] = WK.gridOf(e), g = Math.ceil(e / 256); if (x > 65535 || y > 65535 || x * y < g) return false; } return WK.gridOf(65536 * 256)[1] === 2; })());

ok("4 elementsOf: per phase kind, for n vertices (C = 96)", WK.elementsOf("one", 7) === 256 && WK.elementsOf("n", 7) === 7 && WK.elementsOf("nC", 7) === 672 && WK.elementsOf("n4C", 7) === 2688 && WK.elementsOf("C", 7) === 96 && WK.elementsOf("n3", 7) === 21 && WK.elementsOf("3", 7) === 3);

{ const a = { update: Float64Array.from([1, -0, 2]), logScale: [-9, -9, -9] };
  ok("5 identical: Object.is on every update and log-scale value (-0 is not 0; a last-bit difference is not identical)",
     H.identical(a, { update: Float64Array.from([1, -0, 2]), logScale: [-9, -9, -9] }) && !H.identical(a, { update: Float64Array.from([1, 0, 2]), logScale: [-9, -9, -9] }) &&
     !H.identical(a, { update: Float64Array.from([1, -0, 2 + 2 ** -51]), logScale: [-9, -9, -9] }) && !H.identical(a, { update: Float64Array.from([1, -0, 2]), logScale: [-9, -9, -8] }) && !H.identical(a, { update: Float64Array.from([1, -0]), logScale: [-9, -9, -9] })); }

{ const seq = []; let clock = 0;
  const one = async () => { seq.push("one"); clock += 3; return {}; }, wide = async () => { seq.push("wide"); clock += 1; return {}; };
  const t = await H.timingAt(W, one, wide, 5, 4, () => clock);
  ok("6 timingAt: WARMUP (3) untimed rounds of all three, then REPS timed calls of JavaScript, ONE, WIDE in that order, per call",
     seq.length === 2 * (H.WARMUP + 4) && J(seq.slice(2 * H.WARMUP)) === J([...Array(4).fill("one"), ...Array(4).fill("wide")]) && t.oneMs === 3 && t.wideMs === 1 && t.jsMs === 0 && t.n === 25 && t.reps === 4 && H.REPS === 20 && H.WARMUP === 3 && J(H.SIDES) === "[21,41,81,161]", J(t)); }

const green = () => ({
    adapter: "nvidia / pascal / NVIDIA GeForce GTX 1080", sides: H.SIDES, reps: H.REPS, weights: { binOk: true, checkpointOk: true, countOk: true },
    identity: [...["a", "b", "c"].map((c) => ({ case: c, n: 9, identical: true, finite: true })), ...H.SIDES.map((s) => ({ case: `sheet ${s}x${s}`, n: s * s, identical: true, finite: true }))],
    timing: [{ side: 21, n: 441, reps: 20, jsMs: 121, oneMs: 21.3, wideMs: 2.5 }, { side: 41, n: 1681, reps: 20, jsMs: 339, oneMs: 60.8, wideMs: 4 }, { side: 81, n: 6561, reps: 20, jsMs: 1325.5, oneMs: 231.9, wideMs: 10 }, { side: 161, n: 25921, reps: 20, jsMs: 5300, oneMs: 930, wideMs: 31 }],
});
{ const L = H.report(green());
  ok("7 golden verdict on a green run", L[L.length - 1] === "VERDICT WIDE IS BIT-IDENTICAL TO ONE ON 7 OF 7; WIDE PER CALL: 21X21 2.5 MS / 41X41 4.0 MS / 81X81 10.0 MS / 161X161 31.0 MS AGAINST ONE 21.3 / 60.8 / 231.9 / 930.0 MS (8.5x / 15.2x / 23.2x / 30.0x); WIDE AGAINST JAVASCRIPT: 48.4x / 84.8x / 132.6x / 171.0x", L[L.length - 1]);
  const r = green(); r.identity[3].identical = false;
  const L2 = H.report(r);
  ok("7b a sheet that differs is counted out of A, and printed as DIFFERS", /^VERDICT WIDE IS BIT-IDENTICAL TO ONE ON 6 OF 7;/.test(L2[L2.length - 1]) && L2.includes("IDENTITY sheet 21x21 (441 vertices): DIFFERS")); }

{ const sw = H.report({ adapter: "google / swiftshader / SwiftShader driver 5.0.0" }), none = H.report({ adapter: null, notRun: "no node-webgpu" });
  ok("8 an emulated adapter (not a smoke) and a box with no GPU report NOT RUN, with no verdict and no measurement",
     sw.length === 2 && /^NOT RUN: the adapter "google \/ swiftshader/.test(sw[1]) && none.length === 2 && none[1] === "NOT RUN: no GPU could be opened here -- no node-webgpu" && ![...sw, ...none].some((l) => /VERDICT|TIMING/.test(l))); }

{ const fail = (mut) => { const r = green(); mut(r); return H.checksOf(r).filter((c) => !c.ok).map((c) => c.name.split(" ")[0]).join(","); };
  ok("9 each check fails by name: a software adapter (1), a sheet not finite or missing (2), a timing short of 20 calls or not positive or a side missing (3), another weights file (4), ONE more than 2x or under half H103's at a side (5); a green run fails none",
     fail(() => {}) === "" && fail((r) => { r.adapter = "lavapipe"; }) === "1" && fail((r) => { r.identity[6].finite = false; }) === "2" && fail((r) => { r.identity.pop(); }) === "2" &&
     fail((r) => { r.timing[3].reps = 19; }) === "3" && fail((r) => { r.timing[0].wideMs = 0; }) === "3" && fail((r) => { r.timing.pop(); }) === "3" && fail((r) => { r.weights.binOk = false; }) === "4" &&
     fail((r) => { r.timing[2].oneMs = 231.9 * 2.01; }) === "5" && fail((r) => { r.timing[0].oneMs = 21.3 / 2.01; }) === "5" && fail((r) => { r.timing[1].oneMs = 60.8 * 1.99; }) === ""); }

{ const cmd = fs.readFileSync(new URL("./headToHead119Cmd.mjs", import.meta.url), "utf8"), plan = JSON.parse(fs.readFileSync(new URL("./rigOrder.json", import.meta.url), "utf8")), j = plan.jobs.find((x) => x.round === "119");
  ok("10 the command offers the rig runner's read phase, refuses a software adapter unless --allow-software (whose file is -smoke), and rig-h119 needs a GPU",
     /args\[0\] === "read"/.test(cmd) && /if \(!H\.adapterIsHardware\(name\) && !SMOKE\)/.test(cmd) && /head-to-head119-smoke\.json/.test(cmd) && !!j && j.target && j.target.gpu === "required" && !/export /.test(cmd)); }

{ const c = (identical, u = 0, finite = true) => ({ case: "a", n: 9, identical, finite, apart: { update: u, logScale: 0 } }), on = (n, l, w) => H.identityOn(n, l, w).ok;
  const SW = "google / swiftshader / SwiftShader driver 5.0.0", PA = "nvidia / pascal / D3D12 driver version 32.0.15.8180", IN = "intel / gen-9 / Intel(R) UHD Graphics 620";
  ok("10b equal bits are claimed only where they were measured (SwiftShader and NVIDIA Pascal): a difference is red there and NOT CLAIMED on an Intel, an AMD, another NVIDIA or an unnamed adapter; a value that is not finite, or a missing case, is red on every one",
     on(SW, [c(true)]) === true && on(PA, [c(true)]) === true && on(SW, [c(true), c(false, 1e-6)]) === false && on(PA, [c(false, 1e-6)]) === false &&
     [IN, "amd / rdna-2 / x", "nvidia / turing / NVIDIA GeForce RTX 2080", "intel / x / not nvidia / pascal", H.adapterName({})].every((n) => on(n, [c(false, 1e-6)]) === null && on(n, [c(true)]) === null && on(n, [c(true, 0, false)]) === false && on(n, [c(true)], 4) === false) && on(SW, [c(true)], 4) === false &&
     H.adapterName({ vendor: "intel", architecture: "gen-9", description: "" }) === "intel / gen-9" && /DIFFERS; largest difference 1\.00e-6/.test(H.identityOn(IN, [c(false, 1e-6)]).text));
  const w = (update, logScale) => ({ case: "a", n: 9, update, logScale }), three = (x) => [w(0, 0), x, w(0, 0)];
  ok("10c a kernel is held to the port at H98's registered 1e-5 on update and on log scale: at it passes, over it on either, not a number, or a fixture short, fails",
     H.withinPort(three(w(1e-5, 1e-5))) && !H.withinPort(three(w(1.01e-5, 0))) && !H.withinPort(three(w(0, 1.01e-5))) && !H.withinPort(three(w(NaN, 0))) && !H.withinPort([w(0, 0), w(0, 0)]));
  const d = H.apart({ update: [2, -4], logScale: [0.5] }, { update: [2, -3], logScale: [0.25] });
  ok("10d the printed difference is the largest over the largest update of the first kernel, and the largest log scale difference", d.update === 0.25 && d.logScale === 0.25, J(d)); }

// ---- on this box's GPU ----
const skip = headlessGpuSkipReason();
if (skip) console.log(`  SKIP  11-12 (no GPU here: ${skip})`);
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h119Gate = inst;
    const adapter = await inst.requestAdapter(), name = H.adapterName(adapter && adapter.info), dev = await adapter.requestDevice();
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const g1 = K.makeNedoGpu(dev, o), gw = WK.makeNedoGpuWide(dev, o);
    const fixtures = JSON.parse(fs.readFileSync(new URL("./nedo-fixtures.json", import.meta.url), "utf8"));
    const id = H.identityOn(name, await H.identity(fixtures, (i, p, g) => g1.forward(i, p, g), (i, p, g) => gw.forward(i, p, g), [21]), 4);
    if (id.ok === null) console.log(`  ----  11 NOT CLAIMED on this adapter (equal bits were measured on SwiftShader and NVIDIA Pascal only; row 11b grades both kernels here)   ${id.text}`);
    else ok("11 ON THIS BOX'S GPU the wide kernel is bit-identical to H98's on H97's three fixtures and a 21x21 sheet", id.ok, id.text);
    const port = async (k) => forwardCompare(fixtures, W, (i, p, g) => k.forward(i, p, g)), far = (l) => l.map((x) => `${x.case} ${x.update.toExponential(2)}/${x.logScale.toExponential(2)}`).join(", ");
    const p1 = await port(g1), pw = await port(gw);
    ok("11b !! on ANY adapter each kernel is within H98's registered 1e-5 of the JavaScript port, update and log scale, on H97's three fixtures", H.withinPort(p1) && H.withinPort(pw), `${name}; ONE ${far(p1)}; WIDE ${far(pw)}`);
    const dropped = WK.makeNedoGpuWide(dev, { ...o, phases: WK.PHASES.filter((p) => p[0] !== "p_nbr") });
    const id2 = await H.identity({ network: fixtures.network.slice(1, 2) }, (i, p, g) => g1.forward(i, p, g), (i, p, g) => dropped.forward(i, p, g), []), pd = await port(dropped);
    ok("12 a wide kernel with the neighbour-mean dispatch dropped is caught by the identity rule and by the tolerance of row 11b", id2.length === 1 && id2[0].identical === false && !H.withinPort(pd), far(pd));
    g1.destroy(); gw.destroy(); dropped.destroy();
}

console.log(fails ? `${fails} check(s) FAILED` : "all checks pass");
exitCleanly(fails ? 1 : 0);
