#!/usr/bin/env node
// WebGLEngine/tools/ship/gardenCardRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// THE RAIN GARDEN ON A REAL GRAPHICS CARD: how fast rain-garden.html runs there, where the time goes, and whether the card draws what the answer key says. Timed first for brain/FLY_RAIN_WORLD_WIP.md section 21 (0.38 of real speed); since section 23 the
// page has two steps with the card at once, and the settings, readings and forecasts here are that section's. The page is opened as it is. What is written down is when it hands work to the card, when the answer is there, and which step it is at.
//
// IT STAYS OUT OF AN ORDINARY SWEEP: about eight minutes with the card to itself, in the checkout of a peer job that asks for it by name, or with SWEK_GARDEN_RUN=1. Anywhere else it holds sections 1 and 2, which need no browser.
// SWEK_GARDEN_SOFT=1 rehearses it, small, on a software renderer, where the readings mean nothing. The numbers go to rig-out/garden-card.json, with two pictures of the page.
//
// Broken on copies, 2026-12-27: 18 faults in the rule for running, the reader and the scoring, one at a time, 18 caught, the untouched copy clean. That the wait without a picture is read by itself was not seen at first, as both waits had the same middle.
//
//   node tools/ship/peerJobsCmd.mjs request --gate tools/ship/gardenCardRun-selfcheck.mjs --platform win32 --peers greener --timeout-s 2400
"use strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "./playwrightResolve.mjs";
import { hardwareArgsFor } from "./webgpuHarness.mjs";
import { startBridge } from "./pageOpen.mjs";
import { gateReport } from "./gateReport.mjs";
import { SOFTWARE_HINTS } from "../../ui/localModelProbe.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), OUT = path.join(ENG, "rig-out"), t0 = Date.now(), STEP = 0.01, CHECKS = ["rainGardenGpu", "ballShadow", "cloudSky", "crownShade", "treeShade", "pondWater", "pondMirror"];
let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); }, first = (e) => String((e && e.message) || e).split("\n")[0].slice(0, 260);
const say = (m) => console.log("  ----  " + m), head = (m) => console.log(`\n${m}   [${((Date.now() - t0) / 1000).toFixed(0)} s]`), REPORT = gateReport("tools/ship/gardenCardRun-selfcheck.mjs"), end = () => { REPORT.write(); console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exit(fails ? 1 : 0); };
process.on("uncaughtException", (e) => { ok(`the gate threw before its summary line: ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`, false); end(); });

head("1. THE REGISTER AND THE RULE FOR RUNNING");
const note = fs.readFileSync(path.join(ENG, "brain/FLY_RAIN_WORLD_WIP.md"), "utf8").replace(/\r\n/g, "\n"), at23 = note.indexOf("\n## 23. "), cut = [note.indexOf("\n### 23.6", at23), note.indexOf("\n## ", at23 + 1)].filter((i) => i > 0).sort((a, b) => a - b)[0] ?? -1, register = note.slice(at23, cut < 0 ? undefined : cut).trimEnd();
ok("the register (section 23, before its score) is as it was committed", crypto.createHash("sha256").update(register).digest("hex") === "87a9d011f2ca93b75339e440bb67e567248b52969a294cf9d1986247a81280e0");
const asked = (dir, env) => env.SWEK_GARDEN_RUN === "1" || /(^|[\\/])swek-peerjob-gate-gardencardrun-/i.test(dir);
ok("it opens the page in a job that asks for it by name and nowhere else", asked("C:\\T\\swek-peerjob-gate-gardencardrun-0c998467-x\\WebGLEngine", {}) && !asked("C:\\T\\swek-peerjob-verify-0c998467-x\\WebGLEngine", {}) && !asked("/home/u/SweK_Engine/WebGLEngine", {}) && asked("/x", { SWEK_GARDEN_RUN: "1" }));

