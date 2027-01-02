#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackRun-selfcheck.mjs -- Round C, the browser half
//
// SPRITE STACKING ON A GPU. Registered in docs/sprite-stacking.md section 3 (rows E1 to E4 and T1 to T3) before render/spriteStack.mjs
// existed. The pure half (tools/ship/spriteStack-selfcheck.mjs) holds P1 to P3 and G1 to G5. THIS gate draws the same stack with
// render/spriteStackThree.js in headless WebGL2 and compares what comes back with render/spriteStack.mjs's raster:
//
//   E1  the GPU render equals the reference BYTE FOR BYTE at yaws 0, 90, 180, 270 in V1 and V2               a hard row on every adapter
//   E2  at yaws 17, 45, 123 (V1) at most 0.5 percent of the covered pixels differ                              a READING (HELD / MISSED)
//   E3  100 and 1000 stacks are ONE draw call and exactly 2 * stacks * slices triangles                        a hard row on every adapter
//   E4  permuting the instances' order does not change a pixel                                                 a hard row on every adapter
//   T1  1000 stacks at 1280 x 720: the median frame (the GPU's work read back) is at most 16.7 ms              a READING, scored on hardware only
//   T2  the 1000-stack median is at least 5 x the 100-stack median                                             a READING, scored on hardware only
//   T3  this gate takes 120 s or less                                                                          a READING, scored on the rig only
//
// *** TWO LAUNCHES, AND WHY. *** The first is ALWAYS SwiftShader (webglLaunchArgs' default: the same software renderer on every box, so
// a byte-exact row means the same thing everywhere). The second runs only on the rig (win32) or where SWEK_STACK_HW=1 asks for it, with
// no software flag, so the browser takes the box's GPU; the page reports the renderer string, and a "hardware" launch that lands on a
// software renderer is SAID to have, not scored as hardware. (THE SECOND LAUNCH FIRST RAN WITH ONLY --enable-webgl --ignore-gpu-blocklist
// AND THE RIG ANSWERED SWIFTSHADER, so T1 and T2 were unread: it now climbs the HARDWARE LADDER below, the harness's own pair first.) T1 and T2 are scored only on a hardware renderer; SwiftShader's frame times
// are a CPU rasterising 31 Mpx a frame and are printed as that, not as a GPU.
//
// The mechanics rows (E1, E3, E4 and the harness rows) are pass/fail: a miss there is a defect to fix, not budget away. E2 and the T rows
// are forecasts about the world and print HELD or MISSED against the registered bound, which is not moved.
//
// SABOTAGES: the module and three.js sabotages M1-M31 and T1-T12/T7b are logged in tools/ship/spriteStack-selfcheck.mjs's header with BOTH gates' red counts (the second number). Those that go red HERE, by name, are E1 (the byte-for-byte rows), E3, E4 and
// the 'overlapping quarter-turn stacks' row. Sabotages of THIS file, each run and restored md5-identical:
//   R1   E1 is compared against a reference shifted a texel                                   -> pure  0 red, run  8 red
//   R2   E3 expects two draw calls                                                            -> pure  0 red, run  2 red
//   R3   the cost loop times zero frames                                                      -> pure  0 red, run  1 red
//   R4   the page cannot import three                                                         -> pure  0 red, run  1 red
//   R6   the decoded frame's width is its height                                              -> pure  0 red, run  1 red
//   R8   the software test matches nothing                                                    -> pure  0 red, run  1 red
//   (R5 and R7 were never written: the numbering skips them.)
// And the demo page, sprite-stack.html, sabotaged one thing at a time, this gate alone (all restored md5-identical):
//   H1   the page sizes the canvas to the whole window, not the stage under the bar          -> 2 red (the fits row, and the pixel-equality row)
//   H2   the page ignores ?spin=0 (it turns, so its yaws are not the reference's)             -> 1 red (the pixel-equality row)
//   H3   the page ignores ?count= (60 stacks, not 24)                                          -> 2 red (the status row, the pixel-equality row)
//   H4   the page lays its stacks out with the V2 view                                         -> 1 red (the pixel-equality row)
//   H5   the gate expects 431 quads                                                            -> 1 red (the status row)
// And the hardware ladder (added after the first rig run read SwiftShader on its "hardware" launch), each run alone and restored md5-identical
// (L1 to L4 and L6 to L10 on this box's plain run; L5 only where section 3 runs, so under SWEK_STACK_HW=1, where every rung reads SwiftShader):
//   L1   the first rung drops the harness's pair                                              -> 2 red (the first-rung row, the climb row)
//   L2   the picker takes the LAST hardware probe                                             -> 1 red (the picker row)
//   L3   the picker accepts a software renderer                                               -> 2 red (the picker row, the climb row)
//   L4   the last rung carries --use-angle=swiftshader                                        -> 1 red (the no-software-flag row)
//   L5   the hardware run is launched with the first version's flags                          -> 1 red (the launched-with-the-rung's-arguments row)
//   L6   the climb never stops at a GPU                                                       -> 1 red (the climb row)
//   L7   with no GPU the climb takes the last rung, not the first                             -> 1 red (the climb row)
//   L8   the climb drops a probe's error message                                              -> 1 red (the climb row)
//   L9   win32 has no second rung                                                             -> 2 red (the no-software-flag row, the climb row)
//   L10  the ladder asks for win32's pair on every platform                                   -> 1 red (the first-rung row)
// (L3's first draft pattern matched two places and was not applied; it was made unique and re-run. L5 can only be seen red where the hardware
// section runs: a plain run on this box never reaches it, so a 0-red there would have meant nothing.)
// (The page's first draft sized itself from the bar's height at load, which grew a line afterwards: the canvas hung 25 px off the window and the whole-page screenshot read
//  20 percent of its pixels wrong. The fix, a flex stage and a ResizeObserver, and the "fits" row, came from that.)
//
// Run: node tools/ship/spriteStackRun-selfcheck.mjs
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
import { decodePNG } from "./pngCoverage.mjs";
import { gateReport } from "./gateReport.mjs";
import { VIEWS, stackFromVoxels, frameFor, cpuRaster, rasterDiff, layoutGrid, stackCost, sixOverlapping } from "../../render/spriteStack.mjs";
import { demoVoxels } from "../../render/spriteStackModel.mjs";
import { until, framesOf } from "./askPage.mjs";

