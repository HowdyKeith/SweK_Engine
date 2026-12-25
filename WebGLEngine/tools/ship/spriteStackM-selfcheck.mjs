#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackM-selfcheck.mjs -- Round M (sprite stacking): the pure half
//
// REGISTERED in docs/sprite-stacking.md section 17 (commit 5ac9b2f74) before any of the files below existed. This gate runs in node on any machine, with no GPU, and holds
//   * the register itself: 23 rows (MA1-MA7, MB1-MB7, MC1-MC4, MH1-MH5), their probabilities (each compared literally to the doc), the hard rows, and that no id of section 17 can be taken for a Round K or Round L row by those rounds' doc counts;
//   * the pins of 17.1 (the 21 of Rounds K and L plus Round L's own eight files, each by md5 and each md5 written in the doc; render/spriteStackTableThree.js is NOT edited by this round, not even additively);
//   * render/spriteStackTight.mjs (arms A and C: the tight rects on made-up atlases and on the table's merged atlas, the vertex shader's line difference from the frozen one, the reversal and the set check, the area arithmetic two ways,
//     the cells, MA1 to MC4 at their bounds on made-up reads, the words), and THE READ: MA4 and MA7 (the tight area's share of the full area, and the two ways of computing it) are pure and are read here, once, on this gate's first complete run;
//   * the adapter's file (render/spriteStackTightThree.js: imports, no three, ASCII) and the Run gate's and the page's static facts (section 6).
// The GPU half is tools/ship/spriteStackMRun-selfcheck.mjs (it draws the scenes, compares pictures and times the twelve cells).
//
// SABOTAGES of this half (logged AFTER they were run; each break was applied to one file, the gate run, the file restored and its md5 checked: 83 breakages and 3 controls, every restore md5-identical, every control 0 red):
//   render/spriteStackTight.mjs, 40 first-pass breakages: the alpha threshold 128 -> 127 (3 red), the rect's right edge one short (3), the area as (w-1)(h-1) (3), the local line scaled by aRect.xy (1), lineDiff counting an added line
//     twice (2), reverseBlocks not reversing (2), sortedRows ignoring aTurn (1), the closed form without one k (2), areaHigh 0.46 (2), MA4's lower edge moved (1), MB1/MC3 loosened by 0.05 (1 each), MA3 accepting two calls (1), MC1 needing
//     one N (1), the instance count adding 1 an object (5), the ratio read at N = 600 (1), MB2/MB4/MB5/MB6/MB7/MB3 loosened or dropped (1 each), MC2/MC4/MA5/MA6 read at one N or loosened (1 each), MA2 accepting more changed lines (1),
//     the ">= OCCUPIED_ALPHA" test as ">" (2), instanceRects swapping w and h (1), texels counted once an object (4), the shoelace sign (1), tight60 scored (1), the spread cells losing the half-pixel cell (2), TIGHT_FRAG no longer
//     STACK_FRAG (1), the mapped area on the full footprint (1), the words' ratio edge (1).
//   FOUR 0-RED FINDINGS IN THAT FIRST PASS, each a check that never reached the guarded branch, fixed in this gate and re-swept red by name: (1) the words' 40-percent edge moved to 30 (a test point at cut 25 percent cannot tell them
//     apart: now tested at 40.0 [0.5761 reads PARTLY], 32.3, 15.0 and just under 15) (2) the module's agree tolerance 1e-6 -> 1 and (2b) `worst` taken as the smallest (neither is visible on the table's own data, where the two
//     computations agree to 1e-15: now a made-up read gives rects stating twice and half their true area, worst 0.5, agree false; and `worst` is read from the raw number against 1e-6, not only the flag) (3) the half-pixel knob 0.5 -> 0.6
//     (the cell list is now held to its knobs: pixelRatio 0.5 on that cell and no knob on any other) (4) MA3 ignoring the buffer height (the made-up reads now have a wrong height, a wrong width, a missing vertHasRect, a changed
//     fragment text, a default scene with an aRect, with a changed vertex shader or fragment text, a wrong expected triangle count, and an empty list reading NOT READ). The re-sweep: the words (2 breakages), the agree tolerance,
//     `worst` taken as the smallest, `worst` not divided (3), the knob on the half-pixel cell and on another cell (2), MA3 without height, without width, without vertHasRect, without the tight or the default fragment check, without
//     the default vertSame, without the default aRect count, without the triangle count, and an empty list read as held (9): all red by name.
//   Static facts (doc, pins, adapter, page, Run gate), 10 first-pass breakages (two anchors did not apply and were redone) and 16 later: a probability 35 -> 36 in the doc (3 red), a row renamed (2), a pinned file changed by a comment (1), the adapter's error text (1), a bare
//     import into the adapter (0 RED at first: the import regex needed `from`; now bare imports are read, red in the adapter and in the module), a fragment-shader assignment (1), a non-ASCII comment (1), the forecast regex losing MH
//     (1), the Run gate's registration commit (0 RED at first: the header comment satisfied the check; now it reads `const REG_COMMIT = "5ac9b2f74";` and then 1 red), the page losing its ready flag (0 RED at first: a comment
//     quoted it; the checks now read code with comments stripped, then 1 red), the adapter built on the mesh path (0 RED at first: a comment quoted the call; then 1 red), the page no longer assigning window.__tight (0 RED twice:
//     the comment, then line 57's `window.__tight.n`; the check is now `window.__tight = {`, then 1 red), the page's canvases at 90 percent width (1).
//   NOT REACHED BY THIS GATE (so left to the Run gate): the adapter's behaviour on a GPU (a reversed order that does not reverse aTurn, the tight vertex shader not installed, the aRect misaligned after the reversal).
// Run: node tools/ship/spriteStackM-selfcheck.mjs      (exit 0 all pass, 1 on any fail)
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as THREE from "../../vendor/three/three.module.js";
import { voxelizeObject } from "../../ui/assetVoxelizer.js";
import { gateReport } from "./gateReport.mjs";
import { VIEWS, STACK_VERT, STACK_FRAG } from "../../render/spriteStack.mjs";
import * as TB from "../../render/spriteStackTable.mjs";
import * as OD from "../../render/spriteStackOverdraw.mjs";
import * as TI from "../../render/spriteStackTight.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const REPORT = gateReport("tools/ship/spriteStackM-selfcheck.mjs");
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const t0 = Date.now();
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const md5 = (f) => crypto.createHash("md5").update(fs.readFileSync(path.join(ENG, f))).digest("hex");
const byId = (rows) => Object.fromEntries(rows.map((r) => [r.id, r]));
const sec = (s) => console.log(`\n${s}`);
const throws = (fn) => { try { fn(); return false; } catch (e) { return true; } };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ============================================================================================================================================
sec("1. THE REGISTER (docs/sprite-stacking.md section 17)");
const DOC = fs.readFileSync(path.join(ENG, "docs/sprite-stacking.md"), "utf8");
const at = DOC.indexOf("## 17. ROUND M REGISTER"), next = DOC.indexOf("\n## 18.", at), REG = DOC.slice(at, next < 0 ? undefined : next);
const REGROWS = [...REG.matchAll(/^\| (M[ABCH]\d) \| (.*) \| (\d+) \|$/gm)].map((m) => ({ id: m[1], text: m[2], pct: +m[3] }));
{
    const ids = REGROWS.map((r) => r.id), want = [...Array(7)].map((_, i) => "MA" + (i + 1)).concat([...Array(7)].map((_, i) => "MB" + (i + 1)), [...Array(4)].map((_, i) => "MC" + (i + 1)), [...Array(5)].map((_, i) => "MH" + (i + 1)));
    ok("section 17 is in the doc and has exactly the 23 registered row ids, once each, in order", at >= 0 && ids.join() === want.join(), `${ids.length} rows`);
    const sum = REGROWS.reduce((a, r) => a + r.pct / 100, 0);
    ok("the probabilities of the 23 rows are all between 1 and 99 and sum to the registered expectation of 16.24 (to 0.005)", REGROWS.every((r) => r.pct >= 1 && r.pct <= 99) && Math.abs(sum - 16.24) <= 0.005, `${sum.toFixed(2)} of 23`);
    const FROZEN = { MA1: 92, MA2: 90, MA3: 88, MA4: 70, MA5: 70, MA6: 92, MA7: 85, MB1: 60, MB2: 50, MB3: 50, MB4: 70, MB5: 50, MB6: 65, MB7: 60, MC1: 92, MC2: 80, MC3: 40, MC4: 35, MH1: 60, MH2: 85, MH3: 85, MH4: 75, MH5: 80 };
    const moved = REGROWS.filter((r) => FROZEN[r.id] !== r.pct).map((r) => `${r.id} ${r.pct} (registered ${FROZEN[r.id]})`);
    ok("every probability in the doc is the one registered at 5ac9b2f74 (a forecast is not moved after the fact; this gate holds all 23)", REGROWS.length === 23 && !moved.length, moved.join(", "));
    const arm = (p) => REGROWS.filter((r) => r.id.startsWith(p)).reduce((a, r) => a + r.pct / 100, 0);
    ok("by arm the expectation is A 5.87, B 4.05, C 2.47, H 3.85 (to 0.005), as the register says", Math.abs(arm("MA") - 5.87) <= 0.005 && Math.abs(arm("MB") - 4.05) <= 0.005 && Math.abs(arm("MC") - 2.47) <= 0.005 && Math.abs(arm("MH") - 3.85) <= 0.005, `${arm("MA").toFixed(2)}, ${arm("MB").toFixed(2)}, ${arm("MC").toFixed(2)}, ${arm("MH").toFixed(2)}`);
    const hard = REGROWS.filter((r) => /hard row/.test(r.text)).map((r) => r.id);
    ok("the hard rows are MA1, MA2, MA3 and MC1 and no others", hard.join() === "MA1,MA2,MA3,MC1", hard.join());
    const reg13 = DOC.slice(DOC.indexOf("## 13. ROUND K REGISTER"));
    const kids = [...reg13.matchAll(/^\| (K[A-H]\d?[ab]?) \|/gm)].length;
    ok("Round K's gate counts 56 rows from section 13 to the end of the doc; section 17's ids start with M and none is taken for a Round K row", kids === 56 && REGROWS.every((r) => !/^K[A-H]/.test(r.id)), `${kids} Round K ids`);
    const lids = [...DOC.slice(DOC.indexOf("## 15. ROUND L REGISTER")).matchAll(/^\| (L[ABH]\d) \| .* \| (\d+) \|$/gm)].length;
    ok("the Round L Run gates read 22 forecasts from section 15 to the end of the doc by `^| (L[ABH]\\d) |`; section 17's rows add none", lids === 22, `${lids} L rows`);
}

