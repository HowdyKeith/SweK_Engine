#!/usr/bin/env node
// WebGLEngine/tools/ship/flyAvatarPaintLong-selfcheck.mjs -- the fly avatar's second paint probe: what does a resting fly cost after the first seconds? (headless Chromium, no GPU asked for)
//
// REGISTERED in docs/fly-avatar-probe-30s.md (commit b9f6f22e8), after Keith said "Probe 30 s mark" to the first probe's open question (docs/fly-avatar-probe.md section 6). THIS GATE MEASURES; it does not bound a time.
// Its rows (PASS or FAIL) are about the measurement being honest: what ran, that the windows add up to the page's own counter, that the files the avatar runs are unchanged. The registered forecasts that are about a number
// (LA2, LB1 to LB3, LC1, LC2, LD2) are printed as READ lines (HELD or MISSED, with the numbers) on the RIG (win32), which is where they are scored, and as reference lines elsewhere; they never turn the gate red.
//
//   1  a same-job reference: a bare page of this gate's own (the same two painter modules, a 143 x 143 canvas) paints the resting fly 400 times back to back; the median of the last 200 of pose, camera and paint is this
//      machine's hot loop in this job; the same paint in node is printed beside it.
//   2  the REAL page (fly-avatar.html?embed=1, a 143 x 210 viewport as QC4 has it), TWO FRESH BROWSER LAUNCHES one after the other (so the second cannot reuse the first's compiled code), each at rest for 40 s after the page's
//      ready flag and 0.4 s, instrumented WITHOUT being changed (an init script wraps requestAnimationFrame, ImageData and putImageData). Per load and per 5 s window (eight): painted frames, ms painting, the share of the
//      window's wall time, the mean, the fastest and the slowest frame. The first window is QC4's; the LATE window is 25 s to 35 s together, the 30 s mark.
//
// SABOTAGES, BY HAND, BEFORE THIS GATE WAS BELIEVED (docs/fly-avatar-probe-30s.md, LD3): a harness in the scratchpad copied this gate to a throw-away name (the G rows) or edited the page in place and put it back (the P rows, restored by
// md5, IDENTICAL), ran the gate (84 s each), and listed its reds BY NAME. Sixteen runs, every one red by name on its first pass, none 0 red:
//   G1  the frame callback's total is halved in the wrapper               2 red  (LA1, the counter row, once for each load)
//   G2  the putImageData wrapper never records a call                     6 red  (LA1, the wrappers-saw-the-frames row and the counter row, for each load)
//   G3  the wrapper records no source per frame                           2 red  (LA1, each load: the sources row)
//   G4  the gate's size is 160, the page's is 143                         2 red  (LA1, each load)
//   G5  the register's pinned sha off by one digit                        1 red  (the register as committed)
//   G6  one pinned file hash (the page) off by one digit                  1 red  (LD1)
//   G7  a non-ASCII character in the gate                                 1 red  (the ASCII row)
//   G8  the bare page fetches a file                                      1 red  (the bare page imports the two modules and fetches nothing)
//   G9  the bare page paints the walk pose, not the rest pose             1 red  (the bare page's picture is the modules' picture)
//   G10 the reference is 300 hot paints, not 400                          1 red  (the reference ran what was asked)
//   G11 a window's milliseconds carry 10 percent the frames do not        2 red  (the windows-partition row, each load)
//   G12 the rhythm row looks for gaps near 155 ms                         2 red  (the page's two rhythms, each load)
//   G13 the requestAnimationFrame wrapper never calls the page's callback 2 red  (the instrumented page became ready, by name; and the catch-all handler's line)
//   G14 the frame-count row wants 500 frames, not 140                     2 red  (LA1, each load)
//   P1  PAGE: the moving paint gap is 33 ms, not 66                       3 red  (LD1, and the page's two rhythms for each load: the gate reads the page's rhythm, not only its bytes)
//   P2  PAGE: the paint counter counts twice what the page paints         3 red  (LD1, and the counter row for each load)
// THE TWO FIXES BEFORE THIS LOG, found by the gate's own reads and not by sabotage: the first read failed the row that asked for the resting cadence for 40 s (the page does not rest that long), and the second read failed the row that
// allowed the idle source only (the page's own code starts an automatic replay after about 20 s). Both were my reading of what the page does, wrong; the rows now say what the page does. The registered readings (LA2, LB1 to LB3, LC1,
// LC2, LD2) are printed and never turn this gate red; no sabotage can make them go red, by design, and none was run against them.
//
// Run: node tools/ship/flyAvatarPaintLong-selfcheck.mjs      (about 100 s; a peer job on the rig runs it the same way, with no arguments)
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
const REPORT = gateReport("tools/ship/flyAvatarPaintLong-selfcheck.mjs");
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const sec = (s) => console.log(`\n${s}`);
const RIG = process.platform === "win32";
const readings = [];
// a registered number row: scored (held or missed) on the rig, printed as a reference everywhere else
const reading = (id, held, detail) => {
    if (RIG) { readings.push([id, held ? "held" : "missed", detail]); console.log(`  READ  ${id} ${held ? "HELD  " : "MISSED"}  ${detail}`); }
    else say(`${id} is scored on the rig and this machine is ${process.platform}; reference reading: ${held ? "would hold" : "would miss"}: ${detail}`);
};
const t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });

