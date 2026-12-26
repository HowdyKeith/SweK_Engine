// WebGLEngine/tools/ship/headToHead182Cmd.mjs -- runs Round H182 (brain/HEAD_TO_HEAD.md) on this box's GPU.
//   node tools/ship/headToHead182Cmd.mjs read [--allow-software [--steps N] [--only landings,paired-DRAPE,forms-FOLD,...]]
// Writes brain/rig-results/head-to-head182.json. On a software adapter it names the adapter and measures nothing (H103's rule);
// --allow-software prints a smoke, which --steps and --only may shorten, and writes nothing.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead182.mjs";
import * as H179 from "./headToHead179.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { makePairCheck } from "../../physics/learned/clothPairsWgsl.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), SMOKE = args.includes("--allow-software");
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && SMOKE ? args[i + 1] : d; }, steps = Number(opt("--steps", 0)), only = opt("--only", null), wants = (k) => !only || only.split(",").includes(k);
const write = (r) => { for (const l of H.report(r)) console.log("[h182] " + l); if (SMOKE) return; const out = path.join(ENG, "brain/rig-results/head-to-head182.json"); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r, null, 1) + "\n"); };

async function read() {
    const skip = headlessGpuSkipReason();
    if (skip) { write({ round: "H182", adapter: null, notRun: skip }); return exitCleanly(0); }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h182Instance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    if (!adapterIsHardware(name) && !SMOKE) { write({ round: "H182", adapter: name }); return exitCleanly(0); }
    const dev = await adapter.requestDevice(), dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const o = { manifest, bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage }, T = makeNedoGpuTiled(dev, o);
    const buf = { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }, networks = { tiled: (i, p, g) => T.forward(i, p, g) }, dat = makeDatGpu(dev, buf);
    const parts = { ...Object.fromEntries(H.FORMS.map((edgeForm) => [edgeForm, { networks, dat, residents: { tiled: makeNedoResident(dev, { ...o, network: "tiled", edgeForm }) } }])), force: Object.fromEntries(H.FORMS.map((edgeForm) => [edgeForm, makePairCheck(dev, { ...buf, edgeForm })])) };
    const card = await startCard(), t0 = Date.now(), say = (m) => console.log(`[h182] ${((Date.now() - t0) / 1000).toFixed(0)} s: ${m}`), r = { round: "H182", adapter: name, smoke: SMOKE, landings: {}, paired: {}, forms: {} }, o2 = steps ? { steps } : {};
    if (wants("landings")) for (const l of H.LANDINGS) { r.landings[l.key] = await H.runLanding(l, parts, o2); say("landing " + l.key + " done"); }
    for (const s of H179.SHEETS) if (wants("paired-" + s)) { r.paired[s] = await H179.runPaired(s, parts.cross, o2); say("paired " + s + " done"); }
    for (const s of H.TIMED) if (wants("forms-" + s)) { r.forms[s] = await H.runForms(s, parts, o2); say("forms " + s + " done"); }
    r.seconds = (Date.now() - t0) / 1000; r.card = await card.end(); console.log(r.card.line); r.checks = H.checks(r); r.moves = H.moves(r); r.verdict = H.verdictOf(r); write(r); exitCleanly(0);
}
if (args[0] === "read") await read();
else { console.log("usage: node tools/ship/headToHead182Cmd.mjs read [--allow-software [--steps N] [--only landings,paired-DRAPE,forms-FOLD,...]]"); process.exitCode = 2; }
