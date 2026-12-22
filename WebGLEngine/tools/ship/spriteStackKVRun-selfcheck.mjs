#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackKVRun-selfcheck.mjs -- Round K, the GPU half of arms A and B: is the depth-range change visible, and why is the hardware's count about ten times the software's
//
// REGISTERED in docs/sprite-stacking.md section 13 (commit 99b8dada8) before any of this existed. The pure half (the fragment search, the percentiles, the rows KA1-KA5 and KB1-KB9 at their bounds) is
// render/spriteStackFlicker.mjs, held by tools/ship/spriteStackK-selfcheck.mjs. This gate draws with render/spriteStackThree.js (NOT edited) in headless WebGL2 and reads
//   KA1 to KA5   the walk of Round J (3,000 stacks of the Round C model, 120 frames, view V5, 1280 x 720) at its 12 sampled frames: each drawn twice with its exact range (KA1, hard); the exact range against the
//                walk-wide range (KA2 to KA4); and at the first 12 frames where the stable range changes, the frame with its new stable range against the previous frame's stable range (KA5). Only uDepth differs
//                between two draws of a frame, set after stackMaterial has made the material, as in Round J. Every comparison's changed pixels are returned with their position and both colours (up to 5,000)
//                and the first 40 of each are PRINTED, so the picture can be drawn afterwards; the picture is a description, not a row. No row says a person can see a changed pixel.
//   KB1 to KB9   gl.getParameter(gl.DEPTH_BITS) and the unmasked renderer on every launch (KB1); the Arm V scene at N = 1000 at k = 1.5, 3.5, 13, 50, each changed pixel's runner-up gap computed in node by the CPU
//                fragment search in quanta of the wider range (KB2 to KB4); the depth planes (two full-frame quads, A then B, B behind A by d quanta, d = 0, 1, 2, 4, 8, 16, 32, 64, and 0.5 as an UNREGISTERED probe)
//                (KB5 to KB7); the k = 13 count against SwiftShader's (KB9) and on every other backend the rig reaches (KB8).
//   KH3          this gate takes 300 s or less on the rig.
// KA1, KB2 and KB5 are mechanics (the controls and the consistency of the search): a miss is a defect to fix, not to budget away. The other rows print HELD or MISSED against the registered bounds, which are not
// moved; the pixel counts and the depth planes are scored on the rig's hardware launch (the D3D11 rung), and a SwiftShader reading of a bound is described and not scored. A backend that is not reached is NOT READ.
//
// WHAT WAS DECIDED WHILE BUILDING, BEFORE ANY RUN (the register left it open): the page flips the changed pixels' rows to the top-down convention of cpuRaster before the node-side search reads them (gl.readPixels
// is bottom-up); the depth planes' positions are written in clip space in the vertex buffer in float32, whose spacing near clip z = -0.25 is a quarter to an eighth of a window-depth quantum, so the sub-quantum phase
// the register asks for is as fine as float32 allows and the 0.5 probe is only as meaningful as that; the other backends are launched with `--use-angle=<name>` and the usual WebGL flags and run the ladder
// at k = 1 and 13 and the planes only (the walk is the hardware launch's); a backend whose launch or page throws, or whose renderer is empty or software, is "not reached" and is not retried with other flags.
//
// CONTROLS ADDED AFTER THE FIRST TRY-OUT (unregistered, mechanics only, asserted on the SwiftShader launch because that is where the number they stand on was seen): the changed pixels the page returns are the right way up
// (200 of 201 had both of their colours among the three nearest fragments the CPU search finds on their centre ray; the bound is 3 in 4 and at least 40 pixels); the planes are the right way round at 64 quanta
// (0 of 921,600 misordered on SwiftShader); the exact and the walk-wide range disagree somewhere in the 12 samples (81 pixels) and the new and the previous stable range disagree somewhere in the 12 switches (21 pixels);
// an independent SHA-256 of the two draws of KA1 agrees with the page's pixel count; what is handed to the rows is what was drawn (ranges, 8 plane offsets, the ladder's keys).
//
// WHAT THE SWIFTSHADER TRY-OUT SHOWED, SEEN BEFORE THE REGISTERED RIG READ (the bounds are not moved; SwiftShader is described, not scored): KA1 0 differing pixels at all 12 frames; exact against walk-wide 4 to 9 pixels of about
// 654,580 per frame; at the switches 0 to 3; the ladder at N = 1000 (pixels differing from R0): k = 1.5: 7, 3.5: 16, 13: 62, 50: 234; the depth planes: all 921,600 pixels misordered at offset 0, none at 1, 2, 4 ... 64 and none at the
// unregistered 0.5; DEPTH_BITS 24. Nearly every changed pixel has a runner-up gap of exactly 0 quanta (two fragments at one depth: slices of neighbouring stacks that lie in one plane) and the winner flips when the range
// changes the rounding. NOT ALL: at k = 50 two of 234 changed pixels have a gap of 1,703 quanta, and the walk's pixel at x = 747 (sample 0, y = 548) has a gap of 25,343 quanta of the walk-wide range, which no rounding of depth
// explains. I looked at that one by hand (a scratch probe, not committed): the CPU search puts the pixel's texel coordinate for the neighbouring stack's slice at 17.0029 in a 18-row tile, i.e. 0.003 of a texel inside a transparent
// row, and the GPU shows the opaque row above it: a fragment the exact-arithmetic CPU search does not list, drawn at the same depth as the winner, so it is a tie after all and the CPU gap is wrong for that pixel. That is one pixel
// explained by hand; the other outliers were not examined. It means KB3's gap is the gap the exact CPU search finds and is an upper bound on a tie-free gap only where no such fragment is missed: a reading, said again in section 14.
//
// SABOTAGES, each logged here AFTER it was run (19 in the first sweep, 5 re-run after mending, 3 more; the file restored and its md5 checked after each sweep). 17 went red by name:
//   K01 the page's changed pixels left bottom-up            red: the orientation control and KB2 on the software launch's own pixels
//   K02 KA1's second draw uses the wide range               red: KA1 (hard), by name, 0: 6, 10: 6, ...
//   K03 the planes drawn in the other order                 red: KB5 (hard), 0 of 921,600
//   K04 plane B in front of plane A by d quanta             red: the planes-the-right-way-round control, 921,600 of 921,600 misordered at 64
//   K05 the walk-wide draw uses the exact range             red: the exact-against-wide control, 0 pixels in all
//   K06 the gap search given x and y swapped                red: KB2 on the software launch's pixels
//   K07 a switch's previous range taken from two frames back  red by a throw ("the gate ended before its summary line"), not by a named row
//   K08 the sampled frames carry the stable range as exact  red: "every sampled frame carries its own exact range ..."
//   K09 the ladder scene at 900 stacks                      red: the triangle count, the page's R0 against this gate's, and the orientation control
//   K10 DEPTH_BITS returned as a string                     red: the DEPTH_BITS control
//   K11 the gap search given the unwidened range at k = 13   red: "what is handed to the rows is what was drawn"
//   K12 the walk's origin forgotten in the page             red: "every sampled draw covered more than 100,000 pixels" and the orientation control
//   K13 the WebGL2 test always false                        red: "the page reached a WebGL2 context"
//   K15 the planes keep 7 offsets                           red: "what is handed to the rows is what was drawn"
//   K17 the walk's frame count 119                          red: "the walk is the registered one"
//   K18 the changed-pixel cap 5 (first sweep 0-red: said, not asserted; mended with a check on the constant)   red after the mend
//   K19 the switch pairs drawn at one range (first sweep 0-red; mended with the switches control)            red after the mend
//   K14b KA1's second draw uses the wide range AND the comparison is a frame with itself (the K14 pair that hides a real difference)   red: the SHA-256 check
//   ZERO-RED, said plainly and not mended (each is an equivalent mutant or an assertion removed):
//   K14 KA1's comparison of a frame with itself, alone: when the two draws really are identical a frame compared with itself reads 0 exactly as the pair does; K14b shows it is caught when the draws differ.
//   K16 and K16b the only assertion of KA1 replaced by true (with and without a wrong second draw): the assertion IS the check; the SHA-256 row is a consistency check between two counts and does not replace it.
//   K20 the hash of the second draw taken of the first: with identical draws the hashes agree either way; it matters only when the draws differ, where K14b is the mutant that shows the row works.
//
// Run: node tools/ship/spriteStackKVRun-selfcheck.mjs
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
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";
import { WEBGL_FLAGS, SOFT, hardwareLadder, climb, probeRenderer } from "./hardwareLadder.mjs";
import { VIEWS, stackFromVoxels, depthRange } from "../../render/spriteStack.mjs";
import { armV } from "../../render/spriteStackScale.mjs";
import { demoVoxels } from "../../render/spriteStackModel.mjs";
import { WALK, widen, walk } from "../../render/spriteStackDepth.mjs";
import * as FL from "../../render/spriteStackFlicker.mjs";
import { BACKENDS } from "../../render/spriteStackLadder.mjs";

