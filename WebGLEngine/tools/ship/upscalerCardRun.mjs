#!/usr/bin/env node
// WebGLEngine/tools/ship/upscalerCardRun.mjs -- 2027-01-01 -- WHAT THE ENGINE'S UPSCALERS COST, AND HOW THEY LOOK, ON A REAL GRAPHICS CARD (nextRounds: engine-fsr1-rig)
//
// Opens the engine page on the box's card at 1920 x 1080 and takes turns: native, bilinear, FSR 1, FSR 2, and back again, from three views of the land, with the camera moving, the browser's own 60 a second
// taken off and the card made to finish every frame (tools/ship/engineCardRun-selfcheck.mjs's clock). For each view: milliseconds a frame, what the upscaler's own pass takes of it where the browser has a
// GPU timer, and a sheet of pictures, every mode standing still and moving. Nothing is installed, sent or changed; what it finds goes to rig-out/.
//
//   node tools/ship/upscalerCardRun.mjs              on a card. A software renderer is refused
//   node tools/ship/upscalerCardRun.mjs --from 2     the second and third views only, into files of their own
//   node tools/ship/upscalerCardRun.mjs --movers     three views, one with 18 creatures walking and 6 capes in it (render/fsr2Movers.js), one in the grass under the clouds, and one with a scan of 60,000 splats and smoke: FSR 2 told of them, and not told ("fsr2untold"). In its
//                                                    pictures "standing still" is the camera: they walk on
//   node tools/ship/upscalerCardRun.mjs --soft       a small rehearsal without one: its numbers mean nothing
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { hardwareLadder, climb, probeRenderer, SOFT } from "./hardwareLadder.mjs";
import { startBridge, ENGINE_PAGE } from "./pageOpen.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), OUT = path.join(ENG, "rig-out"), soft = process.argv.includes("--soft"), t0 = Date.now();
const FROM = process.argv.includes("--from") ? Number(process.argv[process.argv.indexOf("--from") + 1]) : 1; if (![1, 2, 3].includes(FROM)) { console.log("--from takes 1, 2 or 3"); process.exit(1); }
const MOVERS = process.argv.includes("--movers"), MODES = ["native", "bilinear", MOVERS ? "fsr2untold" : "fsr1", "fsr2"], W = soft ? 480 : 1920, H = soft ? 270 : 1080, ROUNDS = soft ? 1 : 6, FRAMES = soft ? 8 : 120;
const say = (m) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)} s] ${m}`), stop = (m) => { console.log(`\nSTOPPED: ${m}`); process.exit(1); };
const at = (a, q) => a.length ? +a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))].toFixed(2) : null;

const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL); if (skip) stop(`no browser to draw with: ${skip}`);
let args = webglLaunchArgs().args, card;
if (soft) card = await probeRenderer(chromium, args); else { const c = await climb(hardwareLadder(process.platform), (a) => probeRenderer(chromium, a)); args = c.rung.args; card = c.won?.renderer; if (!card) stop(`no graphics card was reached (${c.probes.map((p) => p.renderer || p.err || "no WebGL2").join("; ")})`); }
say(`the card: ${card}${soft ? "   (a rehearsal: its numbers mean nothing)" : ""}`);
fs.mkdirSync(OUT, { recursive: true });
const bridge = await startBridge(ENG), browser = await chromium.launch({ executablePath: HEADLESS_SHELL, args: [...args, "--disable-frame-rate-limit", "--disable-gpu-vsync"] }), errors = [];
const report = { at: new Date().toISOString(), card, soft, args, size: [W, H], views: [] }, short = soft ? "rehearsal" : (card.match(/GTX \d+|RTX \d+|Intel|Radeon|Arc/i)?.[0] || "card").replace(/\W+/g, "").toLowerCase(), stem = `upscalers-${short}${MOVERS ? "-movers" : FROM > 1 ? `-from${FROM}` : ""}`, file = (n) => path.join(OUT, stem + n);
let bad = "";
try {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    await ctx.addInitScript(() => { for (const [k, v] of Object.entries({ "voxelengine.firstRunSetup": "1", "voxelengine.bootMode": "full", "voxelengine.welcomeSeen": "1", "voxelengine.placeNames": "0", "voxelengine.qualityPreset": "balanced", "swek.assetsFolderPrompt": "done" })) try { localStorage.setItem(k, v); } catch { /* no storage */ } });
    const page = await ctx.newPage(); page.on("pageerror", (e) => errors.push(e.message.split("\n")[0]));
    await page.goto(`${bridge.base}/${ENGINE_PAGE}?upscaler=native`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => window.world && window.camera && window.renderer && window._stage && window.gridWorld && window._engineBooting === false && window.time?.hour && window.distantHills && window.swek?.upscaler, null, { timeout: 180000, polling: 200 });
    say("the engine page is up");
    report.timer = await page.evaluate(async () => {
        const w = window; try { w.gridWorld.off(); } catch { /* not on */ } try { w._stage.leave(); } catch { /* no stage */ } w.streamer?.setEnabled?.(true); w._autoCamEnabled = false; w.time.pause(); w.time.set(13);
        const [{ Fsr2Pass }, { Fsr1Pass }] = await Promise.all(["/render/fsr2Pass.js", "/render/fsr1Pass.js"].map((u) => import(u))), gl = w.renderer.gl, R = w.__upRun = { ms: [], pass: [], gpu: [], drawn: 0, view: null, move: false, on: false };
        // the page's own GPU timer (render/gpuTimerAuto.js, in index.html) keeps one query open all the time, and there can be only one: the two passes are named to it
        const T = w.__gpuTimerAuto; let seen = null; for (const [name, C] of [["fsr1", Fsr1Pass], ["fsr2", Fsr2Pass]]) { const was = C.prototype.render; C.prototype.render = function (...a) { return T ? T.time(name, () => was.apply(this, a)) : was.apply(this, a); }; }
        const { Movers } = await import("/render/fsr2Movers.js"), told = Movers.prototype.moved; Movers.prototype.moved = function (...a) { const out = R.untold ? [null, 0] : told.apply(this, a); R.boxes = out[1]; return out; };
        const pass2 = Fsr2Pass.prototype.render; Fsr2Pass.prototype.render = function (...a) { if (R.untold) this.also = []; return pass2.apply(this, a); }; const under = Fsr2Pass.prototype.under; Fsr2Pass.prototype.under = function (...a) { if (!R.untold) under.apply(this, a); };   // the grass and the clouds, which main.js hands over anew each frame; and what is see-through
        const draw = w.renderer.render; w.renderer.render = function (...a) { if (a[1] === w.camera) R.drawn++; return draw.apply(this, a); };
        // one loop of its own: it stands the camera where it belongs (and sways it, when it should move), and holds the card to finishing each frame
        const px = new Uint8Array(4); let last = 0, n = 0; const loop = () => { if (R.on) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); if (last) R.ms.push(t - last); last = t; if (T && T.lastLabels && T.lastLabels !== seen) { seen = T.lastLabels; if (R.ms.length > 4) { R.gpu.push(T.last); const d = seen[w.swek.upscaler.get()]; if (d) R.pass.push(d); } } } else last = 0;
            const v = R.view, c = w.camera; if (v) { n++; const s = R.move ? Math.sin(n / 40) : 0; w._autoCamEnabled = false; Object.assign(c.position, { x: v.x + 1.5 * s * Math.cos(v.yaw), y: v.y, z: v.z - 1.5 * s * Math.sin(v.yaw) }); c.yaw = v.yaw + 0.05 * s; c.pitch = v.pitch; } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
        return T ? T.state : "the page has none"; });
    say(`the page's GPU timer: ${report.timer}`);
    await page.addStyleTag({ content: "body *:not(canvas):not(:has(canvas)){visibility:hidden!important}" });
    const ground = await page.evaluate(() => { let y = 120; while (y > 0 && !window.world.getVoxel(0, y, 0)) y--; return y || 20; });
    const VIEWS = [{ name: "standing on the ground", x: 0.5, y: ground + 3.2, z: 0.5, yaw: 0.6, pitch: -0.05 }, { name: "from a hill", x: 0, y: ground + 25, z: 40, yaw: 0, pitch: -0.25 }, { name: "from high up", x: 0, y: ground + 110, z: 0, yaw: 2.2, pitch: -0.45 }];
    if (MOVERS) {
        const v = { name: "creatures and capes", x: 0, y: ground + 25, z: 40, yaw: 0, pitch: -0.25 }; 
        // a grassy place with open land before it: the first runs stood at a fixed one, which was inside a hillside
        const open = await page.evaluate(async () => { const { VOXEL } = await import("/world/voxelFormat.js"), W = window.world, seen = new Map(), top = (x, z) => { x = Math.floor(x); z = Math.floor(z); const k = x + "," + z; if (!seen.has(k)) { let y = 160; while (y > 0 && !W.getVoxel(x, y, z)) y--; seen.set(k, [y, W.getVoxel(x, y, z) === VOXEL.GRASS]); } return seen.get(k); }; let best = null;
            for (let x = -40; x <= 40; x += 4) for (let z = -40; z <= 40; z += 4) { const [y, green] = top(x, z); if (!green || y < 1) continue; let high = false; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (top(x + i, z + j)[0] > y + 1) high = true; if (high) continue;
                for (let a = 0; a < 8; a++) { const yaw = a * Math.PI / 4; let grass = 0, shut = 0; for (const side of [-0.5, -0.25, 0, 0.25, 0.5]) for (let d = 2; d <= 40; d += 2) { const [h, g] = top(x + Math.sin(yaw + side) * d, z - Math.cos(yaw + side) * d); if (h > y + 1 + d * 0.06) shut += d < 16 ? 5 : 1; if (g && h > y - 4 && d <= 20) grass++; } const score = grass - 4 * shut; if (!best || score > best.score) best = { score, x: x + 0.5, y: y + 3.2, z: z + 0.5, yaw }; } } return best; });
        if (!open || open.score < 5) throw new Error(`no open grass was found (${JSON.stringify(open)})`);
        VIEWS.splice(0, 3, v, { name: "in the grass, under the clouds", ...open, pitch: 0.06 }, { ...v, name: "a scan and smoke" });
        await page.evaluate(async (v) => {
            const w = window, R = w.__upRun; R.view = v; (await import("/gpu/proceduralTestRig.js")).registerProceduralTestRig(w.entityMeshRenderer.assetLoader);
            R.herd = () => Array.from({ length: 18 }, (_, i) => { const t = performance.now() / 1000 + i, c = i % 6 - 2.5, far = 9 + 4 * (i / 6 | 0); return { id: "walker" + i, kind: "prop", assetId: "test_rig", animClip: ["walk", "attack"][i % 2], x: v.x + c * far * 0.22 + Math.cos(t), y: v.y - 1.2 - far * 0.25, z: v.z - far + Math.sin(t), yaw: -t, scaleX: 2, scaleY: 2.5, scaleZ: 2 }; });
            w._renderBridge.getVisibleEntities = R.herd; for (let i = 0; i < 6; i++) w.capeShield.spawn(v.x + (i - 2.5) * 5, v.y - 4, v.z - 26, { lifetimeSec: 1e6 });
        }, v);
        await page.waitForFunction(() => window.entityMeshRenderer._animators.has("walker17"), null, { timeout: 180000, polling: 100 });   // what the camera does not see is not loaded: it is stood there first
    }
    // After five minutes without a hand on the page the engine draws one frame in eight (engine/VisibilityManager.js). The Intel's first run took eight minutes and lost two views to it.
    const use = async (m) => { const got = await page.evaluate((m) => { window.dispatchEvent(new Event("mousemove")); window.__upRun.untold = m === "fsr2untold"; window.swek.upscaler.set(m.replace("untold", "")); return window.swek.upscaler.get(); }, m); if (got !== m.replace("untold", "")) throw new Error(`${m} was refused: the switch says ${got}`); await page.waitForTimeout(soft ? 300 : 500); };
    for (const [vi, v] of VIEWS.entries()) { if (vi + 1 < FROM) continue;
        await page.evaluate((v) => Object.assign(window.__upRun, { view: v, move: false }), v); if (MOVERS && vi) await page.evaluate(() => { window._renderBridge.getVisibleEntities = () => []; window.capeShield.destroyAll(); });
        if (MOVERS && vi === 2) await page.evaluate((v) => {
            let s = 11; const R = () => (s = s * 16807 % 2147483647) / 2147483647, n = 60000, c = { count: n, positions: new Float32Array(n * 3), scales: new Float32Array(n * 3).fill(0.012), rotations: new Float32Array(n * 4), colors: new Uint8Array(n * 4) };
            for (let i = 0; i < n; i++) { const u = R() * 2 - 1, a = R() * 6.2832, q = Math.sqrt(1 - u * u), p = [q * Math.cos(a), u, q * Math.sin(a)]; c.positions.set(p, i * 3); c.rotations[i * 4] = 1; c.colors.set((Math.floor(p[0] * 6 + 9) + Math.floor(p[1] * 6 + 9)) & 1 ? [230, 210, 60, 240] : [40, 60, 160, 240], i * 4); }
            const scans = window.splatScene._ref; scans.autoSave = false; scans.loadParsed(c, "ball"); scans.placeAt(v.x - 2, v.y - 2.5, v.z - 9, 2);
            const puff = () => { if (window.__upRun.view?.name === "a scan and smoke") window.gpuParticles.spawnBurst({ x: v.x + 3, y: v.y - 4.5, z: v.z - 9, count: 8, speed: 3, life: 2.5, size: 0.7, spreadAngle: 0.5, shape: 4, color: [0.8, 0.8, 0.82] }); requestAnimationFrame(puff); }; requestAnimationFrame(puff);
        }, v);
        let left; for (const t = Date.now(); ;) { await page.waitForTimeout(500); left = await page.evaluate(() => { let k = 0; for (const [id] of window.world.chunks) if (!window.renderer.meshes.has(id)) k++; const s = window.distantHills.state(); return k + (s.shown ? s.waiting : 0); }); if (!left && Date.now() - t > 3000 || Date.now() - t > (soft ? 25000 : 60000)) break; }
        const ms = Object.fromEntries(MODES.map((m) => [m, { all: [], pass: [], gpu: [], drawn: 0, rounds: [], scene: null }]));
        for (let r = 0; r < ROUNDS; r++) for (const m of r % 2 ? [...MODES].reverse() : MODES) {
            await use(m); await page.evaluate(() => Object.assign(window.__upRun, { ms: [], pass: [], gpu: [], drawn: 0, move: true, on: true }));
            await page.waitForFunction(([n, t0]) => window.__upRun.ms.length >= n || window.__upRun.ms.length >= 30 && performance.now() - t0 > 4000, [FRAMES, await page.evaluate(() => performance.now())], { timeout: 120000, polling: 50 });
            const g = await page.evaluate(() => { const R = window.__upRun, gl = window.renderer.gl; R.on = R.move = false; return { boxes: R.boxes, ms: R.ms, pass: R.pass, gpu: R.gpu, drawn: R.drawn, scene: gl.swekSceneSize || [gl.drawingBufferWidth, gl.drawingBufferHeight] }; });
            ms[m].all.push(...g.ms); ms[m].pass.push(...g.pass); ms[m].gpu.push(...g.gpu); ms[m].drawn += g.drawn; ms[m].boxes = /^fsr2/.test(m) ? g.boxes : undefined; ms[m].scene = [...g.scene]; ms[m].rounds.push(at(g.ms, 0.5));
        }
        const row = { view: v.name, unbuilt: left }; for (const m of MODES) { const q = ms[m]; row[m] = { scene: q.scene, boxes: q.boxes, half: at(q.all, 0.5), threeIn4: at(q.all, 0.75), slowest: at(q.all, 0.98), frames: q.all.length, drawn: q.drawn, rounds: q.rounds, passMs: at(q.pass, 0.5), passRead: q.pass.length, cardMs: at(q.gpu, 0.5), cardRead: q.gpu.length }; }
        // what the processor spends on the boxes, which is the same told or not
        if (MOVERS && !vi) { row.boxesCpuMs = await page.evaluate(async () => { const w = window, { Movers, seeScene, seeMore, bonesIn } = await import("/render/fsr2Movers.js"), m = new Movers(), all = w.__upRun.herd(), t = performance.now(); for (let i = 0; i < 300; i++) { seeScene(m, { entities: all, boundsOf: (e) => w.entityMeshRenderer.assetVAOs.get(e.assetId)?.mesh.bounds, bonesOf: bonesIn(w.entityMeshRenderer) }); seeMore(m, { cloths: w.capeShieldManager.shields }); m.turn(); } return +((performance.now() - t) / 300).toFixed(3); }); say(`FSR 2 was told ${row.fsr2.boxes} boxes, and not told ${row.fsr2untold.boxes}; the processor makes them in ${row.boxesCpuMs} ms a frame`); if (!(row.fsr2.boxes > 50) || row.fsr2untold.boxes) bad = `FSR 2 was told ${row.fsr2.boxes} boxes, and not told ${row.fsr2untold.boxes}`; }
        report.views.push(row); fs.writeFileSync(file(".json"), JSON.stringify(report, null, 1));
        say(`${v.name}${left ? ` (${left} pieces of ground were still being built)` : ""}`); for (const m of MODES) { const q = row[m]; console.log(`        ${m.padEnd(9)} ${String(q.half).padStart(7)} ms a frame, ${(1000 / q.half).toFixed(0).padStart(4)} a second, ${m === "native" ? "               " : ((q.half / row.native.half - 1) * 100).toFixed(0).padStart(4) + " % of time"}   3 in 4 within ${q.threeIn4}${q.cardMs !== null ? `   on the card ${q.cardMs} ms` : ""}${q.passMs !== null ? `, ${q.passMs} of it the upscaler` : ""}`); }
        // the pictures: the middle of the screen, two screen pixels for each
        const shots = []; for (const m of MODES) { await use(m); for (const move of [false, true]) { await page.evaluate((move) => { window.__upRun.move = move; }, move); await page.waitForTimeout(soft ? 1500 : 800); const clip = { x: Math.round(W * 0.3), y: Math.round(H * 0.3), width: Math.round(W * 0.4), height: Math.round(H * 0.4) }; shots.push([`${m}, ${move ? "moving" : "standing still"}`, (await page.screenshot({ type: "png", clip })).toString("base64"), clip]); } }
        await page.evaluate(() => { window.__upRun.move = false; });
        const sheet = await ctx.newPage(), cw = shots[0][2].width * 2; await sheet.setViewportSize({ width: cw * 2 + 18, height: 800 }); await sheet.setContent(`<style>body{margin:0;background:#181a1e;color:#eee;font:22px sans-serif;display:grid;grid-template-columns:${cw}px ${cw}px;gap:6px;padding:6px}img{width:${cw}px;display:block;image-rendering:pixelated}</style>${shots.map(([n, b]) => `<div>${n}<img src="data:image/png;base64,${b}"></div>`).join("")}`);
        fs.writeFileSync(file(`-view${vi + 1}.jpg`), await sheet.screenshot({ type: "jpeg", quality: 90, fullPage: true })); await sheet.close(); await page.bringToFront();
    }
    const flat = report.views.flatMap((r) => MODES.map((m) => [r.view, m, r[m]]));
    const idle = flat.find(([, , q]) => q.drawn < q.frames * 0.9), wrong = flat.find(([, m, q]) => Math.abs(q.scene[0] - (m === "native" ? W : W * 2 / 3)) > 1);
    if (bad) { /* said */ } else if (idle) bad = `${idle[1]} ${idle[0]}: only ${idle[2].drawn} of ${idle[2].frames} frames were drawn`; else if (wrong) bad = `${wrong[1]} ${wrong[0]} drew the scene at ${wrong[2].scene.join(" x ")}`; else if (errors.length) bad = `the page raised an error: ${errors[0]}`;
} catch (e) { bad = String(e.message || e).split("\n")[0]; }
report.errors = [...new Set(errors)].slice(0, 5); report.trouble = bad || null; report.seconds = Math.round((Date.now() - t0) / 1000); fs.writeFileSync(file(".json"), JSON.stringify(report, null, 1));
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]); await bridge.stop();
console.log(`\n${bad ? "TROUBLE: " + bad : "DONE"}. Send back these files from ${OUT}:`); for (const f of fs.readdirSync(OUT).filter((f) => f === `${stem}.json` || f.startsWith(`${stem}-view`))) console.log("   " + f);
process.exit(bad ? 1 : 0);
