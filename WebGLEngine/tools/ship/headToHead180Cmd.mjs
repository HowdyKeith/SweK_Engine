// WebGLEngine/tools/ship/headToHead180Cmd.mjs -- runs Round H180 (brain/HEAD_TO_HEAD.md) on this box's GPU, SwiftShader included.
//   node tools/ship/headToHead180Cmd.mjs read [--steps N]     writes brain/rig-results/head-to-head180.json; --steps: a smoke, printed only
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead180.mjs";
import { sceneFor } from "./headToHead135.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { forward, loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), i = args.indexOf("--steps"), steps = i >= 0 ? Number(args[i + 1]) : H.STEPS, smoke = steps !== H.STEPS;

async function read() {
    const skip = headlessGpuSkipReason();
    if (skip) { console.log("[h180] no WebGPU here: " + skip); return exitCleanly(1); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h180Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {}, dev = await adapter.requestDevice();
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), weights = loadWeights(manifest, bytes);
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage }, wide = makeNedoGpuWide(dev, o), S = sceneFor("DRAPE"), card = await startCard(), t0 = Date.now();
    const P = H.pathsOf(S, { network: (a, p, g) => wide.forward(a, p, g), network64: async (a, p, g) => forward(weights, a, p, g), dat: makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }), resident: makeNedoResident(dev, o) });
    const got = await H.readOn(P, S.sc.rest, { steps, say: (m) => console.log(`[h180] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${m}`) });
    const r = { round: "H180", adapter: [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed", smoke, ...got, seconds: (Date.now() - t0) / 1000, card: await card.end() };
    console.log(r.card.line);
    r.checks = H.checks(r); r.verdict = H.verdictOf(r);
    for (const l of H.report(r)) console.log("[h180] " + l);
    if (!smoke) { const out = path.join(ENG, "brain/rig-results/head-to-head180.json"); fs.writeFileSync(out, JSON.stringify(r, null, 1) + "\n"); console.log("[h180] written " + path.relative(ENG, out).replace(/\\/g, "/")); }
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead180Cmd.mjs read [--steps N]"); process.exitCode = 2; }
