#!/usr/bin/env node
// WebGLEngine/tools/ship/flyAvatarPaintProbe-selfcheck.mjs -- the fly avatar's paint probe: where does a resting fly's cost per frame go? (headless Chromium, no GPU asked for)
//
// REGISTERED in docs/fly-avatar-probe.md (commit f3eb0b68b), after Keith said "Probe the page" about Round Q's QC4 row, which read 10.58 percent on the rig and 3.66 here. THIS GATE MEASURES; it does not bound a time.
// Its rows (PASS or FAIL) are about the measurement being honest: what ran, that the parts add up to the page's own counter, that the pictures are the modules' pictures, that nothing the avatar runs changed.
// The registered forecasts that are about a number (PB1 to PB4, PC1, PR1, PH2) are READ once and printed as READ lines (HELD or MISSED, with the numbers); they never turn the gate red. PR2 and PR3 compare the two
// machines and are scored from the two logs (this sandbox's and the rig's), by the three parts this gate prints for each.
//
//   1  the REAL page (fly-avatar.html?embed=1, a 143 x 210 viewport as QC4 has it) at rest for 5 s, instrumented WITHOUT being changed: an init script wraps requestAnimationFrame (the frame callback is timed whole),
//      ImageData (construction) and CanvasRenderingContext2D.putImageData (the write). Per painted frame: the callback's total, the two parts of the write, and the rest (pose, camera, painter, bookkeeping).
//   2  the same two modules in a BARE page of this gate's own (served from a virtual path), 19 paints 250 ms apart inside requestAnimationFrame callbacks, cold: each paint split with performance.now into pose and
//      camera, paintFly, ImageData and putImageData.
//   3  the same bare page, HOT (200 paints back to back), then 19 paints 250 ms apart again (separates cold code from cadence); and the same 200 paints in node (pose, camera, paintFly), the figure the hot loop is read against.
//
// The three parts of a machine's mean per frame (this is what PR2 and PR3 are scored from) are by identity: the steady painter (the median of the last ten frames' totals less their median write), the steady canvas
// write (the median of the last ten frames' write), and the cold excess (the mean over the series less the steady total). They add to the mean.
//
// PAGE AND GATE SABOTAGES, BY HAND, BEFORE THIS GATE WAS BELIEVED (docs/fly-avatar-probe.md, PH3): a harness in the scratchpad copied this gate to a throw-away name (the G rows) or edited the page in place and put it back (the P rows, restored
// by md5, IDENTICAL), ran the gate, and listed its reds BY NAME. Sixteen runs, none 0 red:
//   G1  the frame callback's total is halved in the wrapper               1 red  (PA2, the sum against the page's own counter)
//   G2  the putImageData wrapper never records a call                     5 red  (PA1, the wrappers-saw-the-frames row, PA2, the real-page cadence row, the parts-add row)
//   G3  the cold excess is figured against 1.1 times the steady total     2 red  (the parts-add row of the page and of the bare series)
//   G4  the bare page paints the walk pose, not the rest pose             1 red  (the bare page's picture is the modules' picture; the hash differs from node's)
//   G5  the bare cold cadence run uses a 50 ms gap                        1 red  (the bare page's two cadence runs are at the cadence: 59.6 ms)
//   G6  the gate's size is 160, the page's is 143                         1 red  (PA1)
//   G7  the bare page fetches a file                                      1 red  (the bare page imports the two modules and fetches nothing)
//   G8  a non-ASCII character in the gate                                 1 red  (the ASCII row)
//   G9  the register's pinned sha off by one digit                        1 red  (the register as committed)
//   G10 one pinned file hash (the page) off by one digit                  1 red  (PH1)
//   G12 the requestAnimationFrame wrapper never calls the page's callback FIRST PASS: red, but NOT BY NAME: the page never painted, never became ready, the 30 s wait threw and the catch-all handler printed it.
//                                                                          A row was added (the instrumented page became ready); re-run: 2 red, the new row by name and the handler's line
//   G13 the hot run is 100 paints, not 200                                1 red  (the bare page ran what was asked)
//   G14 a bare paint's total carries 1 ms the four parts do not           1 red  (the same row, its four-parts-add part)
//   G15 the bare page imports a third module                              1 red  (the bare page imports the two modules and nothing else)
//   P1  PAGE: the resting paint gap is 125 ms, not 250                    2 red  (PH1, and the real page's resting cadence: the gate reads the page's rhythm, not only its bytes)
//   P2  PAGE: the paint counter counts twice what the page paints         2 red  (PH1, and PA2: the gate reads the page's own counter against its own timers)
// (G11 was not used.) The registered readings (PB1 to PB4, PC1, PR1, PH2) are printed and never turn this gate red; no sabotage can make them go red, by design, and none was run against them.
//
// Run: node tools/ship/flyAvatarPaintProbe-selfcheck.mjs      (prints the series, the parts and the environment; a peer job on the rig runs it the same way, with no arguments)
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";
import * as FB from "../../render/flyBody.mjs";
import * as FP from "../../render/flyPaint.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0, passes = 0;
const REPORT = gateReport("tools/ship/flyAvatarPaintProbe-selfcheck.mjs");
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const sec = (s) => console.log(`\n${s}`);
const readings = [];
const reading = (id, held, detail) => { readings.push([id, held ? "held" : "missed", detail]); console.log(`  READ  ${id} ${held ? "HELD  " : "MISSED"}  ${detail}`); };
const t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });

