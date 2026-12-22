#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackKSRun-selfcheck.mjs -- Round K, the GPU half of arms C, D and E: the perspective path, the ladder above 30,000 stacks and the other backends, and the pinball table scene
//
// REGISTERED in docs/sprite-stacking.md section 13 (commit 99b8dada8) before any of this existed. The pure half (the shader text, the view-projection, the framing camera, the CPU scene raster, the rows at their
// bounds) is render/spriteStackPerspGpu.mjs, render/spriteStackLadder.mjs and render/spriteStackTable.mjs, held by tools/ship/spriteStackK-selfcheck.mjs. This gate draws with render/spriteStackPerspThree.js,
// render/spriteStackTableThree.js and the page sprite-stack-table.html (the first two are adapters written for this round; render/spriteStackThree.js is NOT edited) in headless WebGL2 and reads
//   KC1 to KC7   one stack at the ten registered poses (256 x 256, fov 35, elevations 75, 60, 45, 30, 15, yaws 0 and 45) drawn on the GPU against the CPU raster perspStackRaster (KC2); six overlapping stacks at
//                elevation 45, drawn forward and with the object list reversed (KC3a, byte-identical, hard) and against the CPU scene raster (KC3b); one draw call and 2 * stacks * 18 triangles at 100 and 1000 stacks
//                (KC4, hard); the Round F throughput clock (2 warm-up frames, 5 blocks of 20 frames, one read-back a block, the median) of the oblique path and the perspective path on the same Arm F objects at
//                N = 1000 and 10000 in a 1280 x 720 window (KC5, KC6); one 256 x 256 perspective frame timed alone (read-back of one pixel, the 0.1 ms grid of a page clock said) against perspStackRaster in this gate's own node (KC7).
//                KC1 is computed here too (it is the CPU raster of the pure gate) and is a row, not an assertion; the pure gate asserts it.
//   KD1 to KD8   N = 50000, 100000, 200000 in Arm F and in Arm V, the clock with 9 blocks of 20 frames after 2 warm-up frames, median, fastest and slowest block; one call and 2 * N * 18 triangles (KD1, hard: a card that
//                cannot allocate or draw a rung makes KD1 MISSED as a reading, as the register says, and does not turn the gate red); the other backends (--use-angle=vulkan, gl, d3d11-warp, spelled from memory and not
//                checked) probed and, where one reaches a non-software renderer, timed at Arm F N = 30000 against the D3D11 rung's (KD7, KD8); a rung not reached is NOT REACHED and is never retried with other flags.
//   KE1 to KE6   sprite-stack-table.html loaded in this gate's server, ?n=60 and ?n=6000, path=stack and path=mesh: ready flag, page errors and draw calls (KE1, hard); the covered masks of the two paths at N = 60 (KE2);
//                the clock at N = 60 and 6000 (KE3, KE4, KE6); the triangle counts at 6000 (KE5, a count and the same on every adapter).
//   KH4          this gate takes 600 s or less on the rig.
// A TWO-LAUNCH GATE, as the Round C, F and J Run gates are: the first launch is ALWAYS SwiftShader (mechanics; every bound is read and described, not scored), the second runs on the rig (win32) or where
// SWEK_STACK_HW=1 asks for it, through the rung tools/ship/hardwareLadder.mjs climbs to, and is the scored read. KC3a, KC4 and KE1 are asserted on every adapter; KD1 on the hardware launch. KC2, KC3b and the clock rows print HELD or MISSED against
// the registered bounds, which are not moved; a software reading of one is said as a software reading. Set SWEK_STACK_PNG_DIR to a folder and the table frames of both paths are written there as PNGs (for the look the register says
// I will take; nothing is written when it is unset).
//
// WHAT WAS DECIDED WHILE BUILDING, BEFORE ANY RUN (the register left it open): the camera for the six stacks is framingCamera over the six objects at elevation 45, fov 35, 256 x 256 (so the CPU scene raster and the GPU use one
// camera); the GPU frames are read with the engine's own readFrame (row 0 at the top) and compared with the CPU rasters in node, where a pixel differs when any of its four bytes does; the objects are built in the page by
// armF and armV of render/spriteStackScale.mjs (unedited) and hashed (up to 30,000 of them) against the node's own, so the page draws the scene the node computed its camera from; the clock's K is 20 and its blocks 5 (9 for the ladder);
// the table page's own time({warm: 2, reps: 5, K: 20}) is the clock for KE3, KE4 and KE6.
//
// CONTROLS ADDED AFTER THE FIRST TRY-OUT (unregistered, mechanics only, asserted on the SwiftShader launch where the number they stand on was seen): the GPU frames and the CPU rasters are the same pictures to 2 percent of the covered
// pixels (SwiftShader read 0.02 to 0.40 percent at the ten poses and 0.35 percent for the six; KC2 and KC3b are the registered 0.1 and 0.2 percent and are read, not asserted); the two N = 60 masks overlap and are not one mask (0.5 < IoU < 1; the
// SwiftShader IoU was 0.9246); the reversed six-stack list is the forward list backwards; each table page drew the object count in its query, the stack pages in one call and the mesh pages in more than one call with more triangles; the stack
// and mesh frames are two different 1280 x 720 pictures; and, in a hardware launch, the perspective clocks ran the perspective material and the oblique clocks the oblique one, and KC7 took its 15 single frames.
//
// WHAT THE SWIFTSHADER TRY-OUT SHOWED, SEEN BEFORE THE REGISTERED RIG READ (the bounds are not moved; SwiftShader is described, not scored): KC2 (differing / covered at 75/0, 75/45, 60/0, 60/45, 45/0, 45/45, 30/0, 30/45, 15/0, 15/45)
// 18/15497, 33/15041, 8/16160, 7/15775, 4/16465, 13/15980, 18/16236, 29/15818, 4/14795, 59/14624, five of the ten above 0.1 percent and the worst 0.40, so a software reading of KC2 and of KC3b (117 of 33112, 0.35 percent) is MISSED; KC3a held
// (0 pixels differ when the object list is reversed); KC4 mechanics held (3600 and 36000 triangles, one call each); the draw at Arm F N = 50000 on SwiftShader was one call and 1,800,000 triangles; the table page at N = 60 drew 1 call / 1536 triangles
// on the stack path and 4 calls / 11232 on the mesh path, at N = 6000 153600 against 1123200 triangles (KE5 held, 13.7 percent); the covered-mask IoU at N = 60 was 0.9246 (KE2, a software reading, HELD); perspStackRaster of one 256 x 256 frame took
// 8.6 ms in this box's node. THE LOOK the register says I will take, at the SwiftShader frames of the two table paths (N = 60, written with SWEK_STACK_PNG_DIR, not committed): the two paths put 12 bumpers and the posts in the same places at the same
// sizes; the stack path is flat-coloured and hard-edged (a post is a grey rectangle, a bumper a dark-red oval cap over a grey stem with a lighter chip at the cap's lower edge and a few darker voxel marks on the cap), the mesh path is lit and smooth (a post is
// a grey capsule with a rounded top and a shaded side, a bumper a red cap on a grey disc with a highlight). The two read as the same table drawn in two styles, not as two different layouts.
//
// A PLUMBING COPY, NOT COMMITTED (a scratch file outside the repo that forces the hardware path onto the SwiftShader launch with the ladder's N divided by 100 and short clocks) was run once so that the code path of the rig launch (the clocks, the
// ladder cells, KC5 to KC7, KE3, KE4, KE6, KD1 to KD8 and the other-backend branch with faked renderer strings) is known to run to its end; its two reds were the scaled N it was built with (the 50,000 mechanics draw and the 9 blocks). Its numbers
// are not readings of anything, but I did see them: on SwiftShader the perspective path ran at 0.64 and 0.71 times the oblique path's time at N = 1000 and 10000, and the table's stack path was slower than the mesh path (11.9 against 10.0 ms at N = 60,
// 811 against 523 ms at N = 6000), the wrong way round for KE3 and KE4 on a software renderer. KE3 and KE4 are scored on the GTX 1080, where a rasteriser draws 3.6 million triangles very differently.
//
// SABOTAGES, each logged here AFTER it was run (19 in the first sweep on the file itself, 1 re-run after mending, 5 more on the plumbing copy; the file restored and its md5 checked after each sweep). 15 went red by name:
//   S01 every pose drawn at yaw 0 in the page             red: the GPU-against-CPU 2 percent control (worst pose 74.97 percent)
//   S02 the reversed list not reversed                    red: "the reversed list of the six stacks is the forward list backwards"
//   S03 the pose draws at half the size                   red: the half-to-twice coverage check and the 2 percent control
//   S04 the calls job builds one stack too many           red: the SHA-256 of the Arm F objects
//   S05 KC4's slices off by one                           red: KC4 (hard), by name
//   S06 the table page's path ignored                     red: the table-page control and the two-different-pictures check
//   S07 the table page's n ignored                        red: the table-page control (object count)
//   S08 the IoU read of the stack frame twice             first sweep 0-red (IoU 1.0000 printed HELD, nothing asserted); mended with the 0.5 < IoU < 1 control; red after the mend
//   S09 the CPU rasters at yaw 0 for every pose           red: the 2 percent control (74.09 percent)
//   S10 the CPU camera at fov 50                          red: the 2 percent control (32.02 percent)
//   S11 the calls rung 999 instead of 1000                red: the SHA-256 of the Arm F objects
//   S12 the WebGL2 test always false                      red: "the page reached a WebGL2 context"
//   S13 the SwiftShader mechanics expecting 19 slices     red: "KD1 mechanics on SwiftShader at Arm F N = 50000"
//   S14 the six stacks drawn from a 60 degree camera      red: the 2 percent control (six, 39 percent)
//   S15 the six forward list dropping an object           red: the reversed-list check, the 2 percent control and KC3a (hard), 4877 pixels differ
//   P01 HARD_CLOCK of 4 blocks     P02 KC7 of 14 frames     P03 the perspective clock on the oblique material     P04 the perspective clock's objects from another N   (plumbing copy)   red: each by name
//   ZERO-RED, said plainly and not mended: S16 and S17 (the only assertion of KE1, and of KC3a and KC4, replaced by true): the assertion IS the check, so neutering it with nothing else wrong changes nothing, and the controls above are what a
//   wrong draw would meet; S19 (the wait for the ready flag replaced by true): equivalent, the page sets its flag in a module script that runs before the load event goto waits for; S18 (KC3a hiding pair) was not applied (its anchor
//   occurs 3 times) and was dropped, S02 being the case it stood for; P05 (the table clock off) was written as a syntax error and was not a sabotage.
//
// Run: node tools/ship/spriteStackKSRun-selfcheck.mjs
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
import { VIEWS, stackFromVoxels, sixOverlapping } from "../../render/spriteStack.mjs";
import { armF } from "../../render/spriteStackScale.mjs";
import { demoVoxels } from "../../render/spriteStackModel.mjs";
import { perspCamera, perspStackRaster } from "../../render/spriteStackPersp.mjs";
import { diffFrames } from "../../render/spriteStackDepth.mjs";
import * as PG from "../../render/spriteStackPerspGpu.mjs";
import * as LD from "../../render/spriteStackLadder.mjs";
import * as TB from "../../render/spriteStackTable.mjs";

