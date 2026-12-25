// WebGLEngine/tools/ship/bomberPitchGainReach-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberPitchGainReach.mjs (docs/BOMBER-PITCHGAIN-REACH.md). Run: node tools/ship/bomberPitchGainReach-selfcheck.mjs (~12 s; seed 15 only, no seed of the round).
// SAID PLAINLY, found while writing it: on seed 15 head-on, `perfect` gunners change nothing at scale 4 (BASE and PITCH fly as with `regular`); the option does reach the seats -- astern on
// seed 15 `perfect` takes a jet `regular` does not, and this gate pins that.
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   R1 the gunners option dropped (the arena builds regular always)  -> 2 red (the gunners-reach row, the source row)
//   R2 S3 flown at scale 4                                           -> 3 red (constants, the scale row, seed 15)
//   R3 PITCH arms flown with the fighting gains                      -> 2 red (seed 15, the source row)
//   R4 each PITCH arm read against S2's BASE                         -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberPitchGainReach.mjs";
import * as LU from "./bomberReattackLineup.mjs";
import * as L150 from "./bomberReattackLineup150.mjs";
import * as JC from "./bomberJetClass.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532], [4601, 4632], [4701, 4732], [4801, 4832]];
ok("!! seeds 4901-4932, fresh in the bomber line; three conditions; six arms", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 4901 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.CONDITIONS) === J({ s2: { scale: 2, gunners: "regular" }, s3: { scale: 3, gunners: "regular" }, s4p: { scale: 4, gunners: "perfect" } }) && J(T.ARMS) === J(["base-s2", "pitch-s2", "base-s3", "pitch-s3", "base-s4p", "pitch-s4p"]) && path.basename(T.OUT) === "bomber-pitchgain-reach.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-PITCHGAIN-REACH.md"), "utf8");
ok("the registration says the same", /Fresh seeds 4901-4932/.test(note) && /scale \*\*4\*\*, \*\*`perfect`\*\* gunners/.test(note) && /At least half of the arm's 96 jets must fire/.test(note));
const st = (g) => JC.flyArm(15, g, LU.armArena(15, "lineup", L150.LINEUP150, 4, { kind: "stern", gunners: g })).fighters.map((x) => x.status);
ok("!! the gunners option reaches the seats: astern on seed 15, perfect takes a jet regular does not; the default is regular", J(st("regular")) === J(["airborne", "airborne", "airborne"]) && J(st("perfect")) === J(["destroyed", "airborne", "airborne"]) &&
    J(JC.flyArm(15, "x", LU.armArena(15, "lineup", L150.LINEUP150, 4, { kind: "stern" })).fighters.map((x) => x.status)) === J(st("regular")));
const sc = (a) => { const { arena } = T.armArena(15, a); return Math.round(arena.crafts[0].bomber.span * 10) / 10; };
ok("!! each condition's bomber is its scale's: S2 and S3 smaller than S4P", sc("base-s2") < sc("base-s3") && sc("base-s3") < sc("base-s4p") && sc("pitch-s3") === sc("base-s3"), J(["base-s2", "base-s3", "base-s4p"].map(sc)));
const six = T.ARMS.map((a) => T.flyArm(15, a)), row = (f) => [f.bomberStatus, f.roundsHit, f.fighters.map((x) => [x.status, x.extra.firedPerAttack])];
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT)", J(six.map(row)) === J([["destroyed", 60, [["airborne", [15, 24]], ["airborne", [9, 0]], ["airborne", [16, 0]]]], ["destroyed", 60, [["airborne", [23, 21]], ["airborne", [0, 0]], ["airborne", [22, 0]]]],
    ["destroyed", 60, [["airborne", [6, 17]], ["collided", [16]], ["collided", [28]]]], ["destroyed", 60, [["airborne", [21]], ["airborne", [28]], ["airborne", [20]]]], ["collided", 36, [["airborne", [9]], ["airborne", [0]], ["collided", [27]]]],
    ["destroyed", 61, [["airborne", [24]], ["airborne", [25]], ["airborne", [22]]]]]), J(six.map(row)));
const fx = (fp, st2) => ({ id: 1, status: st2, fired: fp, leftAt: null, collidedWith: null, extra: { attacks: 1, firedPerAttack: [fp], takenAtSecond: null, handBacks: [] } });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, bomberDownAt: 40, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne",
    fighters: [0, 1, 2].map((k) => fx(i * 3 + k < spec[a].firing ? 10 : 0, i * 3 + k < spec[a].lost ? "destroyed" : "airborne")) })));
const sp = { "base-s2": { shot: 28, ram: 2, firing: 96, lost: 0 }, "pitch-s2": { shot: 30, ram: 0, firing: 90, lost: 0 }, "base-s3": { shot: 20, ram: 10, firing: 96, lost: 0 }, "pitch-s3": { shot: 31, ram: 1, firing: 90, lost: 0 },
    "base-s4p": { shot: 15, ram: 8, firing: 96, lost: 3 }, "pitch-s4p": { shot: 20, ram: 0, firing: 40, lost: 20 } }, R = T.reading(plant(sp));
ok("the readings, each PITCH arm against its own condition's BASE: S2 cannot show the rams (BASE 2); S3 takes them out; S4P fails its check and is VOID",
    R.s2.r1 === "NOT SHOWN" && R.s2.r2 === "GUNFIRE STILL WINS" && R.s2.r4 === "THE FIRST PASS FIRES" && R.s3.r1 === "IT TAKES OUT THE RAMS" && R.s3.r3 === "NOT SHOWN" && R.s4p.checks.reach === false && R.s4p.r5 === "VOID" &&
    R.per["pitch-s3"].firedFirst === 90 && T.report(plant(sp))["base-s4p"].toGunners === 3, J([R.s2, R.s3, R.s4p]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberPitchGainReach.mjs"), "utf8")), lu = fs.readFileSync(path.join(HERE, "bomberReattackLineup.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the line-up arena's gunners option defaults to regular and reaches the build; PITCH uses the single-gain pilot; refuses to fly twice; this gate flies no seed of the round",
    /gunners = "regular" \} = \{\}\)/.test(lu) && /BF\.build\(seed, kind, \{ (?:bomberRadiusScale: null, )?fighterClass: "jet", jet: "fighting", scale, gunners, seconds/.test(lu) && /basePilot: SW\.pilotOf\(SW\.GAINS\["stern-pitch"\]\)/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
