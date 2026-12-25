// WebGLEngine/tools/ship/bomberScale4PitchGain2-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4PitchGain2.mjs (docs/BOMBER-SCALE4-PITCHGAIN2.md). Run: node tools/ship/bomberScale4PitchGain2-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   Q1 the check counts every attack's rounds, not the first's    -> 1 red (the check and readings row)
//   Q2 the check asks a quarter of the jets, not half             -> 1 red (the check and readings row)
//   Q3 the arms flown from the direction round (astern)           -> 2 red (the first-run arena row, the source row)
//   Q4 reading 1's bar of 6 rams lowered to 1                     -> 2 red (the readings row, the source row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4PitchGain2.mjs";
import * as PG from "./bomberScale4PitchGain.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532], [4601, 4632], [4701, 4732]];
ok("!! seeds 4801-4832, fresh in the bomber line (the VOID run's 4701-4732 included); arms BASE, SHARP, PITCH", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 4801 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["base", "sharp", "pitch"]) && path.basename(T.OUT) === "bomber-scale4-pitchgain2.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-PITCHGAIN2.md"), "utf8");
ok("the registration says the same", /Fresh seeds 4801-4832/.test(note) && /At least half of the arm's 96 jets must fire at least one round in their first attack/.test(note));
const three = T.ARMS.map((a) => T.flyArm(15, a)), pg = T.ARMS.map((a) => PG.flyArm(15, a)), row = (f) => [f.bomberStatus, f.roundsHit, f.fighters.map((x) => [x.status, x.extra.firedPerAttack])];
ok("!! the first run's arenas, exactly: the same armArena, and seed 15 flies as it did there (seen before the round, as in that gate)", T.armArena === PG.armArena && J(three.map(row)) === J(pg.map(row)) &&
    J(three.map(row)) === J([["collided", 36, [["airborne", [9]], ["airborne", [0]], ["collided", [27]]]], ["destroyed", 60, [["airborne", [1, 22]], ["airborne", [2, 10]], ["airborne", [16, 15]]]], ["destroyed", 61, [["airborne", [24]], ["airborne", [25]], ["airborne", [22]]]]]) &&
    T.report(three).pitch.firedFirst === 3, J(three.map(row)));
const fx = (fp, st, later = 0) => ({ id: 1, status: st, fired: fp, leftAt: null, collidedWith: null, extra: { attacks: 1, firedPerAttack: [fp, later], takenAtSecond: null, handBacks: [] } });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, bomberDownAt: 50 + i, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne",
    fighters: [0, 1, 2].map((k) => fx(i * 3 + k < spec[a].firing ? 10 : 0, i * 3 + k < spec[a].lost ? "destroyed" : "airborne", i * 3 + k < spec[a].firing ? 0 : 5)) })));
const sp = { base: { shot: 18, ram: 7, firing: 96, lost: 2 }, sharp: { shot: 22, ram: 0, firing: 30, lost: 0 }, pitch: { shot: 30, ram: 1, firing: 60, lost: 14 } }, R = T.reading(plant(sp));
const R5 = T.reading(plant({ ...sp, base: { ...sp.base, ram: 5 } }));
ok("the check (half the jets fire in their FIRST attack: 60 of 96 yes, 30 no, later rounds not counted) and the five readings against BASE (BASE ramming 5 cannot show reading 1)",
    R.pitch.checks.reach === true && R.sharp.checks.reach === false && R.sharp.r1 === "VOID" && R.pitch.r1 === "IT TAKES OUT THE RAMS" && R.pitch.r2 === "GUNFIRE STILL WINS" && R.pitch.r3 === "NOT SHOWN" &&
    R.pitch.r4 === "THE FIRST PASS FIRES" && R.pitch.r5 === "THE GUNNERS TAKE THE JETS" && R5.pitch.r1 === "NOT SHOWN" && R.per.pitch.firedFirst === 60 && R.per.pitch.medDownAt === 65.5, J([R.pitch, R.sharp.checks, R5.pitch.r1]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4PitchGain2.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the first run's arenas and the ram round's bars, imported; refuses to fly twice; this gate flies no seed of the round",
    /export const armArena = PG\.armArena;/.test(src) && /export const flyArm = PG\.flyArm;/.test(src) && /S4\.BARS\.rams/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
