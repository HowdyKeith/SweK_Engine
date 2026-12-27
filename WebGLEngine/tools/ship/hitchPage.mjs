// WebGLEngine/tools/ship/hitchPage.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/frameHitchRun-selfcheck.mjs, tools/ship/caveSearchRun-selfcheck.mjs.
//
// THE ENGINE'S LAND, STOOD STILL ON, AND EVERY FRAME OF IT WRITTEN DOWN. What the checks of slow frames share.
//   openLand(browser, base, { width, height, routes })   the engine page on a hill in the default land, its land loaded and drawn -> { page, errors }; routes = { "/path.js": text } serves that text there
//   clock(page, ms, mark)                                 one frame = from one animation frame to the next, the card made to finish in each by reading one pixel -> [{ at, ms }]; `mark` names each in a trace
//   codeBefore(root, commit, file)                        a file of the engine as it was at a commit, from git -> { text, why }: the "old" page is handed it
"use strict";
import { spawnSync } from "node:child_process";
import { ENGINE_PAGE } from "./pageOpen.mjs";

export async function openLand(browser, base, { width, height, routes = {} }) {
    const errors = [], ctx = await browser.newContext({ viewport: { width, height } });
    await ctx.addInitScript(() => { for (const [k, v] of Object.entries({ "voxelengine.firstRunSetup": "1", "voxelengine.bootMode": "full", "voxelengine.welcomeSeen": "1", "voxelengine.placeNames": "0", "voxelengine.qualityPreset": "balanced", "swek.assetsFolderPrompt": "done" })) try { localStorage.setItem(k, v); } catch { /* private */ } });
    const served = {}; for (const [at, body] of Object.entries(routes)) await ctx.route((u) => u.pathname === at, (r) => { served[at] = (served[at] || 0) + 1; return r.fulfill({ contentType: "text/javascript", body }); });
    const page = await ctx.newPage(); page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 200)));
    await page.goto(`${base}/${ENGINE_PAGE}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => window.world && window.camera && window.renderer && window._stage && window.gridWorld && window._engineBooting === false && window.time?.hour && window.distantHills && window.landTrees, null, { timeout: 180000, polling: 200 });
    await page.evaluate(() => { try { window.gridWorld.off(); } catch { /* not on */ } try { window._stage.leave(); } catch { /* no stage */ } window.streamer?.setEnabled?.(true); window._autoCamEnabled = false; window.time.pause(); window.time.set(13); let y = 120; while (y > 0 && !window.world.getVoxel(0, y, 0)) y--; const c = window.camera; Object.assign(c.position, { x: 0, y: (y || 20) + 25, z: 40 }); c.yaw = 0; c.pitch = -0.25; });
    for (const t = Date.now(); Date.now() - t < 40000;) { await page.waitForTimeout(500); const left = await page.evaluate(() => { let k = 0; for (const [id] of window.world.chunks) if (!window.renderer.meshes.has(id)) k++; return k + (window.distantHills.state().waiting || 0); }); if (!left && Date.now() - t > 6000) break; }
    return { page, errors, served };
}

export const clock = (page, ms, mark = "") => page.evaluate(([ms, mark]) => new Promise((done) => { const gl = window.renderer.gl, px = new Uint8Array(4), out = [], t0 = performance.now(); let last = 0; const f = () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); if (mark) performance.mark(mark); if (last) out.push({ at: last - t0, ms: t - last }); last = t; if (t - t0 < ms) requestAnimationFrame(f); else done(out); }; requestAnimationFrame(f); }), [ms, mark]);

export function codeBefore(root, commit, file) {
    const r = spawnSync("git", ["show", `${commit}:WebGLEngine/${file}`], { cwd: root, encoding: "utf8", maxBuffer: 1e8 });
    return { text: r.status === 0 ? r.stdout : "", why: r.status === 0 ? "" : String(r.error || r.stderr).slice(0, 160) };
}

/** The categories a trace needs for its slow frames to be named. */
export const TRACE = Object.freeze(["devtools.timeline", "blink.user_timing", "v8", "disabled-by-default-v8.cpu_profiler"]);
