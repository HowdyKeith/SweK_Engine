#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackLRun-selfcheck.mjs -- Round L, arm A: the front door (sprite-stack-lab.html)
//
// REGISTERED in docs/sprite-stacking.md section 15 (commit 438b9602a) before any of this existed. The page is sprite-stack-lab.html and its panel logic is render/spriteStackLab.mjs, which imports the five
// Round K modules that nothing but a gate reached before (the thin wall, the three.js voxeliser stand-ins, the flicker and depth-range measures, the ladder, the perspective three.js adapter). The pure half
// (the panel logic's numbers, the rows at their bounds, the imports, the baseline) is tools/ship/spriteStackL-selfcheck.mjs. This gate LOADS THE PAGE in headless WebGL2 and reads
//   LA1   the page loads in this gate's server with no page error, sets its ready flag and all five panels report ready, and the page asked the server for each of the five modules: a HARD ROW, asserted on every adapter;
//   LA3   the wall panel's printed counts (4,800 of 9,408 across, 16 of 576 end-on), also read from the page's own text;
//   LA4   the voxeliser panel's hand counts (3,176, 13,824, 119,552, 7,251 as registered) and its voxeliser counts against a direct call of the module made here in node;
//   LA5   the flicker panel's changed-pixel count at frame 0 against the Round K visibility gate's record on the same adapter (SwiftShader 6 of 654,580; the rig 97 of 654,584);
//   LA6   the perspective panel at N = 1000 not blank and, on the rig, at most 16.7 ms;
//   LA7   the ladder button at N = 100,000: on the rig a median within 25 percent of Round K's 16.13 ms; on SwiftShader the button is clicked with a ONE-FRAME clock (lab.clock, which the page defines and
//         this gate sets on a software renderer only) because nine blocks of twenty frames of 3.6 million triangles would take most of an hour, so the button's wiring is asserted and the time is not read;
//   LA8   no horizontal scroll at a 390 px viewport (the gate resizes the loaded page, after the ladder has painted its 1280 x 720 canvas);
//   LH4   this gate takes 300 s or less on the rig.
// LA2 (the five modules are reached by a non-gate file, the baseline is back to 7, orphanScan and its neighbours stay green) is held by the pure gate and read from those gates; here only the page's own requests.
// A TWO-LAUNCH GATE, as the Round K Run gates are: the first launch is ALWAYS SwiftShader (mechanics asserted, the numbers described), the second runs on the rig (win32) or where SWEK_STACK_HW=1 asks for it,
// through the rung tools/ship/hardwareLadder.mjs climbs to, and is the scored read: LA3 to LA8 print HELD or MISSED against the registered bounds, which are not moved. LA3, LA4's second half, LA5's picture,
// LA6's blank test and LA8 are ALSO asserted on SwiftShader, because they say nothing about a graphics card and a miss there is a defect in the page.
//
// DECIDED WHILE BUILDING, BEFORE ANY RUN: the gate waits for window.__labDone (set after the first four panels are drawn and the ladder button is live), and for the ladder button by clicking it and waiting for
// the result the page sets; the page is read through window.__lab, and its own text is read too (the wall counts and the voxeliser counts must be printed, not only held in a variable); the favicon's 404 is not an
// error and any other status of 400 or more is; the viewport is 1300 x 760 and then 390 x 760.
//
// WHAT WAS SEEN BEFORE THE REGISTERED RIG READ, said plainly: the smoke run of the page on SwiftShader (headless, 1300 and 390 px wide, no error, five panels ready, no scroll at either width) gave the wall counts
// 4,800 of 9,408 and 16 of 576, the voxeliser's hand counts 3,176, 13,824, 113,104 and 6,272 (NOT the 119,552 and 7,251 that LA4 registers: those are the VOXELISER's counts of the large sphere and the colour ball, so
// LA4's first clause was a MIS-REGISTRATION of mine and reads MISSED as registered, on every adapter, whatever the rig does), and the flicker panel's frame 0 as 6 of 654,580 on SwiftShader (equal to the Round K gate's
// record, LA5 on software held). One ladder frame at N = 100,000 takes 6.8 s on SwiftShader. None of the rig's numbers has been seen.
//
// SABOTAGES (11 applied against this gate and its page and logic module, each restored md5-identical after it, logged here AFTER they were run, every one red BY NAME): R1 the page's results take the hand count from the
// voxeliser (1: the PRINTED row), R2 the wall text prints a covered count one too high (1: the PRINTED row), R3 the ladder result says it was not clocked (1: the button-clock row), R4 the canvases a fixed 1280 px wide (1: LA8,
// scroll width 1309), R5 a panel throws (4: LA1, the flicker mechanics, the painted-pictures row, and LA5's software assertion), R6 the perspective mesh not added to its scene (1: LA6's mechanics, 0 pixels, 0 calls), R7 the
// flicker panel's wide frame drawn with the exact range (1: LA5's software assertion), R8 the ladder lays out N + 1 stacks (1: the ladder-button row), R9 the gate resizes to 1300 and not 390 (1: LA8, which now says the viewport),
// R10 the page asks for a missing stylesheet (1: LA1, a status of 404 that is not the favicon), R11 a module path in the gate's list misspelt (2: the five-modules row and the served-modules row). R7 WOULD HAVE GONE 0 RED:
// reading the gate before running it I saw that its flicker row only demanded a count of at least 0, which a panel that draws the same frame twice also gives, so LA5 on software (known to hold from the smoke run, 6 of
// 654,580) was made an assertion before R7 was applied; said plainly, since the sweep of the unmended gate was not run. A no-change control stayed green. The first run of the gate had one red of my own making (a
// canvas-width threshold of 100 where the wall's raster is 98 wide), mended before the sweeps.
// Run: node tools/ship/spriteStackLRun-selfcheck.mjs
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
import * as LAB from "../../render/spriteStackLab.mjs";
import * as VX from "../../render/spriteStackVox.mjs";
import { MODEL_IDS } from "../../render/spriteStackModels.mjs";

