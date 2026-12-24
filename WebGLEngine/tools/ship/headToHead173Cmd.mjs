// WebGLEngine/tools/ship/headToHead173Cmd.mjs -- runs Round H173 (brain/HEAD_TO_HEAD.md): FOLD at 300 steps.
//   node tools/ship/headToHead173Cmd.mjs read [--steps N]   (writes brain/rig-results/head-to-head173.json; --steps: a smoke, head-to-head173-smoke.json)
// Needs WebGPU (SwiftShader will do; the adapter is recorded).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead173.mjs";
import * as H35 from "./headToHead135.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeBestForward } from "../../physics/learned/nedoNetSimd.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const at = args.indexOf("--steps"), steps = at >= 0 ? Number(args[at + 1]) : H.STEPS, SMOKE = steps !== H.STEPS;
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head173-smoke.json" : "head-to-head173.json");

async function read() {
    if (!(steps > 0)) { console.log("[h173] --steps needs a positive number"); exitCleanly(2); return; }
    const skip = headlessGpuSkipReason();
    if (skip) { console.log("[h173] no WebGPU here: " + skip); exitCleanly(1); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h173Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    const dev = await adapter.requestDevice();
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const wide = makeNedoGpuWide(dev, o), resident = makeNedoResident(dev, o);
    const arms = { network: (i, p, g) => wide.forward(i, p, g), resident, dat: makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }) };
    const card = await startCard(), t0 = Date.now();
    const rows = await H.runPaired(arms, { steps, onStep: (r) => { if (r.step % 25 === 0) console.log(`[h173] paired ${r.step}: diff ${r.diff.toExponential(2)}, ${r.pairs} pairs`); } });
    const S = H35.sceneFor(H.SCENE), forward = makeBestForward(W, S.model.n, S.graph), runs = [];
    for (const p of H.PATHS) for (const seed of H.SEEDS) {
        const r = await H.runVisible(p, seed, { forward, resident }, { steps });
        console.log(`[h173] ${p} seed ${seed}: ${r.all} in all, ${r.inScope} in reach, ${r.visible} visible`);
        runs.push(r);
    }
    const reading = { round: "H173", adapter: name, smoke: SMOKE, steps, paired: H.pairedSummary(rows), pairsPerStep: rows.map((r) => r.pairs), runs };
    const full = { ...reading, checks: H.checks(reading), verdict: H.verdictOf(reading), seconds: (Date.now() - t0) / 1000, card: await card.end() };
    console.log(full.card.line);
    fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(full) + "\n");
    for (const l of H.report(reading)) console.log(l);
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead173Cmd.mjs read [--steps N]"); process.exitCode = 2; }
