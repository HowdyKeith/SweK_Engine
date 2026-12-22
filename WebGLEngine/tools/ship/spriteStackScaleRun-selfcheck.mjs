#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackScaleRun-selfcheck.mjs -- Round F, Arm A: sprite stacking at scale, in a browser
//
// HOW MANY STACKS CAN ONE DRAW CALL CARRY? Registered in docs/sprite-stacking.md section 9.1 (commit 96f0e8b09) before this file or render/spriteStackScale.mjs existed. Round C read 1000 stacks (18,000 quads) at
// 0.80 ms on the rig's GTX 1080 on a clock whose every reading is a multiple of 0.1 ms. This gate draws N = 100, 1000, 3000, 10000 and 30000 stacks with render/spriteStackThree.js (NOT edited) in headless WebGL2,
// in two layouts (render/spriteStackScale.mjs): ARM V, the world is bigger than the window (the window shows the same 1000 stacks at every N and the rest sit outside the frame, so they cost instance and
// vertex work and no fill), and ARM F, the window is fuller (all N inside it, the overdraw grows with N). Two clocks: LATENCY (one frame and a 1 x 1 read-back, as Round C) and THROUGHPUT (20 frames
// submitted back to back, ONE read-back, the elapsed time over 20, five repeats, the median): the throughput clock is the one scored.
//
//   S1  at every N in both arms: ONE draw call and exactly 2 * N * 18 triangles                                       a hard row on every adapter
//   S2  Arm V: the window's pixels are byte-identical at N = 1000, 3000, 10000, 30000 (SHA-256 of the frame)        a hard row on every adapter
//   S3  Arm V throughput at 30000 is at most 4 x its 1000-stack figure                                                a READING, hardware only
//   S4  Arm F throughput at 10000 is at least 5 x its 1000-stack figure                                               a reading
//   S5  Arm F at 10000 stacks: at most 16.7 ms                                                                          a reading
//   S6  Arm F at 30000 stacks: at most 33.3 ms                                                                          a reading
//   S7  Arm F's 1000-stack throughput figure is at least 5 x its 100-stack figure (Round C's T2 on the better clock)  a reading
//   S8  at Arm F 10000 the latency median and the throughput figure are within 1.3 x of each other                    a reading
//   S9  this gate takes 180 s or less on the rig                                                                        a reading
//
// TWO LAUNCHES, as the Round C Run gate has: the first is ALWAYS SwiftShader (the same software renderer on every box; Arm V at the five N with one frame each and no timing loop, Arm F at N = 100 and 300 only: a
// CPU rasterising a full window of 3000 stacks would not finish in a gate); the second runs on the rig (win32) or where SWEK_STACK_HW=1 asks for it, climbing tools/ship/hardwareLadder.mjs until WebGL2 lands on a GPU,
// and reads everything. A "hardware" launch that lands on a software renderer is SAID to have and its timing rows are not scored. S1 and S2 are mechanics: a miss is a defect to fix and not to budget away.
// S3 to S9 print HELD or MISSED against the registered bounds, which are not moved.
//
// SABOTAGES (2026-12-19; every file restored md5-identical after each sweep; reds are on this gate, run on SwiftShader here):
//   SB0  control                                                                              -> 0 red
//   SB1  armV's extras start at the frame's right edge minus R (inside)                        -> 3 red (the outside row, S2, and S2's non-vacuous row)
//   SB2  S1's row expects TWO draw calls                                                       -> 7 red (every S1 row)
//   SB3  S2 compares N = 100 with the larger N                                                 -> 2 red (S2 and its non-vacuous row)
//   SB4  the page skips reading the frame back (every hash equal, 0 covered)                   -> 1 red (the non-vacuous row; S2 alone would have PASSED)
//   SB5  WINDOW_STACKS is 999                                                                  -> 3 red
//   SB6  the page adds a second mesh to the scene                                              -> 7 red (S1)
//   SB7  armF is not Round C's layoutGrid(N)                                                   -> 1 red
//   SB8  climb stops at the first rung that returns ANY renderer, software or not               -> 1 red
//   SB9  pickRung takes a software renderer                                                    -> 1 red
//   SB10 the win32 second rung carries --use-angle=swiftshader                                 -> 2 red
//   SB11 the page hashes only the first 4096 bytes of the frame                                -> 1 red (the whole-frame row; S2 alone would have PASSED)
// The hardware path (sections 3 and 5: the clocks, S3 to S8, the ladder launch) cannot run here at its real size, so it was REHEARSED on SwiftShader in a scratch copy (clocks 0 / 2 / 2 / 2,
// the "hardware" flag forced true; the numbers that run printed are a CPU rasteriser's and are not readings of any registered row) and these were run on that copy:
//   RH0  control                                                                               -> 0 red
//   RH1  the page's throughput loop runs zero frames                                           -> 1 red (the frames row)
//   RH2  the hardware run is launched with a different rung's arguments                        -> 1 red
//   RH3  the page's latency loop has no read-back                                              -> FIRST SWEEP 0 red (nothing counted the read-backs): the frames row now also counts them (warm + latency + repeats), and the re-run is 1 red
//   RH4  the payload's K is 1 while the gate expects the registered K                          -> 1 red (the frames row)
// SB0 to SB11 ran before the read-back count was added to the frames row (a change that only touches the hardware path: the software launch's clocks are 0); the gate passed 21/21 after it.
// NOT sabotaged: S3 to S9 (readings: they print HELD or MISSED and cannot go red by design), the SHA-256 itself (the browser's), and the real-GPU run (the rig's).
//
// Run: node tools/ship/spriteStackScaleRun-selfcheck.mjs
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as THREE from "../../vendor/three/three.module.js";
import { voxelizeObject } from "../../ui/assetVoxelizer.js";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { SECURE_HOST, hardwareArgsFor } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";
import { WEBGL_FLAGS, SOFT, hardwareLadder, pickRung, climb, probeRenderer } from "./hardwareLadder.mjs";
import { VIEWS, stackFromVoxels, layoutGrid, stackCost, outsideFrame } from "../../render/spriteStack.mjs";
import { SCALE_N, WINDOW_STACKS, armF, armV } from "../../render/spriteStackScale.mjs";
import { demoVoxels } from "../../render/spriteStackModel.mjs";