const T_START = performance.now();
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const REPORT = gateReport("tools/ship/spriteStackLRun-selfcheck.mjs"), CLOCKS = []; let curSec = "the header checks and imports";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); CLOCKS.push([curSec, +((t - tLast) / 1000).toFixed(1)]); curSec = "section " + String(s).split(".")[0]; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const verdict = (held) => (held === null ? "NOT READ" : held ? "HELD" : "MISSED");

// ---- the registered forecasts, read from the register so they cannot drift from it ------------------------------------------------------------------------------------------------------------------
const DOC = fs.readFileSync(path.join(ENG, "docs/sprite-stacking.md"), "utf8");
const FORECAST = Object.fromEntries([...DOC.slice(DOC.indexOf("## 15. ROUND L REGISTER")).matchAll(/^\| (L[ABH]\d) \| .* \| (\d+) \|$/gm)].map((m) => [m[1], +m[2]]));
const FIVE = ["/render/spriteStackWall.mjs", "/render/spriteStackVox.mjs", "/render/spriteStackFlicker.mjs", "/render/spriteStackLadder.mjs", "/render/spriteStackPerspThree.js"];
const DIRECT = MODEL_IDS.map((id) => VX.voxelise(THREE, voxelizeObject, id).voxels.length);
const SHORT_CLOCK = { warm: 0, reps: 0, K: 1 };

