#!/usr/bin/env node
// WebGLEngine/tools/ship/pageWrites-selfcheck.mjs -- the engine page writes to itself only what is different from what stands there
//
// Every change of the page makes the browser lay out and record its drawing again: 113 KB of its own objects for one text on a page of 2700 elements,
// and those fill the page's memory until a frame has to wait for the clearing up (docs/stray-slow-frames.md section 13).
// The engine's own TVOverlay, status panel and clock are asked here in a browser, on an empty page: the same thing again writes nothing, another thing is shown.
//
// FAULTS PLANTED ON 2026-12-28, one at a time, each red once: the overlay's size is written every frame, it keeps the last frame's settings, it is not emptied, it does not learn of another density (0 AT FIRST: a new
// overlay did not either; now two densities must differ); the panel writes what stands there, does not see that somebody else wrote; the clock writes every time; the loop writes the canvas's width.
//
// Run: node tools/ship/pageWrites-selfcheck.mjs
"use strict";
import { mainText } from "./mainText.mjs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "./playwrightResolve.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const end = () => { console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exit(fails ? 1 : 0); };

console.log("\n1. READ IN main.js");
const main = mainText(path.join(ENG, "main.js")), at = main.indexOf("\nfunction resize() {"), body = main.slice(at, main.indexOf("\n}", at));
ok("!! the loop's resize() writes the canvas's size only when it is another one", /if \(canvas\.width !== pxW\) canvas\.width = pxW;/.test(body) && /if \(canvas\.height !== pxH\) canvas\.height = pxH;/.test(body) && (body.match(/canvas\.(width|height)\s*= /g) || []).length === 2);
ok("!! the graphics panel's counters are written when 200 ms are over, and not whenever the millisecond is another one", /\n\s*if \(\(t - _lastPerfWrite\) > 200\) \{/.test(main) && !/\(t \| 0\) !== \(_lastPerfWrite \| 0\)/.test(main));
ok("World Settings' tab is cleared of its place when it comes and not at every look", /if \(show\) \{ if \(!_terrainTabShown\) _placeTerrainTab\(\); \}/.test(main));

const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { console.log("  ----  THE REST IS NOT RUN: " + skip); end(); }
const b = await chromium.launch({ executablePath: HEADLESS_SHELL }), page = await b.newPage({ viewport: { width: 400, height: 300 } }), errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.route("http://page.test/**", (r) => { const p = new URL(r.request().url()).pathname, f = path.join(ENG, p); if (p === "/") return r.fulfill({ contentType: "text/html", body: "<!doctype html><body></body>" }); return fs.existsSync(f) ? r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: "" }); });
await page.goto("http://page.test/");
await page.evaluate(() => { window.changes = async (el, act) => { let n = 0; const m = new MutationObserver((r) => { n += r.length; }); m.observe(el, { childList: true, subtree: true, attributes: true, characterData: true }); await act(); n += m.takeRecords().length; m.disconnect(); return n; }; });

console.log("\n2. THE OVERLAY OF THE TV WALL");
const tv = await page.evaluate(async () => {
    const { TVOverlay } = await import("/tv/TVOverlay.js"), out = {}, wall = { on: false, cols: 2, rows: 2, screens: [], isActive() { return this.on; }, focused: 0, focusedIndex: 0, getScreen: () => null, screenAt: () => null };
    const pic = (o) => { const d = o.canvas.getContext("2d").getImageData(0, 0, o.canvas.width, o.canvas.height).data; let h = 7, lit = 0; for (let i = 0; i < d.length; i++) { h = (Math.imul(h, 31) + d[i]) | 0; if (d[i]) lit++; } return { h, lit }; };
    const o = new TVOverlay(document.body), fresh = (w, h, d) => { const f = new TVOverlay(document.body); f.resize(w, h, d); f.render(wall); const p = pic(f); f.canvas.remove(); return p.h; };
    o.resize(200, 120, 1); o.render(wall); out.off = pic(o).lit;
    let cleared = 0; const real = o.ctx.clearRect.bind(o.ctx); o.ctx.clearRect = (...a) => { cleared++; return real(...a); };
    out.idle = await changes(document.body, () => { for (let i = 0; i < 20; i++) { o.resize(200, 120, 1); o.render(wall); } }); out.idleCleared = cleared;
    wall.on = true; o.resize(200, 120, 1); o.render(wall); const a = pic(o); out.lit = a.lit; out.first = a.h === fresh(200, 120, 1); o.ctx.translate(9, 9); o.ctx.textAlign = "right"; o.ctx.globalAlpha = 0.3; o.resize(200, 120, 1); o.render(wall); out.again = pic(o).h === a.h;
    o.resize(260, 140, 1); o.render(wall); const one = pic(o).h; out.size = o.canvas.width === 260 && o.canvas.height === 140 && pic(o).h === fresh(260, 140, 1); o.resize(260, 140, 2); o.render(wall); out.dpr = pic(o).h === fresh(260, 140, 2) && pic(o).h !== one;
    wall.on = false; o.resize(260, 140, 2); o.render(wall); out.gone = pic(o).lit; return out;
});
ok("!! with the wall off, 20 frames change nothing on the page and wipe nothing", tv.off === 0 && tv.idle === 0 && tv.idleCleared === 0, `${tv.idle} changes, ${tv.idleCleared} wipes`);
ok("!! with the wall on it draws what a new overlay draws: the first time, again whatever settings the last frame left, at another size and at another density", tv.lit > 0 && tv.first && tv.again && tv.size && tv.dpr, JSON.stringify(tv));
ok("!! and the wall off again, it is empty", tv.gone === 0);

