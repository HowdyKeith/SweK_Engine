#!/usr/bin/env node
// WebGLEngine/tools/ship/gardenCardRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// THE RAIN GARDEN ON A REAL GRAPHICS CARD: how fast rain-garden.html runs there, where the time goes, and whether the card draws what the answer key says. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 21, whose settings,
// readings and forecasts these are. The page is opened as it is. What is written down is when it begins a turn (an animation frame), when it hands work to the card, when the answer is there, and when the turn ends.
//
// IT STAYS OUT OF AN ORDINARY SWEEP: about eight minutes with the card to itself, in the checkout of a peer job that asks for it by name, or with SWEK_GARDEN_RUN=1. Anywhere else it holds sections 1 and 2, which need no browser.
// SWEK_GARDEN_SOFT=1 rehearses it, small, on a software renderer, where the readings mean nothing. The numbers go to rig-out/garden-card.json, with two pictures of the page.
//
// Broken on copies, 2026-12-27: 16 faults in the register, the rule, the reader and the scoring, one at a time, 16 caught, the untouched copy clean. "One check of the picture that holds is enough" was not seen at first, as the made-up record had
// one check alone; it has one that holds and one that does not now.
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
const note = fs.readFileSync(path.join(ENG, "brain/FLY_RAIN_WORLD_WIP.md"), "utf8").replace(/\r\n/g, "\n"), from21 = note.indexOf("\n## 21. "), cut = note.indexOf("\n### 21.5", from21), register = note.slice(from21, cut < 0 ? undefined : cut).trimEnd();
ok("the register (section 21, before its score) is as it was committed", crypto.createHash("sha256").update(register).digest("hex") === "fc2a06e6f2e21b210458b08c7ff8b9336594a0d3c2e63f6997932dc4ff01eee7");
const asked = (dir, env) => env.SWEK_GARDEN_RUN === "1" || /(^|[\\/])swek-peerjob-gate-gardencardrun-/i.test(dir);
ok("it opens the page in a job that asks for it by name and nowhere else", asked("C:\\T\\swek-peerjob-gate-gardencardrun-0c998467-x\\WebGLEngine", {}) && !asked("C:\\T\\swek-peerjob-verify-0c998467-x\\WebGLEngine", {}) && !asked("/home/u/SweK_Engine/WebGLEngine", {}) && asked("/x", { SWEK_GARDEN_RUN: "1" }));

