#!/usr/bin/env node
// WebGLEngine/tools/ship/frameHitchRun-selfcheck.mjs -- the engine page's slow frames: every frame in order, what ran in the slow ones, and the page with the old water code beside the new
//
// REGISTERED in docs/frame-hitch.md; the row names are that document's. Keith, 2026-12-27: "lets do 'The hitch on your card' item".
//
// The page stands still on a hill in the default land at 1920 x 1080 with its frame limit off, and the card is made to finish every frame, as tools/ship/engineCardRun-selfcheck.mjs does. It is opened four times:
// old, new, new, old, where "old" is the same page handed render/WaterRenderer.js as it was at 0102ac3c9. Each time: 20 s of frames written down in order, then 8 s under a browser trace.
//
// IT STAYS OUT OF AN ORDINARY SWEEP: like engineCardRun it runs in a peer job that asks for it by name, or with SWEK_HITCH_RUN=1. Elsewhere it holds sections 1 and 2 only, which need no browser.
// SWEK_HITCH_SOFT=1 rehearses it, small, on a software renderer, where a frame takes ten times as long and the readings mean nothing.
//
// FAULTS PLANTED IN THE READER BY HAND ON 2026-12-27 (reds, all in section 2): slow means over the median alone 2; the outermost function is named 1; what a function usually takes is not taken off 1;
// another thread's profile is read 1. The page's half was rehearsed on a software renderer: there the old page's slow frames are the water's walk (6 of 7) and none of the new page's 9 are.
// And in the page's half, in a rehearsal: two directions swapped in the new code: the picture row 1 (114360 points differ); the tile row cannot see it on natural land, which has no open sides.
//
//   node tools/ship/peerJobsCmd.mjs request --gate tools/ship/frameHitchRun-selfcheck.mjs --platform win32 --peers greener --timeout-s 1200
"use strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { hardwareLadder, climb, probeRenderer, SOFT } from "./hardwareLadder.mjs";
import { startBridge, ENGINE_PAGE } from "./pageOpen.mjs";
import { slowOf, causesOf, MARK } from "./frameHitch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now(), OLD = "0102ac3c93809fb23b3dc749024bb8ef6253f803", OLD_FILE = "render/WaterRenderer.js";
let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (m) => console.log("  ----  " + m), head = (m) => console.log(`\n${m}   [${((Date.now() - t0) / 1000).toFixed(0)} s]`), end = () => { console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exit(fails ? 1 : 0); };
process.on("uncaughtException", (e) => { ok(`the gate threw before its summary line: ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`, false); end(); });

head("1. THE REGISTER AND THE RULE FOR RUNNING");
const doc = fs.readFileSync(path.join(ENG, "docs/frame-hitch.md"), "utf8"), cut = doc.indexOf("\n## 6.");
ok("the register (everything before its score) is as it was committed", crypto.createHash("sha256").update(cut < 0 ? doc : doc.slice(0, cut)).digest("hex") === "81cfd8ac4f027406b301c228ccfe7e0c6369f5846e1bc76e19a1e16c743b4941");
const asked = (dir, env) => env.SWEK_HITCH_RUN === "1" || /(^|[\\/])swek-peerjob-gate-framehitchrun-/i.test(dir);
ok("it opens the page in a job that asks for it by name and nowhere else", asked("C:\\T\\swek-peerjob-gate-framehitchrun-0c998467-x\\WebGLEngine", {}) && !asked("C:\\T\\swek-peerjob-verify-0c998467-x\\WebGLEngine", {}) && !asked("/home/u/SweK_Engine/WebGLEngine", {}) && asked("/x", { SWEK_HITCH_RUN: "1" }));