head("2. THE READER, ON STEPS MADE BY HAND");
const mid = (a, q = 0.5) => (a.length ? a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))] : null), r2 = (x) => (x === null ? null : +x.toFixed(2));
/** What was seen of a setting, ms: marks [[when, steps begun by then], ...], asks [[handed to the card, answered or 0, with a picture], ...] -> the readings of section 23.2. */
function read({ marks, asks }) {
    const n = marks.length, span = n > 1 ? (marks[n - 1][0] - marks[0][0]) / 1000 : 0, steps = n ? marks[n - 1][1] - marks[0][1] : 0, there = asks.filter((q) => q[1]), wait = (l) => r2(mid(l.map(([a, b]) => b - a))), shown = there.filter((q) => q[2]).map((q) => q[0]).sort((a, b) => a - b), gaps = shown.slice(1).map((x, i) => x - shown[i]);
    return { steps, speed: span ? +((steps * STEP) / span).toFixed(3) : 0, pictures: gaps.length ? +((1000 * gaps.length) / (shown[shown.length - 1] - shown[0])).toFixed(1) : 0, card: wait(there), cardPicture: wait(there.filter((q) => q[2])), cardPlain: wait(there.filter((q) => !q[2])), longest: gaps.length ? r2(Math.max(...gaps)) : null };
}
/** The page's own work in a profile: [[name, ms a step], ...], the most first, and all of it, the time it had nothing to do left out. */
const IDLE = /^\((idle|root)\)/, worked = (by, steps) => { const l = [...by].filter(([n]) => !IDLE.test(n)).map(([n, ms]) => [n, steps ? ms / steps : 0]).sort((a, b) => b[1] - a[1]); return { l, all: steps ? r2(l.reduce((s, x) => s + x[1], 0)) : null }; };
/** Section 23.3's forecasts, from the readings: { id: [held, what came out] }. A setting in which fewer than `least` steps were seen was not read, and what needs it is not told. */
function score(all, own, checks, errors, least = 100) {
    const R = Object.fromEntries(Object.entries(all).filter(([, r]) => r && r.steps >= least)), O = R.opens, A = R.again, out = {}, both = (f) => (O[f] + A[f]) / 2;
    if (O && A) { out.U1 = [both("speed") >= 0.97, `${O.speed} and ${A.speed} of real speed`]; out.U6 = [both("pictures") >= 40, `${O.pictures} and ${A.pictures} a second`]; out.U7 = [Math.max(O.longest, A.longest) < 100, `${O.longest} and ${A.longest} ms at the most`]; } if (R.large) out.U2 = [R.large.speed >= 0.97, `${R.large.speed} of real speed`]; if (own && own.opens !== null) out.U3 = [own.opens <= 7, `${own.opens} ms a step`];
    if (R.roaming) out.U4 = [R.roaming.speed >= 0.6, `${R.roaming.speed} of real speed`]; if (R.roaming && R.hearing) out.U5 = [R.hearing.speed >= 1.1 * R.roaming.speed, `${R.hearing.speed} against ${R.roaming.speed}`]; if (checks) out.U8 = [checks.every((c) => c.held), checks.map((c) => `${c.name} ${c.held ? "holds" : "DOES NOT"}`).join(", ")]; out.U9 = [errors.length === 0, errors.length ? errors.join(" | ").slice(0, 300) : "none"]; return out;
}
{
    // two steps every 20 ms, the second with a picture: 11 or 12 ms for the card, 14 with the picture, so the one overlaps the other; the tenth picture comes 60 ms late, and the last step is never answered
    const marks = [], asks = []; for (let i = 0, t = 1000; i < 20; i++, t += i === 10 ? 80 : 20) { asks.push([t + 3, t + (i < 8 ? 15 : 14), false], [t + 8, i === 19 ? 0 : t + 22, true]); marks.push([t + 9, 40 + 2 * i]); } const r = read({ marks, asks }), none = read({ marks: [], asks: [] }), R = (speed, more) => ({ steps: 800, speed, pictures: 41, card: 3, longest: 20, ...more });
    ok("!! it reads the speed, the pictures, the longest wait between two and the card's time, with steps that overlap", r.steps === 38 && r.speed === +(0.38 / 0.44).toFixed(3) && r.pictures === +(18 / 0.42).toFixed(1) && r.cardPlain === 11 && r.cardPicture === 14 && r.card === 12 && r.longest === 80 && none.speed === 0 && none.card === null && none.pictures === 0, JSON.stringify(r)); REPORT.table("the reader on forty steps made by hand (not a measurement)", ["reading", "value"], Object.entries(r), "two steps every 20 ms, the tenth picture 60 ms late");
    const w = worked(new Map([["(idle) :0", 500], ["a", 100], ["(garbage collector)", 60], ["b", 240], ["(root)", 9]]), 100); ok("!! the page's own work is all it did but wait", w.all === 4 && w.l.map((x) => x[0]).join() === "b,a,(garbage collector)" && worked(new Map(), 0).all === null, JSON.stringify(w));
    const all = { opens: R(0.98), again: R(0.96), large: R(0.97), roaming: R(0.6), hearing: R(0.66) }, s = score(all, { opens: 7 }, CHECKS.map((name) => ({ name, held: true })), []), bad = score({ opens: R(0.97, { pictures: 38, longest: 20 }), again: R(0.96, { longest: 100 }), large: R(0.969), roaming: R(0.59), hearing: R(0.64) }, { opens: 7.01 }, [{ name: "x", held: true }, { name: "y", held: false }], ["lost"]), ids = ["U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8", "U9"];
    ok("!! and holds each forecast to its own words", ids.every((k) => s[k] && s[k][0] === true) && ids.every((k) => bad[k] && bad[k][0] === false) && Object.keys(score({ ...all, again: R(1, { steps: 99 }) }, null, null, [])).sort().join() === "U2,U4,U5,U9", JSON.stringify([s, bad]).slice(0, 300));
}
if (!asked(ENG, process.env)) { REPORT.skip("the rain garden on a card", "only a job that asks for it by name opens the page; its readings are in the job's report and in section 23.6 of brain/FLY_RAIN_WORLD_WIP.md"); say("THE PAGE IS NOT OPENED: this is not a job that asks for it (SWEK_GARDEN_RUN=1 runs it here)"); end(); }

