// WebGLEngine/render/gardenDepth-selfcheck.mjs -- the Abyssal Garden's depth composite (render/gardenDepth.mjs)
//
// Run: node render/gardenDepth-selfcheck.mjs     (a browser with WebGPU and WebGL2; software here)
//
//   1  THE ARITHMETIC     the garden's depth convention (depth = NEAR / forward distance, 0 open water), the grid's size
//                         and cell centres, the WebGL window depth against three.js's own projection, the camera match
//   2  THE TAP            on a synthetic WebGPU depth target (reverse-Z, cleared to 0, a known distance drawn in parts):
//                         multisampled and not, the grid reads the distances back top row first; one readback in flight
//   3  THE OCCLUDER       in a synthetic three.js scene: a plane behind the garden's distance is hidden, one in front of it
//                         is not, open water hides nothing, the scale is applied, rows are the right way up, clear() undoes it
//   4  THE VIEW           the aquarium's 3D view asks a depth-giving backdrop for its depth, hides with a grid drawn from the
//                         camera it sent, and not with one from another camera, and not when the backdrop gives no depth
//
// WHAT IS NOT CLAIMED: that it works inside the garden. The garden itself cannot be drawn here (this sandbox's software
// WebGPU loses its device while the garden builds its world; upstream's page does the same), so the tap is checked on a
// synthetic depth target and the patches that call it by tools/ship/gardenPatch-selfcheck.mjs. Seeing it in the garden
// is the backlog row abyssal-garden-seen-on-gpu.
//
// SABOTAGE LOG (2026-12-05, each mutant in its own worktree): render/gardenDepth.mjs -- D01 depth taken as the distance 1 red |
//   D02 the shader reads a cell's corner 2 (0 until the synthetic edges were moved off the cell boundaries) | D03 open water read as
//   NEAR / 0 2 | D04 as many rows as columns 5 | D05 no readback guard 2 | D06 multisampled ignored 1 | D07 the camera dropped 2 |
//   D08 no ceiling in the match 2 | D09 a loose match 2 | D10 no yaw wrap 1 | D11 rows upside down 3 | D12 the scale ignored 1 (0 until
//   a cell was put where the scale changes the answer) | D14 the depth test off (WebGL then writes no depth) 3 | D15 not drawn first 3 |
//   D16 clear() does nothing 3 | D17 the window depth's sign 1. D13 (open water not discarded) stays green and is EQUIVALENT: SKY in
//   view metres is beyond the far plane, its window depth clamps to 1, and nothing nearer than far fails a test against 1; the
//   discard only saves the write. render/subAquarium3d.mjs -- W01 never asks for depth 1 | W02 any grid's camera 1 | W03 depth asked of
//   every backdrop 1 | W04 not cleared when the garden stops being ready 1 (0 until that case was added).
"use strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as GD from "./gardenDepth.mjs";
import { runInEngineOrigin } from "../tools/ship/webgpuHarness.mjs";
import * as THREE from "../vendor/three/three.module.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const report = (l) => console.log("  ----  " + l);
const J = JSON.stringify;

console.log("gardenDepth-selfcheck -- the garden's depth, for the aquarium\n");