const T_START = performance.now();
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const REPORT = gateReport("tools/ship/spriteStackKVRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const verdict = (held) => (held === null ? "NOT READ" : held ? "HELD" : "MISSED");
const b64 = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString("base64");
const wire = (st) => ({ ...st, atlas: { ...st.atlas, data: undefined, b64: b64(st.atlas.data) } });

const W = WALK.width, H = WALK.height, V5 = VIEWS.V5, LIST_CAP = 5000;
const DEMO = stackFromVoxels(demoVoxels(THREE, voxelizeObject, 24));
const KS_FULL = [1, 1.5, 3.5, 13, 50], KS_LIGHT = [1, 13];

// ---- the page: draws each job, compares in the page where it can, and returns counts and changed-pixel lists ---------------------------------------------------
async function pageScript(payload) {
    const T = await import("/vendor/three/three.module.js");
    const SS = await import("/render/spriteStack.mjs");
    const SC = await import("/render/spriteStackScale.mjs");
    const SD = await import("/render/spriteStackDepth.mjs");
    const FLK = await import("/render/spriteStackFlicker.mjs");
    const ST3 = await import("/render/spriteStackThree.js");
    const stack = payload.stack; stack.atlas.data = Uint8Array.from(atob(stack.atlas.b64), (c) => c.charCodeAt(0));
    const { renderer, scene, camera } = ST3.stackRenderer(T, document.getElementById("c"), { width: 64, height: 64, ox: 0, oy: 0 });
    const gl = renderer.getContext(), ext = gl.getExtension("WEBGL_debug_renderer_info");
    const out = { renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown", version: gl.getParameter(gl.VERSION), isGL2: typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext, depthBits: gl.getParameter(gl.DEPTH_BITS), results: [] };
    const one = () => { renderer.clear(); renderer.render(scene, camera); };
    const raw = (w, h) => { const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
    const sha = async (u8) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", u8))].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
    const flip = (list, h) => list.map((p) => ({ x: p.x, y: h - 1 - p.y, sev: p.sev, a: p.a, b: p.b }));
    const compare = (a, b, w, h) => { const d = SD.diffFrames(a, b), all = FLK.changedList(a, b, w); return { differ: d.differ, covered: d.covered, maskDiffer: d.maskDiffer, truncated: all.length > payload.cap, list: flip(all.slice(0, payload.cap), h) }; };
    for (const job of payload.jobs) {
        const view = SS.VIEWS[job.view || "V5"], r = { id: job.id, kind: job.kind };
        if (job.kind === "ladder") {
            const L = SC.armV(job.N, stack, view, job.width, job.height), m = ST3.stackMesh(T, stack, L.objects, view, L.frame);
            scene.add(m.mesh); renderer.setSize(job.width, job.height, false);
            const r0 = SS.depthRange(stack, view, L.objects, L.frame), u = m.material.uniforms.uDepth.value;
            const draw = (range) => { u.set(range.min, range.max); one(); return raw(job.width, job.height); };
            const ref = draw(r0); r.calls = renderer.info.render.calls; r.triangles = renderer.info.render.triangles; r.r0 = r0; r.ladder = [];
            for (const k of job.ks) { const rg = SD.widen(r0, k), img = draw(rg), c = compare(ref, img, job.width, job.height); r.ladder.push({ k, differ: c.differ, covered: c.covered, maskDiffer: c.maskDiffer, truncated: c.truncated, list: k === 1 ? [] : c.list.map((p) => [p.x, p.y]), head: k === 1 ? [] : c.list.slice(0, 100) }); }
            scene.remove(m.mesh); m.dispose();
        } else if (job.kind === "walkvis") {
            const frame0 = { width: job.width, height: job.height, ox: 0, oy: 0 }, m = ST3.stackMesh(T, stack, job.objects, view, frame0);
            scene.add(m.mesh); renderer.setSize(job.width, job.height, false);
            const u = m.material.uniforms.uDepth.value, o = m.material.uniforms.uOrigin.value;
            const draw = (s, range) => { o.set(s.ox, s.oy); u.set(range.min, range.max); one(); return raw(job.width, job.height); };
            r.samples = []; r.switches = [];
            for (const s of job.samples) {
                const a = draw(s, s.exact), a2 = draw(s, s.exact), w = draw(s, job.wide), t = SD.diffFrames(a, a2), c = compare(a, w, job.width, job.height);
                r.samples.push({ frame: s.f, twice: { differ: t.differ, covered: t.covered, hashes: [await sha(a), await sha(a2)] }, vsWalk: { differ: c.differ, covered: c.covered, truncated: c.truncated, list: c.list } });
            }
            for (const s of job.switches) {
                const a = draw(s, s.cur), b = draw(s, s.prev), c = compare(b, a, job.width, job.height);
                r.switches.push({ frame: s.f, differ: c.differ, covered: c.covered, truncated: c.truncated, list: c.list.slice(0, 40) });
            }
            r.calls = renderer.info.render.calls; r.triangles = renderer.info.render.triangles;
            scene.remove(m.mesh); m.dispose();
        } else if (job.kind === "planes") {
            renderer.setSize(job.width, job.height, false);
            const q = 2 ** -24, Wd = job.width, Hd = job.height;
            const quad = (dq) => { const g = new T.BufferGeometry(), pos = new Float32Array(12); [[0, 0], [Wd, 0], [Wd, Hd], [0, Hd]].forEach(([x, y], i) => { const t = 0.375 + 0.37 * q * (x - 640) + 0.23 * q * (y - 360) + dq * q; pos[i * 3] = (x / Wd) * 2 - 1; pos[i * 3 + 1] = 1 - (y / Hd) * 2; pos[i * 3 + 2] = 2 * t - 1; }); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
            const mat = (c) => new T.ShaderMaterial({ vertexShader: "void main() { gl_Position = vec4(position, 1.0); }", fragmentShader: "uniform vec3 uC; void main() { gl_FragColor = vec4(uC, 1.0); }", uniforms: { uC: { value: new T.Vector3(...c) } }, side: T.DoubleSide, depthTest: true, depthWrite: true });
            r.planes = [];
            for (const d of job.offsets) {
                const A = new T.Mesh(quad(0), mat([1, 0, 0])), B = new T.Mesh(quad(d), mat([0, 1, 0]));
                A.renderOrder = 0; B.renderOrder = 1; A.frustumCulled = false; B.frustumCulled = false; scene.add(A); scene.add(B);
                one(); const px = raw(Wd, Hd); let green = 0, red = 0;
                for (let i = 0; i < px.length; i += 4) { if (px[i + 1] > 127 && px[i] < 128) green++; else if (px[i] > 127 && px[i + 1] < 128) red++; }
                r.planes.push({ d, misordered: green, redShown: red, total: Wd * Hd });
                scene.remove(A); scene.remove(B); A.geometry.dispose(); B.geometry.dispose(); A.material.dispose(); B.material.dispose();
            }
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
async function launchRun(chromium, args, label, jobs) {
    const srv = await serve(), b = await chromium.launch({ executablePath: HEADLESS_SHELL, args });
    const errors = [];
    try {
        const page = await (await b.newContext({ viewport: { width: 1300, height: 760 } })).newPage();
        page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
        page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/`);
        const t0 = performance.now();
        const res = await page.evaluate(pageScript, { stack: wire(DEMO), jobs, cap: LIST_CAP });
        res.label = label; res.args = args; res.secs = (performance.now() - t0) / 1000; res.pageErrors = errors;
        return res;
    } finally { await b.close(); srv.close(); }
}

// ============================================================================================================================================
sec("1. THE JOBS, AND THE CPU HALF (the walk's frames, the ranges, the scene: the same numbers on every box)");
const WALK_Z = walk(DEMO, V5, "z");
const SAMPLES = WALK_Z.sampled.map((e) => ({ f: e.f, ox: e.frame.ox, oy: e.frame.oy, exact: e.exact, stable: e.stable }));
const WIDE = FL.walkWide(WALK_Z.list);
const SWITCH_F = FL.switchFrames(WALK_Z.list);
const SWITCHES = SWITCH_F.map((f) => ({ f, ox: WALK_Z.list[f].frame.ox, oy: WALK_Z.list[f].frame.oy, cur: WALK_Z.list[f].stable, prev: WALK_Z.list[f - 1].stable }));
const LAD = armV(1000, DEMO, V5, W, H), R0 = depthRange(DEMO, V5, LAD.objects, LAD.frame);
{
    ok("the walk is the registered one: 120 frames, 3000 stacks, 12 sampled frames 0, 10, ... 110 each with a whole-pixel origin", WALK_Z.frames === 120 && WALK_Z.world.objects.length === 3000 && SAMPLES.length === 12 && SAMPLES.every((s, i) => s.f === i * 10 && Number.isInteger(s.ox) && Number.isInteger(s.oy)));
    ok("the walk-wide range is the union of the 120 frames' exact ranges, so it holds every one of them", WALK_Z.list.every((e) => WIDE.min <= e.exact.min && WIDE.max >= e.exact.max) && WALK_Z.list.some((e) => e.exact.min === WIDE.min) && WALK_Z.list.some((e) => e.exact.max === WIDE.max));
    const diff = SAMPLES.filter((s) => s.exact.min !== WIDE.min || s.exact.max !== WIDE.max).length;
    ok("the KA2 comparison is not vacuous: at least 6 of the 12 sampled frames have an exact range that is NOT the walk-wide one", diff >= 6, `${diff} of 12 differ`);
    ok("there are at least 12 stable-range switches in the walk and the first 12 are used, each a frame f >= 1 whose stable range differs from frame f - 1's (KA5)", SWITCH_F.length === 12 && SWITCH_F.every((f) => f >= 1 && (WALK_Z.list[f].stable.min !== WALK_Z.list[f - 1].stable.min || WALK_Z.list[f].stable.max !== WALK_Z.list[f - 1].stable.max)), SWITCH_F.join(" "));
    say(`the walk (CPU): Q = ${WALK_Z.q}; the exact range changes on ${WALK_Z.exactChanges} of ${WALK_Z.frames} frames and the stable range on ${WALK_Z.stableChanges}; the walk-wide range is ${JSON.stringify(WIDE)}; the first 12 switches are at frames ${SWITCH_F.join(", ")}`);
    ok("every sampled frame carries its own exact range and every switch carries the stable range of frame f and of frame f - 1, and the two differ (the page is handed exactly what the walk computed)", SAMPLES.every((s) => WALK_Z.list[s.f].exact.min === s.exact.min && WALK_Z.list[s.f].exact.max === s.exact.max) && SWITCHES.every((s) => WALK_Z.list[s.f].stable.min === s.cur.min && WALK_Z.list[s.f].stable.max === s.cur.max && WALK_Z.list[s.f - 1].stable.min === s.prev.min && WALK_Z.list[s.f - 1].stable.max === s.prev.max && (s.cur.min !== s.prev.min || s.cur.max !== s.prev.max)));
    ok("the ladder scene is the Arm V scene at N = 1000 in the 1280 x 720 window at V5, and its R0 is the range of the visible set", LAD.objects.length === 1000 && LAD.frame.width === 1280 && LAD.frame.height === 720 && R0.max > R0.min);
    ok("the changed-pixel cap the page works to is the registered 5,000", LIST_CAP === 5000);
    ok("the registered ladder k are 1, 1.5, 3.5, 13, 50 and the planes' offsets are 0, 1, 2, 4, 8, 16, 32, 64 (0.5 is an unregistered probe, read after them)", KS_FULL.join() === "1,1.5,3.5,13,50" && FL.PLANE_OFFSETS.join() === "0,1,2,4,8,16,32,64");
}
const ladderJob = (id, ks) => ({ id, kind: "ladder", view: "V5", N: 1000, width: W, height: H, ks });
const walkJob = { id: "walkvis", kind: "walkvis", view: "V5", width: W, height: H, objects: WALK_Z.world.objects, samples: SAMPLES, switches: SWITCHES, wide: WIDE };
const planesJob = { id: "planes", kind: "planes", width: W, height: H, offsets: [...FL.PLANE_OFFSETS, 0.5] };
const fullJobs = [ladderJob("ladder", KS_FULL), walkJob, planesJob], lightJobs = [ladderJob("ladder", KS_LIGHT), planesJob];

const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
const RUNS = { soft: null, hard: null, extra: [] };
if (skip) say("no browser on this box, so the render half is NOT READ: " + skip);
else {
    const wantHw = process.platform === "win32" || process.env.SWEK_STACK_HW === "1";
    sec("2. SWIFTSHADER: the same software renderer on every box (the controls are asserted; every bound is read and described, not scored)");
    try {
        RUNS.soft = await launchRun(chromium, [...webglLaunchArgs().args, ...WEBGL_FLAGS], "software launch", fullJobs);
        ok("the SwiftShader launch is recognised as a SOFTWARE adapter by the gate's own test", SOFT.test(RUNS.soft.renderer), RUNS.soft.renderer.slice(0, 90));
        ok("the page reached a WebGL2 context and drew every job with no page error", RUNS.soft.isGL2 && RUNS.soft.results.length === fullJobs.length && RUNS.soft.pageErrors.length === 0, `${RUNS.soft.renderer.slice(0, 70)}; ${RUNS.soft.secs.toFixed(1)} s${RUNS.soft.pageErrors.length ? "; " + RUNS.soft.pageErrors[0] : ""}`);
    } catch (e) { ok("the software launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    if (wantHw) {
        sec("3. THE BOX'S OWN GPU (the rig, or SWEK_STACK_HW=1): the harness's hardware arguments first, each rung probed until one lands on a GPU");
        try {
            const { probes, won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args));
            for (const q of probes) say(`rung "${q.rung.name}" (${q.rung.args.join(" ")}): ${q.renderer ? q.renderer.slice(0, 110) : "no WebGL2 renderer" + (q.err ? " (" + q.err + ")" : "")} -- ${q.renderer && !SOFT.test(q.renderer) ? "HARDWARE" : "software or none"}`);
            say(won ? `the run uses the rung "${rung.name}"` : `no rung reached a GPU: the run uses the first rung ("${rung.name}") and is read as software`);
            RUNS.hard = await launchRun(chromium, rung.args, `hardware launch, rung "${rung.name}"`, fullJobs);
            ok("the hardware run was launched with the arguments of the rung the probes picked, not with any other set", JSON.stringify(RUNS.hard.args) === JSON.stringify(rung.args));
            ok("the hardware launch reached a WebGL2 context and drew every job with no page error", RUNS.hard.isGL2 && RUNS.hard.results.length === fullJobs.length && RUNS.hard.pageErrors.length === 0, `${RUNS.hard.renderer.slice(0, 80)}; ${RUNS.hard.secs.toFixed(1)} s${RUNS.hard.pageErrors.length ? "; " + RUNS.hard.pageErrors[0] : ""}`);
            if (SOFT.test(RUNS.hard.renderer)) say(`the "hardware" launch reported a SOFTWARE renderer (${RUNS.hard.renderer}): it is read as software, and the bounds are NOT scored from it`);
        } catch (e) { ok("the hardware launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
        sec("4. THE OTHER BACKENDS ON THE SAME CARD (--use-angle = vulkan, gl, d3d11-warp; spelled from memory, not checked; a rung not reached is a reading, never retried with other flags)");
        for (const b of BACKENDS.filter((x) => !x.scored)) {
            const args = [`--use-angle=${b.angle}`, ...WEBGL_FLAGS];
            try {
                const renderer = await probeRenderer(chromium, args);
                if (!renderer || SOFT.test(renderer)) { say(`${b.name} (${args.join(" ")}): ${renderer ? "software renderer \"" + renderer.slice(0, 80) + "\"" : "no WebGL2 renderer"} -- NOT REACHED`); continue; }
                const run = await Promise.race([launchRun(chromium, args, b.name, lightJobs), new Promise((_, rej) => setTimeout(() => rej(new Error("the page did not answer in 240 s")), 240000))]);
                run.backend = b; RUNS.extra.push(run);
                say(`${b.name}: reached "${run.renderer.slice(0, 90)}", ${run.secs.toFixed(1)} s, ${run.pageErrors.length} page errors`);
                ok(`${b.name}: the page reached WebGL2 and drew its jobs with no page error`, run.isGL2 && run.results.length === lightJobs.length && run.pageErrors.length === 0, run.pageErrors[0] || "");
            } catch (e) { say(`${b.name} (${args.join(" ")}): NOT REACHED -- ${String((e && e.message) || e).split("\n")[0].slice(0, 160)}`); }
        }
    } else say("sections 3 and 4 (the box's own GPU, the other backends) are not run here: not the rig and SWEK_STACK_HW is not 1");
}

// ============================================================================================================================================
const SCORED = [];
const readOf = (run) => {
    const by = (id) => run.results.find((r) => r.id === id), L = by("ladder"), P = by("planes");
    const gaps = {}, ladder = {}, ranges = {};
    for (const x of L.ladder) { ladder[String(x.k)] = { differ: x.differ, covered: x.covered }; const rg = widen(R0, x.k); ranges[String(x.k)] = rg; if (x.k > 1 && x.list.length) gaps[String(x.k)] = FL.gapsOf(DEMO, V5, LAD.objects, LAD.frame, x.list.map(([px, py]) => ({ x: px, y: py })), rg); else if (x.k > 1) gaps[String(x.k)] = { n: 0, withTwo: 0, quanta: [], fewest: 0 }; }
    return { name: run.label, renderer: run.renderer, depthBits: run.depthBits, ladder, gaps, ranges, planes: P.planes.filter((p) => FL.PLANE_OFFSETS.includes(p.d)) };
};
const describeRun = (run, hardware) => {
    const tag = hardware ? "" : " (a software renderer: described, not scored)", by = (id) => run.results.find((r) => r.id === id), L = by("ladder"), Wk = by("walkvis"), P = by("planes");
    say(`gl.DEPTH_BITS = ${run.depthBits}; renderer "${run.renderer.slice(0, 90)}"; ${run.version}`);
    say(`the ladder at N = 1000 (pixels differing from the R0 frame, of ${L.ladder[0].covered} covered): ${L.ladder.map((x) => `k = ${x.k}: ${x.differ}`).join("; ")}${tag}`);
    say(L.ladder.every((x) => !x.truncated) ? "no ladder comparison was cut off at the 5,000-pixel cap, so the gaps below are over every changed pixel" : `a ladder comparison was cut off at the 5,000-pixel cap (k = ${L.ladder.filter((x) => x.truncated).map((x) => x.k).join(", ")}): the gaps for those k are over the first 5,000 changed pixels only, in raster order`);
    for (const k of ["1.5", "3.5", "13", "50"]) { const g = (run.gapsFor || {})[k]; if (g && g.quanta.length) say(`UNREGISTERED reading, k = ${k}: runner-up gap over ${g.quanta.length} changed pixels: median ${FL.percentile(g.quanta, 50).toFixed(2)}, p95 ${FL.percentile(g.quanta, 95).toFixed(2)}, largest ${g.quanta[g.quanta.length - 1].toFixed(2)} quanta, ${g.quanta.filter((v) => v > 8).length} over 8 quanta`); }
    say(`the depth planes (misordered pixels of ${P.planes[0].total} at offset d quanta): ${P.planes.map((p) => `${p.d}: ${p.misordered}`).join("; ")}${tag}; the unregistered 0.5 probe is the last of them`);
    if (Wk) {
        say(`KA1's control (the exact range drawn twice, pixels differing): ${Wk.samples.map((s) => `${s.frame}: ${s.twice.differ}`).join(", ")}`);
        say(`exact range against walk-wide, pixels differing: ${Wk.samples.map((s) => `${s.frame}: ${s.vsWalk.differ}/${s.vsWalk.covered}`).join(", ")}${tag}`);
        say(`at the stable-range switches (new stable range against the previous frame's): ${Wk.switches.map((s) => `${s.frame}: ${s.differ}/${s.covered}`).join(", ")}${tag}`);
        for (const s of Wk.samples) say(`changed pixels, sample ${s.frame}, exact against walk-wide (x,y colour -> colour; first 40 of ${s.vsWalk.differ}): ${s.vsWalk.list.slice(0, 40).map((p) => `${p.x},${p.y} ${p.a.slice(0, 3).join("/")}->${p.b.slice(0, 3).join("/")}`).join("; ")}`);
        // UNREGISTERED reading (a description, no row): the runner-up gap, in quanta of the walk-wide range, of the first 40 changed pixels of each sample, and the fragment lists of the ones whose gap is over 8 quanta
        const wq = FL.quantum(WIDE), far = [];
        let nG = 0, nBig = 0, gMax = 0;
        Wk.samples.forEach((s, i) => {
            const px = s.vsWalk.list.slice(0, 40), fr = { ox: SAMPLES[i].ox, oy: SAMPLES[i].oy };
            for (const p of px) {
                const f = FL.fragmentsAt(DEMO, V5, WALK_Z.world.objects, fr, p.x, p.y); nG++;
                const g = f.length >= 2 ? (f[0].close - f[1].close) / wq : null;
                if (g !== null && g > gMax) gMax = g;
                if (g !== null && g > 8) { nBig++; if (far.length < 6) far.push(`sample ${s.frame} pixel ${p.x},${p.y} (${p.a.slice(0, 3).join("/")}->${p.b.slice(0, 3).join("/")}) gap ${g.toFixed(1)} quanta, nearest three: ${f.slice(0, 3).map((q) => q.rgb.join("/") + "@" + q.close.toFixed(2)).join(" | ")}`); }
            }
        });
        say(`UNREGISTERED reading, the runner-up gap of the first 40 changed pixels of each walk sample (${nG} pixels, exact against walk-wide): ${nBig} have a gap over 8 quanta of the walk-wide range, the largest is ${gMax.toFixed(1)} quanta${far.length ? "; " + far.join("; ") : ""}`);
        for (const s of Wk.switches) say(`changed pixels, switch at ${s.frame} (first 40 of ${s.differ}): ${s.list.map((p) => `${p.x},${p.y} ${p.a.slice(0, 3).join("/")}->${p.b.slice(0, 3).join("/")}`).join("; ")}`);
    }
};
const runs = [RUNS.soft, RUNS.hard].filter(Boolean);
runs.forEach((run, ri) => {
    const hardware = !SOFT.test(run.renderer);
    sec(`${5 + ri}. THE ROWS ON "${run.renderer.slice(0, 80)}" (${hardware ? "a HARDWARE adapter" : "a SOFTWARE adapter"}, ${run.label})`);
    const by = (id) => run.results.find((r) => r.id === id), Wk = by("walkvis"), L = by("ladder");
    ok("the ladder's draw was one call with 2 * 1000 * 18 triangles, and the walk's draw was one call with 2 * 3000 * 18 triangles", L.calls === 1 && L.triangles === 2 * 1000 * 18 && Wk.calls === 1 && Wk.triangles === 2 * 3000 * 18, `${L.calls} call, ${L.triangles}; ${Wk.calls} call, ${Wk.triangles}`);
    ok("the page's R0 is the range this gate computes itself for the Arm V window of 1000 stacks", by("ladder").r0.min === R0.min && by("ladder").r0.max === R0.max);
    ok("the walk returned 12 sampled frames and 12 switches, in the order they were asked for", Wk.samples.length === 12 && Wk.samples.every((s, i) => s.frame === SAMPLES[i].f) && Wk.switches.length === 12 && Wk.switches.every((s, i) => s.frame === SWITCH_F[i]));
    ok("an independent check of KA1's count: at every sampled frame the SHA-256 of the two draws agrees exactly when the page counted no differing pixel", Wk.samples.every((s) => (s.twice.differ === 0) === (s.twice.hashes[0] === s.twice.hashes[1])), Wk.samples.map((s) => s.twice.hashes[0].slice(0, 6) + (s.twice.hashes[0] === s.twice.hashes[1] ? "=" : "!") + s.twice.hashes[1].slice(0, 6)).join(" "));
    ok("every sampled draw covered more than 100,000 pixels (none is blank)", Wk.samples.every((s) => s.twice.covered > 100000), Wk.samples.map((s) => s.twice.covered).join(" "));
    const numeric = (o) => Object.keys(o).map(Number).sort((x, y) => x - y).join();   // integer-like keys come out first in an object's own order, so sort them as numbers
    const rd0 = readOf(run);
    run.gapsFor = rd0.gaps;
    ok("what is handed to the rows is what was drawn: every ladder k has a range of k times R0's span, the planes keep all 8 registered offsets, and the ladder keeps its counts", Object.entries(rd0.ranges).every(([k, r]) => Math.abs((r.max - r.min) / (R0.max - R0.min) - Number(k)) < 1e-9) && rd0.planes.length === 8 && FL.PLANE_OFFSETS.every((d) => rd0.planes.some((p) => p.d === d)) && numeric(rd0.ladder) === KS_FULL.join() && numeric(rd0.gaps) === KS_FULL.filter((k) => k > 1).join());
    // THE ORIENTATION CONTROL (added after the first try-out, and unregistered): at a changed pixel the two colours the page read are the colours of fragments on that pixel's centre ray, so a page that returned its rows the wrong way up reads as a miss here.
    const cols = (f) => f.slice(0, 3).map((q) => q.rgb.join("/")), agree = (px, objects, fr) => { let c = 0; for (const p of px) { const cs = cols(FL.fragmentsAt(DEMO, V5, objects, fr, p.x, p.y)); if (cs.includes(p.a.slice(0, 3).join("/")) && cs.includes(p.b.slice(0, 3).join("/"))) c++; } return c; };
    let nAg = 0, yAg = 0;
    for (const x of L.ladder) if (x.k >= 13) { const head = x.head.slice(0, 60); nAg += head.length; yAg += agree(head, LAD.objects, LAD.frame); }
    Wk.samples.forEach((s, i) => { const head = s.vsWalk.list.slice(0, 15); nAg += head.length; yAg += agree(head, WALK_Z.world.objects, { ox: SAMPLES[i].ox, oy: SAMPLES[i].oy }); });
    if (!hardware) ok("control (software launch): the changed pixels the page returned are the right way up: at least 3 in 4 of them have both of their colours among the colours of the three nearest fragments on that pixel's centre ray", nAg >= 40 && 4 * yAg >= 3 * nAg, `${yAg} of ${nAg}`);
    else say(`orientation control on the hardware launch (described, not asserted: a GPU may differ from the exact CPU arithmetic at texel edges): ${yAg} of ${nAg} changed pixels have both colours among the three nearest fragments' colours`);
    ok("gl.DEPTH_BITS reads a whole number on this launch (the count is read here, whatever it is)", Number.isInteger(run.depthBits) && run.depthBits >= 0, String(run.depthBits));
    if (!hardware) {
        const P = by("planes").planes, last = P.find((p) => p.d === 64), totalWalk = Wk.samples.reduce((a, s) => a + s.vsWalk.differ, 0);
        ok("control (software launch): the planes are the right way round: at the largest offset (64 quanta) the nearer plane wins at least half of the pixels", !!last && 2 * last.misordered <= last.total, `${last ? last.misordered : "?"} of ${last ? last.total : "?"} misordered`);
        const totalSw = Wk.switches.reduce((a, s) => a + s.differ, 0);
        ok("control (software launch): the new stable range and the previous one disagree somewhere in the 12 switches (the page drew them with two different ranges)", totalSw > 0, `${totalSw} pixels in all`);
        ok("control (software launch): the exact range and the walk-wide range disagree somewhere in the 12 samples (the page applied the wide range)", totalWalk > 0, `${totalWalk} pixels in all`);
    }
    describeRun(run, hardware);
    const rowsA = FL.visRows({ samples: Wk.samples, switches: Wk.switches });
    for (const r of rowsA) { if (r.hard) ok(`${r.id} (hard): ${r.text}`, r.held, r.detail); else say(`${r.id} ${verdict(hardware ? r.held : null)}${hardware ? "" : " (software reading: " + verdict(r.held) + ")"}: ${r.text} -- ${r.detail}`); }
    say(`WORDS (A): ${FL.visWords(rowsA, { samples: Wk.samples })}${hardware ? "" : " (a software renderer: described, not scored)"}`);
    const planes0 = by("planes").planes.find((p) => p.d === 0);
    ok("KB5 (hard): depth planes: at offset 0 the later-drawn plane wins every pixel (a tie goes to the later draw)", planes0.misordered === planes0.total, `${planes0.misordered} of ${planes0.total}`);
    const rd = readOf(run);
    SCORED.push({ run, hardware, rd, rowsA });
});

// ---- the factor of ten: the rows that compare launches ---------------------------------------------------------------------------------------------
{
    const soft = SCORED.find((s) => !s.hardware), hard = SCORED.find((s) => s.hardware);
    sec(`${5 + runs.length}. ARM B ACROSS LAUNCHES (KB1 to KB9)`);
    if (soft && hard) {
        const extra = RUNS.extra.map(readOf);
        const rowsB = FL.factorRows({ software: soft.rd, hardware: hard.rd, extra });
        for (const r of rowsB) { if (r.hard) ok(`${r.id} (hard): ${r.text}`, r.held !== false, r.detail); else say(`${r.id} ${verdict(r.held)}: ${r.text} -- ${r.detail}`); }
        say(`WORDS (B): ${FL.factorWords(rowsB, { software: soft.rd, hardware: hard.rd })}`);
        const g13 = hard.rd.gaps["13"], s13 = soft.rd.gaps["13"];
        const pq = (a, p) => (a.quanta.length ? FL.percentile(a.quanta, p).toFixed(2) : "none");
        say(`UNREGISTERED readings: runner-up gap in quanta at k = 13 on the GPU: median ${pq(g13, 50)}, p95 ${pq(g13, 95)}, largest ${g13.quanta.length ? g13.quanta[g13.quanta.length - 1].toFixed(2) : "none"} over ${g13.n} pixels; on SwiftShader median ${pq(s13, 50)}, p95 ${pq(s13, 95)} over ${s13.n}; at k = 50 on the GPU p95 ${pq(hard.rd.gaps["50"], 95)}, k = 1.5 p95 ${pq(hard.rd.gaps["1.5"] || { quanta: [] }, 95)}, k = 3.5 p95 ${pq(hard.rd.gaps["3.5"] || { quanta: [] }, 95)}`);
        say(`UNREGISTERED reading, the 0.5-quantum probe (misordered pixels of ${hard.run.results.find((r) => r.id === "planes").planes[0].total}): GPU ${hard.run.results.find((r) => r.id === "planes").planes.find((p) => p.d === 0.5).misordered}, SwiftShader ${soft.run.results.find((r) => r.id === "planes").planes.find((p) => p.d === 0.5).misordered}`);
        for (const e of RUNS.extra) { const P = e.results.find((r) => r.id === "planes").planes; say(`${e.label}: depth bits ${e.depthBits}, k = 13 count ${e.results.find((r) => r.id === "ladder").ladder.find((x) => x.k === 13).differ}, planes misordered by offset ${P.filter((p) => FL.PLANE_OFFSETS.includes(p.d)).map((p) => p.d + ":" + p.misordered).join(" ")}`); }
    } else if (soft) {
        const P = soft.run.results.find((r) => r.id === "planes").planes.filter((p) => FL.PLANE_OFFSETS.includes(p.d));
        say(`no hardware launch on this box, so KB2 to KB4 and KB6 to KB9 are NOT READ; the software launch's own figures: depth bits ${soft.run.depthBits}, the smallest offset with no misordered pixel ${FL.zeroFrom(P)}, k = 13 count ${soft.rd.ladder["13"].differ} and k = 50 count ${soft.rd.ladder["50"].differ}, gap p95 at k = 13 ${soft.rd.gaps["13"].quanta.length ? FL.percentile(soft.rd.gaps["13"].quanta, 95).toFixed(2) : "none"} quanta over ${soft.rd.gaps["13"].n} pixels`);
        ok("KB2 (hard) on the software launch's own changed pixels: every one has at least two opaque fragments on its centre ray (the search is consistent with the draw)", soft.rd.gaps["13"].withTwo === soft.rd.gaps["13"].n && soft.rd.gaps["50"].withTwo === soft.rd.gaps["50"].n, `k = 13: ${soft.rd.gaps["13"].withTwo} of ${soft.rd.gaps["13"].n}; k = 50: ${soft.rd.gaps["50"].withTwo} of ${soft.rd.gaps["50"].n}`);
    } else say("no launch ran, so arm B is NOT READ");
}

// ============================================================================================================================================
sec(`${6 + runs.length}. THE GATE'S OWN CLOCK (row KH3)`);
{
    const secs = (performance.now() - T_START) / 1000, rig = process.platform === "win32";
    const kh3 = rig ? secs <= 300 : null;
    say(`KH3 ${verdict(kh3)}: the visibility Run gate takes 300 s or less on the rig -- ${secs.toFixed(1)} s so far${rig ? "" : " (not the rig: not scored)"}`);
    ok("the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{
    CLOCKS.push([curSec, +((performance.now() - tLast) / 1000).toFixed(1)]);
    REPORT.table("this gate's clock, by section (seconds)", ["section", "seconds"], [...CLOCKS, ["the whole gate", +((performance.now() - T_START) / 1000).toFixed(1)]], "taken on the box the report was taken on");
    const h = SCORED.find((s) => s.hardware);
    if (h) REPORT.table("the ladder at N = 1000: pixels differing from the R0 frame, by k (hardware)", ["adapter", ...KS_FULL.map((k) => "k " + k)], [[h.run.renderer, ...h.run.results.find((r) => r.id === "ladder").ladder.map((x) => x.differ)]], "software adapters are described and not tabled");
    else REPORT.skip("the hardware read (KA2 to KA5, KB2 to KB9)", "no hardware adapter on the box this report was taken on");
    if (!runs.length) REPORT.skip("the render rows", "no browser on the box this report was taken on");
    REPORT.write();
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
