// WebGLEngine/tools/ship/bomberScale4HighFirst-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4HighFirst.mjs (docs/BOMBER-SCALE4-HIGHFIRST.md). Run: node tools/ship/bomberScale4HighFirst-selfcheck.mjs (~8 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   F1 HIGH FIRST on every attack, not only the first           -> 3 red (the stand-in row, seed 15, the source row)
//   F2 never released (the R test dropped)                      -> 2 red (the stand-in row, seed 15)
//   F3 the offset lowers the target                             -> 2 red (the stand-in row, seed 15)
//   F4 the 2,000 m start dropped                                -> 2 red (the stand-in row, seed 15)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4HighFirst.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032]];
ok("!! seeds 4101-4132, fresh in the bomber line; four arms; +10 m from 2,000 m, released at 650 m / 450 m", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 4101 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["base", "sharp", "sharp-first650", "sharp-first450"]) && T.H === 10 && T.FROM_M === 2000 && J(T.RELEASE) === J({ base: null, sharp: null, "sharp-first650": 650, "sharp-first450": 450 }) && path.basename(T.OUT) === "bomber-scale4-highfirst.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-HIGHFIRST.md"), "utf8");
ok("the registration says the same", /Fresh seeds 4101-4132/.test(note) && /\*\*altitude \+ 10 m\*\*/.test(note) && /between \*\*2,000 m\*\* and \*\*R\*\*/.test(note) && /R = \*\*650 m\*\*/.test(note) && /R = \*\*450 m\*\*/.test(note));
// the wrapper on a real jet, against a stand-in bomber closing head-on
const { arena } = SH.armArena(15, "sharp"), jet = arena.crafts[1], bom = arena.crafts[0], seen = [], inner = (s, t) => { seen.push(t.altitude); return t; };
const stand = (x) => ({ status: "airborne", bomber: bom.bomber, state: { ...bom.state, pos: [x, 0, 1000], vel: [-100, 0, 0] } }), me = F.createState({ pos: [0, 0, 995], speed: 170 }), tgt = { heading: 0, altitude: 555, airspeed: 170 };
const cr = (attacks = 1, mode = "attack") => ({ spec: jet.spec, guide: jet.guide, aimPart: null, extra: () => ({ attacks }), reattackMode: () => mode });
const go = (x, R, c = cr()) => { T.highFirstPilot(inner, stand(x), c, R)(me, tgt, [0, 0, 0]); return c; };
go(1000, 650); go(700, 650); go(600, 650); go(500, 450); go(400, 450); go(2500, 650); go(1000, 650, cr(2)); go(1000, 650, cr(1, "lineup")); go(1000, null); const cb = go(200, 650);
ok("!! first attack, closing: +10 between 2,000 m and the release (1,000 and 700 m for 650; 500 m for 450); untouched inside the release, beyond 2,000 m, in a later attack, in another mode, or uncounted arm; a break tick counted",
    J(seen) === J([565, 565, 555, 565, 555, 555, 555, 555, 555, 555]) && J(cb.highFirst) === J({ changed: 0, breakTicks: 1, breakAbove: 0 }), J([seen, cb.highFirst]));
const four = T.ARMS.map((a) => T.flyArm(15, a)), row = (f) => [f.bomberStatus, f.roundsHit, f.highFirst, f.fighters.map((x) => [x.status, x.extra.firedPerAttack])], plain = ["base", "sharp"].map((a) => SH.flyArm(15, a));
ok("!! the counting wrapper changes nothing: BASE and SHARP fly exactly as the sharp round's on seed 15", four.slice(0, 2).every((f, i) => J([f.bomberStatus, f.roundsHit, f.fighters]) === J([plain[i].bomberStatus, plain[i].roundsHit, plain[i].fighters])));
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): both FIRST arms shoot the bomber down, every first-attack break tick above the centre, first pass 8 and 11 rounds",
    J(four.map(row)) === J([["collided", 36, { changed: 0, breakTicks: 136, breakAbove: 91 }, [["airborne", [9]], ["airborne", [0]], ["collided", [27]]]], ["destroyed", 60, { changed: 0, breakTicks: 140, breakAbove: 52 }, [["airborne", [1, 22]], ["airborne", [2, 10]], ["airborne", [16, 15]]]],
        ["destroyed", 60, { changed: 605, breakTicks: 141, breakAbove: 141 }, [["airborne", [0, 20]], ["airborne", [1, 17]], ["airborne", [7, 21]]]], ["destroyed", 60, { changed: 699, breakTicks: 140, breakAbove: 140 }, [["airborne", [0, 11]], ["airborne", [1, 24]], ["airborne", [10, 18]]]]]), J(four.map(row)));
const fx = (fp, o = {}) => ({ id: 1, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [fp, 2], takenAtSecond: 3, handBacks: [{ linedUp: true }] }, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, highFirst: { changed: 1, breakTicks: 2, breakAbove: 1 }, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne", fighters: [1, 2, 3].map((id) => fx(spec[a].fp, { id })) })));
const sp = { base: { shot: 18, ram: 12, fp: 10 }, sharp: { shot: 22, ram: 1, fp: 2 }, "sharp-first650": { shot: 24, ram: 4, fp: 7 }, "sharp-first450": { shot: 22, ram: 1, fp: 5 } }, R = T.reading(plant(sp));
ok("the readings: the ram round's three against BASE and the first pass at half BASE's and three times SHARP's; the tallies summed per arm",
    R["sharp-first650"].r1 === "IT TAKES OUT THE RAMS" && R["sharp-first650"].r2 === "GUNFIRE STILL WINS" && R["sharp-first650"].r3 === "NOT SHOWN" && R["sharp-first650"].r4 === "THE FIRST PASS FIRES AGAIN" &&
    R["sharp-first450"].r4 === "NOT SHOWN" && R["sharp-first450"].r3 === "IT COSTS THE KILL" && J(T.report(plant(sp)).base.highFirst) === J({ changed: 32, breakTicks: 64, breakAbove: 32 }), J([R["sharp-first650"], R["sharp-first450"]]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4HighFirst.mjs"), "utf8")), me2 = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the break test is the pursuit's own on the craft's guide; first attack only; refuses to fly twice; this gate flies no seed of the round",
    /D\.pursuit\(state, CB\.aimState\(craft, bomber\), craft\.spec, craft\.guide\)\.breaking/.test(src) && /craft\.extra\(\)\.attacks !== 1 \|\| craft\.reattackMode\(\) !== "attack"/.test(src) && /S4\.reading\(fights, ARMS\)/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me2.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
