// WebGLEngine/tools/ship/headToHead185Cmd.mjs -- runs Round H185 (brain/HEAD_TO_HEAD.md) on this box's GPU.
//   node tools/ship/headToHead185Cmd.mjs read [--allow-software [--seconds N] [--settle N] [--only "HANG 5"] [--mixes "BUSY,GAP30"]]
// Writes brain/rig-results/head-to-head185.json. On a software adapter it measures nothing; --allow-software rehearses and writes nothing.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile, execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as H from "./headToHead185.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), LEARNED = path.join(ENG, "physics/learned"), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && SMOKE ? args[i + 1] : d; };
const seconds = Number(opt("--seconds", H.RUN_S)), settle = Number(opt("--settle", H.SETTLE_S)), only = opt("--only", null), mixes = opt("--mixes", null);
const write = (r) => {
    for (const l of H.report(r)) console.log("[h185] " + l);
    if (SMOKE) return;
    const out = path.join(ENG, "brain/rig-results/head-to-head185.json"); fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify(r, (k, v) => (k === "same" ? undefined : v), 1));
};
const readClock = () => new Promise((yes) => { execFile("nvidia-smi", [...H.READ_ARGS], { timeout: 4000, windowsHide: true }, (e, so) => yes(e ? null : H.parseRead(so))); });
async function oldResident() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "h185-old-"));
    try {
        const src = H.oldSources((f) => execFileSync("git", ["show", `${H.OLD_COMMIT}:WebGLEngine/physics/learned/${f}`], { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 26 }), (p) => pathToFileURL(path.resolve(LEARNED, p)).href);
        for (const [f, s] of Object.entries(src)) fs.writeFileSync(path.join(dir, f), s);
        return (await import(pathToFileURL(path.join(dir, "nedoResident.mjs")).href)).makeNedoResident;
    } catch (e) { console.log("[h185] the older files could not be read: " + String(e.message).split("\n")[0]); return null; } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
async function read() {
    const skip = headlessGpuSkipReason(); if (skip) { write({ round: "H185", adapter: null, notRun: skip }); return exitCleanly(0); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h185Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {}, name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!adapterIsHardware(name) && !SMOKE) { write({ round: "H185", adapter: name }); return exitCleanly(0); }
    const stampable = !!(adapter.features && adapter.features.has("timestamp-query")), dev = await adapter.requestDevice(stampable ? { requiredFeatures: ["timestamp-query"] } : {});
    if (!stampable && !SMOKE) { write({ round: "H185", adapter: name, notRun: "the adapter offers no timestamp-query, and every part but one reads the GPU's clock" }); return exitCleanly(0); }
    const dir = path.join(LEARNED, "nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const o = { manifest, bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const T = makeNedoGpuTiled(dev, o), makeOld = await oldResident(), clock = await readClock(), card = await startCard(), t0 = Date.now(), say = (m) => console.log(`[h185] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${m}`);
    const parts = { stampable, networks: { tiled: (i, p, g) => T.forward(i, p, g) }, residents: { new: makeNedoResident(dev, { ...o, network: "tiled", edgeForm: "cross" }), old: makeOld && makeOld(dev, { ...o, network: "tiled", edgeForm: "gram" }) } };
    const io = { now: () => performance.now(), sleep: (ms) => new Promise((f) => setTimeout(f, ms)), read: readClock }, r = { round: "H185", adapter: name, smoke: SMOKE, clock: !!clock, old: !!makeOld, cells: {} };
    say(`clock ${clock ? JSON.stringify(clock) : "not readable"}, older tree ${makeOld ? "loaded" : "missing"}`);
    for (const [i, c] of H.CELLS.entries()) {
        if (only && !only.split(",").includes(c.key)) continue;
        r.cells[c.key] = {};
        for (const m of H.orderOf(i)) {
            if ((H.MIXES[m].old && !makeOld) || (mixes && !mixes.split(",").includes(m))) continue;
            if (settle > 0) await H.runMix(c, "BUSYQ", parts, io, { seconds: settle });
            const d = r.cells[c.key][m] = H.digest(await H.runMix(c, m, parts, io, { seconds, ...(SMOKE ? { sameAt: 2 } : {}) }), { seconds, tail: Math.min(H.TAIL_S, seconds) });
            say(`${c.key} ${m}: ${d.steps} steps, pass ${d.gpu && d.gpu.toFixed(2)} ms`);
        }
    }
    r.seconds = (Date.now() - t0) / 1000; r.card = await card.end(); console.log(r.card.line); r.checks = H.checks(r); r.parts = H.partsOf(r); r.verdict = H.verdictOf(r); write(r); exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead185Cmd.mjs read [--allow-software [--seconds N] [--settle N] [--only \"HANG 5\"] [--mixes \"BUSY,GAP30\"]]"); process.exit(2); }
