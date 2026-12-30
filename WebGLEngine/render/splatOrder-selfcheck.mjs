#!/usr/bin/env node
// WebGLEngine/render/splatOrder-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node render/splatOrder-selfcheck.mjs   (about 6 s, a browser for sections 4 and 5)
//
// Large scans sorted off the main thread (render/splatOrder.mjs, its worker, and the two WebGL2 renderers on them). The order against a plain sort; the asking against a worker that answers when told to; the pictures of a renderer that
// asks a worker against one that sorts by itself; and what a frame sends to the card, counted at the card's own functions.
//
// NOT HERE: each splat's shape on screen (tools/ship/splatRendererGPU-selfcheck.mjs --outline) and the sort itself (tools/ship/splatSort-selfcheck.mjs). HOW FAST IT IS is not held here either: a clock on a busy machine says nothing. By hand on
// this box, 2026-12-30, 500,000 splats, main thread a frame while the camera turns: engine/SplatRenderer.js 46.3 -> 2.7 ms, render/SplatRenderer.js 50.8 -> 0.5 ms.
//
// SABOTAGES (2026-12-30, 45, one change each in a copy): 44 red here -- the order (4), the asking (8), the texture (3), engine/SplatRenderer.js (8), render/SplatRenderer.js (17), the rig (2) and splat-gpu.html (2), five of them only by rows
//   added because they came through at first. One of them, an order handed out twice, never ends and is stopped by the clock. The one that stays green, the splats' turn read from the wrong texel in engine/SplatRenderer.js, is red in
//   tools/ship/splatRendererGPU-selfcheck.mjs --outline. The first writing of the worker sent lists four times too long, and section 1 is what said so.
//
"use strict";
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { ASIDE, ROW, TEXELS, SPLAT_GLSL, SplatOrder, depthKeys, orderer, packSplats, splatTexture } from "./splatOrder.mjs";
import { resolvePlaywright, HEADLESS_SHELL, webglLaunchArgs } from "../tools/ship/playwrightResolve.mjs";

const ENG = path.dirname(path.dirname(fileURLToPath(import.meta.url))), require = createRequire(import.meta.url);
let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const section = async (fn) => { try { await fn(); } catch (e) { ok("!! the section THREW instead of answering: " + e.message, false, String(e.stack).split("\n")[1]); } };
const random = (seed) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const N = 3000, cloud = (() => { const r = random(3); return Float32Array.from({ length: N * 3 }, () => (r() - 0.5) * 6); })();
const far = (from) => { const v = from.view, d = (i) => { const p = [0, 1, 2].map((k) => cloud[i * 3 + k]); return v ? -(v[2] * p[0] + v[6] * p[1] + v[10] * p[2] + v[14]) : Math.hypot(...p.map((x, k) => x * from.scale + from.at[k] - from.cam[k])); }; return d; };
const inOrder = (order, from) => { const d = far(from); let bad = 0; for (let i = 1; i < order.length; i++) if (d(order[i]) > d(order[i - 1]) + 1e-4) bad++; return bad === 0 && order.length === N && new Set(order).size === N; };
const PLACES = [{ cam: [9, 1, 2], at: [0, 0, 0], scale: 1 }, { cam: [1, 0.5, -1], at: [2, -1, 0.5], scale: 2.5 }, { view: [0.6, 0, 0.8, 0, 0, 1, 0, 0, -0.8, 0, 0.6, 0, 1, 2, -9, 1] }];

console.log("1. THE ORDER");
await section(() => {
    const answer = orderer(), none = answer({ positions: cloud, count: N }), got = PLACES.map((from) => answer({ from }).order);
    ok("!! the farthest first, every splat once: from outside the cloud, from inside one that is moved and scaled, and along a view's own axis", none === null && got.every((o, i) => inOrder(o, PLACES[i])));
    const back = new Uint32Array(N).fill(7), again = answer({ from: PLACES[0], back: back.buffer }).order;
    ok("!! an array given back is used again, and what was in it is gone", again.buffer === back.buffer && inOrder(again, PLACES[0]));
    const keys = depthKeys(cloud, new Float32Array(N), PLACES[1]), d = far(PLACES[1]);
    ok("  a key is the distance squared, and less than nothing", keys.every((k, i) => Math.abs(k + d(i) ** 2) < 1e-3 * d(i) ** 2 + 1e-4));
});