head("2. THE READER, ON A TRACE MADE BY HAND");
{
    // 40 frames of 15 ms; the 10th, 20th and 30th take 75: 60 more in `walk` called by `update`, and once 60 more in a read that waits for the card. `loop` takes 10 in every frame. One slow frame (35th) has nothing in it.
    const node = (id, parent, functionName, file) => ({ id, parent, callFrame: { functionName, url: file ? `http://h:1/${file}` : "", lineNumber: 4 } });
    const nodes = [node(1, 0, "(root)"), node(2, 1, "loop", "main.js"), node(3, 2, "update", "render/w.js"), node(4, 3, "walk", "render/w.js"), node(5, 2, "readPixels"), node(6, 1, "(idle)"), node(7, 1, "(program)")];
    const ev = [], samples = [], timeDeltas = []; let t = 5000; const put = (id, ms) => { for (let i = 0; i < ms; i++) { samples.push(id); timeDeltas.push(t === 5000 && !samples[1] ? 0 : 1000); t += 1000; } };
    const ms = []; for (let i = 1; i <= 40; i++) { ev.push({ name: MARK, ts: t, pid: 1, tid: 2 }); const slow = i === 10 || i === 30 ? 4 : i === 20 ? 5 : i === 35 ? 7 : 0; put(2, 10); if (slow) put(slow, 60); put(6, 5); ms.push({ at: ms.reduce((a, f) => a + f.ms, 0), ms: slow ? 75 : 15 }); }
    ev.push({ name: MARK, ts: t, pid: 1, tid: 2 }, { name: "Profile", id: "a", pid: 1, tid: 2, args: { data: { startTime: 5000 } } }, { name: "ProfileChunk", id: "a", pid: 1, tid: 9, args: { data: { cpuProfile: { nodes, samples }, timeDeltas } } }, { name: "Profile", id: "b", pid: 1, tid: 7, args: { data: { startTime: 0 } } });
    const s = slowOf(ms), c = causesOf(ev);
    ok("!! it finds the slow frames and the time between them", s.half === 15 && String(s.slow) === "9,19,29,34" && String(s.gaps) === "210,210,135", `${s.slow} | ${s.gaps}`);
    ok("!! it names the innermost function that took the extra time, the wait for the card by its own name, and nothing where only the browser ran", c.frames === 40 && c.slow.map((x) => x.name).join("|") === "walk render/w.js:5|readPixels|walk render/w.js:5|" && c.slow[0].via.join() === "update render/w.js:5,loop main.js:5", c.slow.map((x) => `${x.name || "(none)"} ${x.share.toFixed(2)}`).join("; "));
}
if (!asked(ENG, process.env)) { say("THE PAGE IS NOT OPENED: this is not a job that asks for it (SWEK_HITCH_RUN=1 runs it here, about 4 minutes)"); end(); }

