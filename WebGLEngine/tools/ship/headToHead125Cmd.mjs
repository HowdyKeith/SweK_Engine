// WebGLEngine/tools/ship/headToHead125Cmd.mjs -- Round H125: the run (brain/HEAD_TO_HEAD.md, Round H125). Export-free on purpose.
//
//   node tools/ship/headToHead125Cmd.mjs read [--allow-software] [--sides 21] [--reps N]   (the rig runner's phase; writes brain/rig-results/head-to-head125.json)
//   node tools/ship/headToHead125Cmd.mjs --from-json [file]
//
// Opens a GPU through node-webgpu (tools/ship/headlessGpu.mjs). On an adapter that is not hardware it writes NOT RUN and
// measures nothing (H103's rule). --allow-software runs everything for a smoke on an emulated GPU and writes
// head-to-head125-smoke.json, marked smoke, never the round's result; --sides and --reps narrow a smoke.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead125.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (k) => args.includes(k), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SMOKE = flag("--allow-software");
const SIDES = SMOKE && val("--sides") ? val("--sides").split(",").map(Number) : H.SIDES;
const REPS = SMOKE && val("--reps") ? +val("--reps") : H.REPS;
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head125-smoke.json" : "head-to-head125.json");

function write(r) {
    r.report = H.report(r);
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n");
    for (const l of r.report) console.log(l);
    console.log(`[h125] written ${path.relative(ENG, OUT).replace(/\\/g, "/")}`);
}

async function read() {
    const skip = headlessGpuSkipReason();
    if (skip) { write({ adapter: null, notRun: skip, smoke: SMOKE }); exitCleanly(0); return; }
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h125Instance = inst;   // a node-webgpu instance that is collected takes its device with it
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" });
    const info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    const r = { adapter: name, smoke: SMOKE, sides: SIDES, reps: REPS, warmup: H.WARMUP };
    if (!H.adapterIsHardware(name) && !SMOKE) { write(r); exitCleanly(0); return; }
    const lim = adapter.limits || {};
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: lim.maxStorageBufferBindingSize, maxBufferSize: lim.maxBufferSize, maxStorageBuffersPerShaderStage: 8 } });
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const R = makeNedoResident(dev, o), gw = makeNedoGpuWide(dev, o), bind = (m, g) => R.bind(m, g);
    console.log("[h125] the contact fixture: DRAPE to step 20 on H101's reference");
    r.gradient = await H.gradientAgreement(bind, [...H.pinnedCases(), H.contactCase()]);
    console.log(`[h125] gradient: largest ${Math.max(...r.gradient.map((c) => c.rel)).toExponential(2)} of the largest component`);
    r.steps = await H.stepAgreement(bind, W);
    console.log(`[h125] steps: largest ${Math.max(...r.steps.flatMap((s) => s.maxDiff)).toExponential(2)} m`);
    r.timing = [];
    const card = await startCard();
    for (const s of SIDES) for (const k of H.ITERS) {
        r.timing.push(await H.timingAt({ bind, network: (i, p, g) => gw.forward(i, p, g), W }, s, k, REPS));
        console.log(`[h125] timed ${s}x${s} at ${k}`);
    }
    r.card = await card.end();
    write(r);
    console.log(r.card.line);
    exitCleanly(0);
}

const MAIN = !!process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) { /* imported by a gate: nothing runs */ }
else if (args[0] === "read") await read();
else if (args[0] === "--from-json") { for (const l of H.report(JSON.parse(fs.readFileSync(args[1] || OUT, "utf8")))) console.log(l); }
else { console.log("usage: node tools/ship/headToHead125Cmd.mjs read [--allow-software] [--sides 21] [--reps N] | --from-json [file]"); process.exitCode = 2; }