console.log("\n2. THE ASKING (a worker that answers when it is told to)");
await section(() => {
    const make = () => { const w = { sent: [], ended: 0, postMessage(m, moved) { w.sent.push({ ...m, moved }); }, terminate() { w.ended++; }, reply(tag) { w.onmessage({ data: { order: Uint32Array.of(tag) } }); } }; return w; };
    let w = make(), mine = cloud.slice(), s = new SplatOrder(mine, N, () => w);
    ok("!! it hands over a copy of the positions: the scan's own array stays where it is", w.sent[0].positions.length === N * 3 && w.sent[0].positions !== mine && w.sent[0].positions.every((v, i) => v === mine[i]) && w.sent[0].moved[0] === w.sent[0].positions.buffer && mine.length === N * 3);
    s.ask("a"); s.ask("b"); s.ask("c");
    ok("!! one question at a time", w.sent.length === 2 && w.sent[1].from === "a" && !s.settled);
    w.reply(1); ok("!! ...then only the last of those that came meanwhile", w.sent.length === 3 && w.sent[2].from === "c" && s.asked === 2);
    const a = s.take(); ok("!! an order is there once it has come, and is taken once", a[0] === 1 && s.take() === null && !s.settled);
    w.reply(2); ok("  nothing more is asked, and it is settled once the answer is taken", w.sent.length === 3 && !s.settled && s.take()[0] === 2 && s.settled);
    s.give(a); s.ask("d"); ok("!! the order that is replaced goes back to the worker, moved and not copied", w.sent[3].back === a.buffer && w.sent[3].moved[0] === a.buffer);
    w.reply(3); s.ask("e"); w.reply(4); ok("  an answer nobody took makes way for the next one, and goes back too", s.take()[0] === 4 && (s.ask("f"), w.sent[5].back?.byteLength === 4)); w.reply(5); s.take();
    s.ask("g"); s.ask("h"); s.forget(); w.reply(6); ok("!! forget(): an answer still on its way is for a place that was left, and is not taken; nor is what waited asked", s.take() === null && w.sent.length === 7 && s.settled);
    s.ask("i"); s.forget(); s.ask("j"); w.reply(7); ok("!! ...but what is asked after it is", s.take() === null && w.sent[8].from === "j" && (w.reply(8), s.take()[0] === 8));
    s.ask("k"); w.onerror({}); s.ask("l"); ok("!! a worker that fails is ended, and asked nothing more", s.dead && w.ended === 1 && w.sent.length === 10 && s.take() === null && s.settled);
    s = new SplatOrder(cloud, N, () => { throw new Error("no workers here"); }); s.ask("a"); ok("!! where there are no workers it says so instead of breaking the picture", s.dead && s.take() === null);
});

console.log("\n3. THE SPLATS ON THE CARD");
await section(() => {
    const n = ROW / TEXELS + 3, f = (k, from) => Float32Array.from({ length: n * k }, (_, i) => from + i), all = { count: n, positions: f(3, 1), scales: f(3, 1e5), colors: f(3, 2e5), opacities: f(1, 3e5), quats: f(4, 4e5) }, p = packSplats(all);
    const texel = (i, k) => { const t = i * TEXELS + k, o = ((t / p.width | 0) * p.width + t % p.width) * 4; return [...p.data.subarray(o, o + 4)]; };
    const bad = []; for (const i of [0, 1, n - 1]) { const want = [[...all.positions.subarray(i * 3, i * 3 + 3), all.opacities[i]], [...all.scales.subarray(i * 3, i * 3 + 3), 0], [...all.quats.subarray(i * 4, i * 4 + 4)], [...all.colors.subarray(i * 3, i * 3 + 3), 0]]; want.forEach((v, k) => { if (v.join() !== texel(i, k).join()) bad.push(i + "/" + k); }); }
    ok("!! four texels a splat, also in the second row", p.height === 2 && p.data.length === p.width * p.height * 4 && bad.length === 0, bad.join(" "));
    ok("  the shader counts them the same way", SPLAT_GLSL.includes(`int(i) * ${TEXELS} + k`) && SPLAT_GLSL.includes(`ivec2(t % ${ROW}, t / ${ROW})`));
    const gl = { MAX_TEXTURE_SIZE: 1, getParameter: () => 2 }; let said = ""; try { splatTexture(gl, { width: ROW, height: 3, data: null }); } catch (e) { said = e.message; }
    ok("!! a scan too large for the card is refused, with what it does hold", said.includes("2,048 splats"), said);
});

