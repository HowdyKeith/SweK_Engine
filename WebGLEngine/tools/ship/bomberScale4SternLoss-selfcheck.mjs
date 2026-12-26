// WebGLEngine/tools/ship/bomberScale4SternLoss-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4SternLoss.mjs (docs/BOMBER-SCALE4-STERNLOSS.md). Run: node tools/ship/bomberScale4SternLoss-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   S1 the reach taken as 650 m (the jets' trigger), not the gunners' 450  -> 2 red (the reach row, seed 15)
//   S2 the bearing rate divided by r, not r^2                              -> 2 red (the relate row, seed 15)
//   S3 every attack recorded, not only the first                           -> 1 red (the source row only: astern no jet leaves its first attack on seed 15, so the fight cannot show it)
//   S4 reading 3's "half" made "the same"                                  -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4SternLoss.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332]];
ok("!! seeds 4401-4432, fresh in the bomber line; STERN and STERN SHARP; check 95%", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 4401 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["stern", "stern-sharp"]) && T.AGREE === 0.95 && path.basename(T.OUT) === "bomber-scale4-sternloss.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-STERNLOSS.md"), "utf8");
ok("the registration says the same", /Fresh seeds 4401-4432/.test(note) && /at least \*\*95%\*\*/.test(note) && /at least 1\.5 times STERN's/.test(note));
const gsrc = fs.readFileSync(path.join(HERE, "..", "..", "physics", "mechanics", "gunSeats.mjs"), "utf8"), bsrc = fs.readFileSync(path.join(HERE, "..", "..", "brain", "bomberFight.mjs"), "utf8");
ok("!! the gunners' reach is 450 m: `regular` names no maxRange, the seats are built handGunner({ seed, ...opts }), and handGunner's default is 450", T.REACH_M === 450 && BF.GUNNERS.regular.maxRange === undefined &&
    /GS\.handGunner\(\{ seed: seed \* 10 \+ k, \.\.\.opts \}\)/.test(bsrc) && /export function handGunner\(\{[^}]*maxRange = 450/.test(gsrc));
const a = T.relateOf([0, 300, 1010], [100, 0, 0], [0, 0, 1000], [100, 0, 0]), b = T.relateOf([0, 300, 1000], [130, 0, 0], [0, 0, 1000], [100, 0, 0]), c = T.relateOf([-300, 0, 1000], [130, 0, 0], [0, 0, 1000], [100, 0, 0]);
ok("!! relate: range and height; a jet flying alongside at the same speed has no bearing rate; 30 m/s across 300 m is 0.1 rad/s; closing straight astern is none", Math.abs(a.range - Math.hypot(300, 10)) < 1e-9 && a.dz === 10 && a.rate === 0 &&
    Math.abs(b.rate - 0.1) < 1e-12 && c.rate === 0, J([a, b, c]));
const two = T.ARMS.map((x) => T.flyArm(15, x)), row = (f) => [f.bomberStatus, f.jets.map((j) => [j.status, j.inReach, j.secs])];
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT)", J(two.map(row)) === J([["destroyed", [["airborne", 124, 4.1333], ["airborne", 0, 0], ["airborne", 0, 0]]], ["destroyed", [["destroyed", 151, 5.0333], ["airborne", 54, 1.8], ["airborne", 74, 2.4667]]]]) &&
    J(T.report(two)["stern-sharp"]) === J({ jets: 3, lost: 1, lostSeen: 1, medSecs: 2.4667, medAbsDz: 13.1604, medDz: -13.1604, medRate: 0.0167, medRange: 367, medToLoss: 5.0333 }), J([two.map(row), T.report(two)]));
const jt = (secs, dz, rate, st = "airborne", seen = true) => ({ id: 1, status: st, killedAt: st === "destroyed" ? 30 : null, firstAt: seen ? 20 : null, inReach: seen ? 1 : 0, secs, dz: [dz], rate: [rate], range: [300] });
const fz = (s, x) => [{ arm: "stern", jets: s }, { arm: "stern-sharp", jets: x }];
const R = T.reading(fz([jt(2, 10, 0.02)], [jt(3, 5, 0.01, "destroyed")])), Rn = T.reading(fz([jt(2, 10, 0.02)], [jt(2.9, 5.1, 0.011)])), Rv = T.reading(fz([jt(2, 10, 0.02)], [jt(3, 5, 0.01, "destroyed", false)]));
ok("the readings: 1.5x the time, half the height, half the bearing rate; 1.45x, 0.51x, 0.55x are NOT SHOWN; a lost jet never seen in reach VOIDs every reading",
    R.r1 === "IT STAYS LONGER" && R.r2 === "IT SITS IN LINE" && R.r3 === "IT HOLDS STILL" && Rn.r1 === "NOT SHOWN" && Rn.r2 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && !Rv.valid && Rv.r1 === "VOID" && Rv.r3 === "VOID" && R.per["stern-sharp"].medToLoss === 10, J([R, Rn.r1, Rv.r1]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4SternLoss.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the direction round's arenas; first attack only; refuses to fly twice; this gate flies no seed of the round", /DIR\.armArena\(seed, arm\)/.test(src) && /c\.extra\(\)\.attacks !== 1 \|\| c\.reattackMode\(\) !== "attack"/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
