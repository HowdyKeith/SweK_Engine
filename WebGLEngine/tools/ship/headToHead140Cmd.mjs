// WebGLEngine/tools/ship/headToHead140Cmd.mjs -- runs Round H140 (brain/HEAD_TO_HEAD.md) on this box's GPU.
//   node tools/ship/headToHead140Cmd.mjs read [--allow-software] [--timed N]   (the rig runner's phase; writes brain/rig-results/head-to-head140.json)
// On a software adapter it writes the adapter's name and measures nothing (H103's rule); --allow-software (or --timed
// other than 60) runs a smoke and writes head-to-head140-smoke.json instead.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead140.mjs";
import * as H25 from "./headToHead125.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { makeNedoGpuFused } from "../../physics/learned/nedoWgslFused.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const at = args.indexOf("--timed"), timed = at >= 0 ? Number(args[at + 1]) : H.TIMED, SMOKE = args.includes("--allow-software") || timed !== H.TIMED;
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head140-smoke.json" : "head-to-head140.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h140] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

async function read() {
    if (!(timed > 0)) throw new Error("h140: --timed needs a positive number");
    const skip = headlessGpuSkipReason();
    if (skip) { write({ round: "H140", adapter: null, notRun: skip, smoke: SMOKE }); exitCleanly(0); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h140Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!H.adapterIsHardware(name) && !SMOKE) { write({ round: "H140", adapter: name, smoke: false }); exitCleanly(0); return; }
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), weights = loadWeights(manifest, bytes);
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const wide = makeNedoGpuWide(dev, o), fused = makeNedoGpuFused(dev, o);
    const arms = { resident: makeNedoResident(dev, o), wide: (i, p, g) => wide.forward(i, p, g), fused: (i, p, g) => fused.forward(i, p, g), weights };
    const t0 = Date.now(), reps = SMOKE ? Math.min(3, timed) : H25.REPS;
    const card = await startCard(), reading = await H.readOn(arms, { timed, warm: SMOKE ? 1 : H.WARMUP, h125: (a) => H25.timingAt(a, H.SHEET.side, H.SHEET.iterations, reps, SMOKE ? 1 : H25.WARMUP) });
    const full = { round: "H140", adapter: name, smoke: SMOKE, ...reading, card: await card.end() };
    write({ ...full, checks: H.checks(full, name), verdict: H.verdictOf(full), seconds: (Date.now() - t0) / 1000 });
    console.log(full.card.line);
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead140Cmd.mjs read [--allow-software] [--timed N]"); process.exitCode = 2; }