const shared = async ({ N }) => {      // in the page
    const w = 200, h = 140, cv = document.querySelector("canvas"); cv.width = w; cv.height = h; const gl = cv.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true });
    const A = (await import("/engine/SplatRenderer.js")).SplatRenderer, B = (await import("/render/SplatRenderer.js")).SplatRenderer, { RigBinding, RigSystem } = await import("/rig/RigSystem.js");
    let seed = 7; const R = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32, F = (n, f) => Float32Array.from({ length: n }, (_, i) => f(i));
    const mk = (n, size) => { const p = F(n * 3, () => (R() - 0.5) * 2), s = F(n * 3, () => size * (0.2 + R())), c = F(n * 3, () => R()), o = F(n, () => R() * 4 - 1), q = F(n * 4, () => R() - 0.5); for (let i = 0; i < n; i++) { const l = Math.hypot(...q.subarray(i * 4, i * 4 + 4)); for (let k = 0; k < 4; k++) q[i * 4 + k] /= l; }
        return { e: { count: n, positions: p, scales: s.map(Math.log), colors: c, opacities: o, quats: q }, r: () => ({ count: n, positions: p.slice(), scales: s, colors: Uint8Array.from({ length: n * 4 }, (_, i) => i % 4 === 3 ? 255 / (1 + Math.exp(-o[i >> 2])) : c[(i >> 2) * 3 + i % 4] * 255), rotations: q.slice() }) }; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => a.map((v) => v / Math.hypot(...a));
    const look = (eye) => { const z = unit(eye), x = unit(cross(Math.abs(z[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], z)), y = cross(z, x); return { eye, view: new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]) }; };
    const tan = 0.45, proj = new Float32Array([h / w / tan, 0, 0, 0, 0, 1 / tan, 0, 0, 0, 0, -1.0002, -1, 0, 0, -0.02, 0]), vp = (v) => { const o = new Float32Array(16); for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let k = 0; k < 4; k++) o[x * 4 + y] += proj[k * 4 + y] * v[x * 4 + k]; return o; };
    const shot = (d) => { gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); d(); const x = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, x); return x; };
    const off = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 2) n++; return n; };
    const wait = async (d, r) => { for (let i = 0; i < 1000; i++) { d(); if (r.settled) return true; await new Promise((z) => setTimeout(z, 4)); } return false; };
    let sent = 0; for (const k of ["bufferData", "bufferSubData", "texImage2D", "texSubImage2D"]) { const was = gl[k]; gl[k] = function (...a) { const v = a.find((x) => ArrayBuffer.isView(x)); if (v) sent += k === "bufferData" && a[4] ? a[4] * v.BYTES_PER_ELEMENT : v.byteLength; return was.apply(gl, a); }; }
    const eng = (d, o) => { const r = new A(gl, d, o); return Object.assign(r, { at: (L, opts) => r.draw(L.view, proj, L.eye, opts), over: () => r._order }); }, page = (d, o = {}) => { const r = new B(gl, { tanFov: tan, ...o }); r.viewport = [w, h]; r.load(d); return Object.assign(r, { at: (L) => r.draw(vp(L.view), L.view, proj) }); };
    const D = mk(N, 0.06), out = { gl: String(gl.getParameter(gl.RENDERER)) }, from = [look([4, 1, 0]), look([-1, 0.4, -4]), look([-4, -1, 0.3])];
    for (const [name, make] of [["engine", (o) => eng(D.e, o)], ["page", (o) => page(D.r(), o)]]) {
        const near = make({ aside: false }), away = make({ aside: true }), o = out[name] = { settled: true, off: [], early: [] };
        for (const L of from) { near.at(L); o.early.push(off(shot(() => away.at(L)), shot(() => near.at(L)))); o.settled &&= await wait(() => away.at(L), away); o.off.push(off(shot(() => away.at(L)), shot(() => near.at(L)))); }
        o.asked = away.sorter?.asked; o.lit = shot(() => near.at(from[0])).filter((v, i) => i % 4 < 3 && v > 40).length; o.apart = off(shot(() => near.at(from[0])), shot(() => near.at(from[2])));
        near.at(from[0]); sent = 0; near.at(from[1]); o.turn = sent; sent = 0; near.at(from[1]); o.still = sent; o.awaySent = 0; sent = 0; await wait(() => away.at(from[0]), away); o.awaySent = sent;
        // a worker that dies
        away.at(from[1]); away.sorter.dispose(); away.at(from[1]); o.dead = off(shot(() => away.at(from[1])), shot(() => near.at(from[1]))); near.dispose(); away.dispose();
        o.small = (() => { const r = make({}); r.at(from[0]); r.at(from[1]); const s = r.sorter; r.dispose(); return s === null; })();
    }
    { // a picture that is kept, while an answer for somewhere else is on its way
        const near = eng(D.e, { aside: false }), away = eng(D.e, { aside: true }); away.at(from[0]); away.at(from[1]); const kept = shot(() => away.at(from[2], { exact: true })); out.exact = off(kept, shot(() => near.at(from[2]))); await new Promise((z) => setTimeout(z, 250)); out.late = off(shot(() => away.at(from[2])), shot(() => near.at(from[2])));
        near.position = away.position = [0.5, 0, 0.7]; near.scale = away.scale = 0.7; near.at(from[1]); await wait(() => away.at(from[1]), away); out.placed = off(shot(() => away.at(from[1])), shot(() => near.at(from[1])));
        const inside = look([0.5, 0.3, 0.2]); out.grown = 0; for (const [at, scale] of [[[0, 0, 0], 1], [[0, 0, 0], 1.8], [[0.4, -0.6, 0.1], 1.8]]) { near.position = at; near.scale = scale; const fresh = eng(D.e, { aside: false }); fresh.position = at; fresh.scale = scale; out.grown += off(shot(() => near.at(inside)), shot(() => fresh.at(inside))); fresh.dispose(); }
        near.dispose(); away.dispose(); }
    { // from above, then from as far below: of the row that orders them, one number turns its sign and the other two stay
        const r = page(D.r()), low = look([3, -2, 0]), f = page(D.r()); r.at(look([3, 2, 0])); out.below = off(shot(() => r.at(low)), shot(() => f.at(low))); r.dispose(); f.dispose(); }
    { // the engine page's own: another list drawn in between, dots, and a rig that moves the splats
        const r = page(D.r(), { aside: false }), s = shot(() => r.at(from[0])), list = Uint32Array.from({ length: N }, (_, i) => i); sent = 0; r.drawSubset(from[0].view, proj, list, 50); out.subsetSent = sent; out.subsetThen = off(shot(() => r.at(from[0])), s); out.subset = shot(() => r.drawSubset(from[0].view, proj, list, 50)).filter((v, i) => i % 4 < 3 && v > 40).length; out.all = s.filter((v, i) => i % 4 < 3 && v > 40).length;
        r.mode = "billboard"; const dots = shot(() => r.at(from[0])); out.dots = dots.filter((v, i) => i % 4 < 3 && v > 40).length; r.mode = "gaussian"; out.dotsThen = off(shot(() => r.at(from[0])), s);
        for (const aside of [false, true]) { const m = page(D.r(), { aside }), rig = new RigSystem(null), layer = { renderer: m, id: "x", visible: true }; m.at(from[0]); m.at(from[1]); const b = new RigBinding(layer, { bones: [{ id: 0, position: [0, 0, 0], parent: -1 }] }); b.autoBind(); rig.bindings.set("x", { binding: b, animator: { evaluate() { b.curWorld.set([0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 0.3, 0.2, 0, 1]); } } });
            const step = () => { b.curWorld.set([0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 0.3, 0.2, 0, 1]); b.skin(); m.splatsMoved(); }; step(); const fresh = page({ ...D.r(), positions: m._splatPos.slice(), rotations: m._splatRot.slice() }, { aside: false }); fresh.at(from[2]); await wait(() => m.at(from[2]), m);
            const o = out["rig" + aside] = { moved: off(shot(() => fresh.at(from[2])), shot(() => r.at(from[2]))), off: off(shot(() => m.at(from[2])), shot(() => fresh.at(from[2]))) }; fresh.mode = m.mode = "billboard"; o.dots = off(shot(() => m.at(from[2])), shot(() => fresh.at(from[2]))); fresh.mode = m.mode = "gaussian";
            o.alone = !m.sorter; rig.detach("x"); r.at(from[2]); o.back = off(shot(() => m.at(from[2])), shot(() => r.at(from[2]))); m.dispose(); fresh.dispose(); } r.dispose(); }
    { // who is in front, by colour: a red splat and a green one on a line, seen from both ends; and one splat's own colour by where it is seen from
        const two = { count: 2, positions: F(6, (i) => [0, 0, 0.5, 0, 0, -0.5][i]), rotations: F(8, (i) => i % 4 ? 0 : 1) }, mid = (s) => [...s.subarray((h / 2 * w + w / 2) * 4, (h / 2 * w + w / 2) * 4 + 3)], ends = [look([0, 0, 4]), look([0, 0, -4])];
        const a = eng({ ...two, scales: F(6, () => Math.log(0.2)), colors: F(6, (i) => [1, 0, 0, 0, 1, 0][i]), opacities: F(2, () => 9), quats: two.rotations }), b = page({ ...two, scales: F(6, () => 0.2), colors: Uint8Array.of(255, 0, 0, 255, 0, 255, 0, 255) }); out.front = { engine: ends.map((L) => mid(shot(() => a.at(L)))), page: ends.map((L) => mid(shot(() => b.at(L)))) }; a.dispose(); b.dispose();
        const c = page({ count: 1, positions: F(3, () => 0), scales: F(3, () => 0.3), rotations: F(4, (i) => i ? 0 : 1), colors: Uint8Array.of(128, 128, 128, 255), sh1: F(9, (i) => [0.1, 0.4, 0.7, -0.2, 0.5, -0.6, 0.3, -0.5, 0.2][i]) }); out.sh = [[4, 0, 0], [0, 4, 0], [0, 0, 4], [0, 0, -4]].map((e) => mid(shot(() => c.at(look(e))))); c.dispose(); }
    out.error = gl.getError(); return out;
};
const { chromium } = resolvePlaywright(require);
if (!chromium) console.log("\n4-5. SKIPPED: no Playwright here");
else await section(async () => {
    const srv = http.createServer((q, r) => { const f = path.join(ENG, decodeURIComponent(q.url.split("?")[0])); if (q.url === "/") { r.writeHead(200, { "Content-Type": "text/html" }); return r.end("<!doctype html><canvas></canvas>"); } if (!f.startsWith(ENG + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": /\.m?js$/.test(f) ? "text/javascript" : "application/octet-stream" }); r.end(fs.readFileSync(f)); });
    await new Promise((res) => srv.listen(0, "127.0.0.1", res)); const browser = await chromium.launch({ args: process.env.SWEK_GL_ARGS ? webglLaunchArgs().args : ["--no-sandbox", "--enable-unsafe-swiftshader"], ...(HEADLESS_SHELL ? { executablePath: HEADLESS_SHELL } : {}) });
    try {
        const p = await browser.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/`); const o = await p.evaluate(shared, { N });
        console.log(`\n4. THE PICTURES (${N} splats, ${o.gl})`);
        for (const [k, name] of [["engine", "engine/SplatRenderer.js"], ["page", "render/SplatRenderer.js"]]) { const r = o[k];
            ok(`!! ${name}: once the worker has answered, the picture is the one a sort of its own gives, from three sides`, r.settled && r.off.every((n) => n === 0) && r.asked >= 2 && r.lit > 5000 && r.apart > 2000, `${r.off.join(", ")} pixels off; ${r.early.join(", ")} while it was still at work`);
            ok(`!! ...a frame sends one number a splat when the order is another, and nothing when it is not`, r.turn === N * 4 && r.still === 0 && r.awaySent % (N * 4) === 0 && r.awaySent > 0 && r.awaySent <= 3 * N * 4, `${r.turn / N} bytes a splat, then ${r.still}`);
            ok(`!! ...a worker that dies leaves it sorting by itself; a scan under ${ASIDE.toLocaleString("en-US")} splats starts none`, r.dead === 0 && r.small, `${r.dead} pixels off`); }
        ok("!! the nearer of two splats is in front, from both ends", ["engine", "page"].every((k) => o.front[k][0][0] > 200 && o.front[k][0][1] < 60 && o.front[k][1][1] > 200 && o.front[k][1][0] < 60), JSON.stringify(o.front));
        ok("!! a picture that is kept has its own order at once, and an answer for the place before does not undo it", o.exact === 0 && o.late === 0, `${o.exact} and ${o.late} pixels off`);
        ok("!! also when the scan is moved and scaled, and when only that changes", o.placed === 0 && o.grown === 0, `${o.placed} and ${o.grown} pixels off`);
        ok("!! also from as far below as it was above", o.below === 0, `${o.below} pixels off`);
        console.log("\n5. THE ENGINE PAGE'S OWN");
        ok("!! part of a scan can be drawn in between (scenes with several scans), and so can the dots; the whole is as it was", o.subsetThen === 0 && o.dotsThen === 0 && o.subset > 0 && o.subset < o.all / 2 && o.dots > 1000 && o.subsetSent === 200, `${o.subset} of ${o.all} lit; ${o.subsetThen} and ${o.dotsThen} pixels off`);
        for (const a of [false, true]) { const r = o["rig" + a]; ok(`!! a rig that moves the splats is seen${a ? ", also of a scan that had a worker" : ""}, as splats and as dots, without a worker that would never catch up; and when it lets go they are back`, r.moved > 2000 && r.off === 0 && r.dots === 0 && r.back === 0 && r.alone, `${r.moved} pixels moved; ${r.off}, ${r.dots} and ${r.back} off`); }
        const SH = [0.1, 0.4, 0.7, -0.2, 0.5, -0.6, 0.3, -0.5, 0.2], want = [[-1, 0, 0], [0, -1, 0], [0, 0, -1], [0, 0, 1]].map((d) => [0, 1, 2].map((c) => 255 * 0.98 * (128 / 255 + 0.4886 * (-d[1] * SH[c * 3] + d[2] * SH[c * 3 + 1] - d[0] * SH[c * 3 + 2]))));
        ok("!! a splat's color still turns with where it is seen from, each of the nine numbers in its place", o.sh.every((g, i) => g.every((v, c) => Math.abs(v - want[i][c]) < 9)), JSON.stringify(o.sh) + " for " + JSON.stringify(want.map((v) => v.map(Math.round))));
        ok("  the card has nothing to complain about", o.error === 0);
    } finally { await browser.close(); srv.close(); }
});
await section(() => { const page = fs.readFileSync(path.join(ENG, "splat-gpu.html"), "utf8"), rig = fs.readFileSync(path.join(ENG, "rig", "RigSystem.js"), "utf8");
    ok("!! splat-gpu.html asks for the exact order for a picture it reads back, and for its last one", /r\.draw\(view, proj, eye, \{ timer, exact \}\)/.test(page) && /draw\(cv, proj, ce, true\)/.test(page) && /draw\(cv, proj, ce, STILL > 0 && state\.frames \+ 1 >= STILL\)/.test(page));
    ok("!! rig/RigSystem.js says so whenever it has moved a scan's splats", /binding\.skin\(\); e\.binding\.layer\.renderer\.splatsMoved\?\.\(\);/.test(rig)); });
console.log(fails === 0 ? "\nsplatOrder-selfcheck: all checks pass" : `\nsplatOrder-selfcheck: ${fails} FAILED`);
process.exit(fails ? 1 : 0);
