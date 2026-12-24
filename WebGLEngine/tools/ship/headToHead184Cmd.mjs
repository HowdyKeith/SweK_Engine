// WebGLEngine/tools/ship/headToHead184Cmd.mjs -- runs Round H184 (brain/HEAD_TO_HEAD.md) on this box's GPU.
//   node tools/ship/headToHead184Cmd.mjs read [--allow-software [--steps N] [--only "HANG 5,..."] [--mixes "ALONE,LAB"] [--load N]]
// Writes brain/rig-results/head-to-head184.json. On a software adapter it names the adapter and measures nothing (H103's rule);
// --allow-software prints a rehearsal, which --steps, --only, --mixes and --load may shorten, and writes nothing.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead184.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && SMOKE ? args[i + 1] : d; };
const steps = Number(opt("--steps", 0)), only = opt("--only", null), mixes = opt("--mixes", null), loadS = Number(opt("--load", 0));
const wantCell = (k) => !only || only.split(",").includes(k), wantMix = (k) => !mixes || mixes.split(",").includes(k);
const write = (r) => {
    for (const l of H.report(r)) console.log("[h184] " + l);
    if (SMOKE) return;
    const out = path.join(ENG, "brain/rig-results/head-to-head184.json");
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify(r, (k, v) => (k === "xs" ? undefined : v), 1));
};

async function read() {
    const skip = headlessGpuSkipReason();
    if (skip) { write({ round: "H184", adapter: null, notRun: skip }); return exitCleanly(0); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h184Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!adapterIsHardware(name) && !SMOKE) { write({ round: "H184", adapter: name }); return exitCleanly(0); }
    const stampable = !!(adapter.features && adapter.features.has && adapter.features.has("timestamp-query"));
    const dev = await adapter.requestDevice(stampable ? { requiredFeatures: ["timestamp-query"] } : {});
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const o = { manifest, bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const T = makeNedoGpuTiled(dev, o);
    // one module per edge form: "cross" is H182's and the lab's, "gram" is what H181 and H179 ran
    const parts = { networks: { tiled: (i, p, g) => T.forward(i, p, g) },
                    residents: { cross: makeNedoResident(dev, { ...o, network: "tiled", edgeForm: "cross" }), gram: makeNedoResident(dev, { ...o, network: "tiled", edgeForm: "gram" }) } };
    const card = await startCard(), t0 = Date.now(), say = (m) => console.log(`[h184] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${m}`);
    const r = { round: "H184", adapter: name, smoke: SMOKE, stampable, cells: {} };
    const run = steps ? { steps, keep: Math.min(H.HALF, steps) } : {};
    const cells = H.CELLS.filter((c) => wantCell(c.key));
    const before = H.MIX_IDS.filter((id) => !H.MIXES[id].afterLoad && wantMix(id)), after = H.MIX_IDS.filter((id) => H.MIXES[id].afterLoad && wantMix(id));
    for (const c of cells) {
        r.cells[c.key] = { mixes: {} };
        for (const id of before) { r.cells[c.key].mixes[id] = await H.runMix(c, id, parts, { ...run, stamp: stampable }); say(`${c.key} ${id} done`); }
        if (wantMix("ALONE")) { r.cells[c.key].plainStamp = await H.runMix(c, "ALONE", parts, { ...run, stamp: false }); say(`${c.key} ALONE unstamped done`); }
    }
    if (after.length) {
        r.load = await H.load(H.CELLS[0], parts, loadS ? { seconds: loadS } : {});
        say(`load phase ${r.load.seconds.toFixed(0)} s, ${r.load.steps} steps`);
        for (const c of cells) for (const id of after) { r.cells[c.key].mixes[id] = await H.runMix(c, id, parts, { ...run, stamp: stampable }); say(`${c.key} ${id} done`); }
    }
    r.seconds = (Date.now() - t0) / 1000; r.card = await card.end(); console.log(r.card.line);
    r.checks = H.checks(r); r.parts = H.partsOf(r); r.verdict = H.verdictOf(r);
    write(r);
    for (const k of Object.keys(parts.residents)) parts.residents[k].destroy();
    exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead184Cmd.mjs read [--allow-software [--steps N] [--only \"HANG 5\"] [--mixes \"ALONE,LAB\"] [--load N]]"); process.exit(2); }
