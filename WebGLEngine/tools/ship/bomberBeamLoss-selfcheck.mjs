// WebGLEngine/tools/ship/bomberBeamLoss-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBeamLoss.mjs (docs/BOMBER-BEAM-LOSS.md). Run: node tools/ship/bomberBeamLoss-selfcheck.mjs (~3 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   Q1 the gunners' reach taken as 600 m                       -> 2 red (the constants, seed 15)
//   Q2 the aspect measured from the nose, not the tail         -> 2 red (the aspect, seed 15)
//   Q3 "fired before" set by the death step's own shot         -> 1 red (the source row). FIRST 0 red: no seed-15 jet fires on its death tick; the order is now held in the source
//   Q4 reading 1's half lowered to three tenths                -> 1 red (the readings)
//   Q5 the 32-fights-per-arm rule dropped                      -> 2 red (seed 15, the readings)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBeamLoss.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532]];
ok("!! seeds 6601-6632, fresh in the bomber line; beam at scales 2 and 3; the jet default; the gunners' 450 m (handGunner's own maxRange)",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 6601 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.CONDS) === J({ "beam-s2": { kind: "beam", scale: 2 }, "beam-s3": { kind: "beam", scale: 3 } }) &&
    J(T.ARMS) === J(["beam-s2", "beam-s3"]) && T.JET === "pitch-level-floor" && T.GUN_M === 450 && /export function handGunner\(\{[^}]*maxRange = 450/.test(fs.readFileSync(path.join(HERE, "..", "..", "physics", "mechanics", "gunSeats.mjs"), "utf8")) && path.basename(T.OUT) === "bomber-beam-loss.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-BEAM-LOSS.md"), "utf8");
ok("the registration says the same", /Fresh seeds 6601-6632/.test(note) && /at least half of BEAM-S2's jets shot down were breaking/.test(note) && /at least twice BEAM-S3's/.test(note) && /60 degrees or more/.test(note));
const v = [10, 0, 0], at = (p) => Math.round(T.aspectOf([0, 0, 0], v, p));
ok("the aspect: behind the bomber 0, beside it 90 (either side, or above), ahead 180, 45 behind and to the side 45; a jet on the bomber, or a bomber standing still, has none", at([-100, 0, 0]) === 0 && at([0, 100, 0]) === 90 && at([0, -100, 0]) === 90 && at([0, 0, 50]) === 90 && at([100, 0, 0]) === 180 && at([-100, 100, 0]) === 45 && T.aspectOf([0, 0, 0], v, [0, 0, 0]) === null && T.aspectOf([0, 0, 0], [0, 0, 0], [1, 0, 0]) === null);
const two = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(two);
const fp = (f) => [f.arm, f.bomberStatus, ...f.jets.map((j) => [j.status, j.gunTicks, j.gunBreak, j.gunNoFire, j.trig, j.fired, j.death && [j.death.t, j.death.range, j.death.aspect, j.death.breaking, j.death.firedBefore]])];
const tally = (arm) => { const { arena } = T.armArena(15, arm); A.runArena(arena); return arena.crafts.map((c) => [c.status, c.killedAt === null ? null : Math.round(c.killedAt * 100) / 100, c.gun ? c.gun.fired : null]); };
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): at scale 2 all three jets die never having fired, close in (117-190 m) and near the tail (11-36 degrees), two of them breaking off; at scale 3 two die and one fires 131 ticks; recording does not move the fight (the arena flown bare gives the same deaths, at the same times, and the same rounds fired); the arm flies the jet default",
    J(two.map(fp)) === J([["beam-s2", "airborne", ["destroyed", 430, 153, 430, 0, false, [120.67, 127, 26, true, false]], ["destroyed", 360, 116, 360, 0, false, [123.07, 190, 11, true, false]], ["destroyed", 394, 151, 394, 0, false, [121.83, 117, 36, false, false]]],
        ["beam-s3", "destroyed", ["destroyed", 164, 65, 164, 0, false, [20.17, 149, 41, false, false]], ["destroyed", 379, 62, 379, 0, false, [26.53, 409, 129, false, false]], ["airborne", 461, 63, 398, 131, true, null]]]) &&
    ["beam-s2", "beam-s3"].every((a, k) => { const t = tally(a), f = two[k]; return f.jets.every((j, i) => j.status === t[i + 1][0] && (j.death ? j.death.t === t[i + 1][1] : t[i + 1][1] === null) && (j.trig > 0) === (t[i + 1][2] > 0)); }) &&
    T.armArena(15, "beam-s2").arena.crafts.slice(1).every((c) => c.guide === BF.GUIDE_JET_BOMBER_FLOOR) && !R15.valid && R15.r1 === "VOID", J(two.map(fp)));
// planted fights: 32 per arm; each fight's three jets as [death | null, gunNoFire ticks], death = [breaking, firedBefore, aspect]
const mk = (arm, jets, n = 32) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, dt: 0.1, bomberStatus: "airborne", jets: jets.map(([d, g], k) => ({ id: k + 2, status: d ? "destroyed" : "airborne", gunTicks: g, gunBreak: 0, gunNoFire: g, trig: d && d[1] ? 1 : 0, fired: !!(d && d[1]),
    death: d ? { t: 10, range: 200, aspect: d[2], breaking: d[0], firedBefore: d[1] } : null })) }));
const S3 = [[null, 50], [null, 60], [[false, true, 30], 40]];
const Ry = T.reading([...mk("beam-s2", [[[true, false, 70], 120], [[true, false, 80], 130], [[false, true, 20], 110]]), ...mk("beam-s3", S3)]);
const Rn = T.reading([...mk("beam-s2", [[[true, true, 50], 90], [[false, true, 55], 95], [[false, false, 59], 100]]), ...mk("beam-s3", S3)]), Rv = T.reading([...mk("beam-s2", [[[true, false, 70], 120]], 31), ...mk("beam-s3", S3)]);
ok("the readings: two of three dying breaking, two of three never having fired, 12 s in the guns against 5, and a median aspect of 70 name all four; one of three breaking, one never fired, 9.5 s against 5 and an aspect of 55 name none; 31 fights VOID everything",
    Ry.r1 === "THEY DIE BREAKING AWAY" && Ry.r2 === "THEY DIE BEFORE THEY SHOOT" && Ry.r3 === "THEY SIT IN THE GUNS LONGER" && Ry.r4 === "THE GUNS GET THEM FROM THE SIDE" && Ry.per["beam-s2"].medGunNoFireS === 12 && Ry.per["beam-s3"].medGunNoFireS === 5 &&
    T.report([...mk("beam-s2", [[[true, false, 70], 120]]), ...mk("beam-s3", S3)])["beam-s2"].killedNeverFired === 32 &&
    Rn.r1 === "NOT SHOWN" && Rn.r2 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && Rn.r4 === "NOT SHOWN" && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry.r1, Ry.r2, Ry.r3, Ry.r4, Rn.per["beam-s2"].medGunNoFireS]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberBeamLoss.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the break-off is pursuit's own with the jet's guide; the shot is the arena's; the death is recorded BEFORE that step's shot counts toward \"fired before\" (no seed-15 jet fires on its death tick, so the order is held here, in the source); this gate flies no seed of the round; refuses to fly twice", /D\.pursuit\(c\.state, b\.state, c\.spec, c\.guide\)\.breaking/.test(src) && /fire = !!\(c\.last && c\.last\.fire\)/.test(src) && src.indexOf("if (c.status === \"destroyed\" && !r.death)") > 0 && src.indexOf("if (c.status === \"destroyed\" && !r.death)") < src.indexOf("if (fire) { r.trig++; r.fired = true; }") &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
