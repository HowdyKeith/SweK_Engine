#!/usr/bin/env node
// WebGLEngine/tools/ship/wetGroundRun-selfcheck.mjs -- Round WG, the drawing: rainbow.html's ground, the game's blocks and slopes, and the page
//
// REGISTERED in docs/wet-ground.md section 1.2 (WG3, WG4, WG5; WG6 with SWEK_WET_TIME=1). The dry picture is taken as given and the water is added to it on the CPU (render/wetGround.mjs, graded by wetGround-selfcheck.mjs): the shader's wet picture must be that.
// The game's renderer is held against itself with the round's lines taken out of its source. Software drawing (SwiftShader) unless SWEK_BOW_HW=1.
//
// Run: node tools/ship/wetGroundRun-selfcheck.mjs
// SABOTAGE, 20, each in a copy, restored and compared by checksum, all red in the end: B1 to B5 the shader's film, hash, relief, glint, grass, B6 the page's sky upside down, B7 the eye at 3 m: section 1 | B8 walls, B9 water, B10 lava wet: WG5 | B11 the slopes, B12 the blocks never told, B13 always a little wet: WG4 and the ground's rows |
//   B14, B20 the sky's two colours not told, B15 a pixel's angle ten times: the slope | B16 the page never pours, B18 the game never calls it | B17 a bow with no rain WAS 0 RED: its row is new since | B19 the spots left out too early WAS 0 RED at a line of 2 (1.85 off; the real shader is 0.54): the line is 1 since
"use strict";
import { mainText } from "./mainText.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { pixelRay, groundLook, SKY } from "../../render/rainbowScene.js";
import { share, wetLook, WET } from "../../render/wetGround.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0, finished = false;
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const done = async () => { finished = true; console.log(fails ? `\n[wetGroundRun-selfcheck] ${fails} of ${n} FAILED` : `\n[wetGroundRun-selfcheck] all ${n} passed`); await exitCleanly(fails ? 1 : 0); };
const TYPES = { ".mjs": "text/javascript", ".js": "text/javascript", ".html": "text/html", ".json": "application/json" };

