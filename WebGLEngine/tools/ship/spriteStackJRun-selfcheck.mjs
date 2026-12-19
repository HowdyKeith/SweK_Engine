#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackJRun-selfcheck.mjs -- Round J, the GPU half: the depth range between frames (arm D) and four more models (arm M), in a browser
//
// REGISTERED in docs/sprite-stacking.md section 11 (commit 1e48a690f) before any of this existed. The pure half (the four models, the arithmetic, rows M1 to M6, H2) is tools/ship/spriteStackJ-selfcheck.mjs. This gate draws with
// render/spriteStackThree.js (NOT edited) in headless WebGL2 and reads
//   D1 to D9   the depth range. D-ladder: the Arm V scene at 1000 stacks of the Round C model (the 1280 x 720 window, view V5) drawn with the range R0 of the visible set and then with { min: R0.min, max: R0.min + k * span }
//              for k = 1, 1.5, 3.5, 13, 50 -- only the uniform uDepth differs, set after stackMaterial has made the material -- each frame compared with the R0 frame. D-walk: the CPU counts of how often the exact
//              and the STABLE range change over a 120-frame pan along z across 3,000 stacks (D7, D8), and at the 12 sampled frames (every tenth) a draw with the exact range against a draw with the stable range (D9).
//   M7, M8     E1 (the GPU equals cpuRaster byte for byte at yaws 0, 90, 180, 270 in V1 and V2) and E3 (one draw call and exactly 2 * stacks * slices triangles at 100 and 1000 stacks) on each of the four models
//   M9, M10    the throughput clock (2 warm-up frames, 5 repeats of 20 frames submitted back to back, ONE read-back each, the median) for ML (the 64 x 64 x 64 sphere, 60 slices): Arm V at 10000 stacks, Arm F at 1000
//   M11        this gate takes 240 s or less on the rig
// Rows D1, D2, E1 and E3 are MECHANICS on every adapter: a miss is a defect to fix, not to budget away. D3 to D9, M9 and M10 print HELD or MISSED against the registered bounds, which are not moved; the pixel counts are
// scored on the rig's hardware adapter, and a SwiftShader reading of a bound is described and not scored. D7 and D8 are CPU numbers and the same on every box.
//
// WHAT WAS DECIDED WHILE BUILDING, BEFORE ANY RUN (the register left it open; said here, in docs/sprite-stacking.md section 12 and in the module header of render/spriteStackDepth.mjs): "the far end" of 11.2 is the MAX end of the range;
// the walk pans along z, because a pan along x cannot change the range of a grid whose rows run the whole width (printed below as an UNREGISTERED reading, with the arithmetic); the 12 draws of D9 need a depth buffer, so they are
// GPU draws and "CPU only" in 11.2 covers the counts of D7 and D8; E3 is read with the stacks OFF the frame (a draw's call and triangle counts do not depend on where the stacks are, and a window full of 1000 stacks of a 64 x 64
// footprint is a billion pixels of fill on a software renderer).
//
// TWO LAUNCHES, as the Round C and F Run gates have: the first is ALWAYS SwiftShader; the second runs on the rig (win32) or where SWEK_STACK_HW=1 asks for it, climbing tools/ship/hardwareLadder.mjs until WebGL2 lands on a GPU, and
// also times ML. A "hardware" launch that lands on a software renderer is SAID to have and its bounds are not scored.
//
// THE ONE TRY-OUT BEFORE THE SWEEP (2026-12-19, SwiftShader, 8 s, 27 of 27 rows): described and not scored, and it is where D7 and D8 were FIRST SEEN (they are CPU counts: 60 of 120 for D7, 46 of 120 for D8, so D8's bound of 24
// is missed on every box), together with the software readings of D1 to D6 and D9 (all inside their bounds) and M7 and M8 (held). The registered bounds are not moved; the rig's hardware reading is the scored one for D3 to D6 and D9.
//
// SABOTAGES (2026-12-19; each broke one thing in THIS file, ran it alone, was restored and md5-checked; the sweep ran twice, 26 sabotages first, then 29 against the mended gate; logs sabQ.log, sabQ2.log, sabQ3.log in the scratchpad):
//   Q01 ladder widens by k + 0.01 (2 red: the page's R0 row and D1); Q02 reference drawn with R0's max + 1 (2 red: the R0 row, D1); Q03 ladder diff forced to 0 (1 red: the counts-against-hashes row);
//   Q04 walk draws both with the stable range (1 red: the walk's uniforms row); Q05 E1 reference shifted a pixel (4 red, E1 on every model); Q06 E3 stack count +1 (4 red); Q07 ladder at N = 999 (1 red: the N = 1000 row);
//   Q08 SAMPLES drops frame 0 (4 red); Q09 E1 jobs all built from MS (1 red: the own-stack frame row); Q11 page never sets uDepth (1 red); Q12 page never sets uOrigin (2 red); Q13 a console error on the page (1 red);
//   Q14 page says it is not WebGL2 (1 red); Q16 ladder's last k 51 (3 red); Q17 walk's stable hash from the exact draw (1 red); Q18 reference hash a constant (2 red); Q19 bytes read back 4 (1 red);
//   Q21 e3 draws one stack fewer (4 red); Q22 SAMPLES' stable range is the exact one (1 red: not vacuous); Q25 canvas not resized for E1 (4 red); Q27 the first launch looks like a GPU (1 red: the recognised-as-software row).
//   FIRST SWEEP, FIVE FINDINGS, ALL MENDED AND RE-RUN RED: Q10 (E1 compares each draw with job 0's image) was red only by the exit handler's generic row, the comparison THREW; it is now caught per model by a try/catch
//   (5 red, E1 on each model). Q20 (the walk draws 2999 stacks) went 0 RED: the page recorded the walk's triangles and nothing read them; a row now reads one call and 2 * 3000 * 18 triangles (1 red). Q23 (sampled origins zero)
//   went red only by the coverage row, indirectly; a row now compares each sample's origin with the walk's own frame and needs twelve different ones (2 red). Q24 (the E1 loop skips MC) went 0 RED, so M7 and M8 could say "all four"
//   over three; a row now counts 32 E1 draws and 8 E3 scenes (1 red). Q26 (the walk's hash a stub) went 0 RED, because on SwiftShader every sampled frame differs (1 to 6 pixels), so the zero side of the hash row is never exercised
//   in the walk; a row now needs every hash to be twelve hex digits (Q26, Q28, Q29 red). Said plainly: the walk's "equal hashes where nothing differs" half is not exercised by these data; the ladder's k = 1 exercises it.
//   Q15 (the software launch with no flags) is 0 RED AND STAYS SO: this box has no GPU, so Chromium's own choice is SwiftShader and the flags change nothing here; on the rig the same row (recognised as software) would go red if the
//   first launch landed on the GPU. Q27 reaches that row through its input, which is the nearest this box can get.
//   THE HARDWARE PATH, rehearsed on a scratch copy (deleted afterwards) with SWEK_STACK_HW=1, the second launch scored as hardware, the clock jobs shrunk to 40, 20 and 10000 stacks and 1 + 2 x 2 frames, so that the verdict words, the
//   clock rows and the launch rows run on SwiftShader; the M9 and M10 words in that rehearsal (MISSED, MISSED) come from 40 and 20 stacks and say NOTHING about the rig: H01 clock repeats one fewer (1 red: the frames row);
//   H02 no read-back after a block (2 red); H03 an Arm V job drawn as Arm F (FIRST WRITTEN AS THE OTHER WAY ROUND, 0 red, because Arm F and Arm V are the same layout up to 1000 stacks; the page now sends a hash of every position and
//   the row compares it, so at 10000 the swap is red: 1 red); H04 clock draws a stack more (1 red); H05 hardware launch with no arguments (1 red: launched with the rung's arguments); H06 hardware launch given the software job list (1 red);
//   H07 warm-up one frame more (1 red); H08 and H09 (M10's and M9's bounds always true) flip the printed word to HELD with 0 red, as designed: the verdict lines are described words, not rows; H10 the hardware rows scored as
//   software prints D3 NOT READ twice instead of once.
//
// Run: node tools/ship/spriteStackJRun-selfcheck.mjs
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import * as THREE from "../../vendor/three/three.module.js";
import { voxelizeObject } from "../../ui/assetVoxelizer.js";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";
import { WEBGL_FLAGS, SOFT, hardwareLadder, climb, probeRenderer } from "./hardwareLadder.mjs";
import { VIEWS, stackFromVoxels, cpuRaster, rasterDiff, depthRange, frameFor } from "../../render/spriteStack.mjs";
import { armV, armF } from "../../render/spriteStackScale.mjs";
import { demoVoxels } from "../../render/spriteStackModel.mjs";
import { MODEL_IDS, MODEL_TITLES, modelOf, e1Jobs, e3Jobs, e3Held } from "../../render/spriteStackModels.mjs";
import { LADDER_K, WALK, widen, walk, depthRows, depthWords } from "../../render/spriteStackDepth.mjs";