function serve(served) {
    const srv = http.createServer((q, s) => {
        const u = decodeURIComponent(String(q.url).split("?")[0]); served.add(u);
        const f = path.join(ENG, u);
        if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
        const ext = path.extname(f);
        s.writeHead(200, { "Content-Type": ext === ".mjs" || ext === ".js" ? "text/javascript" : ext === ".html" ? "text/html" : ext === ".json" ? "application/json" : "application/octet-stream" }); s.end(fs.readFileSync(f));
    });
    return new Promise((r) => srv.listen(0, SECURE_HOST, () => r(srv)));
}
/** One launch: load the page, wait for it, click the ladder button, then put the loaded page at 390 px. `hardware` decides the ladder's clock (the rig's is the page's own default). */
async function launchRun(chromium, args, label, hardware) {
    const served = new Set(), srv = await serve(served), b = await chromium.launch({ executablePath: HEADLESS_SHELL, args });
    const errors = [];
    try {
        const page = await (await b.newContext({ viewport: { width: 1300, height: 760 } })).newPage();
        page.on("pageerror", (e) => errors.push("pageerror: " + String(e.message).slice(0, 300)));
        page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push("console: " + m.text().slice(0, 300)); });
        page.on("response", (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(`status ${r.status()}: ${r.url().slice(0, 200)}`); });
        const t0 = performance.now();
        await page.goto(`http://${SECURE_HOST}:${srv.address().port}/sprite-stack-lab.html`);
        let loadErr = null;
        try { await page.waitForFunction(() => window.__labDone === true, null, { timeout: 280000 }); } catch (e) { loadErr = String((e && e.message) || e).slice(0, 200); }
        const tLoaded = performance.now();
        const read = () => page.evaluate(() => {
            const L = window.__lab || {}, txt = (id) => { const e = document.getElementById(id); return e ? e.textContent : null; };
            return { labReady: window.__labReady === true, done: window.__labDone === true, ready: L.ready || null, panels: L.panels, pageErrors: L.errors || [], adapter: L.adapter || null, results: L.results || {}, clockDefault: L.clock === null,
                text: { wall: txt("wall-out"), vox: txt("vox-out"), flicker: txt("flicker-out"), persp: txt("persp-out"), ladder: txt("ladder-out"), adapter: txt("adapter") },
                voxFigures: document.querySelectorAll("#vox-grid canvas").length, canvasW: Object.fromEntries(["wall-across-stack", "flicker-exact", "persp-canvas"].map((id) => [id, document.getElementById(id) ? document.getElementById(id).width : 0])) };
        });
        const out = { label, args, errors, served: [...served], loadErr, loadSecs: (tLoaded - t0) / 1000, ...(await read()) };
        if (!loadErr && out.ready && out.ready.ladder) {
            out.shortClock = !hardware || SOFT.test(out.adapter || "");   // a "hardware" launch that landed on software is not given nine blocks of 3.6 million triangles
            if (out.shortClock) await page.evaluate((c) => { window.__lab.clock = c; }, SHORT_CLOCK);
            await page.selectOption("#ladder-n", String(LAB.LAB_EXPECT.ladder.N));
            const t1 = performance.now();
            await page.click("#ladder-run");
            try { await page.waitForFunction((N) => window.__lab.results.ladder && window.__lab.results.ladder.N === N, LAB.LAB_EXPECT.ladder.N, { timeout: out.shortClock ? 900000 : 280000 }); } catch (e) { out.ladderErr = String((e && e.message) || e).slice(0, 200); }
            out.ladderSecs = (performance.now() - t1) / 1000;
            const after = await read(); out.results = after.results; out.text = after.text; out.pageErrors = after.pageErrors; out.clockDefaultAfter = after.clockDefault;
            out.canvasLadder = await page.evaluate(() => { const c = document.getElementById("ladder-canvas"); return c ? [c.width, c.height] : null; });
        }
        await page.setViewportSize({ width: LAB.LAB_EXPECT.narrow, height: 760 }); await page.waitForTimeout(400);
        out.narrow = await page.evaluate(() => ({ viewport: window.innerWidth, scrollWidth: document.documentElement.scrollWidth, bodyScroll: document.body.scrollWidth }));
        out.secs = (performance.now() - t0) / 1000; out.errors = errors;
        return out;
    } finally { await b.close(); srv.close(); }
}
/** What labRows reads from one launch. */
const readOf = (run, adapter) => {
    const R = run.results || {}, w = R.wall;
    return { adapter, wall: w ? { across: w.across, along: w.along } : null, vox: R.vox ? R.vox.map((r) => ({ handCount: r.handCount, voxCount: r.voxCount })) : null, voxDirect: DIRECT,
        flicker: R.flicker ? { differ: R.flicker.differ, covered: R.flicker.covered } : null, persp: R.persp ? { blank: R.persp.blank, median: R.persp.median } : null,
        ladder: R.ladder ? { N: R.ladder.N, median: R.ladder.median, blocks: R.ladder.blocks } : null, narrow: run.narrow ? { viewport: run.narrow.viewport, scrollWidth: Math.max(run.narrow.scrollWidth, run.narrow.bodyScroll) } : null };
};

