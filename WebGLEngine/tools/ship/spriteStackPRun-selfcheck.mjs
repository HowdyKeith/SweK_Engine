#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackPRun-selfcheck.mjs -- Round P: the ladder on a second adapter, the depth-range flicker walk, the engine's own scene
//
// REGISTERED in docs/sprite-stacking.md section 19 (commit db069770b) before any of this existed. The pure half (the block and its strict reader, the frame-pair reader, the planner, the atlas, the geometry, every row
// at its bounds, the standalone tool, the block command, the pins) is render/spriteStackAdapters.mjs, spriteStackBlink.mjs and spriteStackWorld.mjs, held by tools/ship/spriteStackP-selfcheck.mjs. This gate draws in
// headless WebGL2 through the three adapters and the three PAGES' own buttons, and reads
//   PA2   SwiftShader, the STANDALONE file opened from a file:// path (a hard row): the ready flag, no page error, no request but file: and blob:, and its Ladder button prints a block with every registered field;
//   PA4   one draw call and exactly 2 x N x 18 triangles at every rung of the SwiftShader block and of the rig's (a hard row);
//   PA5, PA6   the served page's Arm F on the rig against Round K's recorded 8.930, 16.130 and 29.915 ms, and the nine blocks' spread at N = 100,000;
//   PB2   SwiftShader: the same policy drawn twice is byte-identical (SHA-256 of every frame) over a 24-frame window that holds the first stable-range switch, and the shift the page uses is the pan of walkFrame (hard);
//   PB3   the rig: the exact policy drawn twice is byte-identical at all 120 frames (hard);
//   PB4-PB10   the rig's walk through the served page's Flicker walk button: the four policies' unexplained pixel counts, the worst pair, the blinks and the severe steps;
//   PC2   the eight kinds voxelise and fit the merged atlas, the stack scene draws each region in ONE call with 2 x (placed slices) triangles on SwiftShader and on the rig (hard);
//   PC3   SwiftShader: the covered masks of region A's stack frame and mesh frame (IoU);
//   PC4-PC7   the six cells' times on the rig (the Round L clock, 2 warm-up frames and 9 blocks of 20, two passes, the second in reverse order: 18 blocks a cell);
//   the front doors: the served adapters page on the rig (both buttons, the block it prints is printed here as `BLOCK rig:` for tools/ship/spriteStackBlock.mjs --rig) and the world page on SwiftShader (ready flag, its
//   numbers, a pan that changes the frame and 0 that restores it, the timing button, no horizontal scroll).
// PA1, PA3, PB1, PC1 and the pins (PH2) are pure and are held by the pure gate; this gate prints their ids too. PA7 to PA12, PB11, PB12, PB13 and PC8 need Keith's laptop or his eyes and are NOT READ here.
// A TWO-LAUNCH GATE, as the Round K to M Run gates are: the first launch is ALWAYS SwiftShader (mechanics and pictures asserted; the cells run on a short clock and are DESCRIBED, not scored), the second runs on the rig
// (win32) or where SWEK_STACK_HW=1 asks for it, through the rung tools/ship/hardwareLadder.mjs climbs to, and is the scored read. The registered rows print HELD or MISSED against the registered bounds, which are not moved.
//
// DECIDED WHILE BUILDING, BEFORE ANY RUN: the laptop's block is the page's block, so the SwiftShader block is the STANDALONE file's (PA2 and PA4 read the same ladder, 28 s) and the rig's is the SERVED page's (both
// buttons pressed); the cells are built as scenes of their own and their contexts released after they are timed; SwiftShader's cells run on a 1 + 3 x 2 clock; the world page is read on SwiftShader only (the rig's front
// door is the adapters page); PB2 draws the policy Q (the one that changes range) and PB3 the policy exact, as the rows name them.
//
// SABOTAGES (hand-picked: one replacement in the page code, the standalone regenerated when the file is embedded in it, this gate run alone, the file and the standalone restored from git, md5 identical every time; logged after running):
//   FIRST PASS against the gate as committed in 959afc90a..9a5ca6400, 14 sabotages: ONLY 4 went red (S2, S3, S7, S11); TEN WENT 0 RED, which is a finding about this gate, not a pass: the gate did not read what the page code decides.
//     0 red then: S1 the walk's origin never set; S4 frameAt drawing 1,000 stacks for the 3,000-stack frame; S5 the ladder's abort check inverted (every rung aborted); S6 every policy drawing the exact range; S8 the page not stopping after an aborted rung; S9 the world's stack pan not applied;
//     S10 the tight path's slice reversal removed; S12 the depth range not given to the stack material; S14 the world page's pan control doing nothing. (S13 read 1 red, in the adapters front door: a page-click timeout, not the rule, so not a catch.)
//   THEN rows were added (the walk's stepper records what it gave the shader, frameAt, the first rung, the abort door, each scene's depth range, the tight picture, the pan control on the GL canvases alone, the mesh pane's shading) and the same 14 re-run, each to go red BY NAME:
//   S1  the walk's origin not set (o.set removed): 1 red, "the walk's stepper gave the shader ... 23 of 24 off".
//   S2  the range changes not passed to the reader: 1 red, "!! PB2 (a hard row)".
//   S3  describe() says software false: 1 red, "the block names the file ... SOFTWARE".
//   S4  frameAt draws 1,000 stacks: 1 red, "the frame at N = 3000 ... 36000 triangles".
//   S5  the abort check inverted: 1 red, "the first rung of the page's ladder ... not aborted ... with a time limit already past".
//   S6  every policy draws the exact range: 1 red, "the walk's stepper gave the shader ... 24 of 24 off".
//   S7  the page's stop rule removed: 2 red ("the standalone file's front door ran to its end without an exception" by a 280 s page timeout, so the run takes 383 s; and "the frame at N = 3000"): caught, slowly.
//   S8  the page does not stop after an aborted rung: 1 red, "the first rung of the page's ladder ... STOPS (no second rung)".
//   S9  the world's stack pan not applied: 0 red even with the new row, until the screenshot was found to be of the PAGE inside the element's box (the flat ground canvas under the transparent GL canvas moves with the pan whether or not the GL picture does); the ground is now hidden for those shots; then 1 red, "the pan control moves BOTH panes' GL pictures".
//   S10 the tight path's slice reversal removed: 1 red, "the tight path draws region A's picture as the stack path does" (covered pixels identical, IoU 1, so the mask could not tell; the pixels that differ went from 6,942 to 114,074 of 334,104).
//   S11 the world scene always region B: 3 red (PC2, the depth range row, the cells' scene counts).
//   S12 the depth range not given to the stack material: 1 red, "each scene's depth range is its region's".
//   S13 the mesh path loses its sun: 0 red (lighting does not move the covered mask, which is all PC3 reads); then a row on the mesh pane's distinct colours (350 read, 14 without the sun): 1 red, "the mesh pane's picture of region A is shaded by its sun".
//   S14 the world page's pan control does nothing: 1 red, "the pan control moves BOTH panes' GL pictures".
//   The two bounds added (the tight picture at most 10 percent of the covered pixels differing; at least 100 distinct colours in the mesh pane) and the 0.05 percent worst-pair share are mechanics bounds fitted to ONE SwiftShader read each, NOT registered rows: they catch the sabotages above and say nothing about a real GPU.
//
// Run: node tools/ship/spriteStackPRun-selfcheck.mjs
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import { performance } from "node:perf_hooks";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as THREE from "../../vendor/three/three.module.js";
import { voxelizeObject } from "../../ui/assetVoxelizer.js";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";
import { WEBGL_FLAGS, SOFT, hardwareLadder, climb, probeRenderer } from "./hardwareLadder.mjs";
import * as AD from "../../render/spriteStackAdapters.mjs";
import * as BL from "../../render/spriteStackBlink.mjs";
import * as WD from "../../render/spriteStackWorld.mjs";
import { VIEWS } from "../../render/spriteStack.mjs";

