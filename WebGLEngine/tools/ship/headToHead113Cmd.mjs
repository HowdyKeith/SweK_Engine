// WebGLEngine/tools/ship/headToHead113Cmd.mjs -- Round H113: the run (brain/HEAD_TO_HEAD.md, Round H113).
//
//   node tools/ship/headToHead113Cmd.mjs run [--steps N]   (writes brain/rig-results/head-to-head113.json; tens of minutes)
//   node tools/ship/headToHead113Cmd.mjs --from-json [file]
//
// Precondition first: headToHead109-selfcheck.mjs (the WGSL DAT against the port on this adapter) in a child process;
// not green, or no adapter, and the round is NOT RUN. Then the WGSL network and WGSL DAT on one device, FOLD at 5 and 20.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead113.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoGpu } from "../../physics/learned/nedoWgsl.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ENG, "brain/rig-results/head-to-head113.json");
const args = process.argv.slice(2);

async function run() {
    const skip = headlessGpuSkipReason();
    if (skip) { console.log("H113: NOT RUN -- " + skip); exitCleanly(3); }
    const g = spawnSync(process.execPath, [path.join(ENG, "tools/ship/headToHead109-selfcheck.mjs")], { encoding: "utf8", cwd: ENG });
    const pre = g.status === 0 && !/^  FAIL/m.test(g.stdout);
    if (!pre) { console.log("H113: NOT RUN -- the precondition headToHead109-selfcheck is not green on this adapter"); exitCleanly(3); }
    const steps = args.includes("--steps") ? Number(args[args.indexOf("--steps") + 1]) : H.STEPS;
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h113Instance = inst;
    const adapter = await inst.requestAdapter(), dev = await adapter.requestDevice(), info = adapter.info || {};
    const dir = path.join(ENG, "physics/learned/nedo");
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin")));
    const W = loadWeights(manifest, bytes), use = { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode };
    const net = makeNedoGpu(dev, { manifest, bytes, ...use }), dg = makeDatGpu(dev, use);
    const gpu = { network: (i, p, q) => net.forward(i, p, q), dat: { fractions: (...a) => dg.fractions(...a) } };
    const res = { adapter: [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed", precondition: pre, steps, pairs: [] };
    const card = await startCard();
    for (const k of H.ITERS) {
        const p = await H.runPair(k, W, gpu, { steps, onStep: (n) => { if ((n + 1) % 50 === 0) console.log(`  ${k} it: step ${n + 1}`); } });
        res.pairs.push(p);
        fs.writeFileSync(OUT, JSON.stringify(res) + "\n");   // a partial record survives a stopped run
    }
    res.card = await card.end();
    res.line = H.lineOf(res.pairs.map((p) => ({ k: p.k, verdict: H.verdictOf(H.checksOf(p, steps)) })));
    fs.writeFileSync(OUT, JSON.stringify(res) + "\n");
    console.log(H.report(res));
    console.log(res.card.line);
    exitCleanly(0);
}

if (args[0] === "run") await run();
else if (args.includes("--from-json")) { const i = args.indexOf("--from-json"); console.log(H.report(JSON.parse(fs.readFileSync(args[i + 1] || OUT, "utf8")))); }
else { console.log("usage: node tools/ship/headToHead113Cmd.mjs run [--steps N] | --from-json [file]"); process.exitCode = 2; }
