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
// THAT TOO WAS READ ONCE, ON 2026-12-27 (section 8; its steps are in git at a72daa488), and section 9, 50 dwellers on the old code of the land and on the new (section 11; its steps are in git at 8cf1efc46).
// Section 13, the seven files that wrote to the page in every frame, was read once on 2026-12-31 (section 15; its steps are in git at 41156039c).
// Section 16, the renderer's list of tiles, was read once on 2026-12-31 (section 17; its steps are in git at 0c1e645cf).
// What the page is opened for now is section 18, a reading: the page with the old list and with the new one, old, new, new, old, 12 dwellers in each, 120 s of frames under the browser's record of its own memory,
// and then 45 s without it in which the browser samples which code makes what outlives the small collections.
//
// IT STAYS OUT OF AN ORDINARY SWEEP, as tools/ship/frameHitchRun-selfcheck.mjs does: it opens the page in a peer job that asks for it by name, or with SWEK_HITCH_RUN=1. SWEK_HITCH_SOFT=1 rehearses it, short,
// on a software renderer, where the readings mean nothing.
//
// FAULTS PLANTED IN THE READER BY HAND ON 2026-12-27 (reds, all in section 2): a wait for the card counts 1; a wrapping counts 1; one frame off 1; a wait of the page is its cause 1; in the placing of a frame: the machine is asked last 1; the call is asked after the code 1; what the code usually takes is not taken off 1; the outermost work is named, and
// what a piece of work usually takes is not taken off: 0 AND 0 AT FIRST, the trace made by hand was mended for them: 1 and 1.
// AND ON 2026-12-31 IN THE READER OF THE PAGE'S MEMORY (reds): a worker's memory counts 3; and 1 each: outside the marks counts; a start is used twice; the frame is one off; what left counts against; buffers are not taken from the browser's;
// parts are counted twice in the whole; a part keeps what lies in it, or is not cut at the frame's end; other work counts as clearing; smallest parts first; makers are not put together; their children are left out.
//
//   node tools/ship/peerJobsCmd.mjs request --gate tools/ship/strayFramesRun-selfcheck.mjs --platform win32 --peers Greener,greener --timeout-s 1800
"use strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { hardwareLadder, climb, probeRenderer, SOFT } from "./hardwareLadder.mjs";
import { startBridge } from "./pageOpen.mjs";
import { openLand, codeBefore } from "./hitchPage.mjs";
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
const nine = doc.slice(doc.indexOf("\n## 9.")), cut10 = nine.indexOf("\n## 10.");
ok("and so is the register of the repair", crypto.createHash("sha256").update(cut10 < 0 ? nine : nine.slice(0, cut10)).digest("hex") === "37cd6ed083f54f8e0df69f37dd940bc28eda03335270e6ec7fd3b31780417daf");
const page13 = doc.slice(doc.indexOf("\n## 13.")), cut14 = page13.indexOf("\n## 14.");
ok("and so is the register of what fills the page's memory", crypto.createHash("sha256").update(cut14 < 0 ? page13 : page13.slice(0, cut14)).digest("hex") === "1bb6f423639b40a9019b419f0cb6866e4e7dc9e4f9dd93bdeaa5f620e0782415");
const tiles16 = doc.slice(doc.indexOf("\n## 16.")), cut17 = tiles16.indexOf("\n## 17.");
ok("and so is the register of the list of tiles", crypto.createHash("sha256").update(cut17 < 0 ? tiles16 : tiles16.slice(0, cut17)).digest("hex") === "f07beb5dba5025caeccb0b66cca3f2abba85c89a5d06b8b51c18d4802c6281c1");
const why18 = doc.slice(doc.indexOf("\n## 18.")), cut19 = why18.indexOf("\n## 19.");
ok("and so is the register of why each clear-up starts", crypto.createHash("sha256").update(cut19 < 0 ? why18 : why18.slice(0, cut19)).digest("hex") === "190b2e2d1570737feaf540d7b41bcedb4ecc1ef705287219738792c3df23f12c");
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
/**
 * What the browser wrote about the memory of the engine that runs the page: on the thread that sets the frames' marks, from the first mark to the last; the page's workers have engines and collections of their own.
 * ups: each major collection { at s, ms, frame, start: { by, old, oldLimit, all, allLimit } or null }; grew: MB that came between one collection and the next, by kind; clearing(k): of frame k { ms, parts }.
 */
