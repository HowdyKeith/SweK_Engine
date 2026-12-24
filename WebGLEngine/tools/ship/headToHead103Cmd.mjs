// WebGLEngine/tools/ship/headToHead103Cmd.mjs -- Round H103: the run (brain/HEAD_TO_HEAD.md, Round H103).
//
//   node tools/ship/headToHead103Cmd.mjs read [--allow-software]     (the rig runner's phase; writes brain/rig-results/head-to-head103.json)
//   node tools/ship/headToHead103Cmd.mjs --from-json [file]          (the report from a saved run)
//
// Opens a GPU through node-webgpu (tools/ship/headlessGpu.mjs). On an adapter that is not hardware it writes NOT RUN
// and measures nothing (H103 §2). --allow-software runs everything anyway for a smoke on an emulated GPU and writes
// head-to-head103-smoke.json instead, marked smoke, which is never the round's result.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead103.mjs";
import * as H98 from "./headToHead98.mjs";
import { weightsCheck } from "./headToHead97.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoGpu } from "../../physics/learned/nedoWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (k) => args.includes(k), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SMOKE = flag("--allow-software");
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head103-smoke.json" : "head-to-head103.json");

function write(r) {
    r.report = H.report(r);
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n");
    for (const l of r.report) console.log(l);
    console.log(`[h103] written ${path.relative(ENG, OUT).replace(/\\/g, "/")}`);
}

async function read() {
    const skip = headlessGpuSkipReason();
    if (skip) { write({ adapter: null, notRun: skip, smoke: SMOKE }); exitCleanly(0); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h103Instance = inst;   // a node-webgpu instance that is collected takes its device with it
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" });
    const info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    const r = { adapter: name, smoke: SMOKE, sides: H.SIDES, reps: H.REPS, warmup: H.WARMUP };
    if (!H.adapterIsHardware(name) && !SMOKE) { write(r); exitCleanly(0); return; }
    const dev = await adapter.requestDevice();
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
    r.weights = weightsCheck(manifest, bytes);
    const fixtures = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-fixtures.json"), "utf8"));
    const gpu = makeNedoGpu(dev, { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
    const network = (i, p, g) => gpu.forward(i, p, g);
    r.forward = await H98.forwardCompare(fixtures, W, network);
    r.solver = await H98.solverCompare(fixtures, W, network);
    r.timing = [];
    const card = await startCard();
    for (const s of H.SIDES) { r.timing.push(await H.timingAt(W, network, s)); console.log(`[h103] timed ${s}x${s}`); }
    r.card = await card.end();
    write(r);
    console.log(r.card.line);
    exitCleanly(0);
}

if (args[0] === "read") await read();
else if (flag("--from-json")) { const r = JSON.parse(fs.readFileSync(val("--from-json") || OUT, "utf8")); for (const l of H.report(r)) console.log(l); }
else { console.log("usage: node tools/ship/headToHead103Cmd.mjs read [--allow-software] | --from-json [file]"); process.exitCode = 2; }