console.log("\n3. THE STATUS PANEL AND THE CLOCK");
const hud = await page.evaluate(async () => {
    const { HUD } = await import("/ui/hud.js"), h = Object.create(HUD.prototype), mk = (n) => (h[n] = document.body.appendChild(document.createElement("span")));
    for (const n of ["_fpsValEl", "_chunksValEl", "_cpuValEl", "_gpuValEl", "_memValEl", "_voiceValEl", "_workersValEl", "_bridgeValEl"]) mk(n); h.el = document.body.appendChild(document.createElement("div"));
    window.systemPerf = { snapshot: () => ({ cpuLoad01: 0.25, gpuLoad01: null, memUsedMB: 41.6 }) }; const say = (o) => { h._lastSysUpdate = -1e9; h.update({ fps: 60, chunks: 7, pos: { x: 0, y: 0, z: 0 }, weather: "clear", timeOfDay: "13:00", worldEdge: 112, ...o }); };
    const out = { first: await changes(document.body, () => say()) }; out.text = [h._fpsValEl, h._chunksValEl, h._cpuValEl, h._gpuValEl, h._memValEl, h._voiceValEl].map((e) => e.textContent).join("|"); const row = h.el.innerHTML;
    out.same = await changes(document.body, () => { for (let i = 0; i < 10; i++) say(); }); await changes(document.body, () => say({ fps: 59 })); out.fps = h._fpsValEl.textContent; say({ weather: "rain" }); out.rain = /RAIN/.test(h.el.textContent); say({ pos: { x: 500, y: 0, z: 0 } }); out.oob = /OUT OF BOUNDS/.test(h.el.textContent);
    say(); h.el.innerHTML = "somebody else"; say(); out.back = h.el.innerHTML === row; h.el.textContent = ""; say(); out.empty = h.el.innerHTML === row; window.voice = { active: true }; say(); out.voice = h._voiceValEl.textContent; return out;
});
ok("!! the status panel says the same ten times over and writes nothing", hud.first > 6 && hud.same === 0 && hud.text === "60|7|25%|—|42MB|off", `${hud.same} changes; ${hud.text}`);
ok("!! and shows what is new: a counter, the weather, the warning, the voice, and its row again after somebody else wrote there", hud.fps === "59" && hud.rain && hud.oob && hud.back && hud.empty && hud.voice === "ON", JSON.stringify(hud));
const clock = await page.evaluate(async () => {
    const m = await import("/simulation/DayNightCycle.js"), C = m.DayNightCycle || m.default, c = Object.create(C.prototype); let hour = 13; c.getHour = () => hour; c._pinnedHour = null; c._renderClock(); const el = c._hudEl, out = { one: el.textContent };
    out.same = await changes(document.body, () => { for (let i = 0; i < 20; i++) { hour = 13 + i / 5000; c._renderClock(); } }); hour = 13.52; c._renderClock(); out.two = el.textContent; c._pinnedHour = 13.52; c._renderClock(); out.pin = el.textContent; el.remove(); c._hudEl = null; c._renderClock(); out.anew = c._hudEl.textContent; return out;
});
ok("!! the clock writes when its minute is another one, when it is pinned, and after it was made anew", clock.same === 0 && /13:00$/.test(clock.one) && /13:31$/.test(clock.two) && /13:31 📌$/.test(clock.pin) && clock.anew === clock.pin, JSON.stringify(clock));
ok("no error on the page", !errors.length, errors[0]);
await b.close(); end();