const T_START = performance.now();
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const REPORT = gateReport("tools/ship/spriteStackScaleRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const verdict = (held) => (held === null ? "NOT READ" : held ? "HELD" : "MISSED");
const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };
const b64 = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString("base64");

const J = demoVoxels(THREE, voxelizeObject, 24), ST = stackFromVoxels(J), W = 1280, H = 720, VIEW = VIEWS.V5, SLICES = ST.slices.length, FRAME = { width: W, height: H, ox: 0, oy: 0 };

// ---- the page: draws each job and sends back counts, a hash of the frame and the clocks --------------------------------------------
async function pageScript(payload) {
    const T = await import("/vendor/three/three.module.js");
    const SS = await import("/render/spriteStack.mjs");
    const SC = await import("/render/spriteStackScale.mjs");
    const ST3 = await import("/render/spriteStackThree.js");
    const stack = payload.stack;
    stack.atlas.data = Uint8Array.from(atob(stack.atlas.b64), (c) => c.charCodeAt(0));
    const view = SS.VIEWS[payload.view], width = payload.width, height = payload.height;
    const { renderer, scene, camera } = ST3.stackRenderer(T, document.getElementById("c"), { width, height, ox: 0, oy: 0 });
    const gl = renderer.getContext(), ext = gl.getExtension("WEBGL_debug_renderer_info");
    const out = { renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown", version: gl.getParameter(gl.VERSION), isGL2: typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext, results: [] };
    const px = new Uint8Array(4);
    const one = () => { renderer.clear(); renderer.render(scene, camera); };
    let syncs = 0;
    const sync = () => { syncs++; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
    for (const job of payload.jobs) {
        const L = job.arm === "V" ? SC.armV(job.N, stack, view, width, height) : SC.armF(job.N, stack, view, width, height);
        const m = ST3.stackMesh(T, stack, L.objects, view, L.frame);
        scene.add(m.mesh);
        renderer.setSize(width, height, false);
        const r = { arm: job.arm, N: job.N, lat: [], thr: [] };
        one(); r.calls = renderer.info.render.calls; r.triangles = renderer.info.render.triangles;
        const raw = new Uint8Array(width * height * 4);
        gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, raw);
        let cov = 0; for (let i = 3; i < raw.length; i += 4) if (raw[i]) cov++;
        r.covered = cov;
        const hin = raw;   // what the hash is taken of; its length goes back, so the gate can see the WHOLE frame was hashed
        r.bytes = hin.length;
        r.hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", hin))].map((b) => b.toString(16).padStart(2, "0")).join("");
        const f0 = renderer.info.render.frame, s0 = syncs;   // three counts every render(): the gate checks the clocks ran the frames they say they did
        for (let f = 0; f < payload.warm; f++) { one(); sync(); }
        for (let f = 0; f < payload.lat; f++) { const t0 = performance.now(); one(); sync(); r.lat.push(performance.now() - t0); }
        for (let rep = 0; rep < payload.reps; rep++) { const t0 = performance.now(); for (let k = 0; k < payload.K; k++) one(); sync(); r.thr.push((performance.now() - t0) / payload.K); }
        r.frames = renderer.info.render.frame - f0; r.syncs = syncs - s0;
        scene.remove(m.mesh); m.dispose();
        out.results.push(r);
    }
    renderer.dispose();
    return out;
}

function serve() {
    const srv = http.createServer((q, s) => {
        const u = decodeURIComponent(String(q.url).split("?")[0]);
        if (u === "/") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end('<!doctype html><title>stack</title><canvas id="c" width="64" height="64"></canvas>'); }
        const f = path.join(ENG, u);
        if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
        const ext = path.extname(f);
        s.writeHead(200, { "Content-Type": ext === ".mjs" || ext === ".js" ? "text/javascript" : ext === ".html" ? "text/html" : ext === ".json" ? "application/json" : "application/octet-stream" }); s.end(fs.readFileSync(f));
    });
    return new Promise((r) => srv.listen(0, SECURE_HOST, () => r(srv)));
}
async function launchRun(chromium, args, label, jobs, clocks) {
    const srv = await serve(), b = await chromium.launch({ executablePath: HEADLESS_SHELL, args });
    const errors = [];
    try {
        const page = await (await b.newContext({ viewport: { width: 1300, height: 760 } })).newPage();
        page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
        page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/`);
        const payload = { stack: { ...ST, atlas: { ...ST.atlas, data: undefined, b64: b64(ST.atlas.data) } }, view: "V5", width: W, height: H, jobs, ...clocks };
        const t0 = performance.now();
        const res = await page.evaluate(pageScript, payload);
        res.label = label; res.args = args; res.clocks = clocks; res.secs = (performance.now() - t0) / 1000; res.pageErrors = errors;
        return res;
    } finally { await b.close(); srv.close(); }
}

// ============================================================================================================================================
sec("1. THE LAYOUTS AND THE ARITHMETIC (pure: no browser)");
{
    const a3 = armV(3000, ST, VIEW, W, H), a1 = layoutGrid(1000, ST, VIEW, W, H), a100 = armV(100, ST, VIEW, W, H), f100 = armF(100, ST, VIEW, W, H);
    ok("armV(N) holds N stacks; its first 1000 are exactly layoutGrid(1000)'s (the window the Round C rows were read on), and for N under 1000 it is the window layout of N and nothing outside",
        a3.objects.length === 3000 && a3.inWindow === 1000 && JSON.stringify(a3.objects.slice(0, 1000)) === JSON.stringify(a1.objects) && JSON.stringify(a3.frame) === JSON.stringify(a1.frame)
        && a100.objects.length === 100 && a100.inWindow === 100 && JSON.stringify(a100.objects) === JSON.stringify(f100.objects), `${a3.objects.length} objects, ${a3.inWindow} in the window`);
    ok("every stack beyond the window's 1000 lies wholly OUTSIDE the frame (no pixel of it can be drawn: it costs instances and vertices, not fill), and none of the window's 1000 does",
        a3.objects.slice(1000).every((o) => outsideFrame(o, ST, VIEW, FRAME)) && a3.objects.slice(0, 1000).every((o) => !outsideFrame(o, ST, VIEW, FRAME)) && armV(30000, ST, VIEW, W, H).objects.slice(1000).every((o) => outsideFrame(o, ST, VIEW, FRAME)),
        `${a3.objects.length - 1000} outside at 3000; 29000 at 30000`);
    const R = Math.hypot(ST.foot[0], ST.foot[1]) / 2, edge = W / VIEW.k + R;
    ok("outsideFrame is exact at the edge: a stack whose disc just clears the right edge is outside, one a texel short of it is not; and one above the frame, or left of it, is outside",
        outsideFrame({ x: edge + 0.01, z: 100 }, ST, VIEW, FRAME) && !outsideFrame({ x: edge - 1, z: 100 }, ST, VIEW, FRAME)
        && outsideFrame({ x: 100, z: -R - 100 }, ST, VIEW, FRAME) && outsideFrame({ x: -R - 1, z: 100 }, ST, VIEW, FRAME) && !outsideFrame({ x: 100, z: 100 }, ST, VIEW, FRAME));
    ok("armF(N) is Round C's layoutGrid(N) at every N, and the five counts are the registered ones", SCALE_N.join() === "100,1000,3000,10000,30000" && WINDOW_STACKS === 1000 && SCALE_N.every((N) => JSON.stringify(armF(N, ST, VIEW, W, H)) === JSON.stringify(layoutGrid(N, ST, VIEW, W, H))));
    const c = SCALE_N.map((N) => stackCost(ST, VIEW, N, W, H));
    ok("the cost arithmetic: 18 slices a stack, so N * 18 quads and 2 * N * 18 triangles, and the overdraw is 33.8 x at 1000 stacks (Round C's figure) and ten times that at 10000", SLICES === 18 && c.every((x, i) => x.quads === SCALE_N[i] * 18 && x.triangles === 2 * x.quads)
        && Math.abs(c[1].overdraw - 33.8) < 0.1 && Math.abs(c[3].overdraw / c[1].overdraw - 10) < 1e-9, `overdraw ${c.map((x) => x.overdraw.toFixed(1)).join(", ")}; quads ${c.map((x) => x.quads).join(", ")}`);
    const w = hardwareLadder("win32"), l = hardwareLadder("linux");
    ok("the hardware ladder's first rung is the harness's own pair for the platform (win32: --enable-unsafe-webgpu and --use-angle=d3d11, the pair that reached the GTX 1080), none of its rungs carries a software flag, and the last is the browser's own choice",
        JSON.stringify(w[0].args) === JSON.stringify([...hardwareArgsFor("win32"), ...WEBGL_FLAGS]) && w[0].args.includes("--use-angle=d3d11") && !l[0].args.some((a) => /use-angle/.test(a))
        && [...w, ...l].every((r) => !r.args.some((a) => /swiftshader|software|use-gl=disabled|disable-gpu/i.test(a))) && JSON.stringify(w[w.length - 1].args) === JSON.stringify(WEBGL_FLAGS), `win32 ${w.length} rungs, other ${l.length}`);
    const SW = "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)", GPU = "ANGLE (NVIDIA, NVIDIA GeForce GTX 1080 Direct3D11 vs_5_0 ps_5_0, D3D11)";
    const a = pickRung([{ rung: 0, renderer: SW }, { rung: 1, renderer: GPU }]), b = pickRung([{ rung: 0, renderer: SW }, { rung: 1, renderer: "" }]);
    const k1 = await climb(w, async (args) => (args.includes("--use-angle=d3d11") && !args.includes("--enable-unsafe-webgpu") ? GPU : SW)), k2 = await climb(w, async () => SW), k4 = await climb(w, async (args) => { if (args.includes("--enable-unsafe-webgpu")) throw new Error("no adapter"); return GPU; });
    ok("the picker takes the first probe whose renderer is not software and not empty; the climb stops at the first rung that reaches a GPU, takes the first rung when none does, and survives a probe that throws",
        a && a.rung === 1 && b === null && SOFT.test(SW) && !SOFT.test(GPU) && k1.probes.length === 2 && k1.rung.name === "ANGLE on D3D11 alone" && k2.probes.length === 3 && k2.won === null && k2.rung === w[0]
        && k4.probes.length === 2 && k4.probes[0].err === "no adapter" && k4.rung === w[1], `${k1.probes.length} ${k1.rung.name}; ${k2.probes.length}; ${k4.probes.length}`);
}

// ---- the jobs ---------------------------------------------------------------------------------------------------------------------------------
const softJobs = [...SCALE_N.map((N) => ({ arm: "V", N })), { arm: "F", N: 100 }, { arm: "F", N: 300 }];
const hardJobs = [...SCALE_N.map((N) => ({ arm: "V", N })), ...SCALE_N.map((N) => ({ arm: "F", N }))];
const SOFT_CLOCKS = { warm: 0, lat: 0, reps: 0, K: 1 }, HARD_CLOCKS = { warm: 2, lat: 9, reps: 5, K: 20 };

const RUNS = [];
const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) say("no browser on this box, so the render half is NOT READ: " + skip);
else {
    const wantHw = process.platform === "win32" || process.env.SWEK_STACK_HW === "1";
    sec("2. SWIFTSHADER: the same software renderer on every box (S1 and S2 read; the cost is a CPU's, not printed as a GPU)");
    try {
        const soft = await launchRun(chromium, [...webglLaunchArgs().args, ...WEBGL_FLAGS], "software launch", softJobs, SOFT_CLOCKS);
        RUNS.push(soft);
        ok("the SwiftShader launch is recognised as a SOFTWARE adapter by the gate's own test", SOFT.test(soft.renderer), soft.renderer.slice(0, 90));
        ok("the page reached a WebGL2 context and drew every job with no page error", soft.isGL2 && soft.results.length === softJobs.length && soft.pageErrors.length === 0, `${soft.renderer.slice(0, 70)}; ${soft.secs.toFixed(1)} s${soft.pageErrors.length ? "; " + soft.pageErrors[0] : ""}`);
    } catch (e) { ok("the software launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    if (wantHw) {
        sec("3. THE BOX'S OWN GPU (the rig, or SWEK_STACK_HW=1): the harness's hardware arguments first, each rung probed until one lands on a GPU");
        try {
            const { probes, won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args));
            for (const q of probes) say(`rung "${q.rung.name}" (${q.rung.args.join(" ")}): ${q.renderer ? q.renderer.slice(0, 110) : "no WebGL2 renderer" + (q.err ? " (" + q.err + ")" : "")} -- ${q.renderer && !SOFT.test(q.renderer) ? "HARDWARE" : "software or none"}`);
            say(won ? `the run uses the rung "${rung.name}"` : `no rung reached a GPU: the run uses the first rung ("${rung.name}") and is read as software`);
            const hw = await launchRun(chromium, rung.args, `hardware launch, rung "${rung.name}"`, hardJobs, HARD_CLOCKS);
            RUNS.push(hw);
            ok("the hardware run was launched with the arguments of the rung the probes picked, not with any other set", JSON.stringify(hw.args) === JSON.stringify(rung.args));
            ok("the hardware launch reached a WebGL2 context and drew every job with no page error", hw.isGL2 && hw.results.length === hardJobs.length && hw.pageErrors.length === 0, `${hw.renderer.slice(0, 80)}; ${hw.secs.toFixed(1)} s${hw.pageErrors.length ? "; " + hw.pageErrors[0] : ""}`);
            if (SOFT.test(hw.renderer)) say(`the "hardware" launch reported a SOFTWARE renderer (${hw.renderer}): it is read as software, and S3 to S8 are NOT scored from it`);
        } catch (e) { ok("the hardware launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    } else say("section 3 (the box's own GPU) is not run here: not the rig and SWEK_STACK_HW is not 1");
}

// ============================================================================================================================================
const SCORED = [];
RUNS.forEach((run, ri) => {
    if (!run || !run.results) return;
    const hardware = !SOFT.test(run.renderer), at = (arm, N) => run.results.find((r) => r.arm === arm && r.N === N);
    sec(`${4 + ri}. THE ROWS ON "${run.renderer.slice(0, 80)}" (${hardware ? "a HARDWARE adapter" : "a SOFTWARE adapter"}, ${run.label})`);
    for (const r of run.results) ok(`S1: ${r.arm === "V" ? "Arm V" : "Arm F"}, ${r.N} stacks: ONE draw call and exactly 2 * ${r.N} * ${SLICES} = ${2 * r.N * SLICES} triangles`, r.calls === 1 && r.triangles === 2 * r.N * SLICES, `${r.calls} call(s), ${r.triangles} triangles`);
    const v = [1000, 3000, 10000, 30000].map((N) => at("V", N)), hashes = v.map((r) => r.hash.slice(0, 12));
    ok("S2: Arm V's window is byte-identical (SHA-256 of the 1280 x 720 frame) at N = 1000, 3000, 10000 and 30000 -- adding stacks outside the frame changes no pixel inside it", v.every((r) => r.hash === v[0].hash), hashes.join(" "));
    ok("S2 is not vacuous: the window is full (more than 400,000 covered pixels at 1000 stacks, the same count at every N), and 100 stacks cover less", v.every((r) => r.covered === v[0].covered) && v[0].covered > 400000 && at("V", 100).covered < v[0].covered, `${v[0].covered} covered at 1000; ${at("V", 100).covered} at 100`);
    ok("every job's hash is taken of the WHOLE frame: width x height x 4 = 3,686,400 bytes read back and hashed (a hash of a prefix would be blind to a pixel that flips lower down)", run.results.every((r) => r.bytes === W * H * 4), `${run.results[0].bytes} bytes a job`);
    const ck = run.clocks, want = ck.warm + ck.lat + ck.reps * ck.K;
    ok("every job's clocks ran the frames they say: warm + latency + repeats x K renders (three's own frame counter), with a 1 x 1 read-back after each warm-up and latency frame and after each block of K (warm + latency + repeats of them), so the throughput figure is a sum over K submitted frames and not over none",
        run.results.every((r) => r.frames === want && r.syncs === ck.warm + ck.lat + ck.reps && r.lat.length === ck.lat && r.thr.length === ck.reps), `${want} frames and ${ck.warm + ck.lat + ck.reps} read-backs a job (${ck.warm} + ${ck.lat} + ${ck.reps} x ${ck.K})`);
    const f1 = at("F", 1000);
    if (f1) ok("and the two arms agree at N = 1000, where they are the same layout (the frames are byte-identical)", f1.hash === v[0].hash && f1.covered === v[0].covered, `${f1.hash.slice(0, 12)} and ${v[0].hash.slice(0, 12)}`);
    // the clocks
    const rowOf = (arm, N) => { const r = at(arm, N); return r && r.thr.length ? { arm, N, thr: median(r.thr), thrMin: Math.min(...r.thr), lat: median(r.lat), latMin: Math.min(...r.lat) } : null; };
    const clock = hardJobs.map((j) => rowOf(j.arm, j.N)).filter(Boolean);
    if (clock.length) {
        for (const c of clock) say(`${c.arm === "V" ? "Arm V" : "Arm F"} ${String(c.N).padStart(5)} stacks (${HARD_CLOCKS.reps} x ${HARD_CLOCKS.K} frames): throughput ${c.thr.toFixed(3)} ms a frame (min ${c.thrMin.toFixed(3)}), latency median ${c.lat.toFixed(2)} ms (min ${c.latMin.toFixed(2)})`);
        const g = (arm, N) => clock.find((c) => c.arm === arm && c.N === N);
        const vM = g("V", 1000), vB = g("V", 30000), f100 = g("F", 100), f1k = g("F", 1000), f10k = g("F", 10000), f30k = g("F", 30000);
        const s3 = hardware ? vB.thr <= 4 * vM.thr : null, s4 = hardware ? f10k.thr >= 5 * f1k.thr : null, s5 = hardware ? f10k.thr <= 16.7 : null, s6 = hardware ? f30k.thr <= 33.3 : null, s7 = hardware ? f1k.thr >= 5 * f100.thr : null;
        const rat = Math.max(f10k.lat, f10k.thr) / Math.min(f10k.lat, f10k.thr), s8 = hardware ? rat <= 1.3 : null, tag = hardware ? "" : " (a software renderer: not scored)";
        say(`S3 ${verdict(s3)}: Arm V at 30000 is at most 4 x its 1000-stack throughput -- ${(vB.thr / vM.thr).toFixed(2)} x (${vB.thr.toFixed(3)} against ${vM.thr.toFixed(3)} ms)${tag}`);
        say(`S4 ${verdict(s4)}: Arm F at 10000 is at least 5 x its 1000-stack throughput -- ${(f10k.thr / f1k.thr).toFixed(2)} x (${f10k.thr.toFixed(3)} against ${f1k.thr.toFixed(3)} ms)${tag}`);
        say(`S5 ${verdict(s5)}: Arm F at 10000 stacks at most 16.7 ms -- ${f10k.thr.toFixed(3)} ms${tag}`);
        say(`S6 ${verdict(s6)}: Arm F at 30000 stacks at most 33.3 ms -- ${f30k.thr.toFixed(3)} ms${tag}`);
        say(`S7 ${verdict(s7)}: Arm F's 1000-stack throughput is at least 5 x its 100-stack figure -- ${(f1k.thr / f100.thr).toFixed(2)} x (${f1k.thr.toFixed(3)} against ${f100.thr.toFixed(3)} ms)${tag}`);
        say(`S8 ${verdict(s8)}: at Arm F 10000 the latency median and the throughput figure are within 1.3 x -- ${rat.toFixed(2)} x (${f10k.lat.toFixed(2)} and ${f10k.thr.toFixed(3)} ms)${tag}`);
        ok("every clock reading is a finite positive number (a verdict is not asserted)", clock.every((c) => c.thr > 0 && c.lat > 0 && Number.isFinite(c.thr) && Number.isFinite(c.lat)));
        SCORED.push({ renderer: run.renderer, hardware, clock, s3, s4, s5, s6, s7, s8 });
    } else say("this launch ran no timing loop (the software launch reads S1 and S2 only)");
});

