// WebGLEngine/tools/ship/bomberBeamTrigger-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBeamTrigger.mjs (docs/BOMBER-BEAM-TRIGGER.md). Run: node tools/ship/bomberBeamTrigger-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   T1 the loose trigger at 1 (no change)                      -> 2 red (the constants, seed 15)
//   T2 HIGH-PARTS flown with scale 2's own spheres             -> 2 red (seed 15, the source row)
//   T3 reading 2's tolerance of 4 bombers widened to 40        -> 1 red (the readings)
//   T4 reading 4's tolerance of 2 widened to 20                -> 1 red (the readings)
//   T5 reading 5 counting the beam alone                       -> 1 red (the readings)
// The first draft's cost plant summed to +6 jets with the other arms' differences, not +10; it is now exactly +10.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBeamTrigger.mjs";
import * as BZ from "./bomberBeamSize.mjs";
import * as BH from "./bomberBeamHeight.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432], [6501, 6532], [6601, 6632], [6701, 6732], [6801, 6832], [6901, 6932], [7001, 7032], [7101, 7132], [7201, 7232]];
ok("!! seeds 7301-7332, fresh in the bomber line; nine arms (three at 53.0 m/s and 750 m, six in the default fight); the loose trigger 1.5; unflyable from 4 fallen; the jet default",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 7301 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && T.LOOSE === 1.5 && T.HIGH.altitude === 750 && Math.abs(T.HIGH.speed - 53.0) < 0.01 &&
    J(T.ARMS) === J(["high-base", "high-loose", "high-parts", "beam-base", "beam-loose", "stern-base", "stern-loose", "head-on-base", "head-on-loose"]) &&
    T.ARMS.every((a) => { const S = T.ARM_SPECS[a]; return S.high === a.startsWith("high") && S.loose === a.endsWith("loose") && S.parts === (a === "high-parts") && (S.high ? S.kind === "beam" : a.startsWith(S.kind + "-")); }) &&
    T.UNFLYABLE_AT === 4 && J(T.FELL) === J(["touchdown", "crashed"]) && T.JET === "pitch-level-floor" && path.basename(T.OUT) === "bomber-beam-trigger.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-BEAM-TRIGGER.md"), "utf8");
ok("the registration says the same", /Fresh seeds 7301-7332/.test(note) && /`fireTolerance` 1\.5/.test(note) && /HIGH-LOOSE downs at least 8 more of its 32 bombers than HIGH-BASE/.test(note) && /HIGH-LOOSE downs within 4 of HIGH-PARTS/.test(note) && /no more than 2 fewer than BASE in each/.test(note) && /at least 10 more jets than BASE/.test(note));
const nine = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(nine), zh = BZ.flyArm(15, "high"), zp = BZ.flyArm(15, "parts"), hb = BH.flyArm(15, "base");
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): HIGH-BASE and HIGH-PARTS end as the size round's HIGH and PARTS, BEAM-BASE as the height round's BASE; the loose trigger fires far more (every beam jet 60-64 rounds, where BASE fires none) and downs no more bombers; LOOSE guides carry 1.5 and BASE's 1",
    J([nine[0].bomberStatus, nine[0].jets]) === J([zh.bomberStatus, zh.jets]) && J([nine[2].bomberStatus, nine[2].jets]) === J([zp.bomberStatus, zp.jets]) && J([nine[3].bomberStatus, nine[3].jets]) === J([hb.bomberStatus, hb.jets]) &&
    J(nine.map((f) => [f.arm, f.bomberStatus, f.jets.join("/"), f.fired.join(",")])) === J([["high-base", "airborne", "destroyed/destroyed/destroyed", "0,0,0"], ["high-loose", "airborne", "destroyed/destroyed/destroyed", "0,39,62"], ["high-parts", "destroyed", "destroyed/airborne/airborne", "0,0,65"],
        ["beam-base", "airborne", "destroyed/destroyed/destroyed", "0,0,0"], ["beam-loose", "airborne", "destroyed/destroyed/destroyed", "64,61,60"], ["stern-base", "airborne", "destroyed/destroyed/destroyed", "27,0,24"], ["stern-loose", "airborne", "destroyed/destroyed/destroyed", "43,40,39"],
        ["head-on-base", "destroyed", "airborne/destroyed/airborne", "43,17,10"], ["head-on-loose", "destroyed", "airborne/destroyed/airborne", "54,26,19"]]) &&
    T.armArena(15, "beam-loose").arena.crafts.slice(1).every((c) => c.guide.fireTolerance === 1.5 && c.guide.minAltitude === 250) && T.armArena(15, "head-on-base").arena.crafts.slice(1).every((c) => c.guide.fireTolerance === 1) &&
    T.armArena(15, "high-parts").arena.crafts[0].bomber.parts[0].radius === BZ.armArena(15, "parts").arena.crafts[0].bomber.parts[0].radius && J(R15.unflyable) === "[]" && !R15.valid, J(nine.map((f) => f.fired)));
