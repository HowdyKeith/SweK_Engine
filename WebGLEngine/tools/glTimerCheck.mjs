#!/usr/bin/env node
// WebGLEngine/tools/glTimerCheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// IS THE WEBGL2 TIMER RIGHT ON THIS CARD? (Keith, 2026-12-01.) On the Intel UHD 620 tools/lightingCost.mjs's WebGL2 rows read more fog time than the whole frame
// (326 ms of fog in a 121 ms frame), so their milliseconds are not trusted there. This loads gl-timer-check.html -- one full-screen pass whose fragment shader loops
// n times -- at several n, each in three ways (its own timer query; render/gpuTimerAuto.js, as the lights pages are timed; and a CPU stopwatch around the draw and a
// 1-pixel readback after gl.finish), and reads each beside the frame interval. It writes ONE JSON report (render/gl-timer-check-<box>-<UTC stamp>.json; never
// overwrites) and prints a table and what it says:
//
//   node tools/glTimerCheck.mjs [--n 64,256,1024] [--seconds 3] [--size 1920x1080] [--out FILE] [--allow-software]
//   (2026-12-01, the Intel box's second run: 4096 steps made a pass of 800 ms, and the page after it got no WebGL2 context at all -- the card was most likely reset
//   -- so the default stops at 1024, and an n whose stopwatch or query could not be read is NOT MEASURED, not wrong: the verdict wants two measured n at least)
//
//   THE VERDICT, per mode, read off the rows (verdictOf, pure):
//     the raw query is RIGHT when, at every n, it is within a factor of 2 of the CPU's stopwatch, and it GROWS WITH THE WORK (each n's at least the last's, the
//     largest n's at least a quarter of the smallest's times their ratio)
//     (2026-12-01, the Intel box's first run: the frame interval is NOT a reference -- its frame clock kept 60 Hz while a pass took 600 ms -- and is reported only)
//     the auto timer AGREES when, at every n, it is within a factor of 1.5 of the raw query
//   If the raw query is right and the auto timer is not, the fault is in how the pages are timed (render/gpuTimerAuto.js); if the raw query is wrong too, it is the
//   browser's or the driver's timer on that card, and only frame intervals and the CPU stopwatch are to be read there.
// A software renderer is refused (its times are a CPU's) unless --allow-software (the gate's). Held by tools/ship/glTimerCheck-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const MODES = Object.freeze(["raw", "auto", "cpu"]);
export const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render|warp|software/i;
export function parse(argv) {
    const o = { n: [64, 256, 1024], seconds: 3, size: [1920, 1080], out: null, allowSoftware: false };
    for (let i = 0; i < argv.length; i++) { const a = argv[i];
        if (a === "--n") o.n = argv[++i].split(",").map(Number); else if (a === "--seconds") o.seconds = Number(argv[++i]); else if (a === "--size") o.size = argv[++i].split("x").map(Number);
        else if (a === "--out") o.out = argv[++i]; else if (a === "--allow-software") o.allowSoftware = true; else throw new Error(`glTimerCheck: unknown argument ${a}`); }
    return o;
}
/** The verdict from the rows [{ n, mode, passMs, cpuMs, frameMs }]. Pure. */
export function verdictOf(rows) {
    const ns = [...new Set(rows.map((r) => r.n))].sort((a, b) => a - b), at = (n, m) => rows.find((r) => r.n === n && r.mode === m) || {};
    const all = ns.map((n) => { const raw = at(n, "raw"), auto = at(n, "auto"), cpu = at(n, "cpu"), frame = raw.frameMs ?? cpu.frameMs;
        return { n, measured: Number.isFinite(raw.passMs) && Number.isFinite(cpu.cpuMs), raw: raw.passMs ?? null, auto: auto.passMs ?? null, cpu: cpu.cpuMs ?? null, frame: frame ?? null,
            rawRight: Number.isFinite(raw.passMs) && Number.isFinite(cpu.cpuMs) && raw.passMs <= 2 * cpu.cpuMs && raw.passMs >= cpu.cpuMs / 2,
            autoAgrees: Number.isFinite(auto.passMs) && Number.isFinite(raw.passMs) && auto.passMs <= 1.5 * raw.passMs && auto.passMs >= raw.passMs / 1.5 }; });
    const per = all.filter((p) => p.measured), unmeasured = all.filter((p) => !p.measured).map((p) => p.n), mns = per.map((p) => p.n);
    const raws = per.map((p) => p.raw), grows = per.length < 2 || (raws.every(Number.isFinite) && raws.every((v, i) => i === 0 || v >= raws[i - 1]) && raws.at(-1) >= raws[0] * (mns.at(-1) / mns[0]) / 4);
    const rawRight = per.length >= 2 && per.every((p) => p.rawRight) && grows, autoAgrees = per.length > 0 && per.every((p) => p.autoAgrees);
    const says = rawRight ? (autoAgrees ? "THE TIMER IS RIGHT on this card, and the pages' auto timer reads what it reads" : "THE RAW TIMER IS RIGHT on this card; THE PAGES' AUTO TIMER IS NOT (the fault is in render/gpuTimerAuto.js)")
        : "THE TIMER IS NOT RIGHT on this card (the browser's or the driver's): read only frame intervals and the CPU stopwatch here";
    return { per, unmeasured, grows, rawRight, autoAgrees, says: says + (unmeasured.length ? ` (not measured: n ${unmeasured.join(", ")})` : "") + (per.length < 2 ? " -- FEWER THAN TWO n MEASURED: nothing can be said" : "") };
}
export function tableLines(report) {
    const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : "-").padStart(9);
    return [`${report.software ? "*** SOFTWARE RENDERER: THESE ARE A CPU'S TIMES, NOT A GRAPHICS CARD'S *** " : ""}${report.renderers.join(" | ")}`, `${"n".padStart(6)} ${"raw ms".padStart(9)} ${"auto ms".padStart(9)} ${"cpu ms".padStart(9)} ${"frame ms".padStart(9)}`,
        ...report.verdict.per.map((p) => `${String(p.n).padStart(6)} ${f(p.raw)} ${f(p.auto)} ${f(p.cpu)} ${f(p.frame, 1)}${p.rawRight ? "" : "   raw off"}${p.autoAgrees ? "" : "   auto off"}`), report.verdict.says];
}
async function readOne(browser, port, n, mode, o) {
    const page = await browser.newPage({ viewport: { width: Math.min(o.size[0], 1920), height: Math.min(o.size[1], 1080) }, deviceScaleFactor: 1 }), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    try {
        await page.goto(`http://127.0.0.1:${port}/gl-timer-check.html?mode=${mode}&n=${n}&size=${o.size.join("x")}`, { timeout: 180000 });   // a 600 ms pass made 30 s too short (2026-12-01)
        await page.waitForFunction(() => window.__glTimerCheck && (window.__glTimerCheck.ready || window.__glTimerCheck.error), null, { timeout: 120000 });
        await page.waitForTimeout(o.seconds * 1000);
        if (mode === "cpu") await page.waitForFunction(() => window.__glTimerCheck.samples >= 3 || window.__glTimerCheck.error, null, { timeout: 180000 }).catch(() => {});   // at least 3 stopwatch samples
        const s = await page.evaluate(() => ({ ...window.__glTimerCheck }));
        return { n, mode, passMs: s.passMs, cpuMs: s.cpuMs, frameMs: s.frameMs, samples: s.samples, renderer: s.renderer, error: s.error || errors[0] || null };
    } catch (e) { return { n, mode, error: e.message.split("\n")[0] }; } finally { await page.close(); }
}
export async function run(argv = process.argv.slice(2), { log = console.log } = {}) {
    const o = parse(argv), require = createRequire(path.join(ENG, "tools", "ship", "x.mjs"));
    const { resolvePlaywright, HEADLESS_SHELL } = await import(pathToFileURL(path.join(ENG, "tools", "ship", "playwrightResolve.mjs")).href);
    const { HARDWARE_ARGS } = await import(pathToFileURL(path.join(ENG, "tools", "ship", "webgpuHarness.mjs")).href);
    const { boxId } = await import(pathToFileURL(path.join(ENG, "tools", "ship", "hostScale.mjs")).href);
    const { chromium } = resolvePlaywright(require), args = process.env.SWEK_LAUNCH_ARGS ? process.env.SWEK_LAUNCH_ARGS.split(/\s+/).filter(Boolean) : [...HARDWARE_ARGS];
    const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json" };
    const srv = http.createServer((q, r) => { const f = path.join(ENG, decodeURIComponent(q.url.split("?")[0])); if (f.startsWith(ENG) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" }); return r.end(fs.readFileSync(f)); } r.writeHead(404); r.end(); });
    await new Promise((res) => srv.listen(0, "127.0.0.1", res));
    const browser = await chromium.launch({ args, ...(HEADLESS_SHELL ? { executablePath: HEADLESS_SHELL } : {}) }), rows = [];
    try { for (const n of o.n) for (const mode of MODES) { log(`  n ${n}, ${mode} ...`); rows.push(await readOne(browser, srv.address().port, n, mode, o)); } }
    finally { await browser.close(); srv.close(); }
    const renderers = [...new Set(rows.map((r) => r.renderer).filter(Boolean))], software = renderers.some((a) => SOFTWARE.test(a));
    const report = { tool: "tools/glTimerCheck.mjs", when: new Date().toISOString(), box: boxId(), platform: process.platform, launchArgs: args, size: o.size, seconds: o.seconds, software, renderers, rows, verdict: verdictOf(rows) };
    for (const l of tableLines(report)) log(l);
    if (software && !o.allowSoftware) { log("REFUSED: a software renderer timed these; its times are a CPU's (--allow-software writes them anyway)"); return { report, written: null, code: 2 }; }
    const out = o.out || path.join(ENG, "render", `gl-timer-check-${report.box}-${report.when.replace(/[:.]/g, "-")}.json`);
    if (fs.existsSync(out)) throw new Error(`glTimerCheck: ${out} exists; a report is never overwritten`);
    fs.writeFileSync(out, JSON.stringify(report, null, 1) + "\n"); log(`wrote ${path.relative(ENG, out).replace(/\\/g, "/")}`);
    return { report, written: out, code: rows.some((r) => r.error) ? 1 : 0 };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    run().then((r) => process.exit(r.code), (e) => { console.error(e.message); process.exit(1); });
}
