// WebGLEngine/tools/ship/headToHead109Cmd.mjs -- Round H109: the run (brain/HEAD_TO_HEAD.md, Round H109).
//
//   node tools/ship/headToHead109Cmd.mjs run [--state-steps N]   (writes brain/rig-results/head-to-head109.json)
//   node tools/ship/headToHead109Cmd.mjs --from-json [file]      (the report from a saved run)
//
// Opens a GPU through node-webgpu (tools/ship/headlessGpu.mjs), builds the DAT kernel (physics/learned/datWgsl.mjs)
// and grades it by headToHead109.mjs's four checks. The third folded state is FOLD after 250 steps of NeDO with
// self-contact (H107's arm), which takes minutes on the CPU.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead109.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ENG, "brain/rig-results/head-to-head109.json");
const args = process.argv.slice(2);
const flag = (k) => args.includes(k), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };

async function run() {
    const stateSteps = +val("--state-steps", 250);
    const skip = headlessGpuSkipReason();
    if (skip) { console.log("NOT RUN: " + skip); exitCleanly(3); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h109Instance = inst;   // a node-webgpu instance that is collected takes its device with it
    const adapter = await inst.requestAdapter(), dev = await adapter.requestDevice(), info = adapter.info || {};
    const dir = path.join(ENG, "physics/learned/nedo");
    const W = loadWeights(JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))));
    const FX = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-contact-solver-fixtures.json"), "utf8"));
    const gpu = makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }), fractions = (...a) => gpu.fractions(...a);
    const r = { adapter: [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed", stateSteps };
    r.nedo = await H.nedoCases(FX, fractions);
    r.states = [];
    for (const sp of [3, 0.5]) r.states.push({ state: `folded at ${sp} m/s`, ...(await H.agreement(H.foldedState(sp), fractions)) });
    r.states.push({ state: `FOLD after ${stateSteps} NeDO-SC steps`, ...(await H.agreement(H.runState(W, stateSteps), fractions)) });
    r.solver = await H.solverAgreement(W, { fractions });
    r.floor = await H.roundingFloor(W);
    r.identity = await H.identity(W, ENG);
    const card = await startCard();
    r.timing = await H.timing(fractions);
    r.card = await card.end();
    r.verdict = H.verdictOf(r).line;
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n");
    for (const l of H.report(r)) console.log(l);
    console.log(r.card.line);
    exitCleanly(0);
}

if (args[0] === "run") await run();
else if (flag("--from-json")) { const r = JSON.parse(fs.readFileSync(val("--from-json") || OUT, "utf8")); for (const l of H.report(r)) console.log(l); }
else { console.log("usage: node tools/ship/headToHead109Cmd.mjs run [--state-steps N] | --from-json [file]"); process.exitCode = 2; }