head("2. THE READER, ON TURNS MADE BY HAND");
const mid = (a, q = 0.5) => (a.length ? a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))] : null), r2 = (x) => (x === null ? null : +x.toFixed(2));
/** turns: [{ a, z, asks: [[handed to the card, answered, with a picture], ...] }, ...], ms, in order; a turn without a step is not in it -> the readings of section 21.1. */
function read(turns) {
    const n = turns.length, span = n > 1 ? (turns[n - 1].a - turns[0].a) / 1000 : 0, steps = turns.slice(0, -1).reduce((s, t) => s + t.asks.length, 0), waits = turns.flatMap((t) => t.asks.map(([a, b]) => b - a)), gaps = turns.slice(1).map((t, i) => t.z - turns[i].z);
    return { turns: n, steps, speed: span ? +((steps * STEP) / span).toFixed(3) : 0, pictures: span ? +((n - 1) / span).toFixed(1) : 0, own: r2(mid(turns.map((t) => (t.z - t.a - t.asks.reduce((s, [a, b]) => s + b - a, 0)) / t.asks.length))), card: r2(mid(waits)), cardPicture: r2(mid(turns.flatMap((t) => t.asks.filter((q) => q[2]).map(([a, b]) => b - a)))), cardPlain: r2(mid(turns.flatMap((t) => t.asks.filter((q) => !q[2]).map(([a, b]) => b - a)))), longest: r2(gaps.length ? Math.max(...gaps) : null) };
}
/** Section 21.2's forecasts, from the readings: { id: [held, what came out] }. A setting of which fewer than `least` turns were seen was not read, and what needs it is not told. */
function score(all, checks, errors, least = 20) {
    const R = Object.fromEntries(Object.entries(all).filter(([, r]) => r && r.turns >= least)), O = R.opens, A = R.again, out = {}, own = O && A ? (O.own + A.own) / 2 : null, off = { rain: R["no rain"], birch: R["no birch"], clouds: R["no clouds"], pond: R["no pond"] };
    if (O) { out.T1 = [O.speed >= 0.97, `${O.speed} of real speed`]; out.T3 = [O.card < O.own, `${O.card} ms for the card, ${O.own} ms of its own`]; out.T8 = [O.longest < 50, `${O.longest} ms at the most`]; } if (R.large) out.T2 = [R.large.speed >= 0.97, `${R.large.speed} of real speed`];
    if (own !== null && Object.values(off).every(Boolean)) { const saves = Object.entries(off).map(([k, r]) => [k, own - r.own]).sort((a, b) => b[1] - a[1]); out.T4 = [saves[0][0] === "birch", saves.map(([k, s]) => `${k} ${s.toFixed(2)}`).join(", ") + ` ms a step; one setting differs from itself by ${Math.abs(O.own - A.own).toFixed(2)}`]; }
    if (own !== null && R.roaming) out.T5 = [R.roaming.own <= 1.1 * own, `${R.roaming.own} against ${own.toFixed(2)} ms`]; if (checks) out.T6 = [checks.every((c) => c.held), checks.map((c) => `${c.name} ${c.held ? "holds" : "DOES NOT"}`).join(", ")]; out.T7 = [errors.length === 0, errors.length ? errors.join(" | ").slice(0, 300) : "none"]; return out;
}
{
    // 20 ms a turn of two steps: 3 ms before the first asking, 2 ms for the card, 3 ms, 4 ms for the card with a picture, 1 ms after: 3.5 ms a step of its own. The tenth comes 60 ms late.
    const turns = []; for (let i = 0, t = 1000; i < 20; i++, t += i === 10 ? 80 : 20) turns.push({ a: t, z: t + 13, asks: [[t + 3, t + 5, false], [t + 8, t + 12, true]] }); const r = read(turns), R = (own, more) => ({ turns: 300, speed: 0.98, own, card: 3, longest: 20, ...more });
    ok("!! it reads the speed, the page's own time and the card's, with and without a picture, and the longest wait", r.steps === 38 && r.speed === +(0.38 / 0.44).toFixed(3) && r.pictures === +(19 / 0.44).toFixed(1) && r.own === 3.5 && r.cardPlain === 2 && r.cardPicture === 4 && r.longest === 80 && read([]).speed === 0, JSON.stringify(r)); REPORT.table("the reader on twenty turns made by hand (not a measurement)", ["reading", "value"], Object.entries(r), "20 ms a turn of two steps, the tenth 60 ms late");
    const all = { opens: R(8), again: R(7), large: R(8, { speed: 0.9 }), "no rain": R(7), "no birch": R(5), "no clouds": R(7), "no pond": R(6.5), roaming: R(8.2) }, s = score(all, CHECKS.map((name) => ({ name, held: true })), []), w = score({ ...all, "no pond": R(4), roaming: R(8.3), opens: R(8, { card: 9, longest: 50, speed: 0.969 }) }, [{ name: "x", held: true }, { name: "y", held: false }], ["lost"]);
    ok("!! and holds each forecast to its own words", JSON.stringify(Object.entries(s).map(([k, v]) => [k, v[0]]).sort()) === JSON.stringify([["T1", true], ["T2", false], ["T3", true], ["T4", true], ["T5", true], ["T6", true], ["T7", true], ["T8", true]]) && Object.values(w).every((v) => v[0] === false) && Object.keys(w).length === 8 && Object.keys(score({ ...all, opens: R(8, { turns: 19 }) }, null, [])).sort().join() === "T2,T7", JSON.stringify([s, w]).slice(0, 300));
}
if (!asked(ENG, process.env)) { REPORT.skip("the rain garden on a card", "only a job that asks for it by name opens the page; its readings are in the job's report and in section 21.5 of brain/FLY_RAIN_WORLD_WIP.md"); say("THE PAGE IS NOT OPENED: this is not a job that asks for it (SWEK_GARDEN_RUN=1 runs it here)"); end(); }

