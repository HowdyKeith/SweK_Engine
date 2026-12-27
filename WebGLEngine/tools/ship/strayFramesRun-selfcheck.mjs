#!/usr/bin/env node
// WebGLEngine/tools/ship/strayFramesRun-selfcheck.mjs -- the rare slow frames of the engine page, and what the page and the browser's graphics process were doing in each
//
// REGISTERED in docs/stray-slow-frames.md; the row names are that document's. Keith, 2026-12-27: "Find the stray frames".
//
// The page stands still on a hill (tools/ship/hitchPage.mjs) for twenty stretches of 15 s, each under a browser trace (the register says 30 s: a trace of that length may be too large to read back). Then a page with nothing but a canvas, kept busy to 16 ms a
// frame, for eight: the control.
//
// THAT WAS READ ONCE, ON 2026-12-27 (section 6; its steps are in git at 47421cc87). What the page is opened for now is section 7, the lighter look: six stretches of 90 s, without a trace and with a light one in turns,
// the page writing down the parts of each frame itself, and the rest after 5 minutes switched off.
//
// IT STAYS OUT OF AN ORDINARY SWEEP, as tools/ship/frameHitchRun-selfcheck.mjs does: it opens the page in a peer job that asks for it by name, or with SWEK_HITCH_RUN=1. SWEK_HITCH_SOFT=1 rehearses it, short,
// on a software renderer, where the readings mean nothing.
//
// FAULTS PLANTED IN THE READER BY HAND ON 2026-12-27 (reds, all in section 2): a wait for the card counts 1; a wrapping counts 1; one frame off 1; a wait of the page is its cause 1; in the placing of a frame: the machine is asked last 1; the call is asked after the code 1; what the code usually takes is not taken off 1; the outermost work is named, and
// what a piece of work usually takes is not taken off: 0 AND 0 AT FIRST, the trace made by hand was mended for them: 1 and 1.
//
//   node tools/ship/peerJobsCmd.mjs request --gate tools/ship/strayFramesRun-selfcheck.mjs --platform win32 --peers greener --timeout-s 1800
"use strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { hardwareLadder, climb, probeRenderer, SOFT } from "./hardwareLadder.mjs";
import { startBridge } from "./pageOpen.mjs";
import { openLand } from "./hitchPage.mjs";
import { causesOf, workOf, slowOf, placeOf, MARK } from "./frameHitch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now();
let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (m) => console.log("  ----  " + m), head = (m) => console.log(`\n${m}   [${((Date.now() - t0) / 1000).toFixed(0)} s]`), end = () => { console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exit(fails ? 1 : 0); };
process.on("uncaughtException", (e) => { ok(`the gate threw before its summary line: ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`, false); end(); });
const f1 = (x) => x.toFixed(1);

head("1. THE REGISTER AND THE RULE FOR RUNNING");
const doc = fs.readFileSync(path.join(ENG, "docs/stray-slow-frames.md"), "utf8"), cut = doc.indexOf("\n## 6.");
ok("the register (everything before its score) is as it was committed", crypto.createHash("sha256").update(cut < 0 ? doc : doc.slice(0, cut)).digest("hex") === "7b8dc180303c70bc3220edcb5869a8a388f6c49dc94a9622175a4a4a5eb157ed");
const seven = doc.slice(doc.indexOf("\n## 7.")), cut8 = seven.indexOf("\n## 8.");
ok("and so is the register of the lighter look", crypto.createHash("sha256").update(cut8 < 0 ? seven : seven.slice(0, cut8)).digest("hex") === "9621ce29175a47b488cdc033d84a9b8d1d06cc2e6a66a5f0789b80ed859f4595");
const asked = (dir, env) => env.SWEK_HITCH_RUN === "1" || /(^|[\\/])swek-peerjob-gate-strayframesrun-/i.test(dir);
ok("it opens the page in a job that asks for it by name and nowhere else", asked("C:\\T\\swek-peerjob-gate-strayframesrun-0c998467-x\\WebGLEngine", {}) && !asked("C:\\T\\swek-peerjob-verify-0c998467-x\\WebGLEngine", {}) && !asked("/home/u/SweK_Engine/WebGLEngine", {}) && asked("/x", { SWEK_HITCH_RUN: "1" }));

