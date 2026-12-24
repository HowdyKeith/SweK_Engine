// WebGLEngine/tools/ship/headToHead133Cmd.mjs -- runs Round H133 (brain/HEAD_TO_HEAD.md) on this box's GPU.
//   node tools/ship/headToHead133Cmd.mjs read [--allow-software]   (the rig runner's phase; writes brain/rig-results/head-to-head133.json)
// On a software adapter it writes the adapter's name and measures nothing (H103's rule); --allow-software runs the
// whole reading for a smoke and writes head-to-head133-smoke.json instead.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead133.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head133-smoke.json" : "head-to-head133.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h133] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

async function read() {
    const skip = headlessGpuSkipReason();
    if (skip) { write({ round: "H133", adapter: null, notRun: skip, smoke: SMOKE }); exitCleanly(0); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h133Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!H.adapterIsHardware(name) && !SMOKE) { write({ round: "H133", adapter: name, smoke: false }); exitCleanly(0); return; }
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const card = await startCard(), t0 = Date.now(), reading = await H.readOn(dev, G, ENG), after = await card.end();
    write({ round: "H133", adapter: name, smoke: SMOKE, ...reading, checks: H.checks(reading, name), verdict: H.verdictOf(reading), seconds: (Date.now() - t0) / 1000, card: after });
    console.log(after.line);
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead133Cmd.mjs read [--allow-software]"); process.exitCode = 2; }