const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const median = (a) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const f2 = (v) => (Math.round(v * 100) / 100).toFixed(2);
const SIZE = 143;                                   // QC4's viewport is 143 wide, device pixel ratio 1: the page paints at 143

// the three parts of a series' mean per paint, by the identity written in the header
function parts(series) {
    const tot = series.map((r) => r.total), wr = series.map((r) => r.ctor + r.put), m = mean(tot);
    const last = (a) => a.slice(-10), steadyTotal = median(last(tot)), steadyWrite = median(last(wr));
    return { n: series.length, mean: m, first: tot[0], steadyTotal, steadyWrite, steadyPainter: steadyTotal - steadyWrite, coldExcess: m - steadyTotal, meanWrite: mean(wr), writeShare: mean(wr) / m };
}
const bigPart = (p) => { const c = [["the steady painter", p.steadyPainter], ["the canvas write", p.steadyWrite], ["cold code (the excess of the early frames)", p.coldExcess]].sort((a, b) => b[1] - a[1]); return c[0]; };

// ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// the files the avatar runs, pinned as they were before this round (PH1), and the register as committed
// 2026-12-27: fly-avatar.html's own line moved once, on Keith's word ("do The painted fly at rest item"): it paints in a worker now, the same pictures (docs/fly-avatar-worker.md); the six modules did not move
const PINS = {
    "fly-avatar.html": "b25728e54672e77bd5ed1b84fd97c868f19c85d0375282be8a4c6fdcc79718c4",
    "render/flyBody.mjs": "47431d276bc33754b67bd9647d7f033c3942d596b37de8a24dd9e66289ff0880",
    "render/flyPaint.mjs": "8bcca92c6d8be58ff3b7b401e414a88ed8602920c5f7822cc12d0fec912fa3b2",
    "render/flyActivity.mjs": "a2124c763e80ea266fb04e00bba0c5c0a58a64879889557ff6bcc3df7bca7d2f",
    "render/flyGlow.mjs": "e3b6da0a6a526c4331f85a3dc9effb9cf5771bb381451800c3a750ce326ccb82",
    "ui/flyAvatarDrive.mjs": "accdebf5fa3066cee44dc4872669a6aca835691aaf0dcd8ae3f41057aa29e373",
    "ui/flyAvatarText.mjs": "430d6b554967b440615f3a7c2e7fd1fd86921fea7e4be5084341d72395dcdf01",
};
const REGISTER_SHA = "dc6eff79f60528af49cec08cf21c9a7b0aa2939c0de74a45753232a597d38c3b";

