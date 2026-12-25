#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackMRun-selfcheck.mjs -- Round M: tight quads and instance order (the stack path's overdraw, Round L's finding)
//
// REGISTERED in docs/sprite-stacking.md section 17 (commit 5ac9b2f74) before any of this existed. The pure half (the rects, the vertex shader's line difference, the reversal, the area arithmetic two ways, the cells,
// MA1 to MC4 at their bounds on made-up reads, the words) is render/spriteStackTight.mjs, held by tools/ship/spriteStackM-selfcheck.mjs. The adapter is render/spriteStackTightThree.js over the UNMODIFIED tableScene.
// This gate draws in headless WebGL2 and reads
//   MA3   the tight scene draws in ONE call with the default scene's instance and triangle counts and 4 rect numbers an instance (a hard row, asserted on every adapter);
//   MC1   the reversed instances are the same SET as the default's (sorted rows equal), the first reversed instance is the default's last (a hard row, asserted on every adapter); the same for the TIGHT scene, whose aRect
//         travels with its instance (rows of aSlice, aTurn and aRect together; ADDED after the first SwiftShader try-out and BEFORE any rig read, when the sabotage sweep showed the tight-reversed adapter path was not read by any check);
//   MA5, MA6, MC2   the pictures: the tight frame and the reversed-order frame against the default frame at N = 60 and N = 6000 (SwiftShader is the scored read; the rig's pictures are described);
//   MB1-MB7, MC3, MC4   the twelve cells' times on the rig (the Round K throughput clock with 9 blocks of 20 frames after 2 warm-up frames, two passes, the second in reverse order, so a slow minute does not land
//        on one cell): N = 60 (printed, not scored), 600 and 6000 on the default stack, the tight stack and the mesh; at 6000 the default stack at half the pixels, reversed, and the tight stack reversed;
//   LH3-like   the SHA-256 of the four UNMODIFIED default frames (stack and mesh, N = 60 and 6000, SwiftShader) against tools/ship/spriteStackL-preround.json, which Round L recorded from the unmodified code: the adapter
//        with its defaults is a pass-through, and the mesh path is untouched (this is half of row MH3);
//   MH4   this gate takes 200 s or less on the rig.
// MA1, MA2, MA4 and MA7 are pure and are asserted/read by the pure gate; this gate prints them too, for the report.
// A TWO-LAUNCH GATE, as the Round K and L Run gates are: the first launch is ALWAYS SwiftShader (mechanics, pictures and the four frame hashes asserted or read; the cells run on a SHORT clock and are described, not
// scored), the second runs on the rig (win32) or where SWEK_STACK_HW=1 asks for it, through the rung tools/ship/hardwareLadder.mjs climbs to, and is the scored read. The registered rows print HELD or MISSED against the
// registered bounds, which are not moved. After the launches the real page sprite-stack-tight.html is loaded once on SwiftShader and its button pressed (a described reading of the front door).
//
// DECIDED WHILE BUILDING, BEFORE ANY RUN: each cell is built as its own scene on its own canvas and its context released after it is timed (so sixteen live contexts are never exceeded); a cell is timed twice (the page
// rebuilds it), the second pass in reverse cell order, and a cell's time is the median of all its blocks (18 on the rig); the expected triangle counts are computed here in node from the merged stack's slice counts and the
// layout; the mesh path's are Round K's recorded ones. THE REGISTER SAYS THIRTEEN CELLS and lists twelve (17.2); the twelve are built and the slip is said in the doc.
//
// SABOTAGES (logged AFTER they were run; one file broken, the gate run on SwiftShader, the file restored and its md5 checked: 18 breakages and 1 control, every restore md5-identical, the control 0 red):
//   render/spriteStackTightThree.js: aTurn not reversed (0 RED, see below), no reversal at all (1 red: MC1), the default scene reversed too (2: MC1 and the MH3 pass-through hash), aRect not reversed with its instance (1: MC1, the
//     tight-reversed set check added after the first try-out), TIGHT_VERT not installed (2: MA3 and the carries-TIGHT_VERT check), aRect one instance short (2: MA3, MC1), the atlas read with a wrong column count (2: MA1 on the GPU
//     path, the page's numbers), one rect number wrong in one instance (2: the same two).
//   this gate: expected triangles + 2 (2: the Round K counts and MA3), the expected buffer scale 1 -> 0.5 (1: MA3), the software test inverted (1), the default hash compared with the N = 6000 record (1: MH3's picture half), the
//     half-pixel buffer 640 -> 641 (1), the mechanics never collected (4), the mesh hash compared with the other N (1).
//   render/spriteStackTight.mjs: the tight rect's right edge one short (1: MA1 asserted here), the local line scaled by aRect.xy (0 RED, see below).   sprite-stack-tight.html: 767 instances printed (1).
//   TWO 0-RED RESULTS, both said plainly and not fixed: (1) the adapter not reversing aTurn is invisible HERE because every object of the table has yaw 0, so aTurn is the same (1, 0) in every instance and reversing it changes
//     nothing; the pure gate holds the pairing on a made-up non-palindromic aTurn (its sabotages of reverseBlocks and sortedRows are red). On a table with turned objects this gate would see it. (2) The tight vertex shader's `local`
//     line scaled by the wrong numbers leaves this gate green by design: its picture rows (MA5, MA6, MC2) are READINGS printed MISSED, not assertions, and the line difference stays 1 added and 1 changed; the pure gate's row-text
//     check (MA2) is what goes red.
//   THE HARDWARE BRANCH was exercised here twice with a SCRATCH COPY of this gate (not committed, deleted) on SwiftShader: once with SWEK_STACK_HW=1 and a tiny rig clock (the ladder probed two rungs, both software, and the
//     branch ran to its end, 0 red), once more with the software check relaxed so section 5's scored branch ran on SwiftShader's numbers (0 red, 26 of 26; every time row printed, the words printed, the fragments line printed).
//     Those SwiftShader numbers are NOT the registered read of any time row (the rig's is) and are not scored anywhere. The rig is the first run of this gate's scored branch on a real adapter.
//
// Run: node tools/ship/spriteStackMRun-selfcheck.mjs
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as THREE from "../../vendor/three/three.module.js";
import { voxelizeObject } from "../../ui/assetVoxelizer.js";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";
import { WEBGL_FLAGS, SOFT, hardwareLadder, climb, probeRenderer } from "./hardwareLadder.mjs";
import { VIEWS, STACK_VERT } from "../../render/spriteStack.mjs";
import * as TB from "../../render/spriteStackTable.mjs";
import * as OD from "../../render/spriteStackOverdraw.mjs";
import * as TI from "../../render/spriteStackTight.mjs";

