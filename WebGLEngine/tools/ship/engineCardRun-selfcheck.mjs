#!/usr/bin/env node
// WebGLEngine/tools/ship/engineCardRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// THE ENGINE PAGE ON A REAL GRAPHICS CARD. Everything of the last rounds (distant hills, trees, corner shading, the evening's colors, the block city, the demos put right, sharp 3D scans) was only ever drawn by a
// processor. As a peer job on a box with a card this opens the engine page there and
//   1  THE CARD    says what draws it: a software renderer is a FAIL, never a quiet pass
//   2  THE SPEED   three views of the land at 1920 x 1080 with nothing extra, with distant hills, and with hills and trees, in turns, the browser's own 60 a second taken off; READINGS, and whether trees
//                  could be on by default: every view with them in 16.7 ms or less, 3 frames in 4
//   3  THE SCANS   the three splat renderers against a splat's true outline on this card (splatRendererGPU-selfcheck.mjs --outline), and what splat-gpu.html takes a frame
//   4  THE DEMOS   every demo of the menu shows its scene (pageOpen.mjs's openDemos, as before every release), one sheet with a picture of each
// The pictures and the numbers go to rig-out/, which a peer job hands back.
//
// IT STAYS OUT OF AN ORDINARY SWEEP: about ten minutes with the card to itself, so it only runs in the checkout of a job that asks for it by name (peerJobsCmd.mjs names the folder swek-peerjob-gate-enginecardrun-...)
// or with SWEK_CARD_RUN=1. Anywhere else it says NOT RUN and holds only the rule that decides that. SWEK_CARD_SOFT=1 rehearses it, small, on a software renderer.
//
//   node tools/ship/peerJobsCmd.mjs request --gate tools/ship/engineCardRun-selfcheck.mjs --platform win32 --peers Greener --timeout-s 2400
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { hardwareLadder, climb, probeRenderer, SOFT } from "./hardwareLadder.mjs";
import { startBridge, openDemos, readKnown, sortFaults, ENGINE_PAGE } from "./pageOpen.mjs";
import { gateReport } from "./gateReport.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), OUT = path.join(ENG, "rig-out"), t0 = Date.now();
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const say = (m) => console.log("  ----  " + m);
const head = (m) => console.log(`\n${m}   [${((Date.now() - t0) / 1000).toFixed(0)} s]`), first = (e) => String((e && e.message) || e).split("\n")[0].slice(0, 220);
const end = () => { console.log(`\n${fails ? fails + " FAILED" : "ALL PASS"}`); process.exit(fails ? 1 : 0); };
const section = async (fn) => { try { await fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${first(e)}`, false); } };

/** Whether this checkout, or this shell, asked for the long run. */
const asked = (dir, env) => env.SWEK_CARD_RUN === "1" || /(^|[\\/])swek-peerjob-gate-enginecardrun-/i.test(dir);
console.log("engineCardRun-selfcheck -- the engine page on a real graphics card");
ok("it runs in a job that asks for it by name and nowhere else: not in a verify job's checkout, not in a plain one", asked("C:\\T\\swek-peerjob-gate-enginecardrun-0c9984671-x\\WebGLEngine", {}) && !asked("C:\\T\\swek-peerjob-verify-0c998467-x\\WebGLEngine", {}) && !asked("/home/u/SweK_Engine/WebGLEngine", {}) && asked("/x", { SWEK_CARD_RUN: "1" }));
if (!asked(ENG, process.env)) { say("NOT RUN: this is not a job that asks for it (SWEK_CARD_RUN=1 runs it here)"); end(); }

const soft = process.env.SWEK_CARD_SOFT === "1", { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { ok("there is a browser to draw with", false, skip); end(); }
fs.mkdirSync(OUT, { recursive: true });

head("1. THE CARD");
let args = webglLaunchArgs().args, name = "";
if (soft) name = await probeRenderer(chromium, args);
else { const c = await climb(hardwareLadder(process.platform), (a) => probeRenderer(chromium, a)); args = c.rung.args; name = c.won ? c.won.renderer : ""; for (const q of c.probes) say(`${q.rung.name}: ${q.renderer || "no WebGL2"}${q.err ? " (" + q.err + ")" : ""}`); }
ok("!! a real card draws, not the processor", soft ? true : !!name && !SOFT.test(name), (name || "none") + (soft ? " -- a rehearsal" : ""));
if (!name) end();
const bridge = await startBridge(ENG), report = { card: name, args, speed: [], scans: [], demos: [] }, W = soft ? 480 : 1920, H = soft ? 270 : 1080;
const launch = (more = []) => chromium.launch({ executablePath: HEADLESS_SHELL, args: [...args, ...more, "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });

head("2. THE SPEED");
await section(async () => {
    const browser = await launch(["--disable-frame-rate-limit", "--disable-gpu-vsync"]), ctx = await browser.newContext({ viewport: { width: W, height: H } }), errors = [];
    try {
        await ctx.addInitScript(() => { for (const [k, v] of Object.entries({ "voxelengine.firstRunSetup": "1", "voxelengine.bootMode": "full", "voxelengine.welcomeSeen": "1", "voxelengine.placeNames": "0", "voxelengine.qualityPreset": "balanced", "swek.assetsFolderPrompt": "done" })) try { localStorage.setItem(k, v); } catch { /* no storage */ } });
        const page = await ctx.newPage(); page.on("pageerror", (e) => errors.push(first(e)));
        const b0 = Date.now(); await page.goto(`${bridge.base}/${ENGINE_PAGE}`, { waitUntil: "domcontentloaded", timeout: 60000 });
        await page.waitForFunction(() => window.world && window.camera && window.renderer && window._stage && window.gridWorld && window._engineBooting === false && window.time?.hour && window.distantHills && window.landTrees, null, { timeout: 180000, polling: 200 });
        say(`the engine page was up in ${((Date.now() - b0) / 1000).toFixed(1)} s`);
        const on = await page.evaluate(() => { const gl = window.renderer.gl, d = gl.getExtension("WEBGL_debug_renderer_info"); return String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); });
        ok("!! the engine page itself is drawn by that card", soft || !SOFT.test(on), on);
        await page.evaluate(() => { try { window.gridWorld.off(); } catch { /* not on */ } try { window._stage.leave(); } catch { /* no stage */ } window.streamer?.setEnabled?.(true); window._autoCamEnabled = false; window.time.pause(); window.time.set(13); });
        await page.addStyleTag({ content: "body *:not(canvas):not(:has(canvas)){visibility:hidden!important}" });
        const go = async (v) => { for (const t = Date.now(); ;) {
            await page.evaluate((v) => { window._autoCamEnabled = false; const c = window.camera; Object.assign(c.position, { x: v.x, y: v.y, z: v.z }); c.yaw = v.yaw; c.pitch = v.pitch; }, v); await page.waitForTimeout(400);
            const left = await page.evaluate(() => { let k = 0; for (const [id] of window.world.chunks) if (!window.renderer.meshes.has(id)) k++; return k + (window.distantHills.state().waiting || 0); });
            if (!left && Date.now() - t > 2500 || Date.now() - t > (soft ? 25000 : 40000)) return left; } };
        // 2026-12-30: and then wait. Trees on or off makes every tile of the hills again, 2 ms of work in every frame, and the clock ran in the middle of that: of the 2 to 3 ms the run of 2026-12-25 blamed on the hills nearly all was that work. What was left to do is in the report.
        const still = async () => { for (const t = Date.now(); ;) { const n = await page.evaluate(() => { const s = window.distantHills.state(); return s.shown ? s.waiting : 0; }); if (!n || Date.now() - t > (soft ? 6000 : 20000)) return n; await page.waitForTimeout(50); } };
        const set = (m) => page.evaluate((m) => { window.distantHills.set(m !== "plain"); window.landTrees.set(m === "hills and trees"); }, m);
        // One frame: from one animation frame to the next, the card made to finish in each (a one-pixel read), so it is the processor's work and the card's together.
        const clock = (frames) => page.evaluate((frames) => new Promise((done) => { const gl = window.renderer.gl, px = new Uint8Array(4), ms = []; let last = 0; const f = () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); if (last) ms.push(t - last); last = t; if (ms.length < frames) requestAnimationFrame(f); else done(ms); }; requestAnimationFrame(f); }), frames);
        const at = (a, q) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))], MODES = ["plain", "hills", "hills and trees"];
        const ground = await page.evaluate(() => { let y = 120; while (y > 0 && !window.world.getVoxel(0, y, 0)) y--; return y || 20; });
        // where to stand: the nearest column to the middle with no tree within 10 blocks, on ground that is there
        const spot = await page.evaluate(async () => { const { treeAt, SPACING } = await import("/render/landTrees.mjs"), w = window.world, trees = []; for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) { const t = treeAt(w, a, b); if (t) trees.push(t); }
            for (let r = 0; r < 40; r += 2) for (let k = 0; k < 16; k++) { const x = Math.round(r * Math.cos(k * Math.PI / 8)), z = Math.round(r * Math.sin(k * Math.PI / 8)); if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < 10)) continue; let y = 120; while (y > 0 && !w.getVoxel(x, y, z)) y--; if (y > 0) return { x, y, z }; } return null; }) || { x: 0, y: ground, z: 0 };
        const VIEWS = [{ name: "standing on the ground", x: spot.x + 0.5, y: spot.y + 3.2, z: spot.z + 0.5, yaw: 0.6, pitch: -0.05 }, { name: "from a hill", x: 0, y: ground + 25, z: 40, yaw: 0, pitch: -0.25 }, { name: "from high up", x: 0, y: ground + 110, z: 0, yaw: 2.2, pitch: -0.45 }];
        for (const v of VIEWS) {
            let unbuilt = 0; await set("hills and trees"); const left = await go(v), ms = { plain: [], hills: [], "hills and trees": [] }; if (left) say(`${v.name}: ${left} pieces of ground were still being built`);
            for (let r = 0; r < (soft ? 1 : 4); r++) for (const m of r % 2 ? [...MODES].reverse() : MODES) { await set(m); await page.waitForTimeout(soft ? 100 : 400); unbuilt = Math.max(unbuilt, await still()); ms[m].push(...await clock(soft ? 4 : 90)); }
            const st = await page.evaluate(() => ({ radius: window.world.gridRadius, w: window.renderer.gl.drawingBufferWidth, h: window.renderer.gl.drawingBufferHeight }));
            const row = { view: v.name, ...st, unbuilt, ...Object.fromEntries(MODES.map((m) => [m, { half: +at(ms[m], 0.5).toFixed(2), threeIn4: +at(ms[m], 0.75).toFixed(2), slowest: +at(ms[m], 0.98).toFixed(2), frames: ms[m].length }])) }; report.speed.push(row);
            say(`${v.name} (${st.w} x ${st.h}, ${st.radius} rings): ${MODES.map((m) => `${m} ${row[m].half} ms (3 in 4 within ${row[m].threeIn4}, 98 in 100 within ${row[m].slowest})`).join("; ")}`);
            await set("hills and trees"); await page.waitForTimeout(500); fs.writeFileSync(path.join(OUT, `land-${VIEWS.indexOf(v) + 1}.jpg`), await page.screenshot({ type: "jpeg", quality: 88 }));
        }
        await page.evaluate(() => window.time.set(19)); await page.waitForTimeout(1500); fs.writeFileSync(path.join(OUT, "land-evening.jpg"), await page.screenshot({ type: "jpeg", quality: 88 }));
        const fit = report.speed.every((r) => r["hills and trees"].threeIn4 <= 16.7); report.treesFit = fit;
        say(`READING: trees ${fit ? "FIT" : "DO NOT FIT"} in 60 pictures a second in every view here${soft ? " (a rehearsal: means nothing)" : ""}`);
        ok("!! no clock ran while the hills were still being made", soft || report.speed.every((r) => r.unbuilt === 0), report.speed.map((r) => r.unbuilt).join(", ") + " tiles left" + (soft ? " (a rehearsal has no time to wait)" : ""));
        ok("!! three views were timed in all three ways, and the page raised no error", report.speed.length === 3 && report.speed.every((r) => MODES.every((m) => r[m].frames > 0)) && !errors.length, [...new Set(errors)].slice(0, 3).join("; "));
    } finally { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); }
});

head("3. THE SCANS");
await section(async () => {
    const r = spawnSync(process.execPath, [path.join(ENG, "tools/ship/splatRendererGPU-selfcheck.mjs"), "--outline"], { encoding: "utf8", timeout: 300000, cwd: ENG, env: { ...process.env, SWEK_GL_ARGS: args.join(",") } });
    for (const l of (r.stdout || "").split("\n").filter((l) => /PASS|FAIL|----/.test(l))) console.log("    " + l.trim().replace(/^PASS/, "pass").replace(/^FAIL/, "fail").slice(0, 330));
    ok("!! every splat renderer draws a splat's true outline on this card", r.status === 0, r.status === 0 ? "" : `exit ${r.status} ${(r.stderr || "").trim().split("\n").pop()}`.slice(0, 200));
    const browser = await launch(["--disable-frame-rate-limit", "--disable-gpu-vsync"]);
    try { for (const [be, count] of soft ? [["webgl2", 5000]] : [["webgl2", 50000], ["webgl2", 500000], ["", 500000]]) {
        const p = await browser.newPage({ viewport: { width: W, height: H } }); let s;
        try { await p.goto(`${bridge.base}/splat-gpu.html?n=${count}&spin=0.01&still=${soft ? 3 : 200}${be ? "&backend=" + be : ""}`); await p.waitForFunction(() => window.__splatGpu && (window.__splatGpu.stopped || window.__splatGpu.error), null, { timeout: 90000 }); s = await p.evaluate(() => { const s = window.__splatGpu; return { backend: s.backend, count: s.count, frameMs: s.frameMs, gpuMs: s.gpuTotal ?? null, error: s.error || null }; }); }
        catch (e) { s = { backend: be || "webgpu", count, error: first(e) }; }
        report.scans.push(s); say(`splat-gpu.html, ${s.backend}, ${count.toLocaleString("en-US")} splats: ${s.error ? "did not finish: " + s.error : `${s.frameMs.toFixed(1)} ms a frame${s.gpuMs != null ? `, ${s.gpuMs} ms of it on the card` : ""}`}`);
        if (count === (soft ? 5000 : 50000)) fs.writeFileSync(path.join(OUT, "scan.jpg"), await p.screenshot({ type: "jpeg", quality: 88 })); await p.close();
    } } finally { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); }
});

head("4. THE DEMOS");
await section(async () => {
    let browser = await launch(["--enable-unsafe-webgpu"]); const known = readKnown(ENG), pics = new Map(), wrong = (r) => sortFaults([r], known).fresh, only = soft ? ["life", "city_builder"] : null;
    try {
        const run = (o) => openDemos({ browser, base: bridge.base, onPicture: (id, png) => pics.set(id, png), ...o }), all = await run({ workers: soft ? 1 : 2, only, seconds: 25 });
        const again = all.filter((r) => r.url !== "demos" && wrong(r).length).map((r) => r.url.slice(5)); let bad = all.filter((r) => r.url === "demos" && wrong(r).length);
        if (again.length) { say(`once more, one at a time: ${again.join(", ")}`); bad = [...bad, ...(await run({ workers: 1, only: again, seconds: 60 })).filter((r) => wrong(r).length)]; }
        report.demos = all.map((r) => ({ id: r.url, ms: r.ms, edges: r.edges, bad: bad.some((b) => b.url === r.url) }));
        const count = all.filter((r) => r.url !== "demos").length; for (const r of bad) for (const f of wrong(r)) say(`${r.url}: ${f.fault}`);
        ok("!! every demo of the menu shows its scene on this card with nothing new wrong", count >= (soft ? 2 : 90) && !bad.length, `${count - bad.filter((r) => r.url !== "demos").length} of ${count}`);
        const p = await browser.newPage({ viewport: { width: 1968, height: 800 } }); await p.setContent(`<style>body{margin:0;background:#181a1e;color:#eee;font:13px sans-serif;display:grid;grid-template-columns:repeat(8,1fr);gap:6px;padding:6px}img{width:100%;display:block}</style>${[...pics].map(([id, b]) => `<div>${id}<img src="data:image/png;base64,${b}"></div>`).join("")}`);
        fs.writeFileSync(path.join(OUT, "demos.jpg"), await p.screenshot({ type: "jpeg", quality: 82, fullPage: true }));
    } finally { await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); }
});
fs.writeFileSync(path.join(OUT, "engine-card.json"), JSON.stringify(report, null, 1));
// kept as this gate's report too (written only under SWEK_GATE_REPORT=1, and never where it says NOT RUN). The one on file is the first run on a card, read off its log: gate-enginecardrun-004ae2a3-tqmwfa, 2026-12-26.
gateReport("tools/ship/engineCardRun-selfcheck.mjs").table("the land: milliseconds a picture, half of them within and 3 in 4 within", ["view", "plain, half", "plain, 3 in 4", "hills, half", "hills, 3 in 4", "hills and trees, half", "hills and trees, 3 in 4"],
    report.speed.map((r) => [r.view, ...["plain", "hills", "hills and trees"].flatMap((m) => [r[m].half, r[m].threeIn4])]), `${name}, ${W} x ${H}${soft ? ", a rehearsal: means nothing" : ""}`)
    .table("splat-gpu.html: milliseconds a picture", ["renderer", "splats", "ms"], report.scans.map((s) => [s.backend, s.count, s.frameMs ?? null]), name).write();
head("THE END"); try { await bridge.stop(); } catch (e) { say(first(e)); }
end();
