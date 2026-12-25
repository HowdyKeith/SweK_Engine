// WebGLEngine/tools/ship/headToHead141Cmd.mjs -- runs Round H141 (brain/HEAD_TO_HEAD.md) on this box's GPU.
//   node tools/ship/headToHead141Cmd.mjs read [--allow-software]   (the rig runner's phase; writes brain/rig-results/head-to-head141.json)
// On a software adapter it writes the adapter's name and measures nothing (H103's rule); --allow-software runs a small
// smoke (20,000 neurons, 1 million connections) and writes head-to-head141-smoke.json instead.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead141.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head141-smoke.json" : "head-to-head141.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h141] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

async function read() {
    const skip = headlessGpuSkipReason();
    if (skip) { write({ round: "H141", adapter: null, notRun: skip, smoke: SMOKE }); exitCleanly(0); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h141Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed", hw = H.adapterIsHardware(name);
    if (!hw && !SMOKE) { write({ round: "H141", adapter: name, smoke: false }); exitCleanly(0); return; }
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: adapter.limits.maxStorageBufferBindingSize, maxBufferSize: adapter.limits.maxBufferSize } });
    const card = await startCard(), t0 = Date.now();
    const reading = await H.readOn(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ...(SMOKE ? { size: { n: 20000, E: 1000000, seed: 1 }, warm: 36, timed: 180 } : {}) });
    const full = { round: "H141", adapter: name, smoke: SMOKE, ...reading, card: await card.end() }, cks = H.checks(full, name, hw);
    write({ ...full, checks: cks, verdict: H.verdictOf(full, cks), seconds: (Date.now() - t0) / 1000 });
    console.log(full.card.line);
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead141Cmd.mjs read [--allow-software]"); process.exitCode = 2; }