const T_START = performance.now();
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const REPORT = gateReport("tools/ship/spriteStackRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const verdict = (held) => (held === null ? "NOT READ" : held ? "HELD" : "MISSED");
const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };
const b64 = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString("base64");
const SOFT = /swiftshader|llvmpipe|software|basic render|mesa offscreen|softpipe/i;

// ---- the hardware ladder: which launch arguments put WebGL2 on the box's GPU ---------------------------------------------------
// *** THE FIRST RIG RUN OF THIS GATE LANDED ON SOFTWARE (2026-12-19, job gate-spritestackrun-eade91ca-tqa88q): its "hardware" launch was
// only --enable-webgl --ignore-gpu-blocklist, and the rig's headless shell answered "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device
// (Subzero) (0x0000C0DE)), SwiftShader driver)" -- so T1 and T2 were NOT READ. That was my launch, not the rig. webgpuHarness.mjs had
// already measured what the shell needs on win32 (its v4778 rig run 4 note: --use-angle=d3d11 puts WebGL2 on the GTX 1080's ANGLE
// D3D11), and the Round B gates take it through hardwareArgsFor / HARDWARE_ARGS. So the ladder's first rung is the harness's own pair
// for the platform, the second (win32 only) is ANGLE on D3D11 alone, the last is the first version's launch. Each rung is PROBED (a
// WebGL2 context in a blank page, its unmasked renderer read) and the first whose renderer is not software is the one the run uses; if
// none is, the run uses the first rung and is read as software, as before. The run's own renderer string stays the authority.
const WEBGL_FLAGS = ["--enable-webgl", "--ignore-gpu-blocklist"];
const hardwareLadder = (platform) => [
    { name: "the harness's hardware pair", args: [...hardwareArgsFor(platform), ...WEBGL_FLAGS] },
    ...(platform === "win32" ? [{ name: "ANGLE on D3D11 alone", args: ["--use-angle=d3d11", ...WEBGL_FLAGS] }] : []),
    { name: "the browser's own choice (this gate's first version)", args: [...WEBGL_FLAGS] },
];
const pickRung = (probes) => probes.find((q) => q.renderer && !SOFT.test(q.renderer)) || null;
async function climb(ladder, probe) {
    const probes = [];
    for (const rung of ladder) {
        let renderer = "", err = "";
        try { renderer = await probe(rung.args); } catch (e) { err = String((e && e.message) || e).split("\n")[0].slice(0, 120); }
        probes.push({ rung, renderer, err });
        if (renderer && !SOFT.test(renderer)) break;
    }
    const won = pickRung(probes);
    return { probes, won, rung: (won || probes[0]).rung };
}
async function probeRenderer(chromium, args) {
    const b = await chromium.launch({ executablePath: HEADLESS_SHELL, args });
    try {
        const page = await (await b.newContext()).newPage();
        return await page.evaluate(() => {
            const gl = document.createElement("canvas").getContext("webgl2");
            if (!gl) return "";
            const ext = gl.getExtension("WEBGL_debug_renderer_info");
            return String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
        });
    } finally { await b.close(); }
}