const T_START = performance.now();
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const REG_COMMIT = "db069770b";
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const REPORT = gateReport("tools/ship/spriteStackPRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const verdict = (held) => (held === null ? "NOT READ" : held ? "HELD" : "MISSED");
const byId = (rows) => Object.fromEntries(rows.map((r) => [r.id, r]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sha = (rel) => crypto.createHash("sha256").update(fs.readFileSync(path.join(ENG, rel))).digest("hex");

// ---- the registered forecasts, read from the register so they cannot drift from it ------------------------------------------------------------------------------------------------------------------
const DOC = fs.readFileSync(path.join(ENG, "docs/sprite-stacking.md"), "utf8");
const FORECAST = Object.fromEntries([...DOC.slice(DOC.indexOf("## 19. ROUND P REGISTER")).matchAll(/^\| (P[ABCH]\d+) \| .* \| (\d+) \|$/gm)].map((m) => [m[1], +m[2]]));
const WORLD_PINS = { "world/biomeSpawns.js": "247f0263dc5aae7e4f39e96beb52e7d7cdb621cc660e186a35bb02a2d60c32b6", "world/worleyBiomes.js": "95327ce216a30e22616259d0682d0c2dec59528f6ab4175001f3a5751345cde0" };

// ---- the node side of the expectations ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const MODELS = WD.buildWorldModels(THREE, voxelizeObject), STACKS = MODELS.map((m) => m.stack), MERGED = WD.mergeStacks(STACKS);
const PLAN = { A: WD.enginePlan(WD.REGIONS.A), B: WD.enginePlan(WD.REGIONS.B) };
const OBJS = { A: WD.worldObjects(PLAN.A, WD.REGIONS.A), B: WD.worldObjects(PLAN.B, WD.REGIONS.B) };
const PLACED = { A: WD.placedSlices(MERGED.counts, OBJS.A), B: WD.placedSlices(MERGED.counts, OBJS.B) };
const RANGE = { A: WD.worldRange(STACKS, OBJS.A, VIEWS[WD.WORLD.view], WD.WORLD_FRAME), B: WD.worldRange(STACKS, OBJS.B, VIEWS[WD.WORLD.view], WD.WORLD_FRAME) };
const PLAN_READ = { A: WD.countKinds(PLAN.A), B: WD.countKinds(PLAN.B), twice: same(PLAN.A, WD.enginePlan(WD.REGIONS.A)) && same(PLAN.B, WD.enginePlan(WD.REGIONS.B)), filesSame: Object.entries(WORLD_PINS).every(([f, h]) => sha(f) === h) };
const MODELS_READ = WD.WORLD_KINDS.map((kind, i) => ({ kind, slices: STACKS[i].slices.length, texels: STACKS[i].texels, fits: MERGED.counts[i] === STACKS[i].slices.length && MERGED.first[i] + MERGED.counts[i] <= MERGED.slices.length && MERGED.foot[0] === 12 && MERGED.foot[1] === 12 }));
const SW_CLOCK = Object.freeze({ warm: 1, reps: 3, K: 2 }), RIG_PASSES = 2, WALK_FRAMES = 120, SW_WINDOW = BL.SHORT_PAIRS + 1;
const REQUIRED_FIELDS = ["v", "page", "renderer", "software", "depthBits", "maxTexture", "scheme", "visibility", "slices", "rungs", "frame"];

// ---- the page: one launch's mechanics and readings; every part is a try/catch of its own, so a part that fails is an error line and not the end of the run ----------------------------------------------------
async function pageScript(job) {
    const T = await import("/vendor/three/three.module.js");
    const VZ = await import("/ui/assetVoxelizer.js");
    const LAB = await import("/render/spriteStackLab.mjs");
    const AT = await import("/render/spriteStackAdaptersThree.js");
    const WT = await import("/render/spriteStackWorldThree.js");
    const WDm = await import("/render/spriteStackWorld.mjs");
    const DP = await import("/render/spriteStackDepth.mjs");
    const probe = document.createElement("canvas"), g2 = probe.getContext("webgl2"), ext = g2 && g2.getExtension("WEBGL_debug_renderer_info");
    const out = { renderer: ext ? g2.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown", isGL2: !!g2, walk: null, world: { A: [], B: [] }, iou: null, covered: null, cells: {}, errors: [] };
    const hex = (u8) => [...u8].map((b) => b.toString(16).padStart(2, "0")).join("");
    const release = (s) => { try { if (s) { s.dispose(); s.renderer.forceContextLoss(); } } catch (e) { /* the context is gone either way */ } };
    // ---- the walk: the policy drawn twice, a SHA-256 of every frame, the shift the page uses against walkFrame's
    try {
        const ctx = LAB.glContext(T, document.createElement("canvas")), stack = LAB.demoStack(T, VZ.voxelizeObject), plan = AT.walkPlan(stack);
        const start = job.walk.full ? 0 : Math.max(0, (plan.firstSwitch === null ? 4 : plan.firstSwitch) - 4), count = job.walk.full ? plan.frames : job.walk.count;
        const once = async () => { const ps = [], used = []; const r = await AT.walkRun(T, ctx, stack, { start, count, policies: [job.walk.policy], plan, onFrame: (p, f, fr, u) => { ps.push(crypto.subtle.digest("SHA-256", fr.data)); used.push({ f, ...u }); } }); return { r, hex: (await Promise.all(ps)).map((d) => hex(new Uint8Array(d))), used }; };
        const a = await once(), b = await once(), read = a.r.policies[job.walk.policy];
        let shiftOk = true;
        for (let f = start; f < start + count - 1; f++) { const w0 = DP.walkFrame(f, "z", plan.view), w1 = DP.walkFrame(f + 1, "z", plan.view); if (w0.ox !== w1.ox || w0.oy - w1.oy !== plan.pan) shiftOk = false; }
        // what the stepper gave the shader at every frame against the plan: the origin of walkFrame and the policy's range; and how many frames of the window the policy's range is NOT the exact one (a stepper that drew the exact range for every policy would pass a count of zero)
        let usedBad = 0; for (const u of a.used) { const w = DP.walkFrame(u.f, "z", plan.view), rg = plan.ranges[job.walk.policy][u.f]; if (u.origin[0] !== w.ox || u.origin[1] !== w.oy || u.depth[0] !== rg.min || u.depth[1] !== rg.max) usedBad++; }
        const rangesDiffer = a.used.filter((u) => { const e = plan.ranges.exact[u.f], q = plan.ranges[job.walk.policy][u.f]; return e.min !== q.min || e.max !== q.max; }).length;
        out.frameAt = { ...AT.frameAt(T, ctx, stack), slices: stack.slices.length };
        out.walk = { usedChecked: a.used.length, usedBad, rangesDiffer, maxPair: read.maxPair, maxPairShare: read.maxPairShare, coveredMax: read.coveredMax, policy: job.walk.policy, start, count, drawn: a.hex.length, identical: a.hex.filter((h, i) => h === b.hex[i]).length, distinct: new Set(a.hex).size, shiftOk, pan: plan.pan, firstSwitch: plan.firstSwitch, frames: plan.frames, rangeChanges: read.rangeChanges, unexplained: read.unexplainedTotal };
    } catch (e) { out.errors.push(`walk: ${String((e && e.message) || e).slice(0, 220)}`); }
    // ---- the scenes of both regions on all three paths: one call, the triangles, the instances; the two frames of region A for the overlap
    for (const region of ["A", "B"]) for (const path of ["stack", "tight", "mesh"]) {
        let s = null;
        try {
            s = WT.worldScene(T, VZ.voxelizeObject, document.createElement("canvas"), { region, path });
            const want = job.iou && region === "A", fr = want ? s.frame() : null;
            if (!want) s.render();
            const info = s.info();
            out.world[region].push({ id: path, calls: info.calls, triangles: info.triangles, instances: s.instances, expectedInstances: s.expectedInstances, objects: info.objects, buffer: s.buffer(), range: [s.range.min, s.range.max], uDepth: s.material ? [s.material.uniforms.uDepth.value.x, s.material.uniforms.uDepth.value.y] : null });
            if (fr) { (out.frames || (out.frames = {}))[path] = fr; out.covered = out.covered || {}; out.covered[path] = WDm.coveredOf(fr.data); }
        } catch (e) { out.errors.push(`scene ${region}/${path}: ${String((e && e.message) || e).slice(0, 220)}`); }
        finally { release(s); }
    }
    if (out.frames && out.frames.stack && out.frames.mesh) out.iou = WDm.coveredIou(out.frames.stack.data, out.frames.mesh.data);
    if (out.frames && out.frames.stack && out.frames.tight) out.iouTight = WDm.coveredIou(out.frames.stack.data, out.frames.tight.data);
    if (out.frames && out.frames.stack && out.frames.tight) { const a = out.frames.stack.data, b = out.frames.tight.data; let d = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) d++; out.tightDiff = d; }
    if (out.frames && out.frames.mesh) { const d = out.frames.mesh.data, set = new Set(); for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0) set.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]); out.meshDistinct = set.size; }
    delete out.frames;
    // ---- the six cells, two passes on the rig (the second in reverse order), one on SwiftShader
    for (let pass = 0; pass < job.passes; pass++) {
        const order = pass === 0 ? job.cells : [...job.cells].reverse();
        for (const id of order) {
            const slot = out.cells[id] || (out.cells[id] = { blocks: [], passes: [], calls: null, triangles: null });
            let s = null;
            try {
                s = WT.worldScene(T, VZ.voxelizeObject, document.createElement("canvas"), { region: id.endsWith("A") ? "A" : "B", path: id.startsWith("stack") ? "stack" : id.startsWith("tight") ? "tight" : "mesh" });
                const r = s.time(job.clock);
                slot.blocks.push(...r.blocks); slot.passes.push(r.blocks.slice()); slot.calls = r.calls; slot.triangles = r.triangles;
            } catch (e) { out.errors.push(`${id} pass ${pass}: ${String((e && e.message) || e).slice(0, 200)}`); }
            finally { release(s); }
        }
    }
    return out;
}

