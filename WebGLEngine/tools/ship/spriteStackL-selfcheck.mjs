#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackL-selfcheck.mjs -- Round L (sprite stacking): the pure half
//
// REGISTERED in docs/sprite-stacking.md section 15 (commit 438b9602a) before any of the files below existed. This gate runs in node on any machine, with no GPU, and holds
//   * the register itself: 22 rows (LA1-LA8, LB1-LB9, LH1-LH5), their probabilities, the hard rows, and that no row id of section 15 can be taken for a Round K row by the Round K gate's doc count;
//   * the pins of 15.1 (21 files, each by md5, each md5 written in the doc) and the pre-round record of the four table frames;
//   * render/spriteStackOverdraw.mjs (arm B: the knobs and their validation, the fragment shader text of each variant, the thinning of the instances, the quad-area arithmetic two ways, the cells, the
//     readings, LB1-LB9 at their bounds on made-up reads, the words), and THE READ: LB2 and LB3 are pure and are read here, once, on this gate's first complete run;
//   * the additive edit of render/spriteStackTableThree.js, when git can show the pre-round file (row LH2's second half).
// The GPU halves are tools/ship/spriteStackOvRun-selfcheck.mjs (arm B) and tools/ship/spriteStackLRun-selfcheck.mjs (arm A); the front door's panel logic is held below too.
//
// SABOTAGES of this half (14 applied against this gate, each restored md5-identical after it, logged here AFTER they were run; every one went red BY NAME): P1 thinInstances keeps k % step === 1 (2 red: the thinning row and
// the instancesOf agreement), P2 the closed-form quad area drops the tilt (1: the area row), P3 discardOff leaves the discard (1: the discard-line row), P4 an unknown option accepted (1: the knob-validation row), P5 LB6's bound
// loosened to 0.30 (1: LB6's bound row), P6 LB4's band widened to 2.5 (1: LB4's band row), P7 the reading threshold loosened (1: the readings row), P8 a cell dropped (2: the cells row and the mechanics-cells row), P9 the closed
// form scaled by 1.5 so the two areas disagree (1: LB2), P10 the instance count taken from N = 60 for every N (2: the instance-count row and LB2), P11 a pinned file touched, one comment character (1: the pins row), P13 an
// untouched Round K line of the table scene changed (1: the additive-edit row), P14 the pre-round record says one launch (1: the record row). ONE WENT 0 RED THE FIRST TIME, a finding mended in the gate: P12 (one registered
// probability in the doc changed from 40 to 41; the sum row's 0.05 tolerance hides a single point), so the gate now holds all 22 registered probabilities literally and compares each to the doc; P12 then went 1 red BY NAME.
// One anchor missed on its first try (P2's text) and was applied on the second; it is the same sabotage.
// SABOTAGES OF THE FRONT DOOR'S HALF, section 6 (17 more, P15 to P31, each restored md5-identical after it, logged AFTER they were run, every one red BY NAME and none 0 red): P15 the panel logic imports the ladder module
// under another path (1: the imports row), P16 a Round K module put back in the baseline (1: the baseline row), P17 the wall panel reads V3 for V4 (2: the measureWall row and the recount), P18 the wall's stack raster drawn
// at another yaw (1: the recount of the pictures), P19 the voxeliser panel's count taken from the hand model (1: the direct-call row), P20 the window 1281 wide (2: the panels row and the flicker plan row), P21 a panel id
// changed (1), P22 the flicker plan's exact range set to the walk-wide one (1), P23 the ladder band 0.25 to 0.3 (2: the literal-numbers row and LA7's bound), P24 LA8's bound strict instead of at most (2: all-hold and LA8's
// bound), P25 LA5's two adapters' records swapped (2: all-hold and LA5), P26 LA4's direct-call comparison dropped (1), P27 the page's canvas width 99 percent (1: the page row), P28 the ladder button's id changed (1: the ids
// row), P29 the panel logic reads `document` (1: the imports and no-DOM row), P30 LA6's blank case returns NOT READ instead of a miss (1), P31 LA7's upper bound 1 percent looser (1). A no-change control (the anchor replaced by
// itself) stayed green, so the sweep tool itself does not invent reds.
// Run: node tools/ship/spriteStackL-selfcheck.mjs      (exit 0 all pass, 1 on any fail)
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as THREE from "../../vendor/three/three.module.js";
import { voxelizeObject } from "../../ui/assetVoxelizer.js";
import { gateReport } from "./gateReport.mjs";
import { VIEWS, STACK_FRAG } from "../../render/spriteStack.mjs";
import * as TB from "../../render/spriteStackTable.mjs";
import * as OD from "../../render/spriteStackOverdraw.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const REPORT = gateReport("tools/ship/spriteStackL-selfcheck.mjs");
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const md5 = (f) => crypto.createHash("md5").update(fs.readFileSync(path.join(ENG, f))).digest("hex");
const byId = (rows) => Object.fromEntries(rows.map((r) => [r.id, r]));
const sec = (s) => console.log(`\n${s}`);
const throws = (fn) => { try { fn(); return false; } catch (e) { return true; } };

