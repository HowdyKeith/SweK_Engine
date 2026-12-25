// WebGLEngine/tools/ship/bomberRadiusPage-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberRadiusPage.mjs (docs/BOMBER-RADIUS-PAGE.md). Run: node tools/ship/bomberRadiusPage-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   P1 the page's jets flown without the line-up               -> 2 red (seed 15, the source row)
//   P2 the 1.15 factor flown at 1.2                            -> 1 red (the constants)
//   P3 reading 3's tolerance of 2 widened to 20                -> 1 red (the readings)
//   P4 reading 4's 10 survivors lowered to 1                   -> 1 red (the readings)
//   P5 reading 2 checking the stern alone                      -> 1 red (the readings)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberRadiusPage.mjs";
import * as FC from "./bomberFloorCheck.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232], [7301, 7332], [7401, 7432], [7501, 7532], [7601, 7632]];
ok("!! seeds 7701-7732, fresh in the bomber line; twelve arms (page jets and trainers x beam, stern, head-on x 1.0, 1.15); the page's 300 s; unflyable from 4 fallen",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 7701 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.KINDS) === J(["beam", "stern", "head-on"]) && J(T.FACTORS) === J([1, 1.15]) && T.PAGE_SECONDS === 300 &&
    J(T.ARMS) === J(["page", "trainer"].flatMap((c) => T.KINDS.flatMap((k) => T.FACTORS.map((f) => `${c}-${k}-${f}`)))) && T.ARMS.every((a) => a === `${T.ARM_SPECS[a].cls}-${T.ARM_SPECS[a].kind}-${T.ARM_SPECS[a].factor}`) &&
    T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && path.basename(T.OUT) === "bomber-radius-page.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-RADIUS-PAGE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 7701-7732/.test(note) && /at least 8 more of its 32 bombers than at 1\.0/.test(note) && /no more than 2 fewer than at 1\.0 in each/.test(note) && /within 2 of those at 1\.0/.test(note) && /at least 10 of the 96 bombers survive/.test(note));
const all = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(all), fc = Object.fromEntries(T.KINDS.map((k) => [k, FC.flyArm(15, `lineup-s2-${k}`, "floor")]));
const plainTrainer = (k) => { const b = BF.build(15, k, { fighterClass: "trainer", scale: 2, gunners: "regular" }); A.runArena(b.arena); return [b.arena.crafts[0].status, b.arena.crafts.slice(1).map((c) => c.status)]; };
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): the page arms at 1.0 end as the floor check's line-up FLOOR arms (the page's default today), the trainers' as the plain trainer fight; at 1.15 the page's stern bomber goes down and its beam does not; every trainer fight is the same at both factors",
    T.KINDS.every((k) => { const f = all.find((x) => x.arm === `page-${k}-1`); return f.bomberStatus === fc[k].bomberStatus && J(f.fighters) === J(fc[k].jets); }) && T.KINDS.every((k) => J([all.find((x) => x.arm === `trainer-${k}-1`).bomberStatus, all.find((x) => x.arm === `trainer-${k}-1`).fighters]) === J(plainTrainer(k))) &&
    J(all.map((x) => `${x.arm}:${x.bomberStatus[0]}:${x.fighters.map((s) => s[0]).join("")}`)) === J("page-beam-1:a:dda page-beam-1.15:a:dda page-stern-1:a:ddd page-stern-1.15:d:daa page-head-on-1:d:aaa page-head-on-1.15:d:aaa trainer-beam-1:a:ddd trainer-beam-1.15:a:ddd trainer-stern-1:a:ddd trainer-stern-1.15:a:ddd trainer-head-on-1:a:aad trainer-head-on-1.15:a:aad".split(" ")) &&
    Math.abs(T.armArena(15, "page-beam-1.15").arena.crafts[0].bomber.parts[0].radius - 1.15 * 0.9849012775842044) < 1e-12 && J(R15.unflyable) === "[]" && !R15.valid, J(all.map((x) => x.bomberStatus)));
const mk = (arm, down, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne", fighters: ["airborne"] }));
const D0 = { "page-beam-1": 1, "page-beam-1.15": 9, "page-stern-1": 20, "page-stern-1.15": 18, "page-head-on-1": 29, "page-head-on-1.15": 27, "trainer-beam-1": 0, "trainer-beam-1.15": 2, "trainer-stern-1": 1, "trainer-stern-1.15": 0, "trainer-head-on-1": 0, "trainer-head-on-1.15": 2 };
const W = (o = {}) => T.ARMS.flatMap((a) => mk(a, o[a] ?? D0[a], o.fell && o.fell[a] ? { fell: o.fell[a] } : {}));
const Ry = T.reading(W()), Rn = T.reading(W({ "page-beam-1.15": 8, "page-head-on-1.15": 26, "trainer-stern-1.15": 4 })), Rs = T.reading(W({ "page-beam-1.15": 30, "page-stern-1.15": 31, "page-head-on-1.15": 32 }));
const Rf = T.reading(W({ "trainer-beam-1.15": 0, fell: { "trainer-beam-1.15": 4 } })), Rv = T.reading(W().filter((f) => !(f.arm === "page-stern-1" && f.seed === 31)));
ok("the readings: the page's beam +8, stern and head-on -2, trainers within 2, and 42 survivors name all four; +7, head-on -3 and a trainer +3 name none of 1-3; 3 survivors are not two-sided; a fallen trainer arm VOIDs reading 3 only; 31 fights VOID everything",
    Ry.r1 === "THE PAGE'S BEAM WINS MORE" && Ry.r2 === "THE PAGE IS NO WORSE ELSEWHERE" && Ry.r3 === "TRAINER OUTCOMES DO NOT MOVE" && Ry.r4 === "THE PAGE STAYS TWO-SIDED" && Ry.pageSurvivors === 42 && J(T.report(W())) === J(Ry.per) &&
    Rn.r1 === "NOT SHOWN" && Rn.r2 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && Rs.r4 === "NOT SHOWN" && Rs.pageSurvivors === 3 && Rf.r3 === "VOID (UNFLYABLE)" && Rf.r1 === "THE PAGE'S BEAM WINS MORE" &&
    !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID"), J([Ry, Rn, Rs, Rf].map((r) => [r.r1, r.r2, r.r3, r.r4, r.pageSurvivors])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberRadiusPage.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the page's jets are built as bomber.html builds them (BF.build for 300 s, then wrapJets); 1.0 flies with the option unset; refuses to fly twice; this gate flies no seed of the round",
    /BF\.build\(seed, S\.kind, \{ \.\.\.opts, fighterClass: "jet", seconds: PAGE_SECONDS \}\); JL\.wrapJets\(b\.arena\)/.test(src) && /bomberRadiusScale: S\.factor === 1 \? null : S\.factor/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
