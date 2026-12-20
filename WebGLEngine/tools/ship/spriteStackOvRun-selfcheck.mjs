#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackOvRun-selfcheck.mjs -- Round L, arm B: the overdraw question (why the stack path took 1.8 times the instanced meshes' time at 6,000 objects on the GTX 1080)
//
// REGISTERED in docs/sprite-stacking.md section 15 (commit 438b9602a) before any of this existed. The pure half (the knobs, the fragment shader of each variant, the instance thinning, the quad-area arithmetic,
// the cells, LB1 to LB9 at their bounds, the words) is render/spriteStackOverdraw.mjs, held by tools/ship/spriteStackL-selfcheck.mjs. This gate draws with render/spriteStackTableThree.js (its edit is ADDITIVE: the cost
// knobs default to the Round K behaviour) in headless WebGL2 and reads
//   LB1   every knobbed variant is what it says (calls, triangles, drawing-buffer size, the shader text of each; the default shader text unchanged): a HARD ROW, asserted on every adapter;
//   LB4-LB9   the eleven cells' times on the rig (the Round K throughput clock with 9 blocks of 20 frames after 2 warm-up frames, two passes, the second in reverse order, so a slow minute does not land on one cell):
//        N = 60, 600 and 6000 on the stack and the mesh path, then at N = 6000 the stack path with pixelRatio 0.5, sliceStep 2, discardOff and flatFragment, and the mesh path with pixelRatio 0.5;
//   LH3   the SHA-256 of the four UNKNOBBED table frames on SwiftShader against tools/ship/spriteStackL-preround.json, which was recorded from the unmodified code before the first edit;
//   LH5   this gate takes 600 s or less on the rig.
// LB2 and LB3 (the quad-area arithmetic) are pure and are asserted/read by the pure gate; this gate prints them too, for the report.
// A TWO-LAUNCH GATE, as the Round K Run gates are: the first launch is ALWAYS SwiftShader (mechanics and the four frame hashes asserted; the cells run on a SHORT clock and are described, not scored), the second runs on the rig
// (win32) or where SWEK_STACK_HW=1 asks for it, through the rung tools/ship/hardwareLadder.mjs climbs to, and is the scored read. LB1 is asserted on both. LB4 to LB9 print HELD or MISSED against the registered bounds,
// which are not moved. A knobbed scene's PICTURE is not read (15.3); the cost is.
//
// DECIDED WHILE BUILDING, BEFORE ANY RUN: each cell is built as its own scene on its own canvas and its context is released (forceContextLoss) after it is timed, so sixteen live contexts are never exceeded; a cell is timed
// twice (the page rebuilds it), the second pass in reverse cell order, and a cell's time is the median of all its blocks (18 on the rig); the expected triangle counts are computed here in node from the merged stack's slice
// counts and the layout, not read from the page; the mesh path's expected calls and triangles are Round K's recorded ones (4 calls, 11,232 at N = 60 and 1,123,200 at N = 6000 per tools/ship/spriteStackL-preround.json).
//
// WHAT WAS SEEN BEFORE THE REGISTERED RIG READ, said plainly: the pure arithmetic (spriteStackL-selfcheck.mjs, its first complete run) gave 85.3 unclipped quad fragments per frame pixel at N = 6000, one quad of 1,024
// pixels and 76,800 instances; LB3 held (forecast 65). At the stack path's 1.000 ms (Round K) that is 78.6 million quad fragments in a millisecond, near what a card of that class can fill, which makes the fragment-bound
// reading more likely than I priced LB6 (40) when I registered it. The bounds are not moved.
//
// WHAT THE SWIFTSHADER TRY-OUT SHOWED, SEEN BEFORE THE REGISTERED RIG READ (the bounds are not moved; SwiftShader is described, not scored): LB1 held on every variant (the stack path one call and 153,600 triangles at N = 6000,
// 76,800 with half the slices, a 640 x 360 buffer at pixelRatio 0.5, the mesh path four calls and 1,123,200); LH3 held: the four unknobbed frames are byte-identical to the recorded ones. The cells on the short clock read
// (ms a frame, a SOFTWARE renderer, not the card the register scores): stack60 5.6, mesh60 4.4, stack600 48.8, mesh600 35.5, stack6000 386.5, mesh6000 351.3, stack6000_pr05 172.2, mesh6000_pr05 193.3, stack6000_s2 238.7,
// stack6000_nodiscard 302.9, stack6000_flat 252.5, so on software half the pixels cut the stack path by 55.5 percent, half the slices by 38.3 and removing the discard by 21.6, and the stack path ran 1.10 times the mesh's.
// That says nothing about the GTX 1080: a software rasteriser has no early-depth hardware and a different cost for everything.
//
// SABOTAGES (11 applied against this gate and its page; each restored md5-identical after it; logged here AFTER they were run; every one went red BY NAME): R1 pixelRatio not applied (1 red: LB1, the buffer), R2 the thinned
// geometry draws one extra instance (1 red: the thinned-scene row; LB1 stayed GREEN, because three clamps an instanced draw to the attributes' own length, so the triangles were still 76,800 -- said plainly, the row that
// reads the geometry's instance count is the one that sees it), R2b the thinning uses the wrong step (2 red: LB1 and the thinned-scene row), R3 discardOff ignored (2: LB1 and the shader-text row), R4 the default mesh path's
// ambient light 0.55 to 0.5 (1: LH3, the frame hash), R5 frame() no longer refuses a half-size buffer (1: the refusal row, which was added after the first try-out found the gate could not see it), R6 the page hashes a shifted
// frame (1: LH3), R7 the gate expects three mesh calls (1: LB1), R8 the flat shader fetches a texel (3: the page's own build, LB1, the shader-text row), R9 the passes swapped between launches (1: the build-and-blocks row).
// One slip of mine in the first version of the refusal row (it called frame() on the default cells too, because their knobs object has no pixelRatio) was found by that row's own first run and mended before any sabotage.
//
// Run: node tools/ship/spriteStackOvRun-selfcheck.mjs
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
import { VIEWS } from "../../render/spriteStack.mjs";
import * as TB from "../../render/spriteStackTable.mjs";
import * as OD from "../../render/spriteStackOverdraw.mjs";

