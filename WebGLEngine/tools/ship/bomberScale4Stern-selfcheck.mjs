// WebGLEngine/tools/ship/bomberScale4Stern-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4Stern.mjs (docs/BOMBER-SCALE4-STERN.md). Run: node tools/ship/bomberScale4Stern-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   T1 the check asks a quarter of the jets, not half             -> 1 red (the check and readings row)
//   T2 the check counts every attack's rounds, not the first's    -> 1 red (the check and readings row)
//   T3 the arms built from the head-on line-up arena, not the direction round's  -> 2 red (the direction-arena row, seed 15)
//   T4 reading 5 against no bar (any extra jet lost)              -> 2 red (the readings row, the source row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4Stern.mjs";
import * as DIR from "./bomberScale4Direction.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232]];
ok("!! seeds 4301-4332, fresh in the bomber line (the VOID run's 4201-4232 included); arms BASE, STERN, STERN SHARP", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 4301 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["base", "stern", "stern-sharp"]) && path.basename(T.OUT) === "bomber-scale4-stern.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-STERN.md"), "utf8");
ok("the registration says the same", /Fresh seeds 4301-4332/.test(note) && /at least half of the arm's 96 jets fire at least one round in their first attack/.test(note));
const three = T.ARMS.map((a) => T.flyArm(15, a)), d3 = T.ARMS.map((a) => DIR.flyArm(15, a)), row = (f) => [f.bomberStatus, f.roundsHit, f.bomberDownAt, f.fighters.map((x) => [x.status, x.extra.firedPerAttack])];
ok("!! the direction round's arenas, exactly: the same armArena, and seed 15 flies as it did there", T.armArena === DIR.armArena && J(three.map(row)) === J(d3.map(row)) && T.report(three).stern.firedFirst === 2);
ok("!! seed 15 as flown when this gate was written (seen before the round, as in the direction round's gate)", J(three.map((f) => [f.bomberStatus, f.roundsHit, f.fighters.map((x) => [x.status, x.extra.firedPerAttack])])) ===
    J([["collided", 36, [["airborne", [9]], ["airborne", [0]], ["collided", [27]]]], ["destroyed", 60, [["airborne", [55]], ["airborne", [0]], ["airborne", [13]]]], ["destroyed", 60, [["destroyed", [8]], ["airborne", [8]], ["airborne", [47]]]]]));
const fx = (fp, st, later = 0) => ({ id: 1, status: st, fired: fp, leftAt: null, collidedWith: null, extra: { attacks: 1, firedPerAttack: [fp, later], takenAtSecond: null, handBacks: [] } });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, bomberDownAt: 50 + i, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne",
    fighters: [0, 1, 2].map((k) => fx(i * 3 + k < spec[a].firing ? 10 : 0, i * 3 + k < spec[a].lost ? "destroyed" : "airborne", i * 3 + k < spec[a].firing ? 0 : 5)) })));
const sp = { base: { shot: 18, ram: 12, firing: 96, lost: 2 }, stern: { shot: 30, ram: 0, firing: 60, lost: 13 }, "stern-sharp": { shot: 10, ram: 0, firing: 40, lost: 70 } }, R = T.reading(plant(sp));
ok("the check (half the jets fire in their FIRST attack: 60 of 96 yes, 40 no, rounds in later attacks not counted) and the five readings against BASE",
    R.stern.checks.reach === true && R["stern-sharp"].checks.reach === false && R["stern-sharp"].r1 === "VOID" && R["stern-sharp"].r5 === "VOID" &&
    R.stern.r1 === "IT TAKES OUT THE RAMS" && R.stern.r2 === "GUNFIRE STILL WINS" && R.stern.r3 === "NOT SHOWN" && R.stern.r4 === "THE FIRST PASS FIRES" && R.stern.r5 === "NOT SHOWN" &&
    T.reading(plant({ ...sp, stern: { ...sp.stern, lost: 14 } })).stern.r5 === "THE GUNNERS TAKE THE JETS" && R.per.stern.firedFirst === 60 && R.per.stern.medDownAt === 65.5, J([R.stern, R["stern-sharp"], R.per.stern]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4Stern.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the direction round's arenas and bars, imported; refuses to fly twice; this gate flies no seed of the round",
    /export const armArena = DIR\.armArena;/.test(src) && /DIR\.JETS_BAR/.test(src) && /S4\.BARS\.rams/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