// ============================================================================================================================================
sec("1. THE REGISTER (docs/sprite-stacking.md section 15)");
const DOC = fs.readFileSync(path.join(ENG, "docs/sprite-stacking.md"), "utf8");
const at = DOC.indexOf("## 15. ROUND L REGISTER"), next = DOC.indexOf("\n## 16.", at), REG = DOC.slice(at, next < 0 ? undefined : next);
const REGROWS = [...REG.matchAll(/^\| (L[ABH]\d) \| (.*) \| (\d+) \|$/gm)].map((m) => ({ id: m[1], text: m[2], pct: +m[3] }));
{
    const ids = REGROWS.map((r) => r.id), want = [...Array(8)].map((_, i) => "LA" + (i + 1)).concat([...Array(9)].map((_, i) => "LB" + (i + 1)), [...Array(5)].map((_, i) => "LH" + (i + 1)));
    ok("section 15 is in the doc and has exactly the 22 registered row ids, once each, in order", at >= 0 && ids.join() === want.join(), `${ids.length} rows`);
    const sum = REGROWS.reduce((a, r) => a + r.pct / 100, 0);
    ok("the probabilities of the 22 rows are all between 1 and 99 and sum to the registered expectation of 15.4 (to 0.05)", REGROWS.every((r) => r.pct >= 1 && r.pct <= 99) && Math.abs(sum - 15.4) <= 0.05, `${sum.toFixed(2)} of 22`);
    const FROZEN = { LA1: 92, LA2: 80, LA3: 90, LA4: 85, LA5: 50, LA6: 92, LA7: 65, LA8: 70, LB1: 85, LB2: 88, LB3: 65, LB4: 70, LB5: 55, LB6: 40, LB7: 55, LB8: 30, LB9: 65, LH1: 45, LH2: 80, LH3: 85, LH4: 75, LH5: 75 };
    const moved = REGROWS.filter((r) => FROZEN[r.id] !== r.pct).map((r) => `${r.id} ${r.pct} (registered ${FROZEN[r.id]})`);
    ok("every probability in the doc is the one registered at 438b9602a (a forecast is not moved after the fact; this gate holds all 22)", REGROWS.length === 22 && !moved.length, moved.join(", "));
    const arm = (p) => REGROWS.filter((r) => r.id.startsWith(p)).reduce((a, r) => a + r.pct / 100, 0);
    ok("by arm the expectation is A 6.2, B 5.5, H 3.6 (to 0.05), as the register says", Math.abs(arm("LA") - 6.2) <= 0.05 && Math.abs(arm("LB") - 5.5) <= 0.05 && Math.abs(arm("LH") - 3.6) <= 0.05, `${arm("LA").toFixed(2)}, ${arm("LB").toFixed(2)}, ${arm("LH").toFixed(2)}`);
    const hard = REGROWS.filter((r) => /hard row/.test(r.text)).map((r) => r.id);
    ok("the hard rows are LA1, LA2, LB1 and LB2 and no others", hard.join() === "LA1,LA2,LB1,LB2", hard.join());
    const reg13 = DOC.slice(DOC.indexOf("## 13. ROUND K REGISTER"));
    const kids = [...reg13.matchAll(/^\| (K[A-H]\d?[ab]?) \|/gm)].length;
    ok("Round K's gate counts 56 rows from section 13 to the end of the doc; section 15's ids start with L and are none of them taken for a Round K row", kids === 56 && REGROWS.every((r) => !/^K[A-H]/.test(r.id)), `${kids} Round K ids`);
}

