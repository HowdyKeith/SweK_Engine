#!/usr/bin/env node
// WebGLEngine/tools/ship/rainbowRun-selfcheck.mjs -- Round RB, the drawing: the engine's sky shader against the arithmetic, and rainbow.html
//
// REGISTERED in docs/rainbow.md section 1.2 (RB10). The optics are graded by rainbow-selfcheck.mjs; here a picture without the bow is taken as given, the bow's light is added to it on the CPU, and the shader's
// picture must be that, pixel by pixel. Software drawing (SwiftShader) unless SWEK_BOW_HW=1.
//
// SABOTAGES (2026-12-23, 11, the same way; all red):
//   R1 the bow round the sun, R2 added to the screen colour, R3 the table read off scale: RB10      R4 setBow(null) forgets: the byte row      R5 a rainbow in space: the space row      R6 no hills: the hills row
//   R7 the page's switch, R8 the sun's height added, R9 the drops menu, R10 dragging: the page row of each      R11 the shader's edge fade dropped: 0 RED at first (no view reached it); red since the third view
//
// Run: node tools/ship/rainbowRun-selfcheck.mjs
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { bowTable, withBow, edgeFade } from "../../render/rainbow.mjs";
import { pixelRay, sunBehind, SKY } from "../../render/rainbowScene.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0, finished = false;
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const done = async () => { finished = true; console.log(fails ? `\n[rainbowRun-selfcheck] ${fails} of ${n} FAILED` : `\n[rainbowRun-selfcheck] all ${n} passed`); await exitCleanly(fails ? 1 : 0); };
const TYPES = { ".mjs": "text/javascript", ".js": "text/javascript", ".html": "text/html", ".json": "application/json" };

const pw = await resolvePlaywright(), why = pw?.chromium ? null : browserSkipReason(pw);
if (!pw?.chromium) { console.log("  SKIP  no browser: " + why); finished = true; process.exit(0); }
const srv = http.createServer((q, s) => {
    const u = decodeURIComponent(String(q.url).split("?")[0]);
    if (u === "/") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>t</title><body></body>"); }
    const f = path.join(ENG, u);
    if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
    s.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); s.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, SECURE_HOST, r));