const T_START = performance.now();
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const REPORT = gateReport("tools/ship/spriteStackJRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const verdict = (held) => (held === null ? "NOT READ" : held ? "HELD" : "MISSED");
const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };
const b64 = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString("base64");
const wire = (st) => ({ ...st, atlas: { ...st.atlas, data: undefined, b64: b64(st.atlas.data) } });

const W = WALK.width, H = WALK.height, V5 = VIEWS.V5;
const DEMO = stackFromVoxels(demoVoxels(THREE, voxelizeObject, 24));
const STACKS = { DEMO, ...Object.fromEntries(MODEL_IDS.map((id) => [id, stackFromVoxels(modelOf(id))])) };

// ---- the page: draws each job and sends back counts, comparisons and the clocks -------------------------------------------------------------------------
async function pageScript(payload) {
    const T = await import("/vendor/three/three.module.js");
    const SS = await import("/render/spriteStack.mjs");
    const SC = await import("/render/spriteStackScale.mjs");
    const SD = await import("/render/spriteStackDepth.mjs");
    const ST3 = await import("/render/spriteStackThree.js");
    const stacks = {};
    for (const [key, st] of Object.entries(payload.stacks)) { st.atlas.data = Uint8Array.from(atob(st.atlas.b64), (c) => c.charCodeAt(0)); stacks[key] = st; }
    const { renderer, scene, camera } = ST3.stackRenderer(T, document.getElementById("c"), { width: 64, height: 64, ox: 0, oy: 0 });
    const gl = renderer.getContext(), ext = gl.getExtension("WEBGL_debug_renderer_info");
    const out = { renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown", version: gl.getParameter(gl.VERSION), isGL2: typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext, results: [] };
    const px = new Uint8Array(4);
    const one = () => { renderer.clear(); renderer.render(scene, camera); };
    let syncs = 0;
    const sync = () => { syncs++; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
    const raw = (w, h) => { const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
    const sha = async (u8) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", u8))].map((b) => b.toString(16).padStart(2, "0")).join("");
    for (const job of payload.jobs) {
        const stack = stacks[job.stack], view = SS.VIEWS[job.view], r = { id: job.id, kind: job.kind, stack: job.stack };
        if (job.kind === "ladder") {
            const L = SC.armV(job.N, stack, view, job.width, job.height), m = ST3.stackMesh(T, stack, L.objects, view, L.frame);
            scene.add(m.mesh); renderer.setSize(job.width, job.height, false);
            const r0 = SS.depthRange(stack, view, L.objects, L.frame), u = m.material.uniforms.uDepth.value;
            r.materialDepth = [u.x, u.y]; r.r0 = r0;
            r.used = [];
            const draw = (range) => { u.set(range.min, range.max); r.used.push([u.x, u.y]); one(); return raw(job.width, job.height); };
            const ref = draw(r0); r.calls = renderer.info.render.calls; r.triangles = renderer.info.render.triangles; r.bytes = ref.length; r.refHash = (await sha(ref)).slice(0, 16);
            r.ladder = [];
            for (const k of job.ks) { const rg = SD.widen(r0, k), img = draw(rg), d = SD.diffFrames(ref, img); r.ladder.push({ k, differ: d.differ, covered: d.covered, maskDiffer: d.maskDiffer, min: rg.min, max: rg.max, hash: (await sha(img)).slice(0, 16) }); }
            scene.remove(m.mesh); m.dispose();
        } else if (job.kind === "walk") {
            const frame0 = { width: job.width, height: job.height, ox: 0, oy: 0 }, m = ST3.stackMesh(T, stack, job.objects, view, frame0);
            scene.add(m.mesh); renderer.setSize(job.width, job.height, false);
            const u = m.material.uniforms.uDepth.value, o = m.material.uniforms.uOrigin.value;
            let usedNow = null;
            const draw = (s, range) => { o.set(s.ox, s.oy); u.set(range.min, range.max); usedNow = [u.x, u.y, o.x, o.y]; one(); return raw(job.width, job.height); };
            r.samples = [];
            for (const s of job.samples) {
                const a = draw(s, s.exact), ua = usedNow, b = draw(s, s.stable), ub = usedNow, d = SD.diffFrames(a, b);
                r.samples.push({ frame: s.f, differ: d.differ, covered: d.covered, maskDiffer: d.maskDiffer, exact: s.exact, stable: s.stable, usedExact: ua, usedStable: ub, exactHash: (await sha(a)).slice(0, 12), stableHash: (await sha(b)).slice(0, 12) });
            }
            r.calls = renderer.info.render.calls; r.triangles = renderer.info.render.triangles;
            scene.remove(m.mesh); m.dispose();
        } else if (job.kind === "e1") {
            const m = ST3.stackMesh(T, stack, job.objects, view, job.frame);
            scene.add(m.mesh); renderer.setSize(job.frame.width, job.frame.height, false);
            one();
            const img = ST3.readFrame(renderer, job.frame), u8 = img.data; let s = "";
            for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
            r.rgba = btoa(s); r.width = img.width; r.height = img.height;
            scene.remove(m.mesh); m.dispose();
        } else if (job.kind === "e3") {
            const m = ST3.stackMesh(T, stack, job.objects, view, job.frame);
            scene.add(m.mesh); renderer.setSize(job.frame.width, job.frame.height, false);
            one(); r.calls = renderer.info.render.calls; r.triangles = renderer.info.render.triangles; r.stacks = job.stacks;
            scene.remove(m.mesh); m.dispose();
        } else if (job.kind === "clock") {
            const L = job.arm === "V" ? SC.armV(job.N, stack, view, job.width, job.height) : SC.armF(job.N, stack, view, job.width, job.height), m = ST3.stackMesh(T, stack, L.objects, view, L.frame);
            scene.add(m.mesh); renderer.setSize(job.width, job.height, false);
            r.arm = job.arm; r.N = job.N; r.thr = []; r.n = L.objects.length; r.frame = L.frame; r.objHash = (await sha(new TextEncoder().encode(JSON.stringify(L.objects)))).slice(0, 16);
            one(); r.calls = renderer.info.render.calls; r.triangles = renderer.info.render.triangles;
            const f0 = renderer.info.render.frame, s0 = syncs;
            for (let f = 0; f < payload.warm; f++) { one(); sync(); }
            for (let rep = 0; rep < payload.reps; rep++) { const t0 = performance.now(); for (let k = 0; k < payload.K; k++) one(); sync(); r.thr.push((performance.now() - t0) / payload.K); }
            r.frames = renderer.info.render.frame - f0; r.syncs = syncs - s0;
            scene.remove(m.mesh); m.dispose();
        } else throw new Error("no such job kind: " + job.kind);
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
        const payload = { stacks: Object.fromEntries(Object.entries(STACKS).map(([k, v]) => [k, wire(v)])), jobs, ...clocks };
        const t0 = performance.now();
        const res = await page.evaluate(pageScript, payload);
        res.label = label; res.args = args; res.clocks = clocks; res.secs = (performance.now() - t0) / 1000; res.pageErrors = errors;
        return res;
    } finally { await b.close(); srv.close(); }
}

// ============================================================================================================================================
sec("1. THE JOBS, AND THE CPU HALF OF ARM D (the walk's counts, D7 and D8: the same numbers on every box)");
const WALK_Z = walk(DEMO, V5, "z");
const SAMPLES = WALK_Z.sampled.map((e) => ({ f: e.f, ox: e.frame.ox, oy: e.frame.oy, exact: e.exact, stable: e.stable }));
{
    ok("the Round C model's stack is 18 slices on a 24 x 18 footprint (the model the ladder and the walk are drawn with, as in Round F)", DEMO.slices.length === 18 && DEMO.foot.join("x") === "24x18");
    ok("the four registered models are stacks of 24, 24, 60 and 22 slices", MODEL_IDS.map((id) => STACKS[id].slices.length).join() === "24,24,60,22");
    ok("the walk is the registered one: 120 frames, 3000 stacks in the world, and 12 sampled frames (0, 10, ... 110), each with a whole-pixel origin and an exact range inside its stable range",
        WALK_Z.frames === 120 && WALK_Z.world.objects.length === 3000 && SAMPLES.length === 12 && SAMPLES.every((s, i) => s.f === i * 10 && Number.isInteger(s.ox) && Number.isInteger(s.oy) && s.stable.min <= s.exact.min && s.stable.max >= s.exact.max));
    const z = WALK_Z, rr = z.list.map((e) => e.reach);
    say(`D-walk (CPU): Q = ${z.q}; stacks that can reach the frame run from ${Math.min(...rr)} to ${Math.max(...rr)}; the exact range changes on ${z.exactChanges} of ${z.frames} frames, the stable range on ${z.stableChanges}; frame 0's exact range is ${JSON.stringify(z.list[0].exact)}, frame 119's ${JSON.stringify(z.list[119].exact)}`);
    const wx = walk(DEMO, V5, "x");
    say(`UNREGISTERED reading, decided before any run (see the header): the same 3,000 stacks laid 100 wide and 30 deep and panned along x change their exact range on ${wx.exactChanges} of ${wx.frames} frames and their stable range on ${wx.stableChanges} (every row runs the whole width, so the reachable set keeps its extremes in z while any stack of each row is in view)`);
    ok("the depth walk's counts are whole numbers from 0 to 119, and the two ranges are read on the same frames", Number.isInteger(z.exactChanges) && Number.isInteger(z.stableChanges) && z.exactChanges >= 0 && z.exactChanges <= 119 && z.stableChanges >= 0 && z.stableChanges <= 119 && z.list.length === 120);
}
{
    ok("the walk's sampled origins are the origins of those frames in the walk itself (whole pixels, all twelve different: the pan is real, and no frame is drawn at the origin of another)",
        SAMPLES.every((s) => { const e = WALK_Z.list[s.f]; return e && e.frame.ox === s.ox && e.frame.oy === s.oy; }) && new Set(SAMPLES.map((s) => s.ox + "," + s.oy)).size === 12, SAMPLES.map((s) => s.oy).join(" "));
    const nonVacuous = SAMPLES.filter((s) => s.stable.min !== s.exact.min || s.stable.max !== s.exact.max).length;
    ok("the D9 comparison is not vacuous: at least 6 of the 12 sampled frames have a stable range that is NOT their exact range (else the two draws would be the same draw)", nonVacuous >= 6, `${nonVacuous} of 12 differ`);
}
const ladderJob = { id: "D-ladder", kind: "ladder", stack: "DEMO", view: "V5", N: 1000, width: W, height: H, ks: [...LADDER_K] };
const walkJob = { id: "D-walk", kind: "walk", stack: "DEMO", view: "V5", width: W, height: H, objects: WALK_Z.world.objects, samples: SAMPLES };
const e1All = MODEL_IDS.flatMap((id) => e1Jobs(STACKS[id]).map((j) => ({ ...j, kind: "e1", stack: id, id: `${id} ${j.id}` })));
const e3All = MODEL_IDS.flatMap((id) => e3Jobs(STACKS[id]).map((j) => ({ ...j, kind: "e3", stack: id, id: `${id} ${j.id}` })));
const clockJobs = [{ id: "ML Arm V 10000", kind: "clock", stack: "ML", arm: "V", N: 10000 }, { id: "ML Arm F 1000", kind: "clock", stack: "ML", arm: "F", N: 1000 }, { id: "DEMO Arm V 10000", kind: "clock", stack: "DEMO", arm: "V", N: 10000 }].map((j) => ({ ...j, view: "V5", width: W, height: H }));
{
    ok("every E1 job's frame is the frame frameFor gives for ITS OWN stack, view and yaw (a frame taken from another model would draw both sides in it and agree)", e1All.every((j) => JSON.stringify(j.frame) === JSON.stringify(frameFor(STACKS[j.stack], VIEWS[j.view], j.objects))) && e1All.every((j) => j.id.startsWith(j.stack + " E1 ")));
    ok("the jobs: one ladder, one walk, 32 E1 draws (4 models x V1, V2 x 4 yaws), 8 E3 scenes (4 models x 100, 1000), 3 clock jobs; every id is distinct", e1All.length === 32 && e3All.length === 8 && clockJobs.length === 3 && new Set([ladderJob, walkJob, ...e1All, ...e3All, ...clockJobs].map((j) => j.id)).size === 45);
    ok("the ladder is the Arm V scene at N = 1000 in the 1280 x 720 window with the five registered k", ladderJob.N === 1000 && ladderJob.width === 1280 && ladderJob.height === 720 && ladderJob.ks.join() === "1,1.5,3.5,13,50");
}

// ---- the jobs a launch runs -------------------------------------------------------------------------------------------------------------------------
const softJobs = [ladderJob, walkJob, ...e1All, ...e3All];
const hardJobs = [...softJobs, ...clockJobs];
const SOFT_CLOCKS = { warm: 0, reps: 0, K: 1 }, HARD_CLOCKS = { warm: 2, reps: 5, K: 20 };

const RUNS = [];
const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) say("no browser on this box, so the render half is NOT READ: " + skip);
else {
    const wantHw = process.platform === "win32" || process.env.SWEK_STACK_HW === "1";
    sec("2. SWIFTSHADER: the same software renderer on every box (every mechanics row and every bound is read; the bounds are described, not scored)");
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
            if (SOFT.test(hw.renderer)) say(`the "hardware" launch reported a SOFTWARE renderer (${hw.renderer}): it is read as software, and the bounds are NOT scored from it`);
        } catch (e) { ok("the hardware launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    } else say("section 3 (the box's own GPU) is not run here: not the rig and SWEK_STACK_HW is not 1");
}

// ============================================================================================================================================
const SCORED = [];
const decode = (r) => ({ width: r.width, height: r.height, data: new Uint8Array(Buffer.from(r.rgba, "base64")) });
RUNS.forEach((run, ri) => {
    if (!run || !run.results) return;
    const hardware = !SOFT.test(run.renderer), tag = hardware ? "" : " (a software renderer: described, not scored)", by = (id) => run.results.find((r) => r.id === id);
    sec(`${4 + ri}. THE ROWS ON "${run.renderer.slice(0, 80)}" (${hardware ? "a HARDWARE adapter" : "a SOFTWARE adapter"}, ${run.label})`);
    // ---- arm D
    const L = by("D-ladder"), Wk = by("D-walk");
    ok("the ladder's reference draw used R0 exactly: the page's own depthRange equals the range stackMaterial put in uDepth, and the frame is read back whole (1280 x 720 x 4 bytes), one draw call",
        L && L.materialDepth[0] === L.r0.min && L.materialDepth[1] === L.r0.max && L.bytes === W * H * 4 && L.calls === 1, L ? `R0 = ${JSON.stringify(L.r0)}` : "no ladder");
    const a1 = armV(1000, DEMO, V5, W, H), r0want = depthRange(DEMO, V5, a1.objects, a1.frame);
    ok("the page's R0 is the range the gate computes itself for the Arm V window of 1000 stacks, and the page set the uniform to R0 first and then to R0 widened by each registered k, exactly (the values read back from the uniform, not the ones it was asked for)",
        L.r0.min === r0want.min && L.r0.max === r0want.max && L.used.length === 1 + LADDER_K.length && L.used[0][0] === r0want.min && L.used[0][1] === r0want.max && LADDER_K.every((k, i) => { const w = widen(r0want, k); return L.used[i + 1][0] === w.min && L.used[i + 1][1] === w.max; }), `R0 ${JSON.stringify(L.r0)}`);
    ok("the ladder's counts agree with the frames' own hashes: a k whose frame hash equals the R0 frame's differs in no pixel, and one whose hash differs differs in at least one (two ways of counting)", L.ladder.every((x) => (x.differ === 0) === (x.hash === L.refHash)), L.ladder.map((x) => `${x.k}:${x.differ}${x.hash === L.refHash ? "=" : "!"}`).join(" "));
    ok("the walk's draws used the ranges and origins they were given: for each of the 12 frames, the uniforms read back at the exact draw are (exact range, origin) and at the stable draw (stable range, origin)",
        Wk.samples.length === 12 && Wk.samples.every((s, i) => { const j = SAMPLES[i]; return s.frame === j.f && s.usedExact.join() === [j.exact.min, j.exact.max, j.ox, j.oy].join() && s.usedStable.join() === [j.stable.min, j.stable.max, j.ox, j.oy].join(); }));
    ok("the walk's counts agree with the draws' own hashes: equal hashes where nothing differs, different hashes where something does", Wk.samples.every((s) => (s.differ === 0) === (s.exactHash === s.stableHash)), Wk.samples.map((s) => `${s.frame}:${s.differ}`).join(" "));
    ok("the walk drew all 3000 stacks of its world in ONE call: 2 * 3000 * 18 triangles (the page drew what the CPU counted, not a stack fewer)",
        Wk.calls === 1 && WALK_Z.world.objects.length === 3000 && Wk.triangles === 2 * WALK_Z.world.objects.length * DEMO.slices.length, `${Wk.calls} call(s), ${Wk.triangles} triangles`);
    ok("the walk's hashes are real hashes: twelve hex digits each, for both draws of every sampled frame (a stub or an empty string would agree with the zero side of the row above only by luck)",
        Wk.samples.every((s) => /^[0-9a-f]{12}$/.test(s.exactHash) && /^[0-9a-f]{12}$/.test(s.stableHash)) && /^[0-9a-f]{16}$/.test(L.refHash) && L.ladder.every((x) => /^[0-9a-f]{16}$/.test(x.hash)));
    const rowsD = depthRows(L.ladder, WALK_Z, Wk.samples);
    for (const r of rowsD) { if (r.hard) ok(`${r.id}: ${r.text}`, r.held, r.detail); else say(`${r.id} ${verdict(hardware ? r.held : null)}${hardware ? "" : " (software reading: " + (r.held ? "held" : "missed") + ")"}: ${r.text} -- ${r.detail}${tag}`); }
    say(`D-ladder, k: pixels differing (mask differing) of ${L.ladder[0].covered} covered -- ${L.ladder.map((x) => `${x.k}: ${x.differ} (${x.maskDiffer})`).join("; ")}; ranges ${L.ladder.map((x) => `${x.k}: [${x.min.toFixed(1)}, ${x.max.toFixed(1)}]`).join(" ")}`);
    say(`D-walk, sampled frames (exact draw against stable draw): ${Wk.samples.map((s) => `${s.frame}: ${s.differ}/${s.covered}`).join("; ")}`);
    say(`WORDS (D): ${depthWords(rowsD, L.ladder)}${tag}`);
    ok("every sampled draw read 12 distinct frames' worth of pixels, and no sampled exact draw or stable draw is blank (covered more than 100,000 pixels)", Wk.samples.length === 12 && Wk.samples.every((s) => s.covered > 100000), Wk.samples.map((s) => s.covered).join(", "));
    // ---- arm M: E1 and E3 per model
    let m7 = true, e1n = 0, e3n = 0;
    for (const id of MODEL_IDS) {
        const jobs = e1All.filter((j) => j.stack === id), bad = [];
        for (const j of jobs) {
            try {
                const g = decode(by(j.id)), ref = cpuRaster(STACKS[id], VIEWS[j.view], j.objects, j.frame), d = rasterDiff(g, ref);
                e1n++;
                if (!(g.width === j.frame.width && g.height === j.frame.height && d.differ === 0 && d.covered > 2000)) bad.push(`${j.id}: ${d.differ} differ of ${d.covered}`);
            } catch (e) { bad.push(`${j.id}: the comparison threw (${String((e && e.message) || e).slice(0, 80)})`); }
        }
        if (bad.length) m7 = false;
        ok(`E1 on ${id} (${MODEL_TITLES[id]}): the GPU render equals cpuRaster byte for byte (RGBA, every pixel) at yaws 0, 90, 180, 270 in V1 and in V2 -- 8 of 8 draws`, bad.length === 0, bad.length ? bad.join("; ") : "8 of 8 identical");
        const e3 = e3All.filter((j) => j.stack === id), eh = e3.every((j) => e3Held(by(j.id), STACKS[id].slices.length));
        e3n += e3.length;
        ok(`E3 on ${id}: with 100 and with 1000 stacks, ONE draw call and exactly 2 * stacks * ${STACKS[id].slices.length} slices triangles (${[100, 1000].map((N) => 2 * N * STACKS[id].slices.length).join(" and ")})`, eh, e3.map((j) => { const r = by(j.id); return `${r.stacks}: ${r.calls} call(s), ${r.triangles} triangles`; }).join("; "));
    }
    ok("every E1 draw was compared with cpuRaster and every E3 scene was read: 32 and 8 (four models; a model left out of the loop would leave M7 and M8 saying \"all four\" over three)", e1n === 32 && e3n === 8, `${e1n} E1 draws compared, ${e3n} E3 scenes read`);
    say(`M7 ${verdict(m7)}: E1 holds for all four models${tag}; M8 ${verdict(MODEL_IDS.every((id) => e3All.filter((j) => j.stack === id).every((j) => e3Held(by(j.id), STACKS[id].slices.length))))}: E3 holds for all four`);
    // ---- the clock (hardware launch only)
    const cl = clockJobs.map((j) => by(j.id)).filter(Boolean);
    if (cl.length) {
        const ck = run.clocks, want = ck.warm + ck.reps * ck.K;
        ok("every clock job ran the frames it says (three's own frame counter: warm-up + repeats x K renders) with ONE read-back after each warm-up frame and after each block of K, and drew ONE call", cl.every((r) => r.frames === want && r.syncs === ck.warm + ck.reps && r.thr.length === ck.reps && r.calls === 1), `${want} frames and ${ck.warm + ck.reps} read-backs a job (${ck.warm} + ${ck.reps} x ${ck.K})`);
        ok("every clock job drew the scene its id names: the page's stacks (by a hash of every position) and frame are the layout this gate computes for that arm and count (Arm F and Arm V differ from 10000 stacks up; 10000 and 1000 are the registered counts)",
            cl.every((r) => { const j = clockJobs.find((x) => x.id === r.id), L2 = (j.arm === "V" ? armV : armF)(j.N, STACKS[j.stack], V5, W, H); return r.n === L2.objects.length && JSON.stringify(r.frame) === JSON.stringify(L2.frame) && r.objHash === createHash("sha256").update(JSON.stringify(L2.objects)).digest("hex").slice(0, 16) && r.arm === j.arm && r.N === j.N; }),
            cl.map((r) => `${r.id}: ${r.n} stacks`).join("; "));
        const tm = (id) => median(by(id).thr);
        const mlV = tm("ML Arm V 10000"), mlF = tm("ML Arm F 1000"), dV = tm("DEMO Arm V 10000");
        for (const r of cl) say(`${r.stack} Arm ${r.arm} ${String(r.N).padStart(5)} stacks (${ck.reps} x ${ck.K} frames): throughput ${median(r.thr).toFixed(3)} ms a frame (min ${Math.min(...r.thr).toFixed(3)}); ${r.triangles} triangles`);
        const m9 = hardware ? mlV <= 4 * 0.705 : null, m10 = hardware ? mlF <= 33.3 : null;
        say(`M9 ${verdict(m9)}: ML (60 slices) in Arm V at N = 10000 takes at most 4 x the Round F model's 0.705 ms there (2.82 ms) -- ${mlV.toFixed(3)} ms${tag}`);
        say(`M10 ${verdict(m10)}: ML in Arm F at N = 1000 takes at most 33.3 ms -- ${mlF.toFixed(3)} ms${tag}`);
        say(`UNREGISTERED reading, the Round F model in this same launch: Arm V at 10000 takes ${dV.toFixed(3)} ms (Round F's rig figure was 0.705 ms), so ML is ${(mlV / dV).toFixed(1)} x of it here`);
        ok("every clock reading is a finite positive number (a verdict is not asserted)", cl.every((r) => r.thr.every((t) => t > 0 && Number.isFinite(t))));
        SCORED.push({ renderer: run.renderer, hardware, mlV, mlF, dV, m9, m10, m7, L, rowsD });
    } else SCORED.push({ renderer: run.renderer, hardware, m7, L, rowsD });
});

// ============================================================================================================================================
sec("9. THE GATE'S OWN CLOCK (row M11)");
{
    const secs = (performance.now() - T_START) / 1000, rig = process.platform === "win32";
    const m11 = rig ? secs <= 240 : null;
    say(`M11 ${verdict(m11)}: the gate takes 240 s or less on the rig -- ${secs.toFixed(1)} s${rig ? "" : " (not the rig: not scored)"}`);
    ok("the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{
    CLOCKS.push([curSec, +((performance.now() - tLast) / 1000).toFixed(1)]);
    REPORT.table("this gate's clock, by section (seconds)", ["section", "seconds"], [...CLOCKS, ["the whole gate", +((performance.now() - T_START) / 1000).toFixed(1)]], "taken on the box the report was taken on");
    const hw = SCORED.filter((s) => s.hardware && s.L);
    if (hw.length) REPORT.table("D-ladder: pixels differing from the R0 frame, by k (hardware adapters)", ["adapter", ...LADDER_K.map((k) => "k " + k)], hw.map((s) => [s.renderer, ...s.L.ladder.map((x) => x.differ)]), "software adapters are described, not scored");
    else REPORT.skip("the hardware read (D3 to D9, M9, M10)", "no hardware adapter on the box this report was taken on");
    if (!RUNS.length) REPORT.skip("the render rows", "no browser on the box this report was taken on");
    REPORT.write();
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
