// WebGLEngine/tools/ship/headToHead145-selfcheck.mjs -- the gate for Round H145 (the live page runs the real fly brain as H142 did).
// The real connectome never enters the tree, so drivePage -- the very routine the rig runs -- is driven here on the synthetic fixture
// (tools/ship/fixtures/flywire), in this box's browser, and its counts are held against the CPU reference stepped in Node.
// Sabotages (scratch worktree, each restored): Y1 the page's hook ignores its seed -> 2b; Y2 it ignores the drive -> 2b; Y4 the verdict
// ignores the CPU rows -> 2e; Y5 check 1 always passes -> 2d; Y7 the hook leaves the model where it ran -> 2c. Two did not go red by
// name at first: Y3 (drivePage picks "gpu" in the engine menu) timed out and crashed the gate -- drivePage now records the failed
// switch as a page error, and Y3 re-sabotaged reads red at 2 by name; Y6 (the command launched without HARDWARE_ARGS) went 0 red because
// row 1's pattern matched the report line instead of the launch -- the pattern now names the drivePage call, and Y6 reads red at 1.
// v4952: the browser opened without the path the tree found -> 1b (row 1b came with the fix, after Greener died here at the launch).
"use strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead145.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";
import { LAUNCH_ARGS, HARDWARE_ARGS } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const FIX = path.join(ENG, "tools/ship/fixtures/flywire"), csv = path.join(FIX, "completeness.csv"), pq = path.join(FIX, "conn-brotli.parquet");

// 1. the registration, the command, the rig order
const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H145, REGISTERED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead145Cmd.mjs"), "utf8"), order = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/rigOrder.json"), "utf8"));
const job = order.jobs.find((j) => j.round === "145");
ok("1 seeds 0-4 on the GPU and 0-1 on the CPU, 10,000 steps, H142's rig trials as the yardstick; the command launches with HARDWARE_ARGS, exports nothing, and rig-h145 needs a GPU",
   H.GPU_SEEDS.join() === "0,1,2,3,4" && H.CPU_SEEDS.join() === "0,1" && H.STEPS === 10000 && /seeds 0-4/.test(sec) && /seeds 0-1/.test(sec) && H.RIG_H142.length === 10
   && /drivePage\(\{ chromium, launchArgs: HARDWARE_ARGS,/.test(cmd) && !/^export /m.test(cmd) && /ensureData\(/.test(cmd) && !!job && job.target && job.target.gpu === "required", job ? JSON.stringify(job.target) : "no rig-h145 in rigOrder.json");

// 2. drivePage on the fixture: drive its first 20 neurons, watch the two busiest others, against stepCpu in Node
const g = await F.connectomeFrom({ csvText: fs.readFileSync(csv, "utf8"), parquetBytes: new Uint8Array(fs.readFileSync(pq)), compressors: F.nodeCompressors(zlib) });
const drive = g.ids.slice(0, 20), rate = new Float64Array(g.net.n); for (const id of drive) rate[g.index.get(id)] = 150;
const inp = L.inputsOf(g.net.n, { rate }), steps = 3000, ref = (seed) => { const st = L.makeState(g.net.n, 36); L.stepCpu(g.net, inp, st, steps, { seed }); return st.counts; };
const c0 = ref(0), busiest = [...c0.keys()].filter((i) => i >= 20).sort((a, b) => c0[b] - c0[a]).slice(0, 2), watch = busiest.map((i) => g.ids[i]);
const expect = (s) => { const c = ref(s); return busiest.map((i) => c[i]); };
const { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } = await import("./playwrightResolve.mjs");
const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), why = browserSkipReason(chromium, from);
// v4952: on the rig the two gates of this kind died here, looking for a build of the browser it did not have; every other browser gate uses the one the tree finds
if (!why) {
    const asked = []; await H.drivePage({ chromium: { launch: async (o) => { asked.push(o); return { newPage: async () => { throw new Error("no page"); }, close: async () => {} }; } }, launchArgs: ["--x"], engRoot: ENG }).catch(() => {});
    ok("!! 1b drivePage opens the browser this box has been found to have, not the one build Playwright would download", !!HEADLESS_SHELL && asked.length === 1 && asked[0].executablePath === HEADLESS_SHELL && asked[0].args.join() === "--x", JSON.stringify(asked));
}
if (why) { console.log("  SKIP  " + why); console.log("  ----  *** NOT A PASS. ***"); fails++; }
else {
    const seeds = { gpuSeeds: [0, 3], cpuSeeds: [1] };
    const r = await H.drivePage({ chromium, launchArgs: LAUNCH_ARGS, engRoot: ENG, csvPath: csv, pqPath: pq, steps, drive, watch, liveSteps: 900, ...seeds });
    const opts = { expectNeurons: 200, expectRows: 3000, expectSugar: 0, expectMn9: 0, needPinned: false, needHardware: false }, cks = H.checks(r, opts), v = H.verdictOf(r, cks, expect, seeds);
    ok("2 drivePage loads the fixture through the file inputs and passes checks 2-3 (200 neurons, 3,000 connections, no page error)", cks.every((c) => c.ok), cks.filter((c) => !c.ok).map((c) => c.name + " " + c.detail).join("; "));
    ok("!! 2b the page's GPU engine (seeds 0, 3) and its CPU engine picked from the menu (seed 1) give Node's stepCpu counts exactly: THE PAGE IS THE MODEL",
       v.verdict === "THE PAGE IS THE MODEL" && r.gpu.every((x) => x.engine === "gpu") && r.cpu.every((x) => x.engine === "cpu") && expect(0).some((x) => x > 0),
       JSON.stringify({ gpu: r.gpu.map((x) => x.counts), cpu: r.cpu.map((x) => x.counts), want: [expect(0), expect(3), expect(1)] }));
    ok("2c the live run went past its steps on the page's own drive and the page put the model back afterwards", r.live && r.live.steps >= 900 && r.final && r.final.engine === "cpu" && r.final.steps === 0, JSON.stringify(r.live && { steps: r.live.steps, speed: r.live.speed }));
    ok("2d this box's adapter is software, so check 1 refuses it when hardware is required", !H.checks(r, { ...opts, needHardware: true })[0].ok && /swiftshader/i.test(r.loaded.adapter), r.loaded.adapter);
    const off = JSON.parse(JSON.stringify(r)); off.gpu[1].counts[0] += 1;
    const swap = JSON.parse(JSON.stringify(r)); swap.cpu[0].engine = "gpu";
    ok("2e one spike off on one seed, or a CPU row run on the GPU, reads DIFFERS", H.verdictOf(off, cks, expect, seeds).verdict === "DIFFERS" && H.verdictOf(swap, cks, expect, seeds).verdict === "DIFFERS");
    const bad = { ...r, errors: ["Error: boom"] }, unp = { ...r, loaded: { ...r.loaded, pinned: false } };
    ok("2f a page error fails check 3; unpinned files fail check 2 when pins are required; either reads NOT WEIGHED",
       !H.checks(bad, opts)[2].ok && !H.checks(unp, { ...opts, needPinned: true })[1].ok && H.verdictOf(bad, H.checks(bad, opts), expect, seeds).verdict === "NOT WEIGHED");
}
ok("3 HARDWARE_ARGS never asks for SwiftShader", !HARDWARE_ARGS.some((a) => /swiftshader/i.test(a)));
console.log(fails ? `headToHead145-selfcheck: ${fails} FAILED` : "headToHead145-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