// the renderer as it was before the round: its source without the two calls and without the shader text they need
const now = fs.readFileSync(path.join(ENG, "render/voxelrenderer.js"), "utf8"), CALLS = /^ +if \(uWet\.x > 0\.0.*wetGround\(lit, .*\n/gm;
const before = process.env.SWEK_WET_BEFORE ? fs.readFileSync(process.env.SWEK_WET_BEFORE, "utf8") : now.replace(CALLS, "").replaceAll("${WET_GROUND_FS}", "");

const pw = await resolvePlaywright(), why = pw?.chromium ? null : browserSkipReason(pw);
if (why) { console.log("  SKIP  no browser: " + why); await done(); }
const srv = http.createServer((q, s) => {
    const u = decodeURIComponent(String(q.url).split("?")[0]);
    if (u === "/") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>t</title><body></body>"); }
    if (u === "/render/voxelrenderer-before.js") { s.writeHead(200, { "Content-Type": "text/javascript" }); return s.end(before); }
    const f = path.join(ENG, u);
    if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
    s.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); s.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, SECURE_HOST, r));
const base = `http://${SECURE_HOST}:${srv.address().port}`, hw = process.env.SWEK_BOW_HW === "1", b = await pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: hw ? ["--use-angle=default", "--ignore-gpu-blocklist"] : webglLaunchArgs().args }), errors = [];
const same = (a, c) => a.length === c.length && a.every((v, i) => v === c[i]);
try {
    const page = await (await b.newContext({ viewport: { width: 1000, height: 700 } })).newPage();
    page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
    await page.goto(base + "/");

    console.log("\n1. the ground of rainbow.html");
    const W = 300, H = 160, views = [{ yaw: 0, pitch: 0.1, fovY: 1, elevation: 12 }, { yaw: 0.5, pitch: -0.3, fovY: 0.6, elevation: 30 }, { yaw: Math.PI, pitch: -0.2, fovY: 0.8, elevation: 20 }], WETS = [[0.03, 0], [0.09, 0], [0.2, 0], [0.12, 1]];
    const shots = await page.evaluate(async ({ W, H, views, WETS }) => {
        const { makeScene } = await import("/render/rainbowScene.js"), c = document.createElement("canvas"); c.width = W; c.height = H;
        const gl = c.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true }), S = makeScene(gl), read = () => { const p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); return Array.from(p); };
        return { shots: views.map((v) => ({ bare: (S.draw({ ...v, hills: false }), read()), dry: (S.draw(v), read()), wet: WETS.map(([wet, shine]) => (S.draw({ ...v, wet, shine }), read())), again: (S.draw(v), read()) })), err: gl.getError() };
    }, { W, H, views, WETS });
    let worst = 0, over = 0, seen = 0, moved = 0, sky = 0, outside = 0, most = "";
    // the CPU starts from the dry picture's bytes, which are rounded: up to half a level off in each colour. Where the answer is more than 1 off, the eight corners of that rounding say how far it alone can move the answer; `outside` is what it does not explain
    const corners = Array.from({ length: 8 }, (_, k) => [0, 1, 2].map((c) => (k >> c & 1 ? 0.5 : -0.5)));
    views.forEach((v, k) => { const s = shots.shots[k], angle = 2 * Math.tan(v.fovY / 2) / H; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = 4 * (y * W + x), r = pixelRay(x, y, W, H, v.yaw, v.pitch, v.fovY), changed = [0, 1, 2].some((c) => s.wet[2][i + c] !== s.dry[i + c]); if (!changed) { sky++; continue; }
        if (r[1] >= 0) { continue; } seen++;
        WETS.forEach(([mm, shine], w) => { const by = (d) => groundLook([0, 1, 2].map((c) => (s.dry[i + c] + d[c]) / 255), r, { mm, shine, angle, elevation: v.elevation }), want = by([0, 0, 0]); let ends = null; for (let c = 0; c < 3; c++) { const e = Math.abs(Math.min(255, Math.max(0, want[c] * 255)) - s.wet[w][i + c]); worst = Math.max(worst, e); if (e > 2) over++; if (e > 1) { ends ||= corners.map(by); const q = ends.map((o) => o[c] * 255), g = s.wet[w][i + c], out = Math.max(Math.min(...q) - g, g - Math.max(...q)); if (out > outside) { outside = out; most = `view ${k} x ${x} y ${y} mm ${mm}: dry ${s.dry.slice(i, i + 3)}, shader ${g}, CPU ${(want[c] * 255).toFixed(2)}, ${Math.min(...q).toFixed(2)} to ${Math.max(...q).toFixed(2)}`; } } moved = Math.max(moved, Math.abs(s.wet[w][i + c] - s.dry[i + c])); } });
    } });
    ok("WG3 was read MISSED (worst 4.11, line 2), and the fault is in the comparison: the shader draws what the CPU says, damp, half wet, soaked and with the sun out, to 0.6 of 255 beyond what the dry picture's rounding explains", outside <= 0.6, `worst ${worst.toFixed(2)}, ${over} over, on ${seen} pixels of ground; not explained by rounding ${outside.toFixed(2)} (${most})`);
    ok("the water is really seen: some pixel moves by 25 of 255 or more, and there is ground in every view", moved >= 25 && shots.shots.every((s) => s.dry.some((q, i) => q !== s.wet[2][i])), `${moved}`);
    ok("the sky and the far hills stay as they were, and with the water gone so does the ground", sky > 20000 && shots.shots.every((s) => same(s.dry, s.again)) && shots.err === 0, `error code ${shots.err}`);

    console.log("\n2. the game's ground");
    const cam = { eye: [0, 3, 0], yaw: 0, pitch: -0.35, fovY: 1 }, game = await page.evaluate(async ({ W, H, cam, time }) => {
        const real = performance.now.bind(performance); performance.now = () => 5000;
        const { viewProj } = await import("/render/rainbowScene.js"), names = ["/render/voxelrenderer.js", "/render/voxelrenderer-before.js"], out = {};
        const mvp = (() => { const m = viewProj(cam.yaw, cam.pitch, cam.fovY, W / H), o = new Float32Array(m); for (let r = 0; r < 4; r++) o[12 + r] = m[12 + r] - (m[r] * cam.eye[0] + m[4 + r] * cam.eye[1] + m[8 + r] * cam.eye[2]); return o; })();
        const quad = (o, u, v, col, nrm) => { const at = (a, b) => [0, 1, 2].map((k) => o[k] + a * u[k] + b * v[k]), P = [at(0, 0), at(1, 0), at(1, 1), at(0, 0), at(1, 1), at(0, 1)]; return { P: P.flat(), C: P.flatMap(() => col), N: P.flatMap(() => nrm) }; };
        // seen from above, u x v points to the side that is lit
        const T = {
            ground: [quad([-9, 0, 1], [0, 0, 14], [6, 0, 0], [0.45, 0.33, 0.22]), quad([-3, 0, 1], [0, 0, 14], [6, 0, 0], [0.30, 0.55, 0.22]), quad([3, 0, 1], [0, 0, 14], [6, 0, 0], [0.5, 0.5, 0.52])],
            wall: [quad([-8, 0, 12], [0, 5, 0], [16, 0, 0], [0.45, 0.33, 0.22])], water: [quad([-9, 0, 1], [0, 0, 14], [18, 0, 0], [0.2, 0.45, 0.85])], glow: [quad([-9, 0, 1], [0, 0, 14], [18, 0, 0], [1, 0.45, 0.1])],
            steep: [quad([-8, 0, 3], [0, 9, 4], [16, 0, 0], [0.45, 0.33, 0.22])],
        }, SL = { ramp: [quad([-8, 0, 3], [0, 4, 9], [16, 0, 0], [0.45, 0.33, 0.22], [0, 9 / Math.hypot(4, 9), -4 / Math.hypot(4, 9)])], cliff: [quad([-8, 0, 3], [0, 9, 4], [16, 0, 0], [0.45, 0.33, 0.22], [0, 4 / Math.hypot(4, 9), -9 / Math.hypot(4, 9)])] };
        const make = async (name, w, h) => {
            const { VoxelRenderer } = await import(name), c = document.createElement("canvas"); c.width = w; c.height = h; const gl = c.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true }), R = new VoxelRenderer(gl, c); gl.enable(gl.DEPTH_TEST);
            R.workerEnabled = false; R.frustumCullEnabled = false; R.fogNear = 1e5; R.fogFar = 1e6; R.sunDir = [0, 0.8, -0.6]; R.fogColor = [0.55, 0.6, 0.66];
            const vao = (qs, slope) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const put = (loc, data, k) => { const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, k, gl.FLOAT, false, 0, 0); };
                put(0, qs.flatMap((q) => q.P), 3); put(1, qs.flatMap((q) => q.C), 3); if (slope) put(2, qs.flatMap((q) => q.N), 3); else put(2, qs.flatMap(() => [1, 1, 1, 1, 1, 1]), 1); gl.bindVertexArray(null); return { vao: v, count: qs.length * 6 }; };
            for (const k in T) R.meshes.set(k, vao(T[k], false)); const empty = vao(T.wall, false); for (const k in SL) R.meshes.set(k, { ...empty, slopes: vao(SL[k], true) });
            const far = R.meshes.get("ramp"); far.vao = vao([{ P: T.wall[0].P.map((q, i) => (i % 3 === 2 ? 5000 : q - 9000)), C: T.wall[0].C, N: [] }], false).vao; R.meshes.get("cliff").vao = far.vao;
            const draw = (k, wet) => { R.wet = wet; R.render([{ _key: k, dirty: false, _cwx: 0, _cwz: 0, _aabb: {} }], { position: { x: cam.eye[0], y: cam.eye[1], z: cam.eye[2] }, getViewProjMatrix: () => mvp }); }, read = () => { const p = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return Array.from(p); };
            return { gl, R, draw, shot: (k, wet) => (draw(k, wet), read()) };
        };
        const A = await make(names[0], W, H), B = await make(names[1], W, H), wet = { mm: 0.2, shine: 0, zenith: [0.3, 0.36, 0.46] }, damp = { ...wet, mm: 0.03 };
        for (const k of [...Object.keys(T), ...Object.keys(SL)]) out[k] = { before: B.shot(k, null), dry: A.shot(k, null), damp: A.shot(k, damp), half: A.shot(k, { ...wet, mm: 0.12 }), wet: A.shot(k, wet), after: A.shot(k, null) };
        out.err = [A.gl.getError(), B.gl.getError()];
        if (time) {
            const X = await make(names[0], 1280, 720), px = new Uint8Array(4), one = (w) => { const t = real(); for (let i = 0; i < 6; i++) X.draw("ground", w); X.gl.readPixels(0, 0, 1, 1, X.gl.RGBA, X.gl.UNSIGNED_BYTE, px); return (real() - t) / 6; }; one(null); one(wet); const d = [], q = [];
            for (let i = 0; i < 25; i++) { d.push(one(null)); q.push(one(wet)); } const med = (a) => a.sort((x, y) => x - y)[12]; out.time = [med(d), med(q)];
        }
        performance.now = real; return out;
    }, { W, H, cam, time: process.env.SWEK_WET_TIME === "1" });
    ok("the round's two calls were found in the source and taken out", (now.match(CALLS) || []).length === 2 && !/wetGround\(lit/.test(before));
    const kinds = ["ground", "wall", "water", "glow", "steep", "ramp", "cliff"], count = (a, c) => { let k = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== c[i] || a[i + 1] !== c[i + 1] || a[i + 2] !== c[i + 2]) k++; return k; }, blank = [0.55, 0.6, 0.66].map((v) => Math.round(v * 255)), drawn = (a) => { let k = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - blank[0]) + Math.abs(a[i + 1] - blank[1]) + Math.abs(a[i + 2] - blank[2]) > 3) k++; return k; };
    ok("every piece is in the picture", kinds.every((k) => drawn(game[k].before) > 3000), kinds.map((k) => `${k} ${drawn(game[k].before)}`).join(", "));
    ok("WG4 reads as registered-and-read (HELD): with no water the game draws what it drew before the round, to the byte, first and after the rain", kinds.every((k) => same(game[k].dry, game[k].before) && same(game[k].after, game[k].before)) && game.err.every((e) => e === 0), `error codes ${game.err}`);
    ok("WG5 reads as registered-and-read (HELD): walls, water, glowing blocks and steep faces do not change when it rains", ["wall", "water", "glow", "steep", "cliff"].every((k) => same(game[k].wet, game[k].before)));
    const mean = (a, x0, x1) => { let s = 0, k = 0; for (let y = 5; y < 60; y++) for (let x = x0; x < x1; x++) { s += a[4 * (y * W + x)] + a[4 * (y * W + x) + 1] + a[4 * (y * W + x) + 2]; k += 3; } return s / k; };
    ok("the ground itself does: nearly all of it, darker when damp; blocks and slopes alike", count(game.ground.wet, game.ground.before) > 0.95 * drawn(game.ground.before) && count(game.ramp.wet, game.ramp.before) > 0.95 * drawn(game.ramp.before) && [[60, 110], [130, 170], [190, 240]].every(([p, q]) => mean(game.ground.damp, p, q) < 0.95 * mean(game.ground.dry, p, q)) && mean(game.ramp.damp, 60, 240) < 0.95 * mean(game.ramp.dry, 60, 240), [[60, 110], [130, 170], [190, 240]].map(([p, q]) => `${mean(game.ground.dry, p, q).toFixed(0)} > ${mean(game.ground.damp, p, q).toFixed(0)}, soaked ${mean(game.ground.wet, p, q).toFixed(0)}`).join("; "));
    {
        const N = [0, 9 / Math.hypot(4, 9), -4 / Math.hypot(4, 9)], sun = [0, 0.8, -0.6], col = [0.45, 0.33, 0.22], light = 0.35 + 0.65 * (N[1] * 0.8 + N[2] * -0.6), lin = (c) => c.map((q) => q ** 2.2); let off = 0, k = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const r = pixelRay(x, y, W, H, cam.yaw, cam.pitch, cam.fovY), t = (N[1] * (0 - 3) + N[2] * 3) / (N[1] * r[1] + N[2] * r[2]), P = [r[0] * t, 3 + r[1] * t, r[2] * t]; if (!(t > 0) || Math.abs(P[0]) > 7.9 || P[1] < 0.05 || P[1] > 3.95) continue; k++;
            const e = r.map((q) => -q), foot = t * 1.1 / H / Math.max(0.05, e[1] * N[1] + e[2] * N[2]);
            for (const [name, mm] of [["damp", 0.03], ["half", 0.12], ["wet", 0.2]]) wetLook({ lit: lin(col.map((q) => q * light)), a: lin(col), n: N, e, mm: mm * share(P[0], P[2], foot), horizon: lin([0.55, 0.6, 0.66]), zenith: lin([0.3, 0.36, 0.46]), sun, shine: 0 }).forEach((q, c) => { off = Math.max(off, Math.abs(Math.min(1, q) ** (1 / 2.2) * 255 - game.ramp[name][4 * (y * W + x) + c])); });
        }
        ok("on a slope, whose dry colour is known, the game's shader too draws what the CPU says, damp, half wet and soaked (within 1 of 255)", off <= 1 && k > 3000, `worst ${off.toFixed(2)} on ${k} pixels`);
    }
    if (game.time) console.log(`  WG6 (medians of 25 alternating runs, 1280 by 720, all ground): dry ${game.time[0].toFixed(2)} ms, wet ${game.time[1].toFixed(2)} ms, ${(100 * (game.time[1] / game.time[0] - 1)).toFixed(1)} percent more`);

    console.log("\n3. the page");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const at = async (q) => { await page.goto(`${base}/rainbow.html${q}`); await page.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 60000 }); }, ground = () => page.evaluate(() => document.body.dataset.ground), text = () => page.textContent("#say"), pic = () => page.evaluate(() => document.getElementById("view").toDataURL()), until = (v, ms = 30000) => page.waitForFunction((v) => document.body.dataset.ground === v, v, { timeout: ms }).then(() => true, () => false);
    await at("?rate=6"); const g0 = await ground(); ok("it opens dry with the rain falling, and the ground gets damp, wet and soaked by itself", (g0 === "dry" || g0 === "damp") && await until("soaked"), `${g0} -> ${await ground()}`);
    const p1 = await pic(); await page.click("#raining"); const t1 = await text(), p2 = await pic(); ok("the rain stopped: no rainbow, and the words say the ground is drying, ten times as fast as in life", /stopped/.test(t1) && /soaked and drying, about ten times as fast/.test(t1) && p2 !== p1, t1);
    ok("it dries by itself, and the words follow", await until("wet", 40000) && /is wet and drying/.test(await text()));
    await page.click("#raining"); ok("rain again: the bow is back and it is soaked again", /top of the main bow/.test(await text()) && await until("soaked"));
    await at("?still=1"); const s1 = await ground(); await at("?still=1&wet=0"); const s2 = await ground(), d1 = await text(); await at("?still=1&wet=0.03&dry=1"); ok("a still picture is of rain that has lasted; the address can ask for any amount of water and for the rain to have stopped", s1 === "soaked" && s2 === "dry" && await ground() === "damp" && /main bow/.test(d1) && /stopped.*damp/.test(await text()), await text());
    for (const [w, h] of [[390, 800], [1400, 900]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(300); const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(`nothing sticks out sideways at ${w} wide`, o <= 0, `${o} px`); }
    const shot = async (q, bow) => { await at(q); if (!bow) await page.click("#on"); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); return pic(); }, [stoppedOn, stoppedOff, fallingOn, fallingOff] = [await shot("?still=1&wet=0.1&dry=1", true), await shot("?still=1&wet=0.1&dry=1", false), await shot("?still=1&wet=0.1", true), await shot("?still=1&wet=0.1", false)];
    ok("without rain there is no bow: the switch for it changes nothing then, and does while it rains", stoppedOn === stoppedOff && fallingOn !== fallingOff);
    ok("no page errors", errors.length === 0, errors.slice(0, 2).join(" | "));
    const main = mainText(path.join(ENG, "main.js"));
    ok("the game wets its ground every frame after the weather, and weather.wetGround(false) turns it off", /renderer\.fogColor = weatherSystem\.horizonColor;\n\s+gameWet\.frame\(renderer, weatherSystem, dt, RAIN_OF\);/.test(main) && /wetGround\(on = true\) \{ return gameWet\.set\(on\); \}/.test(main) && WET.most === 0.2);
} finally { await b.close(); srv.close(); }
await done();