const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const median = (a) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const f2 = (v) => (Math.round(v * 100) / 100).toFixed(2);
const r2 = (v) => Math.round(100 * v) / 100;
const SIZE = 143;                                   // QC4's viewport is 143 wide, device pixel ratio 1: the page paints at 143
const WIN_MS = 5000, N_WIN = 8, WATCH_MS = N_WIN * WIN_MS;
const LATE = [25000, 35000];                        // the 30 s mark: the sixth and seventh windows together

// one 5 s window of a load's series: the frames whose callback began inside it
const windowOf = (series, from, to) => {
    const fr = series.filter((r) => r.t >= from && r.t < to), ms = fr.reduce((s, r) => s + r.total, 0);
    return { from, to, n: fr.length, ms, share: ms / (to - from), mean: fr.length ? ms / fr.length : 0, min: fr.length ? Math.min(...fr.map((r) => r.total)) : 0, max: fr.length ? Math.max(...fr.map((r) => r.total)) : 0, frames: fr };
};
const windowsOf = (series) => Array.from({ length: N_WIN }, (_, k) => windowOf(series, k * WIN_MS, (k + 1) * WIN_MS));

// ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// the files the avatar runs, pinned as they were before this round (LD1), and the register as committed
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
const REGISTER_SHA = "d07c1cbabe90d7c4ddef57eb3238fdff97e9b12288067a2c9a8c67056a70bac8";

