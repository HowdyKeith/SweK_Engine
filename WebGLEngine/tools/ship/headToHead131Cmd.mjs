// WebGLEngine/tools/ship/headToHead131Cmd.mjs -- runs Round H131 (brain/HEAD_TO_HEAD.md) on this box's headless GPU
// (SwiftShader here; correctness only) and writes brain/rig-results/head-to-head131.json.
//   node tools/ship/headToHead131Cmd.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead131.mjs";
import * as H125 from "./headToHead125.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const skip = headlessGpuSkipReason();
if (skip) { console.log("[h131] NOT RUN: no headless GPU (" + skip + ")"); process.exit(3); }
configureVulkanIcd();
const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
globalThis.__h131Instance = inst;
const adapter = await inst.requestAdapter(), dev = await adapter.requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
const info = adapter.info || {};
const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
const R = makeNedoResident(dev, o), R0 = makeNedoResident(dev, { ...o, stepCode: H.withoutExactBlock() });
const binds = { exact: (m, g) => R.bind(m, g, { gradient: "exact" }), nedo: (m, g) => R.bind(m, g), plain: (m, g) => R0.bind(m, g) };
const t0 = Date.now(), d20 = H.drapeAt20();
const cases = [{ case: "DRAPE step 20", model: d20.model, x: d20.problem.x0, ctx: d20.problem.ctx }, ...H125.pinnedCases()];
const grad = await H.gradients(binds, cases), st = await H.steps(binds.exact, W, d20), c = H.checks(grad, st);
const report = [`adapter: ${info.vendor || "?"} / ${info.architecture || "?"} / ${info.description || "?"}`,
    ...grad.map((r) => `${r.case} (${r.contacts} in contact): exact vs float64 ${r.rel.toExponential(2)}; switch off == plain kernel ${r.offIsPlain}; exact vs nedo ${r.exactVsNedo.toExponential(2)}${r.exactIsNedo ? " (bitwise equal)" : ""}`),
    `steps from DRAPE 20 at ${st.iterations} iterations: ${st.maxDiff.map((e) => e.toExponential(2)).join(", ")} m; finite ${st.finite}; pins ${st.pins}`,
    `checks: 1 ${c.c1}, 2 ${c.c2}, 3 ${c.c3}, 4 ${c.c4} -> ${c.weighed ? "WEIGHED" : "NOT WEIGHED"}`];
report.forEach((l) => console.log("[h131] " + l));
fs.writeFileSync(path.join(ENG, "brain/rig-results/head-to-head131.json"), JSON.stringify({ round: "H131", adapter: info, grad, steps: st, checks: c, seconds: (Date.now() - t0) / 1000, report }, null, 1) + "\n");
console.log("[h131] wrote brain/rig-results/head-to-head131.json");
exitCleanly(0);
