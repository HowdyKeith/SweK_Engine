// WebGLEngine/tools/ship/bomberScale4Nose2-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4Nose2.mjs (docs/BOMBER-SCALE4-NOSE2.md). Run: node tools/ship/bomberScale4Nose2-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-21, before any fight of the round, each restored after:
//   M1 the window leaves out the closing test                 -> 2 red (seed 15, the source row)
//   M2 the check compares against fire alone (held dropped)  -> 1 red (the source row only: seed 15 holds fire for a friend on no tick, so its row cannot see this)
//   M3 the window widened to 650 m                            -> 2 red (the constants row, seed 15)
//   M4 the agreement bar lowered to 90%                       -> 2 red (the constants row, the readings row)
//   M5 reading 3's "twice" made "once"                        -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4Nose2.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532]];
ok("!! seeds 3601-3632, fresh in the bomber line (the VOID run's 3501-3532 included); arms BASE and SHARP; window 350 m; agreement 99%", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 3601 + i)) &&
    T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["base", "sharp"]) && T.WINDOW_M === 350 && T.AGREE === 0.99 && path.basename(T.OUT) === "bomber-scale4-nose2.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-NOSE2.md"), "utf8");
ok("the registration says the same", /Fresh seeds 3601-3632/.test(note) && /within \*\*350 m\*\* of the bomber and \*\*closing\*\*/.test(note) && /`craft\.last\.fire \|\| craft\.last\.held`/.test(note) && /at least \*\*99%\*\*/.test(note));
ok("closing: approaching head-on is positive, opening is negative, abreast is zero", T.closingOf([0, 0, 0], [100, 0, 0], [500, 0, 0], [-100, 0, 0]) === 200 && T.closingOf([0, 0, 0], [-100, 0, 0], [500, 0, 0], [0, 0, 0]) === -100 &&
    T.closingOf([0, 0, 0], [0, 100, 0], [500, 0, 0], [0, 0, 0]) === 0);
const two = T.ARMS.map((a) => T.flyArm(15, a)), row = (f) => [f.bomberStatus, f.agree, f.checked, f.jets.map((j) => [j.ticks, j.winTicks, j.winTrig, j.fired0, j.minRel])], R15 = T.report(two);
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): every checked tick agrees with the arena's own trigger; the window's medians",
    J(two.map(row)) === J([["collided", 328, 328, [[129, 52, 9, 9, 0.6665], [102, 55, 0, 0, 1.4188], [97, 52, 10, 27, 0.268]]], ["destroyed", 595, 595, [[197, 54, 2, 1, 0.581], [201, 55, 5, 2, 0.171], [197, 54, 10, 16, 0.419]]]]) &&
    R15.base.medAbsPitch === 0.1197 && R15.base.medAbsYaw === 0.0264 && R15.sharp.medAbsPitch === 0.2214 && R15.sharp.medAbsYaw === 0.0216 && R15.sharp.allAbsYaw === 0.8852, J([two.map(row), R15]));
const jt = (p, y, w = 1) => ({ ticks: 1, winTicks: w, winTrig: 0, fired0: 0, minRel: 1, win: { absPitch: [p], absYaw: [y], pitch: [p], yaw: [y] }, all: { absPitch: [p], absYaw: [y] } });
const fz = (b, s, ag = [100, 100]) => [{ arm: "base", agree: ag[0], checked: 100, jets: [b, b] }, { arm: "sharp", agree: ag[1], checked: 100, jets: [s, s] }];
const R3 = T.reading(fz(jt(0.01, 0.01), jt(0.01, 0.03))), R2 = T.reading(fz(jt(0.01, 0.01), jt(0.03, 0.01))), Rn = T.reading(fz(jt(0.01, 0.01), jt(0.01, 0.019))), R1 = T.reading(fz(jt(0.01, 0.01), jt(0.01, 0.01, 0)));
const R99 = T.reading(fz(jt(0.01, 0.01), jt(0.01, 0.03), [100, 99])), R98 = T.reading(fz(jt(0.01, 0.01), jt(0.01, 0.03), [100, 98]));
ok("the readings as registered: yaw at twice both, pitch at twice both, 1.9x NOT SHOWN, no window tick at all is out of range; 99 of 100 ticks agreeing stands, 98 VOIDs every reading",
    R3.r3 === "THE NOSE IS OFF SIDEWAYS" && R3.r2 === "NOT SHOWN" && R2.r2 === "THE NOSE IS OFF IN PITCH" && R2.r3 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && R1.r1 === "IT NEVER GETS IN RANGE" && R3.r1 === "NOT SHOWN" &&
    R99.valid && R99.r3 === "THE NOSE IS OFF SIDEWAYS" && !R98.valid && R98.r1 === "VOID" && R98.r2 === "VOID" && R98.r3 === "VOID", J([R3, R2.r2, Rn.r3, R1.r1, R98.r3]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4Nose2.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the first run's recorder, imported unchanged; the check against the arena's own decision before the hold; the window is range AND closing; refuses to fly twice; this gate flies no seed of the round",
    /N1\.noseOf\(c\.state, b\.state, BM\.partCentres\(b\.bomber, b\.state\), c\.gun, c\.spec, c\.guide\)/.test(src) && /c\.last && \(c\.last\.fire \|\| c\.last\.held\)/.test(src) && /t\.range <= WINDOW_M && t\.closing/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
