// WebGLEngine/tools/ship/headToHead131-selfcheck.mjs -- gate for Round H131 (the resident WGSL step's exact friction
// gradient: physics/learned/nedoResident.mjs, tools/ship/headToHead131.mjs). Host rows always; GPU rows where a headless
// GPU opens (SwiftShader here), on a cheap contact state (DRAPE lowered into the sphere, no reference solves).
// SABOTAGE LOG (2026-12-16, scratch worktree, each restored after):
//   S1 the factor 2 dropped from the WGSL term          -> rows 3, 7 red
//   S2 the term's sign flipped                          -> rows 3, 7 red
//   S3 uniformsOf never sets the switch (slot 17 = 0)   -> rows 1, 7, 9 red
//   S4 the below-eps branch of friction's unit dropped  -> rows 3, 7 red
//   S5 the block gated on p1 instead of p0              -> at first the gate CRASHED (withoutExactBlock matched only "p0"),
//      red but not by name; the match now takes any spare slot, and S5 -> rows 3, 7, 9 red.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead131.mjs";
import * as H125 from "./headToHead125.mjs";
import * as X96 from "./headToHead96.mjs";
import { uniformsOf, STEP_WGSL, makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { evaluate } from "../../physics/xpbd/incrementalPotential.mjs";
import { meshGraph } from "../../physics/learned/nedoNet.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };

const hang = X96.sceneOf("HANG"), mH = X96.modelOf(hang), ctx = { dt: X96.DT, gravity: X96.G, planes: null };
const fl = (u) => new Float32Array(u.buffer);
ok("1 the switch rides in the uniform's spare slot: 1 for \"exact\", 0 by default and for \"nedo\", nothing else moves",
   fl(uniformsOf(mH, ctx, undefined, "exact"))[17] === 1 && fl(uniformsOf(mH, ctx))[17] === 0 && fl(uniformsOf(mH, ctx, undefined, "nedo"))[17] === 0 &&
   fl(uniformsOf(mH, ctx)).every((q, i) => i === 17 || Object.is(q, fl(uniformsOf(mH, ctx, undefined, "exact"))[i])));
{ let threw = false; try { uniformsOf(mH, ctx, undefined, "lagged"); } catch (e) { threw = /no gradient lagged/.test(e.message); } ok("2 an unknown gradient is refused by name", threw); }
ok("3 the block is gated on p0 and is the float64 port's term (unit below and above eps, -mu unit 2 kc pen / r along the normal)",
   /if \(S\.p0 != 0\.0\) \{\s*var unit = dist - S\.eps \/ 3\.0;\s*if \(dist < S\.eps\) \{ unit = dist \* ratio \* \(1\.0 - ratio \/ 3\.0\); \}\s*gr = gr \+ \(-S\.mu \* unit \* 2\.0 \* S\.kc \* pen \/ S\.r\) \* nm;/.test(STEP_WGSL));
ok("4 the kernel without the block has no other trace of it", !/S\.p0 != 0/.test(H.withoutExactBlock()) && H.withoutExactBlock().length < STEP_WGSL.length);
{ const g = (rel, contacts, exactIsNedo, exactVsNedo, offIsPlain = true) => ({ rel, contacts, exactIsNedo, exactVsNedo, offIsPlain }), st = { maxDiff: [1e-8, 5e-7, 9e-7], finite: true, pins: true };
  const good = [g(2e-6, 17, false, 0.12), g(2e-7, 0, true, 0), g(2e-7, 0, true, 0)];
  ok("5 checks(): a clean reading is weighed", H.checks(good, st).weighed);
  ok("6 checks(): each check fails on its own fault",
     !H.checks([g(2e-5, 17, false, 0.12), good[1], good[2]], st).c1 && !H.checks([good[0], g(2e-7, 0, false, 1e-9), good[2]], st).c2 && !H.checks([g(2e-6, 17, false, 0.12, false), good[1], good[2]], st).c2 &&
     !H.checks([g(2e-6, 17, false, 5e-4), good[1], good[2]], st).c3 && !H.checks(good, { ...st, maxDiff: [1e-8, 1.1e-6] }).c4 && !H.checks(good, { ...st, pins: false }).c4); }

const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): rows 7-9 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h131GateInstance = inst;
    const dev = await (await inst.requestAdapter()).requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin")));
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const R = makeNedoResident(dev, o), R0 = makeNedoResident(dev, { ...o, stepCode: H.withoutExactBlock() });
    const binds = { exact: (m, g) => R.bind(m, g, { gradient: "exact" }), nedo: (m, g) => R.bind(m, g), plain: (m, g) => R0.bind(m, g) };
    const drape = X96.sceneOf("DRAPE"), mD = X96.modelOf(drape);
    const x = Float64Array.from(drape.rest, (q, i) => (i % 3 === 1 ? 0.149 - 0.5 * (drape.rest[i - 1] ** 2 + drape.rest[i + 1] ** 2) : q));
    const cur = Float64Array.from(x, (q, i) => q - (i % 3 === 0 ? 2e-5 : 0));
    const contact = { case: "DRAPE lowered", model: mD, x, ctx: { inertial: Float64Array.from(x, (q, i) => q + 1e-4 * Math.sin(i)), current: cur, planes: X96.spherePlanes(cur), dt: X96.DT, gravity: X96.G } };
    const rows = await H.gradients(binds, [contact, H125.pinnedCases()[0]]);
    ok(`7 on a sliding contact state the WGSL exact gradient is within ${H.GRAD_TOL} of the float64 exact one, and on HANG too`, rows.every((r) => r.rel <= H.GRAD_TOL) && rows[0].contacts > 0, rows.map((r) => `${r.case}: ${r.rel.toExponential(2)} (${r.contacts} in contact)`).join("; "));
    ok("8 switch off is the H125 kernel bit for bit; without contact exact == nedo bit for bit", rows.every((r) => r.offIsPlain) && rows[1].exactIsNedo);
    const cpuN = evaluate(mD, x, contact.ctx, { gradient: "nedo" }).grad, cpuE = evaluate(mD, x, contact.ctx, { gradient: "exact" }).grad;
    let big = 0, d = 0; for (let i = 0; i < cpuE.length; i++) { big = Math.max(big, Math.abs(cpuE[i])); d = Math.max(d, Math.abs(cpuE[i] - cpuN[i])); }
    ok(`9 in contact the exact and nedo WGSL gradients differ by more than ${H.DIFFER} relative, as the float64 ones do`, rows[0].exactVsNedo > H.DIFFER && d / big > H.DIFFER, `WGSL ${rows[0].exactVsNedo.toExponential(2)}, float64 ${(d / big).toExponential(2)}`);
}
console.log("headToHead131-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
exitCleanly(fails ? 1 : 0);
