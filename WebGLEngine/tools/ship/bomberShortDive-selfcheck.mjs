// WebGLEngine/tools/ship/bomberShortDive-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberShortDive.mjs (docs/BOMBER-SHORT-DIVE.md).
// Run: node tools/ship/bomberShortDive-selfcheck.mjs      (~2.6-4.6 s; IT NEVER FLIES THE ROUND -- it flies seed 9 only, and reads no record of the round's)
//   1 THE NUMBERS and the registration   2 THE FIX: a release outside the standoff ring   3 SIX FIGHTS (seed 9): both checks   4 THE READINGS and the VOID, planted   5 THE COMMAND
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   U1 SHORTER released at 150 m again (the dive-shape round's error) -> 4 red
//   U2 SHORTER+STEEPER at the default sink 4 m/s                    -> 1 red
//   U3 check 2 never voids an arm                                    -> 1 red
//   U4 reading 1's bar at 5, not 10                                  -> 1 red
"use strict";
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberShortDive.mjs";
import * as DS from "./bomberDiveShape.mjs";
import { STANDOFF } from "../../brain/dogfightTask.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. THE NUMBERS");
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832]];
ok("!! seeds 901-932, fresh", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 901 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)));
ok("!! the shapes: HIGH as the dive-shape round's, SHORTER +150/200 at 4 m/s, SHORTER+STEEPER +150/200 at 12; six arms; the dive-shape bars; a dive share of a half",
    J(T.SHAPES) === J({ high: { offset: 300, release: 300, vsMax: 4 }, shorter: { offset: 150, release: 200, vsMax: 4 }, "shorter+steeper": { offset: 150, release: 200, vsMax: 12 } }) && T.SHAPES.high === DS.SHAPES.high &&
    J(T.ARMS) === J(["high", "shorter", "shorter+steeper", "silent+high", "silent+shorter", "silent+shorter+steeper"]) && T.BARS === DS.BARS && T.DIVE_SHARE === 0.5);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SHORT-DIVE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 901-932/.test(note) && /release under 200 m horizontally, not 150/.test(note) && /\*\*12 m\/s\*\*/.test(note) && /at least half of the trainers that come back must be released/.test(note.replace(/\s+/g, " ")) && /at least 10 more trainers/.test(note));

console.log("\n2. THE FIX");
ok(`!! every arm's release lies outside the pursuit's ${STANDOFF} m standoff ring (slant at release over it), so a closing trainer reaches it`, Object.values(T.SHAPES).every((s) => Math.hypot(s.offset, s.release) > STANDOFF) && Math.hypot(150, 150) < STANDOFF,
    J(Object.values(T.SHAPES).map((s) => Math.round(Math.hypot(s.offset, s.release)))));

console.log("\n3. SIX FIGHTS (seed 9)");
const six = T.ARMS.map((a) => T.flyArm(9, a)), per = DS.report(six, T.ARMS), dv = T.diveHappens(per);
ok("!! check 1 holds on seed 9", DS.firstPass(six, T.ARMS).length === 0);
ok("!! check 2 on seed 9: the dive happens in every silent arm -- the shorter dives ARE released now (the dive-shape round's were not)", dv.high && dv.shorter && dv["shorter+steeper"] && per["silent+shorter"].released >= 2, J({ dv, rel: per["silent+shorter"].released, back: per["silent+shorter"].returners }));
ok("!! HIGH here is the dive-shape round's HIGH, fighter by fighter", J(DS.flyArm(9, "high").fighters) === J(six[0].fighters));
ok("SHORTER+STEEPER's silent run differs from SHORTER's only after release (the same release ticks)", J(six[4].fighters.map((x) => x.releasedAt)) === J(six[5].fighters.map((x) => x.releasedAt)));

console.log("\n4. THE READINGS AND THE VOID (planted)");
const fx = (id, o) => ({ id, status: "airborne", fired: 0, killedAt: null, collidedWith: null, leftAt: 20, backAt: 150, releasedAt: 160, firstSecondShot: null, firedSecond: 0, ...o });
const plant = (spec, unreleased = []) => T.ARMS.flatMap((a) => Array.from({ length: 12 }, (_, i) => ({ seed: i, arm: a, t: 400, roundsHit: 0, secondHits: (spec[a] || {}).hit && i < spec[a].hit ? 1 : 0, bomberStatus: "airborne", losses: [],
    fighters: [1, 2, 3].map((id) => fx(id, { releasedAt: unreleased.includes(a) ? null : 160, firedSecond: (spec[a] || {}).fire && i * 3 + id <= spec[a].fire ? 3 : 0, status: (spec[a] || {}).lost && i * 3 + id <= spec[a].lost ? "destroyed" : "airborne", killedAt: 170 })) })));
let R = T.reading(plant({ high: { lost: 30 }, "shorter+steeper": { fire: 10, hit: 6, lost: 22 }, shorter: { fire: 9, hit: 5, lost: 23 } }));
ok("SHORTER+STEEPER at the bars -> all three readings; SHORTER one short -> NOT SHOWN three times", J(Object.values(R["shorter+steeper"])) === J(["IT GETS TO FIRE", "IT HURTS THE BOMBER", "IT LIVES LONGER"]) && Object.values(R.shorter).every((v) => v === "NOT SHOWN"), J([R.shorter, R["shorter+steeper"]]));
R = T.reading(plant({ high: { lost: 30 }, shorter: { fire: 30, hit: 12, lost: 0 } }, ["silent+shorter"]));
ok("!! an arm whose silent twin never released is VOID, however good its numbers look; the other arm is read", Object.values(R.shorter).every((v) => v === "VOID") && R.dives.shorter === false && R["shorter+steeper"].fire === "NOT SHOWN");

console.log("\n5. THE COMMAND");
const src = fs.readFileSync(path.join(HERE, "bomberShortDive.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly again once its record exists, and writes to brain/rig-results/bomber-short-dive.json", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && T.OUT.endsWith(path.join("brain", "rig-results", "bomber-short-dive.json")));
ok("it flies the dive-shape round's flyArm with its own shapes, not a copy", /DS\.flyArm\(seed, arm, DS\.SECONDS, SHAPES\)/.test(src) && !/function armArena/.test(src));
ok("this gate flies no seed of the round (only seed 9)", ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
