// WebGLEngine/tools/ship/bomberScale4High-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4High.mjs (docs/BOMBER-SCALE4-HIGH.md). Run: node tools/ship/bomberScale4High-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   H1 HIGH lowers the target (- H)                              -> 2 red (the stand-in row, seed 15)
//   H2 HIGH also applies on break ticks                          -> 1 red (the stand-in row only: on seed 15 adding 4 or 10 m to a 90 m break ask changes nothing, the 25 m/s clamp again)
//   H3 HIGH applies at any range                                 -> 3 red (the stand-in row, seed 15, the source row)
//   H4 the counting wrapper (H = 0) changes the target           -> 1 red (seed 15's tallies: + 0 is counted as a change; the fight itself does not move, so the "changes nothing" row stays green, as it should)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4High.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932]];
ok("!! seeds 4001-4032, fresh in the bomber line; four arms; H 0/0/4/10", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 4001 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["base", "sharp", "sharp-high4", "sharp-high10"]) && J(T.HIGH) === J({ base: 0, sharp: 0, "sharp-high4": 4, "sharp-high10": 10 }) && path.basename(T.OUT) === "bomber-scale4-high.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-HIGH.md"), "utf8");
ok("the registration says the same", /Fresh seeds 4001-4032/.test(note) && /H = \*\*4 m\*\*/.test(note) && /H = \*\*10 m\*\*/.test(note) && /\*\*altitude \+ H\*\*/.test(note));
// the wrapper on a real jet, against a stand-in bomber 200 m ahead closing (inside the break) and 500 m ahead (outside it)
const { arena } = SH.armArena(15, "sharp"), jet = arena.crafts[1], bom = arena.crafts[0], seen = [], inner = (s, t) => { seen.push(t.altitude); return t; };
const stand = (x, vx = -100) => ({ status: "airborne", bomber: bom.bomber, state: { ...bom.state, pos: [x, 0, 1000], vel: [vx, 0, 0] } }), me = (z) => F.createState({ pos: [0, 0, z], speed: 170 }), tgt = { heading: 0, altitude: 555, airspeed: 170 };
const cr = () => ({ spec: jet.spec, guide: jet.guide, aimPart: null }), c1 = cr(), c2 = cr(), c3 = cr(), c4 = cr();
T.highPilot(inner, stand(500), c1, 4)(me(995), tgt, [0, 0, 0]);          // approach: + 4
T.highPilot(inner, stand(200), c2, 4)(me(1005), tgt, [0, 0, 0]);         // break, above the centre: untouched, counted above
T.highPilot(inner, stand(900), c3, 4)(me(995), tgt, [0, 0, 0]);          // outside 650 m: untouched
T.highPilot(inner, stand(500, 400), c4, 4)(me(995), tgt, [0, 0, 0]);     // opening: untouched
T.highPilot(inner, stand(500), cr(), 0)(me(995), tgt, [0, 0, 0]);        // H = 0: untouched
ok("!! approaching inside 650 m off the break: + 4 (559); on the break, beyond 650 m, opening, or H = 0: the target untouched; break ticks and those above the centre counted",
    J(seen) === J([559, 555, 555, 555, 555]) && J(c1.high) === J({ changed: 1, breakTicks: 0, breakAbove: 0 }) && J(c2.high) === J({ changed: 0, breakTicks: 1, breakAbove: 1 }) && c3.high.changed === 0 && c4.high.changed === 0, J([seen, c1.high, c2.high]));
const four = T.ARMS.map((a) => T.flyArm(15, a)), row = (f) => [f.bomberStatus, f.roundsHit, f.high, f.fighters.map((x) => [x.status, x.extra.firedPerAttack])], plain = ["base", "sharp"].map((a) => SH.flyArm(15, a));
ok("!! the counting wrapper changes nothing: BASE and SHARP fly exactly as the sharp round's on seed 15", four.slice(0, 2).every((f, i) => J([f.bomberStatus, f.roundsHit, f.fighters]) === J([plain[i].bomberStatus, plain[i].roundsHit, plain[i].fighters])));
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): HIGH 4 rams, HIGH 10 leaves the bomber flying with 2 hits; every HIGH 10 break tick is above the centre",
    J(four.map(row)) === J([["collided", 36, { changed: 0, breakTicks: 136, breakAbove: 91 }, [["airborne", [9]], ["airborne", [0]], ["collided", [27]]]], ["destroyed", 60, { changed: 0, breakTicks: 219, breakAbove: 52 }, [["airborne", [1, 22]], ["airborne", [2, 10]], ["airborne", [16, 15]]]],
        ["collided", 32, { changed: 215, breakTicks: 187, breakAbove: 150 }, [["collided", [0, 3]], ["airborne", [1, 0]], ["airborne", [28, 0]]]], ["airborne", 2, { changed: 321, breakTicks: 281, breakAbove: 281 }, [["airborne", [0, 1]], ["airborne", [1, 0]], ["airborne", [0, 0]]]]]), J(four.map(row)));
const fx = (fp, o = {}) => ({ id: 1, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [fp, 2], takenAtSecond: 3, handBacks: [{ linedUp: true }] }, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, high: { changed: 1, breakTicks: 2, breakAbove: 1 }, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne", fighters: [1, 2, 3].map((id) => fx(spec[a].fp, { id })) })));
const sp = { base: { shot: 18, ram: 12, fp: 10 }, sharp: { shot: 22, ram: 1, fp: 2 }, "sharp-high4": { shot: 24, ram: 4, fp: 7 }, "sharp-high10": { shot: 22, ram: 1, fp: 5 } }, R = T.reading(plant(sp));
ok("the readings: the ram round's three against BASE and the first pass at half BASE's and three times SHARP's; the break tallies summed per arm",
    R["sharp-high4"].r1 === "IT TAKES OUT THE RAMS" && R["sharp-high4"].r2 === "GUNFIRE STILL WINS" && R["sharp-high4"].r3 === "NOT SHOWN" && R["sharp-high4"].r4 === "THE FIRST PASS FIRES AGAIN" &&
    R["sharp-high10"].r4 === "NOT SHOWN" && R["sharp-high10"].r3 === "IT COSTS THE KILL" && J(T.report(plant(sp)).base.high) === J({ changed: 32, breakTicks: 64, breakAbove: 32 }), J([R["sharp-high4"], R["sharp-high10"]]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4High.mjs"), "utf8")), me2 = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the break test is the pursuit's own on the craft's guide; the trigger range is the craft's; refuses to fly twice; this gate flies no seed of the round",
    /D\.pursuit\(state, aim, craft\.spec, craft\.guide\)/.test(src) && /r > craft\.guide\.maxRange/.test(src) && /S4\.reading\(fights, ARMS\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me2.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