const soft = process.env.SWEK_GARDEN_SOFT === "1", { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { ok("there is a browser to draw with", false, skip); end(); }
fs.mkdirSync(OUT, { recursive: true });
head("3. THE CARD");
const pair = hardwareArgsFor(process.platform), LADDER = soft ? [(await import("./presentArgs.mjs")).PRESENT_ARGS] : [[...pair, "--ignore-gpu-blocklist"], pair, ["--enable-unsafe-webgpu", "--ignore-gpu-blocklist"], ["--enable-unsafe-webgpu", "--use-angle=d3d11", "--disable-gpu-sandbox"], ["--enable-unsafe-webgpu", "--enable-features=Vulkan"]], WIDE = soft ? { width: 480, height: 300 } : { width: 1280, height: 800 }, LARGE = soft ? { width: 640, height: 400 } : { width: 1920, height: 1080 }, errors = [];
const bridge = await startBridge(ENG); let browser = null, page = null, args = null, card = null;
/** What the page is watched by: it is told nothing of it. `rainGarden` is set at the end of each turn that has something to show. */
const watch = () => {
    const G = (window.__garden = { on: false, marks: [], asks: [] }), now = () => performance.now(); let painted = false, told = null, mine = null;
    Object.defineProperty(window, "rainGarden", { configurable: true, get: () => told, set(v) { told = v; if (G.on) G.marks.push([now(), v.steps]); } });
    if (!window.GPUQueue) return; const submit = GPUQueue.prototype.submit, map = GPUBuffer.prototype.mapAsync, get = GPUCanvasContext.prototype.getCurrentTexture;
    GPUCanvasContext.prototype.getCurrentTexture = function () { painted = true; return get.call(this); };
    GPUQueue.prototype.submit = function (l) { mine = [now(), 0, painted]; painted = false; if (G.on) G.asks.push(mine); return submit.call(this, l); };
    GPUBuffer.prototype.mapAsync = function (...a) { const m = mine, p = map.apply(this, a); mine = null; if (m) p.then(() => { m[1] = now(); }, () => {}); return p; };
};
for (const rung of LADDER) {
    try {
        browser = await chromium.launch({ executablePath: HEADLESS_SHELL, args: [...rung] }); page = await (await browser.newContext({ viewport: WIDE })).newPage(); page.on("pageerror", (e) => errors.push("page: " + first(e))); await page.addInitScript(watch); await page.goto(bridge.base + "/rain-garden.html", { waitUntil: "domcontentloaded", timeout: 60000 });
        await page.waitForFunction(() => (window.rainGarden && window.rainGarden.steps >= 20) || document.getElementById("stop").textContent, null, { timeout: 90000, polling: 200 }); const got = await page.evaluate(() => ({ why: document.getElementById("stop").textContent, card: window.rainGarden && window.rainGarden.adapter })), name = got.card ? Object.values(got.card).filter((x) => typeof x === "string" && x).join(" ") : "";
        say(`${rung.join(" ")}: ${got.why || name || "no name"}`); if (!got.why && got.card && (soft || !SOFTWARE_HINTS.test(name))) { args = rung; card = name; break; }
    } catch (e) { say(`${rung.join(" ")}: ${first(e)}`); }
    await browser?.close().catch(() => {}); browser = null; errors.length = 0;
}
ok("!! a real card draws the garden, not the processor", !!args, (card || "none") + (soft ? " -- a rehearsal" : "")); if (!args) { await bridge.stop(); end(); }
const R = {}, raw = {}, report = { register: "brain/FLY_RAIN_WORLD_WIP.md section 23", soft, card, args, browser: browser.version(), cpu: `${os.cpus()[0]?.model || "?"} x ${os.cpus().length}`, platform: process.platform, readings: R, turns: raw }; say(`${report.cpu}, Chromium ${report.browser}`);
const keep = () => fs.writeFileSync(path.join(OUT, "garden-card.json"), JSON.stringify(report)), pause = (ms) => new Promise((r) => setTimeout(r, ms)), stopped = async () => { const why = await page.evaluate(() => document.getElementById("stop").textContent); if (why && !errors.includes("the page: " + why)) errors.push("the page: " + why); return !!why; };

head("4. THE SPEED");
const put = (id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); if (e.type === "checkbox") { if (e.checked !== v) e.click(); } else { e.value = String(v); e.oninput(); } }, [id, v]);
const time = async (name, on, off) => {
    if (on) await on(); await pause(soft ? 1000 : 4000); await page.evaluate(() => { const g = window.__garden; g.marks = []; g.asks = []; g.on = true; }); if (soft) await page.waitForFunction(() => window.__garden.marks.length >= 4, null, { timeout: 40000, polling: 200 }).catch(() => {}); else await pause(8000); const seen = await page.evaluate(() => { const g = window.__garden; g.on = false; return { marks: g.marks, asks: g.asks }; }), c = await page.evaluate(() => { const o = document.getElementById("out"); return [o.width, o.height, document.getElementById("rate").textContent, window.rainGarden.ahead]; });
    R[name] = { ...read(seen), canvas: c.slice(0, 2), ahead: c[3] }; const t0 = seen.marks[0]?.[0] || 0; raw[name] = { marks: seen.marks.map(([t, k]) => [+(t - t0).toFixed(2), k]), asks: seen.asks.map(([a, b, p]) => [+(a - t0).toFixed(2), b ? +(b - t0).toFixed(2) : 0, +p]) }; const r = R[name];
    say(`${name.padEnd(10)} ${String(r.speed).padEnd(5)} of real speed, ${r.pictures} pictures a second of ${c[0]} x ${c[1]}; a step has the card for ${r.card} ms (${r.cardPlain} without a picture, ${r.cardPicture} with one); the longest wait ${r.longest} ms; ${r.ahead} steps' birch worked out ahead`); keep(); if (off) await off(); return !await stopped();
};
const plain = [["no rain", () => put("rain", 0), () => put("rain", 25)], ["no birch", () => put("tree", false), () => put("tree", true)], ["no clouds", () => put("cover", 0), () => put("cover", 70)], ["no pond", () => put("pond", false), () => put("pond", true)], ["left shut", () => put("left", false), () => put("left", true)]];
let going = await time("opens"); await page.screenshot({ path: path.join(OUT, "garden.png") }).catch((e) => say("no picture: " + first(e)));
if (going) going = await time("large", () => page.setViewportSize(LARGE), () => page.setViewportSize(WIDE)); for (const [n, on, off] of soft ? plain.slice(1, 2) : plain) if (going) going = await time(n, on, off);
const roam = async () => { await put("roam", true); await page.waitForFunction(() => window.rainGarden.roam || document.getElementById("stop").textContent, null, { timeout: 60000 }).catch(() => errors.push("the trained fly did not come")); }, home = () => put("roam", false), hear = (on) => page.evaluate((on) => history.replaceState(null, "", on ? "?hear" : location.pathname), on);
if (going) going = await time("roaming", roam, async () => { await page.screenshot({ path: path.join(OUT, "garden-roaming.png") }).catch(() => {}); await home(); }); if (going) going = await time("hearing", async () => { await hear(true); await roam(); }, async () => { await home(); await hear(false); }); if (going) going = await time("again");

