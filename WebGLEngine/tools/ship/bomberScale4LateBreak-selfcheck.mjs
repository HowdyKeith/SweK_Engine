// WebGLEngine/tools/ship/bomberScale4LateBreak-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4LateBreak.mjs (docs/BOMBER-SCALE4-LATEBREAK.md). Run: node tools/ship/bomberScale4LateBreak-selfcheck.mjs (~7 s; seed 15 only, no seed of the round).
// FOUND WHILE WRITING IT, before any round fight, said plainly and the registered rule left as it is: on seed 15 SHARP SMALL flies EXACTLY as SHARP. The break does ask 30 m now (176 ticks +30,
// 185 ticks -30, against SHARP's 91 +90 and 173 -90), but the sharp gains ask kAltVs 1.0 x the error and clamp it at vsMax 25 m/s, so any error over 25 m asks the same climb rate.
// SABOTAGED 2026-12-21, before any fight of the round, each restored after:
//   L1 LATE left at 300 m                                       -> 3 red (constants, the guides, seed 15)
//   L2 the guide changes never put on the fighters              -> 3 red (the guides, the asks, seed 15)
//   L3 SMALL changes the range, not the height                  -> 4 red (constants, the guides, the asks, seed 15)
//   L4 reading 4's "three times SHARP's" made "once"            -> first 0 red: the planted SMALL fell short of half BASE's too, so "once" changed nothing; the plant now puts SMALL at half BASE's and 2.5 times SHARP's -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4LateBreak.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832]];
ok("!! seeds 3901-3932, fresh in the bomber line; four arms; LATE breakRange 150, SMALL breakClimb 30", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 3901 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["base", "sharp", "sharp-late", "sharp-small"]) && J(T.CHANGE) === J({ "sharp-late": { breakRange: 150 }, "sharp-small": { breakClimb: 30 } }) && path.basename(T.OUT) === "bomber-scale4-latebreak.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-LATEBREAK.md"), "utf8");
ok("the registration says the same", /Fresh seeds 3901-3932/.test(note) && /breakRange \*\*150 m\*\* \(was 300\)/.test(note) && /breakClimb \*\*30 m\*\* \(was 90\)/.test(note));
const g = (a) => T.armArena(15, a).arena.crafts.map((c) => [c.guide.breakRange, c.guide.breakClimb, c.guide.maxRange]), gs = SH.armArena(15, "sharp").arena.crafts.map((c) => c.guide);
ok("!! only the fighters' guides change, and only the one field: LATE 150/90, SMALL 300/30, the trigger range 650 kept; the bomber's guide untouched", J(g("sharp-late").slice(1)) === J([[150, 90, 650], [150, 90, 650], [150, 90, 650]]) &&
    J(g("sharp-small").slice(1)) === J([[300, 30, 650], [300, 30, 650], [300, 30, 650]]) && J(g("sharp-late")[0]) === J([gs[0].breakRange, gs[0].breakClimb, gs[0].maxRange]) &&
    J(T.armArena(15, "sharp-small").arena.crafts[1].guide) === J({ ...gs[1], breakClimb: 30 }));
const asks = (a) => { const { arena } = T.armArena(15, a), h = {}; while (!arena.done) { const z = arena.crafts.slice(1).map((c) => c.state.pos[2]); A.stepArena(arena);
    arena.crafts.slice(1).forEach((c, i) => { if (c.last && c.last.target) { const d = Math.round(c.last.target.altitude - z[i]); if (Math.abs(d) === 30 || Math.abs(d) === 90) h[d] = (h[d] || 0) + 1; } }); } return h; };
const hs = asks("sharp"), hm = asks("sharp-small");
ok("!! the break asks what it is set to: SHARP +-90 (and +-30 elsewhere, the climb's own asks), SMALL +-30 and almost never 90", J(hs) === J({ 30: 124, 90: 91, "-30": 18, "-90": 173 }) && J(hm) === J({ 30: 176, 90: 39, "-30": 185, "-90": 6 }), J([hs, hm]));
const four = T.ARMS.map((a) => T.flyArm(15, a)), row = (f) => [f.bomberStatus, f.roundsHit, f.fighters.map((x) => [x.status, x.extra.firedPerAttack])];
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): LATE shoots the bomber down with its first pass's 27 rounds from one jet; SMALL flies exactly as SHARP (the 25 m/s clamp)",
    J(four.map(row)) === J([["collided", 36, [["airborne", [9]], ["airborne", [0]], ["collided", [27]]]], ["destroyed", 60, [["airborne", [1, 22]], ["airborne", [2, 10]], ["airborne", [16, 15]]]],
        ["destroyed", 60, [["airborne", [0, 0]], ["airborne", [0, 2]], ["airborne", [27, 34]]]], ["destroyed", 60, [["airborne", [1, 22]], ["airborne", [2, 10]], ["airborne", [16, 15]]]]]), J(four.map(row)));
const fx = (fp, o = {}) => ({ id: 1, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [fp, 2], takenAtSecond: 3, handBacks: [{ linedUp: true }] }, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne", fighters: [1, 2, 3].map((id) => fx(spec[a].fp, { id })) })));
const sp = { base: { shot: 18, ram: 12, fp: 10 }, sharp: { shot: 22, ram: 1, fp: 2 }, "sharp-late": { shot: 24, ram: 4, fp: 7 }, "sharp-small": { shot: 22, ram: 1, fp: 5 } }, R = T.reading(plant(sp));
ok("the readings: the ram round's three against BASE and the first pass at half BASE's and three times SHARP's, for both treatments (SMALL at half BASE's but only 2.5 times SHARP's does not)",
    R["sharp-late"].r1 === "IT TAKES OUT THE RAMS" && R["sharp-late"].r2 === "GUNFIRE STILL WINS" && R["sharp-late"].r3 === "NOT SHOWN" && R["sharp-late"].r4 === "THE FIRST PASS FIRES AGAIN" &&
    R["sharp-small"].r4 === "NOT SHOWN" && R["sharp-small"].r3 === "IT COSTS THE KILL" && T.report(plant(sp))["sharp-late"].firstPassFired === 672, J([R["sharp-late"], R["sharp-small"]]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4LateBreak.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the sharp round's SHARP arena underneath; the ram round's reading; refuses to fly twice; this gate flies no seed of the round",
    /SH\.armArena\(seed, "sharp"\)/.test(src) && /S4\.reading\(fights, ARMS\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
