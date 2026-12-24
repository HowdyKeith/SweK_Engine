// WebGLEngine/tools/ship/headToHead189Cmd.mjs -- runs Round H189 (brain/HEAD_TO_HEAD.md) on this box's GPU; no exports.
//   node tools/ship/headToHead189Cmd.mjs read [--allow-software [--seconds N] [--settle N] [--pairs N] [--only "HANG 5"]]
// Writes brain/rig-results/head-to-head189.json. On a software adapter it measures nothing; --allow-software rehearses and writes nothing.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead189.mjs";
import { READ_ARGS, parseRead } from "./headToHead185.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && SMOKE ? args[i + 1] : d; };
const write = (r) => {
    for (const l of H.report(r)) console.log("[h189] " + l);
    if (SMOKE) return;
    const out = path.join(ENG, "brain/rig-results/head-to-head189.json"); fs.mkdirSync(path.dirname(out), { recursive: true });
    // one run's readings to a line: 60,000 numbers a line each would be no easier to read
    fs.writeFileSync(out, JSON.stringify(r, (k, v) => (k === "same" ? undefined : k === "raw" ? JSON.stringify(v) : v), 1));
};
const ask = (list, parse) => new Promise((yes) => { execFile("nvidia-smi", [...list], { timeout: 4000, windowsHide: true }, (e, so) => yes(e ? null : parse(so))); });
async function read() {
    const skip = headlessGpuSkipReason(); if (skip) { write({ round: "H189", adapter: null, notRun: skip }); return exitCleanly(0); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h189Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {}, name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!adapterIsHardware(name) && !SMOKE) { write({ round: "H189", adapter: name }); return exitCleanly(0); }
    const stampable = !!(adapter.features && adapter.features.has("timestamp-query")), dev = await adapter.requestDevice(stampable ? { requiredFeatures: ["timestamp-query"] } : {});
    const more = await ask(H.READ_MORE, H.parseMore), clock = more || await ask(READ_ARGS, parseRead);
    if (!SMOKE && (!stampable || !clock)) { write({ round: "H189", adapter: name, notRun: stampable ? "nvidia-smi does not answer, and every part but one reads the clock" : "the adapter offers no timestamp-query, and every part reads the pass" }); return exitCleanly(0); }
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const o = { manifest, bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const T = makeNedoGpuTiled(dev, o), card = await startCard(), t0 = Date.now(), say = (m) => console.log(`[h189] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${m}`);
    const parts = { stampable, networks: { tiled: (i, p, g) => T.forward(i, p, g) }, residents: { new: makeNedoResident(dev, { ...o, network: "tiled", edgeForm: "cross" }), old: null } };
    const io = { now: () => performance.now(), sleep: (ms) => new Promise((f) => setTimeout(f, ms)), read: more ? () => ask(H.READ_MORE, H.parseMore) : () => ask(READ_ARGS, parseRead) };
    const r = { round: "H189", adapter: name, smoke: SMOKE, clock: !!clock, reasons: !!more, cells: {} }, only = opt("--only", null), seconds = opt("--seconds", null);
    const how = SMOKE ? { settle: Number(opt("--settle", 0)), pairs: Number(opt("--pairs", 1)), seconds: seconds === null ? null : Number(seconds), sameAt: 2 } : {};
    say(`clock ${clock ? JSON.stringify(clock) : "not readable"}`);
    for (const [i, c] of H.CELLS.entries()) if (!only || only.split(",").includes(c.key)) r.cells[c.key] = await H.runCell(i, parts, io, { ...how, say });
    r.seconds = (Date.now() - t0) / 1000; r.card = await card.end(); console.log(r.card.line); if (!SMOKE) { r.checks = H.checks(r); r.tally = H.tally(r); r.parts = H.partsOf(r); r.verdict = H.verdictOf(r); } write(r); exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead189Cmd.mjs read [--allow-software [--seconds N] [--settle N] [--pairs N] [--only \"HANG 5\"]]"); process.exit(2); }