const memoryOf = (events) => {
    const m = events.filter((e) => e.name === MARK).sort((a, b) => a.ts - b.ts), id = (e) => `${e.pid}/${e.tid}`; if (m.length < 2) return { marks: m.length, ups: [], grew: { script: 0, browser: 0, buffers: 0 }, clearing: () => ({ ms: 0, parts: [] }) };
    const from = m[0].ts, to = m.at(-1).ts, on = events.filter((e) => id(e) === id(m[0]) && e.ts >= from && e.ts <= to).sort((a, b) => a.ts - b.ts || (b.dur || 0) - (a.dur || 0)), frameOf = (ts) => { let a = 0, b = m.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (m[c].ts <= ts) a = c; else b = c; } return a; };
    let start = null, sizes = null, was = null; const ups = [], grew = { script: 0, browser: 0, buffers: 0 };
    for (const e of on) {
        if (e.name === "V8.GCIncrementalMarkingStart") { const v = e.args?.value; start = v && v.reason ? { by: v.reason, old: v.old_gen_consumed_bytes / 1e6, oldLimit: v.old_gen_allocation_limit / 1e6, all: v.global_consumed_bytes / 1e6, allLimit: v.global_allocation_limit / 1e6 } : null; }
        else if (e.name === "MajorGC" && (e.ph === "X" || e.ph === "B")) { ups.push({ at: (e.ts - from) / 1e6, ms: (e.dur || 0) / 1000, frame: frameOf(e.ts), start }); start = null; }
        else if (e.name === "V8.GCTraceGCNVP") { try { sizes = JSON.parse(e.args.value); } catch { sizes = null; } }
        else if (e.name === "V8.GC_Heap_Stats" && sizes) {
            /* After every collection, small or large, both lines come: together they say what lies in memory. What is more than after the last one came in between. */
            const x = JSON.parse(e.args.stats).external_memory / 1e6, script = sizes.end_old_gen_consumed_size / 1e6, all = sizes.end_global_consumed_size / 1e6, now = { script, buffers: x, browser: all - script - x };
            if (was) for (const k of Object.keys(grew)) grew[k] += Math.max(0, now[k] - was[k]); was = now; sizes = null;
        }
    }
    const G = /^(V8\.GC|V8\.Incremental|CppGC|MajorGC|MinorGC|BlinkGC)/, gc = on.filter((e) => e.ph === "X" && G.test(e.name) && e.dur > 0);
    /** The clearing up inside one frame: its whole time once, and the time each named part takes without the parts inside it. */
    const clearing = (k) => {
        const a = m[k].ts, b = m[k + 1].ts, open = [], own = new Map(); let ms = 0;
        for (const e of gc) { const s = Math.max(a, e.ts), t = Math.min(b, e.ts + e.dur); if (t <= s) continue; while (open.length && open.at(-1).t <= s) open.pop(); const d = (t - s) / 1000; if (open.length) own.set(open.at(-1).name, own.get(open.at(-1).name) - d); else ms += d; own.set(e.name, (own.get(e.name) || 0) + d); open.push({ name: e.name, t }); }
        return { ms, parts: [...own].sort((p, q) => q[1] - p[1]).slice(0, 3).map(([name, d]) => ({ name, ms: d })) };
    };
    return { marks: m.length, seconds: (to - from) / 1e6, ups, grew, clearing };
};
/** Of a sampled profile: MB by the function that made it. */
const makersOf = (p) => { const by = new Map(), walk = (x) => { const f = x.callFrame, k = `${f.functionName || "(anon)"} ${f.url.replace(/^https?:\/\/[^/]*\//, "")}:${f.lineNumber + 1}`; by.set(k, (by.get(k) || 0) + x.selfSize / 1e6); x.children.forEach(walk); }; walk(p.head); return [...by].filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]); };
{
    const T = { pid: 1, tid: 1 }, X = (name, ts, dur, o = {}) => ({ name, ph: "X", ts, dur, ...T, ...o }), k = (ts) => ({ name: MARK, ph: "R", ts, ...T }), begin = (ts, by, o = {}) => X("V8.GCIncrementalMarkingStart", ts, 10, { args: { value: { reason: by, old_gen_consumed_bytes: 30e6, old_gen_allocation_limit: 50e6, global_consumed_bytes: 95e6, global_allocation_limit: 100e6 } }, ...o });
    const mem = (ts, script, all, ext, o = {}) => [{ name: "V8.GCTraceGCNVP", ph: "I", ts, ...T, ...o, args: { value: JSON.stringify({ end_old_gen_consumed_size: script * 1e6, end_global_consumed_size: all * 1e6 }) } }, { name: "V8.GC_Heap_Stats", ph: "I", ts: ts + 1, ...T, ...o, args: { stats: JSON.stringify({ external_memory: ext * 1e6 }) } }];
    const w = { tid: 7 }, ev = [k(100000), k(116000), k(176000), k(192000), X("MajorGC", 50, 9), begin(110000, "all"), X("MajorGC", 120000, 30000), X("V8.GC_MC_EVACUATE", 125000, 20000), X("V8.GC_MC_COPY", 126000, 4000), X("CppGC.Sweep", 170000, 10000), X("Layout", 151000, 5000), X("MajorGC", 121000, 5, w), begin(150000, "worker", w), X("MajorGC", 180000, 1000), X("MajorGC", 300000, 5), ...mem(118000, 20, 60, 30), ...mem(118500, 90, 900, 9, w), ...mem(155000, 25, 80, 35), ...mem(181000, 20, 100, 40)];
    const r = memoryOf(ev.reverse()), c = r.clearing(1), f = (x) => x.toFixed(2), z = memoryOf([X("MajorGC", 1, 1)]);
    ok("!! each major collection of the page is read with its own start, its frame and its time: not a worker's, nor one outside the marks; and one without a start says so", r.ups.length === 2 && r.ups[0].start.by === "all" && r.ups[0].start.allLimit === 100 && r.ups[0].start.old === 30 && r.ups[0].ms === 30 && r.ups[0].frame === 1 && r.ups[1].start === null && r.ups[1].frame === 2 && z.ups.length === 0 && z.marks === 0, JSON.stringify(r.ups));
    ok("!! what came into memory is told apart, script objects, the browser's own and buffers, and what left does not count against it", [r.grew.script, r.grew.browser, r.grew.buffers].map(f).join() === "5.00,30.00,10.00", [r.grew.script, r.grew.browser, r.grew.buffers].map(f).join());
    ok("!! the clearing up in a frame is counted once where parts lie in parts, only as far as it lies in the frame, without other work, and each part without those inside it", f(c.ms) === "36.00" && c.parts.map((p) => p.name + f(p.ms)).join() === "V8.GC_MC_EVACUATE16.00,MajorGC10.00,CppGC.Sweep6.00", JSON.stringify(c));
    const n = (functionName, selfSize, children = []) => ({ callFrame: { functionName, url: "http://x:1/a.js", lineNumber: 4 }, selfSize, children }), t = makersOf({ head: n("(root)", 0, [n("a", 1e6, [n("b", 3e6)]), n("b", 2e6)]) }); ok("!! the makers of memory: one function's parts put together, the largest first", t.map((x) => x[0] + "=" + x[1]).join() === "b a.js:5=5,a a.js:5=1", t.join());
}
if (!asked(ENG, process.env)) { say("THE PAGE IS NOT OPENED: this is not a job that asks for it (SWEK_HITCH_RUN=1 runs it here, about 14 minutes)"); end(); }

