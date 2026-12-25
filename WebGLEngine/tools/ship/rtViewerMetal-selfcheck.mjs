// tools/ship/rtViewerMetal-selfcheck.mjs -- rtx-viewer.html's rough-metal pictures (brain/METAL_FRESNEL_WIP.md part 3, 2026-12-23): where each
// pixel lands (the pipeline writes one number a pixel, and the viewer read three), and the coloured metals, a channel a frame.
// Run: node tools/ship/rtViewerMetal-selfcheck.mjs
// SABOTAGE, 12, each in a copy, restored and compared by checksum, all red: V1 three numbers a pixel read again (the fault this gate is for), V2 the due channel ignored, V3 the pixel's number from the wrong place: sections 1 and 2 | V4 every frame red, V6 the count of all frames
//   for one channel, V7 the first frame not grey, V8 gold for every metal: the pictures | V5 a placed copy stays on red: its row | V9 any name accepted: the refusal | V10 a metal under the matt material: the session does not start | V11 the page drops it, V12 its link stops: the page
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as V from "../../render/rtViewer.mjs";
import { METALS, metalColour, metalMaterial } from "../../physics/render/conductorFresnel.mjs";
import { runInEngineOrigin, runWgslCompute, webgpuSkipReason } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0;
const ok = (name, c, d) => { n++; if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${name}${d ? "   " + d : ""}`); }, threw = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };

console.log("\n1. the average, and the names");
ok("the metals the viewer offers are the module's; a name it does not know is refused", V.METAL_NAMES.join() === Object.keys(METALS).join() && threw(() => V.makeRtSession({}, { mesh: { bvh: {} }, w: 4, h: 4, material: "microfacet", metal: "tin" }), /metal must be null or one of/));
ok("the three-numbers-a-pixel average is the text it was", !/u32\(F\.y\)|i \/ 3u/.test(V.accumulateWgsl(12)));
const skip = webgpuSkipReason(); if (skip) console.log("  ----  nothing is drawn here, the shader is not run and section 2 is left out: " + skip);
const fold = async (k, count) => (await runWgslCompute({ code: V.accumulateWgsl(6, { scalar: true }), outCount: 6, workgroups: 1, outInit: new Float32Array([1, 1, 1, 1, 1, 1]), uniforms: new Float32Array([count, k, 0, 0]), inputs: [{ binding: 2, data: new Float32Array([5, 9]) }] })).values.join();
if (!skip) ok("one number a pixel: it goes to that pixel's three numbers, or to the one channel that is due, and is averaged there", await fold(0, 1) === "5,5,5,9,9,9" && await fold(2, 2) === "1,3,1,1,5,1" && await fold(3, 4) === "1,1,2,1,1,3");

console.log("\n2. the pictures");
const W = 48, H = 36, r = skip ? { ok: false } : await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 90000, args: { W, H }, script: `async ({ W, H }) => {
    const { requestDevice } = await import("/gfx/device.js"), V = await import("/render/rtViewer.mjs"), { bvhBuffersFromMesh } = await import("/physics/render/rtPipeline.mjs");
    const pos = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]], ind = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,5,4],[0,1,5],[3,6,2],[3,7,6],[0,7,3],[0,4,7],[1,6,5],[1,2,6]];
    const bvh = bvhBuffersFromMesh(pos, ind), mesh = { bvh, bounds: V.meshBounds(bvh) }, out = {};
    const c = document.createElement("canvas"); c.width = W; c.height = H; const device = await requestDevice(c, { backend: "webgpu" });
    const one = [{ transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0] }], sets = { matt: { albedo: [0, 0, 0] }, plain: { material: "microfacet" }, first: { material: "microfacet", metal: "gold" }, gold: { material: "microfacet", metal: "gold" }, copper: { material: "microfacet", metal: "copper" }, placed: { material: "microfacet", metal: "gold", instances: one }, inert: { albedo: [0, 0, 0], metal: "gold" } };
    for (const [name, o] of Object.entries(sets)) {
        const s = V.makeRtSession(device, { mesh, w: W, h: H, spp: 4, ...o }), view = { w: W, h: H, ...V.orbitEye({ yaw: 0.6, pitch: 0.35, dist: 5, center: [0, 0, 0] }), fovDeg: 45 };
        for (let i = 0; i < (name === "first" ? 1 : 24); i++) await s.renderFrame(view, { offscreen: true, read: true });
        out[name] = Array.from(new Float32Array(await device.read(s.accumBuf))); s.destroy();
    }
    return out;
}` });
if (!skip) ok("the page's session draws in a browser", r.ok, r.reason);
if (r.ok) {
    const P = r.result, px = Array.from({ length: W * H }, (_, i) => i), cube = px.filter((i) => P.matt[3 * i] === 0), sky = px.filter((i) => cube.every((j) => Math.max(Math.abs(i % W - j % W), Math.abs((i / W | 0) - (j / W | 0))) > 2)), mean = (p, set, k) => set.reduce((s, i) => s + p[3 * i + k], 0) / set.length;
    ok("the rough-metal picture is ONE picture in its place (it was three small copies across the top, over black): every sky pixel of the matt cube's picture is the same sky, grey, to 0.02", sky.length > W * H / 3 && ["plain", "first", "gold", "copper", "placed"].every((n) => sky.every((i) => [0, 1, 2].every((k) => Math.abs(P[n][3 * i + k] - P.matt[3 * i + k]) < 0.02))), `${sky.length} sky pixels, ${cube.length} of the cube; worst ${["plain", "first", "gold", "copper", "placed"].map((n) => n + " " + Math.max(...sky.flatMap((i) => [0, 1, 2].map((k) => Math.abs(P[n][3 * i + k] - P.matt[3 * i + k])))).toFixed(3)).join(", ")}`);
    ok("  ...the plain rough surface is grey at every pixel, and so is a metal's first frame after a reset", ["plain", "first"].every((n) => px.every((i) => P[n][3 * i] === P[n][3 * i + 1] && P[n][3 * i] === P[n][3 * i + 2])));
    // the sky is grey, so a face's colour is the metal's reflectance over the angles it is seen at: near the head-on one, and never out of order
    const ratio = (p) => [1, 2].map((k) => mean(p, cube, k) / mean(p, cube, 0)), want = (name) => { const F = metalColour(metalMaterial(name)).at(0.8); return [F[1] / F[0], F[2] / F[0]]; }, near = (name, p) => ratio(p).every((v, k) => Math.abs(v - want(name)[k]) < 0.08);
    ok("gold and copper stand on the screen in their own colours, green and blue against red as the metal reflects them, within 0.08", near("gold", P.gold) && near("copper", P.copper) && !near("gold", P.copper), `gold ${ratio(P.gold).map((v) => v.toFixed(2))} against ${want("gold").map((v) => v.toFixed(2))}, copper ${ratio(P.copper).map((v) => v.toFixed(2))} against ${want("copper").map((v) => v.toFixed(2))}`);
    ok("a placed copy (instances) has the same colours", near("gold", P.placed), ratio(P.placed).map((v) => v.toFixed(2)).join());
    ok("under the matt material a metal does nothing", P.inert.every((v, i) => v === P.matt[i]));
}

console.log("\n3. the page");
const page = fs.readFileSync(path.join(ENG, "rtx-viewer.html"), "utf8");
ok("rtx-viewer.html reads `metal` from the address, hands it to the session, says it, and has a link that goes round the metals", /get\("metal"\)/.test(page) && /metal: METAL \}\)/.test(page) && /id="metalToggle"/.test(page) && /\(metal \? "&metal=" \+ metal : ""\)/.test(page) && /" in " \+ METAL/.test(page) && (() => { const go = new Function("METAL_NAMES", "METAL", "return " + /const nextMetal = ([^;]+);/.exec(page)[1]), seen = []; let m = null; do { m = go(V.METAL_NAMES, m); seen.push(m); } while (m !== null && seen.length < 9); return seen.join() === [...V.METAL_NAMES, null].join(); })());
console.log(fails ? `\n[rtViewerMetal-selfcheck] ${fails} of ${n} FAILED` : `\n[rtViewerMetal-selfcheck] all ${n} passed`);
process.exit(fails ? 1 : 0);