// ============================================================================================================================================
sec("2. THE PINS (17.1, row MH2)");
const PINS = {
    "render/spriteStack.mjs": "a70991f36b7f8886913d63c787670ae2", "render/spriteStackThree.js": "1ce25da06c0b136886c48d7f9fe292ac", "render/spriteStackScale.mjs": "d37f55b0ff9fe9bd176534051e6a8ea9",
    "render/spriteStackDepth.mjs": "e8a96beb30c4dc26a92e2e63e46ef07b", "render/spriteStackModels.mjs": "d5bdefee2e7ea0e261ab93682ef3a896", "render/spriteStackPersp.mjs": "78b14161330a1814e7aca4bf1bdf0f82",
    "render/spriteStackModel.mjs": "ff532e643796c3a867c0f4774e61a1ff", "tools/ship/hardwareLadder.mjs": "616899f2495ab1fb53c398919c9530c6", "ui/assetVoxelizer.js": "d2caea5e8afb4a4549d2295fea88dd9c",
    "render/spriteStackWall.mjs": "732055ed7352751d8c93c2d1502ccc90", "render/spriteStackVox.mjs": "dc35b83066e3c4d925435bcbe9ffd211", "render/spriteStackFlicker.mjs": "c40413654f92bdf0b0b3d61ee32ea8ae",
    "render/spriteStackLadder.mjs": "dd0705a62fcd746656238a8a832ec4dd", "render/spriteStackPerspThree.js": "f2f4f4bd641a895180128a2b776fde99", "render/spriteStackPerspGpu.mjs": "de5aaec2689eabed21d2f35738965900",
    "render/spriteStackTable.mjs": "065354840c7b50207f2243bb47502971", "sprite-stack.html": "c2e62dfecc5cf5b2da6b7afe5967681b", "sprite-stack-table.html": "7ebdb427c94f9241764d60690c928b1f",
    "tools/ship/spriteStackK-selfcheck.mjs": "64f99d9cfc1ec97405e3ba75d5850bc6", "tools/ship/spriteStackKVRun-selfcheck.mjs": "20ee7f8925282fdaed7dd9d9bdade56b", "tools/ship/spriteStackKSRun-selfcheck.mjs": "c9df64905b587cbde3792dbbb824db93",
};
const PINS_L = {
    "render/spriteStackTableThree.js": "68dbf467c85ed1efb16ad33128647e54", "render/spriteStackOverdraw.mjs": "29e0eb2fa0aeb9695873cfa49cc52de0", "render/spriteStackLab.mjs": "9f992f105b53136058248938216e5d43",
    "sprite-stack-lab.html": "38687e53fee9299a64b434d7c5def315", "tools/ship/spriteStackL-selfcheck.mjs": "058d0716ac2e92d12ee79258442b6c86", "tools/ship/spriteStackLRun-selfcheck.mjs": "726dd16d58ca37399c4405c9d69b9b00",
    "tools/ship/spriteStackOvRun-selfcheck.mjs": "c812231a32afccbc9eda01b1d91298be", "tools/ship/spriteStackL-preround.json": "5b41b200ee8cc2d1fa8e68eb43d246c0",
};
{
    const all = { ...PINS, ...PINS_L };
    const bad = Object.entries(all).filter(([f, h]) => !fs.existsSync(path.join(ENG, f)) || md5(f) !== h).map(([f]) => f);
    ok("the 21 pinned files of Rounds K and L and Round L's own 8 files are byte-identical to the md5s of the doc (29 of 29; render/spriteStackTableThree.js is not edited at all)", Object.keys(PINS).length === 21 && Object.keys(PINS_L).length === 8 && !bad.length, bad.length ? "changed: " + bad.join(", ") : "29 of 29");
    const unwritten = Object.entries(all).filter(([f, h]) => !DOC.includes(h)).map(([f]) => f);
    ok("every pinned md5 is written in the doc (13.1, 15.1 or 17.1), so a pin cannot drift from the register without this row going red", !unwritten.length, unwritten.join(", "));
    const rec = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/spriteStackL-preround.json"), "utf8"));
    ok("the pre-round record of the four table frames is Round L's, still: four 64-hex SHA-256 values for stack and mesh at N = 60 and 6000", Object.keys(rec.frames).sort().join() === "mesh60,mesh6000,stack60,stack6000" && Object.values(rec.frames).every((f) => /^[0-9a-f]{64}$/.test(f.sha256)));
}