const mk = (arm, down, lost, { fell = 0, n = 32 } = {}) => Array.from({ length: n }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : i < down + fell ? "touchdown" : "airborne", jets: [0, 1, 2].map((k) => (3 * i + k < lost ? "destroyed" : "airborne")), fired: [10, 20, 30] }));
const D0 = { "high-base": [0, 96], "high-loose": [20, 60], "high-parts": [24, 50], "beam-base": [1, 94], "beam-loose": [9, 90], "stern-base": [30, 20], "stern-loose": [28, 24], "head-on-base": [26, 56], "head-on-loose": [24, 61] };
const W = (o = {}) => T.ARMS.flatMap((a) => { const [d, l] = o[a] ?? D0[a]; return mk(a, d, l, o.fell && o.fell[a] ? { fell: o.fell[a] } : {}); });
const Ry = T.reading(W()), Rn = T.reading(W({ "high-loose": [7, 90], "beam-loose": [8, 90], "stern-loose": [27, 20] })), Rp = T.reading(W({ "high-loose": [19, 60] })), Rc = T.reading(W({ "head-on-loose": [24, 66] }));
const Ru = T.reading(W({ fell: { "stern-loose": 4 } })), Rv = T.reading(W().filter((f) => !(f.arm === "high-parts" && f.seed === 31)));
ok("the readings: +20 and +24 at 53/750 with the loose 4 short, the beam +8, stern -2 and head-on -2, and +5 jets lost name 1-4 and not 5; +7, the beam +7 and stern -3 name none of 1, 3, 4; 5 short of PARTS is not all of it; +10 jets lost (head-on +10, beam -4, stern +4) is the cost; a fallen stern arm VOIDs 4 and 5 only; 31 PARTS fights VOID everything",
    Ry.r1 === "THE TRIGGER IS IT" && Ry.r2 === "THE TRIGGER IS ALL OF IT" && Ry.r3 === "THE DEFAULT BEAM WINS MORE" && Ry.r4 === "NO OTHER START IS WORSE" && Ry.r5 === "NOT SHOWN" && T.report(W())["beam-loose"].medFired === 20 &&
    Rn.r1 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && Rn.r4 === "NOT SHOWN" && Rp.r2 === "NOT SHOWN" && Rc.r5 === "THE LOOSE TRIGGER COSTS JETS" &&
    Ru.r4 === "VOID (UNFLYABLE)" && Ru.r5 === "VOID (UNFLYABLE)" && Ru.r3 === "THE DEFAULT BEAM WINS MORE" && !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4, Rv.r5].every((x) => x === "VOID"), J([Ry, Rn, Rp, Rc, Ru].map((r) => [r.r1, r.r2, r.r3, r.r4, r.r5])));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberBeamTrigger.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("LOOSE changes only fireTolerance; the arena is the size round's build; refuses to fly twice; this gate flies no seed of the round", /c\.guide = Object\.freeze\(\{ \.\.\.c\.guide, fireTolerance: LOOSE \}\)/.test(src) && /bomberPartsScale: S\.parts \? 3 : null \}\)/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
