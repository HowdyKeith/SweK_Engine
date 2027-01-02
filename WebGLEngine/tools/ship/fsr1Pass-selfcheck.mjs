// WebGLEngine/tools/ship/fsr1Pass-selfcheck.mjs -- 2027-01-01 -- FSR 1 in the main engine: the pass against its CPU reference, then the engine running it.
//
// Run: node tools/ship/fsr1Pass-selfcheck.mjs        (headless Chromium: about a minute)
//
//   1  THE PASS    render/fsr1Pass.js's EASU is fx/fsr/fsr.js's easuCPU to a byte's rounding, and its RCAS rcasCPU, at three ratios and on sizes that are not square;
//                  it holds no textures before its first resize nor after release()
//   1b THE SEAM    in a headset's shared picture nothing of one eye reaches the other through render/bloomPass.js, and a monitor's picture does not change by it
//   2  THE ENGINE  index.html with the switch moved: under fsr1 the canvas keeps its size, bloom and the anti-aliasing work at 2/3 of it, the scene fills that buffer
//                  (the picture is the native one's, block for block), nothing in the scene is told the canvas's size, and the chain runs in order with the
//                  anti-aliasing and the CRT on; a TV wall turns it off; native and bilinear are as they were; and in a (pretend) headset
//                  the scene's buffer is the headset's size, each eye whole, and the canvas's again on the way out
//   3  THE SOURCE  what no picture here shows: the splats' viewport and the headset
//
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { mainText } from "./mainText.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { startBridge, ENGINE_PAGE } from "./pageOpen.mjs";
import { fakeHeadset } from "./fakeHeadset.mjs";
import { easuCPU, rcasCPU } from "../../fx/fsr/fsr.js";
import { FSR1_SHARPNESS, RCAS_FRAG_GLSL } from "../../render/fsr1Pass.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now();
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + String(d).slice(0, 700) : ""}`); if (!c) fails++; };
console.log("fsr1Pass-selfcheck -- FSR 1 in the main engine\n\n1. THE PASS, AGAINST fx/fsr/fsr.js");

// a picture with what EASU decides by: slanted hard edges, a fine check, a soft gradient, a flat patch of pure black and one of pure white, and noise
const picture = (w, h) => { let s = 7; const px = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { s = (s * 1103515245 + 12345) & 0x7fffffff; const u = x / w, v = y / h; let c = [255 * u, 255 * v, 120]; if (x * 0.7 + y > h * 0.9) c = [30, 60, 200]; if (x * 0.3 - y * 1.1 > w * 0.1) c = [240, 220, 40]; if (u > 0.7 && v > 0.6) c = (x + y) & 1 ? [255, 255, 255] : [0, 0, 0]; if (u < 0.2 && v < 0.25) c = [0, 0, 0]; if (u < 0.2 && v > 0.8) c = [255, 255, 255]; if (u > 0.4 && u < 0.6 && v > 0.4 && v < 0.7) c = [s & 255, (s >> 8) & 255, (s >> 16) & 255]; px.set([...c.map(Math.round), 255], (y * w + x) * 4); } return px; };
const CASES = [[40, 26, 60, 39], [31, 23, 62, 50], [48, 20, 62, 27]].map(([w, h, W, H]) => ({ w, h, W, H, px: Array.from(picture(w, h)) }));
{
    const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, args: { CASES }, script: `async ({ CASES }) => {
        const { Fsr1Pass } = await import("/render/fsr1Pass.js"), cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
        const gl = cv.getContext("webgl2", { antialias: false }), made = [0, 0], mk = gl.createTexture.bind(gl), rm = gl.deleteTexture.bind(gl); gl.createTexture = () => (made[0]++, mk()); gl.deleteTexture = (t) => (made[1]++, rm(t));
        const p = new Fsr1Pass(gl), before = [made[0], p.inputFBO], out = [];
        const read = (fbo, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); const b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); return Array.from(b); };
        for (const c of CASES) { p.resize(c.w, c.h, c.W, c.H); gl.bindTexture(gl.TEXTURE_2D, p.src.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, c.w, c.h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(c.px));
            const to = p._target(c.W, c.H); p.outputFBO = to.fbo; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 3, 3); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); p.render(); const r = { easu: read(p.mid.fbo, c.W, c.H), rcas: read(to.fbo, c.W, c.H) };
            p.sharpness = 0.25; p.render(); r.soft = read(to.fbo, c.W, c.H); p.sharpness = 0.8; gl.deleteFramebuffer(to.fbo); gl.deleteTexture(to.tex); out.push(r); }
        const n = made[0]; p.resize(CASES[2].w, CASES[2].h, CASES[2].W, CASES[2].H); const same = made[0] === n; p.release(); p.render();
        return { ok: p.ok, before, out, same, left: made[0] - made[1], gone: p.inputFBO, err: gl.getError(), sharp: p.sharpness };
    }` });
    const R = r.result; ok("the pass compiles and runs in WebGL2, and leaves no GL error", r.ok && R && R.ok && R.err === 0, r.reason || "");
    if (R) {
        const f32 = (b) => Float32Array.from(b, (v) => v / 255), worst = (a, ref) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - 255 * Math.min(1, Math.max(0, ref[i])))); return m; };
        const e = CASES.map((c, i) => worst(R.out[i].easu, easuCPU(f32(c.px), c.w, c.h, c.W, c.H).data)), s = CASES.map((c, i) => worst(R.out[i].rcas, rcasCPU(f32(R.out[i].easu), c.W, c.H, FSR1_SHARPNESS).data)), q = CASES.map((c, i) => worst(R.out[i].soft, rcasCPU(f32(R.out[i].easu), c.W, c.H, 0.25).data));
        ok("!! *** EASU IS easuCPU TO A BYTE'S ROUNDING *** at 1.5 x, 2 x and 1.3 x, no size square", e.every((v) => v < 0.52), e.map((v) => v.toFixed(3)).join(", ") + " of 255");
        ok("!! *** RCAS IS rcasCPU TO THE SAME *** at the engine's sharpness and at a quarter, over the flat black and white too, whatever blend and scissor the frame left on", [...s, ...q].every((v) => v < 0.52) && R.sharp === FSR1_SHARPNESS, [...s, ...q].map((v) => v.toFixed(3)).join(", ") + " of 255");
        ok("   the sharpening does something: the two strengths and EASU alone are three pictures", R.out.every((o) => o.rcas.some((v, i) => Math.abs(v - o.easu[i]) > 8) && o.rcas.some((v, i) => Math.abs(v - o.soft[i]) > 8)));
        ok("!! no textures before the first resize, none made again for the same size, none left after release(), when render() draws nothing", R.before[0] === 0 && !R.before[1] && R.same && R.left === 0 && !R.gone, JSON.stringify([R.before, R.same, R.left]));
    }
}

console.log("\n1b. THE SEAM BETWEEN THE EYES, IN render/bloomPass.js");
{
    const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, script: `async () => {
        const { BloomPass } = await import("/render/bloomPass.js"), G = WebGL2RenderingContext.prototype, src = G.shaderSource, gl = document.createElement("canvas").getContext("webgl2"); gl.getExtension("EXT_color_buffer_float"); performance.now = () => 4321;
        const make = (plain, w, h) => { let cut = 0; G.shaderSource = function (s, t) { const u = plain ? t.replace(/return clamp\\(uv, mix[^;]*;/, () => (cut++, "return uv;")).replace(/uEyeRect == vec4\\(0.0, 0.0, 1.0, 1.0\\) \\? vUV : clamp[^;]*;/, () => (cut++, "vUV;")) : t; return src.call(this, s, u); }; const p = new BloomPass(gl, w, h); G.shaderSource = src; p.cut = cut; p.godRayStrength = 0; p.tex = p._createColorTex(w, h); p.out = p._createFBO(p.tex, null); return p; };
        const fill = (p, rgb, depth) => { const { width: w, height: h } = p, c = new Float32Array(w * h * 4), d = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { c.set([...rgb(x, y), 1].slice(0, 4), (y * w + x) * 4); d[y * w + x] = Math.round(depth(x, y) * 4294967295); }
            gl.bindTexture(gl.TEXTURE_2D, p.sceneTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.FLOAT, c); gl.bindTexture(gl.TEXTURE_2D, p.sceneDepth); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, d); };
        const read = (p, x = 0, w = p.width) => { const b = new Float32Array(w * p.height * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, p.out); gl.readPixels(x, 0, w, p.height, gl.RGBA, gl.FLOAT, b); return b; };
        const eyes = (p, E) => { p.outputFBO = p.out; [0, 1].forEach((i) => { p.setEyeRect({ u0: i / 2, v0: 0, u1: (i + 1) / 2, v1: 1 }); p.apply({ x: i * E, y: 0, width: E, height: p.height }); }); p.setEyeRect(null); return [read(p, 0, E), read(p, E, E)]; };
        const rnd = (k) => (x, y) => { let s = Math.imul(x * 73856093 ^ y * 19349663 ^ k * 83492791, 2654435761) >>> 0; s ^= s >>> 15; return (Math.imul(s, 2246822519) >>> 0) / 4294967296; }, E = 48, H = 40;
        const far = (a, b) => { let n = 0, cols = new Set(); for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { n++; cols.add((i >> 2) % (a.length / 4 / H)); } return [n, [...cols].sort((p, q) => p - q).slice(0, 8)]; };
        // flat patches of 5 x 5 at several distances, some of them sky, all lit brightly enough to glow, and here and there a pixel marked as grass, which has no outline
        const view = (kl, kr) => [(x, y) => { const k = x < E ? kl : kr; return [...[0, 1, 2].map((c) => rnd(k + c)(x, y) * 2), rnd(k + 5)(x, y) < 0.03 ? 0 : 1]; }, (x, y) => { const v = rnd((x < E ? kl : kr) + 9)(Math.floor(x / 5), Math.floor(y / 5)); return v < 0.15 ? 1 : 0.975 + v * 0.02; }];
        const p = make(false, 2 * E, H), heat = (q, on) => { q.heatCount = on ? 1 : 0; q.heatProjected.set([0.5, 0.4]); q.heatRadii[0] = 0.5; q.heatStrength[0] = 1.5; }, R = { leak: {} };
        for (const hot of [false, true]) { heat(p, hot); const see = (a, b) => { fill(p, ...view(a, b)); eyes(p, E); return eyes(p, E); }, one = see(1, 20), two = see(1, 40), three = see(60, 20); R.leak[hot] = [far(one[0], two[0]), far(one[1], three[1]), far(one[1], two[1])[0]]; }
        // a flat wall at a slant in each eye, another one in each: no line anywhere, but for a step put beside the seam, which has one
        heat(p, false); const wall = (x, y) => (x < E ? 0.99 - 2e-4 * x : 0.985 + 2e-4 * (x - E)) - 1e-4 * y, lines = (depth) => { fill(p, () => [0.3, 0.3, 0.3], depth); p.outlineStrength = 0; const no = eyes(p, E); p.outlineStrength = 1; const yes = eyes(p, E); return yes.map((e, i) => far(e, no[i])); };
        R.wall = lines(wall); R.step = lines((x, y) => (x >= E - 3 && x < E ? 0.9 : wall(x, y)));
        R.same = []; for (const [w, h] of [[96, 40], [97, 41], [333, 207]]) for (const hot of [false, true]) { const a = make(false, w, h), b = make(true, w, h); for (const q of [a, b]) { heat(q, hot); fill(q, ...view(3, 70)); q.outputFBO = q.out; q.apply(); } const [m, n] = [read(a), read(b)]; R.same.push([w, h, hot, b.cut, a.cut, far(m, n)[0], new Set(m).size]); }
        return { ...R, err: gl.getError() };
    }` });
    const R = r.result, J = JSON.stringify; ok("   the post chain runs for two eyes, and leaves no GL error", r.ok && R && R.err === 0, r.reason || "");
    if (R) {
        ok("!! *** NOTHING IN ONE EYE'S PICTURE COMES FROM THE OTHER'S ***: with the glow, the corner shading, the outline, and a heat haze over the seam, one eye is bit for bit the same whatever the other sees", [false, true].every((h) => R.leak[h][0][0] === 0 && R.leak[h][1][0] === 0 && R.leak[h][2] > 1000), J(R.leak));
        ok("!! a flat wall at a slant has no line in either eye, at the seam or at any other border, and a real step beside the seam keeps its own", R.wall.every((e) => e[0] === 0) && R.step[0][0] > 0 && R.step[0][1].includes(45) && R.step[1][0] === 0, J([R.wall, R.step]));
        ok("!! *** ON A MONITOR THE PICTURE IS BIT FOR BIT WHAT IT IS WITHOUT ANY OF THIS ***, at three sizes, with a heat haze and without", R.same.every((s) => s[3] === 2 && s[4] === 0 && s[5] === 0 && s[6] > 1000), J(R.same));
    }
}

console.log("\n2. THE ENGINE, RUNNING IT");
{
    // the page with its own server behind it: without one the engine shows an empty stage, and every size is right on an empty stage
    const engine = async () => {
        const pw = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(pw); if (skip) return { reason: skip };
        const bridge = await startBridge(ENG), browser = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args });
        try {
            const page = await browser.newPage({ viewport: { width: 1200, height: 800 } }), errors = []; page.on("pageerror", (e) => errors.push(e.message.split("\n")[0]));
            await page.addInitScript(fakeHeadset, { width: 820, height: 900 });
            await page.goto(`${bridge.base}/${ENGINE_PAGE}?upscaler=native`, { waitUntil: "domcontentloaded", timeout: 60000 });
            await page.waitForFunction(() => window.world && window.camera && window.renderer && window._stage && window.gridWorld && window._engineBooting === false && window.time?.hour && window.distantHills && window.landTrees && window.phosphor && window.swek?.upscaler, null, { timeout: 120000, polling: 200 });
            const result = await page.evaluate(async () => {
                const w = window, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), cv = document.getElementById("glCanvas");
                try { w.gridWorld.off(); } catch { /* not on */ } try { w._stage.leave(); } catch { /* no stage */ }
                w.streamer?.setEnabled?.(true); w._autoCamEnabled = false; w.time.pause(); w.time.set(13); w.distantHills.set(false); w.landTrees.set(false); w._gfxSettings.grass = false; w._gfxSettings.particles = true;
                // the land near the middle, all of it built, seen from above the middle
                const stand = () => { let y = 120; while (y > 0 && !w.world.getVoxel(0, y, 0)) y--; w._autoCamEnabled = false; Object.assign(w.camera.position, { x: 0, y: (y || 20) + 14, z: 30 }); w.camera.yaw = 0; w.camera.pitch = -0.35; };
                let left = -1; for (let i = 0; i < 200; i++) { stand(); await sleep(200); left = 0; for (const [id] of w.world.chunks) if (!w.renderer.meshes.has(id)) left++; if (!left && w.world.chunks.size > 8 && i > 8) break; }
                const [{ Fsr1Pass }, { BloomPass }, { FxaaPass }, { PhosphorPass }] = await Promise.all(["/render/fsr1Pass.js", "/render/bloomPass.js", "/render/fxaaPass.js", "/render/phosphorPass.js"].map((u) => import(u)));
                let log = null, told = [], shots = null, scene = false, bloom = null;
                const G = WebGL2RenderingContext.prototype, u2 = G.uniform2f, vp = G.viewport;
                G.uniform2f = function (l, a, b) { if (scene && this.canvas === cv) told.push(a + "x" + b); return u2.call(this, l, a, b); };
                G.viewport = function (x, y, a, b) { if (scene && this.canvas === cv) told.push("view " + a + "x" + b); return vp.call(this, x, y, a, b); };
                // what the canvas shows at the end of the frame, in 24 x 16 blocks, averaged, read in the frame that drew it
                const blocks = (gl, W, H) => { const b = new Uint8Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); const s = new Float64Array(384), n = new Float64Array(384); for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const k = Math.floor(y * 16 / H) * 24 + Math.floor(x * 24 / W), o = (y * W + x) * 4; s[k] += b[o] + b[o + 1] + b[o + 2]; n[k]++; } return Array.from(s, (v, i) => v / n[i] / 3); };
                const wrap = (C, fn, name) => { const was = C.prototype[fn]; C.prototype[fn] = function (...a) {
                    const on = log && !shots && this.gl.canvas === cv && (fn === "apply" || fn === "bind" || name === "fsr1" || this.enabled); if (!on) return was.apply(this, a);
                    if (fn === "bind") { const r = was.apply(this, a); scene = true; return r; }
                    scene = false; if (name === "bloom") bloom = this; log.push({ name, sun: this.sunVisibility, heat: this.heatCount, w: this.width, h: this.height, W: this.outWidth, H: this.outHeight, to: this.outputFBO || null, in: this.inputFBO || null, size: this.gl.swekSceneSize && [...this.gl.swekSceneSize] });
                    const r = was.apply(this, a); if (!this.outputFBO) shots = blocks(this.gl, cv.width, cv.height); return r; }; };
                wrap(BloomPass, "bind", "bind"); wrap(BloomPass, "apply", "bloom"); wrap(Fsr1Pass, "render", "fsr1"); wrap(FxaaPass, "render", "fxaa"); wrap(PhosphorPass, "render", "crt");
                const frame = async () => { stand(); await sleep(400); stand();
                    for (let i = 0; i < 5; i++) w.particles.spawn({ x: i - 2, y: w.camera.position.y - 2, z: 22, ttl: 30, size: 0.2 });   // so that the particles draw: what finds the scene's depth by the buffer's size is only asked for it then
                    log = []; told = []; shots = null; for (let i = 0; i < 300 && !shots; i++) { w.camera.yaw += 1e-6; await sleep(20); } const l = log; log = null; scene = false;
                    return { canvas: [cv.width, cv.height], told: [...new Set(told)], shots: shots || [], chain: l.map((e) => ({ name: e.name, w: e.w, h: e.h, W: e.W, H: e.H, size: e.size, to: e.to ? (l.find((x) => x.in === e.to) || {}).name || "?" : "screen" })) }; };
                const use = (id) => w.swek.upscaler.set(id), post = (on) => { w.phosphor.set(on); w._gfxSettings.fxaa = on; }, R = { left, chunks: w.world.chunks.size, list: w.swek.upscaler.list().map((m) => [m.id, m.ok]) };
                R.native = await frame(); R.native2 = await frame(); use("bilinear"); R.bilinear = await frame(); use("fsr1"); R.fsr1 = await frame();
                post(true); R.all = await frame(); use("native"); R.allNative = await frame(); post(false); use("fsr1");
                const key = () => w.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyT", key: "t", bubbles: true })), gl = w.renderer.gl; key(); await sleep(500); R.wall = gl.swekSceneSize; key(); key(); R.back = await frame();
                // a pretend headset, whose two eyes share a framebuffer of 1640 x 900: neither the canvas's size nor the scene's under FSR 1
                const dev = w.headsetDev; stand(); dev.at = [w.camera.position.x, w.camera.position.y, w.camera.position.z]; const entered = await w.swekVR.enter(), LW = 1640, LH = 900;
                const tex = gl.createTexture(), fbo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, LW, LH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
                if (dev.layer) dev.layer.framebuffer = fbo; shots = null; const sizes = [], pics = [], stale = [];
                for (const post of [false, true]) { w.swekVR.post = post; for (let i = 0, ms = performance.now(); i < 3; i++) { for (let k = 0; k < 100 && !dev.session?.waiting.size; k++) await sleep(20); log = []; shots = null; bloom.sunVisibility = 0.7; bloom.heatCount = 1; dev.frame(ms += 14); stale.push(...log.filter((e) => e.name === "bloom").map((e) => e.sun + e.heat)); sizes.push([...new Set(log.map((e) => `${e.name} ${e.w}x${e.h}`))].join()); await sleep(30); } log = null;
                // each eye in 12 x 12 blocks, from the headset's own framebuffer
                const px = new Uint8Array(LW * LH * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.readPixels(0, 0, LW, LH, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
                const eye = (x0) => { const s = new Float64Array(144), n = new Float64Array(144); for (let y = 0; y < LH; y += 2) for (let x = 0; x < 820; x += 2) { const k = Math.floor(y * 12 / LH) * 12 + Math.floor(x * 12 / 820), o = (y * LW + x0 + x) * 4; s[k] += px[o] + px[o + 1] + px[o + 2]; n[k]++; } return Array.from(s, (v, i) => v / n[i] / 3); };
                pics.push([eye(0), eye(820)]); }
                w.swekVR.post = false; R.vr = { entered, active: w.swekVR.status().active, sizes, stale, raw: pics[0], left: pics[1][0], right: pics[1][1], size: gl.swekSceneSize }; await w.swekVR.exit(); R.out = await frame();
                return R;
            });
            return { result, errors };
        } finally { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); await bridge.stop(); }
    };
    const r = await engine().catch((e) => ({ reason: e.message }));
    if (r.skipped || !r.result) ok("the engine ran (no browser here: NOT A PASS)", false, r.reason);
    else {
        const R = r.result, J = JSON.stringify, line = (x) => x.chain.map((c) => `${c.name} ${c.w}x${c.h}${c.W ? " -> " + c.W + "x" + c.H : ""} -> ${c.to}`).join(", "), names = (x) => x.chain.map((c) => c.name + ">" + c.to).join(" "), off = (a, b) => a.shots.map((v, i) => Math.abs(v - b.shots[i])).sort((p, q) => p - q), mean = (d) => d.reduce((p, v) => p + v, 0) / d.length;
        ok("   the engine is up with a land built and no page error", !r.errors.length && R.left === 0 && R.chunks > 8, `${R.chunks} chunks, ${R.left} unbuilt ${r.errors.slice(0, 2).join("; ")}`);
        ok("!! the switch on the engine's page offers native, bilinear, FSR 1 and FSR 2", R.list.filter((m) => m[1]).map((m) => m[0]).join() === "native,bilinear,fsr1,fsr2", J(R.list));
        ok("!! *** UNDER FSR 1 THE CANVAS KEEPS ITS 1200 x 800, THE SCENE AND BLOOM ARE 800 x 533, AND THE PASS TAKES ONE TO THE OTHER ***", J(R.fsr1.canvas) === "[1200,800]" && names(R.fsr1) === "bloom>fsr1 fsr1>screen" && R.fsr1.chain.every((c) => c.w === 800 && c.h === 533 && J(c.size) === "[800,533]") && R.fsr1.chain[1].W === 1200 && R.fsr1.chain[1].H === 800, line(R.fsr1));
        ok("   native is one pass at 1200 x 800 and bilinear one at 800 x 533, the canvas with it, as they were", J(R.native.canvas) === "[1200,800]" && names(R.native) === "bloom>screen" && R.native.chain[0].w === 1200 && !R.native.chain[0].size && J(R.bilinear.canvas) === "[800,533]" && names(R.bilinear) === "bloom>screen" && R.bilinear.chain[0].w === 800 && !R.bilinear.chain[0].size, line(R.native) + "; " + line(R.bilinear));
        // held against native, and against the browser stretch, which draws the scene at the same 800 x 533 on a canvas of that size. Its outlines are as much wider, and leave it some 5 off native; FSR 1's own are drawn after the upscale
        const base = mean(off(R.native, R.native2)), up = mean(off(R.bilinear, R.fsr1)), far = mean(off(R.native, R.fsr1)), bi = mean(off(R.native, R.bilinear));
        ok("!! *** THE PICTURE IS NATIVE'S, BLOCK FOR BLOCK ***, and nearer to it than the browser stretch's: a scene drawn at the canvas's size into the smaller buffer would be cut off at the top and the right", far < 2.5 + base && far < 0.6 * bi && up < bi + 2 && new Set(R.native.shots.map(Math.round)).size > 20, `mean difference of 255: FSR 1 from the stretch ${up.toFixed(2)}, from native ${far.toFixed(2)} (the stretch ${bi.toFixed(2)}), native from itself ${base.toFixed(2)}`);
        const big = (x) => x.told.filter((t) => /1200x|x800$|800x|x533$/.test(t));
        ok("!! nothing drawn into the scene is told the canvas's size: every viewport and every size in a uniform is 800 x 533 (the water and the particles find the scene's depth by it)", big(R.fsr1).includes("800x533") && big(R.fsr1).includes("view 800x533") && !R.fsr1.told.some((t) => /1200x|x800$/.test(t)) && big(R.native).includes("1200x800"), `fsr1: ${big(R.fsr1).join(", ")}; native: ${big(R.native).join(", ")}`);
        ok("!! with the anti-aliasing and the CRT on, the chain is bloom, FXAA, FSR 1, CRT: the first two at 800 x 533, the CRT at 1200 x 800; native leaves FSR 1 out", names(R.all) === "bloom>fxaa fxaa>fsr1 fsr1>crt crt>screen" && R.all.chain.slice(0, 3).every((c) => c.w === 800) && R.all.chain[3].w === 1200 && R.all.chain[3].h === 800 && names(R.allNative) === "bloom>fxaa fxaa>crt crt>screen" && R.allNative.chain.every((c) => c.w === 1200), line(R.all) + "; native: " + line(R.allNative));
        ok("!! a TV wall draws straight to the canvas, so it turns the smaller scene off, and one screen brings it back", R.wall === null && names(R.back) === "bloom>fsr1 fsr1>screen", J(R.wall) + " " + names(R.back));
        const V = R.vr, gap = (a, b) => mean(a.map((v, i) => Math.abs(v - b[i]))), many = (e) => new Set(e.map(Math.round)).size;
        ok("!! *** IN A HEADSET THE SCENE'S BUFFER IS THE HEADSET'S SIZE IN EVERY FRAME ***, 1640 x 900, with FSR 1 chosen and off, where swekVR.post asks for the post chain; without it there is none", V.entered.ok && V.active && V.sizes.join("|") === "|||" + Array(3).fill("bloom 1640x900").join("|") && V.size === null, J([V.entered, V.sizes, V.size]));
        ok("!! no eye gets the sun's rays or the heat haze, which the last frame in the window left at places that are its own camera's", V.stale.length === 6 && V.stale.every((v) => v === 0), J(V.stale));
        ok("!! ...and with it and without it both eyes see the land, the same land: in a buffer of the canvas's size most of the right eye's half is not there", [V.raw, [V.left, V.right]].every((e) => many(e[0]) > 20 && many(e[1]) > 20 && gap(...e) < 3) && gap(V.raw[0], V.left) < 60, `the eyes ${gap(...V.raw).toFixed(2)} of 255 apart without, ${gap(V.left, V.right).toFixed(2)} with; the post chain changes the picture by ${gap(V.raw[0], V.left).toFixed(2)}`);
        ok("!! out of the headset the engine draws on, and the canvas is as it was before", names(R.out) === "bloom>fsr1 fsr1>screen" && R.out.chain[0].w === 800 && mean(off(R.back, R.out)) < 1.5 + base, line(R.out) + `; ${mean(off(R.back, R.out)).toFixed(2)} of 255 from before`);
    }
}

console.log("\n3. THE SOURCE");
{
    const m = mainText(path.join(ENG, "main.js")), rd = (p) => fs.readFileSync(path.join(ENG, p), "utf8");
    ok("!! a headset draws into its own layer: FSR 1 is off while a session runs", /_upPass = up && up\.ok && !tvWall\?\.isActive\(\) && !xr\.session \? up : null;/.test(m));
    ok("!! every reader of the drawing buffer's size that main.js draws the scene with asks for the scene's first", ["render/voxelrenderer.js", "render/WaterRenderer.js", "render/particleSystem.js", "engine/SplatRenderer.js"].every((p) => { const l = rd(p).split("\n").filter((x) => /gl\.drawingBuffer(Width|Height)|gl\.viewport\(0, 0, this\.canvas/.test(x)); return l.length > 0 && l.every((x) => x.includes("gl.swekSceneSize")); }) && /const z = gl\.swekSceneSize \|\| \[this\.canvas\.width, this\.canvas\.height\];/.test(rd("render/voxelrenderer.js")));
    ok("!! RCAS's upper limit never divides by 0: over pure white 4 mn - 4 is 0, and 0 / 0 is whatever the card makes of it (this software renderer hides it, mutant K5)", RCAS_FRAG_GLSL.includes("min(4.0 * mn - 4.0, vec3(-1e-6))"));
    ok("   where the shaders do not compile the switch goes to the browser stretch and the stored choice stays", /if \(\(!fsr1Pass\.ok && window\.__swekEngineUpscaler\?\.get\(\) === "fsr1"\) \|\| \([^\n]*\)\) window\.__swekEngineUpscaler\.set\("bilinear", \{ from: "no-fsr1", persist: false \}\);/.test(m));
}

console.log(`\n${fails ? "FAIL -- " + fails + " check(s)" : "ALL GREEN"} (${Date.now() - t0} ms)`);
process.exit(fails ? 1 : 0);

// SABOTAGE LOG, 2027-01-01: 24 mutants, each in a worktree of its own, and an unchanged control (green). 11 of the pass: 10 RED (EASU sampled half a texel off, no
// dering clamp, the edge turned, a flat patch's direction left at 0, the sharpness ignored, width and height swapped, blend left on, scissor left on, a texture kept by
// release(), textures made again each frame). ONE GREEN: RCAS without the -1e-6 that keeps its upper limit from 0 / 0 over pure white -- SwiftShader gives the right
// picture there and another card need not, so section 3 reads the line now and the mutant is red by it. 13 of the engine, ALL RED: the canvas shrunk too, bloom at the
// canvas's size, no scene size on gl, the size left behind when a wall goes up, the scene's viewport the canvas's, the water and the particles told the canvas's size,
// the CRT before FSR 1, FSR 1 past the CRT, the anti-aliasing at the canvas's size, a TV wall and a headset that keep it on, and a switch that does not set it.
// The headset, the same day: 11 mutants and a green control, 10 RED (the canvas's size each frame, which is the fault this row was written for; width for height; FSR 1
// kept on; the frame not handed over on the way in, not handed back on the way out, and run by both clocks, in engine/xrSession-selfcheck.mjs; the eyes' viewports as
// lists, which is why no headset ever had the post chain; the chain on unasked; both eyes squeezed into each; no clip to the eye). ONE GREEN AND EQUIVALENT: the eye's
// rect not reset on the way out, since each headset frame resets it itself.
// The seam (section 1b), the same day: 10 mutants and a green control, ALL RED: the outline read past the eye, held by half a texel and not one and a half, or in one
// of its eight samples; the glow, the corner shading, a heat haze and the grass marks each read past it; the clip on one side only; the clip on a monitor too; and the
// window's sun and heat haze left on for the eyes. render/bloomPass.js as it was before drew the same bytes as now for a monitor at four sizes, up to 1200 x 800.