// ============================================================================================================================================
sec("3. THE TIGHT MODULE (render/spriteStackTight.mjs)");
const MODELS = TB.buildModels(THREE, voxelizeObject), STACKS = MODELS.map((m) => m.stack), MERGED = TB.mergeStacks(STACKS), view = VIEWS[TB.TABLE.view];
const ATLAS = { data: MERGED.atlas.data, width: MERGED.atlas.width, height: MERGED.atlas.height, cols: MERGED.atlas.cols };
const RECTS = TI.tileRects(ATLAS, MERGED.foot);
{
    const src = fs.readFileSync(path.join(ENG, "render/spriteStackTight.mjs"), "utf8");
    const imports = [...src.matchAll(/^import (?:.* from )?"(.*)";$/gm)].map((m) => m[1]);
    ok("the module imports render/spriteStack.mjs, render/spriteStackTable.mjs and render/spriteStackOverdraw.mjs and nothing else (no three, no fs, no DOM)", imports.slice().sort().join() === "./spriteStack.mjs,./spriteStackOverdraw.mjs,./spriteStackTable.mjs" && !/\b(document|window|THREE)\b|node:/.test(src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")));
    ok("the module is ASCII only", !/[^\x00-\x7F]/.test(src));
    ok("a texel is occupied at alpha byte 128 and not at 127, which is where STACK_FRAG's `c.a < 0.5` flips (127 / 255 = 0.498, 128 / 255 = 0.502)", TI.OCCUPIED_ALPHA === 128 && 127 / 255 < 0.5 && 128 / 255 >= 0.5 && /if \(c\.a < 0\.5\) discard;/.test(STACK_FRAG));
    // made-up atlases: 2 x 2 tiles of 4 x 3 texels (FX 4, FZ 3), tile t at column t % 2, row floor(t / 2)
    const FX = 4, FZ = 3, W = 8, H = 6, mk = () => ({ data: new Uint8Array(W * H * 4), width: W, height: H, cols: 2 });
    const put = (a, t, x, z, al) => { a.data[(((Math.floor(t / 2)) * FZ + z) * W + (t % 2) * FX + x) * 4 + 3] = al; };
    const A = mk(); put(A, 0, 1, 1, 255); put(A, 0, 2, 2, 255); put(A, 0, 0, 0, 127); put(A, 1, 0, 0, 128); put(A, 1, 3, 2, 255); put(A, 3, 3, 0, 255);
    const R = TI.tileRects(A, [FX, FZ]);
    ok("tileRects on a made-up atlas: four tiles; tile 0 holds two texels at (1,1) and (2,2) and a transparent one at alpha 127 that does NOT count (rect x 1, z 1, 2 x 2); tile 1 holds alpha 128 at (0,0) and 255 at (3,2) (the whole 4 x 3); tile 2 is empty (zero rect); tile 3 is the single texel (3,0) in the last row and column", R.length === 4 && eq(R[0], { x0: 1, z0: 1, w: 2, h: 2, area: 4 }) && eq(R[1], { x0: 0, z0: 0, w: 4, h: 3, area: 12 }) && eq(R[2], { x0: 0, z0: 0, w: 0, h: 0, area: 0 }) && eq(R[3], { x0: 3, z0: 0, w: 1, h: 1, area: 1 }), JSON.stringify(R.map((r) => r.area)));
    const aS = new Float32Array([0, 0, 0, 0, 3, 5, 1, 2, 1, 9, 9, 9]), ir = TI.instanceRects(R, aS);
    ok("instanceRects gives each instance the rect of its tile (aSlice's first number), 4 numbers an instance, and refuses a tile that has no rect", ir.length === 12 && eq(Array.from(ir.subarray(0, 4)), [1, 1, 2, 2]) && eq(Array.from(ir.subarray(4, 8)), [3, 0, 1, 1]) && eq(Array.from(ir.subarray(8, 12)), [0, 0, 4, 3]) && throws(() => TI.instanceRects(R, new Float32Array([7, 0, 0, 0]))));
    // the real merged atlas, by a second formulation: every occupied texel is inside its tile's rect, and each of the rect's four sides has an occupied texel on it
    let contained = true, minimal = true, tilesUsed = new Set(MERGED.slices.map((s) => s.tile)), occupiedTexels = 0;
    const alphaAt = (t, x, z) => ATLAS.data[((Math.floor(t / ATLAS.cols) * MERGED.foot[1] + z) * ATLAS.width + (t % ATLAS.cols) * MERGED.foot[0] + x) * 4 + 3];
    for (const t of tilesUsed) {
        const r = RECTS[t], side = { l: false, r: false, t: false, b: false };
        for (let z = 0; z < MERGED.foot[1]; z++) for (let x = 0; x < MERGED.foot[0]; x++) {
            if (alphaAt(t, x, z) < 128) continue;
            occupiedTexels++;
            if (x < r.x0 || x >= r.x0 + r.w || z < r.z0 || z >= r.z0 + r.h) contained = false;
            if (x === r.x0) side.l = true; if (x === r.x0 + r.w - 1) side.r = true; if (z === r.z0) side.t = true; if (z === r.z0 + r.h - 1) side.b = true;
        }
        if (!(side.l && side.r && side.t && side.b) || r.area !== r.w * r.h || r.area <= 0) minimal = false;
    }
    ok("MA1 on the table's own merged atlas: every occupied texel of every tile in use is inside its tile's rect (contained), and each of the rect's four sides has an occupied texel on it (minimal); every tile in use has a rect of positive area", contained && minimal && tilesUsed.size === MERGED.tiles && RECTS.length >= MERGED.tiles, `${tilesUsed.size} tiles, ${occupiedTexels} occupied texels, ${RECTS.length} rects`);
    ok("every rect lies inside its tile (x0 + w <= FX, z0 + h <= FZ)", RECTS.every((r) => r.x0 >= 0 && r.z0 >= 0 && r.x0 + r.w <= MERGED.foot[0] && r.z0 + r.h <= MERGED.foot[1]));
    // the shader text
    const d = TI.lineDiff(STACK_VERT, TI.TIGHT_VERT);
    ok("MA2: the tight vertex shader is the frozen STACK_VERT with one line added (`attribute vec4 aRect;`) and one line changed (the `local` line), the rest identical", d.added === 1 && d.changed === 1 && d.removed === 0 && d.restSame && /attribute vec4 aRect;/.test(TI.TIGHT_VERT) && /vec2 local = aRect\.xy \+ position\.xz \* aRect\.zw;/.test(TI.TIGHT_VERT) && !/position\.xz \* uFoot/.test(TI.TIGHT_VERT), JSON.stringify(d));
    ok("the tight vertex shader still uses uFoot for the centring and the texture coordinate (`d = local - 0.5 * uFoot`, `vUv = (... * uFoot + local) / ...`), and the fragment shader IS the frozen STACK_FRAG", /local - 0\.5 \* uFoot/.test(TI.TIGHT_VERT) && /\* uFoot \+ local\)/.test(TI.TIGHT_VERT) && TI.TIGHT_FRAG === STACK_FRAG);
    ok("lineDiff counts what it should on made-up texts: identical 0 and 0; one inserted line 1 added; one line changed 1 changed; two lines changed 2 changed; a removed line 1 removed", eq(TI.lineDiff("a\nb\nc", "a\nb\nc"), { added: 0, changed: 0, removed: 0, restSame: true }) && TI.lineDiff("a\nb\nc\nd", "a\nb\nX\nc\nd").added === 1 && TI.lineDiff("a\nb\nc\nd", "a\nX\nc\nd").changed === 1 && TI.lineDiff("a\nb\nc\nd\ne", "a\nX\nc\nY\ne").changed === 2 && TI.lineDiff("a\nb\nc\nd", "a\nc\nd").removed === 1);
    // the reversal
    const arr = new Float32Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    ok("reverseBlocks reverses the BLOCKS and keeps each block's numbers in order (stride 4 and stride 2), twice is the identity, and a length that is not a whole number of blocks is refused", eq(Array.from(TI.reverseBlocks(arr, 4)), [9, 10, 11, 12, 5, 6, 7, 8, 1, 2, 3, 4]) && eq(Array.from(TI.reverseBlocks(arr, 2)), [11, 12, 9, 10, 7, 8, 5, 6, 3, 4, 1, 2]) && eq(Array.from(TI.reverseBlocks(TI.reverseBlocks(arr, 4), 4)), Array.from(arr)) && throws(() => TI.reverseBlocks(new Float32Array(7), 4)));
    const aSlice = new Float32Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), aTurn = new Float32Array([1, 0, 0, 1, 0.5, 0.25]);
    const s0 = TI.sortedRows(aSlice, aTurn), s1 = TI.sortedRows(TI.reverseBlocks(aSlice, 4), TI.reverseBlocks(aTurn, 2)), s2 = TI.sortedRows(TI.reverseBlocks(aSlice, 4), aTurn), s3 = TI.sortedRows(aSlice.map((v, i) => (i === 5 ? 99 : v)), aTurn);
    ok("MC1's set check (sortedRows): the reversed instances are the same set; reversing aSlice but not aTurn (a block pulled apart) is a DIFFERENT set; one number changed is a different set", eq(s0, s1) && !eq(s0, s2) && !eq(s0, s3));
}