head("2. THE READER, ON A TRACE MADE BY HAND");
const WAIT = /^(readPixels|getParameter|getError|finish|isEnabled|clientWaitSync|getProgramParameter|checkFramebufferStatus)$/, waits = (n) => WAIT.test((n || "").split(" ")[0]);
/** The registered rule: named by the page's own function unless that only waits, else by what the browser or its graphics process did meanwhile. */
const causeOf = (page, work) => (page.name && !waits(page.name) ? page.name : work.name ? `${work.name} (${work.where})` : "");
{
    // 30 frames of 16 ms on the page (1/1), 4 of them 70. The graphics process (2/2) draws 10 in each; in the first slow one it links a program inside a batch, in the second the page's thread collects garbage, in the third a wrapping is long and the drawing takes 40, which is 30 more than it does, in the fourth it only waits for the card.
    const ev = [{ ph: "M", name: "process_name", pid: 2, tid: 0, args: { name: "GPU Process" } }, { ph: "M", name: "thread_name", pid: 2, tid: 2, args: { name: "CrGpuMain" } }, { ph: "M", name: "process_name", pid: 1, tid: 0, args: { name: "Renderer" } }, { ph: "M", name: "thread_name", pid: 1, tid: 1, args: { name: "CrRendererMain" } }];
    const X = (pid, name, ts, ms, args) => ev.push({ ph: "X", pid, tid: pid, name, ts, dur: ms * 1000, args }), slow = []; let t = 1000;
    for (let i = 0; i <= 30; i++) { ev.push({ name: MARK, ph: "R", ts: t, pid: 1, tid: 1 }); const k = [8, 15, 22, 26].indexOf(i), ms = k < 0 ? 16 : 70; X(2, "CommandBuffer::Flush", t, k < 0 ? 11 : 66); X(2, "Draw", t + 100, k === 2 ? 40 : 10); if (k === 0) { X(2, "useProgram", t + 10900, 54.5); X(2, "linkProgram", t + 11000, 54, { name: "sky" }); X(2, "compile", t + 12000, 20); } if (k === 1) X(1, "MajorGC", t + 5000, 55); if (k === 3) X(2, "FramebufferVk::readPixelsImpl", t + 11000, 55); if (k >= 0) slow.push({ from: t, to: t + ms * 1000 }); t += ms * 1000; }
    const w = workOf(ev, slow); ok("!! the innermost work that holds the extra time is named, with the place it ran in; a part too small is not, nor what is always there, nor a wrapping, nor a wait for the card", w.map((x) => `${x.name}@${x.where}`).join("|") === "linkProgram@GPU Process, CrGpuMain|MajorGC@Renderer, CrRendererMain|@|@" && w[3].most.join().includes("readPixelsImpl") && w[0].more.includes("sky") && Math.abs(w[0].share - 1) < 1e-9, w.map((x) => `${x.name || "(none)"} ${x.share.toFixed(2)}`).join("; "));
    const c = [["walk a.js:1", "Draw"], ["getParameter", "linkProgram"], ["readPixels", ""], ["", "MajorGC"], ["", ""]].map(([p, n]) => causeOf({ name: p }, { name: n, where: "x" })); ok("!! a wait of the page is not a cause by itself: it takes its name from what the graphics process did, or has none", c.join("|") === "walk a.js:1|linkProgram (x)||MajorGC (x)|", c.join("|"));
}
{
    const U = { ms: 16, loop: 8, read: 6 }, F = (o) => placeOf({ ms: 76, loop: 8, read: 6, calls: [], scripts: [], still: 0, ...o }, U), g = { name: "getParameter", ms: 55, by: "render sky.js:1" };
    const p = [F({ loop: 65, calls: [g] }), F({ loop: 68 }), F({ read: 60 }), F({ scripts: [{ name: "timer x.js", ms: 50 }] }), F({ loop: 65, calls: [g], still: 58 }), F({ loop: 30, read: 28 }), F({ loop: 40, calls: [{ ...g, ms: 20 }] })].map((x) => x.place);
    ok("!! a frame's extra time is placed: in the graphics call before the code that made it, in the code, the reading back, a script beside it, the machine before all; and nowhere when it is spread", p.join("|") === "getParameter in render sky.js:1|the engine's frame code|the reading back|a script beside the frame: timer x.js|the machine: the idle clock stood still too||", p.join("|"));
}
if (!asked(ENG, process.env)) { say("THE PAGE IS NOT OPENED: this is not a job that asks for it (SWEK_HITCH_RUN=1 runs it here, about 11 minutes)"); end(); }

