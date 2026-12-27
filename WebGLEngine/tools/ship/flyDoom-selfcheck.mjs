// WebGLEngine/tools/ship/flyDoom-selfcheck.mjs -- 2026-12-27 -- the gate for a fly living in Doom: ai-bridge/doomHost.js, /doom/, ui/flyDoom.mjs and ui/flyDoomPage.js.
// Run: node tools/ship/flyDoom-selfcheck.mjs. The game is not SweK's: the rows with it run only with SWEK_DOOM set to a folder with doom.wasm in it (about 40 s).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createDoom, createDoomFly, put, FACE } from "../../ui/flyDoom.mjs";

const require = createRequire(import.meta.url), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
{
    const view = new Uint8Array(4 * 640 * 400); for (let y = 0; y < 400; y++) for (let x = 0; x < 640; x++) view.set(x < 320 ? [0, 0, 100, 0] : [50, 0, 0, 0], 4 * (y * 640 + x));   // red on the left, blue on the right; the game gives blue first
    const atlas = new Uint8ClampedArray(4 * 5 * FACE * FACE); put(view, atlas, 1, 2); const at = (x, y) => [...atlas.slice(4 * (y * 5 * FACE + x), 4 * (y * 5 * FACE + x) + 3)];
    ok("a view goes into its own square, the right way round, as bright as asked, and dark above and below", J([at(FACE + 5, 64), at(2 * FACE - 5, 64), at(5, 64), at(2 * FACE + 5, 64), at(FACE + 5, 8), at(FACE + 5, 120)]) === J([[200, 0, 0], [0, 0, 100], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]]));
}
{
    const { createDoomHost } = require("../../ai-bridge/doomHost.js"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "swek-doom-")), host = createDoomHost({ dir });
    ok("with nothing in the folder, or no folder, it says so", host.status().port === false && createDoomHost({ dir: path.join(dir, "none") }).status().port === false);
    for (const [n, t] of [["doom.wasm", "wasm"], ["b.WAD", "two"], ["a.wad", "one"], ["notes.txt", "mine"]]) fs.writeFileSync(path.join(dir, n), t); fs.writeFileSync(dir + ".secret.wad", "no");
    const ask = (rest) => new Promise((done) => { const chunks = []; let code, head; const res = new (require("node:stream").Writable)({ write(c, e, cb) { chunks.push(c); cb(); } }); res.writeHead = (c, h) => { code = c; head = h; }; res.on("finish", () => done({ code, head, body: Buffer.concat(chunks).toString() })); host.file({ method: "GET", headers: {} }, rest, res); });
    const page = await ask(""), wasm = await ask("doom.wasm"), wad = await ask("a.wad"), out = [await ask("notes.txt"), await ask("../" + path.basename(dir) + ".secret.wad"), await ask("..%2f" + path.basename(dir) + ".secret.wad"), await ask("%zz")];
    ok("!! the page has the fly in it, and the game and the first .wad are served", page.body.includes('src="/ui/flyDoomPage.js"') && wasm.head["Content-Type"] === "application/wasm" && wasm.body === "wasm" && wad.body === "one" && host.status().wad === "a.wad");
    ok("!! nothing else in the folder is, nor outside it", out.every((r) => r.code >= 400), J(out.map((r) => r.code)));
    fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(dir + ".secret.wad");
    const routes = require("../../ai-bridge/routes/town.js"), code = (url, headers, owner) => new Promise((done) => { const res = { writeHead: (c, h) => done(c + " " + h.Location), end() {} }; if (!routes({ url, method: "GET", headers, resume() {} }, res, { sendJson: (o, c = 200) => done(c), readJson: () => {}, _isTrustedReq: () => true, links: () => ({}), doom: host, scanOwner: () => owner })) done(0); });
    const codes = [await code("/doom/status", { host: "a:1", "sec-fetch-site": "cross-site" }, true), await code("/doom/status", { host: "a:1" }, false), await code("/doom/status", { host: "a:1" }, true), await code("/doom", { host: "a:1" }, true), await code("/doom-fire.html", { host: "a:1" }, true), await code("/quake/status", { host: "a:1" }, true)];
    ok("!! another website and a guest are refused; other pages are not taken for it", J(codes) === J([403, 403, 200, "302 /doom/", 0, 0]), J(codes));
}
const game = process.env.SWEK_DOOM;
if (!game || !fs.existsSync(path.join(game, "doom.wasm"))) console.log("  ----  the rows with the real game were not run: set SWEK_DOOM to a folder with doom.wasm in it");
else {
    const wasm = await WebAssembly.compile(fs.readFileSync(path.join(game, "doom.wasm"))); let seed = 7; const random = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    {   // the same walk twice, once looking to the sides: the game must not notice
        const walk = async (looks) => { const d = await createDoom({ wasm }); d.start("12"); d.key(d.X.KEY_UPARROW, true); const o = []; let views = []; for (let i = 0; i < 100; i++) { d.tick(); if (i === 60) d.turn(90); if (looks) { views = [0, 0x40000000, -0x40000000].map((a) => d.view(a).slice()); } o.push(d.me, d.monsters().map((q) => d.memory[q + 3])); } return { o: J(o), views, me: d.me }; };
        const a = await walk(false), b = await walk(true), far = (p, q) => { let n = 0; for (let i = 0; i < p.length; i += 4) if (p[i] !== q[i]) n++; return n / (p.length / 4); };
        ok("!! *** LOOKING TO THE SIDES TAKES NO TIME IN THE GAME: everything in it goes as it would have ***", a.o === b.o && Math.hypot(a.me.x + 32, a.me.y + 240) > 200, J([a.me.x, a.me.y].map(Math.round)));
        const edge = (l, r) => { let s = 0; for (let y = 20; y < 380; y++) for (let c = 0; c < 3; c++) s += Math.abs(l[4 * (y * 640 + 639) + c] - r[4 * (y * 640) + c]); return s / 1080; }, [ahead, left, right] = b.views;
        ok("!! the three views are different, and join: left, ahead, right", far(ahead, left) > 0.5 && far(ahead, right) > 0.5 && edge(left, ahead) < 0.6 * edge(ahead, left) && edge(ahead, right) < 0.6 * edge(right, ahead), J([edge(left, ahead), edge(ahead, right), "the wrong way", edge(ahead, left), edge(right, ahead)].map((v) => (typeof v === "number" ? +v.toFixed(1) : v))));
    }
    {   // a level where everything alive is held still
        const d = await createDoom({ wasm }); d.start("13"); const f = createDoomFly(d, { random }), places = new Set(); for (let i = 0; i < 35 * 60; i++) { for (const q of d.monsters()) d.memory[q + d.MO.think] = 0; f.step(); places.add(Math.round(d.me.x / 128) + "," + Math.round(d.me.y / 128)); }
        ok("!! in a minute it gets about, stands to look, and where nothing moves it does not jump", places.size > 8 && f.stood > 200 && f.jumps === 0, J([places.size, f.stood, f.jumps]));
    }
    {   // 2026-12-27 -- it shoots: at what moves, not at walls, and only where it is let
        const live = async (shoot, still, secs) => { const d = await createDoom({ wasm }); d.start("12"); const f = createDoomFly(d, { random, shoot }), key = d.key, fired = []; let down = false; d.key = (k, on) => { if (k === d.X.KEY_FIRE) down = on; key(k, on); }; for (let i = 0; i < 35 * secs; i++) { if (still && !i) { const first = d.monsters()[0], fn = d.memory[first + d.MO.think]; for (let q = d.memory[first + d.MO.next] >> 2, k = 0; q && q !== first && k < 5000; q = d.memory[q + d.MO.next] >> 2, k++) if (d.memory[q + d.MO.think] === fn && !d.memory[q + d.MO.player]) d.memory[q + d.MO.think] = 0; d.memory[first + d.MO.think] = 0; } f.step(); if (down) fired.push(i); } const o = { shots: f.shots, fired: fired.length, kills: d.me.kills }; f.driving = false; f.step(); return { ...o, after: down }; };
        const [on, off, calm] = [await live("moving", false, 60), await live("", false, 60), await live("moving", true, 40)]; ok("!! *** IT SHOOTS AT WHAT MOVES, never when it is told not to, and hardly where monsters and things are held still ***", on.shots > 2 && on.fired > 40 && off.shots === 0 && off.fired === 0 && calm.shots <= on.shots / 3, J([on, off, calm])); ok("the trigger is let go when you take over", !on.after && !calm.after);
    }
    const { chromium } = require("playwright"), port = 8794, home = fs.mkdtempSync(path.join(os.tmpdir(), "swek-home-"));
    const server = spawn(process.execPath, ["ai-bridge/server.js"], { cwd: ENG, env: { ...process.env, HOME: home, PORT: String(port) }, stdio: "ignore" }); let browser = null;
    try {
        for (let i = 0; ; i++) { try { await fetch(`http://localhost:${port}/doom/status`); break; } catch (e) { if (i > 60) throw e; await new Promise((r) => setTimeout(r, 500)); } }
        browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }); const p = await browser.newPage({ viewport: { width: 1000, height: 640 } }), errors = []; p.on("pageerror", (e) => errors.push(e.message));
        await p.goto(`http://localhost:${port}/avatar-town.html`); await p.waitForFunction(() => document.body.dataset.town === "ready", null, { timeout: 90000 });
        await p.evaluate(() => { Object.assign(window.town.me(), { x: 8, z: 22.6 }); window.town.tick(0.05); return window.town.screen().doom(); });
        const state = () => p.evaluate(() => { const q = window.town.screen().mine.lives; return { looks: q.looks, error: q.error || "", x: q.doom.me.x, y: q.doom.me.y }; }), a = await state(); await p.waitForTimeout(6000); const b = await state();
        ok("!! Fly in Doom on the town's screen starts the game, and the fly looks and walks", b.looks > a.looks + 20 && !b.error && Math.hypot(b.x - a.x, b.y - a.y) > 30, J([a, b]));
        const lit = await p.evaluate(() => { const c = window.town.screen().video, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 45) n++; return n; }); ok("!! and what it sees is on the screen", lit > 3000, String(lit));
        if (process.env.SHOT) { await p.evaluate(() => window.town.screen().large(true)); await p.waitForTimeout(500); await p.screenshot({ path: process.env.SHOT }); await p.evaluate(() => window.town.screen().large(false)); }
        const gone = await p.evaluate(() => { window.town.screen().stop(); return !document.querySelector("iframe[title='A fly in Doom']"); }); ok("stopping the screen ends the game", gone);
        await p.goto(`http://localhost:${port}/doom/`); await p.waitForFunction(() => window.flyDoom && window.flyDoom.looks > 5, null, { timeout: 30000 }); await p.click("button"); await p.waitForTimeout(300); const c = await p.evaluate(() => window.flyDoom.doom.me.angle); await p.keyboard.down("ArrowLeft"); await p.waitForTimeout(500); await p.keyboard.up("ArrowLeft"); const e = await p.evaluate(() => [window.flyDoom.driving, window.flyDoom.doom.me.angle, document.documentElement.scrollWidth <= innerWidth]);
        ok("!! on its own page you can take over, and your keys turn you", e[0] === false && Math.abs(e[1] - c) > 5 && e[2], J([c, e])); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT.replace(".png", "-page.png") });
        ok("no page errors", !errors.length, J(errors.slice(0, 3)));
    } finally { if (browser) await browser.close(); server.kill(); fs.rmSync(home, { recursive: true, force: true }); }
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
