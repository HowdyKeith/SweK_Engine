// WebGLEngine/tools/ship/flyEyeOptics-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node tools/ship/flyEyeOptics-selfcheck.mjs
//
// THE GATE OF tools/ship/flyEyeOptics.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 13, committed at f3775c39c before the module existed; the forecasts P1 to P8, C1 to C5, O1 to O5, X1 and X2 are there).
//   1  THE OPTIONS       readOptions: the defaults, every option read, every refusal by name, the edges of each range, the spec
//   2  THE GRID          gridCells (12 cells, the registered order, ids), valuePairs (8), the constants frozen
//   3  THE SOURCE        panoramasFromScene: luma IS stage 3's panorama to the last bit, each channel against a hand recomputation of a pixel, the sky's and the ball's colours; flightValues against eyeView by hand
//   4  THE RUNS          runFlight against the model read by hand, "both" as the default polarity, runGrid (shapes, RECEDE = the reversed LOOM, the polarity, the square, a subset of cells, a group of cells sharing frames, a missing value refused)
//   5  STAGE 3'S IDENTITY  at 100 cm/s (a flight the model responds to) the luma, pitch 5, "both" cell of this grid equals flyEyeLattice's runExperiment reading for reading, the square too
//   5b ADDED AFTER THE READ (register 13.2): THE CONTROLS  the paper's square reversed (can the ON pathway fire at all?), the ball against the sky per channel (how much of the red ball is brighter?), the lattice jitter
//                        (is the mosaic's spike count a law of the pitch or of the lattice's position?): each against the model or the panorama by hand; printed on the registered flight in section 8, never graded
//   6  THE FORECASTS     forecastRows at every boundary on hand-made results (P1 to P8, C1 to C5, O1 to O5, X1, X2), a cell missing -> n/a, formatReport, resultJson (scalars only)
//   7  THE COMMAND       through the command itself: no arguments, every refusal, a run at 100 cm/s with a coarse panorama (the file equals the in-process run), the default name, a nested --out
//   8  THE REAL RUN      the registered experiment (30 cm/s, 157 frames, the whole grid), PRINTED as forecasts P1 to P8, C1 to C5, O1 to O5, X1 and X2, never asserted
//
// WHAT IS ASSERTED AND WHAT IS PRINTED. Asserted: structure, the arithmetic of the readings and the forecasts, that the new source is stage 3's, that RECEDE is the reversed LOOM, that the polarity reaches the model, the exit
// codes. PRINTED, never asserted, with a freshly computed HELD or MISSED on every run: every forecast of section 13 on the registered experiment (section 8), and X2, this gate's own time.
//
// A FLIGHT THE MODEL RESPONDS TO. At 300 cm/s (a 5 ms r/v) the model never fires (0 spikes in all 75 runs: structure only). The gate's structure flights are at 100 cm/s (a 15 ms r/v, 4.3 times the speed of the registered 30, shorter),
// where it does: the readings of that flight are pinned in section 4 as the model, the bridge and the eye gave them when the tool was first run. That is NOT the registered experiment; the registered one is section 8.
//
// DISCIPLINE: the `----` lines carry the numbers. I committed this gate, and the tool beside it, before the 30 cm/s grid of section 8 was read (I read this gate's PASS and FAIL rows only, with `| grep -v '  ----  '`). One thing
// I DID see before that, said plainly in register 13.1: the tool's output at 300 cm/s (all 0) and at 100 cm/s, while I wrote the structure rows.
//
// SABOTAGE LOG (2026-12-13; 283 mutants of tools/ship/flyEyeOptics.mjs, one at a time in a scratch copy of the tree, three workers, each gate run stopped at its first red row, the module restored and its md5 checked after each, c673bc17
//   unchanged in all three trees):
//   readOptions and the spec O1-O26 (--out not needed, the name pattern or length moved, every range's bounds moved, the whole-number and even-pano checks off, every default changed, the defaults or the spec not frozen, the spec taking a flag,
//     each option read as its default, NaN accepted), the grid G1-G25 (a pitch changed, the base pitch, every constant reordered or not frozen, a cell dropped or reordered or at the wrong polarity, the ids, valuePairs keyed or deduplicated
//     wrongly), the source S1-S27 (red and green swapped, blue from red, luma as green, the mean not divided or divided by ss, the sub-pixel offsets, the elevation sign, the eye at the origin, the pose not applied, the default size and ss, each
//     panorama taken from another, each channel read through another's name, the eye of pitch 5 for every cell, the frames reversed, the size or ss fixed in flightValues), the runs R1-R33 (the polarity not given or always both, the angles lost,
//     RECEDE read with the loom's angles or not reversed or reversing the loom in place, PASS on the loom's frames or angles, the variant's map, the map cache keyed by pitch or variant alone, the groups keyed by channel or pitch alone, the pass
//     values from the loom's, the slots, the square at the registered speed or always "both" or with reversed angles, the eyes' counts, the units, runRegistered's eye, cells, pano, speed, units and seconds), the controls K1-K38 (the square dark
//     or at the registered speed, the ball's threshold, brighter and darker swapped, the frame picked, ss, the sky's colours, the jitter's axis not moved or moved the other way, its offsets, pitches, order, polarity, panorama, map and angles,
//     runControls' options each dropped, the defaults frozen or changed, every line of controlLines, the json's controls), the forecasts T1-T100 (each forecast on the wrong cell, the wrong variant, the wrong bound, an exclusive bound, `some` for
//     `every`, a null check dropped, `and` for `or`, each need() argument dropped, verdictOf inverted, frameDiffer signed, fires and silent at two spikes, cellOf's default polarity or its comparisons), the report and the json F1-F16, the command
//     C1-C18 (every exit code, the parse errors ignored, --out not made recursively, the file name and newline, the speed and pano not given, the controls not run or without an option, the report not printed, the refusal on stdout).
//   FIRST SWEEP: 272 red, 11 green, 0 crash. The 11: R4 and R8 (RECEDE's and PASS's ANGLES are read only when they fire, and neither fires on any flight the grid runs), K33 and K34 (the control lines' text: only their words were checked, not the
//     angle's decimals or the order of brighter and darker), F13 and F16 (the run line's N_act peak and the square's: the hand-made result had 0 for both), F2 (the pitches sorted as text: "3, 4.15, 5, 6.5, 8" sorts the same either way), F15 (the
//     word "none" for an angle that does not exist), K20 (the jitter at OFF only), T30 (P6 without a null check at pitch 8), R33 (the panorama size of the PASS values).
//     Rows added, marked ADDED AFTER THE FIRST SWEEP: section 4 feeds the grid a receding ball as the loom and the loom as the pass, so RECEDE and PASS fire and their first angles are read from their own flights; section 5b pins three control lines
//     by their exact text; section 6's hand-made result carries an N_act peak for the loom and the square, the report row reads both, the 'none' of an angle, and the pitches in numeric order (a result with a pitch of 10).
//   SECOND SWEEP (the 11 against 176 rows): 8 red (R4, R8, K33, K34, F13, F16, F2, F15), 3 green and EQUIVALENT, said plainly: K20 (luma OFF only IS "both", to the spike, in the registered read, so a jitter run at OFF only reads the same), T30 (a
//     null gap compared with `<` is 0, and a gap is never negative), R33 (PASS is silent with N_act 0 in every cell, so the panorama size of its values reaches no reading a row can see).
//   THE GATE'S OWN FINDINGS while it was written: one MODULE defect (formatReport printed the pitches as 3, 5, 8, 4.15, 6.5: integer-like object keys sort before the others; now sorted numerically), two of my rows wrong in the first run (P4's frame list had 149 as a
//     miss when it is within 1; --pano 127 is below the range, not odd; a third, the ball's frame for the pixel rows, I had set at 60 percent of the flight where the ball is 8 degrees across, and moved to 90 percent before the first run), and X2: the gate ran 163 s with its first 147 rows (HELD), 232 s with the controls of 13.2 and 257 s with the rows the first
//     sweep asked for (MISSED, against the registered 240 s: printed, and the threshold is not moved).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "./cliArgs.mjs";
import * as L from "./flyEyeLattice.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as M from "../../brain/flyEmdLplc2Gf.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyEyeOptics.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
// A gate that ends without reaching its summary (a module that exits at import, a process.exit in a section) must not read as a pass: the summary is the last thing printed, and an exit before it is a red row of its own.
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// The tool is imported AFTER the guard above is in place (a static import is evaluated first).
const X = await import("./flyEyeOptics.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyEyeOptics-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String(e && e.message)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyEyeOptics-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameArr = (a, b) => a.length === b.length && Array.from(a).every((x, i) => x === b[i]);
const clone = (r) => JSON.parse(JSON.stringify(r));
const SKY = [140 / 255, 178 / 255, 242 / 255];

// ============================================================================================================================================
sec("1. THE OPTIONS");
{
    const R = X.readOptions, d = R({ "--out": "x" });
    ok("--out is needed; the refusal says so (an empty object, nothing at all, an empty --out)", holds(() => [R({}), R(undefined), R({ "--out": "" })].every((q) => !q.ok && /--out is needed/.test(q.message))));
    ok("the defaults: name optics, speed 30 (the registered), pano 512; --out as given", holds(() => d.ok && d.opts.name === "optics" && d.opts.speed === 30 && d.opts.pano === 512 && d.opts.out === "x"));
    ok("the defaults object: speed is stage 3's ball speed, frozen", holds(() => X.OPTICS_DEFAULTS.speed === B.STIM.speed && X.OPTICS_DEFAULTS.pano === 512 && X.OPTICS_DEFAULTS.name === "optics" && Object.isFrozen(X.OPTICS_DEFAULTS)));
    ok("every option is read: --name a.b-c_1, --speed 100, --pano 256", holds(() => { const q = R({ "--out": "o", "--name": "a.b-c_1", "--speed": "100", "--pano": "256" }); return q.ok && q.opts.name === "a.b-c_1" && q.opts.speed === 100 && q.opts.pano === 256 && q.opts.out === "o"; }));
    ok("--name: letters, digits and _ . - only, 1 to 60 characters (60 taken, 61 and the empty name refused)", holds(() => R({ "--out": "x", "--name": "a".repeat(60) }).ok && !R({ "--out": "x", "--name": "a".repeat(61) }).ok && ["a b", "a/b", "a\\b", "a;b", "\u00e9"].every((s) => !R({ "--out": "x", "--name": s }).ok) && R({ "--out": "x", "--name": "" }).opts.name === "optics"));
    ok("--speed: 3 and 300 taken, 2.9 and 300.1 refused, text and NaN refused; the message names the option and the value", holds(() => {
        const r = (s) => R({ "--out": "x", "--speed": s });
        return r("3").ok && r("300").ok && !r("2.9").ok && !r("300.1").ok && !r("abc").ok && !r("NaN").ok && !r("").ok && /--speed 2\.9/.test(r("2.9").message) && r("3").opts.speed === 3 && r("300").opts.speed === 300;
    }));
    ok("--pano: 128 and 1024 taken, 126 and 1026 refused (range), 129 refused (odd), 200.5 refused (not whole), text refused; the odd one says why", holds(() => {
        const r = (s) => R({ "--out": "x", "--pano": s });
        return r("128").ok && r("1024").ok && !r("126").ok && !r("1026").ok && !r("129").ok && !r("200.5").ok && !r("abc").ok && /even/.test(r("129").message) && /--pano 126/.test(r("126").message) && /whole number/.test(r("200.5").message);
    }));
    ok("the spec: four value options, no flags, frozen; parseArgs reads all four and refuses an unknown one by name", holds(() => {
        const S = X.OPTICS_SPEC, k = Object.keys(S.values);
        const p = parseArgs(["--out", "a", "--name", "b", "--speed", "30", "--pano", "128"], S), q = parseArgs(["--sourse", "x"], S);
        return k.length === 4 && ["--out", "--name", "--speed", "--pano"].every((o) => k.includes(o)) && S.flags.length === 0 && Object.isFrozen(S) && p.errors.length === 0 && q.errors.some((e) => /--sourse/.test(e));
    }));
}

// ============================================================================================================================================
sec("2. THE GRID");
{
    const cells = X.gridCells();
    ok("12 cells in the registered order: five pitches at luma and both, then green, blue and red at pitch 5, then OFF and ON at pitch 5 for luma and red", holds(() => cells.map((c) => c.id).join() === "luma-p3-both,luma-p4.15-both,luma-p5-both,luma-p6.5-both,luma-p8-both,green-p5-both,blue-p5-both,red-p5-both,luma-p5-off,luma-p5-on,red-p5-off,red-p5-on"));
    ok("each cell has pitch, channel, polarity and an id that is cellId of them; the ids are all different", holds(() => cells.every((c) => typeof c.pitch === "number" && typeof c.channel === "string" && typeof c.polarity === "string" && c.id === X.cellId(c)) && new Set(cells.map((c) => c.id)).size === 12));
    ok("the pitches of the cells: 3, 4.15, 5, 6.5, 8 at luma; every other cell at pitch 5", holds(() => cells.slice(0, 5).map((c) => c.pitch).join() === "3,4.15,5,6.5,8" && cells.slice(5).every((c) => c.pitch === 5) && cells.slice(0, 5).every((c) => c.channel === "luma" && c.polarity === "both")));
    ok("the channels and polarities: the channels green, blue, red are each run once at 'both'; OFF and ON for luma then red, OFF before ON", holds(() => cells.slice(5, 8).map((c) => `${c.channel}/${c.polarity}`).join() === "green/both,blue/both,red/both" && cells.slice(8).map((c) => `${c.channel}/${c.polarity}`).join() === "luma/off,luma/on,red/off,red/on"));
    ok("cellId is channel-p<pitch>-<polarity>", holds(() => X.cellId({ channel: "red", pitch: 4.15, polarity: "on" }) === "red-p4.15-on"));
    const pairs = X.valuePairs();
    ok("valuePairs: the 8 (channel, pitch) pairs the cells need, each once (the polarity cells reuse luma@5 and red@5)", holds(() => pairs.length === 8 && pairs.map((p) => `${p.channel}@${p.pitch}`).join() === "luma@3,luma@4.15,luma@5,luma@6.5,luma@8,green@5,blue@5,red@5"));
    ok("valuePairs of a given list drops repeats and keeps the first order", holds(() => X.valuePairs([{ channel: "red", pitch: 5, polarity: "both" }, { channel: "red", pitch: 5, polarity: "off" }, { channel: "luma", pitch: 8, polarity: "on" }]).map((p) => `${p.channel}@${p.pitch}`).join() === "red@5,luma@8"));
    ok("the constants, frozen: pitches 3, 4.15, 5, 6.5, 8; channels luma, green, blue, red; variants mosaic, smooth; flights loom, recede, pass; polarities both, off, on; the base pitch 5", holds(() => [X.PITCHES, X.CHANNELS, X.VARIANTS, X.FLIGHTS, X.POLARITIES].every(Object.isFrozen) && X.PITCHES.join() === "3,4.15,5,6.5,8" && X.CHANNELS.join() === "luma,green,blue,red" && X.VARIANTS.join() === "mosaic,smooth" && X.FLIGHTS.join() === "loom,recede,pass" && X.POLARITIES.join() === "both,off,on" && X.BASE_PITCH === 5));
    ok("the registered grid is 12 cells x 2 variants x 3 flights = 72 runs, and the square at 3 polarities beside them", holds(() => cells.length * X.VARIANTS.length * X.FLIGHTS.length === 72 && X.POLARITIES.length === 3));
}

// ============================================================================================================================================
sec("3. THE SOURCE");
const P0 = V.makePose(), eye5 = F.makeEye(), eye415 = F.makeEye({ pitchDeg: 4.15 });
const geo100 = { loom: B.stimulus("loom", { speed: 100 }), pass: B.stimulus("pass", { speed: 100 }) };
const NF = geo100.loom.length, mid = Math.floor(NF * 0.9);   // the ball is about 25 degrees across there (the loom grows late)
const scene = B.sceneOf(P0, geo100.loom[mid]), empty = V.makeScene({ ground: false, balls: [] });
{
    const pp = X.panoramasFromScene(scene, P0, { width: 128, height: 64, ss: 2 });
    ok("four panoramas, red green blue and luma, each 128 x 64", holds(() => ["red", "green", "blue", "luma"].every((k) => pp[k].width === 128 && pp[k].height === 64 && pp[k].data.length === 8192) && Object.keys(pp).length === 4));
    const ref = V.panoramaFromScene(scene, P0, { width: 128, height: 64, ss: 2 });
    ok("THE LUMA IS STAGE 3'S PANORAMA, every pixel, to the last bit (V.panoramaFromScene, the same scene, the same size)", holds(() => sameArr(pp.luma.data, ref.data)));
    ok("the default panorama is 512 x 256 and ss 2 (the same as asking for them)", holds(() => { const a = X.panoramasFromScene(scene, P0), b = X.panoramasFromScene(scene, P0, { width: 512, height: 256, ss: 2 }); return a.red.width === 512 && a.red.height === 256 && sameArr(a.blue.data, b.blue.data) && sameArr(a.luma.data, b.luma.data); }));
    const sky = X.panoramasFromScene(empty, P0, { width: 64, height: 32, ss: 3 });
    ok("a sky with no ball: every pixel the field's sky, red 140/255, green 178/255, blue 242/255, at ss 3 too (the mean over 9 samples is the value, not 9 times it)", holds(() => sky.red.data.every((v) => near(v, SKY[0], 1e-15)) && sky.green.data.every((v) => near(v, SKY[1], 1e-15)) && sky.blue.data.every((v) => near(v, SKY[2], 1e-15)) && sky.luma.data.every((v) => near(v, V.lumaOf(SKY[0], SKY[1], SKY[2]), 1e-15))));
    ok("the sky's channels are in the right order: red < green < blue", holds(() => SKY[0] < SKY[1] && SKY[1] < SKY[2] && sky.red.data[0] < sky.green.data[0] && sky.green.data[0] < sky.blue.data[0]));
    // a pixel by hand: the mean of the 2 x 2 sub-sample rays, each through V.radianceAlong
    const byHand = (c, r, W = 128, H = 64, ss = 2) => {
        let sr = 0, sg = 0, sb = 0, sy = 0;
        for (let b = 0; b < ss; b++) for (let a = 0; a < ss; a++) {
            const dd = F.dirOf(-180 + (c + (a + 0.5) / ss) * (360 / W), 90 - (r + (b + 0.5) / ss) * (180 / H)), col = V.radianceAlong(scene, P0.eye, V.toWorld(P0, dd));
            sr += col[0]; sg += col[1]; sb += col[2]; sy += V.lumaOf(col[0], col[1], col[2]);
        }
        const m = ss * ss; return [sr / m, sg / m, sb / m, sy / m];
    };
    const ballPx = [[85, 32], [85, 31], [84, 33], [86, 30]], at = (c, r) => [pp.red.data[r * 128 + c], pp.green.data[r * 128 + c], pp.blue.data[r * 128 + c], pp.luma.data[r * 128 + c]];
    ok("four pixels on the ball, each channel and the luma against a hand recomputation (the mean of its 2 x 2 rays through radianceAlong)", holds(() => ballPx.every(([c, r]) => { const h = byHand(c, r), p = at(c, r); return h.every((v, i) => near(v, p[i], 1e-12)); })));
    ok("those pixels are the BALL, not the sky: red above the sky's, green and blue below it, luma below the sky's", holds(() => { const p = at(85, 32); return p[0] > p[1] * 6 && p[1] < SKY[1] * 0.5 && p[2] < SKY[2] * 0.5 && p[3] < V.lumaOf(...SKY) * 0.8; }));
    ok("inside the ball the green and the blue are the same (the ball's colour is (1, 40/255, 40/255) shaded) and the red is 6.4 times them", holds(() => { const p = at(85, 32); return near(p[1], p[2], 1e-12) && near(p[0] / p[1], 255 / 40, 1e-9); }));
    ok("a sky pixel far from the ball, by hand, in all four channels", holds(() => { const h = byHand(5, 5), p = at(5, 5); return h.every((v, i) => near(v, p[i], 1e-12)) && near(p[0], SKY[0], 1e-12); }));
    ok("the luma is the weighted sum of the three channels, every pixel", holds(() => { for (let k = 0; k < 8192; k++) if (!near(pp.luma.data[k], 0.2126 * pp.red.data[k] + 0.7152 * pp.green.data[k] + 0.0722 * pp.blue.data[k], 1e-12)) return false; return true; }));
    const pp1 = X.panoramasFromScene(scene, P0, { width: 128, height: 64, ss: 1 });
    ok("ss is used: ss 1 and ss 2 differ at the ball's edge (and agree on the sky)", holds(() => { let diff = 0; for (let k = 0; k < 8192; k++) if (Math.abs(pp1.red.data[k] - pp.red.data[k]) > 1e-9) diff++; return diff > 0 && diff < 200 && near(pp1.red.data[0], pp.red.data[0], 1e-12); }));
    ok("the panorama is the equirectangular one of the fly frame: the ball at fly azimuth 60 (right) is in column 85 of 128 and its elevation 0 is at the middle rows", holds(() => { const cols = []; for (let c = 0; c < 128; c++) if (pp.green.data[32 * 128 + c] < SKY[1] * 0.5) cols.push(c); return cols.length > 3 && cols.includes(85) && Math.min(...cols) > 70 && Math.max(...cols) < 100; }));

    // flightValues
    const eyes = new Map([[5, eye5], [4.15, eye415]]), pairs = [{ channel: "luma", pitch: 5 }, { channel: "red", pitch: 4.15 }], rows = [geo100.loom[0], geo100.loom[Math.floor(NF / 3)], geo100.loom[mid]];
    const fv = X.flightValues(rows, eyes, pairs, { pano: 128 });
    ok("flightValues: one list a pair, keyed channel@pitch, one array a frame, as long as that pitch's eye (757 and 1099)", holds(() => Object.keys(fv).join() === "luma@5,red@4.15" && fv["luma@5"].length === 3 && fv["red@4.15"].length === 3 && fv["luma@5"].every((a) => a.length === 757) && fv["red@4.15"].every((a) => a.length === 1099)));
    const hand = rows.map((row) => X.panoramasFromScene(B.sceneOf(P0, row), P0, { width: 128, height: 64, ss: 2 }));
    ok("flightValues: each frame is eyeView of that channel's panorama through that pitch's eye (luma at 5, red at 4.15), in the order of the rows", holds(() => hand.every((h, i) => sameArr(fv["luma@5"][i], F.eyeView(h.luma, eye5)) && sameArr(fv["red@4.15"][i], F.eyeView(h.red, eye415)))));
    ok("the red cells are not the luma cells (the ball is bright in red, dark in luma) and the three frames are three different things", holds(() => !sameArr(F.eyeView(hand[2].red, eye415), F.eyeView(hand[2].luma, eye415)) && !sameArr(fv["luma@5"][0], fv["luma@5"][2])));
    ok("flightValues of no rows: an empty list a pair; the default panorama is 512 (the same as asking for it)", holds(() => { const e = X.flightValues([], eyes, pairs); const a = X.flightValues([rows[2]], eyes, [pairs[0]]), b = X.flightValues([rows[2]], eyes, [pairs[0]], { pano: 512 }), c = X.flightValues([rows[2]], eyes, [pairs[0]], { pano: 128 }); return e["luma@5"].length === 0 && e["red@4.15"].length === 0 && sameArr(a["luma@5"][0], b["luma@5"][0]) && !sameArr(a["luma@5"][0], c["luma@5"][0]); }));
    ok("each channel picks its own panorama: green, blue and red cells at pitch 5 differ from each other and from luma on the ball", holds(() => { const e5 = new Map([[5, eye5]]), v = (ch) => X.flightValues([rows[2]], e5, [{ channel: ch, pitch: 5 }], { pano: 128 })[`${ch}@5`][0], h = hand[2]; return sameArr(v("green"), F.eyeView(h.green, eye5)) && sameArr(v("blue"), F.eyeView(h.blue, eye5)) && sameArr(v("red"), F.eyeView(h.red, eye5)) && !sameArr(v("green"), v("blue")) && !sameArr(v("green"), v("red")); }));
}

// ============================================================================================================================================
sec("4. THE RUNS");
const units = L.loadUnits("R");
const eyes5 = new Map([[5, eye5]]);
{
    const vals = X.flightValues(geo100.loom, eyes5, [{ channel: "luma", pitch: 5 }], { pano: 128 })["luma@5"], mapS = B.makeFrameMap(eye5, "smooth"), frames = vals.map((v) => B.eyeFrame(mapS, v)), theta = geo100.loom.map((r) => r.theta);
    const hand = (pol) => B.readRun(M.runLattice(frames, units, pol ? { params: { polarity: pol } } : {}), theta);
    ok("runFlight: 'both', 'off' and 'on' each equal the model run by hand and read by readRun", holds(() => ["both", "off", "on"].every((p) => deepEq(X.runFlight(frames, theta, units, p), hand(p)))));
    ok("the model's polarity 'both' IS its default: runLattice with {polarity: 'both'} and with no params give the same N_act, V and spikes (the identity P2 rests on)", holds(() => { const a = M.runLattice(frames, units), b = M.runLattice(frames, units, { params: { polarity: "both" } }); return sameArr(a.nAct, b.nAct) && sameArr(a.spikes, b.spikes) && sameArr(a.V, b.V); }));
    ok("the polarity reaches the model: on the 100 cm/s flight OFF-only differs from ON-only in N_act (and the three polarities are not all one reading)", holds(() => { const o = X.runFlight(frames, theta, units, "off"), a = X.runFlight(frames, theta, units, "on"), b = X.runFlight(frames, theta, units, "both"); return o.nActMax !== a.nActMax && !deepEq(o, a) && !(deepEq(o, b) && deepEq(a, b)); }));
    ok("runFlight reads the angles it is given: the first spike's angle is theta at the first spike's frame", holds(() => { const r = X.runFlight(frames, theta, units, "both"); return r.spikes === 0 || r.firstTheta === theta[r.firstFrame]; }));
}
const R128 = X.runRegistered({ speed: 100, pano: 128 });
{
    const r = R128, NFR = geo100.loom.length;
    ok("runRegistered at 100 cm/s and pano 128: 12 cells in the registered order, 57 units, the speed 100, a time in seconds", holds(() => r.cells.length === 12 && r.cells.map((c) => c.id).join() === X.gridCells().map((c) => c.id).join() && r.units === 57 && r.speed === 100 && Number.isFinite(r.seconds) && r.seconds > 0));
    ok("the eyes: pitch 3 2095 cells, 4.15 1099, 5 757, 6.5 439, 8 301, and each cell carries its eye's count", holds(() => deepEq(Object.fromEntries(Object.entries(r.eyes).sort()), { 3: 2095, 4.15: 1099, 5: 757, 6.5: 439, 8: 301 }) && r.cells.every((c) => c.nCells === r.eyes[String(c.pitch)]) && Object.keys(r.eyes).length === 5));
    ok("every cell has both variants and the three flights, every reading has the model's fields and the flight's own number of frames", holds(() => r.cells.every((c) => X.VARIANTS.every((k) => X.FLIGHTS.every((f) => { const x = c.variants[k][f]; return ["spikes", "firstT", "firstFrame", "firstTheta", "nActMax", "nActMaxFrame", "frames"].every((q) => q in x) && x.frames === NFR; })))));
    ok("the square at 'both', 'off' and 'on', each a reading of the model's own square (M.loomingSquare at r/v 15 ms)", holds(() => { const sq = M.loomingSquare({ rv: B.STIM.r / 100 }); return ["both", "off", "on"].every((p) => deepEq(r.square[p], B.readRun(M.runLattice(sq.frames, units, { params: { polarity: p } }), sq.theta))) && Object.keys(r.square).join() === "both,off,on"; }));
    // the grid against the model run by hand, cell by cell, for one cell of each kind: luma at pitch 5, red at 4.15 (not in the grid: a pitch the grid has), green, and an OFF cell
    const byHandCell = (channel, pitch, pol) => {
        const eyes = new Map([[pitch, F.makeEye({ pitchDeg: pitch })]]), pair = [{ channel, pitch }], out = {};
        const vL = X.flightValues(geo100.loom, eyes, pair, { pano: 128 })[`${channel}@${pitch}`], vP = X.flightValues(geo100.pass, eyes, pair, { pano: 128 })[`${channel}@${pitch}`];
        for (const k of ["mosaic", "smooth"]) {
            const map = B.makeFrameMap(eyes.get(pitch), k), fl = vL.map((v) => B.eyeFrame(map, v)), fp = vP.map((v) => B.eyeFrame(map, v));
            const th = (f) => B.stimulus(f, { speed: 100 }).map((q) => q.theta), run = (fr, f) => B.readRun(M.runLattice(fr, units, { params: { polarity: pol } }), th(f));
            out[k] = { loom: run(fl, "loom"), recede: run([...fl].reverse(), "recede"), pass: run(fp, "pass") };
        }
        return out;
    };
    const cellOf = (channel, pitch, pol) => r.cells.find((c) => c.channel === channel && c.pitch === pitch && c.polarity === pol);
    for (const [ch, p, pol] of [["luma", 5, "both"], ["luma", 8, "both"], ["green", 5, "both"], ["red", 5, "off"], ["luma", 5, "on"]]) {
        ok(`the grid's ${ch}-p${p}-${pol} cell equals the model run by hand (mosaic and smooth; LOOM, RECEDE as the reversed LOOM, PASS)`, holds(() => deepEq(cellOf(ch, p, pol).variants, byHandCell(ch, p, pol))));
    }
    ok("RECEDE is not LOOM: in the grid the receding ball's readings differ from the loom's somewhere (the reversed order reaches the model)", holds(() => r.cells.some((c) => X.VARIANTS.some((k) => !deepEq(c.variants[k].loom, c.variants[k].recede)))));
    ok("PASS is not LOOM: the passing ball's readings differ from the loom's somewhere (the pass frames reach the model)", holds(() => r.cells.some((c) => X.VARIANTS.some((k) => !deepEq(c.variants[k].loom, c.variants[k].pass)))));
    // ADDED AFTER THE FIRST SWEEP: RECEDE and PASS are silent on every flight the grid runs, so their ANGLES (readRun's firstTheta) are never read. Feed the grid flights that make them fire: the loom's values reversed as "loom" (so RECEDE, which reverses them again, is the true loom) and the loom's values as "pass"
    {
        const lv = X.flightValues(geo100.loom, eyes5, [{ channel: "luma", pitch: 5 }], { pano: 128 })["luma@5"], one = [{ pitch: 5, channel: "luma", polarity: "both" }];
        const sy = X.runGrid({ values: { loom: { "luma@5": [...lv].reverse() }, pass: { "luma@5": lv } }, eyes: eyes5, units, speed: 100, cells: one }), ref = cellOf("luma", 5, "both").variants;
        const thRec = B.stimulus("recede", { speed: 100 }).map((q) => q.theta), thPass = B.stimulus("pass", { speed: 100 }).map((q) => q.theta), thLoom = geo100.loom.map((q) => q.theta);
        for (const k of ["mosaic", "smooth"]) {
            const v = sy.cells[0].variants[k];
            ok(`${k}: a receding ball fed as the loom makes RECEDE fire as the true loom does (the same spikes and first frame) and its first angle is read from the RECEDE flight's angles`, holds(() => v.loom.spikes === 0 && v.recede.spikes === ref[k].loom.spikes && v.recede.spikes > 0 && v.recede.firstFrame === ref[k].loom.firstFrame && v.recede.firstTheta === thRec[v.recede.firstFrame] && thRec[v.recede.firstFrame] !== thLoom[v.recede.firstFrame]));
            ok(`${k}: the loom's values fed as the pass make PASS fire as the loom does (the same spikes and first frame) and its first angle is read from the PASS flight's angles (the ball's constant 30 degrees)`, holds(() => v.pass.spikes === ref[k].loom.spikes && v.pass.firstFrame === ref[k].loom.firstFrame && v.pass.firstTheta === thPass[v.pass.firstFrame] && thPass[v.pass.firstFrame] !== thLoom[v.pass.firstFrame]));
        }
    }
    // a subset and its order
    const values = { loom: X.flightValues(geo100.loom, new Map([[5, eye5]]), [{ channel: "luma", pitch: 5 }, { channel: "red", pitch: 5 }], { pano: 128 }), pass: X.flightValues(geo100.pass, new Map([[5, eye5]]), [{ channel: "luma", pitch: 5 }, { channel: "red", pitch: 5 }], { pano: 128 }) };
    const sub = [{ pitch: 5, channel: "red", polarity: "off" }, { pitch: 5, channel: "luma", polarity: "both" }, { pitch: 5, channel: "red", polarity: "both" }];
    const g = X.runGrid({ values, eyes: eyes5, units, speed: 100, cells: sub });
    ok("a subset of cells: the result is in the order given (red OFF, luma, red), with the ids made when none were given", holds(() => g.cells.map((c) => c.id).join() === "red-p5-off,luma-p5-both,red-p5-both" && g.cells.length === 3 && Object.keys(g.eyes).join() === "5"));
    ok("a cell in a group of cells that share frames reads as it does alone: red OFF in the group (with red 'both') equals red OFF run by itself, and the group's cells equal the full grid's", holds(() => { const solo = X.runGrid({ values, eyes: eyes5, units, speed: 100, cells: [sub[0]] }); return deepEq(solo.cells[0], g.cells[0]) && deepEq(g.cells[0].variants, cellOf("red", 5, "off").variants) && deepEq(g.cells[1].variants, cellOf("luma", 5, "both").variants) && deepEq(g.cells[2].variants, cellOf("red", 5, "both").variants); }));
    ok("the square is run whatever the cells", holds(() => deepEq(g.square, r.square)));
    ok("values missing for a cell are refused by name: the flight and the channel and pitch", holds(() => throwsWith(() => X.runGrid({ values, eyes: eyes5, units, speed: 100, cells: [{ pitch: 5, channel: "blue", polarity: "both" }] }), /no loom values for blue at pitch 5/) && throwsWith(() => X.runGrid({ values: { loom: values.loom, pass: {} }, eyes: eyes5, units, speed: 100, cells: [sub[1]] }), /no pass values for luma at pitch 5/)));
    ok("a pitch with no eye is an error, not a quiet reading", holds(() => throwsWith(() => X.runGrid({ values, eyes: new Map(), units, speed: 100, cells: [sub[1]] }), /./)));
    const w0 = performance.now(), r1 = X.runRegistered({ speed: 100, pano: 128, cells: [{ pitch: 5, channel: "luma", polarity: "both" }], units: units.slice(0, 10) }), wall = (performance.now() - w0) / 1000;
    ok("runRegistered measures its own seconds: between half the wall clock around the call and the wall clock itself (so it is in seconds, not milliseconds, and counts the whole run)", holds(() => r1.seconds <= wall + 0.01 && r1.seconds >= wall * 0.5 && r1.seconds > 0));
    ok("runRegistered takes cells and units: one cell, ten units -> 1 cell, 10 units, one eye (the pitch it needs)", holds(() => r1.cells.length === 1 && r1.units === 10 && Object.keys(r1.eyes).join() === "5" && r1.speed === 100));
    ok("a ball at another speed is another flight: the registered default speed makes 157 frames (the 100 cm/s flight fewer)", holds(() => B.stimulus("loom", { speed: X.OPTICS_DEFAULTS.speed }).length === 157 && NFR < 157));
}

// ============================================================================================================================================
sec("5. STAGE 3'S IDENTITY (at 100 cm/s, pano 512, the key source)");
const R100 = X.runRegistered({ speed: 100 });
{
    const ex = L.runExperiment({ eye: eye5, units, values: { loom: L.keyValues(eye5, geo100.loom, { pano: 512 }), pass: L.keyValues(eye5, geo100.pass, { pano: 512 }) }, variants: ["mosaic", "smooth"], speed: 100 });
    const cell = R100.cells.find((c) => c.id === "luma-p5-both");
    for (const k of ["mosaic", "smooth"]) for (const f of ["loom", "recede", "pass"]) ok(`the grid's luma, pitch 5, both, ${k} ${f} equals flyEyeLattice's runExperiment reading, field for field`, holds(() => deepEq(ex.variants[k][f], cell.variants[k][f])));
    ok("the paper's square at 'both' equals stage 3's baseline", holds(() => deepEq(ex.baseline, R100.square.both)));
    ok("the 512 panorama is the default: the pano-128 run is a different run from this one (some reading differs)", holds(() => !deepEq(R128.cells, R100.cells)));
    // THE READINGS OF THE 100 cm/s FLIGHT AS THE TOOL GAVE THEM when it was first run (pinned: the model, the bridge and the eye are fixed). `mosaic spikes/first frame/N_act peak` then `smooth ...`; RECEDE and PASS 0 in every cell.
    const PIN = { "luma-p3-both": "40/46/8 40/46/10", "luma-p4.15-both": "40/46/8 40/46/10", "luma-p5-both": "40/46/7 40/46/9", "luma-p6.5-both": "40/46/8 40/46/10", "luma-p8-both": "40/46/9 40/46/10", "green-p5-both": "40/46/8 40/46/10", "blue-p5-both": "40/46/8 45/45/10", "red-p5-both": "30/46/3 40/46/6", "luma-p5-off": "40/46/7 40/46/9", "luma-p5-on": "0/null/0 0/null/0", "red-p5-off": "25/46/3 40/46/6", "red-p5-on": "0/null/0 0/null/0" };
    const str = (c) => ["mosaic", "smooth"].map((k) => { const x = c.variants[k].loom; return `${x.spikes}/${x.firstFrame}/${x.nActMax}`; }).join(" ");
    for (const c of R100.cells) ok(`the 100 cm/s reading of ${c.id}: ${PIN[c.id]} (spikes / first frame / N_act peak, mosaic then smooth), RECEDE and PASS silent`, holds(() => str(c) === PIN[c.id] && X.VARIANTS.every((k) => c.variants[k].recede.spikes === 0 && c.variants[k].pass.spikes === 0)));
    ok("the paper's square at 100 cm/s: both 20 spikes first frame 28 peak 2, OFF the same, ON 0", holds(() => { const q = R100.square; return q.both.spikes === 20 && q.both.firstFrame === 28 && q.both.nActMax === 2 && deepEq(q.off, q.both) && q.on.spikes === 0 && q.on.nActMax === 0; }));
    for (const c of R100.cells) for (const k of X.VARIANTS) { const x = c.variants[k].loom; say(`${c.id} ${k}: LOOM ${x.spikes} spikes, first frame ${x.firstFrame}, N_act peak ${x.nActMax}`); }
    say(`the 100 cm/s grid took ${R100.seconds.toFixed(1)} s (pano 512); at pano 128 ${R128.seconds.toFixed(1)} s`);
}

// ============================================================================================================================================
sec("5b. ADDED AFTER THE READ (register 13.2): THE CONTROLS");
const CTL = X.runControls({ speed: 100, pano: 128 });
{
    const NFR = geo100.loom.length, byHandRead = (fr, th, pol) => B.readRun(M.runLattice(fr, units, { params: { polarity: pol } }), th);
    ok("runControls: brightSquare, ballVsSky and jitter; its options reach the three (one pitch, one offset, one theta -> 1 jitter row, 1 ball row)", holds(() => { const q = X.runControls({ speed: 300, pano: 128, pitches: [8], offsets: [0], thetas: [30] }); return Object.keys(CTL).join() === "brightSquare,ballVsSky,jitter" && q.ballVsSky.length === 1 && q.jitter.length === 1 && q.jitter[0].pitch === 8 && q.jitter[0].nCells === 301; }));
    // the bright square
    const sqB = M.loomingSquare({ rv: B.STIM.r / 100, dark: false });
    ok("brightSquareControl: both, OFF only and ON only (in that order) equal the model run by hand on M.loomingSquare({ dark: false }) at r/v 15 ms", holds(() => Object.keys(CTL.brightSquare).join() === "both,off,on" && ["both", "off", "on"].every((p) => deepEq(CTL.brightSquare[p], byHandRead(sqB.frames, sqB.theta, p)))));
    ok("the reversed square is the dark square's mirror in the model: ON only fires and OFF only is silent (the dark square: OFF fires, ON silent), 'both' is ON only; the dark one's readings are the grid's", holds(() => { const b = CTL.brightSquare; return b.on.spikes > 0 && b.off.spikes === 0 && b.off.nActMax === 0 && deepEq(b.both, b.on) && R128.square.off.spikes > 0 && R128.square.on.spikes === 0 && b.both.spikes === R128.square.both.spikes; }));
    ok("brightSquareControl's default speed is 30: the registered square reversed, 50 spikes first frame 91 peak 6 for 'both' and ON only, OFF only silent (the dark square's numbers, mirrored)", holds(() => { const b = X.brightSquareControl({ units }); return b.both.spikes === 50 && b.both.firstFrame === 91 && b.both.nActMax === 6 && deepEq(b.on, b.both) && b.off.spikes === 0; }));
    // the ball against the sky
    const bs = CTL.ballVsSky, rowsL = geo100.loom;
    ok("ballVsSky: five rows (the thetas 10, 20, 40, 60, 80), each with the frame, the ball's angle at it and the four channels' ball, brighter and darker counts; brighter + darker = ball", holds(() => bs.length === 5 && bs.every((x) => ["theta", "frame", "luma", "green", "blue", "red"].every((k) => k in x) && ["luma", "green", "blue", "red"].every((ch) => x[ch].ball === x[ch].brighter + x[ch].darker)) && X.BALL_THETAS.join() === "10,20,40,60,80" && Object.isFrozen(X.BALL_THETAS)));
    ok("ballVsSky picks the LAST frame whose ball is no larger than each theta: the angle is the flight's at that frame, at most the target, and the next frame's is larger", holds(() => bs.every((x, i) => { const t = X.BALL_THETAS[i]; return x.theta === rowsL[x.frame].theta && x.theta <= t && (x.frame === rowsL.length - 1 || rowsL[x.frame + 1].theta > t); }) && bs.every((x, i) => i === 0 || x.frame >= bs[i - 1].frame)));
    // by hand: one ray a pixel (ss 1), the counts at the 20 degree row
    const hand20 = (() => {
        const x = bs[1], sc = B.sceneOf(P0, rowsL[x.frame]), W = 128, H = 64, sky = { red: SKY[0], green: SKY[1], blue: SKY[2], luma: V.lumaOf(...SKY) }, c = { red: [0, 0], green: [0, 0], blue: [0, 0], luma: [0, 0] };
        for (let r = 0; r < H; r++) for (let q = 0; q < W; q++) {
            const dd = F.dirOf(-180 + (q + 0.5) * (360 / W), 90 - (r + 0.5) * (180 / H)), col = V.radianceAlong(sc, P0.eye, V.toWorld(P0, dd)), v = { red: col[0], green: col[1], blue: col[2], luma: V.lumaOf(col[0], col[1], col[2]) };
            for (const ch of ["red", "green", "blue", "luma"]) { const d = v[ch] - sky[ch]; if (Math.abs(d) > 1e-9) c[ch][d > 0 ? 0 : 1]++; }
        }
        return c;
    })();
    ok("ballVsSky at the 20 degree row against a hand count (one ray a pixel through radianceAlong): brighter and darker, every channel", holds(() => ["red", "green", "blue", "luma"].every((ch) => bs[1][ch].brighter === hand20[ch][0] && bs[1][ch].darker === hand20[ch][1]) && bs[1].red.ball > 0));
    ok("the ball is never brighter than the sky in green, blue or luma (every ball pixel is darker, the same pixels in all three); in red some pixels are brighter, and fewer than are darker", holds(() => bs.every((x) => x.green.brighter === 0 && x.blue.brighter === 0 && x.luma.brighter === 0 && x.green.ball === x.blue.ball && x.blue.ball === x.luma.ball && x.green.ball > 0 && x.red.brighter > 0 && x.red.brighter < x.red.darker)));
    ok("ballVsSky defaults: speed 30 and pano 512; the 40 degree row of the registered flight is frame 149 (39.7 degrees) with red 228 brighter and 2294 darker, green 0 and 2522", holds(() => { const q = X.ballVsSky({ thetas: [40] })[0]; return q.frame === 149 && near(q.theta, 39.7, 0.05) && q.red.brighter === 228 && q.red.darker === 2294 && q.green.brighter === 0 && q.green.darker === 2522 && q.luma.darker === 2522; }));
    // the lattice jitter
    const jt = CTL.jitter;
    ok("latticeJitter: 15 rows, pitch-major (4.15, 5, 6.5) and offset-minor (-1, -0.5, 0, 0.5, 1), each with the eye's cell count and the mosaic and smooth readings of the right number of frames; the defaults are frozen", holds(() => jt.length === 15 && jt.map((x) => `${x.pitch}/${x.offsetDeg}`).join() === [4.15, 5, 6.5].flatMap((p) => [-1, -0.5, 0, 0.5, 1].map((o) => `${p}/${o}`)).join() && jt.every((x) => x.nCells === { 4.15: 1099, 5: 757, 6.5: 439 }[x.pitch] && x.mosaic.frames === NFR && x.smooth.frames === NFR) && X.JITTER.pitches.join() === "4.15,5,6.5" && X.JITTER.offsetsDeg.join() === "-1,-0.5,0,0.5,1" && Object.isFrozen(X.JITTER) && Object.isFrozen(X.JITTER.pitches) && Object.isFrozen(X.JITTER.offsetsDeg)));
    ok("the offset-0 rows ARE the grid's luma LOOM readings at that pitch (mosaic and smooth), pitches 4.15, 5 and 6.5: the jitter is the grid with the axis moved", holds(() => [4.15, 5, 6.5].every((p) => { const c = R128.cells.find((q) => q.id === `luma-p${p}-both`), j = jt.find((x) => x.pitch === p && x.offsetDeg === 0); return deepEq(j.mosaic, c.variants.mosaic.loom) && deepEq(j.smooth, c.variants.smooth.loom); })));
    ok("a moved axis is a moved eye, by hand: pitch 5 with the axis at +1 and at -1 degrees of azimuth, the luma LOOM, mosaic and smooth, equal the control's rows", holds(() => [1, -1].every((off) => {
        const eye = F.makeEye({ pitchDeg: 5, axisAzDeg: 60 + off }), vals = geo100.loom.map((row) => F.eyeView(X.panoramasFromScene(B.sceneOf(P0, row), P0, { width: 128, height: 64, ss: 2 }).luma, eye)), th = geo100.loom.map((r) => r.theta), j = jt.find((x) => x.pitch === 5 && x.offsetDeg === off);
        return ["mosaic", "smooth"].every((k) => { const map = B.makeFrameMap(eye, k); return deepEq(j[k], byHandRead(vals.map((v) => B.eyeFrame(map, v)), th, "both")); });
    })));
    ok("the offset reaches the eye: some moved axis gives a different reading from offset 0 at the same pitch (the smooth variant at -1 and -0.5 degrees here)", holds(() => jt.some((x) => x.offsetDeg !== 0 && !deepEq(x.smooth, jt.find((y) => y.pitch === x.pitch && y.offsetDeg === 0).smooth))));
    ok("latticeJitter honours its options: pitches [8] and offsets [0, 2] give two rows in that order; its default speed is 30 (157 frames) and default pano 512", holds(() => { const q = X.latticeJitter({ speed: 300, pano: 128, pitches: [8], offsets: [0, 2] }); return q.length === 2 && q[0].offsetDeg === 0 && q[1].offsetDeg === 2 && q[0].pitch === 8 && q[0].mosaic.frames === 17; }));
    // the lines and the json
    const cl = X.controlLines(CTL);
    ok("controlLines: 21 lines (1 reversed square, 5 ball against the sky, 15 jitter), each with the tag and the word control; the axis offsets read -1, -0.5, 0, +0.5, +1", holds(() => cl.length === 21 && cl.every((l) => l.startsWith("[flyEyeOptics] control, ")) && cl[0].includes("paper's square reversed") && cl[0].includes("ON only 20 spikes") && cl[1].includes("brighter / darker than the sky") && cl[1].includes("red ") && cl[6].includes("lattice jitter, luma pitch 4.15 (1099 cells), the axis -1 degrees") && cl[8].includes("the axis 0 degrees") && cl[9].includes("the axis +0.5 degrees") && cl[20].includes("pitch 6.5 (439 cells), the axis +1 degrees")));
    ok("controlLines, exact text (added after the first sweep): the reversed square's line, the 18.9 degree ball line (the angle to one decimal; the channels luma, green, blue, red; brighter then darker) and the jitter line of pitch 5 at +0.5 degrees", holds(() => cl[0] === "[flyEyeOptics] control, the paper's square reversed (bright on a dark ground): both 20 spikes (first frame 28, ball 72.6 degrees), OFF only 0 spikes (first frame none, ball none degrees), ON only 20 spikes (first frame 28, ball 72.6 degrees)" && cl[2] === "[flyEyeOptics] control, the ball against the sky at 18.9 degrees (frame 40), pixels brighter / darker than the sky: luma 0 / 36, green 0 / 36, blue 0 / 36, red 7 / 29" && cl[14] === "[flyEyeOptics] control, lattice jitter, luma pitch 5 (757 cells), the axis +0.5 degrees: mosaic LOOM 40 spikes (first frame 46, ball 57.5 degrees), smooth LOOM 40 spikes (first frame 46, ball 57.5 degrees)"));
    for (const x of jt) say(`jitter at 100 cm/s: pitch ${x.pitch}, axis ${x.offsetDeg}: mosaic ${x.mosaic.spikes}/${x.mosaic.firstFrame}, smooth ${x.smooth.spikes}/${x.smooth.firstFrame}`);
}

// ============================================================================================================================================
sec("6. THE FORECASTS");
const rd = (spikes, ff = null, th = null, nAct = 0) => ({ spikes, firstT: ff === null ? null : ff * 0.01, firstFrame: ff, firstTheta: ff === null ? null : (th ?? 50 + ff * 0.1), nActMax: nAct, nActMaxFrame: ff ?? -1, frames: 157 });
const vr = (loomM, loomS) => ({ mosaic: { loom: loomM, recede: rd(0), pass: rd(0) }, smooth: { loom: loomS, recede: rd(0), pass: rd(0) } });
const NC = { 3: 2095, 4.15: 1099, 5: 757, 6.5: 439, 8: 301 };
const mkCell = (channel, pitch, polarity, loomM, loomS) => ({ id: X.cellId({ channel, pitch, polarity }), pitch, channel, polarity, nCells: NC[pitch], variants: vr(loomM, loomS) });
const base = () => ({
    speed: 30, units: 57, seconds: 100, eyes: { 3: 2095, 4.15: 1099, 5: 757, 6.5: 439, 8: 301 }, cells: [
        mkCell("luma", 3, "both", rd(90, 151, null, 11), rd(90, 150)), mkCell("luma", 4.15, "both", rd(90, 153), rd(90, 150)), mkCell("luma", 5, "both", rd(90, 152), rd(90, 150)), mkCell("luma", 6.5, "both", rd(90, 153), rd(90, 150)), mkCell("luma", 8, "both", rd(90, 156), rd(90, 150)),
        mkCell("green", 5, "both", rd(90, 152), rd(90, 150)), mkCell("blue", 5, "both", rd(90, 153), rd(90, 151)), mkCell("red", 5, "both", rd(80, 152), rd(85, 151)),
        mkCell("luma", 5, "off", rd(90, 153), rd(90, 150)), mkCell("luma", 5, "on", rd(0), rd(0)), mkCell("red", 5, "off", rd(70, 153), rd(80, 151)), mkCell("red", 5, "on", rd(1, 160), rd(60, 152)),
    ], square: { both: rd(50, 57, null, 6), off: rd(50, 57), on: rd(0) },
});
const grade = (r) => Object.fromEntries(X.forecastRows(r).map((q) => [q.id, q]));
const edit = (fn) => { const r = clone(base()); fn(r); return grade(r); };
const cell = (r, channel, pitch, pol = "both") => X.cellOf(r, channel, pitch, pol);
const IDS = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "C1", "C2", "C3", "C4", "C5", "O1", "O2", "O3", "O4", "O5", "X1", "X2"];
{
    const g0 = grade(base());
    ok("the forecasts are P1 to P8, C1 to C5, O1 to O5, X1 and X2, in that order, each with a held (true, false or null) and a text", holds(() => X.forecastRows(base()).map((q) => q.id).join() === IDS.join() && X.forecastRows(base()).every((q) => (q.held === true || q.held === false || q.held === null) && typeof q.text === "string" && q.text.length > 10)));
    ok("on the hand-made result built to hold, every forecast but X2 holds; X2 is the gate's (n/a)", holds(() => IDS.filter((id) => id !== "X2").every((id) => g0[id].held === true) && g0.X2.held === null && /gate/.test(g0.X2.text)));
    ok("P1: 1090 and 1110 hold, 1089 and 1111 miss; the text carries the count", holds(() => [1089, 1090, 1110, 1111].map((c) => edit((r) => { r.eyes["4.15"] = c; }).P1.held).join() === "false,true,true,false" && edit((r) => { r.eyes["4.15"] = 1099; }).P1.text.includes("1099")));
    ok("P2: each of the four numbers (90 and 152, 90 and 150) must be exactly stage 3's; one off in any misses", holds(() => {
        const t = (k, field, v) => edit((r) => { const x = cell(r, "luma", 5).variants[k].loom; x[field] = v; }).P2.held;
        return t("mosaic", "spikes", 91) === false && t("mosaic", "spikes", 89) === false && t("mosaic", "firstFrame", 151) === false && t("mosaic", "firstFrame", 153) === false && t("smooth", "spikes", 91) === false && t("smooth", "firstFrame", 149) === false && t("smooth", "firstFrame", 151) === false;
    }));
    ok("P3: at 4.15 degrees LOOM must fire AND RECEDE and PASS be silent in BOTH variants; each of the six conditions broken in turn misses", holds(() => ["mosaic", "smooth"].every((k) => edit((r) => { cell(r, "luma", 4.15).variants[k].loom = rd(0); }).P3.held === false && edit((r) => { cell(r, "luma", 4.15).variants[k].recede = rd(1, 100); }).P3.held === false && edit((r) => { cell(r, "luma", 4.15).variants[k].pass = rd(1, 100); }).P3.held === false)));
    ok("P3 reads the 4.15 cell, not the 5: breaking pitch 5's RECEDE leaves P3 held", holds(() => edit((r) => { cell(r, "luma", 5).variants.mosaic.recede = rd(5, 100); }).P3.held === true));
    ok("P4 (smooth LOOM, 4.15 against 5): a difference of 1 holds, 2 misses, in both directions; no first spike at 4.15 misses", holds(() => [148, 149, 150, 151, 152].map((f) => edit((r) => { cell(r, "luma", 4.15).variants.smooth.loom = rd(90, f); }).P4.held).join() === "false,true,true,true,false" && edit((r) => { cell(r, "luma", 4.15).variants.smooth.loom = rd(0); }).P4.held === false));
    ok("P4 reads the smooth variant, P5 the mosaic: moving the mosaic by 2 leaves P4 held, moving the smooth by 2 leaves P5 held", holds(() => edit((r) => { cell(r, "luma", 4.15).variants.mosaic.loom = rd(90, 154); }).P4.held === true && edit((r) => { cell(r, "luma", 4.15).variants.smooth.loom = rd(90, 152); }).P5.held === true));
    ok("P5 (mosaic LOOM, 4.15 against 5): 2 holds, 3 misses, in both directions; no first spike misses", holds(() => [149, 150, 152, 154, 155].map((f) => edit((r) => { cell(r, "luma", 4.15).variants.mosaic.loom = rd(90, f); }).P5.held).join() === "false,true,true,true,false" && edit((r) => { cell(r, "luma", 4.15).variants.mosaic.loom = rd(0); }).P5.held === false));
    ok("P5 compares with the measured pitch-5 frame, not with 152: move the pitch-5 mosaic frame to 160 and the 4.15 frame of 153 misses, 159 holds", holds(() => edit((r) => { cell(r, "luma", 5).variants.mosaic.loom = rd(90, 160); }).P5.held === false && edit((r) => { cell(r, "luma", 5).variants.mosaic.loom = rd(90, 160); cell(r, "luma", 4.15).variants.mosaic.loom = rd(90, 159); }).P5.held === true));
    ok("P6: the mosaic-smooth gap at pitch 3 must be STRICTLY smaller than at pitch 8 (1 against 6 holds; 6 against 6 misses; 7 against 6 misses); a gap with no first spike misses", holds(() => {
        const t = (m3, m8) => edit((r) => { cell(r, "luma", 3).variants.mosaic.loom = m3 === null ? rd(0) : rd(90, m3); cell(r, "luma", 8).variants.mosaic.loom = m8 === null ? rd(0) : rd(90, m8); }).P6.held;
        return t(151, 156) === true && t(156, 156) === false && t(157, 156) === false && t(150, 156) === true && t(null, 156) === false && t(151, null) === false && t(149, 156) === true;
    }));
    ok("P6 reads the smooth variant's frames too: at pitch 3 the smooth moved to 156 (gap 5, under 6) holds and to 157 (gap 6) misses; at pitch 8 the smooth moved to 157 (gap 1, not under pitch 3's 1) misses and to 144 (gap 12) holds", holds(() => edit((r) => { cell(r, "luma", 3).variants.smooth.loom = rd(90, 156); }).P6.held === true && edit((r) => { cell(r, "luma", 3).variants.smooth.loom = rd(90, 157); }).P6.held === false && edit((r) => { cell(r, "luma", 8).variants.smooth.loom = rd(90, 157); }).P6.held === false && edit((r) => { cell(r, "luma", 8).variants.smooth.loom = rd(90, 144); }).P6.held === true));
    ok("P7 (pitch 8, smooth): LOOM silent, RECEDE or PASS firing each miss; the mosaic's readings do not enter", holds(() => edit((r) => { cell(r, "luma", 8).variants.smooth.loom = rd(0); }).P7.held === false && edit((r) => { cell(r, "luma", 8).variants.smooth.recede = rd(1, 9); }).P7.held === false && edit((r) => { cell(r, "luma", 8).variants.smooth.pass = rd(1, 9); }).P7.held === false && edit((r) => { cell(r, "luma", 8).variants.mosaic.loom = rd(0); cell(r, "luma", 8).variants.mosaic.pass = rd(3, 9); }).P7.held === true));
    ok("P8 (pitch 8, mosaic): the same three misses; the smooth's readings do not enter", holds(() => edit((r) => { cell(r, "luma", 8).variants.mosaic.loom = rd(0); }).P8.held === false && edit((r) => { cell(r, "luma", 8).variants.mosaic.recede = rd(1, 9); }).P8.held === false && edit((r) => { cell(r, "luma", 8).variants.mosaic.pass = rd(1, 9); }).P8.held === false && edit((r) => { cell(r, "luma", 8).variants.smooth.loom = rd(0); cell(r, "luma", 8).variants.smooth.pass = rd(3, 9); }).P8.held === true));
    ok("P7 and P8 read pitch 8 only: breaking pitch 6.5 changes neither", holds(() => { const g = edit((r) => { cell(r, "luma", 6.5).variants.mosaic.loom = rd(0); cell(r, "luma", 6.5).variants.smooth.recede = rd(4, 9); }); return g.P7.held === true && g.P8.held === true; }));
    ok("C1: green AND blue, in BOTH variants, LOOM firing and RECEDE and PASS silent; each of the 12 conditions broken in turn misses", holds(() => ["green", "blue"].every((ch) => ["mosaic", "smooth"].every((k) => edit((r) => { cell(r, ch, 5).variants[k].loom = rd(0); }).C1.held === false && edit((r) => { cell(r, ch, 5).variants[k].recede = rd(2, 9); }).C1.held === false && edit((r) => { cell(r, ch, 5).variants[k].pass = rd(2, 9); }).C1.held === false))));
    ok("C2: green and blue first frames within 1 of luma's, in both variants (1 holds, 2 misses, each of the four); a channel with no first spike misses", holds(() => ["green", "blue"].every((ch) => ["mosaic", "smooth"].every((k) => { const l = cell(base(), "luma", 5).variants[k].loom.firstFrame; return [l - 2, l - 1, l + 1, l + 2].map((f) => edit((r) => { cell(r, ch, 5).variants[k].loom = rd(90, f); }).C2.held).join() === "false,true,true,false" && edit((r) => { cell(r, ch, 5).variants[k].loom = rd(0); }).C2.held === false; }))));
    ok("C2 compares with luma's measured frame: move luma's smooth frame to 160 and green's 150 misses", holds(() => edit((r) => { cell(r, "luma", 5).variants.smooth.loom = rd(90, 160); }).C2.held === false));
    ok("C3: red LOOM must fire in BOTH variants; either silent misses", holds(() => edit((r) => { cell(r, "red", 5).variants.mosaic.loom = rd(0); }).C3.held === false && edit((r) => { cell(r, "red", 5).variants.smooth.loom = rd(0); }).C3.held === false && edit((r) => { cell(r, "red", 5).variants.mosaic.loom = rd(1, 100); }).C3.held === true));
    ok("C4: red RECEDE and PASS silent in both variants; each of the four misses", holds(() => ["mosaic", "smooth"].every((k) => edit((r) => { cell(r, "red", 5).variants[k].recede = rd(1, 9); }).C4.held === false && edit((r) => { cell(r, "red", 5).variants[k].pass = rd(1, 9); }).C4.held === false)));
    ok("C5 (red, smooth LOOM against luma's): 2 holds, 3 misses, in both directions; no first spike misses; the mosaic does not enter", holds(() => [147, 148, 152, 153].map((f) => edit((r) => { cell(r, "red", 5).variants.smooth.loom = rd(90, f); }).C5.held).join() === "false,true,true,false" && edit((r) => { cell(r, "red", 5).variants.smooth.loom = rd(0); }).C5.held === false && edit((r) => { cell(r, "red", 5).variants.mosaic.loom = rd(0); }).C5.held === true));
    ok("O1: luma OFF-only LOOM fires in BOTH variants; either silent misses", holds(() => edit((r) => { cell(r, "luma", 5, "off").variants.mosaic.loom = rd(0); }).O1.held === false && edit((r) => { cell(r, "luma", 5, "off").variants.smooth.loom = rd(0); }).O1.held === false));
    ok("O2: luma ON-only LOOM silent in BOTH variants; either firing (one spike is firing) misses", holds(() => edit((r) => { cell(r, "luma", 5, "on").variants.mosaic.loom = rd(1, 100); }).O2.held === false && edit((r) => { cell(r, "luma", 5, "on").variants.smooth.loom = rd(1, 100); }).O2.held === false));
    ok("O3 (OFF-only against 'both', both variants): 2 holds, 3 misses, both directions, each variant; no first spike misses", holds(() => ["mosaic", "smooth"].every((k) => { const l = cell(base(), "luma", 5).variants[k].loom.firstFrame; return [l - 3, l - 2, l + 2, l + 3].map((f) => edit((r) => { cell(r, "luma", 5, "off").variants[k].loom = rd(90, f); }).O3.held).join() === "false,true,true,false" && edit((r) => { cell(r, "luma", 5, "off").variants[k].loom = rd(0); }).O3.held === false; })));
    ok("O4: red, SMOOTH only: OFF-only and ON-only must both fire; either silent misses; the mosaic's readings do not enter", holds(() => edit((r) => { cell(r, "red", 5, "off").variants.smooth.loom = rd(0); }).O4.held === false && edit((r) => { cell(r, "red", 5, "on").variants.smooth.loom = rd(0); }).O4.held === false && edit((r) => { cell(r, "red", 5, "off").variants.mosaic.loom = rd(0); cell(r, "red", 5, "on").variants.mosaic.loom = rd(0); }).O4.held === true));
    ok("O5: the paper's square, OFF-only fires AND ON-only silent; OFF silent misses, ON firing misses", holds(() => edit((r) => { r.square.off = rd(0); }).O5.held === false && edit((r) => { r.square.on = rd(1, 50); }).O5.held === false && edit((r) => { r.square.both = rd(0); }).O5.held === true));
    ok("X1: 600 s holds, 600.1 misses, the text carries the seconds; no time measured is n/a", holds(() => [100, 600, 600.1, 900].map((s) => edit((r) => { r.seconds = s; }).X1.held).join() === "true,true,false,false" && edit((r) => { r.seconds = 123.4; }).X1.text.includes("123.4") && edit((r) => { delete r.seconds; }).X1.held === null));
    // a cell that is not in the result -> the forecasts that need it are not graded (null), the others keep their verdict
    const NEEDS = { "luma-p3-both": ["P6"], "luma-p4.15-both": ["P3", "P4", "P5"], "luma-p5-both": ["P2", "P4", "P5", "C2", "C5", "O3"], "luma-p6.5-both": [], "luma-p8-both": ["P6", "P7", "P8"], "green-p5-both": ["C1", "C2"], "blue-p5-both": ["C1", "C2"], "red-p5-both": ["C3", "C4", "C5"], "luma-p5-off": ["O1", "O3"], "luma-p5-on": ["O2"], "red-p5-off": ["O4"], "red-p5-on": ["O4"] };
    for (const c of X.gridCells()) ok(`without the ${c.id} cell the forecasts that need it are n/a (${NEEDS[c.id].join(" ") || "none"}), and every other forecast keeps its verdict`, holds(() => { const gr = edit((r) => { r.cells = r.cells.filter((q) => q.id !== c.id); }); return IDS.every((id) => (NEEDS[c.id].includes(id) ? gr[id].held === null && /not graded/.test(gr[id].text) : gr[id].held === g0[id].held)); }));
    ok("without the 4.15 eye P1 is n/a; without the square O5 is n/a; without the time X1 is n/a", holds(() => edit((r) => { delete r.eyes["4.15"]; }).P1.held === null && edit((r) => { delete r.square; }).O5.held === null && edit((r) => { r.square = { both: rd(1, 1) }; }).O5.held === null));
    // texts name what they read
    ok("the texts carry the readings: P2's text has the four numbers and stage 3's; C2's names the channel and variant of each difference; P6's the two gaps; O5's the square's spikes", holds(() => g0.P2.text.includes("90 spikes (first frame 152") && g0.P2.text.includes("first frame 150") && g0.P2.text.includes("stage 3") && g0.C2.text.includes("green mosaic 0") && g0.C2.text.includes("blue smooth 1") && g0.P6.text.includes("1 frames at pitch 3") && g0.P6.text.includes("6 frames at pitch 8") && g0.O5.text.includes("50 spikes") && g0.O5.text.includes("0 spikes")));
    ok("verdictOf: HELD, MISSED, n/a", holds(() => X.verdictOf({ held: true }) === "HELD" && X.verdictOf({ held: false }) === "MISSED" && X.verdictOf({ held: null }) === "n/a"));
    ok("cellOf finds a cell by channel, pitch and polarity (polarity defaulting to 'both') and returns null for one that is not there", holds(() => X.cellOf(base(), "red", 5, "on").id === "red-p5-on" && X.cellOf(base(), "red", 5).id === "red-p5-both" && X.cellOf(base(), "green", 5, "off") === null && X.cellOf(base(), "luma", 4) === null));
    // the report
    const rep = X.formatReport(base());
    ok("formatReport: 1 header, 24 runs (12 cells x 2 variants), 3 squares, 20 forecasts = 48 lines, each starting with the tag", holds(() => rep.length === 48 && rep.every((l) => l.startsWith("[flyEyeOptics] ")) && rep.filter((l) => / forecast /.test(l)).length === 20));
    ok("formatReport: the header names the pitches, the cell counts, the r/v (30 cm/s is 50 ms), the units and the seconds; a run line names channel, pitch, cell count, polarity and variant", holds(() => /pitch 3, 4\.15, 5, 6\.5, 8 degrees: 2095, 1099, 757, 439, 301 cells/.test(rep[0]) && rep[0].includes("50 ms (30 cm/s)") && rep[0].includes("57 right-side") && rep[0].includes("100.0 s") && rep[1].includes("luma pitch 3 (2095 cells) both mosaic: LOOM 90 spikes (first frame 151") && rep[24].includes("red pitch 5 (757 cells) on smooth")));
    ok("formatReport: the squares and the forecasts, each with its verdict word", holds(() => rep[25].includes("the paper's square, both: 50 spikes") && rep[26].includes("square, off") && rep[27].includes("square, on: 0 spikes") && rep.filter((l) => / forecast /.test(l)).every((l) => /: (HELD|MISSED|n\/a) -- /.test(l)) && rep[28].includes("forecast P1: HELD") && rep[47].includes("forecast X2: n/a")));
    ok("formatReport (added after the first sweep): a run line carries the LOOM's N_act peak (11 here, not the RECEDE's 0), the square's line its N_act peak (6, not its spikes), a run that did not fire says 'first frame none, ball none degrees', and the pitches are put in NUMERIC order (3, 4.15, 5, 10, not 10 first)", holds(() => rep[1].endsWith("N_act peak 11") && rep[25].endsWith("N_act peak 6") && rep.find((l) => l.includes("luma pitch 5 (757 cells) on mosaic")).includes("(first frame none, ball none degrees)") && X.formatReport({ ...base(), eyes: { 3: 2095, 10: 111, 5: 757, 4.15: 1099 } })[0].includes("pitch 3, 4.15, 5, 10 degrees: 2095, 1099, 757, 111 cells")));
    ok("formatReport with no seconds prints no time; an unfamiliar result with a missed forecast says MISSED", holds(() => { const r = base(); delete r.seconds; const q = X.formatReport(r); r.eyes["4.15"] = 5; return !/\d s$/.test(q[0]) && X.formatReport(r).some((l) => l.includes("forecast P1: MISSED")); }));
    const j = X.resultJson(base(), { name: "nm" });
    ok("resultJson: name, eye 'generic', speed, units, eyes, seconds, cells, square and the forecasts (id, verdict, text); no series, no panorama, no per-frame array anywhere", holds(() => Object.keys(j).join() === "name,eye,speed,units,eyes,seconds,cells,square,forecasts" && j.name === "nm" && j.eye === "generic" && j.cells.length === 12 && j.forecasts.length === 20 && j.forecasts.every((q) => Object.keys(q).join() === "id,verdict,text") && !/series|"data"|panorama/.test(JSON.stringify(j)) && j.forecasts[0].verdict === "HELD" && j.forecasts[19].verdict === "n/a"));
    ok("formatReport prints the controls after the forecasts when the result carries them (48 + 21 lines), none when it does not; resultJson adds `controls` last, and only then", holds(() => { const r = { ...base(), controls: CTL }, q = X.formatReport(r), cl = X.controlLines(CTL); return q.length === 69 && deepEq(q.slice(48), cl) && X.formatReport(base()).length === 48 && Object.keys(X.resultJson(r, { name: "z" })).pop() === "controls" && deepEq(X.resultJson(r, { name: "z" }).controls, CTL) && !("controls" in X.resultJson(base(), { name: "z" })); }));
}