sec("0. THE REGISTER AS COMMITTED, THE FILES THE AVATAR RUNS AS THEY WERE, AND THIS GATE'S OWN SHAPE");
{
    const doc = fs.readFileSync(path.join(ENG, "docs/fly-avatar-probe-30s.md"), "utf8"), k = doc.indexOf("\n## 6."), reg = k < 0 ? doc : doc.slice(0, k);
    ok("the register (docs/fly-avatar-probe-30s.md, everything before any score section) is as it was committed (sha-256)", sha(reg) === REGISTER_SHA && /\| LB3 \|/.test(reg) && /\| LC2 \|/.test(reg), sha(reg).slice(0, 16));
    const moved = Object.entries(PINS).filter(([f, h]) => sha(fs.readFileSync(path.join(ENG, f))) !== h).map(([f]) => f);
    ok("LD1 (a hard row): fly-avatar.html and the six modules it imports are byte-identical to the commit before this round (sha-256), so this probe changed nothing the avatar runs", moved.length === 0, moved.join(", ") || Object.keys(PINS).length + " files");
    const me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
    // (anchored on the line start: this line holds the text "const BARE = " inside a regex, and a match not anchored there reads THIS line)
    const bare = me.match(/^const BARE = `([\s\S]*?)`;/m), rest = me.replace(/^const BARE = `[\s\S]*?`;/m, "");
    ok("this gate is ASCII and imports only from this tree, node: and playwright's resolver", /^[\x00-\x7f]*$/.test(me) && [...rest.matchAll(/^import .* from "([^"]+)";/gm)].every((m) => /^(\.\.?\/|node:)/.test(m[1])));
    ok("the bare page imports the two modules of the avatar's painter and nothing else, and fetches nothing", !!bare && [...bare[1].matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1]).join() === "/render/flyBody.mjs,/render/flyPaint.mjs" && !/fetch\(|XMLHttpRequest|import\(/.test(bare[1]));
}

// ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// the bare page: the same two modules, a 143 x 143 canvas; one paint = pose and camera, paintFly, ImageData, putImageData
const BARE = `<!doctype html><meta charset="utf-8"><title>paint probe, long</title><canvas id="c" width="${SIZE}" height="${SIZE}"></canvas>
<script type="module">
import * as FB from "/render/flyBody.mjs";
import * as FP from "/render/flyPaint.mjs";
const c = document.getElementById("c"), ctx = c.getContext("2d");
function one(t, size) {
    const a = performance.now();
    const pose = FB.poseAt("rest", t, { gait: 1 }), cam = FP.fitCam(pose, { ...FP.DEFAULT_CAM });
    const r = FP.paintFly(pose, cam, size, size);
    const b = performance.now();
    ctx.putImageData(new ImageData(r.data, size, size), 0, 0);
    return { paint: b - a, total: performance.now() - a, hash: r.hash };
}
window.__bare = { ready: true, hot(n, size) { const out = []; for (let i = 0; i < n; i++) out.push(one(0.5 + i * 0.01, size)); return out; } };
</script>`;

function serve() {
    const srv = http.createServer((q, s) => {
        const u = decodeURIComponent(String(q.url).split("?")[0]);
        if (u === "/__paintlong.html") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end(BARE); }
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
        if (P.put.length > n0) P.frames.push({ at: a, total: d, ctor: P.ctor[P.ctor.length - 1], put: P.put[P.put.length - 1], st: window.__fly ? window.__fly.state : "", src: window.__fly ? window.__fly.source : "" });
    });
    const ID = window.ImageData;
    window.ImageData = function (...args) { const a = performance.now(); const o = new ID(...args); P.ctor.push(performance.now() - a); return o; };
    const put = CanvasRenderingContext2D.prototype.putImageData;
    CanvasRenderingContext2D.prototype.putImageData = function (...args) { const a = performance.now(); const r = put.apply(this, args); P.put.push(performance.now() - a); return r; };
};

const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) say("no browser on this box, so the probe is NOT READ: " + skip);
else {
    const srv = await serve(), origin = `http://${SECURE_HOST}:${srv.address().port}`, launchArgs = webglLaunchArgs().args;
    const launch = () => chromium.launch({ executablePath: HEADLESS_SHELL, args: launchArgs });
    let hotMedian = 0, nodeMedian = 0, UA = "";
    try {
        // ---------------------------------------------------------------------------------------------------------------------------------------------------------------
        sec("1. THE SAME-JOB REFERENCE: THE HOT LOOP, IN A BARE PAGE AND IN NODE");
        {
            const b = await launch(), ctx = await b.newContext({ viewport: { width: 143, height: 210 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
            try {
                watch(page, origin, rec);
                await page.goto(`${origin}/__paintlong.html`);
                await page.waitForFunction(() => window.__bare && window.__bare.ready === true, null, { timeout: 30000 });
                const hot = await page.evaluate((s) => window.__bare.hot(400, s), SIZE);
                const pageHash = await page.evaluate((s) => window.__bare.hot(1, s)[0].hash, SIZE);
                const nodeMs = [];
                for (let i = 0; i < 230; i++) { const a = performance.now(), pose = FB.poseAt("rest", 0.5 + i * 0.01, { gait: 1 }); FP.paintFly(pose, FP.fitCam(pose, { ...FP.DEFAULT_CAM }), SIZE, SIZE); if (i >= 30) nodeMs.push(performance.now() - a); }
                const nPose = FB.poseAt("rest", 0.5, { gait: 1 }), nodeHash = FP.paintFly(nPose, FP.fitCam(nPose, { ...FP.DEFAULT_CAM }), SIZE, SIZE).hash;
                hotMedian = median(hot.slice(-200).map((r) => r.paint)); nodeMedian = median(nodeMs);
                ok("the reference ran what was asked: 400 hot paints, every time finite and not negative, and no page error or request outside the origin", hot.length === 400 && hot.every((r) => Number.isFinite(r.paint) && r.paint >= 0 && Number.isFinite(r.total) && r.total >= r.paint) && rec.errors.length === 0 && rec.outside.length === 0, rec.errors.join(" | "));
                ok("the bare page paints the modules' picture: its hash at t = 0.5 is the hash node's painter gives for the same pose and camera at 143", pageHash === nodeHash && /^[0-9a-f]{8}$/.test(String(pageHash)), `${pageHash} / ${nodeHash}`);
                say(`the hot loop in this job: median pose + camera + paintFly ${f2(hotMedian)} ms in the page (median of the last 200 of 400), ${f2(nodeMedian)} ms in node (median of 200 after 30 warm-up paints)`);
            } finally { await b.close(); }
        }
        // ---------------------------------------------------------------------------------------------------------------------------------------------------------------
        const loads = [];
        for (const label of ["first load", "second load"]) {
            sec(`2. THE REAL PAGE AT REST FOR ${WATCH_MS / 1000} s, ${label.toUpperCase()}, IN ITS OWN BROWSER LAUNCH (QC4's setup: 143 x 210, embed)`);
            const b = await launch();
            try {
                const ctx = await b.newContext({ viewport: { width: 143, height: 210 } }), page = await ctx.newPage(), rec = { errors: [], outside: [], urls: [] };
                await ctx.addInitScript(INSTRUMENT);
                watch(page, origin, rec);
                await page.goto(`${origin}/fly-avatar.html?embed=1&worker=0`);   // 2026-12-27: the page paints in a worker now (docs/fly-avatar-worker.md); worker=0 is the painting this probe was registered on
                const ready = await page.waitForFunction(() => window.__flyReady === true, null, { timeout: 30000 }).then(() => true, () => false);
                ok(`the instrumented page became ready (window.__flyReady) within 30 s, ${label}, so the series below is the page's and not a timeout's`, ready);
                if (!ready) throw new Error("the instrumented page never became ready; there is nothing to read");
                await sleep(400);
                const a = await page.evaluate(() => ({ p: window.__fly.paintMs, w: performance.now(), f: window.__fly.frames, idx: window.__probe.frames.length }));
                await sleep(WATCH_MS);
                const z = await page.evaluate(() => ({ p: window.__fly.paintMs, w: performance.now(), f: window.__fly.frames, s: window.__fly.state, src: window.__fly.source, size: window.__fly.size, all: window.__probe.frames.length, ctor: window.__probe.ctor.length, put: window.__probe.put.length }));
                const raw = await page.evaluate((i) => window.__probe.frames.slice(i), a.idx);
                const series = raw.map((r) => ({ total: r.total, ctor: r.ctor, put: r.put, t: r.at - a.w, st: r.st, src: r.src }));
                if (!UA) UA = await page.evaluate(() => navigator.userAgent + " | hardwareConcurrency " + navigator.hardwareConcurrency + " | deviceMemory " + (navigator.deviceMemory === undefined ? "n/a" : navigator.deviceMemory) + " | devicePixelRatio " + devicePixelRatio);
                const counted = z.p - a.p, sumTotals = series.reduce((s, r) => s + r.total, 0), wins = windowsOf(series), inWins = wins.reduce((s, w) => s + w.n, 0);
                const gaps = series.slice(1).map((r, i) => r.t - series[i].t);
                // *** THE FIRST READ OF THIS GATE CAUGHT ITS OWN PREMISE: the register says "at rest" for the whole 40 s, and the page does not rest that long -- its idle source starts behaviours (the state is read below, per frame) and a moving state paints every
        // 66 ms, not every 250 ms. The old row (every gap near 250 ms) went red on both loads, and the row below, which asserted the final state only, had passed. Rows now: the SOURCE read per frame (idle throughout) and the page's two rhythms. ***
        // *** AND THE SECOND FIX OF THE SAME ROW, FOUND BY THE SECOND READ: the page's own code (a comment in its frame loop: "after a long idleness the fly acts out a recorded episode") starts an automatic REPLAY after about 20 s with no message,
        // so "idle" alone is wrong too; the page's own two sources are idle and replay, and the row now says that and nothing wider. ***
        ok(`LA1: the instrumented page, ${label}, reproduces QC4's setup for the whole window: at least 140 painted frames in ${WATCH_MS / 1000} s, painted at size 143, from the page's own two sources on EVERY painted frame (idle, and the automatic replay it starts after a long idleness; no message, no picker), no page error, nothing outside the origin`,
                    series.length >= 140 && z.size === SIZE && series.every((r) => r.src === "idle" || r.src === "replay") && rec.errors.length === 0 && rec.outside.length === 0, `${series.length} frames, size ${z.size}, sources ${[...new Set(series.map((r) => r.src))].join("/")}, ${rec.errors.length} errors, ${rec.outside.length} outside`);
                ok(`the wrappers saw exactly the page's own frames, ${label}: one frame record, one ImageData and one putImageData for every frame the page counted`, z.all === z.f && z.ctor === z.f && z.put === z.f, `page ${z.f}, records ${z.all}, ImageData ${z.ctor}, putImageData ${z.put}`);
                ok(`LA1: the probe is honest about the page's counter, ${label}: over the whole window the sum of the frame callbacks' totals is within 15 percent of the page's own paintMs counter, and the frame counts agree`, series.length === z.f - a.f && Math.abs(sumTotals - counted) / counted <= 0.15, `sum of callbacks ${f2(sumTotals)} ms, the page's counter ${f2(counted)} ms (${f2(100 * (sumTotals - counted) / counted)} percent)`);
                ok(`the eight windows partition the series, ${label}: every frame's callback began inside one of them (the window ran ${f2((z.w - a.w) / 1000)} s) and their milliseconds add to the series' to 1e-6`, inWins >= series.length - 2 && Math.abs(wins.reduce((s, w) => s + w.ms, 0) - series.filter((r) => r.t < WATCH_MS).reduce((s, r) => s + r.total, 0)) < 1e-6, `${inWins} of ${series.length} frames in the eight windows`);
                const nearRhythm = gaps.filter((g) => (g >= 50 && g <= 85) || (g >= 235 && g <= 320)).length;
                ok(`the page painted at its two rhythms, ${label}: at least 90 percent of the gaps between painted frames are near 66 ms (a moving state) or near 250 ms (rest), within the browser's frame grid`, nearRhythm >= 0.9 * gaps.length, `${nearRhythm} of ${gaps.length} gaps; median gap ${f2(median(gaps))} ms`);
                console.log("\n    window     frames   at rest   painting ms   share percent   mean ms   fastest   slowest");
                wins.forEach((w, k) => console.log(`    ${String(k * 5).padStart(2)}-${String(k * 5 + 5).padEnd(2)} s   ${String(w.n).padStart(5)}   ${String(w.frames.filter((r) => r.st === "rest").length).padStart(7)}   ${f2(w.ms).padStart(11)}   ${f2(100 * w.share).padStart(13)}   ${f2(w.mean).padStart(7)}   ${f2(w.min).padStart(7)}   ${f2(w.max).padStart(7)}`));
                // the per-state reading (ADDED AFTER THE FIRST READ, no forecast, not scored): what each state the idle source visits costs per frame and per second of wall time
                const inWin = series.filter((r) => r.t < WATCH_MS), byState = new Map();
                for (const r of inWin) { const e = byState.get(r.st) || { st: r.st, n: 0, ms: 0 }; e.n++; e.ms += r.total; byState.set(r.st, e); }
                const stateRows = [...byState.values()].sort((x, y) => y.ms - x.ms);
                const bySrc = new Map();
                for (const r of inWin) { const e = bySrc.get(r.src) || { src: r.src, n: 0, ms: 0, first: r.t, last: r.t }; e.n++; e.ms += r.total; e.last = r.t; bySrc.set(r.src, e); }
                console.log("\n    source            frames   per second   mean ms   share of wall percent   first seen s   last seen s");
                [...bySrc.values()].sort((x, y) => y.ms - x.ms).forEach((e) => console.log(`    ${e.src.padEnd(15)}   ${String(e.n).padStart(6)}   ${f2(e.n / (WATCH_MS / 1000)).padStart(10)}   ${f2(e.ms / e.n).padStart(7)}   ${f2(100 * e.ms / WATCH_MS).padStart(21)}   ${f2(e.first / 1000).padStart(12)}   ${f2(e.last / 1000).padStart(11)}`));
                REPORT.table(`2: the real page's sources over ${WATCH_MS / 1000} s, ${label}`, ["source", "frames", "per second", "mean ms", "share of wall percent", "first seen s", "last seen s"], [...bySrc.values()].sort((x, y) => y.ms - x.ms).map((e) => [e.src, e.n, r2(e.n / (WATCH_MS / 1000)), r2(e.ms / e.n), r2(100 * e.ms / WATCH_MS), r2(e.first / 1000), r2(e.last / 1000)]));
                console.log("\n    state (painted)   frames   per second   mean ms   share of wall percent");
                stateRows.forEach((e) => console.log(`    ${e.st.padEnd(15)}   ${String(e.n).padStart(6)}   ${f2(e.n / (WATCH_MS / 1000)).padStart(10)}   ${f2(e.ms / e.n).padStart(7)}   ${f2(100 * e.ms / WATCH_MS).padStart(21)}`));
                REPORT.table(`2: the real page's states over ${WATCH_MS / 1000} s, ${label}`, ["state", "frames", "per second", "mean ms", "share of wall percent"], stateRows.map((e) => [e.st, e.n, r2(e.n / (WATCH_MS / 1000)), r2(e.ms / e.n), r2(100 * e.ms / WATCH_MS)]));
                console.log("");
                wins.forEach((w, k) => console.log(`    ${String(k * 5).padStart(2)} s: ${w.frames.map((r) => f2(r.total)).join(" ")}`));
                console.log("");
                const lateFr = series.filter((r) => r.t >= LATE[0] && r.t < LATE[1]), lateMs = lateFr.reduce((s, r) => s + r.total, 0);
                const L = { label, series, wins, first: wins[0], late: { n: lateFr.length, ms: lateMs, share: lateMs / (LATE[1] - LATE[0]), mean: lateMs / lateFr.length }, writeShare: mean(series.map((r) => r.ctor + r.put)) / mean(series.map((r) => r.total)), counted, wall: z.w - a.w };
                say(`${label}: QC4's window (0-5 s) reads ${f2(100 * L.first.share)} percent; the late window (25-35 s) reads ${f2(100 * L.late.share)} percent (${L.late.n} frames, ${f2(L.late.mean)} ms a frame, ${f2(L.late.mean / hotMedian)} times this job's hot loop); the canvas write is ${f2(100 * L.writeShare)} percent of the mean frame over the whole window`);
                loads.push(L);
                REPORT.table(`2: the real page at rest, ${label}, per 5 s window`, ["window start s", "frames", "painting ms", "share percent", "mean ms", "fastest ms", "slowest ms"], wins.map((w, k) => [k * 5, w.n, r2(w.ms), r2(100 * w.share), r2(w.mean), r2(w.min), r2(w.max)]));
                await ctx.close();
            } finally { await b.close(); }
        }
        // ---------------------------------------------------------------------------------------------------------------------------------------------------------------
        sec("3. THE REGISTERED READINGS (scored on the rig; reference lines elsewhere)");
        {
            const [A, B] = loads, ratio = (x, y) => x / y;
            say(`environment: ${UA}`);
            reading("LA2", A.first.share >= 0.06 && A.first.share <= 0.12, `the first window of the first load reads ${f2(100 * A.first.share)} percent of its wall time painting (registered 6 to 12 percent; the two earlier rig readings were 10.58 and 7.95)`);
            reading("LB1", A.late.share <= 0.7 * A.first.share, `the late window's share is ${f2(100 * A.late.share)} percent against the first window's ${f2(100 * A.first.share)} percent in the first load: ${f2(ratio(A.late.share, A.first.share))} times (registered 0.7 or less)`);
            reading("LB2", A.late.share <= 0.05, `the late window's share of wall time is ${f2(100 * A.late.share)} percent in the first load (registered 5 percent or less; the 5 is for this question and is not a proposal for QC4's bound)`);
            reading("LB3", ratio(A.late.mean, hotMedian) >= 1.5 && ratio(A.late.mean, hotMedian) <= 3, `the late window's mean per frame is ${f2(A.late.mean)} ms, ${f2(ratio(A.late.mean, hotMedian))} times this job's hot loop of ${f2(hotMedian)} ms (registered 1.5 to 3)`);
            reading("LC1", ratio(B.first.share, A.first.share) >= 0.67 && ratio(B.first.share, A.first.share) <= 1.5, `the second load's first window reads ${f2(100 * B.first.share)} percent against the first load's ${f2(100 * A.first.share)} percent: ${f2(ratio(B.first.share, A.first.share))} times (registered 0.67 to 1.5)`);
            reading("LC2", ratio(B.late.share, A.late.share) >= 0.67 && ratio(B.late.share, A.late.share) <= 1.5, `the second load's late window reads ${f2(100 * B.late.share)} percent against the first load's ${f2(100 * A.late.share)} percent: ${f2(ratio(B.late.share, A.late.share))} times (registered 0.67 to 1.5)`);
            say(`printed ratios, not asserted: second load's late window against its own first window ${f2(ratio(B.late.share, B.first.share))} times; the first load's windows by share percent: ${A.wins.map((w) => f2(100 * w.share)).join(", ")}; the second's: ${B.wins.map((w) => f2(100 * w.share)).join(", ")}`);
            REPORT.table("3: the two loads against the same-job hot loop", ["load", "first window share percent", "late window share percent", "late mean ms", "hot loop ms", "late mean over hot", "canvas write percent"],
                [[1, ...[100 * A.first.share, 100 * A.late.share, A.late.mean, hotMedian, ratio(A.late.mean, hotMedian), 100 * A.writeShare].map(r2)], [2, ...[100 * B.first.share, 100 * B.late.share, B.late.mean, hotMedian, ratio(B.late.mean, hotMedian), 100 * B.writeShare].map(r2)]]);
        }
    } finally { srv.close(); }
}

const secs = (Date.now() - t0) / 1000;
reading("LD2", secs <= (RIG ? 220 : 130), `this gate took ${secs.toFixed(1)} s on this ${process.platform} machine (registered: 130 s or less on the sandbox, 220 s or less on the rig, which is win32)`);
if (readings.length) REPORT.table("the registered rows read by this gate on the rig", ["row", "held or missed", "what was read"], readings);
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${secs.toFixed(1)} s${RIG ? `; ${readings.filter((r) => r[1] === "held").length} of ${readings.length} registered readings held` : "; the registered readings are scored on the rig"})`);
exitCleanly(fails ? 1 : 0);