sec("0. THE REGISTER AS COMMITTED, THE FILES THE AVATAR RUNS AS THEY WERE, AND THIS GATE'S OWN SHAPE");
{
    const doc = fs.readFileSync(path.join(ENG, "docs/fly-avatar-probe.md"), "utf8"), k = doc.indexOf("\n## 6."), reg = k < 0 ? doc : doc.slice(0, k);
    ok("the register (docs/fly-avatar-probe.md, everything before any score section) is as it was committed (sha-256)", sha(reg) === REGISTER_SHA && /\| PB2 \|/.test(reg) && /\| PR3 \|/.test(reg), sha(reg).slice(0, 16));
    const moved = Object.entries(PINS).filter(([f, h]) => sha(fs.readFileSync(path.join(ENG, f))) !== h).map(([f]) => f);
    ok("PH1 (a hard row): fly-avatar.html and the six modules it imports are byte-identical to the commit before this round (sha-256), so this probe changed nothing the avatar runs", moved.length === 0, moved.join(", ") || Object.keys(PINS).length + " files");
    const me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
    // *** FIRST READ OF THIS ROW FAILED, AND THE GATE WAS WRONG, NOT THE FILE: it matched the `import` lines inside the bare page's own template string ("/render/flyBody.mjs", a path on the page's origin) as if they were the gate's imports. The template is now cut out
    // before the gate's imports are read, and read for itself: the bare page imports the two modules and nothing else. The readings of record (the numbers below) are the FIRST run's, taken before this fix; the run after it only shows this row green.
    // (anchored on the line start: this very line holds the text "const BARE = " inside a regex, and the first try matched IT, an empty template, and read the real page's imports as the gate's)
    const bare = me.match(/^const BARE = `([\s\S]*?)`;/m), rest = me.replace(/^const BARE = `[\s\S]*?`;/m, "");
    ok("this gate is ASCII and imports only from this tree, node: and playwright's resolver", /^[\x00-\x7f]*$/.test(me) && [...rest.matchAll(/^import .* from "([^"]+)";/gm)].every((m) => /^(\.\.?\/|node:)/.test(m[1])));
    ok("the bare page imports the two modules of the avatar's painter and nothing else, and fetches nothing", !!bare && [...bare[1].matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1]).join() === "/render/flyBody.mjs,/render/flyPaint.mjs" && !/fetch\(|XMLHttpRequest|import\(/.test(bare[1]));
}

// ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// the bare page: the same two modules, a 143 x 143 canvas, one paint = pose and camera, paintFly, ImageData, putImageData, each timed with performance.now
const BARE = `<!doctype html><meta charset="utf-8"><title>paint probe</title><canvas id="c" width="${SIZE}" height="${SIZE}"></canvas>
<script type="module">
import * as FB from "/render/flyBody.mjs";
import * as FP from "/render/flyPaint.mjs";
const c = document.getElementById("c"), ctx = c.getContext("2d");
function one(t, size) {
    const a = performance.now();
    const pose = FB.poseAt("rest", t, { gait: 1 }), cam = FP.fitCam(pose, { ...FP.DEFAULT_CAM });
    const b = performance.now();
    const r = FP.paintFly(pose, cam, size, size);
    const d = performance.now();
    const img = new ImageData(r.data, size, size);
    const e = performance.now();
    ctx.putImageData(img, 0, 0);
    const f = performance.now();
    return { pose: b - a, paint: d - b, ctor: e - d, put: f - e, total: f - a, hash: r.hash, at: a };
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
window.__bare = {
    ready: true,
    hashAt: (t, size) => one(t, size).hash,
    async cadence(n, gap, size) {
        const out = [];
        for (let i = 0; i < n; i++) {
            await wait(gap);
            await new Promise((res) => requestAnimationFrame(() => { out.push(one(0.5 + i * 0.25, size)); res(); }));
        }
        return out;
    },
    async spin(n, gap, size) {                     // UNREGISTERED (added after the register, no forecast): the same cadence, but the gap is filled by a busy loop so the thread never sleeps
        const out = [];
        for (let i = 0; i < n; i++) {
            const until = performance.now() + gap; while (performance.now() < until) { /* spin */ }
            out.push(one(0.5 + i * 0.25, size));
        }
        return out;
    },
    hot(n, size) { const out = []; for (let i = 0; i < n; i++) out.push(one(0.5 + i * 0.01, size)); return out; },
};
</script>`;

function serve() {
    const srv = http.createServer((q, s) => {
        const u = decodeURIComponent(String(q.url).split("?")[0]);
        if (u === "/__paintprobe.html") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end(BARE); }
        const f = path.join(ENG, u);
        if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
        const ext = path.extname(f);
        s.writeHead(200, { "Content-Type": ext === ".mjs" || ext === ".js" ? "text/javascript" : ext === ".html" ? "text/html" : ext === ".json" ? "application/json" : "application/octet-stream" }); s.end(fs.readFileSync(f));
    });
    return new Promise((r) => srv.listen(0, SECURE_HOST, () => r(srv)));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function watch(page, origin, out) {
    page.on("pageerror", (e) => out.errors.push(String(e.message).slice(0, 300)));
    page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) out.errors.push(m.text().slice(0, 300)); });
    page.on("request", (r) => { const u = r.url(); if (!u.startsWith(origin) && !/^(data|blob|about):/.test(u)) out.outside.push(u.slice(0, 160)); out.urls.push(u); });
}

