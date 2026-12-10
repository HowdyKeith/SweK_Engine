// WebGLEngine/tools/ship/headToHead111Cmd.mjs -- Round H111: the run (brain/HEAD_TO_HEAD.md, Round H111).
//
//   node tools/ship/headToHead111Cmd.mjs run       (writes brain/rig-results/head-to-head111.json; minutes on the CPU)
//   node tools/ship/headToHead111Cmd.mjs --from-json [file]
//
// Opens a GPU through node-webgpu, builds the DAT kernel (physics/learned/datWgsl.mjs) and runs headToHead111.mjs's three folded
// states; check 3 runs H109's identity and H109's gate in a child process.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead111.mjs";
import * as H9 from "./headToHead109.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ENG, "brain/rig-results/head-to-head111.json");
const args = process.argv.slice(2);

async function run() {
    const skip = headlessGpuSkipReason();
    if (skip) { console.log("NOT RUN: " + skip); exitCleanly(3); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h111Instance = inst;
    const adapter = await inst.requestAdapter(), dev = await adapter.requestDevice(), info = adapter.info || {};
    const dir = path.join(ENG, "physics/learned/nedo");
    const W = loadWeights(JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))));
    const gpu = makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }), kernel = (...a) => gpu.fractions(...a);
    const r = { adapter: [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed", states: [] };
    for (const sp of H.SPEEDS) { r.states.push(await H.stateRow(W, sp, kernel)); console.log(`  ${sp} m/s done`); }
    const g = spawnSync(process.execPath, [path.join(ENG, "tools/ship/headToHead109-selfcheck.mjs")], { encoding: "utf8", cwd: ENG });
    r.identity = { ...(await H9.identity(W, ENG)), gate: g.status === 0 && !/^  FAIL/m.test(g.stdout) };
    r.verdict = H.verdictOf(r);
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n");
    for (const l of H.report(r)) console.log(l);
    exitCleanly(0);
}

if (args[0] === "run") await run();
else if (args.includes("--from-json")) { const i = args.indexOf("--from-json"); for (const l of H.report(JSON.parse(fs.readFileSync(args[i + 1] || OUT, "utf8")))) console.log(l); }
else { console.log("usage: node tools/ship/headToHead111Cmd.mjs run | --from-json [file]"); process.exitCode = 2; }
