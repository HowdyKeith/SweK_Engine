// WebGLEngine/tools/ship/bomberScale4SternNose-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4SternNose.mjs (docs/BOMBER-SCALE4-STERNNOSE.md). Run: node tools/ship/bomberScale4SternNose-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   P1 the check compares with the arena's trigger inverted     -> 1 red (seed 15: 0 of 373 agree)
//   P2 the pitch and yaw errors exchanged                       -> 1 red (seed 15's medians)
//   P3 the low bar moved to -0.02 rad                           -> 1 red (the constants row; the planted lows sit beyond both bars)
//   P4 reading 1's "twice" made "once"                          -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4SternNose.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432]];
ok("!! seeds 4501-4532, fresh in the bomber line; STERN and STERN SHARP; check 99%; low bar -0.05 rad", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 4501 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["stern", "stern-sharp"]) && T.AGREE === 0.99 && T.LOW === -0.05 && path.basename(T.OUT) === "bomber-scale4-sternnose.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-STERNNOSE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 4501-4532/.test(note) && /at least \*\*99%\*\*/.test(note) && /at most -0\.05 rad and STERN's is above -0\.05 rad/.test(note));
const two = T.ARMS.map((a) => T.flyArm(15, a)), row = (f) => [f.bomberStatus, f.agree, f.checked, f.jets.map((j) => [j.status, j.ticks, j.trig, j.minRel])], R15 = T.reading(two);
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): every checked tick agrees with the arena's trigger; its medians",
    J(two.map(row)) === J([["destroyed", 373, 373, [["airborne", 209, 110, 0.0254], ["airborne", 74, 0, 1.5697], ["airborne", 90, 52, 0.6977]]], ["destroyed", 600, 600, [["destroyed", 241, 17, 0.0715], ["airborne", 175, 17, 0.3018], ["airborne", 184, 109, 0.007]]]]) &&
    R15.per.stern.medAbsPitch === 0.0059 && R15.per["stern-sharp"].medAbsPitch === 0.0217 && R15.per["stern-sharp"].medDz === -16.5299 && R15.per["stern-sharp"].medAttitude === 0.0262, J([two.map(row), R15.per]));
const jt = (p, y) => ({ id: 1, status: "airborne", ticks: 1, trig: 0, minRel: 1, pitch: [p], yaw: [y], path: [p], attitude: [0], dz: [0], range: [300] });
const fz = (s, x, ag = 100) => [{ arm: "stern", agree: 100, checked: 100, jets: [s] }, { arm: "stern-sharp", agree: ag, checked: 100, jets: [x] }];
const Rp = T.reading(fz(jt(0.01, 0.01), jt(-0.06, 0.01))), Ry = T.reading(fz(jt(0.01, 0.01), jt(0.01, 0.03))), Rn = T.reading(fz(jt(0.01, 0.01), jt(-0.019, 0.01))), Rl = T.reading(fz(jt(-0.06, 0.01), jt(-0.07, 0.01))), Rv = T.reading(fz(jt(0.01, 0.01), jt(-0.06, 0.01), 98));
ok("the readings: pitch at twice both, yaw at twice both, 1.9x NOT SHOWN; low only when STERN is not low too; 98% VOIDs every reading",
    Rp.r1 === "THE NOSE IS OFF IN PITCH" && Rp.r3 === "THE NOSE POINTS LOW" && Rp.r2 === "NOT SHOWN" && Ry.r2 === "THE NOSE IS OFF SIDEWAYS" && Ry.r1 === "NOT SHOWN" && Rn.r1 === "NOT SHOWN" && Rl.r3 === "NOT SHOWN" &&
    !Rv.valid && Rv.r1 === "VOID" && Rv.r2 === "VOID" && Rv.r3 === "VOID" && T.report(fz(jt(0.01, 0.01), jt(-0.06, 0.01)))["stern-sharp"].medPitch === -0.06, J([Rp, Ry.r2, Rn.r1, Rl.r3, Rv.r1]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4SternNose.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the nose recorder and split, imported unchanged; the check against the arena's own decision; first attack only; refuses to fly twice; this gate flies no seed of the round",
    /N1\.noseOf\(c\.state, b\.state, BM\.partCentres\(b\.bomber, b\.state\), c\.gun, c\.spec, c\.guide\)/.test(src) && /ND\.splitOf\(c\.state, c\.spec, n\.pitchErr\)/.test(src) && /c\.last && \(c\.last\.fire \|\| c\.last\.held\)/.test(src) &&
    /c\.extra\(\)\.attacks !== 1 \|\| c\.reattackMode\(\) !== "attack"/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