console.log("1. THE ARITHMETIC");
{
    ok("!! depth is NEAR / forward distance (the garden's NEAR 0.1), and depth 0 is open water", GD.NEAR === 0.1 && GD.forwardOf(0.02) === 5 && GD.forwardOf(0.1) === 1 && GD.forwardOf(0) === GD.SKY && GD.SKY >= 1e5);
    ok("!! the grid: TAP_W columns, rows by the aspect, at least one", J(GD.tapSize(1280, 720)) === J({ w: 160, h: 90 }) && J(GD.tapSize(640, 480, 8)) === J({ w: 8, h: 6 }) && GD.tapSize(4000, 2).h === 1);
    ok("!! a cell reads its centre pixel", J(GD.cellPixel(0, 0, 8, 6, 640, 480)) === J([40, 40]) && J(GD.cellPixel(7, 5, 8, 6, 640, 480)) === J([600, 440]) && J(GD.cellPixel(0, 0, 3, 1, 10, 3)) === J([1, 1]));
    const cam = new THREE.PerspectiveCamera(50, 1.5, 0.1, 1000); cam.updateProjectionMatrix();
    const three = (d) => new THREE.Vector3(0, 0, -d).applyMatrix4(cam.projectionMatrix).z * 0.5 + 0.5;
    const worst = Math.max(...[0.5, 1, 7.3, 40, 400, 999].map((d) => Math.abs(GD.windowDepth(d, 0.1, 1000) - three(d))));
    ok("!! the window depth of a forward distance is three.js's own projection's", worst < 1e-9, worst.toExponential(1));
    ok("!! and it is clamped: nearer than near is near, beyond far is 1", GD.windowDepth(0.01, 0.1, 1000) === GD.windowDepth(0.1, 0.1, 1000) && GD.windowDepth(5000, 0.1, 1000) === 1);
    const c = { x: 10, y: -20, z: 5, yaw: 0.3, pitch: -0.1 };
    ok("!! the same camera is usable; a missing one is not", GD.depthUsable(c, { ...c }) && !GD.depthUsable(null, c) && !GD.depthUsable(c, null));
    ok("!! a camera sent above the garden's ceiling matches the grid drawn at the ceiling", GD.depthUsable({ ...c, y: GD.GARDEN_CAM_MAX_Y }, { ...c, y: 3 }) && GD.GARDEN_CAM_MAX_Y === -1.2);
    ok("!! moved 10 cm, or turned 0.01 rad, it is another viewpoint", !GD.depthUsable(c, { ...c, x: 10.1 }) && !GD.depthUsable(c, { ...c, yaw: 0.31 }) && !GD.depthUsable(c, { ...c, pitch: -0.11 }));
    ok("!! a yaw a whole turn round is the same yaw", GD.depthUsable(c, { ...c, yaw: 0.3 + 2 * Math.PI }));
    ok("!! SAME_VIEW is the bound depthUsable reads by default: 5 cm and 0.002 rad (4 cm away is the same viewpoint, 6 cm is not; v4939)", JSON.stringify(GD.SAME_VIEW) === JSON.stringify({ pos: 0.05, angle: 0.002 }) && GD.depthUsable(c, { ...c, x: 10.04 }) && !GD.depthUsable(c, { ...c, x: 10.06 }) && GD.depthUsable(c, { ...c, x: 10.06 }, { ...GD.SAME_VIEW, pos: 0.07 }));
    ok("!! tapWgsl reads a multisampled depth target when asked and a plain one otherwise, into a storage buffer of f32 (v4939)", GD.tapWgsl(true).includes("texture_depth_multisampled_2d") && GD.tapWgsl(false).includes("texture_depth_2d") && !GD.tapWgsl(false).includes("multisampled") && GD.tapWgsl(false).includes("array<f32>"));
}