const soft = process.env.SWEK_HITCH_SOFT === "1", { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { ok("there is a browser to draw with", false, skip); end(); }
head("3. THE CARD");
let args = webglLaunchArgs().args, name = "";
if (soft) name = await probeRenderer(chromium, args); else { const c = await climb(hardwareLadder(process.platform), (a) => probeRenderer(chromium, a)); args = c.rung.args; name = c.won ? c.won.renderer : ""; }
ok("!! a real card draws, not the processor", !!name && (soft || !SOFT.test(name)), name + (soft ? " -- a rehearsal" : "")); if (!name) end();
const show = spawnSync("git", ["show", `${OLD}:WebGLEngine/${OLD_FILE}`], { cwd: ENG, encoding: "utf8", maxBuffer: 1e8 }), oldWater = show.stdout || "";
ok("the water code as it was before this round is at hand", /this\.lastCollect = now/.test(oldWater) && !/waterTiles/.test(oldWater), show.status === 0 ? "" : String(show.stderr).slice(0, 160)); if (!oldWater) end();

const bridge = await startBridge(ENG), W = soft ? 320 : 1920, H = soft ? 180 : 1080, LONG = soft ? 8000 : 20000, TRACED = 8000, runs = [];
const full = (x) => (x.name ? [x.name, ...x.via].join(" < ") : "(no one function)"), f1 = (x) => x.toFixed(1), q = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
async function run(which) {
    const b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: [...args, "--disable-frame-rate-limit", "--disable-gpu-vsync"] }), errors = []; let served = 0;
    try {
        const ctx = await b.newContext({ viewport: { width: W, height: H } });
        await ctx.addInitScript(() => { for (const [k, v] of Object.entries({ "voxelengine.firstRunSetup": "1", "voxelengine.bootMode": "full", "voxelengine.welcomeSeen": "1", "voxelengine.placeNames": "0", "voxelengine.qualityPreset": "balanced", "swek.assetsFolderPrompt": "done" })) try { localStorage.setItem(k, v); } catch { /* private */ } });
        if (which === "old") await ctx.route((u) => u.pathname === "/" + OLD_FILE, (r) => { served++; return r.fulfill({ contentType: "text/javascript", body: oldWater }); });
        else await ctx.route((u) => u.pathname === "/render/WaterRenderer.before.js", (r) => r.fulfill({ contentType: "text/javascript", body: oldWater }));   // for the pictures only
        const page = await ctx.newPage(); page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 200)));
        await page.goto(`${bridge.base}/${ENGINE_PAGE}`, { waitUntil: "domcontentloaded", timeout: 60000 });
        await page.waitForFunction(() => window.world && window.camera && window.renderer && window._stage && window.gridWorld && window._engineBooting === false && window.time?.hour && window.distantHills && window.landTrees, null, { timeout: 180000, polling: 200 });
        await page.evaluate(() => { try { window.gridWorld.off(); } catch { /* not on */ } try { window._stage.leave(); } catch { /* no stage */ } window.streamer?.setEnabled?.(true); window._autoCamEnabled = false; window.time.pause(); window.time.set(13); let y = 120; while (y > 0 && !window.world.getVoxel(0, y, 0)) y--; const c = window.camera; Object.assign(c.position, { x: 0, y: (y || 20) + 25, z: 40 }); c.yaw = 0; c.pitch = -0.25; });
        for (const t = Date.now(); Date.now() - t < 40000;) { await page.waitForTimeout(500); const left = await page.evaluate(() => { let k = 0; for (const [id] of window.world.chunks) if (!window.renderer.meshes.has(id)) k++; return k + (window.distantHills.state().waiting || 0); }); if (!left && Date.now() - t > 6000) break; }
        // One frame: from one animation frame to the next, the card made to finish in each by reading one pixel.
        const clock = (ms, mark) => page.evaluate(([ms, mark]) => new Promise((done) => { const gl = window.renderer.gl, px = new Uint8Array(4), out = [], t0 = performance.now(); let last = 0; const f = () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); if (mark) performance.mark(mark); if (last) out.push({ at: last - t0, ms: t - last }); last = t; if (t - t0 < ms) requestAnimationFrame(f); else done(out); }; requestAnimationFrame(f); }), [ms, mark]);
        const frames = await clock(LONG, ""), after = [];
        for (let i = 0; i < 4; i++) { await page.evaluate((on) => window.distantHills.set(on), i % 2 === 1); await page.waitForTimeout(400); after.push(await clock(soft ? 1500 : 1400, "")); }
        await b.startTracing(page, { categories: ["devtools.timeline", "blink.user_timing", "v8", "disabled-by-default-v8.cpu_profiler"] }); await clock(TRACED, MARK); const why = causesOf(JSON.parse(await b.stopTracing()).traceEvents);
        // the water on the page now against the whole walk over the same land
        const water = which === "old" ? null : await page.evaluate(async () => { const { walkAll } = await import("/render/waterTiles.mjs"); for (let i = 0; i < 5; i++) { await new Promise((r) => setTimeout(r, 700)); const t = window.water.tiles(), a = walkAll(window.world, window.renderer.meshes), eq = (x, y) => x.length === y.length && y.every((v, i) => v === x[i]); if (eq(t.tops, a.tops) && eq(t.sides, a.sides)) return { same: true, tops: a.tops.length / 3, sides: a.sides.length / 4, walked: t.walked, chunks: window.world.chunks.size }; } return { same: false }; });
        // The picture: both codes draw the water of the page's own land on a card of their own, the same camera and moment, from four sides; then a pit is dug in the water, so that there are open sides, and again.
        const pics = which === "old" ? null : await page.evaluate(async () => {
            const cv = Object.assign(document.createElement("canvas"), { width: 960, height: 540 }), gl = cv.getContext("webgl2"), cam = window.camera, w = window.world, out = { shots: 0, off: 0, wet: 0, panes: 0, moved: 0 };
            const make = async (f) => { const r = new (await import(f)).WaterRenderer(gl, w); r.setMeshedChunks(window.renderer.meshes); return r; }, was = await make("/render/WaterRenderer.before.js"), is = await make("/render/WaterRenderer.js");
            const draw = (r, t) => { gl.viewport(0, 0, 960, 540); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); r.render(cam, t); const p = new Uint8Array(960 * 540 * 4); gl.readPixels(0, 0, 960, 540, gl.RGBA, gl.UNSIGNED_BYTE, p); return new Uint32Array(p.buffer); };
            const apart = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; }, y0 = cam.yaw;
            const round = () => { was.collect(); is.collect(); for (let k = 0; k < 4; k++) { cam.yaw = y0 + k * Math.PI / 2; const a = draw(was, 12.5), b = draw(is, 12.5); out.shots++; out.off += apart(a, b); out.wet += a.reduce((n, v) => n + (v !== 0), 0); if (!k) out.moved += apart(a, draw(is, 13.5)); } };
            round(); const T = is._tiles.tops; for (let i = 0, n = 0; i < T.length && n < 400; i += 3 * 37, n++) for (let d = 0; d < 3; d++) w.setVoxel(T[i], T[i + 1] - d, T[i + 2], 0); round(); out.panes = is.sideInstanceCount; cam.yaw = y0; out.error = gl.getError(); return out;
        });
        return { which, served, errors, frames, after, why, water, pics };
    } finally { await Promise.race([b.close(), new Promise((r) => setTimeout(r, 5000))]); }
}
head("4. EVERY FRAME IN ORDER");
for (const which of soft ? ["old", "new"] : ["old", "new", "new", "old"]) {
    const r = await run(which), s = slowOf(r.frames); r.s = s; runs.push(r); const ms = r.frames.map((f) => f.ms);
    say(`${which}: ${r.frames.length} frames in ${LONG / 1000} s, half within ${f1(s.half)} ms, 98 in 100 within ${f1(q(ms, 0.98))}, slowest ${f1(q(ms, 1))}; ${s.slow.length} slow (over ${f1(s.half + 30)})`);
    if (s.slow.length) say(`   slow ones, second:ms  ${s.slow.slice(0, 48).map((i) => `${(r.frames[i].at / 1000).toFixed(2)}:${r.frames[i].ms.toFixed(0)}`).join(" ")}`);
    if (s.gaps.length) say(`   apart: half within ${f1(q(s.gaps, 0.5))} ms, from ${f1(q(s.gaps, 0))} to ${f1(q(s.gaps, 1))}`);
    r.first = r.after.map((a) => slowOf(a)); say(`   right after a setting was changed, place of the slow ones in each stretch: ${r.first.map((x, i) => `${x.slow.join(",") || "none"} of ${r.after[i].length}`).join(" | ")}`);
    const by = new Map(); for (const x of r.why.slow) by.set(full(x), (by.get(full(x)) || 0) + 1); say(`   traced: ${r.why.frames} frames, half within ${f1(r.why.half)} ms, ${r.why.slow.length} slow: ${[...by].sort((a, c) => c[1] - a[1]).map(([k, n]) => `${n} x ${k}`).join("; ") || "none"}`);
}
const old = runs.filter((r) => r.which === "old"), now = runs.filter((r) => r.which === "new"), sum = (l, f) => l.reduce((a, r) => a + f(r), 0), slowOld = sum(old, (r) => r.s.slow.length) / old.length, slowNow = sum(now, (r) => r.s.slow.length) / now.length;
const traced = old.flatMap((r) => r.why.slow), named = traced.filter((x) => x.name).length, water = traced.filter((x) => /WaterRenderer/.test(full(x))).length, wait = traced.filter((x) => /readPixels|getError|finish|clientWaitSync/.test(x.name)).length, gaps = old.flatMap((r) => r.s.gaps);
const halfOld = q(old.map((r) => r.s.half), 0), halfNow = q(now.map((r) => r.s.half), 0), early = old.flatMap((r) => r.first.flatMap((x) => x.slow));