sec("2. THE PINS (15.1, row LH2) AND THE PRE-ROUND RECORD");
const PINS = {
    "render/spriteStack.mjs": "a70991f36b7f8886913d63c787670ae2", "render/spriteStackThree.js": "1ce25da06c0b136886c48d7f9fe292ac", "render/spriteStackScale.mjs": "d37f55b0ff9fe9bd176534051e6a8ea9",
    "render/spriteStackDepth.mjs": "e8a96beb30c4dc26a92e2e63e46ef07b", "render/spriteStackModels.mjs": "d5bdefee2e7ea0e261ab93682ef3a896", "render/spriteStackPersp.mjs": "78b14161330a1814e7aca4bf1bdf0f82",
    "render/spriteStackModel.mjs": "ff532e643796c3a867c0f4774e61a1ff", "tools/ship/hardwareLadder.mjs": "616899f2495ab1fb53c398919c9530c6", "ui/assetVoxelizer.js": "d2caea5e8afb4a4549d2295fea88dd9c",
    "render/spriteStackWall.mjs": "732055ed7352751d8c93c2d1502ccc90", "render/spriteStackVox.mjs": "dc35b83066e3c4d925435bcbe9ffd211", "render/spriteStackFlicker.mjs": "c40413654f92bdf0b0b3d61ee32ea8ae",
    "render/spriteStackLadder.mjs": "dd0705a62fcd746656238a8a832ec4dd", "render/spriteStackPerspThree.js": "f2f4f4bd641a895180128a2b776fde99", "render/spriteStackPerspGpu.mjs": "de5aaec2689eabed21d2f35738965900",
    "render/spriteStackTable.mjs": "065354840c7b50207f2243bb47502971", "sprite-stack.html": "c2e62dfecc5cf5b2da6b7afe5967681b", "sprite-stack-table.html": "7ebdb427c94f9241764d60690c928b1f",
    "tools/ship/spriteStackK-selfcheck.mjs": "64f99d9cfc1ec97405e3ba75d5850bc6", "tools/ship/spriteStackKVRun-selfcheck.mjs": "20ee7f8925282fdaed7dd9d9bdade56b", "tools/ship/spriteStackKSRun-selfcheck.mjs": "c9df64905b587cbde3792dbbb824db93",
};
{
    const bad = Object.entries(PINS).filter(([f, h]) => !fs.existsSync(path.join(ENG, f)) || md5(f) !== h).map(([f]) => f);
    ok("the 21 pinned files are byte-identical to the md5s of 15.1 and 13.1", Object.keys(PINS).length === 21 && !bad.length, bad.length ? "changed: " + bad.join(", ") : "21 of 21");
    const unwritten = Object.entries(PINS).filter(([f, h]) => !DOC.includes(h)).map(([f]) => f);
    ok("every pinned md5 is written in the doc (13.1 or 15.1), so the pin cannot drift from the register without this row going red", !unwritten.length, unwritten.join(", "));
    const rec = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/spriteStackL-preround.json"), "utf8"));
    const names = Object.keys(rec.frames).sort().join();
    ok("the pre-round record holds the four table frames, each a 64-hex SHA-256 of 3,686,400 bytes (1280 x 720 RGBA), and says which file it was recorded from", names === "mesh60,mesh6000,stack60,stack6000" && Object.values(rec.frames).every((f) => /^[0-9a-f]{64}$/.test(f.sha256) && f.bytes === 3686400 && f.width * f.height * 4 === f.bytes) && rec.recordedFromMd5["render/spriteStackTableThree.js"] === "6b318494774d0d03bfd62d94d02f5e60" && rec.launches === 2);
    ok("the four recorded frames are four different pictures, and the stack frame at N = 60 is 1 call and 1,536 triangles, the mesh frame 4 calls and 11,232", new Set(Object.values(rec.frames).map((f) => f.sha256)).size === 4 && rec.frames.stack60.calls === 1 && rec.frames.stack60.triangles === 1536 && rec.frames.mesh60.calls === 4 && rec.frames.mesh60.triangles === 11232);
    let old = null;
    try { old = execFileSync("git", ["show", "b37f9ab38:WebGLEngine/render/spriteStackTableThree.js"], { cwd: ENG, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { old = null; }
    if (old === null) say("LH2's second half NOT READ here: git cannot show the pre-round file (a clone without that commit); the Run gate's frame hashes (LH3) read the same thing from the picture");
    else {
        const cur = fs.readFileSync(path.join(ENG, "render/spriteStackTableThree.js"), "utf8");
        const oldLines = old.split("\n"), curSet = new Set(cur.split("\n")), removed = oldLines.filter((l) => !curSet.has(l));
        const prefixes = [" * Build the scene on `canvas`.", "export function tableScene(", "    const info = () =>", "        renderer, scene, camera, path, n, objects, render, info,", "        frame() { render(); return readFrame(renderer, frame); },"];
        ok("the edit of render/spriteStackTableThree.js is additive: the pre-round file is md5 6b318494..., and every line of it that is not in the file now is one of five registered lines (the doc line, the signature, the info line, the returned names, frame())", crypto.createHash("md5").update(old).digest("hex") === "6b318494774d0d03bfd62d94d02f5e60" && removed.length === 5 && removed.every((l) => prefixes.some((p) => l.startsWith(p))), `${removed.length} changed line(s)`);
    }
}

// ============================================================================================================================================
sec("3. THE OVERDRAW MODULE (render/spriteStackOverdraw.mjs)");
{
    const src = fs.readFileSync(path.join(ENG, "render/spriteStackOverdraw.mjs"), "utf8");
    const imports = [...src.matchAll(/^import .* from "(.*)";$/gm)].map((m) => m[1]);
    ok("the module imports render/spriteStack.mjs and render/spriteStackTable.mjs and nothing else (no three, no fs, no DOM)", imports.slice().sort().join() === "./spriteStack.mjs,./spriteStackTable.mjs" && !/\b(document|window|THREE)\b|node:/.test(src.replace(/\/\/.*$/gm, "")));
    ok("the module is ASCII only", !/[^\x00-\x7F]/.test(src));
    const K = OD.KNOB_DEFAULTS;
    ok("the knob defaults are the Round K behaviour: pixel ratio 1, every slice, the discard kept, the texture fetched", K.pixelRatio === 1 && K.sliceStep === 1 && K.discardOff === false && K.flatFragment === false && Object.isFrozen(K));
    ok("normaliseKnobs fills the defaults, keeps what it is given, and refuses an unknown key, a ratio of 0 or above 1, a slice step of 0, 1.5 or 9, and a non-boolean shader knob", OD.isDefaultKnobs(OD.normaliseKnobs({})) && OD.normaliseKnobs({ pixelRatio: 0.5 }).pixelRatio === 0.5 && OD.normaliseKnobs({ sliceStep: 2 }).sliceStep === 2
        && throws(() => OD.normaliseKnobs({ pixelratio: 0.5 })) && throws(() => OD.normaliseKnobs({ pixelRatio: 0 })) && throws(() => OD.normaliseKnobs({ pixelRatio: 1.5 })) && throws(() => OD.normaliseKnobs({ sliceStep: 0 })) && throws(() => OD.normaliseKnobs({ sliceStep: 1.5 })) && throws(() => OD.normaliseKnobs({ sliceStep: 9 })) && throws(() => OD.normaliseKnobs({ discardOff: 1 })));
    const def = OD.variantFragment(OD.normaliseKnobs({})), nod = OD.variantFragment(OD.normaliseKnobs({ discardOff: true })), flat = OD.variantFragment(OD.normaliseKnobs({ flatFragment: true })), both = OD.variantFragment(OD.normaliseKnobs({ flatFragment: true, discardOff: true }));
    ok("the default variant IS the frozen stack fragment shader, text for text; it fetches the texture and discards", def === STACK_FRAG && OD.hasDiscard(def) && OD.hasFetch(def));
    ok("discardOff removes the discard line and nothing else (the fetch stays; one line shorter; no other character differs)", !OD.hasDiscard(nod) && OD.hasFetch(nod) && nod.length === STACK_FRAG.length - "    if (c.a < 0.5) discard;\n".length && STACK_FRAG.replace("    if (c.a < 0.5) discard;\n", "") === nod);
    ok("flatFragment has no discard and no texture fetch and writes one opaque colour; with discardOff as well it is the same text", !OD.hasDiscard(flat) && !OD.hasFetch(flat) && /gl_FragColor\s*=\s*vec4\([^)]*1\.0\)/.test(flat) && both === flat);
    // the thinning, on a hand-made table: kind a has 3 slices, kind b has 2; objects a, b, a
    const kinds = ["a", "b"], counts = [3, 2], objs = [{ kind: "a" }, { kind: "b" }, { kind: "a" }];
    const total = 3 + 2 + 3, aS = new Float32Array(total * 4).map((_, i) => i), aT = new Float32Array(total * 2).map((_, i) => 100 + i);
    const t2 = OD.thinInstances(aS, aT, counts, kinds, objs, 2), t3 = OD.thinInstances(aS, aT, counts, kinds, objs, 3), t1 = OD.thinInstances(aS, aT, counts, kinds, objs, 1);
    const firstOf = (t) => [...Array(t.count)].map((_, j) => t.aSlice[j * 4]);
    ok("thinInstances keeps k = 0, step, 2 step ... of each object in order: step 2 keeps slices 0 and 2 of a, 0 of b, 0 and 2 of a (instance indices 0, 2, 3, 5, 7); step 3 keeps 0 of each (0, 3, 5); step 1 keeps all", firstOf(t2).join() === "0,8,12,20,28" && firstOf(t3).join() === "0,12,20" && t1.count === total && t2.aTurn.length === t2.count * 2 && t2.aTurn[2] === 104,
        `${firstOf(t2).join()} | ${firstOf(t3).join()}`);
    ok("instancesOf agrees with thinInstances' count at steps 1, 2, 3 and 4 (the page's expected triangle count is 2 times it)", [1, 2, 3, 4].every((s) => OD.instancesOf(counts, kinds, objs, s) === OD.thinInstances(aS, aT, counts, kinds, objs, s).count) && OD.instancesOf(counts, kinds, objs, 2) === 5);
    ok("thinInstances refuses attributes that are not the objects' slices", throws(() => OD.thinInstances(aS.subarray(0, 12), aT, counts, kinds, objs, 2)));
    const sq = OD.quadAreaClosed({ k: 2, tilt: 0.5, lift: 1 }, [10, 20]);
    ok("quadAreaClosed is k squared times tilt times the footprint: k 2, tilt 0.5, a 10 x 20 footprint is 400 pixels", sq === 400);
    const ids = OD.CELLS.map((c) => c.id);
    ok("the 11 cells are the registered ones: N 60, 600, 6000 on each path, then at 6000 the stack with pixelRatio 0.5, sliceStep 2, discardOff and flatFragment and the mesh with pixelRatio 0.5; ids are unique and every cell's knobs are valid for its path",
        ids.length === 11 && new Set(ids).size === 11 && OD.CELLS.every((c) => !throws(() => OD.normaliseKnobs(c.knobs)) && (c.path !== "mesh" || (OD.normaliseKnobs(c.knobs).sliceStep === 1 && !OD.normaliseKnobs(c.knobs).discardOff && !OD.normaliseKnobs(c.knobs).flatFragment)))
        && OD.CELLS.filter((c) => c.n === 6000).length === 7 && OD.CELLS.filter((c) => c.n === 60).length === 2 && OD.CELLS.filter((c) => c.n === 600).length === 2);
    ok("the clocks are the registered ones: the rig's is 2 warm-up frames, 9 blocks of 20, two passes; the SwiftShader one is shorter than the rig's in every number", OD.CLOCK_RIG.warm === 2 && OD.CLOCK_RIG.reps === 9 && OD.CLOCK_RIG.K === 20 && OD.PASSES === 2 && OD.CLOCK_SOFT.reps < OD.CLOCK_RIG.reps && OD.CLOCK_SOFT.K < OD.CLOCK_RIG.K && OD.CLOCK_SOFT.warm <= OD.CLOCK_RIG.warm);
    ok("the mechanics cells are cells, and include the default, each knob and the mesh at half the pixels", OD.MECHANICS_CELLS.every((id) => ids.includes(id)) && OD.MECHANICS_CELLS.length === 6);
}

// ============================================================================================================================================
sec("4. THE READ: the quad arithmetic on the table's real models (LB2 and LB3 are pure, and are read here, once)");
const view = VIEWS[TB.TABLE.view], frame = TB.TABLE_FRAME;
const MODELS = TB.buildModels(THREE, voxelizeObject), STACKS = MODELS.map((m) => m.stack), MERGED = TB.mergeStacks(STACKS);
const ARITH = OD.arithOf(STACKS, MERGED, view, frame);
{
    ok("the stack path's instance counts are the geometry's: N = 60 is 768 instances (1,536 triangles, as the Round K page drew) and N = 6000 is 76,800 (153,600 triangles, as it drew)", ARITH.instances[60] === 768 && ARITH.instances[6000] === 76800, `${ARITH.instances[60]}, ${ARITH.instances[600]}, ${ARITH.instances[6000]}`);
    ok("the merged stack has one footprint for both models and every model's own footprint equals it (padTo), so one quad area serves both", STACKS.every((s) => s.foot[0] === MERGED.foot[0] && s.foot[1] === MERGED.foot[1]), `${MERGED.foot.join(" x ")}`);
    ok("LB2 (read): the closed-form quad area and the corner-mapped shoelace area agree to 1e-6 relative at N = 60, 600 and 6000 for both models, and the per-pixel figure at N = 6000 is 100 times N = 60's within 1 percent", ARITH.agree && ARITH.ratio >= 99 && ARITH.ratio <= 101, `worst ${ARITH.worst.toExponential(2)}, ratio ${ARITH.ratio.toFixed(4)}`);
    ok("the quad area on screen is not degenerate: positive, and the mapped corners of one quad span more than one pixel each way", ARITH.areas.every((a) => a.closed > 1 && a.mapped > 1));
    say(`LB3 (read once): unclipped quad fragments per frame pixel: ${ARITH.perPixel[60].toFixed(4)} at N = 60, ${ARITH.perPixel[600].toFixed(3)} at N = 600, ${ARITH.perPixel[6000].toFixed(3)} at N = 6000 (one quad ${ARITH.areas[0].closed.toFixed(1)} px, ${ARITH.instances[6000]} instances, window ${frame.width} x ${frame.height}); the registered bound is 10 to 600`);
    const lb3 = OD.overdrawRows({ arith: ARITH }).find((r) => r.id === "LB3");
    say(`LB3 ${lb3.held === null ? "NOT READ" : lb3.held ? "HELD" : "MISSED"} (forecast 65): ${lb3.detail}`);
}

// ============================================================================================================================================
sec("5. THE ROWS AT THEIR BOUNDS, ON MADE-UP READS (so a bound cannot drift, and a row cannot hold for the wrong reason)");
{
    // made-up cells: every id gets one block of the given time (a median of one block); the rows read module functions of them
    const mkCells = (t) => Object.fromEntries(OD.CELLS.map((c) => [c.id, { blocks: [t[c.id] ?? 1] }]));
    const base = { stack60: 1, mesh60: 2, stack600: 3, mesh600: 3, stack6000: 20, mesh6000: 10, stack6000_pr05: 10, mesh6000_pr05: 8, stack6000_s2: 10, stack6000_nodiscard: 14, stack6000_flat: 10 };
    const rows = (t, extra = {}) => byId(OD.overdrawRows({ cells: mkCells({ ...base, ...t }), ...extra }));
    const arith = (o = {}) => ({ agree: true, ratio: 100, worst: 1e-9, perPixel: { 60: 1, 600: 10, 6000: 100 }, ...o });
    const mech = (o = {}) => [{ id: "x", expectCalls: 1, calls: 1, expectTriangles: 10, triangles: 10, expectBuffer: [1280, 720], buffer: [1280, 720], expectDiscard: true, discard: true, expectFetch: true, fetch: true, expectSameText: true, sameText: true, ...o }];
    const r0 = rows({}, { arith: arith(), mechanics: mech() });
    ok("on made-up numbers inside every bound, all nine LB rows hold; with nothing read, every row says NOT READ (null), never a pass", Object.keys(r0).length === 9 && Object.values(r0).every((r) => r.held === true) && Object.values(byId(OD.overdrawRows({}))).every((r) => r.held === null));
    ok("LB1 and LB2 are the hard rows and no other LB row is", Object.values(r0).filter((r) => r.hard).map((r) => r.id).join() === "LB1,LB2");
    ok("LB1 goes red on each defect alone: a second call, one triangle too many, a buffer of the wrong width, a discard that should be gone, a texture fetch that should be gone, and the default shader text changed", [{ calls: 2 }, { triangles: 11 }, { buffer: [640, 720] }, { expectDiscard: false }, { expectFetch: false }, { sameText: false }].every((o) => rows({}, { arith: arith(), mechanics: mech(o) }).LB1.held === false));
    ok("LB2 goes red when the two areas disagree (agree false) and when the ratio is 98 or 102 and holds at 99.5 and 100.5", rows({}, { arith: arith({ agree: false }) }).LB2.held === false && rows({}, { arith: arith({ ratio: 98 }) }).LB2.held === false && rows({}, { arith: arith({ ratio: 102 }) }).LB2.held === false && rows({}, { arith: arith({ ratio: 99.5 }) }).LB2.held === true && rows({}, { arith: arith({ ratio: 100.5 }) }).LB2.held === true);
    ok("LB3's bound is 10 to 600 per pixel: 9.99 and 600.1 miss, 10 and 600 hold", [[9.99, false], [10, true], [600, true], [600.1, false]].every(([v, h]) => rows({}, { arith: arith({ perPixel: { 60: 1, 600: 10, 6000: v } }) }).LB3.held === h));
    ok("LB4's band is 1.35 to 2.25 of stack over mesh at N = 6000: 1.34 and 2.26 miss, 1.36 and 2.24 hold", [[13.4, false], [13.6, true], [22.4, true], [22.6, false]].every(([v, h]) => rows({ stack6000: v, mesh6000: 10 }).LB4.held === h));
    ok("LB5 wants the ratio below 1 at 60, above 1 at 6000 and strictly between at 600: it misses when N = 60 is not a win, when N = 6000 is not a loss, and when N = 600 is outside or equal", rows({ stack60: 3, mesh60: 2 }).LB5.held === false && rows({ stack6000: 9, mesh6000: 10 }).LB5.held === false && rows({ stack600: 1, mesh600: 3 }).LB5.held === false && rows({ stack600: 30, mesh600: 3 }).LB5.held === false && rows({ stack600: 4, mesh600: 3 }).LB5.held === true);
    ok("LB6's bound is a 40 percent cut by half the pixels: 38 percent misses, 42 holds", rows({ stack6000_pr05: 12.4 }).LB6.held === false && rows({ stack6000_pr05: 11.6 }).LB6.held === true);
    ok("LB7's bound is a 35 percent cut by half the slices: 33 percent misses, 37 holds", rows({ stack6000_s2: 13.4 }).LB7.held === false && rows({ stack6000_s2: 12.6 }).LB7.held === true);
    ok("LB8's bound is a 20 percent change by removing the discard, EITHER way: 15 percent either way misses, 25 percent faster and 25 percent slower hold", rows({ stack6000_nodiscard: 17 }).LB8.held === false && rows({ stack6000_nodiscard: 23 }).LB8.held === false && rows({ stack6000_nodiscard: 15 }).LB8.held === true && rows({ stack6000_nodiscard: 25 }).LB8.held === true);
    const spreadCells = (v) => Object.fromEntries(OD.CELLS.map((c) => [c.id, { blocks: c.id === "mesh60" ? [2, v] : [base[c.id]] }]));
    ok("LB9's bound is slowest over fastest block of at most 1.5 in every cell: 3.0 over 2.0 holds, 3.2 over 2.0 misses (one cell is enough), and a cell with no blocks makes the row NOT READ", byId(OD.overdrawRows({ cells: spreadCells(3) })).LB9.held === true && byId(OD.overdrawRows({ cells: spreadCells(3.2) })).LB9.held === false && byId(OD.overdrawRows({ cells: { ...mkCells(base), stack60: { blocks: [] } } })).LB9.held === null);
    // the readings
    const R = (t) => OD.readingOf(mkCells({ ...base, ...t }));
    ok("the readings of 15.3: a 50 percent cut by half the pixels is FRAGMENT-BOUND; a 10 percent cut with half the slices cutting 50 is PRIMITIVE-BOUND; 30 and 20 is MIXED; a 20 percent cut by removing the discard is the early-depth cause and 15 is not; the mesh at half the pixels is read the same way",
        R({}).class === "FRAGMENT-BOUND" && R({ stack6000_pr05: 18 }).class === "PRIMITIVE-BOUND" && R({ stack6000_pr05: 14, stack6000_s2: 16 }).class === "MIXED" && R({ stack6000_nodiscard: 15.9 }).earlyDepth === true && R({ stack6000_nodiscard: 17.1 }).earlyDepth === false && R({ mesh6000_pr05: 5 }).meshFragmentBound === true && R({ mesh6000_pr05: 9 }).meshFragmentBound === false);
    ok("a PRIMITIVE-BOUND reading needs BOTH a cut of 15 percent or less from the pixels and 35 or more from the slices: a small pixel cut with a small slice cut is MIXED", R({ stack6000_pr05: 18, stack6000_s2: 18 }).class === "MIXED");
    ok("the reading is NOT READ when a cell is missing, and the words then name no cause", OD.readingOf({}).class === "NOT READ" && /NOT READ, SO NO CAUSE/.test(OD.overdrawWords({ cells: {} })));
    ok("the words name the class, the four cuts and the mesh's, and say when removing the discard cut 20 percent or more", /FRAGMENT-BOUND/.test(OD.overdrawWords({ cells: mkCells(base) })) && /EARLY-DEPTH/.test(OD.overdrawWords({ cells: mkCells({ ...base, stack6000_nodiscard: 10 }) })) && !/EARLY-DEPTH/.test(OD.overdrawWords({ cells: mkCells({ ...base, stack6000_nodiscard: 20 }) })) && /50\.0%/.test(OD.overdrawWords({ cells: mkCells(base) })));
}

// ============================================================================================================================================
sec("6. THE FRONT DOOR'S PANEL LOGIC (render/spriteStackLab.mjs, arm A; LA2's pure half, LA3, LA4 and the flicker plan LA5 needs)");
const LAB = await import("../../render/spriteStackLab.mjs");
{
    const src = fs.readFileSync(path.join(ENG, "render/spriteStackLab.mjs"), "utf8"), code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    const imports = [...src.matchAll(/^import .* from "(.*)";$/gm)].map((m) => m[1]);
    const FIVE = ["./spriteStackWall.mjs", "./spriteStackVox.mjs", "./spriteStackFlicker.mjs", "./spriteStackLadder.mjs", "./spriteStackPerspThree.js"];
    ok("LA2 (pure half): the panel-logic module imports each of the five Round K modules (wall, voxeliser stand-ins, flicker, ladder, perspective three.js adapter), and imports no three, no fs and no DOM", FIVE.every((f) => imports.includes(f)) && !imports.some((f) => /three\.module|\/three"|^three$|node:/.test(f)) && !/\b(document|window)\b|node:/.test(code), `${imports.length} imports`);
    const bl = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/orphan-baseline.json"), "utf8"));
    // 2026-12-24 (the v4952 merge): this row held the baseline to 7, Round L's own reading; other chats' tools have joined that shared list since (22), so it holds what Round L did to it.
    ok("LA2 (pure half): tools/ship/orphan-baseline.json no longer lists the five Round K modules (12 before Round L, 7 after it), and its count equals its list", FIVE.every((f) => !bl.files.includes("render/" + f.slice(2))) && bl.count === bl.files.length, `count ${bl.count}, ${bl.files.length} listed`);
    const html = fs.readFileSync(path.join(ENG, "sprite-stack-lab.html"), "utf8");
    ok("the page imports the panel-logic module and the ladder's rungs and nothing from brain/ or a CDN; its canvases fill their panel (a width: 100% rule) and it sets the ready flag the Run gate waits for", /from "\.\/render\/spriteStackLab\.mjs"/.test(html) && !/brain\/|https?:\/\//.test(html.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\/.*$/gm, "")) && /canvas\{[^}]*width:100%/.test(html) && /window\.__labReady/.test(html) && /window\.__labDone/.test(html));
    ok("the five panels are the registered ones, in order (wall, vox, flicker, ladder, persp), frozen, and the window is 1280 x 720", LAB.PANELS.map((p) => p.id).join() === "wall,vox,flicker,ladder,persp" && Object.isFrozen(LAB.PANELS) && LAB.SIZE.width === 1280 && LAB.SIZE.height === 720);
    ok("every id the Run gate and the page script use exists in the page", ["wall-across-stack", "wall-across-truth", "wall-along-stack", "wall-along-truth", "wall-out", "vox-grid", "vox-out", "flicker-exact", "flicker-mask", "flicker-out", "ladder-n", "ladder-run", "ladder-canvas", "ladder-out", "persp-canvas", "persp-elev", "persp-orbit", "persp-out"].every((id) => html.includes(`id="${id}"`)));
    // LA3: the wall panel is measureWall's reads
    const WL = await import("../../render/spriteStackWall.mjs"), { gapReport } = await import("../../render/spriteStack.mjs");
    const P = LAB.wallPanel(), M = WL.measureWall();
    const same = (a, b) => a && b && a.covered === b.covered && a.miss === b.miss && a.missFraction === b.missFraction;
    ok("LA3: the wall panel's across and end-on reads are measureWall's reads of V4 at yaw 0 and 90, one slice a layer at lean 2 (4,800 of 9,408 and 16 of 576 as registered), and the panel carries all 14 reads", same(P.across.read, WL.pick(M, "V4", 0, 1)) && same(P.along.read, WL.pick(M, "V4", 90, 1)) && P.across.read.miss === 4800 && P.across.read.covered === 9408 && P.along.read.miss === 16 && P.along.read.covered === 576 && P.reads.length === 14 && P.reads.length === M.reads.length, `${P.across.read.miss} of ${P.across.read.covered}; ${P.along.read.miss} of ${P.along.read.covered}`);
    const g0 = gapReport(P.across.stackRaster, P.across.truthRaster), g1 = gapReport(P.along.stackRaster, P.along.truthRaster);
    ok("LA3: the two pictures the page draws are the ones counted (a recount from the panel's own rasters gives the same missed and covered pixels)", g0.miss === P.across.read.miss && g0.covered === P.across.read.covered && g1.miss === P.along.read.miss && g1.covered === P.along.read.covered && P.across.stackRaster.width === P.across.truthRaster.width && P.along.stackRaster.width === P.along.truthRaster.width);
    // LA4: the voxeliser panel
    const VX = await import("../../render/spriteStackVox.mjs"), MD = await import("../../render/spriteStackModels.mjs");
    const V = LAB.voxPanel(THREE, voxelizeObject);
    const direct = MD.MODEL_IDS.map((id) => VX.voxelise(THREE, voxelizeObject, id).voxels.length);
    ok("LA4 (second half, a mechanics check): the panel's voxeliser counts equal what a direct call of the module returns for the same four stand-ins, in the module's order, and each panel row carries both rasters", V.length === 4 && V.map((r) => r.voxCount).join() === direct.join() && V.every((r) => r.handRaster && r.voxRaster && r.handRaster.width > 0 && r.voxRaster.width > 0 && Number.isFinite(r.iou)), `${direct.join(", ")}`);
    const hand = V.map((r) => r.handCount), regd = [3176, 13824, 119552, 7251];
    say(`LA4 (first half, READ ONCE here, and a WRONG FORECAST of mine): the register says the hand counts are ${regd.join(", ")}; the panel's hand counts are ${hand.join(", ")} and its voxeliser counts are ${direct.join(", ")}. The first two agree; the last two registered numbers (119,552 and 7,251) are the VOXELISER's counts of the large sphere and the colour ball, which I wrote into the hand-count clause. ${hand.join() === regd.join() ? "HELD" : "MISSED"} as registered (forecast 85), and the bound is not moved.`);
    // the flicker plan frame 0 needs
    const stack = LAB.demoStack(THREE, voxelizeObject), plan = LAB.flickerPlan(stack);
    ok("the flicker panel's plan is Round J's walk: V5, 1,280 x 720, 3,000 stacks, 120 frames, frame 0 drawn from its own window with an exact depth range that is not the walk-wide range", plan.view === VIEWS.V5 && plan.width === 1280 && plan.height === 720 && plan.objects.length === 3000 && plan.frames === 120 && plan.frame0.f === 0 && plan.exact.max > plan.exact.min && plan.wide.max > plan.wide.min && (plan.exact.min !== plan.wide.min || plan.exact.max !== plan.wide.max), `exact ${plan.exact.min.toFixed(2)}..${plan.exact.max.toFixed(2)}, wide ${plan.wide.min.toFixed(2)}..${plan.wide.max.toFixed(2)}`);
    ok("the demo stack is the one every Round F to K gate uses: 18 slices, and the same demo voxels on two calls", stack.slices.length === 18 && LAB.demoStack(THREE, voxelizeObject).slices.length === 18);
    // LA3 to LA8 at their bounds, on made-up reads
    const E = LAB.LAB_EXPECT, good = (o = {}) => ({
        adapter: "rig", wall: { across: { miss: 4800, covered: 9408 }, along: { miss: 16, covered: 576 } }, vox: [3176, 13824, 119552, 7251].map((c) => ({ handCount: c, voxCount: c })), voxDirect: [3176, 13824, 119552, 7251],
        flicker: { differ: 97, covered: 654584 }, persp: { blank: false, median: 10 }, ladder: { N: 100000, median: 16.13, blocks: 9 }, narrow: { viewport: 390, scrollWidth: 390 }, ...o });
    const R = (o) => byId(LAB.labRows(good(o)));
    ok("the register's numbers are held literally in the module: wall 4,800 of 9,408 and 16 of 576; hand counts 3,176, 13,824, 119,552, 7,251; flicker SwiftShader 6 of 654,580 and rig 97 of 654,584; ladder N 100,000 at 16.13 ms plus or minus 25 percent; perspective 16.7 ms; 390 px", E.wall.across.join() === "4800,9408" && E.wall.along.join() === "16,576" && E.hand.join() === "3176,13824,119552,7251" && E.flicker.soft.join() === "6,654580" && E.flicker.rig.join() === "97,654584" && E.ladder.N === 100000 && E.ladder.ms === 16.13 && E.ladder.band === 0.25 && E.perspMs === 16.7 && E.narrow === 390 && Object.isFrozen(E));
    ok("on a read inside every bound all six rows (LA3 to LA8) hold; with nothing read every row says NOT READ (null), never a pass", Object.values(R({})).length === 6 && Object.values(R({})).every((r) => r.held === true) && LAB.labRows({}).length === 6 && LAB.labRows({}).every((r) => r.held === null));
    ok("LA3 misses on a wall count one off in either number, in either pose", [[{ across: { miss: 4801, covered: 9408 }, along: { miss: 16, covered: 576 } }], [{ across: { miss: 4800, covered: 9407 }, along: { miss: 16, covered: 576 } }], [{ across: { miss: 4800, covered: 9408 }, along: { miss: 17, covered: 576 } }], [{ across: { miss: 4800, covered: 9408 }, along: { miss: 16, covered: 575 } }]].every(([w]) => R({ wall: w }).LA3.held === false));
    ok("LA4 misses when one hand count is off, when the voxeliser counts differ from the direct call, and (as the panel's real read does) when the hand counts are the voxeliser's own for the two big models", R({ vox: [3176, 13824, 119552, 7250].map((c) => ({ handCount: c, voxCount: c })) }).LA4.held === false && R({ voxDirect: [3176, 13824, 119552, 7252] }).LA4.held === false && R({ vox: [3176, 13824, 113104, 6272].map((c, i) => ({ handCount: c, voxCount: [3176, 13824, 119552, 7251][i] })) }).LA4.held === false);
    ok("LA5 reads the count of the adapter the read came from: 97 of 654,584 holds on the rig and misses on software; 6 of 654,580 holds on software and misses on the rig; one pixel off misses", R({}).LA5.held === true && R({ adapter: "soft" }).LA5.held === false && R({ adapter: "soft", flicker: { differ: 6, covered: 654580 } }).LA5.held === true && R({ flicker: { differ: 6, covered: 654580 } }).LA5.held === false && R({ flicker: { differ: 98, covered: 654584 } }).LA5.held === false && R({ flicker: { differ: 97, covered: 654583 } }).LA5.held === false);
    ok("LA6's bound is not blank and at most 16.7 ms on the rig: 16.7 holds, 16.71 and a blank picture miss, and a software read is NOT READ for the time part", R({ persp: { blank: false, median: 16.7 } }).LA6.held === true && R({ persp: { blank: false, median: 16.71 } }).LA6.held === false && R({ persp: { blank: true, median: 1 } }).LA6.held === false && R({ adapter: "soft", persp: { blank: false, median: 100 } }).LA6.held === null && R({ persp: { blank: false, median: NaN } }).LA6.held === false);
    ok("LA7's band is 16.13 ms plus or minus 25 percent (12.0975 to 20.1625): 12.09 and 20.17 miss, 12.10 and 20.16 hold; a read at another N, an untimed read and a software read are NOT READ", R({ ladder: { N: 100000, median: 12.09, blocks: 9 } }).LA7.held === false && R({ ladder: { N: 100000, median: 20.17, blocks: 9 } }).LA7.held === false && R({ ladder: { N: 100000, median: 12.1, blocks: 9 } }).LA7.held === true && R({ ladder: { N: 100000, median: 20.16, blocks: 9 } }).LA7.held === true && R({ ladder: { N: 200000, median: 16, blocks: 9 } }).LA7.held === null && R({ ladder: { N: 100000, median: NaN, blocks: 0 } }).LA7.held === null && R({ adapter: "soft" }).LA7.held === null);
    ok("LA8's bound is a scroll width of at most 390 at a 390 px viewport: 390 holds, 391 misses, and a read at another viewport width is a miss, not a pass", R({ narrow: { viewport: 390, scrollWidth: 390 } }).LA8.held === true && R({ narrow: { viewport: 390, scrollWidth: 391 } }).LA8.held === false && R({ narrow: { viewport: 400, scrollWidth: 300 } }).LA8.held === false);
}

// ============================================================================================================================================
REPORT.table("Arm B: the stack path's unclipped quad fragments per frame pixel (pure arithmetic; one quad is " + MERGED.foot.join(" x ") + " texels at V5)", ["N objects", "instances", "triangles", "fragments per frame pixel"],
    [60, 600, 6000].map((N) => [N, ARITH.instances[N], 2 * ARITH.instances[N], Math.round(1000 * ARITH.perPixel[N]) / 1000]));
const secs = (Date.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${secs.toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
