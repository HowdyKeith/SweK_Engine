// WebGLEngine/tools/ship/flyQuake-selfcheck.mjs -- 2026-12-27 -- the gate for a fly living in Quake: ai-bridge/quakeHost.js, /quake/, the five views of ui/flyTv.mjs, and ui/flyQuake.js.
// Run: node tools/ship/flyQuake-selfcheck.mjs. The game and the port are not SweK's: the rows with the real game run only with SWEK_QUAKE set to a folder that has them (about 100 s).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { EYES, lookupFaces, gatherRgba } from "../../ui/flyTv.mjs";
import { createReactor, createMover, STANDING } from "../../ui/flyReact.mjs";
import { loomingSquare } from "../../brain/flyEmdLplc2Gf.mjs";

const require = createRequire(import.meta.url), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
{
    const n = 64, table = lookupFaces(n), atlas = (face) => { const d = new Uint8ClampedArray(4 * 5 * n * n); for (let y = 0; y < n; y++) for (let x = 0; x < 5 * n; x++) if (face === null || Math.floor(x / n) === face) d.set([255, 255, 255, 255], 4 * (y * 5 * n + x)); return d; };
    const all = gatherRgba(atlas(null), table), seen = all.map((e) => e.filter((v) => v >= 0).length);
    ok("!! with five views nearly every ommatidium sees", seen.every((s, i) => s > 0.97 * EYES[i].n), J(seen));
    const lit = [0, 1, 2].map((f) => gatherRgba(atlas(f), table).map((e) => e.filter((v) => v > 0.5).length));
    ok("!! what is to the left is the left eye's, and to the right the right's", lit[1][0] > 100 && lit[1][1] === 0 && lit[2][1] > 100 && lit[2][0] === 0 && lit[0][0] > 50 && lit[0][1] > 50, J(lit));
}
{
    const n = 128, step = STANDING.step, jumps = (more, frames) => { const r = createReactor(more); return frames.map((f) => { const d = new Uint8ClampedArray(4 * n * n); f.data.forEach((v, i) => { d[4 * i] = d[4 * i + 1] = d[4 * i + 2] = v * 255; }); return r.push(d, n, n, step); }).filter(Boolean).length; };
    const loom = (rv, more = {}) => loomingSquare({ w: n, h: n, fovDeg: 90, step, startPx: 6, endPx: 110, rv, ...more }).frames, came = [0.1, 0.2, 0.4].map((rv) => jumps(STANDING, loom(rv))), went = jumps(STANDING, loom(0.2, { receding: true }));
    ok("!! standing, it jumps at what comes and not at what goes", came.every((c) => c > 0) && went === 0, J([came, went]));
    let s = 5; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, wall = Float32Array.from({ length: n * n }, () => 5 + 40 * rnd()), dark = Array.from({ length: 90 }, () => { const light = 1 + 0.15 * (rnd() - 0.5); return { data: wall.map((v) => Math.round(v * light + 2 * (rnd() - 0.5)) / 255) }; });
    const calm = jumps(STANDING, dark), sharp = jumps({ step, rf: 60 }, dark); ok("!! a dark wall in a flickering light is nothing to it, though it was to the sharper eye it had", calm === 0 && sharp > 0, J([calm, sharp]));
}
{   // 2026-12-28 -- what it shoots at while it stands: made-up pictures of its three views, a torch that flickers in one place and something that walks through another
    const n = 128, scene = (k, { torch = true, walks = null, light = 1 } = {}) => { const d = new Uint8ClampedArray(4 * 3 * n * n).fill(60 * light); const box = (face, x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) for (let c = 0; c < 3; c++) d[4 * (j * 3 * n + face * n + i) + c] = v; }; if (torch) box(0, 20, 50, 12, 20, k % 2 ? 230 : 120); if (walks) box(walks.face, walks.x + 6 * k, walks.y, 14, 24, 170); return d; };
    const see = (more, opt) => { const m = createMover({ side: n, lag: 1, ...opt }); let r = null; for (let k = 0; k < 13 && !r; k++) r = m.push(scene(k, more), 3); return r; }, OWN = { by: 10, share: 0.15, fresh: true }, at = (x, y, f) => [f - Math.atan(x / 64 - 1) * 180 / Math.PI, Math.atan((1 - y / 64) * Math.cos(Math.atan(x / 64 - 1))) * 180 / Math.PI];
    const torch = [see({}, {}), see({}, OWN)], both = [[0, 80, 30], [1, 30, 70], [2, 60, 20]].map(([face, x, y]) => { const r = see({ walks: { face, x, y } }, OWN), [l, u] = at(x + 25, y + 12, [0, 90, -90][face]); return r ? [Math.round(r.left - l), Math.round(r.up - u)] : null; });
    ok("!! *** IT SHOOTS AT WHAT WALKS AND NOT AT A TORCH ***, to the left and the right, up and down", torch[0] !== null && torch[1] === null && both.every((e) => e && Math.abs(e[0]) < 9 && Math.abs(e[1]) < 6) && see({ torch: false }, OWN) === null, J([torch, both]));
}
{
    const { createQuakeHost } = require("../../ai-bridge/quakeHost.js"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "swek-quake-")), host = createQuakeHost({ dir });
    ok("with nothing in the folder it says so", host.status().port === false && host.status().data === false);
    fs.mkdirSync(path.join(dir, "id1")); fs.writeFileSync(path.join(dir, "index.htm"), "<body></body>"); fs.writeFileSync(path.join(dir, "id1", "pak0.pak"), "0123456789"); fs.writeFileSync(dir + ".secret", "no");
    const ask = (rest, headers = {}) => new Promise((done) => { const chunks = []; let code, head; const res = new (require("node:stream").Writable)({ write(c, e, cb) { chunks.push(c); cb(); } }); res.writeHead = (c, h) => { code = c; head = h; }; res.on("finish", () => done({ code, head, body: Buffer.concat(chunks).toString() })); host.file({ method: "GET", headers }, rest, res); });
    const page = await ask(""), part = await ask("id1/pak0.pak", { range: "bytes=2-5" }), out = [await ask("../" + path.basename(dir) + ".secret"), await ask("..%2f" + path.basename(dir) + ".secret"), await ask("id1"), await ask("%zz")];
    ok("!! the port's page gets the fly added", page.code === 200 && page.body.includes('src="/ui/flyQuake.js"'));
    ok("!! a part of the .pak is served as asked", part.code === 206 && part.body === "2345", J([part.code, part.body]));
    ok("!! nothing outside the folder is", out.every((r) => r.code >= 400), J(out.map((r) => r.code)));
    fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(dir + ".secret");
    const routes = require("../../ai-bridge/routes/town.js"), code = (headers, owner) => new Promise((done) => { if (!routes({ url: "/quake/status", method: "GET", headers, resume() {} }, {}, { sendJson: (o, c = 200) => done(c), readJson: () => {}, _isTrustedReq: () => true, links: () => ({}), quake: host, scanOwner: () => owner })) done(0); });
    const codes = [await code({ host: "a:1", "sec-fetch-site": "cross-site" }, true), await code({ host: "a:1" }, false), await code({ host: "a:1" }, true)];
    ok("!! another website and a guest are refused", J(codes) === J([403, 403, 200]), J(codes));
}
const game = process.env.SWEK_QUAKE;
if (!game || !fs.existsSync(path.join(game, "id1", "pak0.pak"))) console.log("  ----  the rows with the real game were not run: set SWEK_QUAKE to a folder with WebQuake and id1 in it");
else {
    const { chromium } = require("playwright"), port = 8793, home = fs.mkdtempSync(path.join(os.tmpdir(), "swek-home-"));
    const server = spawn(process.execPath, ["ai-bridge/server.js"], { cwd: ENG, env: { ...process.env, HOME: home, PORT: String(port) }, stdio: "ignore" }); let browser = null;
    try {
        for (let i = 0; ; i++) { try { await fetch(`http://localhost:${port}/quake/status`); break; } catch (e) { if (i > 60) throw e; await new Promise((r) => setTimeout(r, 500)); } }
        browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }); const p = await browser.newPage({ viewport: { width: 1000, height: 640 } }), errors = []; p.on("pageerror", (e) => errors.push(e.message));
        await p.goto(`http://localhost:${port}/avatar-town.html`); await p.waitForFunction(() => document.body.dataset.town === "ready", null, { timeout: 90000 });
        await p.evaluate(() => { Object.assign(window.town.me(), { x: 8, z: 22.6 }); window.town.tick(0.05); return window.town.screen().quake(); });
        const state = () => p.evaluate(() => { const q = window.town.screen().mine.lives, w = document.querySelector("iframe[title='A fly in Quake']").contentWindow, o = w.eval("[...SV.svs.clients[0].edict.v_float.slice(10,13)]"); return { looks: q.looks, jumps: q.jumps, stood: q.stood, error: q.error || "", o }; });
        const a = await state(); await p.waitForFunction((t) => document.querySelector("iframe[title='A fly in Quake']").contentWindow.eval("SV.server.time") > t, await p.evaluate(() => document.querySelector("iframe[title='A fly in Quake']").contentWindow.eval("SV.server.time") + 8), { timeout: 45000, polling: 200 }).catch(() => {}); const b = await state();   // eight seconds of the game, however long they take here
        ok("!! Fly in Quake on the town's screen starts the game and the fly looks", b.looks > a.looks + 20 && !b.error, J([a.looks, b.looks, b.error]));
        ok("!! it goes about, stops to look, and where nothing lives it does not jump", Math.hypot(b.o[0] - a.o[0], b.o[1] - a.o[1]) > 30 && b.stood > 10 && b.jumps === 0, J([b.jumps, b.stood, a.o.map(Math.round), b.o.map(Math.round)]));
        const face = await p.evaluate(async () => { const w = document.querySelector("iframe[title='A fly in Quake']").contentWindow, read = () => w.eval(`(() => { const f = gl.createFramebuffer(), out = []; gl.bindFramebuffer(gl.FRAMEBUFFER, f); for (const p of [...Sbar.faces.flat(), Sbar.face_invis, Sbar.face_invuln, Sbar.face_invis_invuln, Sbar.face_quad]) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, p.texnum, 0); const b = new Uint8Array(4 * 128 * 128); gl.readPixels(0, 0, 128, 128, gl.RGBA, gl.UNSIGNED_BYTE, b); let red = 0, seen = 0; for (let i = 0; i < b.length; i += 4) { if (b[i + 3] > 60) seen++; if (b[i + 3] > 60 && b[i] > 120 && b[i + 1] < 70 && b[i + 2] < 70) red++; } out.push([p.width, p.height, seen, red]); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); return out; })()`); return { on: w.flyQuake.face, pics: read() }; });   // 2026-12-27
        ok("!! *** THE BAR HAS A FLY'S HEAD AND NOT A MAN'S ***: fourteen of them, the size his were, with red eyes when it is well and hardly any red when it is nearly dead", face.on === true && face.pics.length === 14 && face.pics.every((q) => q[0] === 24 && q[1] === 24 && q[2] > 4000) && face.pics[8][3] > 1500 && face.pics[0][3] < 0.25 * face.pics[8][3], J([face.on, face.pics.map((q) => q.join("/"))]));
        const lit = await p.evaluate(() => { const c = window.town.screen().video, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 45) n++; return n; });
        ok("!! and what it sees is on the screen", lit > 3000, String(lit));
        await p.screenshot({ path: path.join(home, "town.png") }); if (process.env.SHOT) { await p.evaluate(() => window.town.screen().large(true)); await p.waitForTimeout(1000); await p.screenshot({ path: process.env.SHOT }); await p.evaluate(() => window.town.screen().large(false)); }
        const gone = await p.evaluate(() => { window.town.screen().stop(); return !document.querySelector("iframe[title='A fly in Quake']"); });
        await p.goto("about:blank");   // the town would take the time of the next game
        {   // 2026-12-28 -- on the walls, on the game's own page: a level with walls enough, and what is asked at every frame of the game
            const q = await browser.newPage({ viewport: { width: 640, height: 400 } }); q.on("pageerror", (e) => errors.push(e.message)); await q.goto(`http://localhost:${port}/quake/index.htm?-nosound +map e1m1`); await q.waitForFunction(() => window.flyQuake && window.flyQuake.looks > 3, null, { timeout: 60000 });
            await q.evaluate(async () => { const M = await import("/ui/flyClimb.mjs"), L = window.L = { hangs: 0, up: 0, inside: 0, sky: 0, askew: 0, off: 0, high: 0 }, f = window.flyQuake, u = window.CL.BaseMove, r = window.V.CalcRefdef; window.CL.BaseMove = function () { u.apply(this, arguments); const e = window.SV.svs.clients[0].edict, c = f.climb; if (window.CL.cls.signon !== 4) return; if (window.SV.TestEntityPosition(e)) L.inside++; if (!c) return; L.hangs++; if (c.n[2] < -0.7) L.up++; const d = M.depth([-16, -16, -24], [16, 16, 32], c.n), t = window.SV.Move(c.o, [0, 0, 0], [0, 0, 0], c.o.map((v, k) => v - (d + 12) * c.n[k]), 1, e); if (t.fraction === 1) L.off++; if (M.skyAt(window.SV.server.worldmodel, t.endpos, c.n)) L.sky++; L.high = Math.max(L.high, Math.round(c.o[2])); };
                window.V.CalcRefdef = function () { r.apply(this, arguments); const c = f.climb, e = f.eye; if (!c || !e || !e.there) return; const up = []; window.Vec.AngleVectors(window.R.refdef.viewangles, null, null, up); if (up.reduce((a, v, k) => a + v * c.n[k], 0) < 0.999) L.askew++; }; });
            await q.waitForFunction(() => window.L.hangs > 120, null, { timeout: 60000 }).catch(() => {}); const l = await q.evaluate(() => ({ ...window.L, error: window.flyQuake.error || "" }));
            ok("!! *** IT WALKS ON THE WALLS OF THE REAL GAME ***: always on something, never inside it nor on the sky, and the game's view has the wall for its floor", l.hangs > 120 && !l.inside && !l.sky && !l.off && !l.askew && !l.error, J(l));
            await q.waitForFunction(() => window.flyQuake.climb, null, { timeout: 30000 }).catch(() => {}); const drop = await q.evaluate(async () => { const f = window.flyQuake, hung = !!f.climb; f.driving = false; await new Promise((r) => setTimeout(r, 4000)); const e = window.SV.svs.clients[0].edict.v_float; return [hung, !!f.climb, !!f.eye, e[window.PR.entvars.movetype], (e[window.PR.entvars.flags] & 512) > 0 || e[window.PR.entvars.velocity2] < 0, window.CL.state.viewangles[0]]; }); ok("!! take over while it hangs there, and you fall to the floor on your feet", J(drop) === "[true,false,false,3,true,0]", J(drop));
            await q.close();
            const g = await browser.newPage({ viewport: { width: 480, height: 300 } }); g.on("pageerror", (e) => errors.push(e.message)); await g.goto(`http://localhost:${port}/quake/index.htm?-nosound +map ${process.env.SWEK_QUAKE_MAP || "e0m4"}`); await g.waitForFunction(() => window.flyQuake && window.flyQuake.looks > 3, null, { timeout: 60000 });
            const put = await g.evaluate(() => { const { PR, SV, ED } = window, P = PR.entvars, e = SV.svs.clients[0].edict, vec = (q, k) => [...q.v_float.slice(k, k + 3)], f = window.flyQuake; f.climbs = false; for (const q of SV.server.edicts) { if (!q || q.free || !(q.v_float[P.flags] & 32) || !(q.v_float[P.health] > 0)) continue; const m = vec(q, P.origin); for (let a = 0; a < 6.2; a += 0.4) { const was = vec(e, P.origin), to = [m[0] + 130 * Math.cos(a), m[1] + 130 * Math.sin(a), m[2] + 4]; ED.SetVector(e, P.origin, to); if (SV.TestEntityPosition(e) || SV.Move(to, [0, 0, 0], [0, 0, 0], m, 1, e).fraction < 1) { ED.SetVector(e, P.origin, was); continue; } SV.LinkEdict(e, true); window.L = { q, had: q.v_float[P.health], held: 0, spent: 0, shells: 0 }; const u = window.CL.BaseMove; window.CL.BaseMove = function () { u.apply(this, arguments); e.v_float[P.health] = 100; if (f.firing) window.L.held++; const s = window.CL.state.stats[6]; if (s < window.L.shells) window.L.spent++; window.L.shells = s; }; return true; } } return false; });
            await g.waitForFunction(() => window.L && window.L.q.v_float[window.PR.entvars.health] < window.L.had, null, { timeout: 45000, polling: 200 }).catch(() => {}); const war = await g.evaluate(() => ({ shots: window.flyQuake.shots, hurts: window.flyQuake.hurts, held: window.L.held, spent: window.L.spent, from: window.L.had, to: window.L.q.v_float[window.PR.entvars.health], error: window.flyQuake.error || "" }));
            ok("!! *** IT SHOOTS IN THE REAL GAME ***: put before a monster it turns on it, and hits", put && war.shots > 0 && war.held > 0 && war.spent > 0 && war.to < war.from && !war.error, J(war));
            await g.evaluate(() => { const f = window.flyQuake, e = SV.svs.clients[0].edict, P = window.PR.entvars, vec = (k) => [...e.v_float.slice(k, k + 3)], w = window.W = { flights: 0, aloft: 0, inside: 0, fast: 0, sat: [], from: null }; f.climbs = true; f.shoot = ""; let was = null, o = null; window.flown = setInterval(() => { if (!f.flight && !f.climb && !f.shot && f.driving && w.sat.length < 3 && e.v_float[P.flags] & 512) f.takeOff(120); }, 700); const move = SV.Physics_Client; SV.Physics_Client = function (x) { const r = move.apply(this, arguments); if (x !== e) return r; e.v_float[P.health] = 100; const now = vec(P.origin); if (f.flight) { w.aloft++; if (SV.TestEntityPosition(e)) w.inside++; if (was && o && Math.hypot(...now.map((v, i) => v - o[i])) > 320 * window.Host.frametime + 1) w.fast++; if (!was) { w.flights++; w.from = now; } } else if (was) w.sat.push([f.climb ? "hangs" : "stands", Math.round(Math.hypot(...now.map((v, i) => v - w.from[i])))]); was = f.flight; o = now; return r; }; });
            await g.waitForFunction(() => window.W.sat.length > 1, null, { timeout: 60000, polling: 200 }).catch(() => {}); const air = await g.evaluate(() => ({ ...window.W, error: window.flyQuake.error || "" }));
            ok("!! *** IT FLIES IN THE REAL GAME ***: off, through the room and down again, never inside anything", air.sat.length > 1 && air.aloft > 10 && !air.inside && !air.fast && air.sat.some(([, far]) => far > 100) && !air.error, J(air)); await g.close();
        }
        ok("stopping the screen ends the game; no page errors", gone && !errors.length, J(errors.slice(0, 3)));
    } finally { if (browser) await browser.close(); server.kill(); fs.rmSync(home, { recursive: true, force: true }); }
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
