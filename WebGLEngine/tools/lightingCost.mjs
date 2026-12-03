#!/usr/bin/env node
// WebGLEngine/tools/lightingCost.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT THE NEW LIGHTING COSTS ON A REAL GRAPHICS CARD. Every picture check of render/clusteredLights.mjs and render/volumetricFog.mjs ran on SwiftShader, a CPU rasteriser:
// right pictures, but no idea of the cost. Keith (2026-11-27): "lets do 1 through 6" -- 3 being "time the new lighting on your rig". This loads each page in Chrome on the
// GPU (tools/ship/webgpuHarness.mjs HARDWARE_ARGS, or SWEK_LAUNCH_ARGS), at 1920 x 1080, holds the lights still, lets each page settle, and reads what the CARD spent on
// each pass by its own clock:
//   WebGL2  lights-demo.html        EXT_disjoint_timer_query_webgl2 through render/gpuTimerAuto.js (labels shadows, lit, fog, and the rest)
//   WebGPU  lights-gpu.html, flight-gpu.html            timestamp queries through render/gpuTimer.mjs (labels shadows, lit or scene, fog)
//   WebGL2  ocean-default.html (?lights=1)              its own render/gpuTimerGL.mjs (labels shadows, water, buoys, fog)
// each in its variants (CONFIGS below): the plain lighting, soft shadows, fog without shadows in it, fog with the moon's or sun's shafts, fog with the spot lights' beams.
// Then THE COST OF EACH FEATURE is the variant's total less the variant it adds to (costOf), and the page's frame interval says whether the frame kept up.
//
//   node tools/lightingCost.mjs [--out FILE] [--only SUBSTRING] [--seconds 4] [--size 1920x1080] [--allow-software]
//
// It writes ONE JSON report (by default render/lighting-cost-<box>-<UTC stamp>.json; never overwrites) and prints a table. A software adapter or renderer is refused --
// its times are a CPU's -- unless --allow-software (the gate's), and then the report says first that it measures no graphics card.
// Held by tools/ship/lightingCost-selfcheck.mjs. The rig's commands: docs/RIG_RUNS_2026-11-27.md, and docs/RIG_RUNS_2026-11-28.md (the rerun with gpu.half).
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Every page variant timed: { id, page, query, backend, base (the id it adds to, for costOf), feature }. 
 *  (2026-11-30, read off the Intel box's gl.half run) EVERY FOG ROW NAMES ITS RESOLUTION: the plain ones &fogres=full, the half ones &fogres=half. Since
 *  2026-11-29 a fog page picks half by itself on an integrated GPU, so on the Intel UHD 620 the rows that asked for nothing were half too -- gpu.beams carried a
 *  "fog upsample" label, and gl.half against gl.beams compared half with half (95 ms against 81: run-to-run, not a saving). Each row also reports the resolution the
 *  page says it used (fogResolution), and a row whose page used another than it asked for is marked. */
export const CONFIGS = Object.freeze([
    { id: "gl.lit", page: "lights-demo.html", query: "", backend: "webgl2", base: null, feature: "clustered lights, shadow atlas, sun cascades, cookie" },
    { id: "gl.soft", page: "lights-demo.html", query: "&soft=1", backend: "webgl2", base: "gl.lit", feature: "soft shadows (PCSS, 16 + 16 taps)" },
    { id: "gl.fog", page: "lights-demo.html", query: "&fog=1&shafts=0&fogres=full", backend: "webgl2", base: "gl.lit", feature: "fog, no shadows in it (48 steps)" },
    { id: "gl.shafts", page: "lights-demo.html", query: "&fog=1&spots=0&fogres=full", backend: "webgl2", base: "gl.fog", feature: "the moon's shafts (a cascade lookup a step)" },
    { id: "gl.beams", page: "lights-demo.html", query: "&fog=1&fogres=full", backend: "webgl2", base: "gl.shafts", feature: "two spot lights' beams (each a lookup a step)" },
    { id: "gl.half", page: "lights-demo.html", query: "&fog=1&fogres=half", backend: "webgl2", base: "gl.beams", feature: "the same fog at HALF resolution on WebGL2 (2026-11-29; x base under 1: the saving)" },
    { id: "gpu.lit", page: "lights-gpu.html", query: "", backend: "webgpu", base: null, feature: "clustered lights, shadow atlas, sun cascades, cookie" },
    { id: "gpu.soft", page: "lights-gpu.html", query: "&soft=1", backend: "webgpu", base: "gpu.lit", feature: "soft shadows (PCSS, 16 + 16 taps)" },
    { id: "gpu.fog", page: "lights-gpu.html", query: "&fog=1&shafts=0&fogres=full", backend: "webgpu", base: "gpu.lit", feature: "fog, no shadows in it (48 steps)" },
    { id: "gpu.shafts", page: "lights-gpu.html", query: "&fog=1&spots=0&fogres=full", backend: "webgpu", base: "gpu.fog", feature: "the moon's shafts (a cascade lookup a step)" },
    { id: "gpu.beams", page: "lights-gpu.html", query: "&fog=1&fogres=full", backend: "webgpu", base: "gpu.shafts", feature: "two spot lights' beams (each a lookup a step)" },
    { id: "gpu.half", page: "lights-gpu.html", query: "&fog=1&fogres=half", backend: "webgpu", base: "gpu.beams", feature: "the same fog, shafts and beams marched at HALF resolution, upsampled by depth (x base under 1: the saving)" },
    { id: "flight.lit", page: "flight-gpu.html", query: "&lights=1", backend: "webgpu", base: null, feature: "the flight page lit: shots and flashes as clustered lights, sun cascades" },
    { id: "flight.fog", page: "flight-gpu.html", query: "&lights=1&fog=1&shafts=0&fogres=full", backend: "webgpu", base: "flight.lit", feature: "its haze (16 steps)" },
    { id: "flight.shafts", page: "flight-gpu.html", query: "&lights=1&fog=1&glow=0&fogres=full", backend: "webgpu", base: "flight.fog", feature: "the sun's shafts between the ships" },
    { id: "flight.glow", page: "flight-gpu.html", query: "&lights=1&fog=1&fogres=full", backend: "webgpu", base: "flight.shafts", feature: "the flashes and shots glowing in the haze (up to 16 lights a step)" },
    { id: "flight.half", page: "flight-gpu.html", query: "&lights=1&fog=1&fogres=half", backend: "webgpu", base: "flight.glow", feature: "the same haze at HALF resolution (2026-12-02; x base under 1: the saving)" },
    { id: "sea.plain", page: "ocean-default.html", query: "", backend: "webgl2", base: null, feature: "the physics sea as it always was (one pass, no engine lighting)" },
    { id: "sea.lit", page: "ocean-default.html", query: "&lights=1", backend: "webgl2", base: "sea.plain", feature: "the sea lit: buoy lamps, three searchlights, sun cascades" },
    { id: "sea.fog", page: "ocean-default.html", query: "&lights=1&fog=1&shafts=0&fogres=full", backend: "webgl2", base: "sea.lit", feature: "sea-level haze (48 steps)" },
    { id: "sea.shafts", page: "ocean-default.html", query: "&lights=1&fog=1&beams=0&glow=0&fogres=full", backend: "webgl2", base: "sea.fog", feature: "the sun's shafts in it" },
    { id: "sea.beams", page: "ocean-default.html", query: "&lights=1&fog=1&glow=0&fogres=full", backend: "webgl2", base: "sea.shafts", feature: "the three searchlights' beams" },
    { id: "sea.glow", page: "ocean-default.html", query: "&lights=1&fog=1&fogres=full", backend: "webgl2", base: "sea.beams", feature: "the five lamps' halos" },
    { id: "sea.half", page: "ocean-default.html", query: "&lights=1&fog=1&fogres=half", backend: "webgl2", base: "sea.glow", feature: "the same haze at HALF resolution (2026-12-02; x base under 1: the saving)" },
]);
export const STATE_VAR = Object.freeze({ "lights-demo.html": "__lights", "lights-gpu.html": "__lightsGpu", "flight-gpu.html": "__flightLights", "ocean-default.html": "__ocean" });
export const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render|warp|software/i;

/** render/gpuTimerAuto.js's catch-all label: ONE query held open from one frame boundary to the next, outside the page's named passes. */
export const REST = "the rest";
/** A row's total on the card: the sum of its NAMED labels (ms). NOT "the rest" (2026-11-28, read off the GTX 1080's first report): that query runs from frame boundary to
 *  frame boundary, so on a card that finishes early it holds the wait for the screen -- every WebGL2 row of lights-demo.html summed to 16.6 to 16.9 ms, one refresh at
 *  60 Hz, and gl.soft "cost" -0.22 ms, gl.fog -0.40 ms: the rest shrank by what the passes grew. It is reported beside the total (restMs), never in it. */
export const totalOf = (labels) => (labels ? Object.entries(labels).filter(([k]) => k !== REST).reduce((s, [, v]) => s + v, 0) : null);
/** Each feature's cost: its row's total less its base row's (both measured), and the ratio. Pure. */
export function costOf(rows) {
    const by = new Map(rows.map((r) => [r.id, r]));
    return rows.map((r) => {
        const b = r.base ? by.get(r.base) : null, t = totalOf(r.gpu), tb = b ? totalOf(b.gpu) : null;
        return { id: r.id, feature: r.feature, totalMs: t, restMs: r.gpu && Number.isFinite(r.gpu[REST]) ? r.gpu[REST] : null, addsMs: t != null && tb != null ? t - tb : r.base ? null : t, overBase: t != null && tb ? t / tb : null, frameMs: r.frameMs };
    });
}
/** The table the run prints. Pure. */
export function tableLines(report) {
    const f = (v, d = 2) => (v == null || !Number.isFinite(v) ? "   --" : v.toFixed(d).padStart(7));
    const lines = [`${report.software ? "*** SOFTWARE RENDERER: THESE ARE A CPU'S TIMES, NOT A GRAPHICS CARD'S *** " : ""}${report.adapters.join(" | ")}`, `${"variant".padEnd(15)} ${"card ms".padStart(7)} ${"adds ms".padStart(7)} ${"x base".padStart(7)} ${"frame ms".padStart(8)} ${"rest ms".padStart(7)}  feature  (rest: between the named passes, the wait for the screen included -- not a cost)`];
    for (const c of report.costs) { const r = report.rows.find((x) => x.id === c.id) || {}; lines.push(`${c.id.padEnd(15)} ${f(c.totalMs)} ${f(c.addsMs)} ${f(c.overBase)} ${f(c.frameMs, 1).padStart(8)} ${f(c.restMs)}  ${c.feature}${r.error ? "  (" + r.error + ")" : !r.gpu ? "  (no card times: " + (r.timer || "no timer") + ")" : ""}`); }
    return lines;
}

function parse(argv) {
    const o = { out: null, only: null, seconds: 4, size: [1920, 1080], allowSoftware: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--out") o.out = argv[++i]; else if (a === "--only") o.only = argv[++i]; else if (a === "--seconds") o.seconds = Number(argv[++i]);
        else if (a === "--size") o.size = argv[++i].split("x").map(Number); else if (a === "--allow-software") o.allowSoftware = true;
        else throw new Error(`lightingCost: unknown argument ${a}`);
    }
    if (!(o.seconds > 0) || o.size.length !== 2 || !o.size.every((v) => v >= 64)) throw new Error("lightingCost: --seconds > 0, --size WxH of 64 or more");
    return o;
}

/** One variant in a fresh page: wait for it, let it settle `seconds`, read the card's times and the frame interval. */
async function timeOne(browser, port, c, { seconds, size }) {
    const page = await browser.newPage({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1 }), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const sv = STATE_VAR[c.page];
    try {
        await page.goto(`http://127.0.0.1:${port}/${c.page}?ease=0&t=3.5${c.query}`);
        await page.waitForFunction((v) => window[v] && (window[v].ready || window[v].error || (window[v].frames || 0) >= 3), sv, { timeout: 120000 });
        const r = await page.evaluate(async ({ v, ms }) => {
            const s = window[v]; if (s.error) return { error: String(s.error) };
            // 2026-11-27 (the publish merge) -- THE CARD'S TIMES ARE AVERAGED OVER THE SETTLE, NOT READ OFF ITS LAST FRAME. A page publishes one frame's pass
            // times (ocean-default's state.gpuTimes is the latest frame collected), so reading them once at the end measured a single frame: on SwiftShader the
            // lit sea's water pass read anywhere from 138 to 252 ms run to run, and a fog row "cost more than its base" or not by the frame it happened to land on.
            // Every distinct reading published during the settle is kept and each label is the mean of them; and a page that has published none when the settle
            // ends is waited on for up to 10 s more (the fullest sea variant had answered no timer query within 0.8 s on SwiftShader), then reported as it is.
            const g = window.__gpuTimerAuto, read = () => (s.gpuTimes ? s.gpuTimes : g && g.state === "on" ? (g.lastLabels || g.labels) : null), seen = [];
            // 2026-11-28 -- the auto timer's per-frame object (lastLabels, a new one each frame), not its smoothed `labels`: that one is ONE object updated in place,
            // so the "a new reading?" test above kept only the first sample -- and a first sample taken before the fog's first timed frame had no fog label (the
            // lightingCost gate's WebGL2 row red on one run in two)
            const sample = () => { const x = read(); if (x && x !== seen.at(-1)?.ref) seen.push({ ref: x, v: { ...x } }); };
            const f0 = s.frames, t0 = performance.now();
            await new Promise((res) => { const id = setInterval(sample, 25); setTimeout(() => { clearInterval(id); res(); }, ms); });
            const frames = s.frames - f0, dt = performance.now() - t0;
            // a reading with only "the rest" is a frame the page drew none of its named passes in (on SwiftShader the fullest variant draws a frame in some 400 ms, so a
            // 0.8 s settle can hold just such a one): wait, as for none at all, up to 10 s more for a frame with named passes, then average only over those (2026-11-28)
            const named = (x) => Object.keys(x.v).some((k) => k !== "the rest");
            for (let waited = 0; !seen.some(named) && waited < 10000; waited += 50) { await new Promise((res) => setTimeout(res, 50)); sample(); }
            if (seen.some(named)) for (let i = seen.length - 1; i >= 0; i--) if (!named(seen[i])) seen.splice(i, 1);
            const gl = document.querySelector("canvas")?.getContext("webgl2"), dbg = gl && gl.getExtension("WEBGL_debug_renderer_info");
            const glName = gl ? (dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) : null;
            const keys = [...new Set(seen.flatMap((x) => Object.keys(x.v)))];
            const gpu = seen.length ? Object.fromEntries(keys.map((k) => { const v = seen.map((x) => x.v[k]).filter((n) => typeof n === "number"); return [k, v.reduce((a, b) => a + b, 0) / v.length]; })) : null;
            return { gpu, samples: seen.length, timer: s.gpuTimer || (g ? g.state : "none"), adapter: s.adapter || glName, software: s.software ?? null, frameMs: frames > 0 ? dt / frames : null, frames, fogResolution: s.fogResolution ?? s.lit?.fogResolution ?? null };
        }, { v: sv, ms: seconds * 1000 });
        if (errors.length && !r.error) r.error = errors[0];
        const asked = /fogres=(half|full)/.exec(c.query)?.[1];
        if (asked && r.fogResolution && r.fogResolution !== asked && !r.error) r.error = `asked for fogres=${asked}, the page used ${r.fogResolution}`;
        return r;
    } catch (e) { return { error: e.message.split("\n")[0] }; }
    finally { await page.close(); }
}

export async function run(argv = process.argv.slice(2), { log = console.log } = {}) {
    const o = parse(argv), require = createRequire(path.join(ENG, "tools", "ship", "x.mjs"));
    const { resolvePlaywright, HEADLESS_SHELL } = await import(pathToFileURL(path.join(ENG, "tools", "ship", "playwrightResolve.mjs")).href);
    const { HARDWARE_ARGS } = await import(pathToFileURL(path.join(ENG, "tools", "ship", "webgpuHarness.mjs")).href);
    const { boxId } = await import(pathToFileURL(path.join(ENG, "tools", "ship", "hostScale.mjs")).href);
    const { chromium } = resolvePlaywright(require), args = process.env.SWEK_LAUNCH_ARGS ? process.env.SWEK_LAUNCH_ARGS.split(/\s+/).filter(Boolean) : [...HARDWARE_ARGS];
    const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".wasm": "application/wasm" };
    const srv = http.createServer((q, r) => { const f = path.join(ENG, decodeURIComponent(q.url.split("?")[0])); if (f.startsWith(ENG) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" }); return r.end(fs.readFileSync(f)); } r.writeHead(404); r.end(); });
    await new Promise((res) => srv.listen(0, "127.0.0.1", res));
    const configs = CONFIGS.filter((c) => !o.only || c.id.includes(o.only) || c.page.includes(o.only));
    const browser = await chromium.launch({ args, ...(HEADLESS_SHELL ? { executablePath: HEADLESS_SHELL } : {}) }), rows = [];
    try {
        for (const c of configs) { log(`  ${c.id} ...`); rows.push({ ...c, ...(await timeOne(browser, srv.address().port, c, o)) }); }
    } finally { await browser.close(); srv.close(); }
    const adapters = [...new Set(rows.map((r) => r.adapter).filter(Boolean))], software = adapters.some((a) => SOFTWARE.test(a)) || rows.some((r) => r.software === true);
    const report = { tool: "tools/lightingCost.mjs", when: new Date().toISOString(), box: boxId(), platform: process.platform, launchArgs: args, size: o.size, seconds: o.seconds, software, adapters, rows, costs: costOf(rows) };
    for (const l of tableLines(report)) log(l);
    if (software && !o.allowSoftware) { log("REFUSED: a software adapter or renderer timed these; its times are a CPU's (--allow-software writes them anyway)"); return { report, written: null, code: 2 }; }
    const out = o.out || path.join(ENG, "render", `lighting-cost-${report.box}-${report.when.replace(/[:.]/g, "-")}.json`);
    if (fs.existsSync(out)) throw new Error(`lightingCost: ${out} exists; a report is never overwritten`);
    fs.writeFileSync(out, JSON.stringify(report, null, 1) + "\n"); log(`wrote ${path.relative(ENG, out).replace(/\\/g, "/")}`);
    return { report, written: out, code: rows.some((r) => r.error) ? 1 : 0 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    run().then((r) => process.exit(r.code), (e) => { console.error(e.message); process.exit(1); });
}
