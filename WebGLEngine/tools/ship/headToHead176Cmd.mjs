// WebGLEngine/tools/ship/headToHead176Cmd.mjs -- runs Round H176 (brain/HEAD_TO_HEAD.md) on this box's GPU.
//   node tools/ship/headToHead176Cmd.mjs read [--allow-software [--sides 21,41] [--steps N]]
// Writes brain/rig-results/head-to-head176.json. On a software adapter it names the adapter and measures nothing (H103's rule);
// --allow-software runs a smoke into head-to-head176-smoke.json, which --sides and --steps may shorten.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead176.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { LAB_SCENES } from "../../physics/learned/nedoLabScene.mjs";
import { makeNedoGpuFused } from "../../physics/learned/nedoWgslFused.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && SMOKE ? args[i + 1] : d; };
const sides = String(opt("--sides", H.SIDES.join())).split(",").map(Number), steps = Number(opt("--steps", H.STEPS));
const write = (r) => { const out = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head176-smoke.json" : "head-to-head176.json"); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log("[h176] " + l); };

async function read() {
    const skip = headlessGpuSkipReason();
    if (skip) { write({ round: "H176", adapter: null, notRun: skip, smoke: SMOKE }); return exitCleanly(0); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h176Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!H.adapterIsHardware(name) && !SMOKE) { write({ round: "H176", adapter: name, smoke: false }); return exitCleanly(0); }
    const dev = await adapter.requestDevice(), dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage }, F = makeNedoGpuFused(dev, o), T = makeNedoGpuTiled(dev, o);
    const fused = (i, p, g) => F.forward(i, p, g), tiled = (i, p, g) => T.forward(i, p, g), fx = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-fixtures.json"), "utf8"));
    const t0 = Date.now(), say = (m) => console.log(`[h176] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${m}`), r = { round: "H176", adapter: name, smoke: SMOKE, timing: [], sheets: [] };
    r.accuracy = await H.accuracy(fx, W, tiled, sides); say("accuracy read"); r.solver = await H.steps3(fx, W, tiled); r.repeat = await H.repeatable(fx, tiled, sides); say("solver steps and repeats read");
    for (const s of sides) r.timing.push(await H.timingAt(fused, tiled, s)); say("timed");
    for (const s of LAB_SCENES) { r.sheets.push(await H.sheetSteps(s, tiled, fused, steps)); say(s + " stepped"); }
    r.seconds = (Date.now() - t0) / 1000; r.checks = H.checks(r); r.verdict = H.verdictOf(r); write(r); exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead176Cmd.mjs read [--allow-software [--sides 21,41] [--steps N]]"); process.exitCode = 2; }
