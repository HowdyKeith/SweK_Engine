// WebGLEngine/tools/ship/headToHead138Cmd.mjs -- runs Round H138 (brain/HEAD_TO_HEAD.md): the visible crossing count.
//   node tools/ship/headToHead138Cmd.mjs read [--steps N]   (writes brain/rig-results/head-to-head138.json; --steps: a shorter smoke,
//                                                            written to head-to-head138-smoke.json)
// Path C runs on the CPU; path R needs WebGPU (SwiftShader will do; the adapter is recorded).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead138.mjs";
import * as H35 from "./headToHead135.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeBestForward } from "../../physics/learned/nedoNetSimd.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const at = args.indexOf("--steps"), steps = at >= 0 ? Number(args[at + 1]) : H.STEPS, SMOKE = steps !== H.STEPS;
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head138-smoke.json" : "head-to-head138.json");

async function read() {
    if (!(steps > 0)) { console.log("[h138] --steps needs a positive number"); exitCleanly(2); return; }
    const skip = headlessGpuSkipReason();
    if (skip) { console.log("[h138] no WebGPU here: " + skip); exitCleanly(1); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h138Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
    const resident = makeNedoResident(dev, { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage });
    const t0 = Date.now(), runs = [];
    for (const scene of H.SCENES) {
        const S = H35.sceneFor(scene), forward = makeBestForward(W, S.model.n, S.graph);
        for (const p of H.PATHS) for (const seed of H.SEEDS) {
            const r = await H.runOne(scene, p, seed, { forward, resident }, { steps });
            console.log(`[h138] ${scene} ${p} seed ${seed}: ${r.all} in all, ${r.inScope} in reach (old), ${r.visible} visible`);
            runs.push(r);
        }
    }
    const reading = { round: "H138", adapter: name, smoke: SMOKE, steps, runs };
    const full = { ...reading, checks: H.checks(reading), verdict: H.verdictOf(reading), seconds: (Date.now() - t0) / 1000 };
    fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(full, null, 1) + "\n");
    for (const l of H.report(reading)) console.log(l);
    console.log("[h138] wrote " + path.relative(ENG, OUT).replace(/\\/g, "/"));
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead138Cmd.mjs read [--steps N]"); process.exitCode = 2; }