const soft = process.env.SWEK_HITCH_SOFT === "1", { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { ok("there is a browser to draw with", false, skip); end(); }
head("3. THE CARD");
let args = webglLaunchArgs().args, name = "";
if (soft) name = await probeRenderer(chromium, args); else { const c = await climb(hardwareLadder(process.platform), (a) => probeRenderer(chromium, a)); args = c.rung.args; name = c.won ? c.won.renderer : ""; }
ok("!! a real card draws, not the processor", !!name && (soft || !SOFT.test(name)), name + (soft ? " -- a rehearsal" : "")); if (!name) end();
const bridge = await startBridge(ENG), LONG = soft ? 8000 : 120000;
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
head("4. THE ENGINE PAGE WITH THE OLD LIST OF TILES AND WITH THE NEW ONE");
const mid = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1], OLD = "ce35ae046db5c22e25a0b72818580c7aa667cb91", routes = {}, all = [], errors = [], sum = { old: { slow: 0, loop: [], usual: [], ms: 0, bots: [], made: [], falls: 0, ups: [], marks: [], grew: [], seconds: 0, makers: new Map(), sampled: 0, frames: [] }, new: { slow: 0, loop: [], usual: [], ms: 0, bots: [], made: [], falls: 0, ups: [], marks: [], grew: [], seconds: 0, makers: new Map(), sampled: 0, frames: [] } }, FILES = ["render/voxelrenderer.js", "ui/idleWorkersHUD.js"];
for (const file of FILES) { const c = codeBefore(ENG, OLD, file); ok(`the code before is in this checkout, and another one: ${file}`, c.text.length > 1000 && c.text !== fs.readFileSync(path.join(ENG, file), "utf8").replace(/\r\n/g, "\n"), c.why); routes[`/${file}`] = c.text; }
/** What the browser's own objects take, asked every 100 ms: everything that came, in MB a second. */
const madeOf = async (page, ms) => { const c = await page.context().newCDPSession(page), h = [], t = Date.now(); while (Date.now() - t < ms) { h.push((await c.send("Runtime.getHeapUsage")).embedderHeapUsedSize || 0); await page.waitForTimeout(100); } return h.slice(1).reduce((a, x, i) => a + Math.max(0, x - h[i]), 0) / 1e3 / (Date.now() - t); };
/** Dwellers put in at once, then no more: both pages carry the same number. */
const fill = (n) => new Promise((done) => { const c = window.caveDwellerSpawner; c.opts.max = Infinity; c.intervalMs = 50; c.columnsPerTick = 7000; const t0 = performance.now(), t = setInterval(() => { if (c.totalSpawned >= n || performance.now() - t0 > 60000) { clearInterval(t); c.enabled = false; done(c.totalSpawned); } }, 100); });
for (const kind of soft ? ["old", "new"] : ["old", "new", "new", "old"]) {
    const o = await openLand(b, bridge.base, { width: soft ? 320 : 1920, height: soft ? 180 : 1080, routes: kind === "old" ? routes : {} }), page = o.page, R = sum[kind]; await page.evaluate(instrument); await page.evaluate(() => { window.visibility.setIdleAfter(1e9); });
    if (kind === "old" && Object.keys(o.served).length !== FILES.length) errors.push("the page was not handed the code before: " + JSON.stringify(o.served));
    R.bots.push(await page.evaluate(fill, 12)); await page.waitForTimeout(5000);
    await b.startTracing(page, { categories: ["v8", "blink.user_timing", "disabled-by-default-v8.gc", "disabled-by-default-cppgc", "blink_gc"] });
    const r = await page.evaluate(frames, [LONG, MARK]), g = memoryOf(JSON.parse(await b.stopTracing()).traceEvents), s = slowOf(r.out), usual = { ms: s.half, loop: mid(r.out.map((f) => f.loop)), read: mid(r.out.map((f) => f.read)) }; r.still = []; R.usual.push(usual.ms); R.loop.push(usual.loop); R.ms += LONG; R.slow += s.slow.length; R.ups.push(g.ups); R.grew.push(g.grew); R.seconds += g.seconds; R.marks.push(g.marks / r.out.length); errors.push(...o.errors);
    say(`${kind}: ${R.bots.at(-1)} dwellers, ${LONG / 1000} s, ${r.out.length} frames, the usual one ${f1(usual.ms)} ms (frame code ${f1(usual.loop)}, reading back ${f1(usual.read)}), ${s.slow.length} slow, ${g.ups.length} major collections; the heap fell by more than 5 MB in ${r.out.filter((f) => f.heap < -5).length} frames, together ${r.out.reduce((q, f) => q + Math.max(0, -f.heap), 0).toFixed(0)} MB`);
    for (const k of s.slow) { const f = r.out[k], end = f.from + f.ms, x = { ...f, calls: r.calls.filter((c) => c.at < end && c.at + c.ms > f.from), scripts: [], still: 0 }; x.place = placeOf(x, usual); all.push(x); if (all.length <= 60) say(`   ${(f.at / 1000).toFixed(1)} s, ${f1(f.ms)} ms: ${x.place.place || "(not placed)"}; heap ${f1(f.heap)} MB`); const c = g.clearing(k); R.frames.push({ ms: f.ms, more: f.ms - usual.ms, clearing: c.ms, wait: /^(getParameter|readPixels|getError|finish|clientWaitSync)/.test(x.place.place) }); say(`      clearing up ${f1(c.ms)} ms: ${c.parts.map((p) => `${p.name} ${f1(p.ms)}`).join(", ") || "none"}`); }
    for (const u of g.ups) say(`   clear-up at ${u.at.toFixed(1)} s, ${f1(u.ms)} ms in a frame of ${f1(r.out[u.frame]?.ms || 0)}: ${u.start ? `${u.start.by}; scripts ${u.start.old.toFixed(0)} of ${u.start.oldLimit.toFixed(0)} MB, all ${u.start.all.toFixed(0)} of ${u.start.allLimit.toFixed(0)}` : "its start was not seen"}`);
    R.falls += r.out.filter((f) => f.heap < -5).length; R.made.push(await madeOf(page, soft ? 3000 : 10000));
    const cdp = await page.context().newCDPSession(page), wait = soft ? 5000 : 45000; await cdp.send("HeapProfiler.enable"); await cdp.send("HeapProfiler.startSampling", { samplingInterval: 8192, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: false });
    await page.evaluate(frames, [wait, MARK]); for (const [who, mb] of makersOf((await cdp.send("HeapProfiler.stopSampling")).profile)) R.makers.set(who, (R.makers.get(who) || 0) + mb); R.sampled += wait; await page.context().close();
}
head("5. THE ROWS OF SECTION 18");
const held = soft ? " (a rehearsal: not held)" : "", marks = [...sum.old.marks, ...sum.new.marks], ups = [...sum.old.ups, ...sum.new.ups], every = ups.flat(), told = every.filter((u) => u.start), strays = [...sum.old.frames, ...sum.new.frames];
ok("no page raised an error, the old one was handed the code before, and each had its 12 dwellers", !errors.length && [...sum.old.bots, ...sum.new.bots].every((n) => n >= 12 && n <= 13), `${errors.slice(0, 2).join(" | ")} ${[...sum.old.bots, ...sum.new.bots].join(" ")}`);
ok("the browser's record holds the mark of nearly every frame", marks.every((m) => m > 0.98 && m < 1.02), marks.map((m) => m.toFixed(3)).join(" "));
ok(`!! GR1: at least 9 in 10 of the major collections are read with the reason they started, the fill and both limits${held}`, soft || (every.length > 0 && told.length >= every.length * 0.9), `${told.length} of ${every.length}`);
const by = {}; for (const u of told) by[u.start.by] = (by[u.start.by] || 0) + 1; const gaps = ups.flatMap((a) => a.slice(1).map((u, i) => u.at - a[i].at));
say(`GR2 READING: ${Object.entries(by).map(([k, n]) => `${n} ${k}`).join("; ") || "none"}; ${gaps.length ? f1(mid(gaps)) : "?"} s apart by the middle one; old list ${sum.old.ups.map((a) => a.length).join(" and ")}, new ${sum.new.ups.map((a) => a.length).join(" and ")}`);
for (const kind of ["old", "new"]) { const R = sum[kind], add = (k) => R.grew.reduce((q, g) => q + g[k], 0) / R.seconds; say(`GR3 READING, ${kind} list: what came, MB a second: script objects ${add("script").toFixed(2)}, the browser's own ${add("browser").toFixed(2)}, buffers ${add("buffers").toFixed(2)}`); }
const mem = strays.filter((f) => !f.wait); say(`GR4 READING: ${strays.length} strays, ${strays.length - mem.length} of them a wait for the card; of the others ${mem.filter((f) => f.clearing >= 20).length} had 20 ms or more of clearing up, ${mem.filter((f) => f.clearing >= f.more / 2).length} had it for at least half of what they took too long`);
for (const kind of ["old", "new"]) { const R = sum[kind], per = 60000 / R.sampled, l = [...R.makers].sort((a, b) => b[1] - a[1]); say(`GR5 READING, ${kind} list: ${(l.reduce((q, x) => q + x[1], 0) * per).toFixed(0)} MB a minute outlive the small collections`); for (const [who, mb] of l.slice(0, 14)) say(`      ${(mb * per).toFixed(1)}  ${who}`); }
say(`GR6 READING: strays ${sum.old.slow} with the old list, ${sum.new.slow} with the new; with those of section 17 ${sum.old.slow + 2} and ${sum.new.slow + 7}`);
say(`the usual frame ${sum.old.usual.map(f1).join(" and ")} ms with the old list, ${sum.new.usual.map(f1).join(" and ")} with the new; browser objects made in a second, ${sum.old.made.map(f1).join(" and ")} MB and ${sum.new.made.map(f1).join(" and ")}`);
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 5000))]); try { await bridge.stop(); } catch { /* it is going */ }
end();