head("5. WHERE THE PAGE'S OWN TIME GOES");
const own = { opens: null, roaming: null };
if (going) {
    const cdp = await page.context().newCDPSession(page); await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 200 }); report.profile = {};
    for (const name of ["opens", "roaming"]) {
        if (name === "roaming") { await roam(); await pause(soft ? 500 : 3000); } const k0 = await page.evaluate(() => window.rainGarden.steps); await cdp.send("Profiler.start"); await pause(5000); const { profile } = await cdp.send("Profiler.stop"), steps = (await page.evaluate(() => window.rainGarden.steps)) - k0, by = new Map(), node = new Map(profile.nodes.map((n) => [n.id, n]));
        profile.samples.forEach((id, i) => { const f = node.get(id).callFrame, name = `${f.functionName || "(no name)"} ${f.url.split("/").slice(3).join("/").split("?")[0]}:${f.lineNumber + 1}`; by.set(name, (by.get(name) || 0) + (profile.timeDeltas[i] || 0) / 1000); });
        const w = worked(by, steps); own[name] = w.all; report.profile[name] = { steps, all: w.all, ms: w.l.slice(0, 40).map(([n, ms]) => [n, +ms.toFixed(3)]) }; say(`${name}: ${w.all} ms of the page's own work a step, over ${steps} steps`); for (const [n, ms] of w.l.slice(0, 14)) say(`${ms.toFixed(2).padStart(6)} ms a step   ${n}`); keep();
    }
    await home();
    await page.evaluate(() => document.getElementById("pause").click()); await pause(300); const empty = await page.evaluate(async () => { const d = await (await navigator.gpu.requestAdapter()).requestDevice(), a = d.createBuffer({ size: 16, usage: GPUBufferUsage.COPY_SRC }), b = d.createBuffer({ size: 16, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), out = []; for (let i = 0; i < 200; i++) { const t = performance.now(), e = d.createCommandEncoder(); e.copyBufferToBuffer(a, 0, b, 0, 16); d.queue.submit([e.finish()]); await b.mapAsync(GPUMapMode.READ); out.push(performance.now() - t); b.unmap(); } d.destroy(); return out; });
    report.empty = { median: r2(mid(empty)), most: r2(Math.max(...empty)) }; say(`an empty question to the card takes ${report.empty.median} ms there and back, ${report.empty.most} at the most`); await stopped();
}
await browser.close().catch(() => {}); await bridge.stop(); ok("no error, of the page or of the card", errors.length === 0, errors.join(" | ").slice(0, 400));