const T_START = performance.now();
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const REPORT = gateReport("tools/ship/spriteStackOvRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const verdict = (held) => (held === null ? "NOT READ" : held ? "HELD" : "MISSED");

// ---- the registered forecasts, read from the register so they cannot drift from it ------------------------------------------------------------------------------------------------------------------
const DOC = fs.readFileSync(path.join(ENG, "docs/sprite-stacking.md"), "utf8");
const FORECAST = Object.fromEntries([...DOC.slice(DOC.indexOf("## 15. ROUND L REGISTER")).matchAll(/^\| (L[ABH]\d) \| .* \| (\d+) \|$/gm)].map((m) => [m[1], +m[2]]));
const PRE = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/spriteStackL-preround.json"), "utf8"));

// ---- the node side of the expectations ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const view = VIEWS[TB.TABLE.view], MODELS = TB.buildModels(THREE, voxelizeObject), STACKS = MODELS.map((m) => m.stack), MERGED = TB.mergeStacks(STACKS), ARITH = OD.arithOf(STACKS, MERGED, view, TB.TABLE_FRAME);
const expectOf = (cell) => {
    const k = OD.normaliseKnobs(cell.knobs), shaderKnob = k.discardOff || k.flatFragment, bufW = Math.floor(TB.TABLE.width * k.pixelRatio), bufH = Math.floor(TB.TABLE.height * k.pixelRatio);
    if (cell.path === "mesh") return { expectCalls: 4, expectTriangles: cell.n === 60 ? PRE.frames.mesh60.triangles : cell.n === 6000 ? PRE.frames.mesh6000.triangles : null, expectBuffer: [bufW, bufH], expectDiscard: false, expectFetch: false, expectSameText: false };
    return { expectCalls: 1, expectTriangles: 2 * OD.instancesOf(MERGED.counts, TB.KINDS, TB.layoutOf(cell.n), k.sliceStep), expectBuffer: [bufW, bufH], expectDiscard: !shaderKnob, expectFetch: !k.flatFragment, expectSameText: !shaderKnob };
};

// ---- the page: every cell is a try/catch of its own, so a cell that cannot be built is a reading and not the end of the run -------------------------------------------------------------------------
async function pageScript(payload) {
    const T = await import("/vendor/three/three.module.js");
    const VZ = await import("/ui/assetVoxelizer.js");
    const TT = await import("/render/spriteStackTableThree.js");
    const OD_ = await import("/render/spriteStackOverdraw.mjs");
    const SS = await import("/render/spriteStack.mjs");
    const probe = document.createElement("canvas"), g2 = probe.getContext("webgl2"), ext = g2 && g2.getExtension("WEBGL_debug_renderer_info");
    const out = { renderer: ext ? g2.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown", version: g2 ? g2.getParameter(g2.VERSION) : "", isGL2: !!g2, cells: {}, mechanics: [], hashes: {}, errors: [] };
    const sha = async (u8) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", u8))].map((b) => b.toString(16).padStart(2, "0")).join("");
    const mechIds = new Set(payload.mechanics), hashIds = new Set(payload.hashes);
    for (let pass = 0; pass < payload.passes; pass++) {
        const order = pass === 0 ? payload.cells : [...payload.cells].reverse();
        for (const cell of order) {
            const slot = out.cells[cell.id] || (out.cells[cell.id] = { blocks: [], passes: [] });
            let t = null;
            try {
                const canvas = document.createElement("canvas");
                t = TT.tableScene(T, VZ.voxelizeObject, canvas, { n: cell.n, path: cell.path, ...cell.knobs });
                if (pass === 0 && hashIds.has(cell.id)) { const f = t.frame(); out.hashes[cell.id] = await sha(f.data); }
                const r = t.time(payload.clock);
                slot.blocks.push(...r.thr); slot.passes.push(r.thr.slice());
                if (pass === 0 && mechIds.has(cell.id)) {
                    const b = t.buffer(), shader = t.material ? t.material.fragmentShader : null;
                    let refused = null; if ((cell.knobs.pixelRatio ?? 1) !== 1) { try { t.frame(); refused = false; } catch (e) { refused = true; } }
                    out.mechanics.push({ id: cell.id, calls: r.calls, triangles: r.triangles, instances: t.instances, buffer: [b.width, b.height], discard: shader ? OD_.hasDiscard(shader) : false, fetch: shader ? OD_.hasFetch(shader) : false, sameText: shader ? shader === SS.STACK_FRAG : false, frameRefused: refused });
                }
            } catch (e) { out.errors.push(`${cell.id} pass ${pass}: ${String((e && e.message) || e).slice(0, 200)}`); }
            finally { try { if (t) { t.dispose(); t.renderer.forceContextLoss(); } } catch (e) { /* the context is gone either way */ } }
        }
    }
    return out;
}

function serve() {
    const srv = http.createServer((q, s) => {
        const u = decodeURIComponent(String(q.url).split("?")[0]);
        if (u === "/") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>overdraw</title><body></body>"); }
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
const jobFor = (hardware) => ({ cells: OD.CELLS, clock: hardware ? OD.CLOCK_RIG : OD.CLOCK_SOFT, passes: hardware ? OD.PASSES : 1, mechanics: OD.MECHANICS_CELLS, hashes: hardware ? [] : ["stack60", "mesh60", "stack6000", "mesh6000"] });
const readOf = (run) => ({
    cells: run.cells,
    mechanics: run.mechanics.map((m) => { const cell = OD.CELLS.find((c) => c.id === m.id); return { ...m, ...expectOf(cell) }; }),
    arith: ARITH,
});

// ============================================================================================================================================
sec("1. THE PURE HALF, PRINTED (the arithmetic is asserted by tools/ship/spriteStackL-selfcheck.mjs; the forecasts are read from the register)");
{
    ok("the register's forecasts for LB1 to LB9 and LH3 to LH5 were found in section 15 of the doc", ["LB1", "LB2", "LB3", "LB4", "LB5", "LB6", "LB7", "LB8", "LB9", "LH3", "LH5"].every((id) => Number.isInteger(FORECAST[id])), Object.keys(FORECAST).length + " forecasts");
    ok("LB2 (asserted here as well, it is a hard row): the two quad areas agree to 1e-6 and the per-pixel figure at N = 6000 is 100 times N = 60's within 1 percent", ARITH.agree && ARITH.ratio >= 99 && ARITH.ratio <= 101, `worst ${ARITH.worst.toExponential(2)}, ratio ${ARITH.ratio.toFixed(3)}`);
    say(`LB3 (pure, the pure gate asserts it): ${ARITH.perPixel[60].toFixed(3)}, ${ARITH.perPixel[600].toFixed(2)} and ${ARITH.perPixel[6000].toFixed(2)} unclipped quad fragments per frame pixel at N = 60, 600 and 6000; ${ARITH.instances[6000]} instances at 6000`);
    ok("the expected stack triangles are the Round K page's: 1,536 at N = 60 and 153,600 at N = 6000", expectOf(OD.CELLS.find((c) => c.id === "stack60")).expectTriangles === PRE.frames.stack60.triangles && expectOf(OD.CELLS.find((c) => c.id === "stack6000")).expectTriangles === PRE.frames.stack6000.triangles);
}

const RUNS = { soft: null, hard: null };
const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) say("no browser on this box, so the render half is NOT READ: " + skip);
else {
    const wantHw = process.platform === "win32" || process.env.SWEK_STACK_HW === "1";
    const checkMech = (run, tag) => {
        const R = readOf(run), rows = OD.overdrawRows({ mechanics: R.mechanics, arith: ARITH });
        const lb1 = rows.find((r) => r.id === "LB1");
        ok(`${tag}: the page read the six mechanics cells`, run.mechanics.length === OD.MECHANICS_CELLS.length && OD.MECHANICS_CELLS.every((id) => run.mechanics.some((m) => m.id === id)), run.errors.length ? run.errors[0] : "");
        ok(`!! ${tag}: LB1 (a hard row) every knobbed variant is what it says`, lb1.held === true, lb1.detail);
        ok(`${tag}: the default stack cell's shader IS the frozen one and the knobs changed what they claim (discardOff has no discard, flatFragment no fetch)`, (() => { const by = Object.fromEntries(run.mechanics.map((m) => [m.id, m])); return by.stack6000 && by.stack6000.sameText && by.stack6000.discard && by.stack6000.fetch && by.stack6000_nodiscard && !by.stack6000_nodiscard.discard && by.stack6000_nodiscard.fetch && by.stack6000_flat && !by.stack6000_flat.discard && !by.stack6000_flat.fetch; })());
        ok(`${tag}: frame() refuses a drawing buffer that is not the frame (the two half-size cells), and reads the full-size one`, (() => { const by = Object.fromEntries(run.mechanics.map((m) => [m.id, m])); return by.stack6000_pr05 && by.stack6000_pr05.frameRefused === true && by.mesh6000_pr05 && by.mesh6000_pr05.frameRefused === true && by.stack6000 && by.stack6000.frameRefused === null; })());
        ok(`${tag}: the thinned scene has the expected instances (half the slices of each object, rounded up) and fewer than the whole`, (() => { const by = Object.fromEntries(run.mechanics.map((m) => [m.id, m])); return by.stack6000_s2 && by.stack6000 && by.stack6000_s2.instances === OD.instancesOf(MERGED.counts, TB.KINDS, TB.layoutOf(6000), 2) && by.stack6000_s2.instances < by.stack6000.instances && by.stack6000.instances === ARITH.instances[6000]; })());
    };
    sec("2. SWIFTSHADER: the same software renderer on every box (mechanics and the four frame hashes are asserted; the cells run on a short clock and are described, not scored)");
    try {
        RUNS.soft = await launchRun(chromium, [...webglLaunchArgs().args, ...WEBGL_FLAGS], "software launch", jobFor(false));
        const r = RUNS.soft;
        ok("the SwiftShader launch is recognised as a SOFTWARE adapter by the gate's own test", SOFT.test(r.renderer), r.renderer.slice(0, 90));
        ok("the page reached a WebGL2 context, built every cell in both of its passes and raised no page error", r.isGL2 && r.pageErrors.length === 0 && r.errors.length === 0 && OD.CELLS.every((c) => r.cells[c.id] && r.cells[c.id].blocks.length === OD.CLOCK_SOFT.reps), `${r.renderer.slice(0, 70)}; ${r.secs.toFixed(1)} s${r.errors.length ? "; " + r.errors[0] : ""}${r.pageErrors.length ? "; " + r.pageErrors[0] : ""}`);
        checkMech(r, "SwiftShader");
        const same = OD.CELLS.filter((c) => PRE.frames[c.id] !== undefined).every((c) => r.hashes[c.id] === PRE.frames[c.id].sha256);
        ok("!! LH3: the SHA-256 of the four UNKNOBBED table frames (stack and mesh, N = 60 and 6000) equal the values recorded from the unmodified code before the first edit", same, OD.CELLS.filter((c) => PRE.frames[c.id] !== undefined).map((c) => `${c.id} ${r.hashes[c.id] === PRE.frames[c.id].sha256 ? "same" : "DIFFERENT"}`).join(", "));
        say(`the cells on the short clock (${OD.CLOCK_SOFT.reps} blocks of ${OD.CLOCK_SOFT.K}, a software renderer: DESCRIBED, NOT SCORED), ms a frame: ${OD.CELLS.map((c) => `${c.id} ${OD.medianOf(r.cells[c.id].blocks).toFixed(1)}`).join(", ")}`);
        say("the rows on SwiftShader, described: " + OD.overdrawRows({ mechanics: readOf(r).mechanics, arith: ARITH, cells: r.cells }).filter((x) => /^LB[4-9]$/.test(x.id)).map((x) => `${x.id} ${verdict(x.held)} (${x.detail})`).join("; "));
    } catch (e) { ok("the software launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    if (wantHw) {
        sec("3. THE BOX'S OWN GPU (the rig, or SWEK_STACK_HW=1): the harness's hardware arguments first, each rung probed until one lands on a GPU; the SCORED read");
        try {
            const { probes, won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args));
            for (const q of probes) say(`rung "${q.rung.name}" (${q.rung.args.join(" ")}): ${q.renderer ? q.renderer.slice(0, 110) : "no WebGL2 renderer" + (q.err ? " (" + q.err + ")" : "")} -- ${q.renderer && !SOFT.test(q.renderer) ? "HARDWARE" : "software or none"}`);
            say(won ? `the run uses the rung "${rung.name}"` : `no rung reached a GPU: the run uses the first rung ("${rung.name}") and is read as software`);
            RUNS.hard = await launchRun(chromium, rung.args, `hardware launch, rung "${rung.name}"`, jobFor(true));
            const r = RUNS.hard;
            ok("the hardware run was launched with the arguments of the rung the probes picked, not with any other set", JSON.stringify(r.args) === JSON.stringify(rung.args));
            ok("the hardware launch reached a WebGL2 context, built every cell in both passes and raised no page error", r.isGL2 && r.pageErrors.length === 0 && r.errors.length === 0 && OD.CELLS.every((c) => r.cells[c.id] && r.cells[c.id].blocks.length === OD.CLOCK_RIG.reps * OD.PASSES), `${r.renderer.slice(0, 80)}; ${r.secs.toFixed(1)} s${r.errors.length ? "; " + r.errors[0] : ""}${r.pageErrors.length ? "; " + r.pageErrors[0] : ""}`);
            if (SOFT.test(r.renderer)) say(`the "hardware" launch reported a SOFTWARE renderer (${r.renderer}): it is read as software, and the bounds are NOT scored from it`);
            checkMech(r, "hardware");
        } catch (e) { ok("the hardware launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    } else say("section 3 (the box's own GPU) is not run here: not the rig and SWEK_STACK_HW is not 1");
}

// ============================================================================================================================================
sec("4. THE REGISTERED ROWS, READ ONCE (READINGS, NOT ASSERTIONS, except the two hard rows above: a MISSED row is a finding, not a failed gate)");
{
    const h = RUNS.hard && RUNS.hard.isGL2 && !SOFT.test(RUNS.hard.renderer) ? RUNS.hard : null;
    if (!h) { say(RUNS.hard ? "the hardware launch landed on a software renderer, so no bound is scored: LB3 to LB9 NOT READ on hardware" : "no hardware launch on this box: LB4 to LB9 NOT READ here (the SwiftShader readings above are described, not scored)"); say("LB3 (pure) was read by the pure gate; LH5 NOT READ (not the rig)"); }
    else {
        const rows = OD.overdrawRows({ ...readOf(h) });
        for (const r of rows) {
            if (r.id === "LB1" || r.id === "LB2") continue;
            say(`${verdict(r.held).padEnd(8)} ${r.id} (forecast ${FORECAST[r.id]}): ${r.text} -- ${r.detail}`);
        }
        const R = OD.readingOf(h.cells);
        say(`READING (15.3, stated before any read): ${R.class}${R.earlyDepth ? "; EARLY-DEPTH CAUSE" : ""}; mesh at half the pixels ${R.meshFragmentBound === null ? "n/a" : R.meshFragmentBound ? "is fragment-bound too" : "is not fragment-bound"}`);
        say("WORDS: " + OD.overdrawWords({ cells: h.cells }));
        say(`the cells (ms a frame, median of ${OD.CLOCK_RIG.reps * OD.PASSES} blocks; fastest and slowest; the two passes' medians): ` + OD.CELLS.map((c) => { const b = h.cells[c.id]; return `${c.id} ${OD.medianOf(b.blocks).toFixed(3)} [${Math.min(...b.blocks).toFixed(3)}-${Math.max(...b.blocks).toFixed(3)}] (${b.passes.map((p) => OD.medianOf(p).toFixed(3)).join(" / ")})`; }).join("; "));
        say(`quad fragments per frame pixel at N = 6000: ${ARITH.perPixel[6000].toFixed(2)}; the stack path's ${(OD.medianOf(h.cells.stack6000.blocks)).toFixed(3)} ms is ${(ARITH.perPixel[6000] * 1280 * 720 / 1e9 / (OD.medianOf(h.cells.stack6000.blocks) / 1000)).toFixed(1)} billion quad fragments a second`);
    }
    const secsAll = (performance.now() - T_START) / 1000;
    if (process.platform === "win32" && RUNS.hard) say(`${secsAll <= 600 ? "HELD" : "MISSED"}   LH5 (forecast ${FORECAST.LH5}): this gate takes 600 s or less on the rig -- ${secsAll.toFixed(1)} s so far (the clock stops at the summary line)`);
    else say("LH5 NOT READ here (not the rig)");
}

// ============================================================================================================================================
{
    const runs = [RUNS.soft, RUNS.hard].filter(Boolean), h = RUNS.hard && !SOFT.test(RUNS.hard.renderer) ? RUNS.hard : null;
    REPORT.table("this gate's clock, by section (seconds)", ["section", "seconds"], [...CLOCKS, ["the whole gate", +((performance.now() - T_START) / 1000).toFixed(1)]], "taken on the box the report was written on");
    REPORT.table("the stack path's unclipped quad fragments per frame pixel (pure arithmetic)", ["N objects", "instances", "fragments per frame pixel"], [60, 600, 6000].map((N) => [N, ARITH.instances[N], Math.round(1000 * ARITH.perPixel[N]) / 1000]));
    if (h) REPORT.table("the eleven cells, ms a frame (median of 18 blocks, hardware)", ["cell", "median", "fastest", "slowest"], OD.CELLS.map((c) => [c.id, Math.round(1000 * OD.medianOf(h.cells[c.id].blocks)) / 1000, Math.round(1000 * Math.min(...h.cells[c.id].blocks)) / 1000, Math.round(1000 * Math.max(...h.cells[c.id].blocks)) / 1000]));
    else REPORT.skip("the hardware read (LB4 to LB9)", "no hardware adapter on the box this report was taken on");
    if (!runs.length) REPORT.skip("the render rows", "no browser on the box this report was taken on");
    REPORT.write();
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