// ---- the model and the jobs, all computed here in node; the page only draws what it is handed --------------------------------
const J = demoVoxels(THREE, voxelizeObject, 24), ST = stackFromVoxels(J);
const QUARTER = [0, 90, 180, 270], ODD = [17, 45, 123], ID = (yaw) => [{ x: 0, z: 0, yaw }];
const jobs = [];
for (const [vn, view] of [["V1", VIEWS.V1], ["V2", VIEWS.V2]]) for (const yaw of QUARTER) jobs.push({ id: `E1 ${vn} yaw ${yaw}`, kind: "exact", view, objects: ID(yaw), frame: frameFor(ST, view, ID(yaw)) });
for (const yaw of ODD) jobs.push({ id: `E2 V1 yaw ${yaw}`, kind: "odd", view: VIEWS.V1, objects: ID(yaw), frame: frameFor(ST, VIEWS.V1, ID(yaw)) });
const six = sixOverlapping();
const sixFrame = frameFor(ST, VIEWS.V1, six);
for (const [name, order] of [["in order", [0, 1, 2, 3, 4, 5]], ["permuted", [3, 0, 5, 1, 4, 2]], ["reversed", [5, 4, 3, 2, 1, 0]]]) jobs.push({ id: `E4 six stacks ${name}`, kind: "order", view: VIEWS.V1, objects: order.map((i) => six[i]), frame: sixFrame });
const W = 1280, H = 720;
for (const N of [100, 1000]) { const L = layoutGrid(N, ST, VIEWS.V5, W, H); jobs.push({ id: `T ${N} stacks`, kind: "cost", stacks: N, view: VIEWS.V5, objects: L.objects, frame: L.frame }); }