head("6. WHAT THE CARD DRAWS, AGAINST THE ANSWER KEY");
const LOG = path.join(OUT, "garden-adapters.jsonl"), checks = []; fs.rmSync(LOG, { force: true });
for (const name of soft ? CHECKS.slice(0, 1) : CHECKS) {
    const t = Date.now(), r = spawnSync(process.execPath, [path.join("tools", "ship", `${name}-selfcheck.mjs`)], { cwd: ENG, encoding: "utf8", timeout: 300000, maxBuffer: 1e8, env: { ...process.env, SWEK_LAUNCH_ARGS: args.join(" "), SWEK_ADAPTER_LOG: LOG } }), said = String(r.stdout || "") + String(r.stderr || ""), red = said.split("\n").filter((l) => /^\s*FAIL\b/.test(l)).map((l) => l.trim().slice(0, 500)), skipped = /^\s*SKIP/m.test(said);
    checks.push({ name, held: r.status === 0 && !skipped, s: +((Date.now() - t) / 1000).toFixed(1), red, skipped, tail: r.status === 0 ? "" : said.slice(-1500) }); ok(`${name} holds on this card`, r.status === 0 && !skipped, `${((Date.now() - t) / 1000).toFixed(0)} s${skipped ? ", SKIPPED" : ""}${red.length ? "   " + red.join(" || ").slice(0, 900) : r.status === 0 ? "" : "   " + said.slice(-300).replace(/\s+/g, " ")}`);
}
const ran = fs.existsSync(LOG) ? [...new Set(fs.readFileSync(LOG, "utf8").trim().split("\n").map((l) => { try { const j = JSON.parse(l); return `${j.adapter && [j.adapter.vendor, j.adapter.architecture].filter(Boolean).join(" ")}${j.software ? " (software)" : ""}`; } catch (e) { return "?"; } }))] : []; ok("!! and they ran on it, not on the processor", soft || (ran.length === 1 && !/software|undefined|\?/.test(ran[0])), ran.join(", "));

head("7. THE FORECASTS OF SECTION 23.3");
report.checks = checks; report.score = score(R, own, checks, errors, soft ? 2 : 100); for (const id of ["U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8", "U9"]) { const f = report.score[id]; REPORT.note(`${id} ${!f ? "NOT READ" : (f[0] ? "HELD " : "MISSED ") + f[1]}`); say(`${id} ${!f ? "NOT READ" : (f[0] ? "HELD     " : "MISSED   ") + f[1]}`); } REPORT.table("the garden on this card, setting by setting", ["setting", "of real speed", "pictures a second", "ms a step has the card", "the longest wait between two pictures, ms"], Object.entries(R).map(([k, r]) => [k, r.speed, r.pictures, r.card, r.longest]), card); REPORT.table("the page's own work, ms a step", ["setting", "ms"], Object.entries(own), card); keep(); end();
