// WebGLEngine/tools/ship/bomberScale4Vertical-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4Vertical.mjs (docs/BOMBER-SCALE4-VERTICAL.md). Run: node tools/ship/bomberScale4Vertical-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-21, before any fight of the round, each restored after:
//   V1 UNDER flown at +25 m                                       -> 1 red (seed 15 as flown)
//   V2 the window ignores closing                                 -> 2 red (the window, seed 15)
//   V3 the pass moves the heading as well                         -> 2 red (only the altitude moves, seed 15)
//   V4 OVER flown with the slide (no pass)                        -> 1 red (seed 15 as flown)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4Vertical.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932]];
ok("!! seeds 3001-3032, fresh in the bomber line; scale 4; arms base, over, under; clearance 25 m", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 3001 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    T.SCALE === 4 && J(T.ARMS) === J(["base", "over", "under"]) && T.CLEARANCE === 25);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-VERTICAL.md"), "utf8");
ok("the registration says the same", /Fresh seeds 3001-3032/.test(note) && /\*\*\+25 m \(OVER\)\*\*/.test(note) && /\*\*-25 m \(UNDER\)\*\*/.test(note) && /inside \*\*350 m\*\*/.test(note));
const q = [0, 0, 1000], qv = [60, 0, 0];
ok("!! the window is the slide's: inside 350 m and closing faster than 40 m/s; not at 360 m, not opening", T.inWindow([300, 0, 1000], [-150, 0, 0], q, qv) && !T.inWindow([360, 0, 1000], [-150, 0, 0], q, qv) && !T.inWindow([300, 0, 1000], [150, 0, 0], q, qv));
const asked = [], craft = {}, bomber = { state: { pos: q, vel: qv } }, w = T.verticalPilot((s, t) => { asked.push(t); return {}; }, bomber, craft, -25), tgt = { heading: 1.2, altitude: 990, airspeed: 170 };
w({ pos: [300, 0, 1000], vel: [-150, 0, 0] }, tgt, [0, 0, 0]); w({ pos: [900, 0, 1000], vel: [-150, 0, 0] }, tgt, [0, 0, 0]);
ok("!! in the window only the altitude moves, to the bomber's -25 m (UNDER); heading and airspeed stay the pursuit's; outside it the pursuit's target passes untouched; the ticks are counted",
    J(asked[0]) === J({ heading: 1.2, altitude: 975, airspeed: 170 }) && asked[1] === tgt && craft.extra().passTicks === 1, J(asked));
const three = T.ARMS.map((a) => T.flyArm(15, a)), fp = (f) => f.fighters.map((x) => [x.status, x.extra.firedPerAttack]);
ok("!! seed 15 as flown when this gate was written (seen early, said in the RESULT): BASE rams; OVER rams (35 hits); UNDER rams (57 hits); OVER and UNDER count pass ticks, BASE slide ticks",
    three.every((f) => f.bomberStatus === "collided") && J(three.map((f) => f.roundsHit)) === J([36, 35, 57]) && J(fp(three[2])) === J([["airborne", [5]], ["airborne", [16]], ["collided", [36]]]) &&
    three[1].fighters.every((x) => x.extra.passTicks !== undefined && x.extra.slideTicks === undefined) && three[0].fighters.every((x) => x.extra.slideTicks !== undefined), J(three.map((f) => [f.bomberStatus, f.roundsHit, fp(f)])));
const fx = (o) => ({ id: 1, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [5, 2], takenAtSecond: 3, handBacks: [{ linedUp: true }] }, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne",
    fighters: [1, 2, 3].map((id) => fx({ id })) })));
const R = T.reading(plant({ base: { shot: 18, ram: 13 }, over: { shot: 24, ram: 7 }, under: { shot: 10, ram: 8 } }));
ok("the readings are the scale-4 ram round's, against BASE: OVER 6 fewer rams and 24 shot down -> both; UNDER 5 fewer rams, 13 fewer down -> the cost only",
    R.over.r1 === "IT TAKES OUT THE RAMS" && R.over.r2 === "GUNFIRE STILL WINS" && R.over.r3 === "NOT SHOWN" && R.under.r1 === "NOT SHOWN" && R.under.r2 === "NOT SHOWN" && R.under.r3 === "IT COSTS THE KILL" &&
    T.report(plant({ base: { shot: 18, ram: 13 }, over: { shot: 24, ram: 7 }, under: { shot: 10, ram: 8 } })).under.rammed === 8, J([R.over, R.under]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4Vertical.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it flies the line-up round's arena with the pass in the slide's place, and the ram round's report and reading, imported; refuses to fly twice; this gate flies no seed of the round",
    /LU\.armArena\(seed, "lineup", L150\.LINEUP150, SCALE, opts\)/.test(src) && /S4\.reading\(fights, ARMS\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