// ============================================================================================================================================
sec("7. THE COMMAND");
{
    const none = run([]);
    ok("no arguments: says what it would do, ran nothing, exit 0", holds(() => none.status === 0 && /Nothing was run/.test(none.stdout) && /register section 13/.test(none.stdout)));
    const refuse = (args, re, what) => ok(`refused: ${what}`, holds(() => { const q = run(args); return q.status === 2 && re.test(q.stderr) && !/Nothing was run/.test(q.stdout); }));
    refuse(["--speed", "100"], /--out is needed/, "no --out");
    refuse(["--out", path.join(tmp, "r1"), "--name", "a b"], /--name a b/, "a name with a space");
    refuse(["--out", path.join(tmp, "r2"), "--speed", "2"], /--speed 2/, "--speed 2");
    refuse(["--out", path.join(tmp, "r3"), "--speed", "301"], /--speed 301/, "--speed 301");
    refuse(["--out", path.join(tmp, "r4"), "--pano", "129"], /even/, "--pano 129 (odd)");
    refuse(["--out", path.join(tmp, "r5"), "--pano", "100"], /--pano 100/, "--pano 100");
    refuse(["--sourse", "x", "--out", path.join(tmp, "r6")], /unknown option --sourse/, "an unknown option, by name");
    refuse(["--out"], /--out needs a value/, "--out with no value");
    ok("a refused run writes nothing (none of the refused --out directories exists)", holds(() => [1, 2, 3, 4, 5, 6].every((i) => !fs.existsSync(path.join(tmp, "r" + i)))));
    const o1 = path.join(tmp, "o1"), q = run(["--out", o1, "--name", "n1", "--speed", "100", "--pano", "128"]);
    ok("a run at 100 cm/s and pano 128: exit 0, n1-optics.json written, its last line says where", holds(() => q.status === 0 && fs.existsSync(path.join(o1, "n1-optics.json")) && q.stdout.trim().split("\n").pop() === `[flyEyeOptics] wrote n1-optics.json into ${o1}`));
    const J = JSON.parse(fs.readFileSync(path.join(o1, "n1-optics.json"), "utf8")), txt = fs.readFileSync(path.join(o1, "n1-optics.json"), "utf8");
    ok("the file: one line of json ending in a newline; the keys of resultJson; the name; eye generic; speed 100 (the option); units 57", holds(() => txt.endsWith("}\n") && txt.trim().split("\n").length === 1 && Object.keys(J).join() === "name,eye,speed,units,eyes,seconds,cells,square,forecasts,controls" && J.name === "n1" && J.eye === "generic" && J.speed === 100 && J.units === 57 && Number.isFinite(J.seconds)));
    ok("the file's cells, square and controls equal the in-process run at the same options (speed 100 and the option's pano 128), reading for reading", holds(() => deepEq(J.cells, R128.cells) && deepEq(J.square, R128.square) && deepEq(J.eyes, R128.eyes) && deepEq(J.controls, CTL)));
    ok("the pano option reached the run: the file differs from the 512 run (so --pano 128 was not ignored), and speed 100 reached it (157 frames would be the default)", holds(() => !deepEq(J.cells, R100.cells) && J.cells[0].variants.mosaic.loom.frames === geo100.loom.length));
    ok("the file holds the 20 forecasts, ids in order, each with a verdict and a text, and the verdicts are the ones its stdout prints", holds(() => J.forecasts.map((f) => f.id).join() === IDS.join() && J.forecasts.every((f) => /^(HELD|MISSED|n\/a)$/.test(f.verdict) && f.text.length > 10) && J.forecasts.every((f) => q.stdout.includes(`forecast ${f.id}: ${f.verdict} -- `))));
    ok("the stdout's report is formatReport's of the same result with its controls (the header and X1, which carry the seconds, aside): 48 lines of the grid, 21 of the controls and the 'wrote' line", holds(() => { const lines = q.stdout.trim().split("\n"), want = X.formatReport({ ...R128, controls: CTL }); return want.length === 69 && lines.length === 70 && lines.every((l, i) => i === 0 || i === lines.length - 1 || /forecast X1/.test(want[i]) || l === want[i]) && lines[1] === want[1] && lines[24] === want[24] && lines[48] === want[48] && lines[68] === want[68]; }));
    ok("the file holds no series and no panorama (aggregates only)", holds(() => !/series|"data"|panorama|Float/.test(txt)));
    const q2 = run(["--out", path.join(tmp, "a", "b", "c"), "--speed", "300", "--pano", "128"]);
    ok("the default name is 'optics' (optics-optics.json); a nested --out is created; at 300 cm/s every run is silent (0 spikes: structure only) and the command still exits 0", holds(() => q2.status === 0 && fs.existsSync(path.join(tmp, "a", "b", "c", "optics-optics.json")) && JSON.parse(fs.readFileSync(path.join(tmp, "a", "b", "c", "optics-optics.json"), "utf8")).cells.every((c) => X.VARIANTS.every((k) => X.FLIGHTS.every((f) => c.variants[k][f].spikes === 0)))));
    ok("the tool does nothing at import (this gate imported it: no files were written beside it, and the exit guard was not tripped)", holds(() => !fs.existsSync(path.join(HERE, "optics-optics.json")) && !finished));
    say(`the command at 100 cm/s and pano 128 took ${J.seconds.toFixed(1)} s inside the tool`);
}