const soft = process.env.SWEK_GARDEN_SOFT === "1", { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { ok("there is a browser to draw with", false, skip); end(); }
fs.mkdirSync(OUT, { recursive: true });
head("3. THE CARD");
const pair = hardwareArgsFor(process.platform), LADDER = soft ? [(await import("./presentArgs.mjs")).PRESENT_ARGS] : [[...pair, "--ignore-gpu-blocklist"], pair, ["--enable-unsafe-webgpu", "--ignore-gpu-blocklist"], ["--enable-unsafe-webgpu", "--use-angle=d3d11", "--disable-gpu-sandbox"], ["--enable-unsafe-webgpu", "--enable-features=Vulkan"]], WIDE = soft ? { width: 480, height: 300 } : { width: 1280, height: 800 }, LARGE = soft ? { width: 640, height: 400 } : { width: 1920, height: 1080 }, errors = [];
const bridge = await startBridge(ENG); let browser = null, page = null, args = null, card = null;
/** What the page is watched by: it is told nothing of it. `rainGarden` is set at the end of each turn that took a step. */
const watch = () => {
    const G = (window.__garden = { on: false, turns: [] }), raf = window.requestAnimationFrame.bind(window), now = () => performance.now(); let turn = null, painted = false, told = null;
    window.requestAnimationFrame = (f) => raf((t) => { const a = now(), fresh = { a, z: 0, asks: [] }; if (!turn) turn = fresh; f(t); if (turn === fresh && !fresh.asks.length) setTimeout(() => { if (turn === fresh && !fresh.asks.length) turn = null; }, 0); });
    Object.defineProperty(window, "rainGarden", { configurable: true, get: () => told, set(v) { told = v; if (turn) { turn.z = now(); if (G.on && turn.asks.length && turn.asks.every((q) => q[1])) G.turns.push(turn); } turn = null; } });
    if (!window.GPUQueue) return; const submit = GPUQueue.prototype.submit, map = GPUBuffer.prototype.mapAsync, get = GPUCanvasContext.prototype.getCurrentTexture;
    GPUCanvasContext.prototype.getCurrentTexture = function () { painted = true; return get.call(this); };
    GPUQueue.prototype.submit = function (l) { if (turn) turn.asks.push([now(), 0, painted]); painted = false; return submit.call(this, l); };
    GPUBuffer.prototype.mapAsync = function (...a) { const mine = turn && turn.asks[turn.asks.length - 1], p = map.apply(this, a); if (mine) p.then(() => { mine[1] = now(); }, () => {}); return p; };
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
const R = {}, raw = {}, report = { register: "brain/FLY_RAIN_WORLD_WIP.md section 21", soft, card, args, browser: browser.version(), cpu: `${os.cpus()[0]?.model || "?"} x ${os.cpus().length}`, platform: process.platform, readings: R, turns: raw }; say(`${report.cpu}, Chromium ${report.browser}`);
const keep = () => fs.writeFileSync(path.join(OUT, "garden-card.json"), JSON.stringify(report)), pause = (ms) => new Promise((r) => setTimeout(r, ms)), stopped = async () => { const why = await page.evaluate(() => document.getElementById("stop").textContent); if (why && !errors.includes("the page: " + why)) errors.push("the page: " + why); return !!why; };

head("4. THE SPEED");
const put = (id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); if (e.type === "checkbox") { if (e.checked !== v) e.click(); } else { e.value = String(v); e.oninput(); } }, [id, v]);
const time = async (name, on, off) => {
    if (on) await on(); await pause(soft ? 1000 : 4000); await page.evaluate(() => { window.__garden.turns = []; window.__garden.on = true; }); if (soft) await page.waitForFunction(() => window.__garden.turns.length >= 3, null, { timeout: 30000, polling: 200 }).catch(() => {}); else await pause(8000); const turns = await page.evaluate(() => { window.__garden.on = false; return window.__garden.turns; }), c = await page.evaluate(() => { const o = document.getElementById("out"); return [o.width, o.height, document.getElementById("rate").textContent]; });
    R[name] = { ...read(turns), canvas: c.slice(0, 2) }; raw[name] = turns.map((t) => [t.a, t.z, ...t.asks.flat().map(Number)].map((x) => +(x - turns[0].a * (x > 1)).toFixed(2))); const r = R[name];
    say(`${name.padEnd(10)} ${String(r.speed).padEnd(5)} of real speed, ${r.pictures} pictures a second of ${c[0]} x ${c[1]}; a step: ${r.own} ms of its own, ${r.card} for the card (${r.cardPlain} without a picture, ${r.cardPicture} with one); the longest wait ${r.longest} ms`); keep(); if (off) await off(); return !await stopped();
};
const plain = [["no rain", () => put("rain", 0), () => put("rain", 25)], ["no birch", () => put("tree", false), () => put("tree", true)], ["no clouds", () => put("cover", 0), () => put("cover", 70)], ["no pond", () => put("pond", false), () => put("pond", true)], ["left shut", () => put("left", false), () => put("left", true)]];
let going = await time("opens"); await page.screenshot({ path: path.join(OUT, "garden.png") }).catch((e) => say("no picture: " + first(e)));
if (going) going = await time("large", () => page.setViewportSize(LARGE), () => page.setViewportSize(WIDE)); for (const [n, on, off] of soft ? plain.slice(1, 2) : plain) if (going) going = await time(n, on, off);
if (going) going = await time("roaming", async () => { await put("roam", true); await page.waitForFunction(() => window.rainGarden.roam || document.getElementById("stop").textContent, null, { timeout: 60000 }).catch(() => errors.push("the trained fly did not come")); }, async () => { await page.screenshot({ path: path.join(OUT, "garden-roaming.png") }).catch(() => {}); await put("roam", false); }); if (going) going = await time("again");