// ---- the page: draws each job with render/spriteStackThree.js and sends the pixels back ---------------------------------------
async function pageScript(payload) {
    const T = await import("/vendor/three/three.module.js");
    const SS = await import("/render/spriteStack.mjs");
    const ST3 = await import("/render/spriteStackThree.js");
    const stack = payload.stack;
    stack.atlas.data = Uint8Array.from(atob(stack.atlas.b64), (c) => c.charCodeAt(0));
    const canvas = document.getElementById("c");
    const first = payload.jobs[0];
    const { renderer, scene, camera } = ST3.stackRenderer(T, canvas, first.frame);
    const gl = renderer.getContext(), ext = gl.getExtension("WEBGL_debug_renderer_info");
    const out = { renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown", version: gl.getParameter(gl.VERSION), isGL2: typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext, results: [] };
    const px = new Uint8Array(4);
    for (const job of payload.jobs) {
        const m = ST3.stackMesh(T, stack, job.objects, job.view, job.frame);
        scene.add(m.mesh);
        renderer.setSize(job.frame.width, job.frame.height, false);
        const r = { id: job.id, ms: [] };
        const frames = job.kind === "cost" ? payload.costFrames : 1, warm = job.kind === "cost" ? payload.costWarm : 0;
        for (let f = 0; f < warm + frames; f++) {
            const t0 = performance.now();
            renderer.clear(); renderer.render(scene, camera);
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);          // a read of the framebuffer waits for the GPU's work
            const dt = performance.now() - t0;
            if (f >= warm) r.ms.push(dt);
        }
        r.calls = renderer.info.render.calls; r.triangles = renderer.info.render.triangles;
        if (job.kind !== "cost") {
            const img = ST3.readFrame(renderer, job.frame), u8 = img.data; let s = "";
            for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
            r.rgba = btoa(s); r.width = img.width; r.height = img.height;
        }
        scene.remove(m.mesh); m.dispose();
        out.results.push(r);
    }
    out.errors = [];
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

async function launchRun(chromium, args, label, { costFrames, costWarm }) {
    const srv = await serve(), b = await chromium.launch({ executablePath: HEADLESS_SHELL, args });
    const errors = [];
    try {
        const page = await (await b.newContext({ viewport: { width: 1300, height: 760 } })).newPage();
        page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
        page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/`);
        const payload = { stack: { ...ST, atlas: { ...ST.atlas, data: undefined, b64: b64(ST.atlas.data) } }, jobs: jobs.map(({ id, kind, view, objects, frame }) => ({ id, kind, view, objects, frame })), costFrames, costWarm };
        const t0 = performance.now();
        const res = await page.evaluate(pageScript, payload);
        res.label = label; res.args = args; res.secs = (performance.now() - t0) / 1000; res.pageErrors = errors;
        return res;
    } finally { await b.close(); srv.close(); }
}

const decode = (r) => ({ width: r.width, height: r.height, data: new Uint8Array(Buffer.from(r.rgba, "base64")) });

// ============================================================================================================================================
sec("1. THE HEADER: the files, the jobs, and a browser");
const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
ok("the jobs are the registered ones: 8 exact (V1 and V2 at four quarter turns), 3 odd yaws, 3 orderings of six stacks, 2 costs (100 and 1000 stacks)", jobs.filter((j) => j.kind === "exact").length === 8 && jobs.filter((j) => j.kind === "odd").length === 3 && jobs.filter((j) => j.kind === "order").length === 3 && jobs.filter((j) => j.kind === "cost").map((j) => j.stacks).join() === "100,1000");
ok("the model is the voxeliser's 3690 voxels cut into 18 slices, and a cost frame is 1280 x 720 at origin 0,0 in the V5 view", ST.texels === 3690 && ST.slices.length === 18 && jobs.filter((j) => j.kind === "cost").every((j) => j.frame.width === 1280 && j.frame.height === 720 && j.frame.ox === 0 && j.view === VIEWS.V5));
{
    const w = hardwareLadder("win32"), l = hardwareLadder("linux");
    ok("the hardware ladder's first rung is the harness's own pair for the platform: on win32 --enable-unsafe-webgpu and --use-angle=d3d11 (the pair that reached the GTX 1080), elsewhere --enable-unsafe-webgpu, then the WebGL flags",
        JSON.stringify(w[0].args) === JSON.stringify([...hardwareArgsFor("win32"), ...WEBGL_FLAGS]) && w[0].args.includes("--use-angle=d3d11") && w[0].args.includes("--enable-unsafe-webgpu")
        && JSON.stringify(l[0].args) === JSON.stringify(["--enable-unsafe-webgpu", ...WEBGL_FLAGS]) && !l[0].args.some((a) => /use-angle/.test(a)), w[0].args.join(" "));
    ok("the ladder never carries a software flag, so no rung asks for SwiftShader, and ends with the first version's launch (so a rig where the pair fails is read as the first rig run was)",
        [...w, ...l].every((r) => !r.args.some((a) => /swiftshader|software|use-gl=disabled|disable-gpu/i.test(a))) && JSON.stringify(w[w.length - 1].args) === JSON.stringify(WEBGL_FLAGS) && JSON.stringify(l[l.length - 1].args) === JSON.stringify(WEBGL_FLAGS) && w.length === 3 && l.length === 2,
        `win32 ${w.length} rungs, other ${l.length}`);
    const SW = "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)", GPU = "ANGLE (NVIDIA, NVIDIA GeForce GTX 1080 Direct3D11 vs_5_0 ps_5_0, D3D11)";
    const a = pickRung([{ rung: 0, renderer: SW }, { rung: 1, renderer: GPU }, { rung: 2, renderer: "ANGLE (AMD, Radeon, D3D11)" }]), b = pickRung([{ rung: 0, renderer: SW }, { rung: 1, renderer: SW }]), c = pickRung([{ rung: 0, renderer: "" }, { rung: 1, renderer: GPU }]), d = pickRung([{ rung: 0, renderer: GPU }, { rung: 1, renderer: SW }]);
    ok("the rung picker takes the FIRST probe whose renderer is not software and not empty (a later hardware rung is not preferred, a software or empty read is never picked, and no hardware at all picks nothing)",
        a && a.rung === 1 && b === null && c && c.rung === 1 && d && d.rung === 0, `${a && a.rung} ${b} ${c && c.rung} ${d && d.rung}`);
    // the climb itself, with scripted probes: only the pair-less D3D11 rung reaches the "GPU" in the first script
    const onlyD3d = async (args) => (args.includes("--use-angle=d3d11") && !args.includes("--enable-unsafe-webgpu") ? GPU : SW);
    const k1 = await climb(w, onlyD3d), k2 = await climb(w, async () => SW), k3 = await climb(w, async () => GPU), k4 = await climb(w, async (args) => { if (args.includes("--enable-unsafe-webgpu")) throw new Error("no adapter"); return GPU; });
    ok("the climb stops at the first rung that reaches a GPU and does not probe the rest, takes the FIRST rung when none does (read as software), and survives a probe that throws (it goes on to the next rung and keeps the message)",
        k1.probes.length === 2 && k1.rung.name === "ANGLE on D3D11 alone" && k1.won && k1.won.rung === k1.rung
        && k2.probes.length === 3 && k2.won === null && k2.rung === w[0] && k3.probes.length === 1 && k3.rung === w[0] && k3.won
        && k4.probes.length === 2 && k4.probes[0].err === "no adapter" && k4.rung === w[1],
        `${k1.probes.length} ${k1.rung.name}; ${k2.probes.length} ${k2.won}; ${k3.probes.length}; ${k4.probes.length} ${k4.probes[0].err}`);
}
const RUNS = [];
if (skip) {
    say("no browser on this box, so the render half is NOT READ: " + skip);
} else {
    const wantHw = process.platform === "win32" || process.env.SWEK_STACK_HW === "1";
    sec("2. SWIFTSHADER: the same software renderer on every box (E1 to E4 read; the cost is a CPU's, printed as one)");
    try {
        const soft = await launchRun(chromium, [...webglLaunchArgs().args, "--enable-webgl", "--ignore-gpu-blocklist"], "software launch", { costFrames: 6, costWarm: 1 });
        RUNS.push(soft);
        ok("the SwiftShader launch is recognised as a SOFTWARE adapter by the gate's own test (so no frame time from it is scored as a GPU)", SOFT.test(soft.renderer) && !SOFT.test("ANGLE (NVIDIA, NVIDIA GeForce GTX 1080 Direct3D11 vs_5_0 ps_5_0, D3D11)"), soft.renderer.slice(0, 80));
        ok("the page reached a WebGL2 context and drew every job with no page error", soft.isGL2 && soft.results.length === jobs.length && soft.pageErrors.length === 0, `${soft.renderer}; ${soft.version}; ${soft.secs.toFixed(1)} s${soft.pageErrors.length ? "; " + soft.pageErrors.join(" | ") : ""}`);
    } catch (e) { ok("the software launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    if (wantHw) {
        sec("3. THE BOX'S OWN GPU (the rig, or SWEK_STACK_HW=1): the harness's hardware arguments first, each rung probed until one lands on a GPU");
        try {
            const { probes, won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args));
            for (const q of probes) say(`rung "${q.rung.name}" (${q.rung.args.join(" ")}): ${q.renderer ? q.renderer.slice(0, 110) : "no WebGL2 renderer" + (q.err ? " (" + q.err + ")" : "")} -- ${q.renderer && !SOFT.test(q.renderer) ? "HARDWARE" : "software or none"}`);
            say(won ? `the run uses the rung "${rung.name}"` : `no rung reached a GPU: the run uses the first rung ("${rung.name}") and is read as software`);
            const hw = await launchRun(chromium, rung.args, `hardware launch, rung "${rung.name}"`, { costFrames: 30, costWarm: 5 });
            RUNS.push(hw);
            if (won && SOFT.test(hw.renderer)) say(`the probe read "${won.renderer.slice(0, 80)}" and the run read "${hw.renderer.slice(0, 80)}": the run is the authority`);
            ok("the hardware run was launched with the arguments of the rung the probes picked (the first rung when none reached a GPU), not with any other set", JSON.stringify(hw.args) === JSON.stringify(rung.args) && hw.label === `hardware launch, rung "${rung.name}"` && (won ? probes[probes.length - 1] === won : probes.length === hardwareLadder(process.platform).length), hw.args.join(" "));
            ok("the hardware launch reached a WebGL2 context and drew every job with no page error", hw.isGL2 && hw.results.length === jobs.length && hw.pageErrors.length === 0, `${hw.renderer}; ${hw.secs.toFixed(1)} s${hw.pageErrors.length ? "; " + hw.pageErrors.join(" | ") : ""}`);
            if (SOFT.test(hw.renderer)) say(`the "hardware" launch reported a SOFTWARE renderer (${hw.renderer}): it is read as software, and T1 and T2 are NOT scored from it`);
        } catch (e) { ok("the hardware launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    } else say("section 3 (the box's own GPU) is not run here: not the rig and SWEK_STACK_HW is not 1");
}

// ============================================================================================================================================
const SCORED = [];
RUNS.forEach((run, ri) => {
    if (!run || !run.results) return;
    const hardware = !SOFT.test(run.renderer);
    sec(`${4 + ri}. THE ROWS ON "${run.renderer}" (${hardware ? "a HARDWARE adapter" : "a SOFTWARE adapter"}, ${run.label})`);
    const by = (id) => run.results.find((r) => r.id === id);
    // E1: byte for byte
    let e1Worst = 0, e1Covered = 0;
    for (const j of jobs.filter((x) => x.kind === "exact")) {
        const r = by(j.id), gpu = decode(r), ref = cpuRaster(ST, j.view, j.objects, j.frame), d = rasterDiff(gpu, ref);
        e1Worst = Math.max(e1Worst, d.differ); e1Covered += d.covered;
        ok(`E1: ${j.id}: the GPU render equals the reference byte for byte (RGBA, every pixel)`, gpu.width === j.frame.width && gpu.height === j.frame.height && d.differ === 0 && d.covered > 3000,
            `${d.covered} covered pixels, ${d.differ} differ${d.first ? `; first at (${d.first.x},${d.first.y}): gpu ${d.first.a} reference ${d.first.b}` : ""}`);
    }
    // E2: odd yaws, a reading
    const fr = [];
    for (const j of jobs.filter((x) => x.kind === "odd")) {
        const r = by(j.id), gpu = decode(r), ref = cpuRaster(ST, j.view, j.objects, j.frame), d = rasterDiff(gpu, ref);
        fr.push(d);
        say(`${j.id}: ${d.differ} of ${d.covered} covered pixels differ (${(100 * d.fraction).toFixed(3)} percent)${d.first ? `; first at (${d.first.x},${d.first.y}): gpu ${d.first.a} reference ${d.first.b}` : ""}`);
    }
    const e2 = fr.every((d) => d.fraction <= 0.005);
    say(`E2 ${verdict(e2)}: at yaws 17, 45 and 123 degrees in V1 at most 0.5 percent of the covered pixels differ from the reference -- worst ${(100 * Math.max(...fr.map((d) => d.fraction))).toFixed(3)} percent`);
    ok("E2 is printed above and its numbers are finite (a verdict is not asserted)", fr.every((d) => Number.isFinite(d.fraction) && d.covered > 3000));
    // E3: one draw call, 2 * stacks * slices triangles (read off the cost jobs, which are the 100 and 1000 stack scenes)
    for (const j of jobs.filter((x) => x.kind === "cost")) {
        const r = by(j.id), want = 2 * j.stacks * ST.slices.length;
        ok(`E3: ${j.stacks} stacks: renderer.info reads ONE draw call and exactly 2 * ${j.stacks} * ${ST.slices.length} = ${want} triangles`, r.calls === 1 && r.triangles === want, `${r.calls} call(s), ${r.triangles} triangles`);
    }
    // E4: instance order does not matter
    const o = ["in order", "permuted", "reversed"].map((nm) => decode(by(`E4 six stacks ${nm}`))), refSix = cpuRaster(ST, VIEWS.V1, six, sixFrame);
    const d1 = rasterDiff(o[0], o[1]), d2 = rasterDiff(o[0], o[2]), d0 = rasterDiff(o[0], refSix);
    ok("E4: six stacks drawn in order, permuted and reversed come back as the SAME bytes (the depth test, not the draw order, decides what is in front)", d1.differ === 0 && d2.differ === 0 && d1.covered > 8000, `${d1.covered} covered; permuted ${d1.differ} differ, reversed ${d2.differ} differ${d1.first ? `; first at (${d1.first.x},${d1.first.y})` : ""}`);
    say(`and against the reference: the six stacks at quarter-turn yaws differ from cpuRaster in ${d0.differ} of ${d0.covered} covered pixels (${(100 * d0.fraction).toFixed(3)} percent)`);
    let twice = 0; { const alone = six.map((o) => cpuRaster(ST, VIEWS.V1, [o], sixFrame)); for (let i = 0; i < sixFrame.width * sixFrame.height; i++) { let c = 0; for (const a of alone) if (a.data[i * 4 + 3]) c++; if (c >= 2) twice++; } }
    ok("E4 is not vacuous: the six stacks' pictures overlap on screen (pixels covered by two or more stacks, counted from the reference), so a draw-order result would show", twice > 300, `${twice} pixels`);
    ok("and the GPU matches the reference on those overlapping quarter-turn stacks byte for byte", d0.differ === 0, `${d0.differ} differ`);
    // the cost, as a reading
    const c100 = by("T 100 stacks"), c1000 = by("T 1000 stacks"), m100 = median(c100.ms), m1000 = median(c1000.ms), cost1000 = stackCost(ST, VIEWS.V5, 1000, W, H);
    say(`COST (${hardware ? "HARDWARE" : "SOFTWARE: a CPU rasterising, not a GPU"}), V5 at ${W} x ${H}, ${c1000.ms.length} timed frames after warm-up, a 1x1 read-back per frame so the GPU's work is included: 100 stacks median ${m100.toFixed(2)} ms (min ${Math.min(...c100.ms).toFixed(2)}); 1000 stacks median ${m1000.toFixed(2)} ms (min ${Math.min(...c1000.ms).toFixed(2)}); ${cost1000.quads} quads, ${(cost1000.quadPixels / 1e6).toFixed(1)} Mpx, overdraw ${cost1000.overdraw.toFixed(1)}x`);
    const t1 = hardware ? m1000 <= 16.7 : null, t2 = hardware ? m1000 >= 5 * m100 : null;
    say(`T1 ${verdict(t1)}: the median frame at 1000 stacks is at most 16.7 ms -- ${m1000.toFixed(2)} ms${hardware ? "" : " (a software renderer: not scored)"}`);
    say(`T2 ${verdict(t2)}: the 1000-stack median is at least 5 x the 100-stack median -- ${(m1000 / m100).toFixed(2)} x${hardware ? "" : " (a software renderer: not scored)"}`);
    ok("the cost medians are finite positive numbers (a verdict is not asserted)", m100 > 0 && m1000 > 0 && Number.isFinite(m100) && Number.isFinite(m1000));
    SCORED.push({ renderer: run.renderer, hardware, e1: e1Worst, e1Covered, e2, e2worst: Math.max(...fr.map((d) => d.fraction)), m100, m1000, t1, t2, d1: d1.differ, d2: d2.differ, quads: cost1000.quads, overdraw: cost1000.overdraw });
});

// ============================================================================================================================================
sec("8. THE DEMO PAGE (sprite-stack.html): it loads, it draws 24 stacks as ONE call, and its pixels are the reference's");
if (skip) say("no browser on this box: the page is NOT READ");
else {
    const srv = await serve(), b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: [...webglLaunchArgs().args, "--enable-webgl", "--ignore-gpu-blocklist"] });
    try {
        const page = await (await b.newContext({ viewport: { width: 1000, height: 660 } })).newPage(), errs = [];
        page.on("pageerror", (e) => errs.push(String(e.message).slice(0, 200)));
        page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errs.push(m.text().slice(0, 200)); });
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/sprite-stack.html?count=24&view=V1&spin=0`);
        await page.waitForFunction(() => window.__stackReady === true, null, { timeout: 60000 }).catch(() => {});
        await until(() => page.textContent("#stat"), (t) => /24 stacks, 18 slices each \| draw calls: 1, quads: 432 /.test(t), 700); await framesOf(page, 3, 700);
        const stat = await page.textContent("#stat"), rect = await page.evaluate(() => { const r = document.getElementById("c").getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; });
        const shot = decodePNG(await page.locator("#c").screenshot());   // the canvas element itself: nothing of it can fall outside the viewport
        ok("the page started with no page error and its status line names the view, 24 stacks of 18 slices, ONE draw call and 432 quads", errs.length === 0 && /V1 lean 1 \| 24 stacks, 18 slices each \| draw calls: 1, quads: 432 /.test(stat), `${stat.slice(0, 110)}${errs.length ? " | " + errs.join(" | ") : ""}`);
        const L = layoutGrid(24, ST, VIEWS.V1, rect.w, rect.h), ref = cpuRaster(ST, VIEWS.V1, L.objects, L.frame);
        let covered = 0, bad = 0;
        for (let y = 0; y < rect.h; y++) for (let x = 0; x < rect.w; x++) {
            const o = (y * shot.width + x) * shot.channels, r = (y * rect.w + x) * 4;
            const isCov = ref.data[r + 3] !== 0, want = isCov ? [ref.data[r], ref.data[r + 1], ref.data[r + 2]] : [11, 13, 20];
            if (isCov) covered++;
            if (shot.data[o] !== want[0] || shot.data[o + 1] !== want[1] || shot.data[o + 2] !== want[2]) bad++;
        }
        ok("the page's canvas is exactly the stage under the bar (it fits: nothing hangs off the window)", shot.width === rect.w && shot.height === rect.h && rect.y + rect.h <= 660 && rect.x === 0, `canvas ${rect.w} x ${rect.h} at (${rect.x}, ${rect.y}) in a 1000 x 660 window`);
        ok("the page's canvas equals the reference raster of the same 24 stacks (the page's own layout, the canvas over the page's background), within 0.5 percent of the covered pixels (24 stacks at yaws i*37, mostly not quarter turns)", covered > 20000 && bad / covered <= 0.005, `${bad} of ${covered} covered pixels differ (${(100 * bad / covered).toFixed(3)} percent), canvas ${rect.w} x ${rect.h} at (${rect.x}, ${rect.y})`);
    } catch (e) { ok("the demo page was loaded and read without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }
    finally { await b.close(); srv.close(); }
}

// ============================================================================================================================================
sec("9. THE GATE'S OWN CLOCK (row T3)");
{
    const secs = (performance.now() - T_START) / 1000, rig = process.platform === "win32";
    const t3 = rig ? secs <= 120 : null;
    say(`T3 ${verdict(t3)}: the gate takes 120 s or less on the rig -- ${secs.toFixed(1)} s${rig ? "" : " (not the rig: not scored)"}`);
    ok("the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{
    CLOCKS.push([curSec, +((performance.now() - tLast) / 1000).toFixed(1)]);
    REPORT.table("this gate's clock, by section (seconds)", ["section", "seconds"], [...CLOCKS, ["the whole gate", +((performance.now() - T_START) / 1000).toFixed(1)]], "taken on the box the report was taken on");
    if (SCORED.length) REPORT.table("what each adapter read", ["adapter", "hardware", "E1 pixels differing (8 jobs)", "E2 worst fraction", "E4 permuted/reversed differing", "100 stacks median ms", "1000 stacks median ms"],
        SCORED.map((s) => [s.renderer, s.hardware ? "yes" : "no", s.e1, +s.e2worst.toFixed(6), `${s.d1}/${s.d2}`, +s.m100.toFixed(2), +s.m1000.toFixed(2)]), "software adapters' times are a CPU rasterising and are not GPU readings");
    else REPORT.skip("the render rows", "no browser on the box this report was taken on");
    if (!SCORED.some((s) => s.hardware)) REPORT.skip("the hardware read (T1, T2)", "no hardware adapter on the box this report was taken on");
    REPORT.write();
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
