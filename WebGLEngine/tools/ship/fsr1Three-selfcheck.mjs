// WebGLEngine/tools/ship/fsr1Three-selfcheck.mjs -- 2027-01-02 -- FSR 1 on the pages drawn with three.js's WebGLRenderer (render/fsr1Three.mjs): avatar-town.html and my-town.html.
//
// Run: node tools/ship/fsr1Three-selfcheck.mjs        (headless Chromium: about a minute)
//
//   1  THE PICTURE  a small scene with a shadow, dots, glass and a stencil, drawn through draw(). Its references: another renderer whose whole canvas is the small size, and
//                   fx/fsr/fsr.js's easuCPU and rcasCPU over that. "native" is renderer.render() bit for bit, before and after the other modes
//   2  THE TOWNS    both pages opened: full size until somebody chooses; the switch is among the page's own buttons; choosing FSR 1 in its pop-up draws the same town in 2/3 of the
//                   pixels each way, with the edges the plain stretch softens (sharpened a little past full size's, as the engine's are); the choice is kept; the rain's drops know the smaller picture
// NOT GRADED: what it saves. That is a graphics card's to say; this browser draws on the processor.
//
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { runInEngineOrigin } from "./webgpuHarness.mjs"; import { easuCPU, rcasCPU } from "../../fx/fsr/fsr.js"; import { FSR1_SHARPNESS } from "../../render/fsr1Pass.js";
import { smallSize, THREE_MODES } from "../../render/fsr1Three.mjs"; import { availability } from "../../ui/upscalerSwitch.mjs";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now(), J = JSON.stringify;
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + String(d).slice(0, 700) : ""}`); if (!c) fails++; };
const rgb = (b) => { const o = new Float32Array(b.length / 4 * 3); for (let i = 0; i < b.length / 4; i++) for (let c = 0; c < 3; c++) o[i * 3 + c] = b[i * 4 + c] / 255; return o; };
const diff = (a, ref, n = 3) => { let m = 0, s = 0, k = 0; for (let i = 0; i < a.length / 4; i++) for (let c = 0; c < 3; c++) { const d = Math.abs(a[i * 4 + c] - 255 * Math.min(1, Math.max(0, ref[i * n + c]))); m = Math.max(m, d); s += d; k++; } return [+m.toFixed(2), +(s / k).toFixed(4)]; };
const bilinear = (src, w, h, W, H) => { const o = new Float32Array(W * H * 3), cl = (v, n) => Math.min(Math.max(v, 0), n - 1); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5) * w / W - 0.5, v = (y + 0.5) * h / H - 0.5, a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, at = (p, q, c) => src[(cl(q, h) * w + cl(p, w)) * 3 + c]; for (let c = 0; c < 3; c++) o[(y * W + x) * 3 + c] = (at(a, b, c) * (1 - f) + at(a + 1, b, c) * f) * (1 - g) + (at(a, b + 1, c) * (1 - f) + at(a + 1, b + 1, c) * f) * g; } return o; };

console.log("\n1. THE PICTURE, AGAINST THE SAME SCENE ON A SMALL CANVAS AND FSR'S CPU REFERENCE");
const CASES = [{ W: 300, H: 198, ratio: 1 }, { W: 211, H: 157, ratio: 1 }, { W: 264, H: 176, ratio: 1.25 }, { W: 240, H: 160, ratio: 2 }];   // the canvas in CSS pixels, and the pixel ratio
{
    const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, args: { CASES }, script: `async ({ CASES }) => {
        const THREE = await import("/vendor/three/three.module.js"), { createThreeUpscaler, smallSize } = await import("/render/fsr1Three.mjs");
        const canvas = (W, H, ratio) => { const r = new THREE.WebGLRenderer({ antialias: true, stencil: true }); r.setPixelRatio(ratio); r.setSize(W, H, false); r.shadowMap.enabled = true; return r; };
        const world = () => { const s = new THREE.Scene(), add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); s.add(o); return o; }; s.background = new THREE.Color(0xa9c8e6);
            const sun = new THREE.DirectionalLight(0xffffff, 3); sun.position.set(3, 5, 4); sun.castShadow = true; s.add(sun, new THREE.HemisphereLight(0xffffff, 0x556644, 1));
            const floor = add(new THREE.PlaneGeometry(9, 9), new THREE.MeshStandardMaterial({ color: 0x77aa66 }), 0, -1, 0); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
            const box = add(new THREE.BoxGeometry(1, 1.6, 1), new THREE.MeshStandardMaterial({ color: 0xcc5533 }), -0.7, 0, 0); box.castShadow = true; box.rotation.y = 0.5; for (let i = 0; i < 7; i++) add(new THREE.BoxGeometry(0.03, 2, 0.03), new THREE.MeshBasicMaterial({ color: 0x222222 }), 0.4 + i * 0.2, 0, 0.5 - 0.1 * i);
            const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([-1.4, 1, 0.5, 0.2, 1.2, 0.3, 1.3, 1.1, 0], 3)); s.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffee33, size: 0.35 })));
            add(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ color: 0x3355ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilFail: THREE.IncrementStencilOp }), 0.9, 0.2, 1);   // the last thing drawn leaves blending and the stencil on
            return s; };
        const eye = (W, H) => { const c = new THREE.PerspectiveCamera(50, W / H, 0.1, 50); c.position.set(0.4, 0.8, 4); c.lookAt(0, 0, 0); return c; };
        const read = (r) => { const gl = r.getContext(), b = new Uint8Array(4 * gl.drawingBufferWidth * gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; }, same = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };
        const P = THREE.Points.prototype, hooks = [P.onBeforeRender, P.onAfterRender], out = [];
        for (const { W, H, ratio } of CASES) {
            const R = canvas(W, H, ratio), gl = R.getContext(), s = world(), c = eye(W, H), o = { size: [gl.drawingBufferWidth, gl.drawingBufferHeight] }; let made = 0; const mk = gl.createTexture.bind(gl), rm = gl.deleteTexture.bind(gl); gl.createTexture = () => (made++, mk()); gl.deleteTexture = (t) => { if (t) made--; rm(t); };
            R.render(s, c); R.render(s, c); const plain = read(R), up = createThreeUpscaler({ THREE, renderer: R }), held = made; up.draw(s, c); o.native = [same(read(R), plain), made - held, up.mode];
            const view = R.getViewport(new THREE.Vector4()).toArray(), dot = s.children.find((x) => x.isPoints).material; o.small = smallSize(...o.size, "fsr1");
            for (const m of ["bilinear", "fsr1"]) { up.set(m); up.draw(s, c); const a = read(R); up.draw(s, c); const b = read(R); o[m] = Array.from(b); o[m + "Twice"] = same(a, b); }
            o.kept = [J(view) === J(R.getViewport(new THREE.Vector4()).toArray()), dot.size === 0.35, P.onBeforeRender === hooks[0] && P.onAfterRender === hooks[1]]; o.held = made - held;
            Object.defineProperty(R.xr, "isPresenting", { value: true, configurable: true }); o.headset = [up.draw(s, c), same(read(R), plain)]; Object.defineProperty(R.xr, "isPresenting", { value: false });
            up.set("native"); o.left = made - held; up.draw(s, c); o.back = same(read(R), plain); o.err = gl.getError(); let no = ""; try { up.set("fsr2"); } catch (e) { no = e.message; } o.no = no;
            const r2 = canvas(o.small[0], o.small[1], 1); r2.render(world(), c); r2.render(world(), c); o.ref = Array.from(read(r2)); out.push(o); R.dispose(); r2.dispose(); }
        function J(x) { return JSON.stringify(x); }
        return out; }` });
    const R = r.result; ok("it runs on three's own context and leaves no GL error", r.ok && R && R.every((o) => o.err === 0), r.reason || J((r.pageErrors || []).slice(0, 2)));
    if (R) {
        ok("!! *** AT FULL SIZE NOTHING IS TOUCHED ***: native is renderer.render() bit for bit, with no texture made; and again after the other modes, when the textures are given back", R.every((o) => o.native.join() === "0,0,native" && o.back === 0 && o.held === 2 && o.left === 0), J(R.map((o) => [o.native, o.back, o.held, o.left])));
        const got = R.map((o) => { const [w, h] = o.small, [W, H] = o.size, src = rgb(o.ref); return { fsr1: diff(o.fsr1, rcasCPU(Float32Array.from(easuCPU(Float32Array.from(o.ref, (v) => v / 255), w, h, W, H).data, (v) => Math.round(v * 255) / 255), W, H, FSR1_SHARPNESS).data, 4), bilinear: diff(o.bilinear, bilinear(src, w, h, W, H)) }; });
        ok("!! *** UNDER FSR 1 THE CANVAS IS FSR'S CPU REFERENCE OVER THE SAME SCENE DRAWN SMALL ***: shadow, dots and glass in their places and sizes, at four sizes and pixel ratios", got.every((g) => g.fsr1[0] <= 4 && g.fsr1[1] < 0.05), J(got.map((g) => g.fsr1)) + " of 255, worst and mean");
        ok("!! the plain stretch is bilinear over the same", got.every((g) => g.bilinear[0] <= 2 && g.bilinear[1] < 0.6), J(got.map((g) => g.bilinear)));
        ok("   both are another picture than full size, and the second frame is the first", R.every((o) => o.fsr1.some((v, i) => Math.abs(v - o.bilinear[i]) > 20) && !o.fsr1Twice && !o.bilinearTwice));
        ok("!! the page's viewport, its dots' size and three's own hooks are as they were", R.every((o) => o.kept.every(Boolean)), J(R.map((o) => o.kept)));
        ok("!! in a headset the scene is drawn straight, whatever is chosen", R.every((o) => o.headset[0] === false && o.headset[1] === 0), J(R.map((o) => o.headset)));
        ok("   FSR 2 is refused by name, here and in the switch, which says why", R.every((o) => /no "fsr2"/.test(o.no)) && /motion vectors/.test(availability("fsr2", THREE_MODES, {}).reason) && !availability("fsr2", THREE_MODES, {}).ok && J(smallSize(1920, 1080, "fsr1")) === "[1280,720]" && J(smallSize(1, 1, "fsr1")) === "[1,1]");
    }
}

console.log("\n2. THE TOWNS");
const AT = [10, 20], M = 111320, geo = (l) => l.map(([e, n]) => ({ lat: AT[0] + n / M, lon: AT[1] + e / (M * Math.cos(AT[0] * Math.PI / 180)) })), rect = (e, n, w, h) => geo([[e, n], [e + w, n], [e + w, n + h], [e, n + h], [e, n]]);   // a made-up village: no map is asked
const VILLAGE = { elements: [...Array.from({ length: 24 }, (_, i) => ({ type: "way", id: i + 1, tags: { building: i % 5 ? "house" : "church", "addr:housenumber": String(i + 1), "addr:street": "Elm Lane" }, geometry: rect(-90 + (i % 8) * 24, 20 + Math.floor(i / 8) * 36, 10 + i % 4, 8 + i % 3) })), { type: "way", id: 90, tags: { highway: "residential", name: "Elm Lane" }, geometry: geo([[-120, 50], [120, 50]]) }] };
for (const P of [{ page: "avatar-town", into: "top" }, { page: "my-town", into: "when" }]) {
    const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 150000, args: { ...P, AT, VILLAGE }, script: `async ({ page, AT, VILLAGE }) => {
        const wait = (ms) => new Promise((f) => setTimeout(f, ms)), until = async (f, ms = 90000) => { const t = performance.now(); while (performance.now() - t < ms) { const v = f(); if (v) return v; await wait(50); } return null; }, KEY = "swek.upscaler.page." + page, out = { err: [] }; localStorage.removeItem(KEY); localStorage.removeItem("swek.upscaler.default");
        window.__net = async (u) => { if (String(u).startsWith("/city/town")) return new Response(JSON.stringify(VILLAGE)); throw new Error("nothing else is asked: " + u); }; localStorage.setItem("voxelengine.myHouse", JSON.stringify({ lat: AT[0] + 55 / 111320, lon: AT[1], address: "4 Elm Lane" }));
        const open = async () => { const f = document.createElement("iframe"); f.style.cssText = "width:720px;height:480px"; document.body.append(f); if (page === "my-town") f.srcdoc = (await (await fetch("/my-town.html")).text()).replace("<head>", '<head><base href="' + location.origin + '/"><script>window.fetch = (...a) => parent.__net(...a);<\\/script>'); else f.src = "/" + page + ".html"; await new Promise((r) => f.onload = r); const w = f.contentWindow; w.addEventListener("error", (e) => out.err.push(e.message)); const T = await until(() => (page === "my-town" ? w.__myTown && w.__myTown.town && w.__myTown : w.document.body.dataset.town === "ready" && w.town)); return { f, w, T }; };
        const a = await open(), { w, T } = a, d = w.document, R = T.renderer, gl = R.getContext(), b = d.getElementById("swek-upscaler-button"), pop = d.getElementById("swek-upscaler-popup"); let draw;
        if (page === "avatar-town") { T.frame.off = true; T.weather.set("fine", { atOnce: true }); draw = () => T.draw(0); } else { R.setAnimationLoop(null); draw = () => T.upscaler.draw(T.scene, T.camera); T.camera.position.set(60, 50, 80); T.camera.lookAt(0, 0, 0); T.camera.updateMatrixWorld(true); T.sky.step(0.1, { eye: T.camera.position, away: 90, you: { x: 0, z: 0 }, yaw: 0, drives: false }, true); }
        const read = () => { draw(); const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, b = new Uint8Array(4 * W * H); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; }, off = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; }, edge = (a) => { const W = gl.drawingBufferWidth; let s = 0; for (let i = 0; i < a.length - 4 * W - 4; i++) if (i % 4 < 3) s += Math.abs(a[i] - a[i + 4]) + Math.abs(a[i] - a[i + 4 * W]); return s / a.length; }, kinds = (a) => { const s = new Set(); for (let i = 0; i < a.length; i += 4) s.add(a[i] >> 3 << 10 | a[i + 1] >> 3 << 5 | a[i + 2] >> 3); return s.size; };
        out.start = [w.swek.upscaler.get(), localStorage.getItem(KEY)]; out.in = [b.parentElement.id, getComputedStyle(b).position, b.textContent, pop.hidden];
        draw(); const full = read(), again = read(); out.still = off(full, again); out.kinds = kinds(full);
        const calls = []; const vp = gl.viewport.bind(gl); gl.viewport = (...a) => { calls.push(a.join()); vp(...a); }; const sized = () => [gl.drawingBufferWidth, gl.drawingBufferHeight];
        const pick = (m) => { b.click(); const box = pop.getBoundingClientRect(), at = b.getBoundingClientRect(), row = pop.querySelector("[data-mode=" + m + "]"); const seen = !pop.hidden && box.left >= 0 && box.top >= 0 && box.right <= 720 && box.bottom <= 480 && box.height > 100 && box.left <= at.right && box.right >= at.left && Math.min(Math.abs(box.top - at.bottom), Math.abs(at.top - box.bottom)) < 12; row.click(); return seen; };
        out.seen = pick("fsr1"); calls.length = 0; const size = sized(), sharp = read(); out.size = [size, sized()]; out.calls = calls.slice(); out.kept = localStorage.getItem(KEY); out.label = b.textContent; out.rows = w.swek.upscaler.list().filter((m) => m.ok).map((m) => m.id).join(); out.why = w.swek.upscaler.list().find((m) => m.id === "fsr2").reason;
        pick("bilinear"); const soft = read(); out.off = [off(sharp, full), off(soft, full), kinds(sharp)]; out.edge = [edge(full), edge(sharp), edge(soft)];
        if (page === "avatar-town") { pick("fsr1"); const s = T.cam.parent || null; T.weather.set("snow", { atOnce: true }); T.tick(0.1); T.draw(0.1); let top = T.me().pivot; while (top.parent) top = top.parent; const fl = top.getObjectByName("flakes"); out.flakes = [fl.visible, fl.material.uniforms.size.value, T.cam.projectionMatrix.elements[5] / 2, Math.round(gl.drawingBufferHeight * 2 / 3)]; T.weather.set("fine", { atOnce: true }); T.tick(0.1); T.draw(0.1); }
        pick("native"); draw(); if (page === "my-town") out.back = off(read(), full); out.glerr = gl.getError(); pick("fsr1"); a.f.remove(); const z = await open(); out.again = z.w.swek.upscaler.get(); z.f.remove(); localStorage.removeItem(KEY); localStorage.removeItem("voxelengine.myHouse"); return out; }` });
    const o = r.result, n = P.page; ok(`${n}: the page came up, and threw nothing`, r.ok && !!o && !o.err.length && o.glerr === 0 && o.kinds > 20, r.reason || J([o && o.err, o && o.glerr, o && o.kinds])); if (!o) continue;
    const [W, H] = o.size[0], [w, h] = smallSize(W, H, "fsr1"), small = `0,0,${w},${h}`, all = `0,0,${W},${H}`;
    ok(`!! *** ${n}: FULL SIZE UNTIL SOMEBODY CHOOSES ***`, o.start[0] === "native" && o.start[1] === null, J(o.start));
    ok(`   ${n}: the switch is one of the page's own buttons, and its pop-up opens beside it, inside the window`, o.in[0] === P.into && o.in[1] === "static" && /^Upscaler: Native/.test(o.in[2]) && o.in[3] === true && o.seen, J([o.in, o.seen]));
    ok(`!! *** ${n}: FSR 1 DRAWS THE TOWN IN 2/3 OF THE PIXELS EACH WAY *** and fills the same canvas`, J(o.size[0]) === J(o.size[1]) && o.calls.includes(small) && o.calls.lastIndexOf(all) > o.calls.lastIndexOf(small), J([o.size, [...new Set(o.calls)]]));
    ok(`!! *** ${n}: IT IS THE SAME TOWN, WITH EDGES THE PLAIN STRETCH LOSES ***`, o.still < 0.1 && o.off[0] > 0.05 && o.off[0] < 4 && o.off[2] > 20 && o.edge[2] < 0.95 * o.edge[0] && o.edge[1] > o.edge[0] && o.edge[1] < 1.4 * o.edge[0], J([o.still, o.off, o.edge.map((v) => +v.toFixed(3))]));
    ok(`   ${n}: what it offers, why not FSR 2, and that the choice is kept for the next visit`, o.rows === "native,bilinear,fsr1" && /motion vectors/.test(o.why) && o.kept === "fsr1" && o.again === "fsr1" && /^Upscaler: FSR1/.test(o.label), J([o.rows, o.kept, o.again, o.label]));
    if (n === "avatar-town") ok("!! the snow is drawn to the small picture's size", o.flakes[0] && Math.abs(o.flakes[1] - o.flakes[2] * o.flakes[3]) < 0.01, J(o.flakes)); else ok("   my-town: back at full size it is the picture it was", o.back < 0.01, o.back);
}
{ const src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"); ok("   each page draws its window through the switch, and the headsets and the film's small picture do not", ["avatar-town.html", "my-town.html"].every((f) => (src(f).match(/upscaler\.draw\(/g) || []).length === 1 && !/renderer\.render\(/.test(src(f))) && ["ui/townFilm.mjs", "ui/townHeadset.mjs", "ui/myTownHeadset.mjs"].every((f) => !/upscaler/.test(src(f)))); }
console.log(`\n${fails ? `FAIL -- ${fails} check(s)` : "PASS"} (${Date.now() - t0} ms)`); process.exit(fails ? 1 : 0);

// SABOTAGE LOG (2027-01-02), each in its own copy of the tree, 23 of 23 red and the unchanged copy green: the picture, no quarter pixel, dots at full size, no reset before the pass, one row off, half a
//   pixel off, FSR 1 the plain stretch; what is left behind, the hooks, the viewport, the dots' sizes, the textures; FSR 2 offered, and taken; the whole canvas drawn first; drawn small in a headset;
//   the switch in the corner, in the corner's style, its pop-up elsewhere; each town starting small, not wired, Avatar Town drawn past it; the flakes by the canvas's height.
//   The pop-up was green at first and is now asked to open beside its button. A second reset after the pass stayed green because nothing needed it, and it was taken out.