console.log("\n2. THE TAP, 3. THE OCCLUDER, 4. THE VIEW (in a browser)");
const script = `async () => {
    const GD = await import("/render/gardenDepth.mjs");
    const out = {};
    // ---- 2. the tap on a synthetic depth target
    if (!navigator.gpu) out.tap = { skipped: "no navigator.gpu" };
    else {
        const ad = await navigator.gpu.requestAdapter(); const device = ad && await ad.requestDevice();
        if (!device) out.tap = { skipped: "no adapter" };
        else {
            const W = 96, H = 64, near = GD.NEAR;
            // the left 36 columns at 5 m, the bottom 12 rows (of the rest) at 20 m, the rest open water (cleared to 0); the edges cut through cells, so reading a cell's corner instead of its centre reads the other side
            const code = "struct V { @builtin(position) p: vec4f, @location(0) d: f32 };" +
                "@vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) k: u32) -> V { var a = array<vec2f, 6>(vec2f(0,0), vec2f(1,0), vec2f(0,1), vec2f(1,0), vec2f(1,1), vec2f(0,1));" +
                " var r = array<vec4f, 2>(vec4f(-1, -1, -1.0 + 2.0 * 36.0 / 96.0, 1), vec4f(-1.0 + 2.0 * 36.0 / 96.0, -1, 1, -1.0 + 2.0 * 12.0 / 64.0));" +
                " var dd = array<f32, 2>(5.0, 20.0); let q = r[k]; let t = a[i]; var o: V; o.p = vec4f(mix(q.x, q.z, t.x), mix(q.y, q.w, t.y), ${GD.NEAR} / dd[k], 1); o.d = dd[k]; return o; }" +
                "@fragment fn fs(v: V) -> @location(0) vec4f { return vec4f(1); }";
            const mod = device.createShaderModule({ code });
            async function run(samples) {
                const col = device.createTexture({ size: [W, H], format: "rgba8unorm", usage: GPUTextureUsage.RENDER_ATTACHMENT, sampleCount: samples });
                const dep = device.createTexture({ size: [W, H], format: "depth32float", usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING, sampleCount: samples });
                const p = device.createRenderPipeline({ layout: "auto", vertex: { module: mod, entryPoint: "vs" }, fragment: { module: mod, entryPoint: "fs", targets: [{ format: "rgba8unorm" }] }, primitive: { topology: "triangle-list" }, depthStencil: { format: "depth32float", depthWriteEnabled: true, depthCompare: "greater" }, multisample: { count: samples } });
                const tap = GD.makeDepthTap(device, { tw: 12 }); const view = dep.createView(); tap.bind(view, W, H, samples > 1);
                const e = device.createCommandEncoder();
                const r = e.beginRenderPass({ colorAttachments: [{ view: col.createView(), loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 1] }], depthStencilAttachment: { view, depthClearValue: 0, depthLoadOp: "clear", depthStoreOp: "store" } });
                r.setPipeline(p); r.draw(6, 2); r.end();
                const first = tap.encode(e), second = tap.encode(e);
                device.queue.submit([e.finish()]);
                const grid = await new Promise((res) => tap.collect({ tag: samples }, res));
                const e2 = device.createCommandEncoder(); const third = tap.encode(e2); device.queue.submit([e2.finish()]); await new Promise((res) => tap.collect(null, res));
                return { first, second, third, size: tap.size(), w: grid.w, h: grid.h, d: Array.from(grid.d), cam: grid.cam, collectIdle: tap.collect(null, () => {}) };
            }
            out.tap = { ms: await run(4), single: await run(1) };
        }
    }
    // ---- 3. the occluder in a synthetic three.js scene
    const THREE = await import("/vendor/three/three.module.js");
    const cv = document.createElement("canvas"); cv.width = 120; cv.height = 80; document.body.appendChild(cv);
    const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false }); renderer.setPixelRatio(1); renderer.setClearColor(0x0000ff, 1);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1.5, 0.1, 1000);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: 0xff0000 })); plane.position.z = -10; scene.add(plane);
    const occ = GD.makeOccluder(THREE); scene.add(occ.mesh);
    const gl = renderer.getContext();
    const shot = () => { renderer.render(scene, camera); const px = new Uint8Array(120 * 80 * 4); gl.readPixels(0, 0, 120, 80, gl.RGBA, gl.UNSIGNED_BYTE, px); const at = (x, yTop) => { const i = ((79 - yTop) * 120 + x) * 4; return px[i] > 128 ? "red" : px[i + 2] > 128 ? "blue" : "other"; }; return { tl: at(15, 10), tr: at(105, 10), bl: at(15, 70), br: at(105, 70) }; };
    // a 4 x 2 grid (top row first): top-left 2 m, top-right 40 m, bottom-left open water, bottom-right 8 m; at scale 0.5 those are 4, 80, -, 16 view metres
    const grid = { w: 4, h: 2, d: new Float32Array([2, 2, 40, 40, GD.SKY, GD.SKY, 8, 8]), cam: null };
    out.occ = { none: shot() };
    occ.update(grid, 0.5, camera, renderer); out.occ.half = shot();
    occ.update(grid, 1, camera, renderer); out.occ.full = shot();
    const grid2 = { w: 4, h: 2, d: new Float32Array([GD.SKY, GD.SKY, GD.SKY, GD.SKY, 2, 2, 2, 2]), cam: null };
    occ.update(grid2, 0.5, camera, renderer); out.occ.flip = shot();
    occ.clear(); out.occ.cleared = shot();
    renderer.dispose();
    // ---- 4. the view's wiring, with a stand-in for the garden's frame
    const V = await import("/render/subAquarium3d.mjs"), SS = await import("/render/seaStyles.mjs");
    const cv2 = document.createElement("canvas"); cv2.width = 160; cv2.height = 100; document.body.appendChild(cv2);
    const view = V.createView3d(THREE, cv2, { length: 500, width: 300, depthMax: 50 });
    const api = { ready: true, camera: null, hosted: true, wantDepth: false, depth: null }, frame = { contentWindow: { gardenApi: api } };
    view.setBackdrop(frame, SS.gardenBackdrop(500, 300));
    view.render([], 0); out.view = { asked: api.wantDepth, beforeGrid: view.occluding() };
    api.depth = { w: 4, h: 2, d: new Float32Array(8).fill(3), cam: { ...api.camera, y: Math.min(api.camera.y, GD.GARDEN_CAM_MAX_Y) } };
    view.render([], 0.016); out.view.sameCam = view.occluding();
    api.ready = false; view.render([], 0.02); out.view.notReady = view.occluding(); api.ready = true;
    api.depth = { ...api.depth, cam: { ...api.depth.cam, x: api.depth.cam.x + 3 } };
    view.render([], 0.033); out.view.otherCam = view.occluding();
    const api2 = { ready: true, camera: null, wantDepth: false, depth: null };
    view.setBackdrop({ contentWindow: { seaApi: api2 } }, {}); api2.depth = api.depth;
    view.render([], 0.05); out.view.seaAsked = api2.wantDepth; out.view.seaOcc = view.occluding();
    view.setBackdrop(null); view.render([], 0.066); out.view.off = view.occluding();
    return out;
}`;
const R = await runInEngineOrigin({ engineRoot: ENG, script });
if (!R.ok) { ok("!! the browser half ran", false, R.reason || ""); }
else {
    const r = R.result;
    if (r && r.error) ok("!! the browser half ran without throwing", false, String(r.error).slice(0, 300));
    else {
        console.log("\n2. THE TAP");
        if (r.tap.skipped) report("SKIPPED -- " + r.tap.skipped + " *** A SKIP, NOT A PASS");
        else for (const [k, t] of [["multisampled (4)", r.tap.ms], ["single-sampled", r.tap.single]]) {
            // 12 x 8 grid on 96 x 64: cell (gx, gy) reads pixel (8 gx + 4, 8 gy + 4); left 36 px at 5 m; of the rest, the bottom 12 rows (y >= 52) at 20 m
            const want = []; for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 12; gx++) { const [px, py] = GD.cellPixel(gx, gy, 12, 8, 96, 64); want.push(px < 36 ? 5 : py >= 52 ? 20 : GD.SKY); }
            const worst = Math.max(...t.d.map((v, i) => Math.abs(v - want[i]) / want[i]));
            ok(`!! ${k}: the grid is 12 x 8 and reads each cell's forward distance, top row first (5 m, 20 m, open water)`, t.w === 12 && t.h === 8 && t.d.length === 96 && worst < 1e-5, `worst relative error ${worst.toExponential(1)}`);
            ok(`!! ${k}: one readback in flight -- a second encode before collecting does nothing, the next frame's does, and a collect with nothing encoded is a no-op`, t.first === true && t.second === false && t.third === true && t.collectIdle === false && J(t.size) === J({ w: 12, h: 8 }));
            ok(`!! ${k}: the grid comes back with the camera handed to collect`, J(t.cam) === J({ tag: k.startsWith("multi") ? 4 : 1 }));
        }
        console.log("\n3. THE OCCLUDER");
        const o = r.occ;
        ok("!! with no grid, nothing is hidden: the plane (10 m) fills the view", J(o.none) === J({ tl: "red", tr: "red", bl: "red", br: "red" }), J(o.none));
        ok("!! at scale 0.5: rock at 4 m hides the plane (10 m), rock at 80 m, at 16 m and open water do not", J(o.half) === J({ tl: "blue", tr: "red", bl: "red", br: "red" }), J(o.half));
        ok("!! at scale 1 the same grid is 2, 40, open, 8 m: now the 8 m rock hides it too (the scale is applied)", J(o.full) === J({ tl: "blue", tr: "red", bl: "red", br: "blue" }), J(o.full));
        ok("!! rows the right way up: rock only in the grid's bottom row hides only the bottom of the view", J(o.flip) === J({ tl: "red", tr: "red", bl: "blue", br: "blue" }), J(o.flip));
        ok("!! clear() undoes it", J(o.cleared) === J({ tl: "red", tr: "red", bl: "red", br: "red" }), J(o.cleared));
        console.log("\n4. THE VIEW");
        const v = r.view;
        ok("!! the garden backdrop is asked for its depth, and nothing is hidden before a grid comes", v.asked === true && v.beforeGrid === false);
        ok("!! a grid drawn from the camera the view sent hides; one from a camera 3 m away does not; a garden no longer ready hides nothing", v.sameCam === true && v.otherCam === false && v.notReady === false);
        ok("!! a backdrop that gives no depth (the GPU ocean) is not asked and hides nothing; no backdrop hides nothing", v.seaAsked === false && v.seaOcc === false && v.off === false);
    }
    ok("!! no page errors", (R.pageErrors || []).length === 0, (R.pageErrors || []).join(" | ").slice(0, 200));
}

console.log(fails ? `\n${fails} FAILED` : "\nALL GREEN");
console.log("WHAT THIS GATE IS FOR: the garden is drawn behind the aquarium by another API in another frame; this checks each half of the bridge that lets a sub go behind its rock -- the tap that reads the garden's depth and the pass that writes it into the view's -- and that the view uses a grid only from the camera it sent.");
console.log("WHAT IS NOT CLAIMED: that it works inside the garden, which cannot be drawn here (backlog abyssal-garden-seen-on-gpu), nor how it looks: the grid is coarse, so outlines against kelp are blocky.");
process.exit(fails ? 1 : 0);