const T_START = performance.now();
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const REG_COMMIT = "5ac9b2f74";
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const REPORT = gateReport("tools/ship/spriteStackMRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const verdict = (held) => (held === null ? "NOT READ" : held ? "HELD" : "MISSED");

// ---- the registered forecasts, read from the register so they cannot drift from it ------------------------------------------------------------------------------------------------------------------
const DOC = fs.readFileSync(path.join(ENG, "docs/sprite-stacking.md"), "utf8");
const FORECAST = Object.fromEntries([...DOC.slice(DOC.indexOf("## 17. ROUND M REGISTER")).matchAll(/^\| (M[ABCH]\d) \| .* \| (\d+) \|$/gm)].map((m) => [m[1], +m[2]]));
const PRE = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/spriteStackL-preround.json"), "utf8"));

// ---- the node side of the expectations ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const view = VIEWS[TB.TABLE.view], MODELS = TB.buildModels(THREE, voxelizeObject), STACKS = MODELS.map((m) => m.stack), MERGED = TB.mergeStacks(STACKS);
const ATLAS = { data: MERGED.atlas.data, width: MERGED.atlas.width, height: MERGED.atlas.height, cols: MERGED.atlas.cols }, RECTS = TI.tileRects(ATLAS, MERGED.foot), ARITH = TI.tightArith(STACKS, MERGED, RECTS, view, TB.TABLE_FRAME);
const RECTS_OK = (() => {
    const [FX, FZ] = MERGED.foot, alpha = (t, x, z) => ATLAS.data[((Math.floor(t / ATLAS.cols) * FZ + z) * ATLAS.width + (t % ATLAS.cols) * FX + x) * 4 + 3];
    for (const t of new Set(MERGED.slices.map((s) => s.tile))) {
        const r = RECTS[t], side = [false, false, false, false];
        for (let z = 0; z < FZ; z++) for (let x = 0; x < FX; x++) {
            if (alpha(t, x, z) < 128) continue;
            if (x < r.x0 || x >= r.x0 + r.w || z < r.z0 || z >= r.z0 + r.h) return false;
            if (x === r.x0) side[0] = true; if (x === r.x0 + r.w - 1) side[1] = true; if (z === r.z0) side[2] = true; if (z === r.z0 + r.h - 1) side[3] = true;
        }
        if (!side.every(Boolean) || r.area <= 0) return false;
    }
    return true;
})();
const SHADER = { ...TI.lineDiff(STACK_VERT, TI.TIGHT_VERT), fragSame: TI.TIGHT_FRAG === OD.variantFragment(OD.normaliseKnobs({})) };
const expectOf = (cell) => {
    const pr = (cell.knobs && cell.knobs.pixelRatio) || 1, buf = [Math.floor(TB.TABLE.width * pr), Math.floor(TB.TABLE.height * pr)];
    if (cell.path === "mesh") return { expectCalls: 4, expectTriangles: cell.n === 60 ? PRE.frames.mesh60.triangles : cell.n === 6000 ? PRE.frames.mesh6000.triangles : null, expectBuffer: buf };
    const inst = OD.instancesOf(MERGED.counts, TB.KINDS, TB.layoutOf(cell.n), 1);
    return { expectCalls: 1, expectTriangles: 2 * inst, expectInstances: inst, expectBuffer: buf };
};

// ---- the page: every cell is a try/catch of its own, so a cell that cannot be built is a reading and not the end of the run -------------------------------------------------------------------------
async function pageScript(payload) {
    const T = await import("/vendor/three/three.module.js");
    const VZ = await import("/ui/assetVoxelizer.js");
    const TT = await import("/render/spriteStackTableThree.js");
    const TG = await import("/render/spriteStackTightThree.js");
    const TI_ = await import("/render/spriteStackTight.mjs");
    const SS = await import("/render/spriteStack.mjs");
    const probe = document.createElement("canvas"), g2 = probe.getContext("webgl2"), ext = g2 && g2.getExtension("WEBGL_debug_renderer_info");
    const out = { renderer: ext ? g2.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown", version: g2 ? g2.getParameter(g2.VERSION) : "", isGL2: !!g2, cells: {}, mechanics: [], pictures: {}, sets: {}, hashes: {}, errors: [] };
    const sha = async (u8) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", u8))].map((b) => b.toString(16).padStart(2, "0")).join("");
    const release = (t) => { try { if (t) { t.dispose(); t.renderer.forceContextLoss(); } } catch (e) { /* the context is gone either way */ } };
    const differ = (a, b) => { let d = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) d++; return d; };
    const stackOf = (N, opts) => TG.tightScene(T, VZ.voxelizeObject, document.createElement("canvas"), { n: N, ...opts });
    // ---- the pictures and the instance sets first, at both N, so a failed cell cannot hide them
    for (const N of payload.pictureNs) {
        let a = null, b = null, c = null, d = null;
        try {
            a = stackOf(N, {}); const fa = a.frame(), shaA = await sha(fa.data), rowsA = TI_.sortedRows(a.geometry.attributes.aSlice.array, a.geometry.attributes.aTurn.array), firstA = Array.from(a.geometry.attributes.aSlice.array.subarray(0, 4)), lastA = Array.from(a.geometry.attributes.aSlice.array.subarray(a.geometry.attributes.aSlice.array.length - 4));
            b = stackOf(N, { tight: true }); const fb = b.frame(), shaB = await sha(fb.data), rowsB = TI_.sortedRows(b.geometry.attributes.aSlice.array, b.geometry.attributes.aTurn.array, b.geometry.attributes.aRect.array), lastB = Array.from(b.geometry.attributes.aRect.array.subarray(b.geometry.attributes.aRect.array.length - 4));
            c = stackOf(N, { order: "reversed" }); const fc = c.frame(), shaC = await sha(fc.data), rowsC = TI_.sortedRows(c.geometry.attributes.aSlice.array, c.geometry.attributes.aTurn.array), firstC = Array.from(c.geometry.attributes.aSlice.array.subarray(0, 4));
            d = stackOf(N, { tight: true, order: "reversed" }); const fd = d.frame(), rowsD = TI_.sortedRows(d.geometry.attributes.aSlice.array, d.geometry.attributes.aTurn.array, d.geometry.attributes.aRect.array), firstD = Array.from(d.geometry.attributes.aRect.array.subarray(0, 4));
            out.pictures[N] = { rectsMatch: JSON.stringify(b.rects) === JSON.stringify(payload.rects) && b.rectTexels === payload.texels[N], diffTightReversed: differ(fb.data, fd.data), shaDefault: shaA, shaTight: shaB, shaReversed: shaC, diffTight: differ(fa.data, fb.data), diffReversed: differ(fa.data, fc.data), blankDefault: !fa.data.some((v, i) => i % 4 === 3 && v > 0) };
            out.sets[N] = rowsA.length === rowsC.length && rowsA.every((r, i) => r === rowsC[i]) && JSON.stringify(firstC) === JSON.stringify(lastA) && JSON.stringify(firstA) !== JSON.stringify(lastA) && a.instanceCount === c.instanceCount
                && rowsB.length === rowsD.length && rowsB.every((r, i) => r === rowsD[i]) && JSON.stringify(firstD) === JSON.stringify(lastB) && b.instanceCount === d.instanceCount && d.geometry.attributes.aRect.array.length === 4 * d.instanceCount;
        } catch (e) { out.errors.push(`pictures N=${N}: ${String((e && e.message) || e).slice(0, 200)}`); }
        finally { release(a); release(b); release(c); release(d); }
        if (payload.meshHashes) {
            let m = null;
            try { m = TT.tableScene(T, VZ.voxelizeObject, document.createElement("canvas"), { n: N, path: "mesh" }); out.hashes["mesh" + N] = await sha(m.frame().data); } catch (e) { out.errors.push(`mesh hash N=${N}: ${String((e && e.message) || e).slice(0, 200)}`); } finally { release(m); }
        }
    }
    // ---- the cells
    const mechIds = new Set(payload.mechanics);
    for (let pass = 0; pass < payload.passes; pass++) {
        const order = pass === 0 ? payload.cells : [...payload.cells].reverse();
        for (const cell of order) {
            const slot = out.cells[cell.id] || (out.cells[cell.id] = { blocks: [], passes: [] });
            let t = null;
            try {
                const canvas = document.createElement("canvas");
                t = cell.path === "mesh" ? TT.tableScene(T, VZ.voxelizeObject, canvas, { n: cell.n, path: "mesh", ...cell.knobs }) : TG.tightScene(T, VZ.voxelizeObject, canvas, { n: cell.n, tight: cell.tight, order: cell.order, ...cell.knobs });
                const r = t.time(payload.clock);
                slot.blocks.push(...r.thr); slot.passes.push(r.thr.slice());
                if (pass === 0 && mechIds.has(cell.id)) {
                    const b = t.buffer(), mat = t.material, vs = mat ? mat.vertexShader : "", fs = mat ? mat.fragmentShader : "";
                    out.mechanics.push({ id: cell.id, tight: !!cell.tight, order: cell.order, calls: r.calls, triangles: r.triangles, instances: t.instanceCount, aRectLen: t.geometry && t.geometry.attributes.aRect ? t.geometry.attributes.aRect.array.length : 0, vertHasRect: /\baRect\b/.test(vs), vertSame: vs === SS.STACK_VERT, vertIsTight: vs === TI_.TIGHT_VERT, fragSame: fs === SS.STACK_FRAG, buffer: [b.width, b.height] });
                }
            } catch (e) { out.errors.push(`${cell.id} pass ${pass}: ${String((e && e.message) || e).slice(0, 200)}`); }
            finally { release(t); }
        }
    }
    return out;
}

function serve() {
    const srv = http.createServer((q, s) => {
        const u = decodeURIComponent(String(q.url).split("?")[0]);
        if (u === "/") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>tight</title><body></body>"); }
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
/** The real page, once, on the given launch arguments: ready flag, the numbers it prints, and the timing button pressed. */
async function loadPage(chromium, args) {
    const srv = await serve(), b = await chromium.launch({ executablePath: HEADLESS_SHELL, args });
    const errors = [];
    try {
        const page = await (await b.newContext({ viewport: { width: 1300, height: 760 } })).newPage();
        page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
        page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
        const t0 = performance.now();
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/sprite-stack-tight.html?n=60`);
        await page.waitForFunction(() => window.__tightReady === true || !!window.__tightError, null, { timeout: 120000 });
        const info = await page.evaluate(() => ({ ready: window.__tightReady === true, error: window.__tightError || null, tight: window.__tight || null, stat: document.getElementById("stat").textContent }));
        const loadS = (performance.now() - t0) / 1000;
        await page.click("#timeit");
        await page.waitForFunction(() => /ms a frame/.test(document.getElementById("stat").textContent), null, { timeout: 120000 });
        const stat = await page.evaluate(() => document.getElementById("stat").textContent);
        const sw = await page.evaluate(() => document.documentElement.scrollWidth);
        return { ...info, loadS, timedStat: stat, scrollWidth: sw, errors };
    } finally { await b.close(); srv.close(); }
}
const jobFor = (hardware) => ({ rects: RECTS, texels: { 60: ARITH.totals[60].texels, 6000: ARITH.totals[6000].texels }, cells: TI.CELLS, clock: hardware ? TI.CLOCK_RIG : TI.CLOCK_SOFT, passes: hardware ? TI.PASSES : 1, mechanics: TI.MECHANICS_CELLS, pictureNs: [60, 6000], meshHashes: !hardware });
const readOf = (run) => ({
    rects: RECTS_OK, shader: SHADER, arith: ARITH, cells: run.cells, pictures: run.pictures, sets: run.sets,
    mechanics: run.mechanics.map((m) => { const cell = TI.CELLS.find((c) => c.id === m.id); return { ...m, ...expectOf(cell) }; }),
});

// ============================================================================================================================================
sec("1. THE PURE HALF, PRINTED (asserted by tools/ship/spriteStackM-selfcheck.mjs; the forecasts are read from the register)");
{
    ok("the register's forecasts for all 23 rows were found in section 17 of the doc, and the gate holds the registration commit", Object.keys(FORECAST).length === 23 && /^[0-9a-f]{9}$/.test(REG_COMMIT) && FORECAST.MA4 === 70 && FORECAST.MH4 === 75, Object.keys(FORECAST).length + " forecasts, registered at " + REG_COMMIT);
    ok("MA1 (asserted here as well, a hard row): every tight rect contains every occupied texel of its tile and is minimal", RECTS_OK);
    ok("MA2 (a hard row): the tight vertex shader is the frozen one with one line added and one changed, and the fragment shader is the frozen one", SHADER.added === 1 && SHADER.changed === 1 && SHADER.removed === 0 && SHADER.restSame && SHADER.fragSame, JSON.stringify(SHADER));
    ok("MA7: the two computations of the tight area agree to 1e-6 and the figure at N = 6000 is 100 times N = 60's within 1 percent", ARITH.agree && ARITH.ratio >= 99 && ARITH.ratio <= 101, `worst ${ARITH.worst.toExponential(2)}, ratio ${ARITH.ratio.toFixed(3)}`);
    say(`MA4 (pure, the pure gate asserts it): tight quads cover ${(100 * ARITH.fraction[6000]).toFixed(1)} percent of the full quads' texel area: ${ARITH.perPixelTight[60].toFixed(3)}, ${ARITH.perPixelTight[600].toFixed(2)} and ${ARITH.perPixelTight[6000].toFixed(2)} unclipped fragments per frame pixel at N = 60, 600 and 6000 against ${ARITH.perPixelDefault[6000].toFixed(2)} at 6000 for the full quads; ${ARITH.instances[6000]} instances either way`);
    ok("the expected stack triangles are the Round K page's: 1,536 at N = 60 and 153,600 at N = 6000", expectOf(TI.CELLS.find((c) => c.id === "stack60")).expectTriangles === PRE.frames.stack60.triangles && expectOf(TI.CELLS.find((c) => c.id === "stack6000")).expectTriangles === PRE.frames.stack6000.triangles);
}

const RUNS = { soft: null, hard: null, page: null };
const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) say("no browser on this box, so the render half is NOT READ: " + skip);
else {
    const wantHw = process.platform === "win32" || process.env.SWEK_STACK_HW === "1";
    const checkMech = (run, tag) => {
        const R = readOf(run), rows = byId(TI.tightRows({ ...R, cells: {}, pictures: null }));
        ok(`${tag}: the page read the ${TI.MECHANICS_CELLS.length} mechanics cells and the instance sets at both N`, run.mechanics.length === TI.MECHANICS_CELLS.length && TI.MECHANICS_CELLS.every((id) => run.mechanics.some((m) => m.id === id)) && run.sets[60] !== undefined && run.sets[6000] !== undefined, run.errors.length ? run.errors[0] : "");
        ok(`!! ${tag}: MA3 (a hard row) the tight scenes draw in ONE call with the default scenes' instance and triangle counts and 4 rect numbers an instance`, rows.MA3.held === true, rows.MA3.detail);
        ok(`!! ${tag}: MC1 (a hard row) the reversed instances are the same set and the order is reversed (the first reversed instance is the default's last)`, rows.MC1.held === true, rows.MC1.detail);
        const by = Object.fromEntries(run.mechanics.map((m) => [m.id, m]));
        ok(`!! ${tag}: MA1 on the GPU path: the rects the adapter computes from the uploaded atlas texture equal the node-side rects of the same atlas, and the texels the instances' rects cover equal the arithmetic's, at both N`, !!run.pictures[60] && !!run.pictures[6000] && run.pictures[60].rectsMatch === true && run.pictures[6000].rectsMatch === true);
        ok(`${tag}: the tight cells carry exactly TIGHT_VERT and the frozen fragment shader; the default cells carry the frozen vertex shader and no aRect`, ["tight60", "tight600", "tight6000", "tightorder6000"].every((id) => by[id] && by[id].vertIsTight && by[id].fragSame) && ["stack60", "stack600", "stack6000", "order6000", "stack6000_pr05"].every((id) => by[id] && by[id].vertSame && by[id].fragSame && by[id].aRectLen === 0));
        ok(`${tag}: the half-pixel cell's drawing buffer is 640 x 360 (the second point of the fragment line) and every other stack cell's is the frame`, by.stack6000_pr05 && by.stack6000_pr05.buffer[0] === 640 && by.stack6000_pr05.buffer[1] === 360 && ["stack6000", "tight6000", "order6000", "tightorder6000"].every((id) => by[id].buffer[0] === 1280 && by[id].buffer[1] === 720));
    };
    sec("2. SWIFTSHADER: the same software renderer on every box (mechanics, pictures and the four frame hashes; the cells run on a short clock and are described, not scored)");
    try {
        RUNS.soft = await launchRun(chromium, [...webglLaunchArgs().args, ...WEBGL_FLAGS], "software launch", jobFor(false));
        const r = RUNS.soft;
        ok("the SwiftShader launch is recognised as a SOFTWARE adapter by the gate's own test", SOFT.test(r.renderer), r.renderer.slice(0, 90));
        ok("the page reached a WebGL2 context, built every cell, the pictures and the sets, and raised no page error", r.isGL2 && r.pageErrors.length === 0 && r.errors.length === 0 && TI.CELLS.every((c) => r.cells[c.id] && r.cells[c.id].blocks.length === TI.CLOCK_SOFT.reps) && !!r.pictures[60] && !!r.pictures[6000], `${r.renderer.slice(0, 70)}; ${r.secs.toFixed(1)} s${r.errors.length ? "; " + r.errors[0] : ""}${r.pageErrors.length ? "; " + r.pageErrors[0] : ""}`);
        checkMech(r, "SwiftShader");
        const defaults = r.pictures[60] && r.pictures[6000] && r.pictures[60].shaDefault === PRE.frames.stack60.sha256 && r.pictures[6000].shaDefault === PRE.frames.stack6000.sha256, meshes = r.hashes.mesh60 === PRE.frames.mesh60.sha256 && r.hashes.mesh6000 === PRE.frames.mesh6000.sha256;
        ok("!! MH3's picture half: the adapter with its defaults is a pass-through (the default stack frames at N = 60 and 6000 have the SHA-256 Round L recorded from the unmodified code) and the mesh frames are untouched (the recorded mesh hashes)", defaults && meshes, `stack60 ${r.pictures[60] && r.pictures[60].shaDefault === PRE.frames.stack60.sha256 ? "same" : "DIFFERENT"}, stack6000 ${r.pictures[6000] && r.pictures[6000].shaDefault === PRE.frames.stack6000.sha256 ? "same" : "DIFFERENT"}, mesh60 ${r.hashes.mesh60 === PRE.frames.mesh60.sha256 ? "same" : "DIFFERENT"}, mesh6000 ${r.hashes.mesh6000 === PRE.frames.mesh6000.sha256 ? "same" : "DIFFERENT"}`);
        ok("the default frames are not blank (a comparison of two blank pictures would hold for the wrong reason)", r.pictures[60] && r.pictures[6000] && !r.pictures[60].blankDefault && !r.pictures[6000].blankDefault);
        const pr = byId(TI.tightRows({ pictures: r.pictures }));
        say("the picture rows on SwiftShader (the scored read for pictures): " + ["MA5", "MA6", "MC2"].map((id) => `${id} ${verdict(pr[id].held)} (${pr[id].detail})`).join("; "));
        say(`the cells on the short clock (${TI.CLOCK_SOFT.reps} blocks of ${TI.CLOCK_SOFT.K}, a software renderer: DESCRIBED, NOT SCORED), ms a frame: ${TI.CELLS.map((c) => `${c.id} ${TI.medianOf(r.cells[c.id].blocks).toFixed(1)}`).join(", ")}`);
    } catch (e) { ok("the software launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    if (wantHw) {
        sec("3. THE BOX'S OWN GPU (the rig, or SWEK_STACK_HW=1): the harness's hardware arguments first, each rung probed until one lands on a GPU; the SCORED read for the time rows");
        try {
            const { probes, won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args));
            for (const q of probes) say(`rung "${q.rung.name}" (${q.rung.args.join(" ")}): ${q.renderer ? q.renderer.slice(0, 110) : "no WebGL2 renderer" + (q.err ? " (" + q.err + ")" : "")} -- ${q.renderer && !SOFT.test(q.renderer) ? "HARDWARE" : "software or none"}`);
            say(won ? `the run uses the rung "${rung.name}"` : `no rung reached a GPU: the run uses the first rung ("${rung.name}") and is read as software`);
            RUNS.hard = await launchRun(chromium, rung.args, `hardware launch, rung "${rung.name}"`, jobFor(true));
            const r = RUNS.hard;
            ok("the hardware run was launched with the arguments of the rung the probes picked, not with any other set", JSON.stringify(r.args) === JSON.stringify(rung.args));
            ok("the hardware launch reached a WebGL2 context, built every cell in both passes, the pictures and the sets, and raised no page error", r.isGL2 && r.pageErrors.length === 0 && r.errors.length === 0 && TI.CELLS.every((c) => r.cells[c.id] && r.cells[c.id].blocks.length === TI.CLOCK_RIG.reps * TI.PASSES) && !!r.pictures[60] && !!r.pictures[6000], `${r.renderer.slice(0, 80)}; ${r.secs.toFixed(1)} s${r.errors.length ? "; " + r.errors[0] : ""}${r.pageErrors.length ? "; " + r.pageErrors[0] : ""}`);
            if (SOFT.test(r.renderer)) say(`the "hardware" launch reported a SOFTWARE renderer (${r.renderer}): it is read as software, and the bounds are NOT scored from it`);
            checkMech(r, "hardware");
            const pr = byId(TI.tightRows({ pictures: r.pictures }));
            say("the picture rows on the card's own renderer (DESCRIBED, the scored read is SwiftShader's): " + ["MA5", "MA6", "MC2"].map((id) => `${id} ${verdict(pr[id].held)} (${pr[id].detail})`).join("; "));
        } catch (e) { ok("the hardware launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    } else say("section 3 (the box's own GPU) is not run here: not the rig and SWEK_STACK_HW is not 1");

    sec("4. THE REAL PAGE, sprite-stack-tight.html, loaded once on SwiftShader and its button pressed (a described reading of the front door)");
    try {
        RUNS.page = await loadPage(chromium, [...webglLaunchArgs().args, ...WEBGL_FLAGS]);
        const p = RUNS.page, t = p.tight;
        ok("the page loaded, set its ready flag and raised no page error", p.ready && !p.error && p.errors.length === 0, `${p.loadS.toFixed(1)} s${p.error ? "; " + p.error : ""}${p.errors.length ? "; " + p.errors[0] : ""}`);
        ok("the page's numbers are the arithmetic's: 768 instances, one call each way, 1,536 triangles each way, and the tight rects cover the share of the area the pure arithmetic computes", t && t.instances === 768 && t.calls.default === 1 && t.calls.tight === 1 && t.triangles.default === 1536 && t.triangles.tight === 1536 && Math.abs(t.share - ARITH.fraction[60]) < 1e-9, t ? `${t.instances} instances, share ${t.share.toFixed(4)}, ${t.differ} pixel(s) differ` : "no numbers");
        ok("the timing button printed a time for both scenes, and the page has no horizontal scroll at the 1300 px viewport", /default [\d.]+ ms a frame, tight [\d.]+ ms a frame/.test(p.timedStat) && p.scrollWidth <= 1300, `${p.timedStat}; scrollWidth ${p.scrollWidth}`);
    } catch (e) { ok("the page load ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
}

// ============================================================================================================================================
sec("5. THE REGISTERED ROWS, READ ONCE (READINGS, NOT ASSERTIONS, except the hard rows above: a MISSED row is a finding, not a failed gate)");
{
    const h = RUNS.hard && RUNS.hard.isGL2 && !SOFT.test(RUNS.hard.renderer) ? RUNS.hard : null, s = RUNS.soft;
    if (!h) { say(RUNS.hard ? "the hardware launch landed on a software renderer, so no time bound is scored: MB1 to MB7, MC3 and MC4 NOT READ on hardware" : "no hardware launch on this box: MB1 to MB7, MC3 and MC4 NOT READ here (the SwiftShader readings above are described, not scored)"); say("MH4 NOT READ (not the rig)"); }
    const base = h || s;
    if (base) {
        const rows = TI.tightRows({ ...readOf(base), cells: h ? h.cells : {}, pictures: s ? s.pictures : null, sets: base.sets });
        for (const r of rows) say(`${verdict(r.held).padEnd(8)} ${r.id} (forecast ${FORECAST[r.id]})${r.hard ? " [hard]" : ""}: ${r.text} -- ${r.detail}`);
        if (h) {
            say("WORDS: " + TI.tightWords({ cells: h.cells }));
            say(`the cells (ms a frame, median of ${TI.CLOCK_RIG.reps * TI.PASSES} blocks; fastest and slowest; the two passes' medians): ` + TI.CELLS.map((c) => { const b = h.cells[c.id]; return `${c.id} ${TI.medianOf(b.blocks).toFixed(3)} [${Math.min(...b.blocks).toFixed(3)}-${Math.max(...b.blocks).toFixed(3)}] (${b.passes.map((p) => TI.medianOf(p).toFixed(3)).join(", ")})`; }).join("; "));
            const td = TI.medianOf(h.cells.stack6000.blocks), tt = TI.medianOf(h.cells.tight6000.blocks);
            say(`fragments at N = 6000: the default stack ${(ARITH.perPixelDefault[6000] * 921600 / 1e6).toFixed(1)} million in ${td.toFixed(3)} ms (${(ARITH.perPixelDefault[6000] * 921600 / 1e9 / (td / 1000)).toFixed(1)} billion a second), the tight stack ${(ARITH.perPixelTight[6000] * 921600 / 1e6).toFixed(1)} million in ${tt.toFixed(3)} ms (${(ARITH.perPixelTight[6000] * 921600 / 1e9 / (tt / 1000)).toFixed(1)} billion a second)`);
        }
    }
    const secsAll = (performance.now() - T_START) / 1000;
    if (process.platform === "win32" && RUNS.hard) say(`${secsAll <= TI.BOUNDS.gateSeconds ? "HELD" : "MISSED"}   MH4 (forecast ${FORECAST.MH4}): this gate takes 200 s or less on the rig -- ${secsAll.toFixed(1)} s so far (the clock stops at the summary line)`);
    else say("MH4 NOT READ here (not the rig)");
}

// ============================================================================================================================================
{
    const runs = [RUNS.soft, RUNS.hard].filter(Boolean), h = RUNS.hard && !SOFT.test(RUNS.hard.renderer) ? RUNS.hard : null, s = RUNS.soft;
    REPORT.table("this gate's clock, by section (seconds)", ["section", "seconds"], [...CLOCKS, ["the whole gate", +((performance.now() - T_START) / 1000).toFixed(1)]], "taken on the box the report was written on");
    REPORT.table("the tight quads' share of the full quads' texel area and unclipped fragments per frame pixel (pure arithmetic)", ["N objects", "instances", "share", "default fragments per frame pixel", "tight fragments per frame pixel"], [60, 600, 6000].map((N) => [N, ARITH.instances[N], Math.round(10000 * ARITH.fraction[N]) / 10000, Math.round(1000 * ARITH.perPixelDefault[N]) / 1000, Math.round(1000 * ARITH.perPixelTight[N]) / 1000]));
    if (s && s.pictures[60] && s.pictures[6000]) REPORT.table("the pictures on SwiftShader: pixels that differ from the default frame", ["N objects", "tight", "reversed order"], [60, 6000].map((N) => [N, s.pictures[N].diffTight, s.pictures[N].diffReversed]));
    if (h) REPORT.table("the twelve cells, ms a frame (median of 18 blocks, hardware)", ["cell", "median", "fastest", "slowest"], TI.CELLS.map((c) => [c.id, Math.round(1000 * TI.medianOf(h.cells[c.id].blocks)) / 1000, Math.round(1000 * Math.min(...h.cells[c.id].blocks)) / 1000, Math.round(1000 * Math.max(...h.cells[c.id].blocks)) / 1000]));
    else REPORT.skip("the hardware read (MB1 to MB7, MC3, MC4)", "no hardware adapter on the box this report was taken on");
    if (!runs.length) REPORT.skip("the render rows", "no browser on the box this report was taken on");
    REPORT.write();
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);

function byId(rows) { return Object.fromEntries(rows.map((r) => [r.id, r])); }