head("5. THE ROWS");
ok("the old page got the old water code, the new page did not, and neither raised an error", old.every((r) => r.served > 0) && now.every((r) => r.served === 0) && runs.every((r) => !r.errors.length), runs.flatMap((r) => r.errors).slice(0, 2).join(" | "));
say(`HA1 READING: ${slowOld} slow frames in ${LONG / 1000} s with the old code${gaps.length ? `, half of the gaps within ${f1(q(gaps, 0.5))} ms, 8 in 10 of them between ${f1(q(gaps, 0.1))} and ${f1(q(gaps, 0.9))}` : ""}`);
say(`HA2 READING: of ${early.length} slow frames right after a change of setting, ${early.filter((i) => i < 10).length} were among the first ten`);
ok(`!! HA3: at least 8 in 10 of the traced slow frames have a named cause${soft ? " (a rehearsal: not held)" : ""}`, soft || (traced.length >= 5 && named >= 0.8 * traced.length), `${named} of ${traced.length}`);
ok(`!! HB1: with the new code a tenth or less of the slow frames${soft ? " (a rehearsal: not held)" : ""}`, soft || (slowOld > 10 && slowNow <= slowOld / 10), `${slowOld} then ${slowNow}`);
ok(`!! HB2: the usual frame is not slower by more than 5 percent${soft ? " (a rehearsal: not held)" : ""}`, soft || halfNow <= halfOld * 1.05, `${f1(halfOld)} then ${f1(halfNow)} ms`);
ok("!! HB3: the water on the new page is what the whole walk finds over the same land, tile for tile", now.every((r) => r.water.same && r.water.tops > 0), now.map((r) => `${r.water.tops} tiles, ${r.water.sides} panes, ${r.water.chunks} chunks, ${r.water.walked} looked at last`).join("; "));
ok("!! HB3: and the picture is the same: not one point differs between the old code's water and the new code's, from four sides, before and after a pit is dug in it; a second later the waves have moved", now.every((r) => r.pics.off === 0 && r.pics.wet > 10000 && r.pics.panes > 0 && r.pics.moved > 1000 && !r.pics.error), now.map((r) => `${r.pics.shots} pictures, ${r.pics.wet} points of water, ${r.pics.off} differ, ${r.pics.panes} panes; ${r.pics.moved} moved`).join("; "));
const spread = gaps.length ? q(gaps, 0.9) - q(gaps, 0.1) : Infinity;
say(`F1 more than 10 slow in the 20 s: ${slowOld}   F2 evenly spaced, 400 to 1500 ms apart: half within ${gaps.length ? f1(q(gaps, 0.5)) : "-"}, 8 in 10 within ${f1(spread)} of each other   F3 the page's own work, not a wait for the card: ${wait} of ${traced.length} are waits   F4 one job makes 8 in 10: the water ${water} of ${traced.length}`);
say(`what is left with the new code: ${now.flatMap((r) => r.why.slow).map((x) => `${f1(x.ms)} ms ${full(x)}`).join("; ") || "nothing slow in the traced stretches"}`);
try { await bridge.stop(); } catch { /* it is going */ }
end();