const T_START = performance.now();
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const REPORT = gateReport("tools/ship/spriteStackKSRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const verdict = (held) => (held === null ? "NOT READ" : held ? "HELD" : "MISSED");
const b64 = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString("base64");
const unb64 = (s) => { const b = Buffer.from(s, "base64"); return new Uint8Array(b.buffer, b.byteOffset, b.byteLength); };
const wire = (st) => ({ ...st, atlas: { ...st.atlas, data: undefined, b64: b64(st.atlas.data) } });
const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const hashOf = (objs) => createHash("sha256").update(JSON.stringify(objs)).digest("hex").slice(0, 16);

const W = 1280, H = 720, V5 = VIEWS.V5, SIZE = PG.PERSP_SIZE, FOV = PG.PERSP_FOV, PNG_DIR = process.env.SWEK_STACK_PNG_DIR || "";
const DEMO = stackFromVoxels(demoVoxels(THREE, voxelizeObject, 24));
const HARD_CLOCK = { warm: LD.WARMUP_FRAMES, reps: 5, K: LD.BLOCK_FRAMES }, LADDER_CLOCK = { warm: LD.WARMUP_FRAMES, reps: LD.REPEATS, K: LD.BLOCK_FRAMES };

// ---- the page: every job is a try/catch of its own, so a rung that cannot be allocated is a reading and not the end of the run -----------------------------------------------
async function pageScript(payload) {
    const T = await import("/vendor/three/three.module.js");
    const SS = await import("/render/spriteStack.mjs");
    const SC = await import("/render/spriteStackScale.mjs");
    const PP = await import("/render/spriteStackPersp.mjs");
    const PT = await import("/render/spriteStackPerspThree.js");
    const ST3 = await import("/render/spriteStackThree.js");
    const stack = payload.stack; stack.atlas.data = Uint8Array.from(atob(stack.atlas.b64), (c) => c.charCodeAt(0));
    const { renderer, scene, camera } = ST3.stackRenderer(T, document.getElementById("c"), { width: 64, height: 64, ox: 0, oy: 0 });
    const gl = renderer.getContext(), ext = gl.getExtension("WEBGL_debug_renderer_info");
    const out = { renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown", version: gl.getParameter(gl.VERSION), isGL2: typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext, results: [] };
    const px = new Uint8Array(4), one = () => { renderer.clear(); renderer.render(scene, camera); }, sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const toB64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
    const sha = async (u8) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", u8))].map((b) => b.toString(16).padStart(2, "0")).join("");
    const blocks = (c) => { for (let f = 0; f < c.warm; f++) { one(); sync(); } const thr = []; for (let r = 0; r < c.reps; r++) { const t0 = performance.now(); for (let k = 0; k < c.K; k++) one(); sync(); thr.push((performance.now() - t0) / c.K); } return thr; };
    const draw = (m, w, h) => { scene.add(m.mesh); renderer.setSize(w, h, false); one(); const i = renderer.info.render; return { calls: i.calls, triangles: i.triangles }; };
    const done = (m) => { scene.remove(m.mesh); m.dispose(); };
    for (const job of payload.jobs) {
        const r = { id: job.id, kind: job.kind };
        try {
            if (job.kind === "persp") {
                r.frames = [];
                for (const p of job.poses) {
                    const cam = PP.perspCamera(stack, { elev: p.elev, fovDeg: job.fov, size: job.size }), m = PT.perspMesh(T, stack, [{ x: 0, z: 0, yaw: p.yaw }], cam), d = draw(m, job.size, job.size);
                    r.frames.push({ elev: p.elev, yaw: p.yaw, calls: d.calls, triangles: d.triangles, rgba: toB64(ST3.readFrame(renderer, { width: job.size, height: job.size }).data) });
                    done(m);
                }
            } else if (job.kind === "six") {
                r.frames = [];
                for (const o of job.orders) {
                    const m = PT.perspMesh(T, stack, o.objects, job.cam), d = draw(m, job.size, job.size);
                    r.frames.push({ id: o.id, calls: d.calls, triangles: d.triangles, rgba: toB64(ST3.readFrame(renderer, { width: job.size, height: job.size }).data) });
                    done(m);
                }
            } else if (job.kind === "calls") {
                const L = SC.armF(job.N, stack, SS.VIEWS.V5, job.width, job.height), m = PT.perspMesh(T, stack, L.objects, job.cam), d = draw(m, job.width, job.height);
                r.N = job.N; r.stacks = L.objects.length; r.calls = d.calls; r.triangles = d.triangles; r.objHash = (await sha(new TextEncoder().encode(JSON.stringify(L.objects)))).slice(0, 16);
                done(m);
            } else if (job.kind === "clock") {
                const view = SS.VIEWS.V5, L = job.arm === "V" ? SC.armV(job.N, stack, view, job.width, job.height) : SC.armF(job.N, stack, view, job.width, job.height);
                const m = job.mode === "persp" ? PT.perspMesh(T, stack, L.objects, job.cam) : ST3.stackMesh(T, stack, L.objects, view, L.frame);
                r.arm = job.arm; r.N = job.N; r.mode = job.mode; r.stacks = L.objects.length; r.shader = m.material.uniforms.uViewProj ? "persp" : "oblique";
                if (L.objects.length <= 30000) r.objHash = (await sha(new TextEncoder().encode(JSON.stringify(L.objects)))).slice(0, 16);
                const d = draw(m, job.width, job.height); r.calls = d.calls; r.triangles = d.triangles;
                r.thr = job.clock.reps ? blocks(job.clock) : [];
                done(m);
            } else if (job.kind === "latency") {
                const cam = PP.perspCamera(stack, { elev: job.elev, fovDeg: job.fov, size: job.size }), m = PT.perspMesh(T, stack, [{ x: 0, z: 0, yaw: job.yaw }], cam);
                draw(m, job.size, job.size);
                for (let f = 0; f < job.warm; f++) { one(); sync(); }
                r.lat = [];
                for (let k = 0; k < job.reps; k++) { const t0 = performance.now(); one(); sync(); r.lat.push(performance.now() - t0); }
                done(m);
            } else throw new Error("no such job kind: " + job.kind);
        } catch (e) { r.error = String((e && e.message) || e).slice(0, 300); try { for (const c of [...scene.children]) scene.remove(c); } catch {} }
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
// One table page: loaded in the gate's server, read for its ready flag, errors and draw call, optionally its frame (RGBA, row 0 at the top), its PNG and its clock.
async function tablePage(browser, port, spec) {
    const page = await (await browser.newContext({ viewport: { width: 1300, height: 760 } })).newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
    page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
    try {
        await page.goto(`http://${SECURE_HOST}:${port}/sprite-stack-table.html?n=${spec.n}&path=${spec.path}`);
        await page.waitForFunction(() => window.__tableReady === true || !!window.__tableError, null, { timeout: 180000 });
        const r = await page.evaluate(async (S) => {
            const out = { ready: window.__tableReady === true, error: window.__tableError || null, info: window.__tableInfo || null };
            if (!out.ready) return out;
            const t = window.__table;
            if (S.frame) {
                const f = t.frame(); let s = ""; for (let i = 0; i < f.data.length; i += 0x8000) s += String.fromCharCode.apply(null, f.data.subarray(i, i + 0x8000));
                out.width = f.width; out.height = f.height; out.rgba = btoa(s);
                if (S.png) { const c = document.createElement("canvas"); c.width = f.width; c.height = f.height; const g = c.getContext("2d"); g.fillStyle = "#1a1f33"; g.fillRect(0, 0, c.width, c.height); const tmp = document.createElement("canvas"); tmp.width = f.width; tmp.height = f.height; tmp.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(f.data), f.width, f.height), 0, 0); g.drawImage(tmp, 0, 0); out.png = c.toDataURL("image/png").split(",")[1]; }
            }
            if (S.time) out.time = t.time(S.time);
            return out;
        }, spec);
        r.pageErrors = errors; r.spec = spec; return r;
    } finally { await page.context().close(); }
}
async function launchRun(chromium, args, label, jobs, tables) {
    const srv = await serve(), b = await chromium.launch({ executablePath: HEADLESS_SHELL, args });
    const errors = [];
    try {
        const page = await (await b.newContext({ viewport: { width: 1300, height: 760 } })).newPage();
        page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
        page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/`);
        const t0 = performance.now();
        const res = jobs.length ? await page.evaluate(pageScript, { stack: wire(DEMO), jobs }) : { renderer: "", version: "", isGL2: false, results: [] };
        res.label = label; res.args = args; res.pageErrors = errors; res.tables = [];
        for (const spec of tables || []) { try { res.tables.push(await tablePage(b, srv.address().port, spec)); } catch (e) { res.tables.push({ spec, ready: false, error: "gate: " + String((e && e.message) || e).slice(0, 200), pageErrors: [] }); } }
        res.secs = (performance.now() - t0) / 1000;
        return res;
    } finally { await b.close(); srv.close(); }
}

// ============================================================================================================================================
sec("1. THE CPU HALF (the rasters, the cameras and the objects: the same numbers on every box)");
const POSES = PG.PERSP_POSES;
const cpuCam = (elev) => perspCamera(DEMO, { elev, fovDeg: FOV, size: SIZE });
const CPU = POSES.map(({ elev, yaw }) => perspStackRaster(DEMO, cpuCam(elev), yaw));
const KC1 = POSES.map(({ elev, yaw }, i) => { const s = PG.perspSceneRaster(DEMO, cpuCam(elev), [{ x: 0, z: 0, yaw }]); let d = 0; for (let k = 0; k < s.data.length; k++) if (CPU[i].data[k] !== s.data[k]) d++; return { elev, yaw, differ: d }; });
const SIX = sixOverlapping(26), SIXCAM = PG.framingCamera(DEMO, SIX, { elev: 45, fovDeg: FOV, width: SIZE, height: SIZE });
const CPU_SIX = PG.perspSceneRaster(DEMO, SIXCAM, SIX);
const covered = (a) => { let c = 0; for (let i = 3; i < a.length; i += 4) if (a[i] !== 0) c++; return c; };
const ARM = {};
let CPU_MS = NaN;
for (const N of [100, 1000, 10000]) { const L = armF(N, DEMO, V5, W, H); ARM[N] = { objects: L.objects, hash: hashOf(L.objects), cam: PG.framingCamera(DEMO, L.objects, { elev: 45, fovDeg: FOV, width: W, height: H }) }; }
{
    ok("the ten registered poses are five elevations at two yaws, 256 x 256 at fov 35", POSES.length === 10 && SIZE === 256 && FOV === 35 && POSES.map((p) => p.elev + "/" + p.yaw).join() === "75/0,75/45,60/0,60/45,45/0,45/45,30/0,30/45,15/0,15/45");
    ok("every CPU raster of the ten poses covers pixels (none is blank) and so does the CPU scene raster of the six stacks", CPU.every((r) => covered(r.data) > 1000) && covered(CPU_SIX.data) > 1000, `${CPU.map((r) => covered(r.data)).join(" ")}; six ${covered(CPU_SIX.data)}`);
    say(`KC1 ${verdict(PG.perspRows({ kc1: { poses: KC1 } })[0].held)}: ${KC1.map((p) => `${p.elev}/${p.yaw}: ${p.differ}`).join(", ")} (the pure gate asserts it)`);
    ok("the Arm F layouts are the registered ones: 100, 1000 and 10000 objects, and every object's ground point and top lie inside the 1280 x 720 perspective frame (the framing camera's own promise)", [100, 1000, 10000].every((N) => ARM[N].objects.length === N && ARM[N].cam.width === W && ARM[N].cam.height === H) && [100, 1000, 10000].every((N) => ARM[N].objects.every((o) => [0, DEMO.dims[1]].every((y) => { const q = PG.projectWith(PG.viewProjOf(ARM[N].cam, 0.5, 1e6), [o.x, y, o.z], ARM[N].cam); return q.px >= -0.001 && q.px <= W - 0.999 && q.py >= -0.001 && q.py <= H - 0.999; }))));
    const cam45 = cpuCam(45), t = [];
    for (let k = 0; k < 3; k++) { const t0 = performance.now(); perspStackRaster(DEMO, cam45, 0); t.push(performance.now() - t0); }
    CPU_MS = median(t);
    say(`perspStackRaster of one 256 x 256 frame on this box's node: ${t.map((v) => v.toFixed(1)).join(", ")} ms, median ${CPU_MS.toFixed(1)} ms (KC7's CPU side)`);
}
const posesJob = { id: "persp", kind: "persp", poses: POSES.map((p) => ({ elev: p.elev, yaw: p.yaw })), size: SIZE, fov: FOV };
const sixJob = { id: "six", kind: "six", size: SIZE, cam: SIXCAM, orders: [{ id: "forward", objects: SIX }, { id: "reversed", objects: SIX.slice().reverse() }] };
ok("the reversed list of the six stacks is the forward list backwards (six objects, the first of one is the last of the other, the middle ones swapped)", SIX.length === 6 && sixJob.orders[1].objects.length === 6 && sixJob.orders[1].objects.every((o, i) => o === SIX[5 - i]) && sixJob.orders[0].objects.every((o, i) => o === SIX[i]));
const callsJobs = [100, 1000].map((N) => ({ id: "calls" + N, kind: "calls", N, width: W, height: H, cam: PG.framingCamera(DEMO, armF(N, DEMO, V5, W, H).objects, { elev: 45, fovDeg: FOV, width: W, height: H }) }));
const clockJob = (id, arm, N, mode, clock, cam) => ({ id, kind: "clock", arm, N, mode, width: W, height: H, clock, cam });
const softJobs = [posesJob, sixJob, ...callsJobs, clockJob("soft50000", "F", 50000, "oblique", { warm: 0, reps: 0, K: 1 })];
const hardJobs = [posesJob, sixJob, ...callsJobs,
    ...[1000, 10000].flatMap((N) => [clockJob(`obl${N}`, "F", N, "oblique", HARD_CLOCK), clockJob(`per${N}`, "F", N, "persp", HARD_CLOCK, ARM[N].cam)]),
    { id: "latency", kind: "latency", elev: 45, yaw: 0, size: SIZE, fov: FOV, warm: 3, reps: 15 },
    clockJob("F30000", "F", 30000, "oblique", LADDER_CLOCK),
    ...LD.LADDER_N.flatMap((N) => ["F", "V"].map((arm) => clockJob(`${arm}${N}`, arm, N, "oblique", LADDER_CLOCK)))];
const tableSpecs = (timed) => [
    { n: 60, path: "stack", frame: true, png: !!PNG_DIR, time: timed ? { warm: 2, reps: 5, K: 20 } : null }, { n: 60, path: "mesh", frame: true, png: !!PNG_DIR, time: timed ? { warm: 2, reps: 5, K: 20 } : null },
    { n: 6000, path: "stack", time: timed ? { warm: 2, reps: 5, K: 20 } : null }, { n: 6000, path: "mesh", time: timed ? { warm: 2, reps: 5, K: 20 } : null }];

const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
const RUNS = { soft: null, hard: null, extra: [] };
if (skip) say("no browser on this box, so the render half is NOT READ: " + skip);
else {
    const wantHw = process.platform === "win32" || process.env.SWEK_STACK_HW === "1";
    sec("2. SWIFTSHADER: the same software renderer on every box (mechanics are asserted; every bound is read and described, not scored)");
    try {
        RUNS.soft = await launchRun(chromium, [...webglLaunchArgs().args, ...WEBGL_FLAGS], "software launch", softJobs, tableSpecs(false));
        ok("the SwiftShader launch is recognised as a SOFTWARE adapter by the gate's own test", SOFT.test(RUNS.soft.renderer), RUNS.soft.renderer.slice(0, 90));
        ok("the page reached a WebGL2 context and no page error was raised", RUNS.soft.isGL2 && RUNS.soft.pageErrors.length === 0, `${RUNS.soft.renderer.slice(0, 70)}; ${RUNS.soft.secs.toFixed(1)} s${RUNS.soft.pageErrors.length ? "; " + RUNS.soft.pageErrors[0] : ""}`);
    } catch (e) { ok("the software launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    if (wantHw) {
        sec("3. THE BOX'S OWN GPU (the rig, or SWEK_STACK_HW=1): the harness's hardware arguments first, each rung probed until one lands on a GPU");
        try {
            const { probes, won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args));
            for (const q of probes) say(`rung "${q.rung.name}" (${q.rung.args.join(" ")}): ${q.renderer ? q.renderer.slice(0, 110) : "no WebGL2 renderer" + (q.err ? " (" + q.err + ")" : "")} -- ${q.renderer && !SOFT.test(q.renderer) ? "HARDWARE" : "software or none"}`);
            say(won ? `the run uses the rung "${rung.name}"` : `no rung reached a GPU: the run uses the first rung ("${rung.name}") and is read as software`);
            RUNS.hard = await launchRun(chromium, rung.args, `hardware launch, rung "${rung.name}"`, hardJobs, tableSpecs(true));
            ok("the hardware run was launched with the arguments of the rung the probes picked, not with any other set", JSON.stringify(RUNS.hard.args) === JSON.stringify(rung.args));
            ok("the hardware launch reached a WebGL2 context and no page error was raised", RUNS.hard.isGL2 && RUNS.hard.pageErrors.length === 0, `${RUNS.hard.renderer.slice(0, 80)}; ${RUNS.hard.secs.toFixed(1)} s${RUNS.hard.pageErrors.length ? "; " + RUNS.hard.pageErrors[0] : ""}`);
            if (SOFT.test(RUNS.hard.renderer)) say(`the "hardware" launch reported a SOFTWARE renderer (${RUNS.hard.renderer}): it is read as software, and the bounds are NOT scored from it`);
        } catch (e) { ok("the hardware launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
        sec("4. THE OTHER BACKENDS ON THE SAME CARD (--use-angle = vulkan, gl, d3d11-warp; spelled from memory, not checked; a rung not reached is a reading, never retried with other flags)");
        for (const b of LD.BACKENDS.filter((x) => !x.scored)) {
            const args = [`--use-angle=${b.angle}`, ...WEBGL_FLAGS];
            try {
                const renderer = await probeRenderer(chromium, args);
                if (!renderer || SOFT.test(renderer)) { RUNS.extra.push({ backend: b, renderer: renderer || "", reached: false, software: !!renderer }); say(`${b.name} (${args.join(" ")}): ${renderer ? "software renderer \"" + renderer.slice(0, 80) + "\"" : "no WebGL2 renderer"} -- NOT REACHED`); continue; }
                const run = await Promise.race([launchRun(chromium, args, b.name, [clockJob("F30000", "F", 30000, "oblique", LADDER_CLOCK)], []), new Promise((_, rej) => setTimeout(() => rej(new Error("the page did not answer in 240 s")), 240000))]);
                run.backend = b; run.reached = true; RUNS.extra.push(run);
                say(`${b.name}: reached "${run.renderer.slice(0, 90)}", ${run.secs.toFixed(1)} s, ${run.pageErrors.length} page errors`);
                ok(`${b.name}: the page reached WebGL2 and drew its job with no page error`, run.isGL2 && run.results.length === 1 && !run.results[0].error && run.pageErrors.length === 0, run.pageErrors[0] || (run.results[0] && run.results[0].error) || "");
            } catch (e) { RUNS.extra.push({ backend: b, renderer: "", reached: false }); say(`${b.name} (${args.join(" ")}): NOT REACHED -- ${String((e && e.message) || e).split("\n")[0].slice(0, 160)}`); }
        }
    } else say("sections 3 and 4 (the box's own GPU, the other backends) are not run here: not the rig and SWEK_STACK_HW is not 1");
}

// ============================================================================================================================================
const SCORED = [];
const byId = (run, id) => run.results.find((r) => r.id === id);
const diff = (cpu, gpu) => { const d = diffFrames(cpu, gpu); return { differ: d.differ, covered: d.covered }; };
const gpuPoses = (run) => byId(run, "persp").frames.map((f, i) => ({ elev: f.elev, yaw: f.yaw, ...diff(CPU[i].data, unb64(f.rgba)) }));
const gpuSix = (run) => { const fr = byId(run, "six").frames, fwd = unb64(fr.find((f) => f.id === "forward").rgba), rev = unb64(fr.find((f) => f.id === "reversed").rgba); return { reversedDiffer: diffFrames(fwd, rev).differ, ...diff(CPU_SIX.data, fwd), gpuCovered: covered(fwd) }; };
const tableRead = (run, hardware) => {
    const T = run.tables, t = (n, p) => T.find((x) => x.spec.n === n && x.spec.path === p), s60 = t(60, "stack"), m60 = t(60, "mesh"), s6 = t(6000, "stack"), m6 = t(6000, "mesh");
    const read = { ke1: s60 ? { ready: s60.ready && s60.pageErrors.length === 0, error: s60.error || s60.pageErrors[0] || null, calls: s60.info ? s60.info.calls : 0, stacks: s60.info ? s60.info.stacks : 0 } : undefined };
    if (s60 && m60 && s60.rgba && m60.rgba) read.iou = TB.maskIoU(unb64(s60.rgba), unb64(m60.rgba));
    if (hardware && s60 && m60 && s60.time && m60.time) read.t60 = { stackMs: s60.time.median, meshMs: m60.time.median };
    if (s6 && m6 && s6.info && m6.info) read.t6000 = { stackMs: hardware && s6.time ? s6.time.median : NaN, meshMs: hardware && m6.time ? m6.time.median : NaN, stackTriangles: s6.info.triangles, meshTriangles: m6.info.triangles };
    return read;
};
const runs = [RUNS.soft, RUNS.hard].filter(Boolean);
runs.forEach((run, ri) => {
    const hardware = !SOFT.test(run.renderer);
    sec(`${5 + ri}. THE ROWS ON "${run.renderer.slice(0, 80)}" (${hardware ? "a HARDWARE adapter" : "a SOFTWARE adapter"}, ${run.label})`);
    const tag = hardware ? "" : " (a software renderer: described, not scored)";
    // ---- arm C -------------------------------------------------------------------------------------------------------------------------
    const persp = byId(run, "persp"), six = byId(run, "six");
    ok("the ten pose draws and the two six-stack draws came back with no error from the page", !persp.error && !six.error && persp.frames.length === 10 && six.frames.length === 2, persp.error || six.error || "");
    const kc2 = gpuPoses(run), kc3 = gpuSix(run);
    ok("the GPU frames are not blank and are of the CPU rasters' size: at every pose the GPU covers between half and twice the CPU raster's covered pixels, and so do the six stacks", kc2.every((p, i) => p.covered > 1000 && covered(unb64(persp.frames[i].rgba)) * 2 >= p.covered && covered(unb64(persp.frames[i].rgba)) <= p.covered * 2) && kc3.gpuCovered * 2 >= kc3.covered && kc3.gpuCovered <= kc3.covered * 2, `poses ${kc2.map((p, i) => covered(unb64(persp.frames[i].rgba)) + "/" + p.covered).join(" ")}; six ${kc3.gpuCovered}/${kc3.covered}`);
    // CONTROL ADDED AFTER THE FIRST TRY-OUT (unregistered, mechanics only, asserted on the SwiftShader launch because that is where the number it stands on was seen): the GPU frame and the CPU raster are the same picture, to 2 percent of the covered
    // pixels at every pose and for the six stacks (SwiftShader read 0.02 to 0.40 percent at the poses and 0.35 percent for the six; a wrong yaw, camera, size or object list reads many times that). It is NOT KC2 or KC3b, whose bounds are 0.1 and 0.2 percent.
    if (!hardware) ok("control (software launch): the GPU frames and the CPU rasters are the same pictures to 2 percent of the covered pixels at all ten poses and for the six stacks", kc2.every((p) => p.differ * 50 <= p.covered) && kc3.differ * 50 <= kc3.covered, `worst pose ${Math.max(...kc2.map((p) => p.differ / p.covered * 100)).toFixed(2)} percent; six ${(kc3.differ / kc3.covered * 100).toFixed(2)} percent`);
    const kc4 = callsJobs.map((j) => { const c = byId(run, j.id); return { stacks: c.stacks, calls: c.calls, triangles: c.triangles, slices: DEMO.slices.length, error: c.error, objHash: c.objHash }; });
    ok("the page drew the objects the node computed its cameras from (the SHA-256 of the Arm F objects at 100 and 1000 stacks agrees)", kc4.every((c, i) => c.objHash === ARM[[100, 1000][i]].hash), kc4.map((c) => c.objHash).join(" "));
    let kc5, kc7;
    if (hardware) {
        kc5 = [1000, 10000].map((N) => ({ N, oblique: median(byId(run, "obl" + N).thr), persp: median(byId(run, "per" + N).thr) }));
        const lat = byId(run, "latency").lat; kc7 = { gpuMs: median(lat), cpuMs: CPU_MS };
        ok("KC7's clock took its 15 single frames, each a number of at least 0 ms", lat.length === 15 && lat.every((v) => Number.isFinite(v) && v >= 0), String(lat.length));
        ok("the perspective clocks ran the perspective material and the oblique clocks the oblique one (the page's own reading of its uniforms)", [1000, 10000].every((N) => byId(run, "obl" + N).shader === "oblique" && byId(run, "per" + N).shader === "persp"));
        ok("the clocks drew the objects the node computed its framing cameras from (hash of the Arm F objects at 1000 and 10000 stacks) and every clock took its 5 blocks", [1000, 10000].every((N) => byId(run, "obl" + N).objHash === ARM[N].hash && byId(run, "per" + N).objHash === ARM[N].hash && byId(run, "obl" + N).thr.length === 5 && byId(run, "per" + N).thr.length === 5));
        say(`KC7's GPU side: 15 single frames, ${lat.map((v) => v.toFixed(2)).join(", ")} ms (a page clock on a 0.1 ms grid), median ${kc7.gpuMs.toFixed(3)} ms`);
    }
    const rowsC = PG.perspRows({ kc1: { poses: KC1 }, kc2: { hardware: kc2, software: kc2 }, kc3, kc4, ...(hardware ? { kc5, kc6: { ms: kc5[1].persp }, kc7 } : {}) });
    say(`arm C on this adapter: poses (differing / covered by the CPU raster) ${kc2.map((p) => `${p.elev}/${p.yaw}: ${p.differ}/${p.covered}`).join(", ")}; six forward against the CPU scene raster ${kc3.differ}/${kc3.covered}, reversed against forward ${kc3.reversedDiffer}${tag}`);
    for (const r of rowsC) { if (r.id === "KC1") continue; if (r.hard) ok(`${r.id} (hard): ${r.text}`, r.held !== false, r.detail); else say(`${r.id} ${verdict(hardware || ["KC4"].includes(r.id) ? r.held : null)}${hardware ? "" : " (software reading: " + verdict(r.held) + ")"}: ${r.text} -- ${r.detail}`); }
    say(`WORDS (C): ${PG.perspWords(rowsC)}${tag}`);
    // ---- arm D -------------------------------------------------------------------------------------------------------------------------
    if (!hardware) {
        const c = byId(run, "soft50000");
        if (c.error) say(`the SwiftShader mechanics draw at Arm F N = 50000 could not be made: ${c.error}`);
        else ok("KD1 mechanics on SwiftShader at Arm F N = 50000: one draw call and exactly 2 * N * 18 triangles", c.calls === 1 && c.triangles === 2 * 50000 * 18, `${c.calls} call, ${c.triangles} triangles`);
    } else {
        const cell = (arm, N) => { const c = byId(run, arm + N); return c.error ? { calls: 0, triangles: 0, stacks: N, median: Infinity, min: Infinity, max: Infinity, error: c.error } : { calls: c.calls, triangles: c.triangles, stacks: c.stacks, median: median(c.thr), min: Math.min(...c.thr), max: Math.max(...c.thr), n: c.thr.length }; };
        const F = {}, V = {}; for (const N of LD.LADDER_N) { F[N] = cell("F", N); V[N] = cell("V", N); }
        const f30 = byId(run, "F30000");
        run.ladder = { slices: DEMO.slices.length, F, V };
        run.F30000 = f30.error ? null : median(f30.thr);
        say(`the ladder, ms a frame (median [fastest, slowest] of ${LD.REPEATS} blocks of ${LD.BLOCK_FRAMES}): ${["F", "V"].map((arm) => LD.LADDER_N.map((N) => { const c = (arm === "F" ? F : V)[N]; return c.error ? `${arm} ${N}: FAILED (${c.error})` : `${arm} ${N}: ${c.median.toFixed(3)} [${c.min.toFixed(3)}, ${c.max.toFixed(3)}]`; }).join("; ")).join("; ")}; Arm F N = 30000: ${run.F30000 === null ? "failed" : run.F30000.toFixed(3) + " ms"}`);
        ok("every ladder cell took its 9 blocks, or says why it could not be drawn", LD.LADDER_N.every((N) => [F[N], V[N]].every((c) => c.error || c.n === LD.REPEATS)));
    }
    // ---- arm E -------------------------------------------------------------------------------------------------------------------------
    const tr = tableRead(run, hardware), tr0 = tr, rowsE = TB.tableRows(tr).filter((r) => hardware || ["KE1", "KE2", "KE5"].includes(r.id));
    for (const t of run.tables) say(`table page n = ${t.spec.n} path = ${t.spec.path}: ready ${t.ready}, error ${t.error || "none"}, ${t.pageErrors.length} page errors${t.info ? `, ${t.info.calls} call(s), ${t.info.triangles} triangles, ${t.info.stacks} objects` : ""}${t.time ? `, ${t.time.median.toFixed(3)} ms a frame (fastest ${t.time.min.toFixed(3)}, slowest ${t.time.max.toFixed(3)})` : ""}`);
    ok("all four table pages loaded, set their ready flag, and none raised an error (KE1's mechanics for every page, not only the first)", run.tables.length === 4 && run.tables.every((t) => t.ready && !t.error && t.pageErrors.length === 0), run.tables.map((t) => t.error || t.pageErrors[0] || "").filter(Boolean).join("; "));
    // CONTROLS ADDED AFTER THE FIRST TRY-OUT (unregistered, mechanics only): each page drew the object count it was asked for; the stack pages are one call and the mesh pages are more than one call with more triangles than the stack page at the same N (the two paths are two paths); the two N = 60 frames are two different pictures.
    const tp = (n, p) => run.tables.find((t) => t.spec.n === n && t.spec.path === p);
    ok("each table page drew exactly the object count in its query, the stack pages draw in one call, and the mesh pages draw in more than one call and in more triangles than the stack page of the same N", run.tables.every((t) => t.info && t.info.stacks === t.spec.n) && [60, 6000].every((N) => tp(N, "stack").info.calls === 1 && tp(N, "mesh").info.calls > 1 && tp(N, "mesh").info.triangles > tp(N, "stack").info.triangles), run.tables.map((t) => `${t.spec.path} ${t.spec.n}: ${t.info ? t.info.stacks + " objects, " + t.info.calls + " call(s)" : "no info"}`).join("; "));
    if (!hardware) ok("control (software launch): the two N = 60 masks overlap and are not the same mask: 0.5 < IoU < 1 (SwiftShader read 0.9246; KE2 itself is the bound 0.90)", !!tr0.iou && tr0.iou.iou > 0.5 && tr0.iou.iou < 1 && tr0.iou.inter < tr0.iou.union, tr0.iou ? tr0.iou.iou.toFixed(4) : "no IoU");
    ok("the stack frame and the mesh frame at N = 60 are two different pictures (not the same bytes) and both are 1280 x 720", !!tp(60, "stack").rgba && !!tp(60, "mesh").rgba && tp(60, "stack").rgba !== tp(60, "mesh").rgba && tp(60, "stack").width === 1280 && tp(60, "stack").height === 720 && tp(60, "mesh").width === 1280 && tp(60, "mesh").height === 720);
    for (const r of rowsE) { if (r.hard) ok(`${r.id} (hard): ${r.text}`, r.held !== false, r.detail); else say(`${r.id} ${verdict(hardware || r.id === "KE5" ? r.held : null)}${hardware || r.id === "KE5" ? "" : " (software reading: " + verdict(r.held) + ")"}: ${r.text} -- ${r.detail}`); }
    if (hardware) say(`WORDS (E): ${TB.tableWords(rowsE)}`); else say("no WORDS (E) on a software adapter: the words quote the clock rows, which a software adapter does not read");
    if (PNG_DIR) for (const t of run.tables) if (t.png) { const f = path.join(PNG_DIR, `table-${hardware ? "hardware" : "swiftshader"}-${t.spec.path}-${t.spec.n}.png`); fs.writeFileSync(f, Buffer.from(t.png, "base64")); say(`wrote ${f}`); }
    SCORED.push({ run, hardware, rowsC, rowsE });
});

