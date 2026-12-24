// WebGLEngine/tools/ship/headToHead143Cmd.mjs -- runs Round H143 (brain/HEAD_TO_HEAD.md) on this machine's GPU and CPU.
//   node tools/ship/headToHead143Cmd.mjs read [--allow-software] [--steps N]   (the rig runner's phase; writes brain/rig-results/head-to-head143.json)
// Fetches the FlyWire data as H142 does (outside the tree, hash-pinned). On a software adapter it measures nothing (H103's rule);
// --allow-software or --steps other than 10,000 is a smoke and writes head-to-head143-smoke.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead143.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const at = args.indexOf("--steps"), steps = at >= 0 ? Number(args[at + 1]) : H.STEPS, SMOKE = args.includes("--allow-software") || steps !== H.STEPS;
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head143-smoke.json" : "head-to-head143.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h143] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

async function read() {
    if (!(steps >= 1)) throw new Error("h143: --steps needs a positive number");
    const skip = headlessGpuSkipReason();
    if (skip) { write({ round: "H143", notRun: skip, smoke: SMOKE }); exitCleanly(0); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h143Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed", hw = H.adapterIsHardware(name);
    if (!hw && !SMOKE) { write({ round: "H143", notRun: `the adapter (${name}) is not hardware (H103's rule); nothing measured`, adapter: name }); exitCleanly(0); return; }
    let got, graph;
    try { got = await ensureData({ repoRoot: path.resolve(ENG, ".."), log: (l) => console.log(l) }); graph = await loadLocal(got); }
    catch (e) { write({ round: "H143", notRun: "the FlyWire data: " + e.message, smoke: SMOKE }); exitCleanly(0); return; }
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: adapter.limits.maxStorageBufferBindingSize, maxBufferSize: adapter.limits.maxBufferSize } });
    const card = await startCard(), t0 = Date.now(), reading = await H.readOn(dev, graph, { steps, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
    const full = { round: "H143", adapter: name, smoke: SMOKE, ...reading, card: await card.end() }, cks = H.checks(full, { adapterName: name, hardware: hw, data: { hashesOk: true, wholeCounts: true } });
    write({ ...full, checks: cks, verdict: H.verdictOf(full, cks), seconds: (Date.now() - t0) / 1000 });
    console.log(full.card.line);
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead143Cmd.mjs read [--allow-software] [--steps N]"); process.exitCode = 2; }
