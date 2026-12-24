// WebGLEngine/tools/ship/headToHead136Cmd.mjs -- runs Round H136 (brain/HEAD_TO_HEAD.md): H135 re-graded against the lab's per-iteration path.
//   node tools/ship/headToHead136Cmd.mjs read [--steps N]   (writes brain/rig-results/head-to-head136.json; --steps: a shorter smoke,
//                                                            written to head-to-head136-smoke.json)
// An agreement round, so it runs on any adapter, SwiftShader included; the adapter is recorded.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead136.mjs";
import * as H35 from "./headToHead135.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const at = args.indexOf("--steps"), steps = at >= 0 ? Number(args[at + 1]) : H.STEPS, SMOKE = steps !== H.STEPS;
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head136-smoke.json" : "head-to-head136.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h136] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

async function read() {
    if (!(steps > 0)) throw new Error("h136: --steps needs a positive number");
    const skip = headlessGpuSkipReason();
    if (skip) { console.log("[h136] no WebGPU here: " + skip); exitCleanly(1); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h136Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin")));
    loadWeights(manifest, bytes);   // refuses weights that do not match their manifest
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const wide = makeNedoGpuWide(dev, o), arms = { network: (i, p, g) => wide.forward(i, p, g), resident: makeNedoResident(dev, o), dat: makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }) };
    const card = await startCard(), t0 = Date.now(), scenes = {};
    for (const s of H.SCENES) {
        const paired = await H.runPaired(s, arms, { steps, onStep: (r) => { if (r.step % 25 === 0) console.log(`[h136] ${s} paired ${r.step}: diff ${r.diff.toExponential(2)}, ${r.pairs} pairs, ${r.halts} halts`); } });
        const free = [];
        for (const seed of H.SEEDS) for (const arm of ["R", "W"]) {
            const f = await H.runFree(s, arm, seed, arms, { steps });
            console.log(`[h136] ${s} free ${arm} seed ${seed}: ${f.inScope} crossings in reach (${f.all} in all)`);
            free.push(f);
        }
        scenes[s] = { paired: H35.summarise(paired, []), free };
    }
    const reading = { round: "H136", adapter: name, smoke: SMOKE, steps, scenes, card: await card.end() };
    write({ ...reading, checks: H.checks(reading), verdict: H.verdictOf(reading), seconds: (Date.now() - t0) / 1000 });
    console.log(reading.card.line);
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead136Cmd.mjs read [--steps N]"); process.exitCode = 2; }
