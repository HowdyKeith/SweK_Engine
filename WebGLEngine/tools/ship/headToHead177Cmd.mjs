// WebGLEngine/tools/ship/headToHead177Cmd.mjs -- runs Round H177 (brain/HEAD_TO_HEAD.md) on this box's GPU.
//   node tools/ship/headToHead177Cmd.mjs read [--allow-software [--steps N] [--only DRAPE,FOLD,TWIST,PAIRED-DRAPE,PAIRED-FOLD]]
// Writes brain/rig-results/head-to-head177.json. On a software adapter it names the adapter and measures nothing (H103's rule);
// --allow-software prints a smoke, which --steps and --only may shorten, and writes nothing.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead177.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuFused } from "../../physics/learned/nedoWgslFused.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && SMOKE ? args[i + 1] : d; }, steps = Number(opt("--steps", H.STEPS)), only = opt("--only", null), wants = (k) => !only || only.split(",").includes(k);
const write = (r) => { for (const l of H.report(r)) console.log("[h177] " + l); if (SMOKE) return; const out = path.join(ENG, "brain/rig-results/head-to-head177.json"); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r, null, 1) + "\n"); };

async function read() {
    const skip = headlessGpuSkipReason();
    if (skip) { write({ round: "H177", adapter: null, notRun: skip }); return exitCleanly(0); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h177Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!H.adapterIsHardware(name) && !SMOKE) { write({ round: "H177", adapter: name }); return exitCleanly(0); }
    const dev = await adapter.requestDevice(), dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const o = { manifest, bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const F = makeNedoGpuFused(dev, o), T = makeNedoGpuTiled(dev, o);
    const parts = { networks: { fused: (i, p, g) => F.forward(i, p, g), tiled: (i, p, g) => T.forward(i, p, g) }, dat: makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }),
                    residents: { fused: makeNedoResident(dev, { ...o, network: "fused" }), tiled: makeNedoResident(dev, { ...o, network: "tiled" }) } };
    const card = await startCard(), t0 = Date.now(), say = (m) => console.log(`[h177] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${m}`), r = { round: "H177", adapter: name, smoke: SMOKE, scenes: {}, paired: {} };
    for (const s of Object.keys(H.SCENE_ARMS)) if (wants(s)) { r.scenes[s] = await H.runScene(s, parts, { steps }); say(s + " timed"); }
    for (const s of H.CONTACT_SCENES) if (wants("PAIRED-" + s)) { r.paired[s] = await H.runPaired(s, parts, { steps }); say(s + " paired: " + JSON.stringify(r.paired[s])); }
    r.seconds = (Date.now() - t0) / 1000; r.card = await card.end(); console.log(r.card.line); r.checks = H.checks(r); r.verdict = H.verdictOf(r); write(r); exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead177Cmd.mjs read [--allow-software [--steps N] [--only DRAPE,PAIRED-DRAPE,...]]"); process.exitCode = 2; }