// ============================================================================================================================================
sec("9. THE GATE'S OWN CLOCK (row S9)");
{
    const secs = (performance.now() - T_START) / 1000, rig = process.platform === "win32";
    const s9 = rig ? secs <= 180 : null;
    say(`S9 ${verdict(s9)}: the gate takes 180 s or less on the rig -- ${secs.toFixed(1)} s${rig ? "" : " (not the rig: not scored)"}`);
    ok("the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{
    CLOCKS.push([curSec, +((performance.now() - tLast) / 1000).toFixed(1)]);
    REPORT.table("this gate's clock, by section (seconds)", ["section", "seconds"], [...CLOCKS, ["the whole gate", +((performance.now() - T_START) / 1000).toFixed(1)]], "taken on the box the report was taken on");
    const hw = SCORED.filter((s) => s.hardware);
    if (hw.length) REPORT.table("throughput ms a frame, by arm and N (hardware adapters)", ["adapter", "arm", "N", "throughput ms", "latency median ms"], hw.flatMap((s) => s.clock.map((c) => [s.renderer, c.arm, c.N, +c.thr.toFixed(3), +c.lat.toFixed(2)])), "software adapters' times are a CPU rasterising and are not GPU readings");
    else REPORT.skip("the hardware read (S3 to S8)", "no hardware adapter on the box this report was taken on");
    if (!RUNS.length) REPORT.skip("the render rows", "no browser on the box this report was taken on");
    REPORT.write();
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