head("5. WHERE THE PAGE'S OWN TIME GOES");
if (going) {
    const cdp = await page.context().newCDPSession(page); await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 200 }); const k0 = await page.evaluate(() => window.rainGarden.steps); await cdp.send("Profiler.start"); await pause(5000); const { profile } = await cdp.send("Profiler.stop"), steps = (await page.evaluate(() => window.rainGarden.steps)) - k0, by = new Map(), node = new Map(profile.nodes.map((n) => [n.id, n]));
    profile.samples.forEach((id, i) => { const f = node.get(id).callFrame, name = f.functionName ? `${f.functionName} ${f.url.split("/").slice(3).join("/").split("?")[0]}:${f.lineNumber + 1}` : `(no name) ${f.url.split("/").slice(3).join("/").split("?")[0]}:${f.lineNumber + 1}`; by.set(name, (by.get(name) || 0) + (profile.timeDeltas[i] || 0) / 1000); });
    const l = [...by].sort((a, b) => b[1] - a[1]); report.profile = { steps, ms: l.slice(0, 40).map(([n, ms]) => [n, +(ms / steps).toFixed(3)]) }; for (const [n, ms] of l.slice(0, 16)) say(`${(ms / steps).toFixed(2).padStart(6)} ms a step   ${n}`); keep();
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

head("7. THE FORECASTS OF SECTION 21.2");
report.checks = checks; report.score = score(R, checks, errors, soft ? 2 : 20); for (const id of ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8"]) { const f = report.score[id]; REPORT.note(`${id} ${!f ? "NOT READ" : (f[0] ? "HELD " : "MISSED ") + f[1]}`); say(`${id} ${!f ? "NOT READ" : (f[0] ? "HELD     " : "MISSED   ") + f[1]}`); } REPORT.table("the garden on this card, setting by setting", ["setting", "of real speed", "pictures a second", "a step: the page's own ms", "a step: ms for the card", "the longest wait, ms"], Object.entries(R).map(([k, r]) => [k, r.speed, r.pictures, r.own, r.card, r.longest]), card); keep(); end();