const base = `http://${SECURE_HOST}:${srv.address().port}`, hw = process.env.SWEK_BOW_HW === "1", b = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: hw ? ["--use-angle=default", "--ignore-gpu-blocklist"] : webglLaunchArgs().args }), errors = [];
try {
    const ctx = await b.newContext({ viewport: { width: 1000, height: 700 } }), page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) errors.push(m.text().slice(0, 200)); });
    await page.goto(base + "/");
    const W = 240, H = 160, views = [{ yaw: 0, pitch: 0.35, fovY: 1.2, elevation: 15, rate: 5, metres: 1000 }, { yaw: 0.7, pitch: 0.2, fovY: 0.5, elevation: 5, rate: 25, metres: 3000 }, { yaw: -0.4, pitch: 1.0, fovY: 1.0, elevation: 10, rate: 12, metres: 5000 }];
    const out = await page.evaluate(async ({ W, H, views }) => {
        const { makeScene } = await import("/render/rainbowScene.js"), { bowTable } = await import("/render/rainbow.mjs"), c = document.createElement("canvas"); c.width = W; c.height = H;
        const gl = c.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true }), S = makeScene(gl), read = () => { const p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); return Array.from(p); }, shots = [];
        for (const v of views) {
            const table = bowTable({ rate: v.rate, cells: 512, waves: 24, bands: 24 }), plain = (S.draw({ ...v, hills: false }), read()), gain = S.draw({ ...v, table, hills: false }), bow = read(), again = (S.draw({ ...v, table, hills: false }), read()), after = (S.draw({ ...v, hills: false }), read()), hills = (S.draw({ ...v, table }), read());
            shots.push({ plain, bow, again, after, hills, gain });
        }
        S.sky.setBow(bowTable({ rate: 5, cells: 64, waves: 6, bands: 6 }), 1); S.sky.setMode("space"); const v = views[0], cam = { position: { x: 0, y: 0, z: 0 }, getViewProjMatrix: () => null };
        const { viewProj } = await import("/render/rainbowScene.js"); cam.getViewProjMatrix = () => viewProj(v.yaw, v.pitch, v.fovY, W / H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); S.sky.render(cam); const space = read(); S.sky.setBow(null); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); S.sky.render(cam);
        const info = gl.getExtension("WEBGL_debug_renderer_info");
        return { shots, space, spaceOff: read(), glError: gl.getError(), name: gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) };
    }, { W, H, views });
    console.log(`\n1. the shader against the arithmetic   (${String(out.name).slice(0, 90)})`);
    const same = (a, c) => a.every((v, i) => v === c[i]);
    let worst = 0, moved = 0;
    views.forEach((v, k) => {
        const s = out.shots[k], t = bowTable({ rate: v.rate, cells: 512, waves: 24, bands: 24 }), sun = sunBehind(v.elevation);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const i = 4 * (y * W + x), r = pixelRay(x, y, W, H, v.yaw, v.pitch, v.fovY), a = 2 * Math.asin(Math.min(1, Math.hypot(r[0] + sun[0], r[1] + sun[1], r[2] + sun[2]) / 2)) * 180 / Math.PI;
            const u = Math.max(0, Math.min(t.cells - 1, a / t.step - 0.5)), j = Math.min(t.cells - 2, Math.floor(u)), f = u - j, add = a >= t.toAnti ? [0, 0, 0] : [t.R, t.G, t.B].map((q) => (q[j] * (1 - f) + q[j + 1] * f) * edgeFade(a, t.toAnti)), want = withBow([0, 1, 2].map((c) => s.plain[i + c] / 255), add, s.gain, SKY.sun);
            for (let c = 0; c < 3; c++) { worst = Math.max(worst, Math.abs(Math.min(255, want[c] * 255) - s.bow[i + c])); moved = Math.max(moved, Math.abs(s.bow[i + c] - s.plain[i + c])); }
        }
    });
    ok("RB10 reads as registered-and-read (HELD)", worst <= 2, `HELD if at most 2 of 255: worst ${worst.toFixed(2)}, while the bow itself moves pixels by up to ${moved}`);
    ok("the bow is really there: some pixel moves by 25 of 255 or more", moved >= 25);
    ok("drawn twice, the same picture", out.shots.every((s) => same(s.bow, s.again)));
    ok("switched off, the sky is what it was, to the byte", out.shots.every((s) => same(s.plain, s.after)));
    ok("the hills stand in front of the bow", out.shots[0].hills.some((v, i) => v !== out.shots[0].bow[i]) && same(out.shots[0].hills.slice(-W * 4 * 40), out.shots[0].bow.slice(-W * 4 * 40)));
    ok("no rainbow in space, and no WebGL error", same(out.space, out.spaceOff) && out.glError === 0, `error code ${out.glError}`);

    console.log("\n2. the page");
    await page.goto(base + "/rainbow.html?still=1"); await page.waitForSelector("body[data-ready]", { timeout: 60000 });
    const text = () => page.textContent("#say"), pic = () => page.evaluate(() => { const c = document.getElementById("view"), g = c.getContext("webgl2"), p = new Uint8Array(c.width * c.height * 4); g.readPixels(0, 0, c.width, c.height, g.RGBA, g.UNSIGNED_BYTE, p); let h = 0; for (const v of p) h = (Math.imul(h, 31) + v) | 0; return h; });
    const set = async (id, v) => { await page.evaluate(([i, w]) => { const e = document.getElementById(i); if (e.type === "checkbox") e.checked = w; else e.value = w; e.dispatchEvent(new Event("input")); }, [id, v]); await page.waitForTimeout(700); };
    const first = await text(), p0 = await pic(); ok("it says how high the bow stands: about 29 degrees with the sun at 12", /top of the main bow is (29|30) degrees/.test(first), first);
    await set("on", false); const p1 = await pic(), t1 = await text(); await set("on", true); ok("the switch takes the bow away and brings it back", p1 !== p0 && /without/.test(t1) && await pic() === p0);
    await set("sun", 48); ok("with the sun too high it says so", /too high/.test(await text()), await text()); await set("sun", 12);
    await set("drops", "0.15"); ok("equal drops: another picture, and the words say why", await pic() !== p0 && /extra faint bows/.test(await text())); await set("drops", "0");
    await page.mouse.move(400, 200); await page.mouse.down(); await page.mouse.move(520, 230); await page.mouse.up(); await page.waitForTimeout(400); ok("dragging looks around", await pic() !== p0);
    for (const [w, h] of [[390, 800], [1400, 900]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(400); const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(`nothing sticks out sideways at ${w} wide`, o <= 0, `${o} px`); }
    ok("no page errors", errors.length === 0, errors.slice(0, 2).join(" | "));
} finally { await b.close(); srv.close(); }
await done();
