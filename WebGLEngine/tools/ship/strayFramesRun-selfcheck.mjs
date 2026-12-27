#!/usr/bin/env node
// WebGLEngine/tools/ship/strayFramesRun-selfcheck.mjs -- the rare slow frames of the engine page, and what the page and the browser's graphics process were doing in each
//
// REGISTERED in docs/stray-slow-frames.md; the row names are that document's. Keith, 2026-12-27: "Find the stray frames".
//
// The page stands still on a hill (tools/ship/hitchPage.mjs) for twenty stretches of 15 s, each under a browser trace (the register says 30 s: a trace of that length may be too large to read back). Then a page with nothing but a canvas, kept busy to 16 ms a
// frame, for eight: the control.
//
// IT STAYS OUT OF AN ORDINARY SWEEP, as tools/ship/frameHitchRun-selfcheck.mjs does: it opens the page in a peer job that asks for it by name, or with SWEK_HITCH_RUN=1. SWEK_HITCH_SOFT=1 rehearses it, short,
// on a software renderer, where the readings mean nothing.
//
// FAULTS PLANTED IN THE READER BY HAND ON 2026-12-27 (reds, all in section 2): a wait for the card counts 1; a wrapping counts 1; one frame off 1; a wait of the page is its cause 1; the outermost work is named, and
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
import { openLand, clock, TRACE } from "./hitchPage.mjs";
import { causesOf, workOf, MARK } from "./frameHitch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now();
let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (m) => console.log("  ----  " + m), head = (m) => console.log(`\n${m}   [${((Date.now() - t0) / 1000).toFixed(0)} s]`), end = () => { console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exit(fails ? 1 : 0); };
process.on("uncaughtException", (e) => { ok(`the gate threw before its summary line: ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`, false); end(); });
const f1 = (x) => x.toFixed(1);

head("1. THE REGISTER AND THE RULE FOR RUNNING");
const doc = fs.readFileSync(path.join(ENG, "docs/stray-slow-frames.md"), "utf8"), cut = doc.indexOf("\n## 6.");
ok("the register (everything before its score) is as it was committed", crypto.createHash("sha256").update(cut < 0 ? doc : doc.slice(0, cut)).digest("hex") === "7b8dc180303c70bc3220edcb5869a8a388f6c49dc94a9622175a4a4a5eb157ed");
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
if (!asked(ENG, process.env)) { say("THE PAGE IS NOT OPENED: this is not a job that asks for it (SWEK_HITCH_RUN=1 runs it here, about 9 minutes)"); end(); }

const soft = process.env.SWEK_HITCH_SOFT === "1", { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { ok("there is a browser to draw with", false, skip); end(); }
head("3. THE CARD");
let args = webglLaunchArgs().args, name = "";
if (soft) name = await probeRenderer(chromium, args); else { const c = await climb(hardwareLadder(process.platform), (a) => probeRenderer(chromium, a)); args = c.rung.args; name = c.won ? c.won.renderer : ""; }
ok("!! a real card draws, not the processor", !!name && (soft || !SOFT.test(name)), name + (soft ? " -- a rehearsal" : "")); if (!name) end();
const bridge = await startBridge(ENG), CATS = [...TRACE, "disabled-by-default-v8.gc", "gpu", "gpu.angle", "disabled-by-default-gpu.service"], LONG = soft ? 10000 : 15000;
const b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: [...args, "--disable-frame-rate-limit", "--disable-gpu-vsync"] });
/** `many` stretches under a trace -> { ms: watched, half, strays } */
async function watch(page, many, label) {
    const out = { ms: 0, halves: [], strays: [] };
    for (let i = 0; i < many; i++) {
        await b.startTracing(page, { categories: CATS }); await clock(page, LONG, MARK); const buf = await b.stopTracing(), ev = JSON.parse(buf).traceEvents, c = causesOf(ev), w = workOf(ev, c.slow);
        c.slow.forEach((x, k) => out.strays.push({ ...x, at: out.ms + x.at, work: w[k], cause: causeOf(x, w[k]) })); out.ms += LONG; out.halves.push(c.half); if (!i) say(`${label}: the first stretch is ${(buf.length / 1e6).toFixed(0)} MB of trace, ${ev.length} events, ${c.frames} frames`);
    }
    say(`${label}: ${out.ms / 1000} s, the usual frame ${out.halves.map(f1).join(" ")} ms, ${out.strays.length} slow frames`);
    for (const x of out.strays.slice(0, 40)) { say(`   ${(x.at / 1000).toFixed(1)} s, ${f1(x.ms)} ms: ${x.cause || "(no named cause)"}`); say(`      the page: ${x.name ? [x.name, ...x.via].join(" < ") : "(no one function)"}   the browser: ${x.work.name ? `${x.work.name} ${f1(x.work.ms)} ms ${x.work.more}` : "(no one piece)"}   most: ${(x.work.most || []).join("; ") || "-"}`); }
    return out;
}
head("4. THE ENGINE PAGE, STANDING STILL");
const land = await openLand(b, bridge.base, { width: soft ? 320 : 1920, height: soft ? 180 : 1080 }), eng = await watch(land.page, soft ? 2 : 20, "engine"); await land.page.context().close();
head("5. THE CONTROL: A CANVAS AND NOTHING ELSE");
const ctx = await b.newContext({ viewport: { width: soft ? 320 : 1920, height: soft ? 180 : 1080 } }), bare = await ctx.newPage();
await bare.setContent("<canvas style='width:100vw;height:100vh'></canvas>"); await bare.evaluate(() => { const cv = document.querySelector("canvas"); cv.width = innerWidth; cv.height = innerHeight; const gl = cv.getContext("webgl2"); window.renderer = { gl }; let last = performance.now(); const f = () => { while (performance.now() - last < 15.5); last = performance.now(); gl.clearColor(Math.random(), 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); requestAnimationFrame(f); }; requestAnimationFrame(f); });
const ctl = await watch(bare, soft ? 1 : 8, "control");
head("6. THE ROWS");
const rate = (r) => r.strays.length / (r.ms / 60000), named = eng.strays.filter((x) => x.cause).length, waiting = eng.strays.filter((x) => waits(x.name)).length, held = soft ? " (a rehearsal: not held)" : "";
ok("the engine page raised no error", !land.errors.length, land.errors.slice(0, 2).join(" | "));
say(`SA1 READING: ${eng.strays.length} slow frames in ${eng.ms / 1000} s, ${rate(eng).toFixed(1)} a minute`);
const by = new Map(); for (const x of eng.strays) by.set(x.cause || "(no named cause)", (by.get(x.cause || "(no named cause)") || 0) + 1); say(`   ${[...by].sort((a, c) => c[1] - a[1]).map(([k, n]) => `${n} x ${k}`).join("; ")}`);
ok(`!! SA2: at least 8 in 10 of them have a named cause${held}`, soft || (eng.strays.length > 0 && named >= 0.8 * eng.strays.length), `${named} of ${eng.strays.length}`);
say(`SA3 READING: the control page has ${rate(ctl).toFixed(1)} a minute, ${ctl.strays.length} in ${ctl.ms / 1000} s`);
say(`J3 the page was waiting for the card in ${waiting} of ${eng.strays.length}`);
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 5000))]); try { await bridge.stop(); } catch { /* it is going */ }
end();