function serve() {
    const srv = http.createServer((q, s) => {
        const u = decodeURIComponent(String(q.url).split("?")[0]);
        if (u === "/") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>p</title><body></body>"); }
        const f = path.join(ENG, u);
        if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
        const ext = path.extname(f);
        s.writeHead(200, { "Content-Type": ext === ".mjs" || ext === ".js" ? "text/javascript" : ext === ".html" ? "text/html" : ext === ".json" ? "application/json" : "application/octet-stream" }); s.end(fs.readFileSync(f));
    });
    return new Promise((r) => srv.listen(0, SECURE_HOST, () => r(srv)));
}
async function launchRun(chromium, args, label, job) {
    const srv = await serve(), b = await chromium.launch({ executablePath: HEADLESS_SHELL, args });
    const errors = [];
    try {
        const page = await (await b.newContext({ viewport: { width: 1300, height: 760 } })).newPage();
        page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
        page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/`);
        const t0 = performance.now();
        const res = await page.evaluate(pageScript, job);
        res.label = label; res.args = args; res.pageErrors = errors; res.secs = (performance.now() - t0) / 1000;
        return res;
    } finally { await b.close(); srv.close(); }
}
/** The adapters page's front door: from the standalone file (file://) or the served page; Ladder pressed, and Flicker walk if asked; the block it printed, the requests it made, the errors it raised. */
async function adaptersDoor(chromium, args, { file, walk, abortTry = false }) {
    const srv = file ? null : await serve(), b = await chromium.launch({ executablePath: HEADLESS_SHELL, args });
    const errors = [], schemes = new Set();
    try {
        const page = await (await b.newContext({ viewport: { width: 1300, height: 900 } })).newPage();
        page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
        page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
        page.on("request", (r) => { try { schemes.add(new URL(r.url()).protocol); } catch (e) { schemes.add("?"); } });
        const url = file ? pathToFileURL(path.join(ENG, "sprite-stack-adapters-standalone.html")).href : `http://${SECURE_HOST}:${srv.address().port}/sprite-stack-adapters.html`;
        const t0 = performance.now();
        await page.goto(url);
        await page.waitForFunction(() => window.__adaptersReady === true || !!window.__adaptersError || !!window.__swekStandaloneError, null, { timeout: 120000 });
        const info = await page.evaluate(() => ({ ready: window.__adaptersReady === true, error: window.__adaptersError || window.__swekStandaloneError || null, stat: document.getElementById("stat").textContent }));
        const out = { url: file ? "file" : "http", info, errors, schemes: null, text: "", ladderS: null, walkS: null, stat: "" };
        if (info.ready) {
            const t1 = performance.now();
            await page.click("#ladder");
            await page.waitForFunction(() => !window.__adapters.state.busy && /^ladder (done|failed)/.test(document.getElementById("stat").textContent), null, { timeout: 280000 });
            out.ladderS = (performance.now() - t1) / 1000;
            if (walk) {
                const t2 = performance.now();
                await page.click("#walk");
                await page.waitForFunction(() => !window.__adapters.state.busy && /^flicker walk (done|failed)/.test(document.getElementById("stat").textContent), null, { timeout: 280000 });
                out.walkS = (performance.now() - t2) / 1000;
            }
            out.text = await page.evaluate(() => document.getElementById("block").value);
            out.stat = await page.evaluate(() => document.getElementById("stat").textContent);
            out.scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
            if (abortTry) out.abort = await page.evaluate(async () => { await window.__adapters.ladder({ limitMs: -1 }); const s = window.__adapters.state; return { n: s.rungs.length, aborted: s.rungs.map((r) => r.aborted), blocks: s.rungs.map((r) => r.thr.length), text: document.getElementById("block").value }; });
        }
        out.schemes = [...schemes].sort(); out.secs = (performance.now() - t0) / 1000;
        return out;
    } finally { await b.close(); if (srv) srv.close(); }
}
/** The world page's front door on the given launch arguments: ready flag, the numbers it prints, the pan control (a change and its restore), the timing button. */
async function worldDoor(chromium, args) {
    const srv = await serve(), b = await chromium.launch({ executablePath: HEADLESS_SHELL, args });
    const errors = [];
    try {
        const page = await (await b.newContext({ viewport: { width: 1300, height: 760 } })).newPage();
        page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
        page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
        const t0 = performance.now();
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/sprite-stack-world.html?region=A`);
        await page.waitForFunction(() => window.__worldReady === true || !!window.__worldError, null, { timeout: 120000 });
        const info = await page.evaluate(() => ({ ready: window.__worldReady === true, error: window.__worldError || null, world: window.__world || null, stat: document.getElementById("stat").textContent }));
        const loadS = (performance.now() - t0) / 1000, shot = async () => ({ left: (await page.locator("#ls canvas:not(.ground)").screenshot()).toString("base64"), right: (await page.locator("#rs canvas:not(.ground)").screenshot()).toString("base64") });
        const setPan = (v) => page.evaluate((x) => { const e = document.getElementById("px"); e.value = String(x); e.dispatchEvent(new Event("input")); }, v);
        await page.addStyleTag({ content: ".ground{visibility:hidden}" }); // an element screenshot is a screenshot of the PAGE inside the box: the flat ground under the transparent GL canvas shows through it and moves with the pan whether or not the GL picture does
        const s0 = await shot(); await setPan(60); const s1 = await shot(); await setPan(0); const s2 = await shot();
        await page.click("#timeit");
        await page.waitForFunction(() => /ms a frame/.test(document.getElementById("stat").textContent), null, { timeout: 120000 });
        const timed = await page.evaluate(() => document.getElementById("stat").textContent), sw = await page.evaluate(() => document.documentElement.scrollWidth);
        return { ...info, loadS, panChanges: s0.left !== s1.left && s0.right !== s1.right, panRestores: s0.left === s2.left && s0.right === s2.right, timed, scrollWidth: sw, errors };
    } finally { await b.close(); srv.close(); }
}

const RUNS = { soft: null, hard: null, swDoor: null, rigDoor: null, world: null };
const BLOCKS = { sw: null, rig: null };
const printRows = (rows) => { for (const r of rows) say(`${verdict(r.held).padEnd(8)} ${r.id} (forecast ${FORECAST[r.id]})${r.hard ? " [hard]" : ""}: ${r.text} -- ${r.detail}`); };

// ============================================================================================================================================
sec("1. THE PURE HALF, PRINTED (asserted by tools/ship/spriteStackP-selfcheck.mjs; the forecasts are read from the register)");
{
    ok("the register's forecasts for all 39 rows were found in section 19 of the doc, and the gate holds the registration commit", Object.keys(FORECAST).length === 39 && /^[0-9a-f]{9}$/.test(REG_COMMIT) && FORECAST.PA1 === 90 && FORECAST.PH4 === 60, Object.keys(FORECAST).length + " forecasts, registered at " + REG_COMMIT);
    ok("PC1 (asserted here as well, a hard row): the plan is the engine's, deterministic, 2,133 and 5,580 objects with the kind counts of 19.1, and the world files are byte-identical", byId(WD.worldRows({ plan: PLAN_READ })).PC1.held === true, `A ${PLAN_READ.A.total}, B ${PLAN_READ.B.total}, files ${PLAN_READ.filesSame}`);
    ok("the node side's placed slices are the pure gate's: 23,486 in region A and 86,248 in region B", PLACED.A === 23486 && PLACED.B === 86248, `${PLACED.A} and ${PLACED.B}`);
    say(`PA1, PA3, PB1 and PH2's pins are held by the pure gate (forecasts ${FORECAST.PA1}, ${FORECAST.PA3}, ${FORECAST.PB1}, ${FORECAST.PH2}); PA7 to PA12, PB11, PB12, PB13 and PC8 need the laptop or Keith's eyes and are NOT READ here`);
}

const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) say("no browser on this box, so the render half is NOT READ: " + skip);
else {
    const wantHw = process.platform === "win32" || process.env.SWEK_STACK_HW === "1";
    const soft = [...webglLaunchArgs().args, ...WEBGL_FLAGS];
    const checkLaunch = (r, tag, passes, clock) => {
        ok(`${tag}: the page reached a WebGL2 context, drew the walk, all six scenes of both regions and every cell, and raised no page error`, r.isGL2 && r.pageErrors.length === 0 && r.errors.length === 0 && !!r.walk && r.world.A.length === 3 && r.world.B.length === 3 && WD.CELLS.every((c) => r.cells[c] && r.cells[c].blocks.length === clock.reps * passes), `${r.renderer.slice(0, 70)}; ${r.secs.toFixed(1)} s${r.errors.length ? "; " + r.errors[0] : ""}${r.pageErrors.length ? "; " + r.pageErrors[0] : ""}`);
        const stackTight = (reg) => r.world[reg].filter((c) => c.id !== "mesh").every((c) => c.calls === 1 && c.triangles === 2 * PLACED[reg] && c.instances === PLACED[reg] && c.expectedInstances === PLACED[reg]);
        ok(`!! ${tag}: PC2 (a hard row) the stack and tight scenes draw each region in ONE call with 2 x (placed slices) triangles and as many instances as placed slices (region A ${2 * PLACED.A}, region B ${2 * PLACED.B})`, stackTight("A") && stackTight("B"), r.world.A.concat(r.world.B).map((c) => `${c.id} ${c.calls} call ${c.triangles} tri`).join(", "));
        ok(`${tag}: the mesh scenes draw in several calls (one an instanced primitive of a kind) and the drawing buffer is the 1280 x 720 frame everywhere`, r.world.A.concat(r.world.B).filter((c) => c.id === "mesh").every((c) => c.calls > 1 && c.triangles > 0) && r.world.A.concat(r.world.B).every((c) => c.buffer.width === 1280 && c.buffer.height === 720), r.world.A.concat(r.world.B).filter((c) => c.id === "mesh").map((c) => `${c.calls} calls ${c.triangles} tri`).join(", "));
        const near = (a, b) => Math.abs(a - b) < 1e-6;
        ok(`${tag}: each scene's depth range is its region's (the union of each kind's own range, computed here) and the stack and tight materials were handed exactly that range, the mesh scenes none`, ["A", "B"].every((reg) => r.world[reg].every((c) => near(c.range[0], RANGE[reg].min) && near(c.range[1], RANGE[reg].max) && (c.id === "mesh" ? c.uDepth === null : !!c.uDepth && c.uDepth[0] === c.range[0] && c.uDepth[1] === c.range[1]))), ["A", "B"].map((reg) => `${reg} ${RANGE[reg].min.toFixed(3)}..${RANGE[reg].max.toFixed(3)}`).join(", "));
        ok(`${tag}: the cells' scene counts match the scenes' (stack and tight cells one call with 2 x placed triangles)`, WD.CELLS.filter((c) => !c.startsWith("mesh")).every((c) => r.cells[c].calls === 1 && r.cells[c].triangles === 2 * PLACED[c.endsWith("A") ? "A" : "B"]));
    };

    // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
    sec("2. SWIFTSHADER: the standalone file opened from a file:// path (PA2, PA4), the walk's determinism (PB2), the scenes and their overlap (PC2, PC3); the cells run on a short clock and are described");
    try {
        RUNS.swDoor = await adaptersDoor(chromium, soft, { file: true, walk: false, abortTry: true });
        const d = RUNS.swDoor, back = AD.readBlock(d.text);
        BLOCKS.sw = back.ok ? back.block : null;
        const fieldsOk = back.ok && REQUIRED_FIELDS.every((f) => back.block[f] !== undefined && back.block[f] !== null);
        ok("!! PA2 (a hard row): the standalone file opened from file:// sets its ready flag with no page error, makes no request but file: and blob:, and its Ladder button prints a block the strict reader accepts with every registered field", d.info.ready && !d.info.error && d.errors.length === 0 && d.schemes.every((s) => s === "file:" || s === "blob:" || s === "data:") && fieldsOk, `${d.secs.toFixed(1)} s; schemes ${d.schemes.join(" ")}; ${back.ok ? "block accepted, " + back.block.rungs.length + " rung(s)" : "reader refuses: " + back.errors.slice(0, 2).join("; ")}${d.errors.length ? "; " + d.errors[0] : ""}`);
        ok("the block names the file: scheme, a SOFTWARE renderer by the page's own test and the gate's, 18 slices, the first rung 1,000 stacks, and the N = 3,000 frame with a non-empty covered count", !!BLOCKS.sw && BLOCKS.sw.scheme === "file:" && BLOCKS.sw.software === true && SOFT.test(BLOCKS.sw.renderer) && BLOCKS.sw.slices === AD.SLICES_DEFAULT && BLOCKS.sw.rungs[0].N === 1000 && BLOCKS.sw.frame && BLOCKS.sw.frame.N === 3000 && BLOCKS.sw.frame.covered > 0, BLOCKS.sw ? `${BLOCKS.sw.renderer.slice(0, 60)}; frame covered ${BLOCKS.sw.frame && BLOCKS.sw.frame.covered}` : "no block");
        const r0 = BLOCKS.sw && BLOCKS.sw.rungs[0], ab = d.abort, abBack = ab ? AD.readBlock(ab.text) : null;
        ok(`the first rung of the page's ladder (1,000 stacks) is timed to its end on the full clock (${AD.FULL_CLOCK.reps} blocks, not aborted, not short); and with a time limit already past the page runs the first rung, marks it aborted with no block timed, STOPS (no second rung) and still prints a block the reader accepts`, !!r0 && r0.aborted === false && r0.short === false && r0.thr.length === AD.FULL_CLOCK.reps && !!ab && ab.n === 1 && ab.aborted[0] === true && ab.blocks[0] === 0 && !!abBack && abBack.ok, r0 ? `first rung ${r0.thr.length} blocks, aborted ${r0.aborted}; with the limit past: ${ab ? `${ab.n} rung(s), aborted ${JSON.stringify(ab.aborted)}, blocks ${JSON.stringify(ab.blocks)}, block accepted ${abBack && abBack.ok}${abBack && !abBack.ok ? " (" + abBack.errors.join("; ") + ")" : ""}` : "no abort reading"}` : "no block");
        say(`the SwiftShader ladder through the standalone file (described): ${BLOCKS.sw ? BLOCKS.sw.rungs.map((r) => `${r.N} stacks ${r.median === null ? "n/a" : r.median.toFixed(2)} ms${r.short ? " (short)" : ""}${r.aborted ? " (aborted)" : ""}`).join(", ") : "no block"}; the Ladder button took ${d.ladderS === null ? "n/a" : d.ladderS.toFixed(1)} s`);
    } catch (e) { ok("the standalone file's front door ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    try {
        RUNS.soft = await launchRun(chromium, soft, "software launch", { walk: { full: false, count: SW_WINDOW, policy: "Q" }, iou: true, cells: WD.CELLS, clock: SW_CLOCK, passes: 1 });
        const r = RUNS.soft;
        ok("the SwiftShader launch is recognised as a SOFTWARE adapter by the gate's own test", SOFT.test(r.renderer), r.renderer.slice(0, 90));
        checkLaunch(r, "SwiftShader", 1, SW_CLOCK);
        const w = r.walk, rows = byId(BL.blinkRows({ sw: w ? { det: { identical: w.identical, drawn: w.drawn }, shiftOk: w.shiftOk } : null }));
        ok("!! PB2 (a hard row): the policy Q drawn twice over a window of 24 frames that holds the first stable-range switch is byte-identical at every frame (SHA-256) and the shift the page uses is the pan of walkFrame", !!w && rows.PB2.held === true && w.drawn === SW_WINDOW && w.distinct > 1 && w.rangeChanges >= 1, w ? `${w.identical} of ${w.drawn} identical, ${w.distinct} distinct pictures, window from frame ${w.start}, first switch at ${w.firstSwitch}, ${w.rangeChanges} range change(s), pan ${w.pan}, shift ok ${w.shiftOk}` : "no walk");
        const fa = r.frameAt;
        ok(`the walk's stepper gave the shader, at every frame of the window, the origin of walkFrame and the policy's own depth range (${w ? w.usedBad : "?"} of ${w ? w.usedChecked : "?"} off), Q's range is not the exact range at ${w ? w.rangesDiffer : "?"} frame(s) of the window (at least one, or a stepper that drew the exact range would pass), and no frame pair of Q has more than 0.05 percent of the covered pixels unexplained (a stepper that did not move the window leaves the whole picture unexplained)`, !!w && w.usedChecked === SW_WINDOW && w.usedBad === 0 && w.rangesDiffer >= 1 && w.maxPairShare <= BL.PAIR_SHARE_MAX, w ? `worst pair ${w.maxPair} px of ${w.coveredMax} covered, ${(w.maxPairShare * 100).toFixed(4)} percent` : "no walk");
        ok(`the frame at N = ${AD.FRAME_RUNG} is drawn with ${AD.FRAME_RUNG} stacks: one call and 2 x ${AD.FRAME_RUNG} x slices triangles, a non-empty picture, and the same covered count and hash as the block the page printed`, !!fa && fa.N === AD.FRAME_RUNG && fa.calls === 1 && fa.triangles === 2 * AD.FRAME_RUNG * fa.slices && fa.covered > 0 && !!BLOCKS.sw && !!BLOCKS.sw.frame && fa.covered === BLOCKS.sw.frame.covered && fa.hash === BLOCKS.sw.frame.hash, fa ? `${fa.calls} call, ${fa.triangles} triangles, ${fa.covered} covered, hash ${fa.hash}` : "no frame");
        const pc = byId(WD.worldRows({ plan: PLAN_READ, models: MODELS_READ, sw: { A: r.world.A.map((c) => ({ ...c, expectTriangles: 2 * PLACED.A })), B: r.world.B.map((c) => ({ ...c, expectTriangles: 2 * PLACED.B })), iou: r.iou } }));
        ok("the frames of region A are not blank (a covered count of zero would make an overlap of two empty pictures hold for the wrong reason)", !!r.covered && r.covered.stack > 0 && r.covered.mesh > 0, r.covered ? `stack ${r.covered.stack} covered, mesh ${r.covered.mesh}` : "no frames");
        ok("the tight path draws region A's picture as the stack path does: the same covered pixels (IoU 0.999 or more) and at most 10 percent of the covered pixels differing in any channel (a mechanics bound, NOT a registered row: fitted to ONE SwiftShader read of 6,942 differing pixels of 334,104 covered; a tight path whose slices were drawn in the wrong order read 114,074 differing)", r.iouTight !== null && r.iouTight >= 0.999 && !!r.covered && r.tightDiff <= 0.1 * r.covered.stack, `IoU ${r.iouTight}, ${r.tightDiff} of ${r.covered ? r.covered.stack : "?"} covered pixels differ`);
        ok("the mesh pane's picture of region A is shaded by its sun: its covered pixels carry at least 100 distinct colours (a mechanics bound, NOT a registered row: fitted to ONE SwiftShader read of 350 distinct colours; the same pane without its directional light read 14, and its covered count and so PC3 did not move)", typeof r.meshDistinct === "number" && r.meshDistinct >= 100, `${r.meshDistinct} distinct colours`);
        say(`PC3 on SwiftShader (the scored read): ${verdict(pc.PC3.held)} (forecast ${FORECAST.PC3}): ${pc.PC3.detail}`);
        say(`the cells on the short clock (${SW_CLOCK.reps} blocks of ${SW_CLOCK.K} after ${SW_CLOCK.warm} warm-up frame, a software renderer: DESCRIBED, NOT SCORED), ms a frame: ${WD.CELLS.map((c) => `${c} ${WD.medianOf(r.cells[c].blocks).toFixed(1)}`).join(", ")}`);
    } catch (e) { ok("the software launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

    sec("3. THE WORLD PAGE on SwiftShader, its buttons and its pan control (a described reading of the front door)");
    try {
        RUNS.world = await worldDoor(chromium, soft);
        const p = RUNS.world, w = p.world;
        ok("the page loaded, set its ready flag and raised no page error", p.ready && !p.error && p.errors.length === 0, `${p.loadS.toFixed(1)} s${p.error ? "; " + p.error : ""}${p.errors.length ? "; " + p.errors[0] : ""}`);
        ok("the page's numbers are the node side's: region A, 2,133 objects with the planner's kind counts, one call and 2 x placed triangles on the stack pane, the instances the placed slices", !!w && w.region === "A" && w.objects === 2133 && same(Object.entries(w.kinds).sort(), Object.entries(PLAN_READ.A.kinds).sort()) && w.calls.left === 1 && w.triangles.left === 2 * PLACED.A && w.instances === PLACED.A && w.expectedInstances === PLACED.A, w ? `${w.objects} objects, ${w.calls.left} call, ${w.triangles.left} triangles, mesh pane ${w.calls.mesh} calls` : "no numbers");
        ok("the pan control moves BOTH panes' GL pictures (each canvas changes at 60 pixels, the flat ground under them is not read) and 0 puts both back (each picture is the first one again)", p.panChanges && p.panRestores, `changes ${p.panChanges}, restores ${p.panRestores}`);
        ok("the timing button printed a time for both panes, and the page has no horizontal scroll at the 1300 px viewport", /stack [\d.]+ ms a frame, mesh [\d.]+ ms a frame/.test(p.timed) && p.scrollWidth <= 1300, `${p.timed}; scrollWidth ${p.scrollWidth}`);
    } catch (e) { ok("the world page load ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

    if (wantHw) {
        sec("4. THE BOX'S OWN GPU (the rig, or SWEK_STACK_HW=1): the harness's hardware arguments first, each rung probed until one lands on a GPU; the SCORED read for the time rows and the walk");
        try {
            const { probes, won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args));
            for (const q of probes) say(`rung "${q.rung.name}" (${q.rung.args.join(" ")}): ${q.renderer ? q.renderer.slice(0, 110) : "no WebGL2 renderer" + (q.err ? " (" + q.err + ")" : "")} -- ${q.renderer && !SOFT.test(q.renderer) ? "HARDWARE" : "software or none"}`);
            say(won ? `the run uses the rung "${rung.name}"` : `no rung reached a GPU: the run uses the first rung ("${rung.name}") and is read as software`);
            RUNS.hard = await launchRun(chromium, rung.args, `hardware launch, rung "${rung.name}"`, { walk: { full: true, policy: "exact" }, iou: false, cells: WD.CELLS, clock: AD.FULL_CLOCK, passes: RIG_PASSES });
            const r = RUNS.hard;
            ok("the hardware run was launched with the arguments of the rung the probes picked, not with any other set", same(r.args, rung.args));
            checkLaunch(r, "hardware", RIG_PASSES, AD.FULL_CLOCK);
            if (SOFT.test(r.renderer)) say(`the "hardware" launch reported a SOFTWARE renderer (${r.renderer}): it is read as software, and the bounds are NOT scored from it`);
            RUNS.rigDoor = await adaptersDoor(chromium, rung.args, { file: false, walk: true });
            const d = RUNS.rigDoor, back = AD.readBlock(d.text);
            BLOCKS.rig = back.ok ? back.block : null;
            ok("the served adapters page's Ladder and Flicker walk buttons ran, raised no page error, and printed a block the strict reader accepts with the ladder, the frame and the walk of all four policies", d.info.ready && !d.info.error && d.errors.length === 0 && back.ok && !!BLOCKS.rig.flicker && AD.RUNGS.length >= BLOCKS.rig.rungs.length && BL.POLICIES.every((p) => BLOCKS.rig.flicker.policies[p]), `${d.secs.toFixed(1)} s (ladder ${d.ladderS === null ? "n/a" : d.ladderS.toFixed(1)} s, walk ${d.walkS === null ? "n/a" : d.walkS.toFixed(1)} s)${back.ok ? "" : "; reader refuses: " + back.errors.slice(0, 2).join("; ")}${d.errors.length ? "; " + d.errors[0] : ""}`);
            if (BLOCKS.rig) {
                console.log("BLOCK rig: " + d.text);
                ok("the page's walk of the exact policy agrees with this gate's own draw of it (the same pooled unexplained count and the same number of pairs), so the block is the walk that the determinism row read", !!r.walk && BLOCKS.rig.flicker.policies.exact.unexplainedTotal === r.walk.unexplained && BLOCKS.rig.flicker.policies.exact.pairs === WALK_FRAMES - 1, `block ${BLOCKS.rig.flicker.policies.exact.unexplainedTotal} against gate ${r.walk && r.walk.unexplained}`);
            }
        } catch (e) { ok("the hardware launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    } else say("section 4 (the box's own GPU) is not run here: not the rig and SWEK_STACK_HW is not 1");
}

// ============================================================================================================================================
sec("5. THE REGISTERED ROWS, READ ONCE (READINGS, NOT ASSERTIONS, except the hard rows above: a MISSED row is a finding, not a failed gate)");
{
    const h = RUNS.hard && RUNS.hard.isGL2 && !SOFT.test(RUNS.hard.renderer) ? RUNS.hard : null, s = RUNS.soft;
    if (!h) { say(RUNS.hard ? "the hardware launch landed on a software renderer, so no rig row is scored: PA5, PA6, PB3 to PB10 and PC4 to PC7 NOT READ on hardware" : "no hardware launch on this box: PA5, PA6, PB3 to PB10 and PC4 to PC7 NOT READ here (the SwiftShader readings above are described, not scored)"); say("PH4's rig half NOT READ (not the rig)"); }
    const rigBlock = h ? BLOCKS.rig : null;
    const ar = byId(AD.adapterRows({ sw: BLOCKS.sw, rig: rigBlock, laptop: null }));
    for (const id of ["PA4", "PA5", "PA6"]) say(`${verdict(ar[id].held).padEnd(8)} ${id} (forecast ${FORECAST[id]})${ar[id].hard ? " [hard]" : ""}: ${ar[id].text} -- ${ar[id].detail}`);
    if (BLOCKS.sw) ok("!! PA4 (a hard row): the SwiftShader block has one call and exactly 2 x N x 18 triangles at every rung it ran", ar.PA4.held === true || (ar.PA4.held === null && !rigBlock && BLOCKS.sw.rungs.every((r) => r.aborted || (r.calls === 1 && r.triangles === 2 * r.N * BLOCKS.sw.slices))), ar.PA4.detail);
    if (h && rigBlock) ok("!! PA4 (a hard row): SwiftShader and the rig, one call and exactly 2 x N x 18 triangles at every rung of both blocks", ar.PA4.held === true, ar.PA4.detail);
    const br = byId(BL.blinkRows({ sw: RUNS.soft && RUNS.soft.walk ? { det: { identical: RUNS.soft.walk.identical, drawn: RUNS.soft.walk.drawn }, shiftOk: RUNS.soft.walk.shiftOk } : null, rig: h && rigBlock && h.walk ? { det: { identical: h.walk.identical, drawn: h.walk.drawn }, policies: rigBlock.flicker.policies } : null, laptop: null }));
    if (h) ok("!! PB3 (a hard row): the exact policy drawn twice is byte-identical at all 120 frames on the rig's adapter", br.PB3.held === true, br.PB3.detail);
    for (const id of ["PB2", "PB3", "PB4", "PB5", "PB6", "PB7", "PB8", "PB9", "PB10"]) say(`${verdict(br[id].held).padEnd(8)} ${id} (forecast ${FORECAST[id]})${br[id].hard ? " [hard]" : ""}: ${br[id].text} -- ${br[id].detail}`);
    if (h && rigBlock) say("WORDS: " + BL.blinkWords({ rig: { policies: rigBlock.flicker.policies } }));
    const wr = byId(WD.worldRows({ plan: PLAN_READ, models: MODELS_READ, sw: s ? { A: s.world.A.map((c) => ({ ...c, expectTriangles: 2 * PLACED.A })), B: s.world.B.map((c) => ({ ...c, expectTriangles: 2 * PLACED.B })), iou: s.iou } : null, rig: h ? { A: h.world.A.map((c) => ({ ...c, expectTriangles: 2 * PLACED.A })), B: h.world.B.map((c) => ({ ...c, expectTriangles: 2 * PLACED.B })), cells: h.cells } : null }));
    if (s && h) ok("!! PC2 (a hard row): the eight kinds each voxelise to a non-empty stack that fits the merged atlas, and the stack scene draws each region in ONE call with 2 x (placed slices) triangles on SwiftShader and on the rig", wr.PC2.held === true, wr.PC2.detail);
    for (const id of ["PC1", "PC2", "PC3", "PC4", "PC5", "PC6", "PC7"]) say(`${verdict(wr[id].held).padEnd(8)} ${id} (forecast ${FORECAST[id]})${wr[id].hard ? " [hard]" : ""}: ${wr[id].text} -- ${wr[id].detail}`);
    if (h) {
        say("WORDS: " + WD.worldWords({ plan: PLAN_READ, rig: { cells: h.cells } }));
        say(`the cells (ms a frame, median of ${AD.FULL_CLOCK.reps * RIG_PASSES} blocks; fastest and slowest; the two passes' medians): ` + WD.CELLS.map((c) => { const b = h.cells[c]; return `${c} ${WD.medianOf(b.blocks).toFixed(3)} [${Math.min(...b.blocks).toFixed(3)}-${Math.max(...b.blocks).toFixed(3)}] (${b.passes.map((p) => WD.medianOf(p).toFixed(3)).join(", ")})`; }).join("; "));
    }
    const secsAll = (performance.now() - T_START) / 1000;
    say(`PH4 (forecast ${FORECAST.PH4}): this gate has taken ${secsAll.toFixed(1)} s so far (the clock stops at the summary line); the bounds are 110 s alone on the sandbox and 400 s on the rig (${process.platform === "win32" && RUNS.hard ? (secsAll <= 400 ? "HELD on the rig" : "MISSED on the rig") : "the rig half NOT READ here"})`);
}

// ============================================================================================================================================
{
    const h = RUNS.hard && !SOFT.test(RUNS.hard.renderer) ? RUNS.hard : null, s = RUNS.soft;
    REPORT.table("this gate's clock, by section (seconds)", ["section", "seconds"], [...CLOCKS, ["the whole gate", +((performance.now() - T_START) / 1000).toFixed(1)]], "taken on the box the report was written on");
    REPORT.table("the world's two regions (pure arithmetic at seed 1337)", ["region", "objects", "placed slices", "triangles"], [["A", PLAN_READ.A.total, PLACED.A, 2 * PLACED.A], ["B", PLAN_READ.B.total, PLACED.B, 2 * PLACED.B]]);
    if (s && s.iou !== null) REPORT.table("SwiftShader: region A's stack frame against the mesh frame", ["covered (stack)", "covered (mesh)", "IoU"], [[s.covered.stack, s.covered.mesh, Math.round(10000 * s.iou) / 10000]]);
    if (h) REPORT.table("the six cells, ms a frame (median of 18 blocks, hardware)", ["cell", "median", "fastest", "slowest"], WD.CELLS.map((c) => [c, Math.round(1000 * WD.medianOf(h.cells[c].blocks)) / 1000, Math.round(1000 * Math.min(...h.cells[c].blocks)) / 1000, Math.round(1000 * Math.max(...h.cells[c].blocks)) / 1000]));
    else REPORT.skip("the hardware read (PA5, PA6, PB3 to PB10, PC4 to PC7)", "no hardware adapter on the box this report was taken on");
    if (!RUNS.soft && !RUNS.hard) REPORT.skip("the render rows", "no browser on the box this report was taken on");
    REPORT.write();
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
