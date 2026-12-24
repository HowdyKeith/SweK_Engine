// WebGLEngine/tools/ship/bomberLineupBeam-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberLineupBeam.mjs (docs/BOMBER-LINEUP-BEAM.md). Run: node tools/ship/bomberLineupBeam-selfcheck.mjs (~4 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   L1 in range taken as 450 m                                 -> 2 red (the constants, seed 15)
//   L2 hits counted on any aircraft                            -> 1 red (the source row; a jet's rounds only ever hit the bomber here, so the row holds it)
//   L3 a collision not counted as a death                      -> 1 red (the constants)
//   L4 reading 2's 100 rounds lowered to 1                     -> 1 red (the readings)
//   L5 reading 3's half widened to eight tenths                -> 1 red (the readings)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberLineupBeam.mjs";
import * as RP from "./bomberRadiusPage.mjs";
import * as RS from "./bomberRadiusSweep.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232], [7301, 7332], [7401, 7432], [7501, 7532], [7601, 7632], [7701, 7732]];
ok("!! seeds 7801-7832, fresh in the bomber line; PAGE and PLAIN at 1.15 (read) and 1.0 (reported), built by the page and sweep rounds' own arenas; inside 650 m; deaths are destroyed or collided; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 7801 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["page-1.15", "plain-1.15", "page-1", "plain-1"]) &&
    J(T.ARM_SPECS) === J({ "page-1.15": { from: "page", arm: "page-beam-1.15" }, "plain-1.15": { from: "plain", arm: "beam-1.15" }, "page-1": { from: "page", arm: "page-beam-1" }, "plain-1": { from: "plain", arm: "beam-1" } }) &&
    T.RANGE_M === 650 && T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && J(T.DEAD) === J(["destroyed", "collided"]) && path.basename(T.OUT) === "bomber-lineup-beam.json");
const noteRaw = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-LINEUP-BEAM.md"), "utf8"), note = noteRaw.replace(/\s+/g, " ");
ok("the registration says the same", /Fresh seeds 7801-7832/.test(note) && /at most half the rounds PLAIN-1\.15's do/.test(note) && /at least 100 rounds in all/.test(note) && /hits per round fired are at most half/.test(note) && /median time of death \(jets that die\) is at most half/.test(note) && /median time per jet inside 650 m is at most half/.test(note));
const four = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(four), tallied = (a) => { const { arena } = T.armArena(15, a); A.runArena(arena); return BF.tally(arena).hitsOnBomber; };
const rp = RP.flyArm(15, "page-beam-1.15"), rs = RS.flyArm(15, "beam-1.15");
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): PAGE-1.15 and PLAIN-1.15 end as the page and sweep rounds' arms; each arm's hits are the tally's hits on the bomber; at 1.15 two line-up jets die near 18 s never having fired while every plain jet lives and the bomber falls",
    J([four[0].bomberStatus, four[0].jets.map((j) => j.status)]) === J([rp.bomberStatus, rp.fighters]) && J([four[1].bomberStatus, four[1].jets.map((j) => j.status)]) === J([rs.bomberStatus, rs.jets]) &&
    T.ARMS.every((a, k) => four[k].jets.reduce((s, j) => s + j.hits, 0) === tallied(a)) &&
    J(four.map((f) => [f.arm, f.bomberStatus, f.jets.map((j) => [j.status, j.fired, j.hits, j.inTicks, j.died])])) === J([["page-1.15", "airborne", [["destroyed", 0, 0, 209, 18.7], ["destroyed", 0, 0, 187, 17.6], ["airborne", 21, 21, 637, null]]],
        ["plain-1.15", "destroyed", [["airborne", 35, 35, 586, null], ["airborne", 13, 3, 419, null], ["airborne", 22, 22, 486, null]]], ["page-1", "airborne", [["destroyed", 0, 0, 209, 18.7], ["destroyed", 0, 0, 187, 17.6], ["airborne", 19, 19, 637, null]]],
        ["plain-1", "airborne", [["destroyed", 0, 0, 672, 120.67], ["destroyed", 0, 0, 577, 123.07], ["destroyed", 0, 0, 607, 121.83]]]]) && J(R15.unflyable) === "[]" && !R15.valid, J(four.map((f) => f.jets)));
// planted fights: 32 per arm, each jet [fired, hits, inTicks, died | null]
const mk = (arm, jets, { n = 32, down = 0, fell = 0 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, dt: 0.1, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne",
    jets: i ? [] : jets.map(([fired, hits, inTicks, died]) => ({ status: died === null ? "airborne" : "destroyed", fired, hits, inTicks, died })) }));
const Q = [[100, 50, 300, 120], [100, 50, 400, 130], [100, 50, 500, null]], P0 = [[50, 10, 140, 50], [50, 10, 150, 60], [0, 0, 160, 70]];
const W = (p, q = Q, o = {}) => [...mk("page-1.15", p, o.p || {}), ...mk("plain-1.15", q, o.q || {}), ...mk("page-1", p), ...mk("plain-1", q)];
const Ry = T.reading(W(P0)), Rn = T.reading(W([[60, 25, 210, 70], [60, 25, 220, 80], [40, 20, 230, 90]])), Rf = T.reading(W([[30, 3, 140, 50], [30, 3, 150, 60], [30, 3, 160, 70]]));
const Ru = T.reading(W(P0, Q, { p: { fell: 4 } })), Rv = T.reading(W(P0).filter((f) => !(f.arm === "plain-1" && f.seed === 31)));
ok("the readings: 100 rounds against 300, 0.2 hits a round against 0.5, death at 55 s against 125 and 15 s in range against 40 name all four; 160 rounds, 0.44 a round, 80 s and 22 s name none; 90 rounds at 0.1 a round is too few rounds to read reading 2; a fallen PAGE-1.15 VOIDs everything; 31 fights VOID everything",
    Ry.r1 === "THE LINE-UP JETS FIRE LESS" && Ry.r2 === "THE LINE-UP JETS HIT LESS PER ROUND" && Ry.r3 === "THE LINE-UP JETS DIE SOONER" && Ry.r4 === "THE LINE-UP JETS STAY OUT OF RANGE" && Ry.per["page-1.15"].hitsPerRound === 0.2 && Ry.per["page-1.15"].medInRangeS === 15 && J(T.report(W(P0))) === J(Ry.per) &&
    [Rn.r1, Rn.r2, Rn.r3, Rn.r4].every((x) => x === "NOT SHOWN") && Rf.r2 === "NOT SHOWN" && Rf.r1 === "THE LINE-UP JETS FIRE LESS" && [Ru.r1, Ru.r2, Ru.r3, Ru.r4].every((x) => x === "VOID (UNFLYABLE)") &&
    !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rn, Rf].map((r) => [r.r1, r.r2, r.r3, r.r4, r.per["page-1.15"]])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberLineupBeam.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("enemy hits on the bomber by each jet; the arms are the page and sweep rounds' own; refuses to fly twice; this gate flies no seed of the round", /e\.type === "hit" && e\.victim === b\.id && !e\.friendly && R\.has\(e\.shooter\)/.test(src) && /\(S\.from === "page" \? RP : RS\)\.armArena\(seed, S\.arm\)/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
