// WebGLEngine/tools/ship/headToHead139Cmd.mjs -- runs Round H139 (brain/HEAD_TO_HEAD.md) on this box's GPU.
//   node tools/ship/headToHead139Cmd.mjs read [--allow-software] [--steps N]   (the rig runner's phase; writes brain/rig-results/head-to-head139.json)
// On a software adapter it writes the adapter's name and measures nothing (H103's rule); --allow-software (or --steps
// below 150) runs a smoke and writes head-to-head139-smoke.json instead.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead139.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const at = args.indexOf("--steps"), steps = at >= 0 ? Number(args[at + 1]) : H.STEPS, SMOKE = args.includes("--allow-software") || steps !== H.STEPS;
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head139-smoke.json" : "head-to-head139.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h139] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

async function read() {
    if (!(steps > 0)) throw new Error("h139: --steps needs a positive number");
    const skip = headlessGpuSkipReason();
    if (skip) { write({ round: "H139", adapter: null, notRun: skip, smoke: SMOKE }); exitCleanly(0); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h139Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!H.adapterIsHardware(name) && !SMOKE) { write({ round: "H139", adapter: name, smoke: false }); exitCleanly(0); return; }
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin")));
    loadWeights(manifest, bytes);   // refuses weights that do not match their manifest
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const wide = makeNedoGpuWide(dev, o), arms = { network: (i, p, g) => wide.forward(i, p, g), resident: makeNedoResident(dev, o), dat: makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }) };
    const card = await startCard(), t0 = Date.now(), scenes = {};
    for (const s of H.SCENES) {
        scenes[s] = {};
        for (const arm of H.ARMS) { const r = await H.runArm(s, arm, arms, { steps }); scenes[s][arm] = H.summariseRun(r); console.log(`[h139] ${s} ${arm}: median ${scenes[s][arm].median.toFixed(2)} ms`); }
    }
    const reading = { round: "H139", adapter: name, smoke: SMOKE, steps, scenes, card: await card.end() };
    write({ ...reading, checks: H.checks(reading, name), verdict: H.verdictOf(reading), seconds: (Date.now() - t0) / 1000 });
    console.log(reading.card.line);
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead139Cmd.mjs read [--allow-software] [--steps N]"); process.exitCode = 2; }