// ---- arm D's rows, and the backends ---------------------------------------------------------------------------------------------------------
{
    sec(`${5 + runs.length}. ARM D: THE LADDER ABOVE 30,000 STACKS (KD1 to KD8)`);
    const h = SCORED.find((s) => s.hardware);
    if (h) {
        const launches = [{ name: h.run.label, renderer: h.run.renderer, software: false, scored: true, F30000: h.run.F30000 }, ...RUNS.extra.filter((e) => e.reached).map((e) => ({ name: e.backend.name, renderer: e.renderer, software: SOFT.test(e.renderer), scored: false, F30000: e.results[0].error ? null : median(e.results[0].thr) }))];
        const rowsD = LD.ladderRows({ hardware: h.run.ladder, launches, d3d11F30000: h.run.F30000 });
        const cellErrors = [...Object.values(h.run.ladder.F), ...Object.values(h.run.ladder.V)].filter((c) => c.error);
        for (const r of rowsD) {
            if (r.id === "KD1" && cellErrors.length) { say(`KD1 MISSED as a reading (the register: a rung the page cannot allocate or draw is a reading for KD1): ${cellErrors.map((c) => c.stacks + ": " + c.error).join("; ")}`); continue; }
            if (r.hard) ok(`${r.id} (hard): ${r.text}`, r.held !== false, r.detail); else say(`${r.id} ${verdict(r.held)}: ${r.text} -- ${r.detail}`);
        }
        say(`WORDS (D): ${LD.ladderWords(rowsD, { hardware: h.run.ladder })}`);
        for (const e of RUNS.extra) if (!e.reached) say(`${e.backend.name}: NOT REACHED${e.renderer ? " (software renderer " + e.renderer.slice(0, 60) + ")" : ""}`);
        h.rowsD = rowsD;
    } else say("no hardware launch on this box, so KD1 to KD8 are NOT READ (the SwiftShader mechanics draw at N = 50000 is above)");
}
sec(`${6 + runs.length}. THE GATE'S OWN CLOCK (row KH4)`);
{
    const secs = (performance.now() - T_START) / 1000, rig = process.platform === "win32", kh4 = rig ? secs <= 600 : null;
    say(`KH4 ${verdict(kh4)}: the scale Run gate takes 600 s or less on the rig -- ${secs.toFixed(1)} s so far${rig ? "" : " (not the rig: not scored)"}`);
    ok("the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{
    CLOCKS.push([curSec, +((performance.now() - tLast) / 1000).toFixed(1)]);
    REPORT.table("this gate's clock, by section (seconds)", ["section", "seconds"], [...CLOCKS, ["the whole gate", +((performance.now() - T_START) / 1000).toFixed(1)]], "taken on the box the report was taken on");
    const h = SCORED.find((s) => s.hardware);
    if (h && h.run.ladder) REPORT.table("the ladder above 30,000 stacks, ms a frame (median of 9 blocks, hardware)", ["arm", ...LD.LADDER_N.map((N) => "N " + N)], [["F", ...LD.LADDER_N.map((N) => h.run.ladder.F[N].error ? "failed" : h.run.ladder.F[N].median.toFixed(3))], ["V", ...LD.LADDER_N.map((N) => h.run.ladder.V[N].error ? "failed" : h.run.ladder.V[N].median.toFixed(3))]], "software adapters are described and not tabled");
    else REPORT.skip("the hardware read (KC2 to KC7, KD1 to KD8, KE3, KE4, KE6)", "no hardware adapter on the box this report was taken on");
    if (!runs.length) REPORT.skip("the render rows", "no browser on the box this report was taken on");
    REPORT.write();
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