// ============================================================================================================================================
sec("4. THE AREA ARITHMETIC, THE READ (MA4 and MA7, read once, on this gate's first complete run)");
const ARITH = TI.tightArith(STACKS, MERGED, RECTS, view, TB.TABLE_FRAME), DEFAULT_ARITH = OD.arithOf(STACKS, MERGED, view, TB.TABLE_FRAME);
{
    const share6 = ARITH.perPixelTight[6000] / ARITH.perPixelDefault[6000];
    ok("the default side of the arithmetic is Round L's: 85.33 fragments per frame pixel and 76,800 instances at N = 6000", Math.abs(ARITH.perPixelDefault[6000] - DEFAULT_ARITH.perPixel[6000]) < 1e-9 && ARITH.instances[6000] === DEFAULT_ARITH.instances[6000] && ARITH.instances[6000] === 76800 && Math.abs(ARITH.perPixelDefault[6000] - 85.3333) < 0.001, `${ARITH.perPixelDefault[6000].toFixed(4)}, ${ARITH.instances[6000]} instances`);
    ok("MA7: the two computations of the tight area (closed form and the shoelace area of every rect mapped through the oblique matrix) agree to 1e-6 (read from the raw worst difference, not only from the module's flag), and the figure at N = 6000 is 100 times the figure at N = 60 within 1 percent", ARITH.agree && ARITH.worst <= 1e-6 && ARITH.ratio >= 99 && ARITH.ratio <= 101, `worst relative difference ${ARITH.worst.toExponential(2)}, ratio ${ARITH.ratio.toFixed(3)}`);
    ok("MA4 (the read): the tight quads' unclipped fragments per frame pixel at N = 6000 are 0.20 to 0.45 of the default's", share6 >= 0.20 && share6 <= 0.45, `${share6.toFixed(4)} of the area: ${ARITH.perPixelTight[6000].toFixed(2)} against ${ARITH.perPixelDefault[6000].toFixed(2)} fragments per frame pixel (the register's hand estimate was 0.31 and 26.4)`);
    // an independent recount of the texels at N = 60 from the rects and the slice counts, not through tightArith
    let texels = 0; KINDS_LOOP: for (const [mi, kind] of TB.KINDS.entries()) { const nObj = TB.tableLayout().filter((o) => o.kind === kind).length; for (let k = 0; k < MERGED.counts[mi]; k++) texels += nObj * RECTS[MERGED.slices[MERGED.first[mi] + k].tile].area; }
    ok("an independent recount of the tight texels at N = 60 (12 bumpers, 48 posts, each slice's rect area) equals tightArith's", texels === ARITH.totals[60].texels && ARITH.totals[60].fullTexels === 60 * 0 + (12 * MERGED.counts[0] + 48 * MERGED.counts[1]) * MERGED.foot[0] * MERGED.foot[1], `${texels} of ${ARITH.totals[60].fullTexels}`);
    // the two computations told apart: rects whose stated area is double their width times height make the closed form twice the mapped corners' area, so a gate that cannot see disagreement goes red here
    const BAD = TI.tightArith(STACKS, MERGED, RECTS.map((r) => ({ ...r, area: r.area * 2 })), view, TB.TABLE_FRAME);
    ok("tightArith tells its two computations apart: rects stating twice their true area give a worst relative difference of 0.5 (|2m - m| / 2m) and agree false, and a half-stated area also reads false", Math.abs(BAD.worst - 0.5) < 1e-9 && BAD.agree === false && TI.tightArith(STACKS, MERGED, RECTS.map((r) => ({ ...r, area: r.area / 2 })), view, TB.TABLE_FRAME).agree === false, `worst ${BAD.worst.toFixed(6)}`);
    ok("the share of the area is the same at N = 60, 600 and 6000 (the crowd has the table's one bumper in five)", Math.abs(ARITH.fraction[60] - ARITH.fraction[600]) < 1e-12 && Math.abs(ARITH.fraction[60] - ARITH.fraction[6000]) < 1e-12, `${ARITH.fraction[60].toFixed(4)}`);
    ok("instance counts are the same for tight and default (tight quads change area, not instances): 1,536 triangles at N = 60 means 768 instances", ARITH.instances[60] === DEFAULT_ARITH.instances[60] && ARITH.instances[60] * 2 === 1536);
    say(`THE READ (MA4, MA7), said plainly: tight quads cover ${(100 * ARITH.fraction[6000]).toFixed(1)} percent of the full quads' texel area (bumper slices ${MERGED.counts[0]}, post slices ${MERGED.counts[1]}); ${ARITH.perPixelTight[6000].toFixed(2)} unclipped fragments per frame pixel at N = 6000 against ${ARITH.perPixelDefault[6000].toFixed(2)}; the register's hand estimate was 0.31 and 26.4.`);
}

