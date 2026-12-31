#!/usr/bin/env node
// WebGLEngine/tools/ship/tileList-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time): the renderer's list of the land's tiles is brought up to date and not emptied, and the idle workers' box is written seldom and right
//
// REGISTERED in docs/stray-slow-frames.md section 16, rows SF1 and SF2; SF3 to SF5 need the card and are in tools/ship/strayFramesRun-selfcheck.mjs.
//
// FAULTS PLANTED ON 2026-12-31, one at a time (reds): tiles that left stay 2; a replaced tile stays the old one 1; every tile is put in each time 1; the list is emptied first 1; the round of the marks does not move on 2;
// the renderer empties its list again 1; the box is written at every word, and the closed list is made too: 0 AND 0 AT FIRST, the row asked neither the open box nor the closed list, now 1 and 1;
// the last word is lost 1; the box is written once and never again 1; opening does not make the list 1 and the list is never made 1 (the gate stops there and says so).
//
//   node tools/ship/tileList-selfcheck.mjs
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { fillTiles } from "../../render/tileList.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "./playwrightResolve.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const end = () => { console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exit(fails ? 1 : 0); };
process.on("uncaughtException", (e) => { ok(`the gate threw before its summary line: ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`, false); end(); });
let seed = 11; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

console.log("\n1. THE LIST OF THE TILES");
{
    const tile = (k) => ({ _key: k }), all = Array.from({ length: 60 }, (_, i) => tile(`${i % 8},${i >> 3}`)), want = (l) => { const m = new Map(); for (const t of l) m.set(t._key, t); return m; };
    const same = (a, b) => a.size === b.size && [...b].every(([k, t]) => a.get(k) === t); let bad = 0; const map = new Map(), other = new Map(); let held = [];
    for (let i = 0; i < 3000; i++) { const p = rnd(); if (p < 0.1) held = []; else if (p < 0.5) held = all.filter(() => rnd() < 0.6); else if (p < 0.7 && held.length) { held = held.slice(); const j = Math.floor(rnd() * held.length); held[j] = tile(held[j]._key); } else if (p < 0.8 && held.length) held = [...held, tile(held[0]._key)]; fillTiles(map, held); if (i % 3 === 0) fillTiles(other, all.slice(i % 50)); if (!same(map, want(held)) || (i % 3 === 0 && !same(other, want(all.slice(i % 50))))) bad++; }
    ok("!! SF1: in 3000 rounds the list holds the tiles handed over and no others, as one made anew: some come, some go, one is replaced at its place, two have one key, all go, two lists share tiles", bad === 0, `${bad} wrong`);
    const m = new Map(), view = all.slice(0, 40); fillTiles(m, view); let puts = 0, outs = 0, cleared = 0; const s = m.set, d = m.delete; m.set = (...a) => { puts++; return s.apply(m, a); }; m.delete = (...a) => { outs++; return d.apply(m, a); }; m.clear = () => { cleared++; Map.prototype.clear.call(m); };
    for (let i = 0; i < 50; i++) fillTiles(m, view); const still = [puts, outs, cleared].join(); const c = fillTiles(m, all.slice(2, 43)); ok("!! SF1: with the same tiles nothing is put in, taken out or emptied; when two leave and three come, just those", still === "0,0,0" && [puts, outs, cleared].join() === "3,2,0" && c === 5, `${still} and ${[puts, outs, cleared].join()}`);
    const src = fs.readFileSync(path.join(ENG, "render/voxelrenderer.js"), "utf8"); ok("the renderer's list is brought up to date that way, before anything reads it, and emptied nowhere", (src.match(/fillTiles\(chunkMap, chunks\);/g) || []).length === 1 && !/hunkMap\.clear\(/.test(src) && src.indexOf("fillTiles(chunkMap") < src.indexOf("this.meshes.size > chunkMap.size"));
}

console.log("\n2. THE BOX OF THE IDLE WORKERS");
const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { console.log("  ----  THE REST IS NOT RUN: " + skip); end(); }
const b = await chromium.launch({ executablePath: HEADLESS_SHELL }), page = await b.newPage(), errors = []; page.on("pageerror", (e) => errors.push(e.message));
await page.route("http://page.test/**", (r) => { const p = new URL(r.request().url()).pathname; return p === "/" ? r.fulfill({ contentType: "text/html", body: "<!doctype html><body></body>" }) : r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(path.join(ENG, p), "utf8") }); });
await page.goto("http://page.test/");
const h = await page.evaluate(async () => {
    const { createIdleWorkersHUD } = await import("/ui/idleWorkersHUD.js"), tasks = new Map(), ls = [], did = [], task = (name, o = {}) => tasks.set(name, { name, label: name, tickCount: 0, totalMs: 0, paused: false, done: false, ...o }), tell = () => ls.forEach((f) => f(tasks)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
    task("a"); task("b"); const s = { addListener: (f) => ls.push(f), stats: () => tasks, pause: (n) => { did.push("pause " + n); tasks.get(n).paused = true; tell(); }, resume: (n) => { did.push("resume " + n); tasks.get(n).paused = false; tell(); } };
    const { element } = createIdleWorkersHUD(s); document.body.append(element); const badge = element.querySelector("button"), panel = badge.nextElementSibling, rows = () => [...panel.querySelectorAll("button")].map((x) => x.parentElement.textContent.replace(/\s+/g, " ")).join("|"), out = { start: badge.textContent };
    let writes = 0, inside = 0; new MutationObserver((l) => { writes++; if (l.some((m) => panel.contains(m.target))) inside++; }).observe(element, { childList: true, subtree: true, characterData: true, attributes: true }); const t0 = performance.now();
    for (let i = 0; i < 100; i++) { tasks.get("a").tickCount++; if (i === 97) tasks.get("b").done = true; tell(); if (i % 10 === 0) await wait(1); } out.busy = performance.now() - t0; await wait(300); out.writes = writes; out.hidden = inside; out.last = badge.textContent;
    tasks.get("a").tickCount = 777; badge.click(); out.open = rows(); [...panel.querySelectorAll("button")][0].click(); await wait(300); out.paused = badge.textContent; [...panel.querySelectorAll("button")][0].click(); await wait(300); out.resumed = badge.textContent; tasks.get("a").tickCount = 778; tell(); await wait(300); out.live = rows(); inside = 0; const t1 = performance.now(); for (let i = 0; i < 100; i++) { tasks.get("a").tickCount++; tell(); if (i % 10 === 0) await wait(1); } out.busyOpen = performance.now() - t1; await wait(300); out.openWrites = inside; out.end = rows(); badge.click(); out.shut = panel.style.display; out.did = did.join(); return out;
});
ok("!! SF2: 100 pieces of work in a row write the box at most twice and its closed list not at all, and it shows the last state though nothing follows", h.writes <= 2 && h.hidden === 0 && h.busy < 250 && /2\/2$/.test(h.start) && /1\/2$/.test(h.last), `${h.writes} writes, ${h.start} then ${h.last}`);
ok("!! SF2: opened, its list is right at once and stays up to date with at most two writings for 100 pieces of work, and its buttons stop a worker and start it again", /777 ticks/.test(h.open) && /b0 ticks.*done/.test(h.open) && /778 ticks/.test(h.live) && h.openWrites <= 2 && h.busyOpen < 250 && /878 ticks/.test(h.end) && /0\/2$/.test(h.paused) && /1\/2$/.test(h.resumed) && h.did === "pause a,resume a" && h.shut === "none", JSON.stringify(h));
ok("no error on the page", !errors.length, errors[0]);
await b.close(); end();