const soft = process.env.SWEK_HITCH_SOFT === "1", { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { ok("there is a browser to draw with", false, skip); end(); }
head("3. THE CARD");
let args = webglLaunchArgs().args, name = "";
if (soft) name = await probeRenderer(chromium, args); else { const c = await climb(hardwareLadder(process.platform), (a) => probeRenderer(chromium, a)); args = c.rung.args; name = c.won ? c.won.renderer : ""; }
ok("!! a real card draws, not the processor", !!name && (soft || !SOFT.test(name)), name + (soft ? " -- a rehearsal" : "")); if (!name) end();
const bridge = await startBridge(ENG), LIGHT = ["blink.user_timing", "disabled-by-default-v8.gc", "gpu", "gpu.angle", "disabled-by-default-gpu.service"], LONG = soft ? 10000 : 90000;
const b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: [...args, "--disable-frame-rate-limit", "--disable-gpu-vsync", "--enable-precise-memory-info"] });
/** On the page, once: every graphics call and every frame callback is timed, and the browser's long-frame report is kept. */
const instrument = () => {
    const R = window.__s = { calls: [], loafs: [], loop: 0, on: false }, P = WebGL2RenderingContext.prototype, now = () => performance.now();
    for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (typeof d.value !== "function") continue; const o = d.value; P[k] = function (...a) { const t = now(), r = o.apply(this, a), ms = now() - t; if (ms > 8 && !R.mine) R.calls.push({ at: t, name: k, ms, by: (new Error().stack || "").split("\n").slice(2, 5).map((s) => s.trim().replace(/^at /, "").replace(/https?:\/\/[^/]*\//, "")).join(" < ") }); return r; }; }
    const raf = R.raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (cb) => raf((t) => { const a = now(); try { cb(t); } finally { R.loop += now() - a; } });
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) R.loafs.push({ at: e.startTime, ms: e.duration, scripts: e.scripts.map((s) => ({ at: s.startTime, ms: s.duration, name: `${s.invokerType} ${s.invoker} ${s.sourceFunctionName || ""} ${(s.sourceURL || "").split("/").slice(3).join("/")}`.slice(0, 160) })) }); }).observe({ type: "long-animation-frame", buffered: false }); } catch { R.noLoaf = true; }
};
/** Frames for `ms`, each with its parts: what the frame callbacks took, the one read back that ends it, and the heap. */
const frames = ([ms, mark]) => new Promise((done) => {
    const R = window.__s, gl = window.renderer.gl, px = new Uint8Array(4), out = [], t0 = performance.now(); let last = 0, heap = 0; R.calls.length = R.loafs.length = 0; R.loop = 0;
    const f = () => { const a = performance.now(); R.mine = true; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); R.mine = false; const t = performance.now(), h = performance.memory?.usedJSHeapSize || 0; performance.mark(mark); if (last) out.push({ from: last, at: last - t0, ms: t - last, loop: R.loop, read: t - a, heap: (h - heap) / 1e6 }); R.loop = 0; last = t; heap = h; if (t - t0 < ms) R.raf(f); else setTimeout(() => done({ out, calls: R.calls, loafs: R.loafs, origin: performance.timeOrigin, no: R.noLoaf ? "no long-frame report" : "" }), 500); };
    R.raf(f);
});
/** The idle clock: this process, which has nothing else to do while the page is watched, wakes as often as it can and notes each time it could not for more than 20 ms (the register says a worker of the page). */
let wakes = 0, stood = [], lastWake = 0; const tick = () => { const n = performance.timeOrigin + performance.now(); if (lastWake && n - lastWake > 20) stood.push([lastWake, n]); lastWake = n; wakes++; };
head("4. THE ENGINE PAGE, STANDING STILL");
const mid = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1], { page, errors } = await openLand(b, bridge.base, { width: soft ? 320 : 1920, height: soft ? 180 : 1080 }), all = [];
await page.evaluate(instrument); await page.evaluate(() => { window.visibility.setIdleAfter(1e9); }); const sizes = []; let woke = true;
for (let i = 0; i < (soft ? 2 : 6); i++) {
    const light = i % 2 === 1; if (light) await b.startTracing(page, { categories: LIGHT });
    const w0 = await page.evaluate(() => window.caveDwellerSpawner.waves); wakes = 0; stood = []; lastWake = 0; const clockwork = setInterval(tick, 1), r = await page.evaluate(frames, [LONG, MARK]); clearInterval(clockwork); r.still = stood.map((x) => x.map((v) => v - r.origin)); const waves = await page.evaluate(() => window.caveDwellerSpawner.waves) - w0, s = slowOf(r.out), usual = { ms: s.half, loop: mid(r.out.map((f) => f.loop)), read: mid(r.out.map((f) => f.read)) }; sizes.push(s.half); woke = woke && wakes > LONG / 25;
    let ev = null; if (light) { // (the light trace leaves out the page's timeline: 90 s of it would be too much to read back)
        const buf = await b.stopTracing(); ev = buf.length < 5e8 ? JSON.parse(buf).traceEvents : null; if (!ev) say(`the light trace is ${(buf.length / 1e6).toFixed(0)} MB, too large to read`); }
    say(`${light ? "light trace" : "no trace"}: ${LONG / 1000} s, ${r.out.length} frames, the usual one ${f1(usual.ms)} ms (frame code ${f1(usual.loop)}, reading back ${f1(usual.read)}), ${s.slow.length} slow; ${waves} waves of dwellers; the idle clock woke ${wakes} times and stood still ${r.still.length} times, longest ${f1(Math.max(0, ...r.still.map(([a, z]) => z - a)))} ms${r.no ? "; " + r.no : ""}`);
    const marks = ev ? ev.filter((e) => e.name === MARK && e.ts).map((e) => e.ts).sort((x, y) => x - y) : [];
    for (const k of s.slow) {
        const f = r.out[k], end = f.from + f.ms, cut = (a, z) => Math.max(0, Math.min(z, end) - Math.max(a, f.from));
        const x = { ...f, light, calls: r.calls.filter((c) => c.at < end && c.at + c.ms > f.from), scripts: r.loafs.flatMap((l) => l.scripts).filter((c) => cut(c.at, c.at + c.ms) > 0 && !/requestAnimationFrame|FrameRequest/.test(c.name)).map((c) => ({ ...c, ms: cut(c.at, c.at + c.ms) })), still: Math.max(0, ...r.still.map(([a, z]) => cut(a, z))) };
        x.place = placeOf(x, usual); if (marks.length > k + 1) x.work = workOf(ev, [{ from: marks[k], to: marks[k + 1] }])[0]; all.push(x);
        if (all.length <= 60) { say(`   ${(f.at / 1000).toFixed(1)} s, ${f1(f.ms)} ms: ${x.place.place || "(not placed)"} ${x.place.share.toFixed(2)}`); say(`      frame code ${f1(f.loop)}, reading back ${f1(f.read)}, the rest ${f1(f.ms - f.loop - f.read)}; heap ${f.heap > 0 ? "+" : ""}${f1(f.heap)} MB; idle clock still ${f1(x.still)}; calls ${x.calls.map((c) => `${c.name} ${f1(c.ms)} by ${c.by}`).join(" / ") || "none"}; scripts ${x.scripts.slice(0, 3).map((c) => `${c.name} ${f1(c.ms)}`).join(" / ") || "none"}`); if (x.work) say(`      the browser: ${x.work.name ? `${x.work.name} ${f1(x.work.ms)} ms ${x.work.more}` : "(no one piece)"}   most: ${x.work.most.join("; ") || "-"}`); }
    }
}
head("5. THE ROWS OF THE LIGHTER LOOK");
const held = soft ? " (a rehearsal: not held)" : "", rate = (l) => all.filter((x) => x.light === l).length / ((soft ? 1 : 3) * LONG / 60000), placed = all.filter((x) => x.place.place).length;
ok("the page raised no error, it was awake to the end, and so was the idle clock", !errors.length && woke && Math.min(...sizes) > Math.max(...sizes) / 2, errors.slice(0, 2).join(" | ") + sizes.map(f1).join(" ") + " ms");
say(`SB1 READING: ${rate(false).toFixed(1)} strays a minute without a trace, ${rate(true).toFixed(1)} with the light one; ${all.length} in all`);
const by = new Map(); for (const x of all) by.set(x.place.place || "(not placed)", (by.get(x.place.place || "(not placed)") || 0) + 1); say(`   ${[...by].sort((p, c) => c[1] - p[1]).map(([k, n]) => `${n} x ${k}`).join("; ") || "none"}`);
ok(`!! SB2: at least 8 in 10 strays are placed${held}`, soft || (all.length > 0 && placed >= 0.8 * all.length), `${placed} of ${all.length}`);
say(`K2 waits for the graphics process: ${all.filter((x) => x.place.place === "the reading back" || /^\w+ in /.test(x.place.place)).length} of ${all.length}   K3 the idle clock stood still too: ${all.filter((x) => x.place.place.startsWith("the machine")).length}`);
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 5000))]); try { await bridge.stop(); } catch { /* it is going */ }
end();