// ============================================================================================================================================
sec("8. THE REAL RUN (register section 13: 30 cm/s, 157 frames, the whole grid; PRINTED, never asserted)");
{
    const r = X.runRegistered();
    ok("the registered experiment: 12 cells, 157 frames in every reading, 57 units, the speed 30, the square at three polarities", holds(() => r.cells.length === 12 && r.speed === 30 && r.units === 57 && r.cells.every((c) => X.VARIANTS.every((k) => X.FLIGHTS.every((f) => c.variants[k][f].frames === 157))) && ["both", "off", "on"].every((p) => r.square[p])));
    for (const l of X.formatReport(r)) say(l.replace(/^\[flyEyeOptics\] /, ""));
    const rows = X.forecastRows(r), tally = (v) => rows.filter((q) => X.verdictOf(q) === v).length;
    say(`forecasts graded on the registered run: ${tally("HELD")} held, ${tally("MISSED")} missed, ${tally("n/a")} n/a (X2 is below)`);
    const ctl = X.runControls();
    for (const l of X.controlLines(ctl)) say(l.replace(/^\[flyEyeOptics\] /, ""));
    ok("the controls of register 13.2 on the registered flight: the reversed square, five rows of the ball against the sky and fifteen of the lattice jitter, 157 frames in each jitter reading (printed above; the numbers are not asserted here)", holds(() => ctl.jitter.length === 15 && ctl.ballVsSky.length === 5 && ctl.jitter.every((x) => x.mosaic.frames === 157 && x.smooth.frames === 157) && ["both", "off", "on"].every((pp) => ctl.brightSquare[pp])));
    // THE READ OF RECORD (register 13.1 and 13.2), pinned on its NUMBERS (a forecast's verdict is computed afresh and printed above, not asserted): the tree, the eye, the bridge and the model are fixed, so a change here is a change in what a module computes
    const PIN = { "luma-p3-both": "90/151/11 90/150/11", "luma-p4.15-both": "70/152/11 90/150/11", "luma-p5-both": "90/152/10 90/150/11", "luma-p6.5-both": "65/151/11 90/150/11", "luma-p8-both": "65/151/11 90/150/11", "green-p5-both": "85/151/10 90/150/11", "blue-p5-both": "85/151/10 85/149/11", "red-p5-both": "65/152/8 70/151/10", "luma-p5-off": "90/152/10 90/150/11", "luma-p5-on": "0/null/0 0/null/0", "red-p5-off": "55/152/8 55/151/10", "red-p5-on": "0/null/0 0/null/0" };
    const str = (c) => ["mosaic", "smooth"].map((k) => { const x = c.variants[k].loom; return `${x.spikes}/${x.firstFrame}/${x.nActMax}`; }).join(" ");
    ok("the read of record (13.1), every cell's LOOM as spikes / first frame / N_act peak, mosaic then smooth: " + Object.entries(PIN).map(([k, v]) => `${k} ${v}`).join("; "), holds(() => r.cells.every((c) => str(c) === PIN[c.id])));
    ok("the read of record: every RECEDE and PASS of the 24 cell-variant runs is 0 spikes, and the paper's square is 50 / 91 / 6 for both and for OFF only, 0 for ON only", holds(() => r.cells.every((c) => X.VARIANTS.every((k) => c.variants[k].recede.spikes === 0 && c.variants[k].pass.spikes === 0)) && [r.square.both, r.square.off].every((q) => q.spikes === 50 && q.firstFrame === 91 && q.nActMax === 6) && r.square.on.spikes === 0 && r.eyes["4.15"] === 1099));
    const jpin = { "4.15": ["65/151 85/149", "65/151 90/150", "70/152 90/150", "70/152 90/150", "60/152 85/150"], "5": ["85/151 85/149", "85/151 90/150", "90/152 90/150", "90/152 90/150", "90/152 85/150"], "6.5": ["70/151 85/149", "70/151 90/150", "65/151 90/150", "65/151 85/150", "65/151 85/150"] };
    ok("the controls of record (13.2): the lattice jitter, mosaic and smooth LOOM as spikes / first frame, five axis offsets a pitch (-1, -0.5, 0, +0.5, +1): " + Object.entries(jpin).map(([k, v]) => `${k}: ${v.join(", ")}`).join("; "), holds(() => ctl.jitter.every((x, i) => `${x.mosaic.spikes}/${x.mosaic.firstFrame} ${x.smooth.spikes}/${x.smooth.firstFrame}` === jpin[String(x.pitch)][i % 5])));
    const bpin = [[106, 55, 101, 156], [134, 118, 476, 594], [149, 228, 2294, 2522], [153, 220, 4734, 4954], [155, 153, 7747, 7900]];
    ok("the controls of record (13.2): the ball against the sky, frame, red brighter, red darker and the darker pixels of green, blue and luma (none brighter): " + bpin.map((q) => q.join("/")).join(", "), holds(() => ctl.ballVsSky.every((x, i) => x.frame === bpin[i][0] && x.red.brighter === bpin[i][1] && x.red.darker === bpin[i][2] && ["green", "blue", "luma"].every((ch) => x[ch].brighter === 0 && x[ch].darker === bpin[i][3]))));
    ok("the controls of record (13.2): the paper's square reversed, 50 spikes first frame 91 for both and ON only, OFF only silent", holds(() => ctl.brightSquare.both.spikes === 50 && ctl.brightSquare.both.firstFrame === 91 && deepEq(ctl.brightSquare.on, ctl.brightSquare.both) && ctl.brightSquare.off.spikes === 0));
    ok("every forecast of section 13 was graded on the registered run and printed (X2 is the gate's own, printed in section 9)", holds(() => rows.length === 20 && rows.filter((q) => q.id !== "X2").every((q) => q.held === true || q.held === false)));
}

// ============================================================================================================================================
sec("9. THE GATE'S OWN COST");
const secs = (performance.now() - T_START) / 1000;
say(`forecast X2: ${secs <= 240 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 240 s (the section 9 line is the last the gate prints before its verdict)`);
ok("X2 is printed above and the gate's clock is a number (a verdict is not asserted: a missed cost forecast is printed, as in the sibling gates)", Number.isFinite(secs) && secs > 0);

// ADDED BEFORE THE BRANCH SHIPS (graveyard: a command nothing imports is an analysis record when it holds its registration), 2026-12-14.
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, the command's own header names the same section and commit, and it is frozen",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\b" + id + "\\b").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && fs.readFileSync(path.join(ENG, "tools/ship/flyEyeOptics.mjs"), "utf8").split("\n")[0].includes("section " + R.section), R.forecasts.filter((id) => !new RegExp("\\b" + id + "\\b").test(body)).join(" ") || "all present"); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); process.exitCode = 1; }