// ============================================================================================================================================
sec("1. THE PURE HALF, PRINTED (the panel logic is asserted by tools/ship/spriteStackL-selfcheck.mjs; the forecasts are read from the register)");
{
    ok("the register's forecasts for LA1 to LA8 and LH4 were found in section 15 of the doc", ["LA1", "LA2", "LA3", "LA4", "LA5", "LA6", "LA7", "LA8", "LH4"].every((id) => Number.isInteger(FORECAST[id])), Object.keys(FORECAST).length + " forecasts");
    ok("the direct call of the voxeliser module, made here, gives the four stand-ins' counts the pure gate holds (3,176, 13,824, 119,552, 7,251)", DIRECT.join() === "3176,13824,119552,7251", DIRECT.join(", "));
    ok("the five Round K modules the page must ask for are named once each", FIVE.length === 5 && new Set(FIVE).size === 5 && FIVE.every((f) => fs.existsSync(path.join(ENG, f))));
}

const RUNS = { soft: null, hard: null };
const require_ = createRequire(import.meta.url);
const { chromium, from: pwFrom } = resolvePlaywright(require_);
const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
if (skip) say("no browser on this box, so the render half is NOT READ: " + skip);
else {
    const wantHw = process.platform === "win32" || process.env.SWEK_STACK_HW === "1";
    const common = (r, tag) => {
        const hardware = !r.shortClock;
        ok(`!! ${tag}: LA1 (a hard row) the page loaded with no page error, set its ready flag, all five panels report ready, and no panel caught an error`, !r.loadErr && r.errors.length === 0 && r.done && r.labReady && r.panels === 5 && r.pageErrors.length === 0 && r.ready && Object.values(r.ready).every(Boolean),
            `${r.loadErr || ""}${r.errors[0] || ""}${r.pageErrors[0] || ""}; ${r.panels} of 5 ready; ${r.loadSecs.toFixed(1)} s to load`);
        ok(`!! ${tag}: LA1/LA2 the page asked the server for each of the five Round K modules (so the panel logic really imports them, and a page that only mentions them would fail)`, FIVE.every((f) => r.served.includes(f)), FIVE.filter((f) => !r.served.includes(f)).join(", "));
        ok(`${tag}: the page drew on a WebGL2 adapter and printed its name; the ladder button was wired and clicked`, !!r.adapter && /drawing on:/.test(r.text.adapter || "") && !r.ladderErr && !!(r.results && r.results.ladder), `${(r.adapter || "").slice(0, 80)}${r.ladderErr ? "; " + r.ladderErr : ""}`);
        const L = r.results.ladder || {}, SL = 18;
        ok(`${tag}: the ladder button at N = 100,000 drew ONE call of 100,000 stacks and 2 times 18 triangles a stack, and its picture is the 1280 x 720 window`, L.N === 100000 && L.calls === 1 && L.stacks === 100000 && L.triangles === 2 * SL * L.stacks && !!r.canvasLadder && r.canvasLadder[0] === 1280 && r.canvasLadder[1] === 720, `${L.calls} call, ${L.triangles} triangles`);
        ok(`${tag}: ${hardware ? "the ladder button timed with the page's own clock (the Round K one: 9 blocks) and the gate did not touch it" : "the ladder button drew one frame on the gate's one-frame clock and says it did not time it"}`, hardware ? (r.clockDefault && r.clockDefaultAfter && L.clocked === false && L.blocks === 9) : (L.clocked === true && L.blocks === 0 && /not timed/.test(r.text.ladder || "")), `blocks ${L.blocks}; ${r.ladderSecs ? r.ladderSecs.toFixed(1) + " s" : ""}`);
        const P = r.results.persp || {}, F = r.results.flicker || {}, W = r.results.wall || {};
        ok(`${tag}: LA6 (mechanics) the perspective panel drew 1,000 stacks in ONE call and its picture is not blank`, P.N === 1000 && P.stacks === 1000 && P.calls === 1 && P.blank === false && P.covered > 10000 && P.blocks === 5, `${P.covered} pixels, ${P.calls} call`);
        ok(`${tag}: LA5 (mechanics) the flicker panel drew frame 0 twice and counted covered pixels over 600,000 and a handful that changed (fewer than 0.05 percent, Round J's bound)`, F.covered > 600000 && F.differ >= 0 && F.differ < 0.0005 * F.covered && F.frames === 120, `${F.differ} of ${F.covered}`);
        ok(`${tag}: LA3 and LA4 are PRINTED on the page, not only held in a variable: the wall text carries both counts, and the voxeliser text carries the four hand counts and the four voxeliser counts`, !!W.across && new RegExp(`${W.across.miss} of ${W.across.covered}`).test(r.text.wall) && new RegExp(`${W.along.miss} of ${W.along.covered}`).test(r.text.wall) && (r.results.vox || []).length === 4 && r.results.vox.every((v) => r.text.vox.includes(`hand ${v.handCount} voxels`) && r.text.vox.includes(`voxeliser ${v.voxCount} `)) && r.voxFigures === 8);
        ok(`${tag}: the page painted its pictures (wall, flicker and perspective canvases are wider than the 8 or 16 pixels of the page's source; the wall's own raster is 98 wide)`, Object.values(r.canvasW).every((w) => w > 16), JSON.stringify(r.canvasW));
    };
    sec("2. SWIFTSHADER: the same software renderer on every box (mechanics asserted, and the pixels that say nothing about a graphics card; the numbers are described)");
    try {
        RUNS.soft = await launchRun(chromium, [...webglLaunchArgs().args, ...WEBGL_FLAGS], "software launch", false);
        const r = RUNS.soft, rows = byId(LAB.labRows(readOf(r, "soft")));
        ok("the SwiftShader launch is recognised as a SOFTWARE adapter by the gate's own test", SOFT.test(r.adapter || ""), (r.adapter || "").slice(0, 90));
        common(r, "SwiftShader");
        ok("SwiftShader: LA3 (a defect if it misses, whatever the adapter) the wall panel's counts are 4,800 of 9,408 and 16 of 576", rows.LA3.held === true, rows.LA3.detail);
        ok("SwiftShader: LA4's second half (a defect if it misses) the page's voxeliser counts equal the direct call of the module", (r.results.vox || []).map((v) => v.voxCount).join() === DIRECT.join(), (r.results.vox || []).map((v) => v.voxCount).join(", "));
        ok("SwiftShader: LA8 (asserted here as a defect check) no horizontal scroll at a 390 px viewport", rows.LA8.held === true, rows.LA8.detail);
        ok("SwiftShader: LA5 (a row the register prices at 50 and the smoke run of the page had ALREADY read as HELD on software, 6 of 654,580, before this gate existed; asserted so that a later edit of the panel cannot lose it, and read afresh on the rig) the flicker panel's changed-pixel count at frame 0 equals the Round K visibility gate's record", rows.LA5.held === true, rows.LA5.detail);
        say(`the rows on SwiftShader, described (the rows that name the rig are NOT READ here): ` + Object.values(rows).map((x) => `${x.id} ${verdict(x.held)} (${x.detail})`).join("; "));
        say(`the perspective panel's time on SwiftShader (${(r.results.persp || {}).blocks} blocks): ${((r.results.persp || {}).median || NaN).toFixed(1)} ms a frame; the page took ${r.loadSecs.toFixed(1)} s to load and the whole launch ${r.secs.toFixed(1)} s`);
    } catch (e) { ok("the software launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    if (wantHw) {
        sec("3. THE BOX'S OWN GPU (the rig, or SWEK_STACK_HW=1): the harness's hardware arguments first, each rung probed until one lands on a GPU; the SCORED read");
        try {
            const { probes, won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args));
            for (const q of probes) say(`rung "${q.rung.name}" (${q.rung.args.join(" ")}): ${q.renderer ? q.renderer.slice(0, 110) : "no WebGL2 renderer" + (q.err ? " (" + q.err + ")" : "")} -- ${q.renderer && !SOFT.test(q.renderer) ? "HARDWARE" : "software or none"}`);
            say(won ? `the run uses the rung "${rung.name}"` : `no rung reached a GPU: the run uses the first rung ("${rung.name}") and is read as software`);
            RUNS.hard = await launchRun(chromium, rung.args, `hardware launch, rung "${rung.name}"`, true);
            const r = RUNS.hard;
            ok("the hardware run was launched with the arguments of the rung the probes picked, not with any other set", JSON.stringify(r.args) === JSON.stringify(rung.args));
            if (SOFT.test(r.adapter || "")) say(`the "hardware" launch reported a SOFTWARE renderer (${r.adapter}): it is read as software, and the bounds are NOT scored from it`);
            common(r, "hardware");
        } catch (e) { ok("the hardware launch ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }
    } else say("section 3 (the box's own GPU) is not run here: not the rig and SWEK_STACK_HW is not 1");
}

// ============================================================================================================================================
sec("4. THE REGISTERED ROWS, READ ONCE (READINGS, NOT ASSERTIONS, except the hard row above: a MISSED row is a finding, not a failed gate)");
{
    const h = RUNS.hard && !RUNS.hard.loadErr && !SOFT.test(RUNS.hard.adapter || "") ? RUNS.hard : null;
    if (!h) say(RUNS.hard ? "the hardware launch landed on a software renderer or did not load, so no bound is scored: LA5 to LA7 NOT READ on hardware" : "no hardware launch on this box: the rows that name the rig are NOT READ here (the SwiftShader readings above are described, not scored)");
    else {
        const rows = LAB.labRows(readOf(h, "rig"));
        for (const r of rows) say(`${verdict(r.held).padEnd(8)} ${r.id} (forecast ${FORECAST[r.id]}): ${r.text} -- ${r.detail}`);
        const P = h.results.persp || {}, L = h.results.ladder || {}, F = h.results.flicker || {};
        say(`the numbers: perspective ${Number.isFinite(P.median) ? P.median.toFixed(3) : "n/a"} ms a frame at N = 1000 (${P.covered} pixels covered); ladder ${Number.isFinite(L.median) ? L.median.toFixed(3) : "n/a"} ms at N = 100,000 (fastest ${Number.isFinite(L.min) ? L.min.toFixed(3) : "n/a"}, slowest ${Number.isFinite(L.max) ? L.max.toFixed(3) : "n/a"}, ${L.blocks} blocks); flicker ${F.differ} of ${F.covered}, largest step ${F.maxStep}; page load ${h.loadSecs.toFixed(1)} s`);
        say(`LA4 reads MISSED here as it does on SwiftShader, for the reason given in this gate's header: the voxeliser counts hold, the hand counts of the two big models are not the numbers the register wrote`);
    }
    const secsAll = (performance.now() - T_START) / 1000;
    if (process.platform === "win32" && RUNS.hard) say(`${secsAll <= 300 ? "HELD" : "MISSED"}   LH4 (forecast ${FORECAST.LH4}): this gate takes 300 s or less on the rig -- ${secsAll.toFixed(1)} s so far (the clock stops at the summary line)`);
    else say("LH4 NOT READ here (not the rig)");
}

// ============================================================================================================================================
{
    const h = RUNS.hard && !RUNS.hard.loadErr && !SOFT.test(RUNS.hard.adapter || "") ? RUNS.hard : null, runs = [RUNS.soft, RUNS.hard].filter(Boolean);
    REPORT.table("this gate's clock, by section (seconds)", ["section", "seconds"], [...CLOCKS, ["the whole gate", +((performance.now() - T_START) / 1000).toFixed(1)]], "taken on the box the report was written on");
    for (const [tag, r] of [["software", RUNS.soft], ["hardware", RUNS.hard]]) if (r && r.results) {
        const R = r.results, f = (x) => (Number.isFinite(x) ? Math.round(1000 * x) / 1000 : "n/a");
        REPORT.table(`the front door, ${tag} launch: what each panel reported`, ["panel", "reading"], [
            ["adapter", String(r.adapter).slice(0, 90)], ["wall across", R.wall ? `${R.wall.across.miss} of ${R.wall.across.covered}` : "n/a"], ["wall end-on", R.wall ? `${R.wall.along.miss} of ${R.wall.along.covered}` : "n/a"],
            ["voxeliser hand counts", R.vox ? R.vox.map((v) => v.handCount).join(", ") : "n/a"], ["voxeliser counts", R.vox ? R.vox.map((v) => v.voxCount).join(", ") : "n/a"],
            ["flicker frame 0", R.flicker ? `${R.flicker.differ} of ${R.flicker.covered}` : "n/a"], ["perspective N = 1000, ms", R.persp ? f(R.persp.median) : "n/a"], ["ladder N = 100,000, ms", R.ladder ? f(R.ladder.median) : "n/a"],
            ["scroll width at 390 px", r.narrow ? Math.max(r.narrow.scrollWidth, r.narrow.bodyScroll) : "n/a"]]);
    }
    if (!h) REPORT.skip("the hardware read (LA5 to LA7)", "no hardware adapter on the box this report was taken on");
    if (!runs.length) REPORT.skip("the render rows", "no browser on the box this report was taken on");
    REPORT.write();
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);

function byId(rows) { return Object.fromEntries(rows.map((r) => [r.id, r])); }