// ============================================================================================================================================
sec("5. THE CELLS, THE ROWS AT THEIR BOUNDS, THE WORDS");
{
    const ids = TI.CELLS.map((c) => c.id);
    ok("twelve cells (the register's 17.2 counts thirteen; the list it gives is twelve, and the twelve are built): N = 60, 600, 6000 on the default stack, the tight stack and the mesh, then at 6000 half pixels, reversed order and tight reversed", ids.join() === "stack60,tight60,mesh60,stack600,tight600,mesh600,stack6000,tight6000,mesh6000,stack6000_pr05,order6000,tightorder6000" && new Set(ids).size === 12);
    ok("the three N = 60 cells are not scored; every other cell is", TI.CELLS.filter((c) => c.scored === false).map((c) => c.id).join() === "stack60,tight60,mesh60" && TI.CELLS.filter((c) => c.scored !== false).length === 9);
    ok("the clock is Round L's (2 warm-up frames, 9 blocks of 20 renders, two passes: 18 blocks a cell on the rig), a short one for the software launch", eq(TI.CLOCK_RIG, { warm: 2, reps: 9, K: 20 }) && TI.PASSES === 2 && eq(TI.CLOCK_SOFT, { warm: 1, reps: 2, K: 2 }));
    ok("every mechanics cell and every spread cell is a cell, the spread cells are the four N = 6000 cells that carry the reading, the half-pixel cell is the only one with a knob (pixelRatio 0.5), and the registered bounds are literal", TI.MECHANICS_CELLS.every((id) => ids.includes(id)) && TI.SPREAD_CELLS.join() === "stack6000,tight6000,mesh6000,stack6000_pr05" && TI.CELLS.filter((c) => c.knobs && c.knobs.pixelRatio !== undefined).map((c) => c.id + "=" + c.knobs.pixelRatio).join() === "stack6000_pr05=0.5" && TI.CELLS.every((c) => (c.id === "stack6000_pr05" ? Object.keys(c.knobs).join() === "pixelRatio" : Object.keys(c.knobs).length === 0)) && eq({ ...TI.BOUNDS }, { areaLow: 0.20, areaHigh: 0.45, picturePixels: 92, cutTight: 0.40, lineTol: 0.25, tightVsDefault600: 1.05, ctlStackLow: 0.72, ctlStackHigh: 1.20, ctlMeshLow: 0.315, ctlMeshHigh: 0.525, spread: 1.5, orderCut: 0.15, tightOrder: 0.90, gateSeconds: 200, framePixels: 921600 }));
    // made-up reads
    const cellsOf = (o) => Object.fromEntries(Object.entries(o).map(([id, v]) => [id, { blocks: Array.isArray(v) ? v : [v, v, v, v] }]));
    const base = { stack6000: 0.96, tight6000: 0.40, mesh6000: 0.42, stack6000_pr05: 0.325, stack600: 0.165, tight600: 0.165, mesh600: 0.115, order6000: 0.80, tightorder6000: 0.35 };
    const arith = { perPixelDefault: { 6000: 85.3333 }, perPixelTight: { 6000: 26.4 }, agree: true, ratio: 100, worst: 0 };
    const pics = (o = {}) => ({ 60: { shaDefault: "a", shaTight: "a", diffTight: 0, diffReversed: 0 }, 6000: { shaDefault: "b", shaTight: "b", diffTight: 0, diffReversed: 0 }, ...o });
    const mech = (o = {}) => [{ id: "tight6000", tight: true, calls: 1, triangles: 153600, instances: 76800, expectTriangles: 153600, expectInstances: 76800, aRectLen: 307200, vertHasRect: true, vertSame: false, fragSame: true, buffer: [1280, 720], expectBuffer: [1280, 720], ...o }, { id: "stack6000", tight: false, calls: 1, triangles: 153600, instances: 76800, expectTriangles: 153600, expectInstances: 76800, aRectLen: 0, vertHasRect: false, vertSame: true, fragSame: true, buffer: [1280, 720], expectBuffer: [1280, 720] }];
    const good = (o = {}) => ({ rects: true, shader: { added: 1, changed: 1, removed: 0, restSame: true, fragSame: true }, mechanics: mech(), arith, cells: cellsOf(base), pictures: pics(), sets: { 60: true, 6000: true }, ...o });
    const R = (o) => byId(TI.tightRows(good(o)));
    const withCell = (id, v) => ({ cells: cellsOf({ ...base, [id]: v }) });
    ok("on a read inside every bound all rows read here (MA1 to MC4) hold; with nothing read every row says NOT READ (null), never a pass", TI.tightRows(good()).length === 18 && TI.tightRows(good()).every((r) => r.held === true) && TI.tightRows({}).every((r) => r.held === null), TI.tightRows(good()).filter((r) => r.held !== true).map((r) => r.id).join());
    ok("MA1, MA2 and MA3 are hard rows and miss on a failed rect check, a shader that differs by two lines or whose fragment text changed, and a tight scene with two calls, a different triangle count, a missing aRect or a wrong buffer", R({ rects: false }).MA1.held === false && R({ shader: { added: 1, changed: 2, removed: 0, restSame: true, fragSame: true } }).MA2.held === false && R({ shader: { added: 1, changed: 1, removed: 0, restSame: true, fragSame: false } }).MA2.held === false && R({ shader: { added: 1, changed: 1, removed: 0, restSame: false, fragSame: true } }).MA2.held === false
        && R({ mechanics: mech({ calls: 2 }) }).MA3.held === false && R({ mechanics: mech({ triangles: 153598 }) }).MA3.held === false && R({ mechanics: mech({ aRectLen: 0 }) }).MA3.held === false && R({ mechanics: mech({ buffer: [640, 360] }) }).MA3.held === false && R({ mechanics: mech({ instances: 76799 }) }).MA3.held === false
        && R({ mechanics: mech({ buffer: [1280, 360] }) }).MA3.held === false && R({ mechanics: mech({ buffer: [640, 720] }) }).MA3.held === false && R({ mechanics: mech({ vertHasRect: false }) }).MA3.held === false && R({ mechanics: mech({ fragSame: false }) }).MA3.held === false
        && R({ mechanics: mech().map((m, i) => (i === 1 ? { ...m, aRectLen: 4 } : m)) }).MA3.held === false && R({ mechanics: mech().map((m, i) => (i === 1 ? { ...m, vertSame: false } : m)) }).MA3.held === false && R({ mechanics: mech().map((m, i) => (i === 1 ? { ...m, fragSame: false } : m)) }).MA3.held === false && R({ mechanics: mech().map((m, i) => (i === 1 ? { ...m, expectTriangles: 1 } : m)) }).MA3.held === false && R({ mechanics: [] }).MA3.held === null);
    const arithAt = (share) => ({ ...arith, perPixelTight: { 6000: 85.3333 * share } });
    ok("MA4's band is 0.20 to 0.45 of the default's area: 0.20 and 0.45 hold, 0.199 and 0.451 miss", R({ arith: arithAt(0.20) }).MA4.held === true && R({ arith: arithAt(0.45) }).MA4.held === true && R({ arith: arithAt(0.199) }).MA4.held === false && R({ arith: arithAt(0.451) }).MA4.held === false);
    ok("MA5 (equal SHA-256 at both N) misses when either hash differs; MA6 (at most 92 differing pixels at both N) holds at 92 and misses at 93 at either N", R({ pictures: pics({ 60: { shaDefault: "a", shaTight: "x", diffTight: 3, diffReversed: 0 } }) }).MA5.held === false && R({ pictures: pics({ 6000: { shaDefault: "b", shaTight: "y", diffTight: 3, diffReversed: 0 } }) }).MA5.held === false
        && R({ pictures: pics({ 60: { shaDefault: "a", shaTight: "x", diffTight: 92, diffReversed: 0 } }) }).MA6.held === true && R({ pictures: pics({ 60: { shaDefault: "a", shaTight: "x", diffTight: 93, diffReversed: 0 } }) }).MA6.held === false && R({ pictures: pics({ 6000: { shaDefault: "b", shaTight: "y", diffTight: 93, diffReversed: 0 } }) }).MA6.held === false);
    ok("MA7 misses when the two area computations disagree, or the N = 6000 figure is not 100 times N = 60's", R({ arith: { ...arith, agree: false } }).MA7.held === false && R({ arith: { ...arith, ratio: 98.9 } }).MA7.held === false && R({ arith: { ...arith, ratio: 101.1 } }).MA7.held === false);
    ok("MB1's bound is the tight stack at most 0.60 of the default stack: 0.576 ms holds (0.96 x 0.6), 0.5761 misses", R(withCell("tight6000", 0.576)).MB1.held === true && R(withCell("tight6000", 0.5761)).MB1.held === false);
    const pred = TI.lineAt(26.4 * 921600, 85.3333 * 921600, 0.96, 0.325), at0 = (f) => R(withCell("tight6000", pred * f));
    ok("MB2's band is the tight time within 25 percent of the same launch's fragment line: 0.75 and 1.25 times the line hold, 0.74 and 1.26 miss; the line itself passes through the default cell and the half-pixel cell", at0(0.75).MB2.held === true && at0(1.25).MB2.held === true && at0(0.74).MB2.held === false && at0(1.26).MB2.held === false && Math.abs(TI.lineAt(85.3333, 85.3333, 0.96, 0.325) - 0.96) < 1e-12 && Math.abs(TI.lineAt(85.3333 / 4, 85.3333, 0.96, 0.325) - 0.325) < 1e-12, `the line at the tight fragments: ${pred.toFixed(4)} ms`);
    ok("MB3's bound is the tight stack no slower than the mesh: equal holds, one part in a thousand over misses", R(withCell("tight6000", 0.42)).MB3.held === true && R(withCell("tight6000", 0.42042)).MB3.held === false);
    ok("MB4's bound is tight at most 1.05 times the default at N = 600: 1.05 holds, 1.051 misses", R(withCell("tight600", 0.165 * 1.05)).MB4.held === true && R(withCell("tight600", 0.165 * 1.051)).MB4.held === false);
    ok("MB5's controls are the default stack in 0.720 to 1.200 ms AND the mesh in 0.315 to 0.525: each edge holds, each just outside misses, and one control in range with the other out misses", R(withCell("stack6000", 0.72)).MB5.held === true && R(withCell("stack6000", 1.2)).MB5.held === true && R(withCell("stack6000", 0.719)).MB5.held === false && R(withCell("stack6000", 1.201)).MB5.held === false && R(withCell("mesh6000", 0.315)).MB5.held === true && R(withCell("mesh6000", 0.525)).MB5.held === true && R(withCell("mesh6000", 0.314)).MB5.held === false && R(withCell("mesh6000", 0.526)).MB5.held === false);
    ok("MB6 reads the four N = 6000 cells: a spread of exactly 1.5 holds in each, 1.51 in any one misses (the N = 60 and 600 cells are not read)", ["stack6000", "tight6000", "mesh6000", "stack6000_pr05"].every((id) => R(withCell(id, [1, 1.5, 1.2, 1.3])).MB6.held === true && R(withCell(id, [1, 1.51, 1.2, 1.3])).MB6.held === false) && R(withCell("stack600", [1, 9, 1, 1])).MB6.held === true);
    ok("MB7 holds when the tight stack's slowest block is below the default stack's fastest and misses when they touch (equal) or overlap", R({ cells: cellsOf({ ...base, tight6000: [0.4, 0.5, 0.41], stack6000: [0.9, 1.0, 0.95] }) }).MB7.held === true && R({ cells: cellsOf({ ...base, tight6000: [0.4, 0.9, 0.41], stack6000: [0.9, 1.0, 0.95] }) }).MB7.held === false && R({ cells: cellsOf({ ...base, tight6000: [0.4, 0.95, 0.41], stack6000: [0.9, 1.0, 0.95] }) }).MB7.held === false);
    ok("MC1 holds only when the sorted instance rows are the same at both N, and misses when either differs", R({ sets: { 60: true, 6000: false } }).MC1.held === false && R({ sets: { 60: false, 6000: true } }).MC1.held === false && R({ sets: { 60: true } }).MC1.held === null);
    ok("MC2's bound is at most 92 differing pixels of the reversed-order frame at both N: 92 holds, 93 misses at either", R({ pictures: pics({ 60: { shaDefault: "a", shaTight: "a", diffTight: 0, diffReversed: 92 } }) }).MC2.held === true && R({ pictures: pics({ 60: { shaDefault: "a", shaTight: "a", diffTight: 0, diffReversed: 93 } }) }).MC2.held === false && R({ pictures: pics({ 6000: { shaDefault: "b", shaTight: "b", diffTight: 0, diffReversed: 93 } }) }).MC2.held === false);
    ok("MC3's bound is the reversed order cutting the default stack's time by at least 15 percent: 0.816 ms holds (0.96 x 0.85), 0.8161 misses", R(withCell("order6000", 0.816)).MC3.held === true && R(withCell("order6000", 0.8161)).MC3.held === false);
    ok("MC4's bound is the tight stack in reversed order at most 0.90 of the tight stack in default order: 0.36 holds, 0.3601 misses", R(withCell("tightorder6000", 0.36)).MC4.held === true && R(withCell("tightorder6000", 0.3601)).MC4.held === false);
    ok("a cell with no blocks reads NOT READ (null) in every time row that names it, never a miss and never a hold", byId(TI.tightRows({ ...good(), cells: cellsOf({ ...base, tight6000: [] }) })).MB1.held === null && byId(TI.tightRows({ ...good(), cells: cellsOf({ ...base, tight6000: [] }) })).MB3.held === null && byId(TI.tightRows({ ...good(), cells: cellsOf({ ...base, order6000: [] }) })).MC3.held === null);
    // the words
    const W = (o) => TI.tightWords({ cells: cellsOf({ ...base, ...o }) });
    ok("the words: a cut of 40 percent or more names the quad area (`BY 60.0 PERCENT`), under 15 percent says the fragment count is not what the time follows, between says PARTLY", /BY 60\.0 PERCENT \(THE QUAD AREA WAS A MAIN COST\)/.test(W({ tight6000: 0.384 })) && /DID NOT CUT THE STACK PATH'S TIME \(THE FRAGMENT COUNT IS NOT WHAT THE TIME FOLLOWS/.test(W({ tight6000: 0.83 })) && /\(PARTLY\)/.test(W({ tight6000: 0.72 })) && /AT N = 6000 BY 40\.0 PERCENT \(THE QUAD AREA/.test(W({ tight6000: 0.576 })) && /BY 40\.0 PERCENT \(PARTLY\)/.test(W({ tight6000: 0.5761 })) && /BY 32\.3 PERCENT \(PARTLY\)/.test(W({ tight6000: 0.65 })) && /BY 15\.0 PERCENT \(PARTLY\)/.test(W({ tight6000: 0.816 })) && /DID NOT CUT THE STACK PATH'S TIME/.test(W({ tight6000: 0.8161 })));
    ok("the words: the ratio sentence says NOT SLOWER at 1.000 or less and STILL <r> TIMES above it; the order sentence names early depth rejection at 15 percent or more and says DID NOT CUT below it", /NOT SLOWER THAN INSTANCED MESHES AT N = 6000 \(1\.000 TIMES\)/.test(W({ tight6000: 0.42 })) && /STILL 1\.100 TIMES THE INSTANCED MESHES/.test(W({ tight6000: 0.462 })) && /FRONT-TO-BACK ORDER CUT THE TIME BY 15\.0 PERCENT \(EARLY DEPTH REJECTION SURVIVES THE DISCARD ON THIS CARD\)/.test(W({ order6000: 0.816 })) && /FRONT-TO-BACK ORDER DID NOT CUT THE TIME BY 15 PERCENT \(10\.0 PERCENT\)/.test(W({ order6000: 0.864 })) && /NOT READ/.test(TI.tightWords({ cells: {} })));
}

