#!/usr/bin/env node
// WebGLEngine/tools/ship/drawSurvey-selfcheck.mjs -- Round DS (docs/distant-sprites.md): the draw counter on frames whose content is known, the rule at its edges, and the recorded survey.
// Run: node tools/ship/drawSurvey-selfcheck.mjs
// SABOTAGES (2026-12-23, 16, each in a copy, restored and compared by checksum; all red): D1 the limit exclusive, D2 all calls charged: the rule row | D3 the slope through zero | D4 busiest keeps the first |
//   D5 a strip as a list, D8 vertex arrays not told apart, D9 repeats from 7: the mixed frame | D6 instances ignored | D7 the array offset ignored | D10 the last frame kept (0 RED at first: the last frame was also the busiest; red since a smaller one follows) | D11 multi-draw | D12 the pointed-at buffer |
//   D13 the worker flag | D14 bundles, D15 WebGPU instances, D16 the indirect flag: the WebGPU row
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "./playwrightResolve.mjs";
import { LAUNCH_ARGS, SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import * as D from "./drawSurvey.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0, finished = false;
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, c, d) => { n++; if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${name}${d ? "   " + d : ""}`); }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const done = async () => { finished = true; console.log(fails ? `\n[drawSurvey-selfcheck] ${fails} of ${n} FAILED` : `\n[drawSurvey-selfcheck] all ${n} passed`); await exitCleanly(fails ? 1 : 0); };

console.log("\n1. the rule and the arithmetic");
ok("the registered numbers: a mesh repeats from 8 draws, 4 ms, 2 million triangles", D.REPEAT === 8 && D.FRAME_SHARE_MS === 4 && D.HEAVY_TRIANGLES === 2e6);
const f = (repeated, repeatedTriangles) => ({ calls: 9999, repeated, repeatedTriangles });
ok("limited at exactly 4 ms of REPEATED calls, heavy at exactly 2 million repeated triangles", D.ruleOf(f(400, 0), 10).limitedByCalls && !D.ruleOf(f(399, 0), 10).limitedByCalls && D.ruleOf(f(0, 2e6), 10).heavy && !D.ruleOf(f(0, 1999999), 10).heavy && D.ruleOf(f(400, 0), 10).cost === 4);
ok("the slope of a line is its slope, whatever it starts at", Math.abs(D.slopeUs([[0, 5], [500, 6], [1000, 7], [2000, 9]]) - 2) < 1e-12);
ok("busiest: the frame with most calls over the page and its iframes; nothing drawn is null", D.busiest([null, { best: null }, { best: { calls: 3 }, k: 1 }, { best: { calls: 9 }, k: 2 }]).k === 2 && D.busiest([null, { best: null }]) === null);

console.log("\n2. frames of known content");
const pw = await resolvePlaywright();
if (!pw?.chromium) { console.log("  SKIP  no browser: " + browserSkipReason(pw)); await done(); }
const srv = http.createServer((q, s) => { s.writeHead(200, { "Content-Type": "text/html" }); s.end("<!doctype html><title>t</title><body></body>"); });
await new Promise((r) => srv.listen(0, SECURE_HOST, r));
const b = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: LAUNCH_ARGS });
try {
    const page = await b.newPage(); await page.addInitScript(D.drawCounter, D.REPEAT); await page.goto(`http://${SECURE_HOST}:${srv.address().port}/`);
    const gl = await page.evaluate(async () => {
        const next = () => new Promise(requestAnimationFrame), take = async () => { await next(); await next(); const r = window.__draws.last; window.__draws.best = null; return r; };
        const c = document.createElement("canvas"), g = c.getContext("webgl2"), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, p = g.createProgram();
        g.attachShader(p, sh(g.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}")); g.attachShader(p, sh(g.FRAGMENT_SHADER, "#version 300 es\nprecision mediump float;out vec4 o;void main(){o=vec4(1);}")); g.linkProgram(p); g.useProgram(p);
        const vao = () => { const v = g.createVertexArray(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(72), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(36), g.STATIC_DRAW); return v; };
        const A = vao(), B = vao(), out = {};
        await next(); for (let i = 0; i < 10; i++) { g.bindVertexArray(A); g.drawElements(g.TRIANGLES, 36, g.UNSIGNED_SHORT, 0); } for (let i = 0; i < 7; i++) { g.bindVertexArray(B); g.drawElements(g.TRIANGLES, 36, g.UNSIGNED_SHORT, 0); } g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.drawArrays(g.LINES, 0, 6); out.mixed = await take();
        await next(); g.bindVertexArray(A); g.drawElementsInstanced(g.TRIANGLES, 36, g.UNSIGNED_SHORT, 0, 100); g.drawArraysInstanced(g.TRIANGLES, 0, 6, 7); out.instanced = await take();
        await next(); for (let i = 0; i < 9; i++) g.drawArrays(g.TRIANGLES, i, 3); out.moved = await take();
        const m = g.getExtension("WEBGL_multi_draw"); if (m) { await next(); m.multiDrawArraysWEBGL(g.TRIANGLES, new Int32Array(9), 0, new Int32Array(9).fill(6), 0, 9); out.multi = await take(); }
        out.error = g.getError(); await next(); g.drawArrays(g.TRIANGLES, 0, 3); await next(); g.drawArrays(g.TRIANGLES, 0, 3); g.drawArrays(g.TRIANGLES, 0, 3); await next(); g.drawArrays(g.TRIANGLES, 0, 3); await next(); await next(); out.best = window.__draws.best.calls;
        const c2 = document.createElement("canvas"), h = c2.getContext("webgl"), bufs = [0, 1].map(() => { const x = h.createBuffer(); h.bindBuffer(h.ARRAY_BUFFER, x); h.bufferData(h.ARRAY_BUFFER, new Float32Array(72), h.STATIC_DRAW); return x; });
        await next(); for (let i = 0; i < 12; i++) { h.bindBuffer(h.ARRAY_BUFFER, bufs[i % 2]); h.vertexAttribPointer(0, 2, h.FLOAT, false, 0, 0); h.drawArrays(h.TRIANGLES, 0, 3); } out.gl1 = await take();
        const before = window.__draws.worker; document.createElement("canvas").transferControlToOffscreen(); out.worker = [before, window.__draws.worker]; return out;
    });
    const pick = (x) => x && [x.calls, x.triangles, x.repeated, x.repeatedTriangles, x.sameCount];
    ok("10 draws of one mesh repeat, 7 of another do not; a strip of 4 is 2 triangles, lines are none; by count alone all 17 repeat", same(pick(gl.mixed), [19, 206, 10, 120, 17]), String(pick(gl.mixed)));
    ok("100 instances are one call and 1200 triangles; 7 instances are not a crowd", same(pick(gl.instanced), [2, 1214, 0, 1200, 0]), String(pick(gl.instanced)));
    ok("nine different stretches of one array are nine meshes", same(pick(gl.moved), [9, 9, 0, 0, 9]), String(pick(gl.moved)));
    ok("a multi-draw is one call with all its triangles", gl.multi === undefined || same(pick(gl.multi).slice(0, 2), [1, 18]), String(pick(gl.multi)));
    ok("the busiest frame is kept, not the last; no error is left on the context", gl.best === 2 && gl.error === 0);
    ok("without vertex arrays the buffer pointed at tells meshes apart", same(pick(gl.gl1).slice(0, 3), [12, 12, 0]), String(pick(gl.gl1)));
    ok("a canvas handed to a worker is flagged", same(gl.worker, [false, true]));
    const gpu = await page.evaluate(async () => {
        const a = await navigator.gpu?.requestAdapter(); if (!a) return null; const d = await a.requestDevice(), next = () => new Promise(requestAnimationFrame);
        const m = d.createShaderModule({ code: "@vertex fn v(@location(0) p:vec2f)->@builtin(position) vec4f{return vec4f(p,0,1);} @fragment fn f()->@location(0) vec4f{return vec4f(1);}" }), layout = [{ arrayStride: 8, attributes: [{ shaderLocation: 0, offset: 0, format: "float32x2" }] }];
        const pipe = d.createRenderPipeline({ layout: "auto", vertex: { module: m, entryPoint: "v", buffers: layout }, fragment: { module: m, entryPoint: "f", targets: [{ format: "rgba8unorm" }] } });
        const buf = () => d.createBuffer({ size: 512, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.INDEX | GPUBufferUsage.INDIRECT }), A = buf(), B = buf(), t = d.createTexture({ size: [8, 8], format: "rgba8unorm", usage: GPUTextureUsage.RENDER_ATTACHMENT });
        const be = d.createRenderBundleEncoder({ colorFormats: ["rgba8unorm"] }); be.setPipeline(pipe); be.setVertexBuffer(0, B); for (let i = 0; i < 9; i++) be.draw(6); const bundle = be.finish();
        d.pushErrorScope("validation"); await next(); const e = d.createCommandEncoder(), p = e.beginRenderPass({ colorAttachments: [{ view: t.createView(), loadOp: "clear", storeOp: "store" }] });
        p.setPipeline(pipe); p.setVertexBuffer(0, A); p.setIndexBuffer(A, "uint16"); for (let i = 0; i < 8; i++) p.drawIndexed(12); p.draw(3, 50); p.drawIndirect(A, 0); p.executeBundles([bundle]); p.end(); d.queue.submit([e.finish()]);
        await next(); await next(); const r = window.__draws.last; return { r, indirect: window.__draws.indirect, error: (await d.popErrorScope())?.message || null };
    });
    if (gpu) ok("WebGPU: 8 indexed, 50 instances, an indirect draw and a bundle of 9 are 19 calls, 17 of them repeated", same(pick(gpu.r), [19, 32 + 50 + 18, 17, 32 + 50 + 18, 17]) && gpu.indirect === 1 && gpu.error === null, `${pick(gpu.r)} ${gpu.error || ""}`); else console.log("  SKIP  no WebGPU here");
} finally { await b.close(); srv.close(); }

const rec = path.join(ENG, "docs/distant-sprites-survey.json");
if (fs.existsSync(rec)) {
    console.log("\n3. the survey as recorded");
    const R = JSON.parse(fs.readFileSync(rec, "utf8"));
    const at = (rows, k) => rows.map((r) => r[R.columns.indexOf(k)]), all = [...R.pages, ...R.largest], best = (r) => ({ repeated: r[3], repeatedTriangles: r[6] }), rule = (us) => all.filter((r) => D.ruleOf(best(r), us).limitedByCalls).map((r) => r[0]);
    const calls = at(R.pages, "calls").sort((a, c) => a - c), heavy = all.filter((r) => D.ruleOf(best(r), R.usPerCall).heavy).map((r) => r[0]);
    ok("every top-level page of that day is in it once: 534", R.pages.length + R.nothingDrawn === 534 && new Set(at(R.pages, "page")).size === R.pages.length, `${R.pages.length} drew, ${R.nothingDrawn} did not (${R.nothingDrawnWithGraphicsCode.length} of those have graphics code)`);
    ok("the price is the slope of its own points", Math.abs(D.slopeUs(R.pricePoints) - R.usPerCall) < 0.01, `${R.usPerCall.toFixed(2)} us a call`);
    ok("no page is limited by calls, at its default or its largest setting", rule(R.usPerCall).length === 0, `at 5 us a call: ${rule(5).join(", ") || "none"}; at 10 us: ${rule(10).join(", ") || "none"}`);
    ok("even counting every mesh of the same size as one model (separate copies of a geometry), the largest is under 4 ms", Math.max(...at(all, "sameCount")) * R.usPerCall / 1000 < 4, `${Math.max(...at(all, "sameCount"))} calls, ${(Math.max(...at(all, "sameCount")) * R.usPerCall / 1000).toFixed(1)} ms; it would take ${(4000 / Math.max(...at(all, "sameCount"))).toFixed(1)} us a call`);
    ok("two pages are heavy in triangles: the ocean surface and the sprite-stack test sheet (DS1 MISSED); no enlarged fleet is", same(heavy, ["ocean-spike.html", "sprite-stack-lab.html"]), heavy.join(", "));
    ok("DS3: the median drawing page makes under 50 calls", calls[calls.length >> 1] < 50, `median ${calls[calls.length >> 1]}`);
    ok("1000 more entities in the main game add no repeated calls: they are drawn as instances", R.game[3][0] === 1000 && R.game[3][2] === R.game[0][2] && R.game[3][4] > R.game[0][4]);
}
await done();
