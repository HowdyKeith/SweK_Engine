// WebGLEngine/tools/ship/headToHead120Cmd.mjs -- Rounds H120 and H122: the run (brain/HEAD_TO_HEAD.md). Export-free on purpose.
//
//   node tools/ship/headToHead120Cmd.mjs run [--steps N] [--workers 4]   fixtures on this box's GPU, then one child per arm and k;
//                                                                         writes brain/rig-results/head-to-head120.json and -122.json
//   node tools/ship/headToHead120Cmd.mjs --from-json [120|122]            the report from a saved run
//   node tools/ship/headToHead120Cmd.mjs --arm ID --k K --to DIR [--steps N]   the child's mode: one arm, its trajectory to DIR
//
// The fixture comparison needs a GPU (node-webgpu, tools/ship/headlessGpu.mjs): on a box without one the run records
// no fixtures, and both rounds' check 3 reads red.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead120.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoGpu } from "../../physics/learned/nedoWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), self = fileURLToPath(import.meta.url);
const OUT = (r) => path.join(ENG, `brain/rig-results/head-to-head${r}.json`), H113 = path.join(ENG, "brain/rig-results/head-to-head113.json");
const args = process.argv.slice(2), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const steps = Number(val("--steps", H.STEPS)), SHORT = steps !== H.STEPS;
const DIR = path.join(ENG, "physics/learned/nedo");
const manifest = () => JSON.parse(fs.readFileSync(path.join(DIR, "nedo-2026-12-08.manifest.json"), "utf8"));
const bytes = () => new Uint8Array(fs.readFileSync(path.join(DIR, "nedo-2026-12-08.f32.bin")));
const weights = () => loadWeights(manifest(), bytes());
const h113 = () => JSON.parse(fs.readFileSync(H113, "utf8"));

async function child() {
    const id = val("--arm"), k = Number(val("--k")), dir = val("--to");
    const a = await H.runArm(id, k, weights(), { steps, onStep: (n) => { if ((n + 1) % 50 === 0) console.log(`  ${id}-${k}: step ${n + 1}`); } });
    fs.writeFileSync(path.join(dir, `${id}-${k}.bin`), Buffer.from(a.traj.buffer, a.traj.byteOffset, a.traj.byteLength));
    fs.writeFileSync(path.join(dir, `${id}-${k}.json`), JSON.stringify({ id, k, rows: a.rows, n3: a.n3, ms: a.ms, path: a.path }));
}

async function fixtures() {
    const skip = headlessGpuSkipReason();
    if (skip) return { adapter: null, fixtures: [], gpuNote: skip };
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h120Instance = inst;
    const adapter = await inst.requestAdapter(), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.device, info.description].filter(Boolean).join(" / ") || "unnamed (this box's default adapter)";
    const dev = await adapter.requestDevice();
    const gpu = makeNedoGpu(dev, { manifest: manifest(), bytes: bytes(), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
    const fx = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-fixtures.json"), "utf8"));
    const out = await H.fixtureCompare(fx, weights(), (i, p, g) => gpu.forward(i, p, g));
    gpu.destroy();
    return { adapter: name, fixtures: out };
}

async function run() {
    const fx = await fixtures();
    console.log(`[h120] adapter ${fx.adapter}; fixtures: ${fx.fixtures.map((f) => `${f.case} port ${f.port.toExponential(2)} F32ALL ${f.f32all.toExponential(2)} F32SS ${f.f32ss.toExponential(2)}${f.ssIdentical ? " identical" : ""}`).join("; ") || fx.gpuNote}`);
    const workers = Number(val("--workers", Math.max(1, Math.min(4, os.cpus().length)))), dir = fs.mkdtempSync(path.join(os.tmpdir(), "h120-"));
    const jobs = []; for (const k of [...H.ITERS].reverse()) for (const id of ["F32SS", "F32ALL", "BASE"]) jobs.push({ id, k });   // the slow arms first
    console.log(`[h120] ${jobs.length} arms, ${steps} steps, ${workers} at once, trajectories in ${dir}`);
    const t0 = Date.now();
    let next = 0, failed = 0;
    await Promise.all(Array.from({ length: workers }, async () => {
        while (next < jobs.length) {
            const j = jobs[next++];
            const code = await new Promise((res) => spawn(process.execPath, [self, "--arm", j.id, "--k", String(j.k), "--to", dir, "--steps", String(steps)], { stdio: ["ignore", "inherit", "inherit"] }).on("close", res));
            if (code !== 0) { failed++; console.log(`[h120] ${j.id}-${j.k} exited ${code}`); }
        }
    }));
    if (failed) { console.log(`[h120] ${failed} arm(s) failed; nothing written`); process.exit(1); }
    const load = (id, k) => { const m = JSON.parse(fs.readFileSync(path.join(dir, `${id}-${k}.json`), "utf8")), b = fs.readFileSync(path.join(dir, `${id}-${k}.bin`)); return { ...m, traj: new Float64Array(b.buffer, b.byteOffset, b.byteLength / 8) }; };
    const res = { steps, adapter: fx.adapter, fixtures: fx.fixtures, ks: {}, seconds: (Date.now() - t0) / 1000 };
    for (const k of H.ITERS) {
        const base = load("BASE", k); res.ks[k] = { arms: {} };
        for (const id of H.ARMS) { const a = id === "BASE" ? base : load(id, k); const { traj, ...rest } = a; res.ks[k].arms[id] = { ...rest, distance: H.distances(base, a) }; }
    }
    fs.rmSync(dir, { recursive: true, force: true });
    for (const r of [120, 122]) {
        const out = { round: r, ...res, report: H.report(res, h113(), r) };
        const file = SHORT ? OUT(r).replace(/\.json$/, "-short.json") : OUT(r);   // a short run never overwrites the round's file
        fs.writeFileSync(file, JSON.stringify(out) + "\n");
        for (const l of out.report) console.log(l);
    }
    process.exit(0);
}

if (args.includes("--arm")) await child();
else if (args[0] === "run") await run();
else if (args.includes("--from-json")) { const r = Number(val("--from-json")) === 122 ? 122 : 120; for (const l of H.report(JSON.parse(fs.readFileSync(OUT(r), "utf8")), h113(), r)) console.log(l); }
else { console.log("usage: node tools/ship/headToHead120Cmd.mjs run [--steps N] [--workers 4] | --from-json [120|122]"); process.exitCode = 2; }