// the wrappers the real page runs under (installed before its scripts; they time the browser's functions and change what no script reads)
const INSTRUMENT = () => {
    const P = window.__probe = { frames: [], ctor: [], put: [] };
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf((ts) => {
        const n0 = P.put.length, a = performance.now();
        cb(ts);
        const d = performance.now() - a;
        if (P.put.length > n0) P.frames.push({ at: a, total: d, ctor: P.ctor[P.ctor.length - 1], put: P.put[P.put.length - 1] });
    });
    const ID = window.ImageData;
    window.ImageData = function (...args) { const a = performance.now(); const o = new ID(...args); P.ctor.push(performance.now() - a); return o; };
    const put = CanvasRenderingContext2D.prototype.putImageData;
    CanvasRenderingContext2D.prototype.putImageData = function (...args) { const a = performance.now(); const r = put.apply(this, args); P.put.push(performance.now() - a); return r; };
};

const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
let envLine = "";
if (skip) say("no browser on this box, so the probe is NOT READ: " + skip);
else {
    const srv = await serve(), origin = `http://${SECURE_HOST}:${srv.address().port}`, launchArgs = webglLaunchArgs().args, b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: launchArgs });
    const SUMMARY = {};
    try {
        // ---------------------------------------------------------------------------------------------------------------------------------------------------------------
        sec("1. THE REAL PAGE AT REST FOR 5 s, INSTRUMENTED BY WRAPPING THE BROWSER'S FUNCTIONS (QC4's setup: 143 x 210, embed)");
        {
            const ctx = await b.newContext({ viewport: { width: 143, height: 210 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            await ctx.addInitScript(INSTRUMENT);
            watch(page, origin, rec);
            await page.goto(`${origin}/fly-avatar.html?embed=1&worker=0`);   // 2026-12-27: the page paints in a worker now (docs/fly-avatar-worker.md); worker=0 is the painting this probe was registered on
            const ready = await page.waitForFunction(() => window.__flyReady === true, null, { timeout: 30000 }).then(() => true, () => false);
            ok("the instrumented page became ready (window.__flyReady) within 30 s, so the series below is the page's and not a timeout's", ready);
            if (!ready) throw new Error("the instrumented page never became ready; there is nothing to read");
            await sleep(400);
            const a = await page.evaluate(() => ({ p: window.__fly.paintMs, w: performance.now(), f: window.__fly.frames, idx: window.__probe.frames.length }));
            await sleep(5000);
            const z = await page.evaluate(() => ({ p: window.__fly.paintMs, w: performance.now(), f: window.__fly.frames, s: window.__fly.state, src: window.__fly.source, size: window.__fly.size, all: window.__probe.frames.length, ctor: window.__probe.ctor.length, put: window.__probe.put.length }));
            const series = (await page.evaluate((i) => window.__probe.frames.slice(i), a.idx)).map((r) => ({ total: r.total, ctor: r.ctor, put: r.put, at: r.at }));
            const env = await page.evaluate(() => {
                let attrs = "n/a", gl = "none";
                try { const g = document.getElementById("fly").getContext("2d"); attrs = JSON.stringify(g.getContextAttributes ? g.getContextAttributes() : "no getContextAttributes"); } catch (e) { attrs = "error " + e.message; }
                try { const c = document.createElement("canvas"), g = c.getContext("webgl") || c.getContext("experimental-webgl"); if (g) { const e = g.getExtension("WEBGL_debug_renderer_info"); gl = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); } } catch (e) { gl = "error " + e.message; }
                return { ua: navigator.userAgent, cores: navigator.hardwareConcurrency, mem: navigator.deviceMemory === undefined ? "n/a" : navigator.deviceMemory, dpr: devicePixelRatio, attrs, gl: String(gl) };
            });
            const counted = z.p - a.p, share = counted / (z.w - a.w), sumTotals = series.reduce((s, r) => s + r.total, 0), P1 = parts(series);
            ok("PA1: the instrumented page at rest reproduces QC4's setup: at least 15 painted frames in the 5 s window, painted at size 143, at rest and from the idle source throughout, no page error, nothing outside the origin",
                series.length >= 15 && z.size === SIZE && z.s === "rest" && z.src === "idle" && rec.errors.length === 0 && rec.outside.length === 0, `${series.length} frames, size ${z.size}, ${z.s}/${z.src}, ${rec.errors.length} errors, ${rec.outside.length} outside`);
            ok("the wrappers saw exactly the page's own frames: one frame record, one ImageData and one putImageData for every frame the page counted (nothing missed, nothing double-counted)", z.all === z.f && z.ctor === z.f && z.put === z.f, `page ${z.f}, records ${z.all}, ImageData ${z.ctor}, putImageData ${z.put}`);
            ok("PA2: the probe is honest about the page's counter: over the window the sum of the frame callbacks' totals is within 15 percent of the page's own paintMs counter, and the frame counts agree", series.length === z.f - a.f && Math.abs(sumTotals - counted) / counted <= 0.15, `sum of callbacks ${f2(sumTotals)} ms, the page's counter ${f2(counted)} ms (${f2(100 * (sumTotals - counted) / counted)} percent)`);
            const gapsOf = (arr) => arr.slice(1).map((r, i) => r.at - arr[i].at);
            ok("the real page painted at its resting cadence: the median gap between painted frames in the window is 250 to 300 ms (a resting fly paints every 250 ms), so the series is the QC4 regime and not a faster or slower one", median(gapsOf(series)) >= 245 && median(gapsOf(series)) <= 300, `median gap ${f2(median(gapsOf(series)))} ms over ${series.length - 1} gaps`);
            ok("the three parts add to the mean (steady painter + steady write + cold excess = mean per frame, to 1e-9), so what is printed as 'where the time went' is a decomposition and not three numbers", Math.abs(P1.steadyPainter + P1.steadyWrite + P1.coldExcess - P1.mean) < 1e-9, `${f2(P1.steadyPainter + P1.steadyWrite + P1.coldExcess)} against ${f2(P1.mean)}`);
            say(`QC4's own reading in this run: ${f2(100 * share)} percent (${series.length} frames in ${f2((z.w - a.w) / 1000)} s, ${f2(counted)} ms painting)`);
            console.log("\n    frame   callback ms   ImageData ms   putImageData ms   rest ms (pose, camera, painter, the callback's own bookkeeping)");
            series.forEach((r, i) => console.log(`    ${String(i + 1).padStart(5)}   ${f2(r.total).padStart(11)}   ${f2(r.ctor).padStart(12)}   ${f2(r.put).padStart(15)}   ${f2(r.total - r.ctor - r.put).padStart(7)}`));
            console.log("");
            say(`the page's mean per painted frame ${f2(P1.mean)} ms = steady painter ${f2(P1.steadyPainter)} + steady canvas write ${f2(P1.steadyWrite)} + cold excess ${f2(P1.coldExcess)};  first frame ${f2(P1.first)} ms, steady total ${f2(P1.steadyTotal)} ms (median of the last ten)`);
            const [bn, bv] = bigPart(P1);
            say(`THIS MACHINE'S READING (printed, not asserted): the largest part of the page's mean per frame is ${bn}, ${f2(bv)} ms of ${f2(P1.mean)} ms (${f2(100 * bv / P1.mean)} percent)`);
            say(`environment: ${env.ua} | hardwareConcurrency ${env.cores} | deviceMemory ${env.mem} | devicePixelRatio ${env.dpr} | 2D context attributes ${env.attrs} | WebGL renderer ${env.gl} | launch args ${JSON.stringify(launchArgs)}`);
            envLine = env.ua;
            SUMMARY.page = P1; SUMMARY.pageSeries = series;
            REPORT.table("1: the real page at rest, per painted frame (143 x 143), ms", ["frame", "callback", "ImageData", "putImageData", "rest"], series.map((r, i) => [i + 1, Math.round(100 * r.total) / 100, Math.round(100 * r.ctor) / 100, Math.round(100 * r.put) / 100, Math.round(100 * (r.total - r.ctor - r.put)) / 100]));
            await ctx.close();
        }
        // ---------------------------------------------------------------------------------------------------------------------------------------------------------------
        sec("2 AND 3. THE SAME MODULES IN A BARE PAGE: COLD AT THE CADENCE, HOT BACK TO BACK, AND AT THE CADENCE AGAIN");
        {
            const ctx = await b.newContext({ viewport: { width: 143, height: 210 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            watch(page, origin, rec);
            await page.goto(`${origin}/__paintprobe.html`);
            await page.waitForFunction(() => window.__bare && window.__bare.ready === true, null, { timeout: 30000 });
            const cold = await page.evaluate((s) => window.__bare.cadence(19, 250, s), SIZE);
            const hot = await page.evaluate((s) => window.__bare.hot(200, s), SIZE);
            const cold2 = await page.evaluate((s) => window.__bare.cadence(19, 250, s), SIZE);
            const spin = await page.evaluate((s) => window.__bare.spin(19, 250, s), SIZE);
            const pageHash = await page.evaluate((s) => window.__bare.hashAt(0.5, s), SIZE);
            // node: the same pose, camera and painter, hot, 200 times at 143
            const nodeMs = [];
            for (let i = 0; i < 230; i++) { const a = performance.now(), pose = FB.poseAt("rest", 0.5 + i * 0.01, { gait: 1 }); FP.paintFly(pose, FP.fitCam(pose, { ...FP.DEFAULT_CAM }), SIZE, SIZE); if (i >= 30) nodeMs.push(performance.now() - a); }
            const nPose = FB.poseAt("rest", 0.5, { gait: 1 }), nodeHash = FP.paintFly(nPose, FP.fitCam(nPose, { ...FP.DEFAULT_CAM }), SIZE, SIZE).hash;
            const sane = (arr) => arr.every((r) => [r.pose, r.paint, r.ctor, r.put, r.total].every((v) => Number.isFinite(v) && v >= 0) && Math.abs(r.pose + r.paint + r.ctor + r.put - r.total) < 1e-6);
            ok("the bare page ran what was asked: 19 cold paints, 200 hot paints, 19 more at the cadence and 19 with the gap spun, every time finite and not negative, and each paint's four parts add to its total", cold.length === 19 && hot.length === 200 && cold2.length === 19 && spin.length === 19 && sane(cold) && sane(hot) && sane(cold2) && sane(spin), `${cold.length}/${hot.length}/${cold2.length}/${spin.length}`);
            const gapsB = (arr) => arr.slice(1).map((r, i) => r.at - arr[i].at);
            ok("the bare page's two cadence runs are at the cadence: the median gap between paints is 250 to 300 ms in each", [cold, cold2].every((arr) => median(gapsB(arr)) >= 245 && median(gapsB(arr)) <= 300), `${f2(median(gapsB(cold)))} and ${f2(median(gapsB(cold2)))} ms`);
            ok("the three parts of each bare series add to its mean to 1e-9", [cold, hot, cold2].every((arr) => { const q = parts(arr); return Math.abs(q.steadyPainter + q.steadyWrite + q.coldExcess - q.mean) < 1e-9; }));
            ok("the bare page paints the modules' picture: its hash at t = 0.5 is the hash node's painter gives for the same pose and camera at 143", pageHash === nodeHash && /^[0-9a-f]{8}$/.test(String(pageHash)), `${pageHash} / ${nodeHash}`);
            ok("no page error and nothing outside the origin in the bare page", rec.errors.length === 0 && rec.outside.length === 0, rec.errors.join(" | "));
            const Pc = parts(cold), Pc2 = parts(cold2), Ph = parts(hot), hotPaint = median(hot.map((r) => r.pose + r.paint)), nodeMedian = median(nodeMs);
            const row = (name, p) => say(`${name.padEnd(28)} mean ${f2(p.mean).padStart(6)} ms | first ${f2(p.first).padStart(6)} | steady total ${f2(p.steadyTotal).padStart(6)} = painter ${f2(p.steadyPainter).padStart(6)} + write ${f2(p.steadyWrite).padStart(5)} | cold excess ${f2(p.coldExcess).padStart(6)} | write share ${f2(100 * p.writeShare).padStart(5)} percent`);
            row("the real page at rest", SUMMARY.page); row("bare page, cold, cadence", Pc); row("bare page, hot (200)", Ph); row("bare page, cadence again", Pc2);
            const Ps = parts(spin);
            row("bare page, spin cadence (X1)", Ps);
            say(`IDLE PENALTY (printed ratios of the steady painter, not asserted): the real page's steady painter at the cadence is ${f2(SUMMARY.page.steadyPainter / hotPaint)} times the hot loop's median (${f2(SUMMARY.page.steadyPainter)} against ${f2(hotPaint)} ms); the bare page's second cadence run is ${f2(Pc2.steadyPainter / hotPaint)} times it; with the gap spun instead of slept (X1, added after the register, no forecast) ${f2(Ps.steadyPainter / hotPaint)} times it`);
            say(`hot loop in the page: median pose + camera + paintFly ${f2(hotPaint)} ms; the same in node ${f2(nodeMedian)} ms (median of 200 after 30 warm-up paints)`);
            const P1 = SUMMARY.page, sandboxFirst10 = cold.slice(-10).map((r) => r.total);
            reading("PB1", Pc.mean / P1.mean >= 0.67 && Pc.mean / P1.mean <= 1.5, `the bare page's cold cadence mean ${f2(Pc.mean)} ms against the real page's ${f2(P1.mean)} ms: ratio ${f2(Pc.mean / P1.mean)} (registered 0.67 to 1.5)`);
            reading("PB2", cold[0].total >= 3 * median(sandboxFirst10), `the bare page's first cold paint ${f2(cold[0].total)} ms against the median of its last ten ${f2(median(sandboxFirst10))} ms: ${f2(cold[0].total / median(sandboxFirst10))} times (registered 3 or more)`);
            reading("PB3", Pc2.mean <= 0.6 * Pc.mean, `the cadence run after the hot loop has a mean of ${f2(Pc2.mean)} ms against the first's ${f2(Pc.mean)} ms: ${f2(Pc2.mean / Pc.mean)} times (registered 0.6 or less)`);
            reading("PB4", hotPaint / nodeMedian >= 0.5 && hotPaint / nodeMedian <= 2, `the page's hot paint ${f2(hotPaint)} ms against node's ${f2(nodeMedian)} ms: ratio ${f2(hotPaint / nodeMedian)} (registered 0.5 to 2)`);
            reading("PC1", P1.writeShare <= 0.15, `the canvas write is ${f2(100 * P1.writeShare)} percent of the real page's mean per frame (ImageData plus putImageData ${f2(P1.meanWrite)} ms of ${f2(P1.mean)} ms; registered 15 percent or less)`);
            if (process.platform === "win32") reading("PR1", P1.mean >= 20, `the real page's mean per painted frame at rest is ${f2(P1.mean)} ms on this (win32) machine, the rig (registered: at least 20 ms)`);
            else say(`PR1 is a rig row and this machine is ${process.platform}: the real page's mean per painted frame at rest is ${f2(P1.mean)} ms here, the reference the rig is read against (registered for the rig: at least 20 ms)`);
            REPORT.table("2 and 3: the parts of the mean per paint, ms", ["what", "mean", "first", "steady total", "steady painter", "steady write", "cold excess", "write share percent"],
                [["the real page at rest", P1], ["bare page, cold, cadence", Pc], ["bare page, hot", Ph], ["bare page, cadence again", Pc2], ["bare page, spin cadence (X1)", Ps]].map(([n, p]) => [n, ...[p.mean, p.first, p.steadyTotal, p.steadyPainter, p.steadyWrite, p.coldExcess, 100 * p.writeShare].map((v) => Math.round(100 * v) / 100)]));
            await ctx.close();
        }
    } finally { await b.close(); srv.close(); }
}

const secs = (Date.now() - t0) / 1000;
reading("PH2", secs <= (process.platform === "win32" ? 120 : 60), `this gate took ${secs.toFixed(1)} s on this ${process.platform} machine (registered: 60 s or less on the sandbox, 120 s or less on the rig, which is win32)`);
REPORT.table("the registered rows read by this gate (PR2 and PR3 are scored from two machines' logs)", ["row", "held or missed", "what was read"], readings);
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${secs.toFixed(1)} s; ${readings.filter((r) => r[1] === "held").length} of ${readings.length} registered readings held)`);
exitCleanly(fails ? 1 : 0);