// ============================================================================================================================================
sec("6. THE ADAPTER, THE PAGE AND THE RUN GATE (static facts)");
{
    const stripC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");   // code only: a comment that quotes a line must not satisfy a check on the line
    const adFull = fs.readFileSync(path.join(ENG, "render/spriteStackTightThree.js"), "utf8"), ad = stripC(adFull);
    const imports = [...ad.matchAll(/^import (?:.* from )?"(.*)";$/gm)].map((m) => m[1]);
    ok("the adapter imports render/spriteStackTableThree.js (unedited) and render/spriteStackTight.mjs and nothing else; it imports no three and is ASCII only", imports.slice().sort().join() === "./spriteStackTableThree.js,./spriteStackTight.mjs" && !/from "three"|vendor\/three/.test(ad) && !/[^\x00-\x7F]/.test(adFull));
    ok("the adapter builds the default scene with tableScene on the STACK path, refuses a wrong order or a non-boolean tight, and changes only the vertex shader text, the instance attributes and aRect (it never assigns the fragment shader)", /tableScene\(THREE, voxelizeObject, canvas, \{ n, path: "stack", \.\.\.cost \}\)/.test(ad) && /order is default or reversed/.test(ad) && /tight is true or false/.test(ad) && /material\.vertexShader = TIGHT_VERT/.test(ad) && !/fragmentShader\s*=/.test(ad));
    const gateP = path.join(ENG, "tools/ship/spriteStackMRun-selfcheck.mjs"), pageP = path.join(ENG, "sprite-stack-tight.html");
    if (!fs.existsSync(pageP) || !fs.existsSync(gateP)) say("the page and the Run gate are not both written yet: their static facts are NOT READ here");
    else {
        const page = stripC(fs.readFileSync(pageP, "utf8")), gate = stripC(fs.readFileSync(gateP, "utf8"));
        ok("the page imports the adapter and the table scene, exposes window.__tight and sets a ready flag, and its canvases fill their width (the canvasFill rule)", /spriteStackTightThree\.js/.test(page) && /window\.__tight = \{/.test(page) && /window\.__tightReady = true/.test(page) && /width:\s*100%/.test(page));
        ok("the Run gate reads its forecasts from section 17 by `^| (M[ABCH]\\d) |` and holds the register's commit 5ac9b2f74", /\(M\[ABCH\]\\d\)/.test(gate) && /const REG_COMMIT = "5ac9b2f74";/.test(gate));
    }
}

// ============================================================================================================================================
REPORT.table("Arm A: the tight quads' share of the full quads' texel area, and unclipped fragments per frame pixel (pure arithmetic; one full quad is " + MERGED.foot.join(" x ") + " texels at V5)", ["N objects", "instances", "tight texels", "full texels", "share", "default fragments per frame pixel", "tight fragments per frame pixel"],
    [60, 600, 6000].map((N) => [N, ARITH.instances[N], ARITH.totals[N].texels, ARITH.totals[N].fullTexels, Math.round(10000 * ARITH.fraction[N]) / 10000, Math.round(1000 * ARITH.perPixelDefault[N]) / 1000, Math.round(1000 * ARITH.perPixelTight[N]) / 1000]));
const secs = (Date.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${secs.toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
