// WebGLEngine/tools/ship/headToHead119Cmd.mjs -- Round H119: the run (brain/HEAD_TO_HEAD.md, Round H119). Export-free on purpose.
//
//   node tools/ship/headToHead119Cmd.mjs read [--allow-software] [--sides 21,41]   (the rig runner's phase; writes brain/rig-results/head-to-head119.json)
//   node tools/ship/headToHead119Cmd.mjs --from-json [file]                         (the report from a saved run)
//
// Opens a GPU through node-webgpu (tools/ship/headlessGpu.mjs). On an adapter that is not hardware it writes NOT RUN
// and measures nothing (H103's rule). --allow-software runs everything for a smoke on an emulated GPU and writes
// head-to-head119-smoke.json instead, marked smoke, never the round's result; --sides narrows a smoke's sheets.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead119.mjs";
import { weightsCheck } from "./headToHead97.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoGpu } from "../../physics/learned/nedoWgsl.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (k) => args.includes(k), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SMOKE = flag("--allow-software");
const SIDES = SMOKE && val("--sides") ? val("--sides").split(",").map(Number) : H.SIDES;
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head119-smoke.json" : "head-to-head119.json");

function write(r) {
    r.report = H.report(r);
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n");
    for (const l of r.report) console.log(l);
    console.log(`[h119] written ${path.relative(ENG, OUT).replace(/\\/g, "/")}`);
}

async function read() {
    const skip = headlessGpuSkipReason();
    if (skip) { write({ adapter: null, notRun: skip, smoke: SMOKE }); exitCleanly(0); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h119Instance = inst;   // a node-webgpu instance that is collected takes its device with it
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" });
    const info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    const r = { adapter: name, smoke: SMOKE, sides: SIDES, reps: H.REPS, warmup: H.WARMUP };
    if (!H.adapterIsHardware(name) && !SMOKE) { write(r); exitCleanly(0); return; }
    const lim = adapter.limits || {};
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: lim.maxStorageBufferBindingSize, maxBufferSize: lim.maxBufferSize } });
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
    r.weights = weightsCheck(manifest, bytes);
    const fixtures = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-fixtures.json"), "utf8"));
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const g1 = makeNedoGpu(dev, o), gw = makeNedoGpuWide(dev, o);
    const one = (i, p, g) => g1.forward(i, p, g), wide = (i, p, g) => gw.forward(i, p, g);
    r.identity = await H.identity(fixtures, one, wide, SIDES);
    console.log(`[h119] identity: ${r.identity.filter((c) => c.identical).length} of ${r.identity.length} bit-identical`);
    r.timing = [];
    const card = await startCard();
    for (const s of SIDES) { r.timing.push(await H.timingAt(W, one, wide, s)); console.log(`[h119] timed ${s}x${s}`); }
    r.card = await card.end();
    write(r);
    console.log(r.card.line);
    exitCleanly(0);
}

if (args[0] === "read") await read();
else if (flag("--from-json")) { const r = JSON.parse(fs.readFileSync(val("--from-json") || OUT, "utf8")); for (const l of H.report(r)) console.log(l); }
else { console.log("usage: node tools/ship/headToHead119Cmd.mjs read [--allow-software] [--sides 21,41] | --from-json [file]"); process.exitCode = 2; }
