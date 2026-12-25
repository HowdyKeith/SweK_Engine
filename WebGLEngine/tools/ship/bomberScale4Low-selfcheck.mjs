// WebGLEngine/tools/ship/bomberScale4Low-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4Low.mjs (docs/BOMBER-SCALE4-LOW.md). Run: node tools/ship/bomberScale4Low-selfcheck.mjs (~5 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-21, before any fight of the round, each restored after:
//   W1 the low command held inside 650 m too                      -> 2 red (the rule, seed 15)
//   W2 the low command applied outside an attack (extend, line-up) -> 2 red (the rule, seed 15)
//   W3 LOW 30 flown at 20 m                                        -> 2 red (the constants, seed 15)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4Low.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232]];
ok("!! seeds 3301-3332, fresh in the bomber line; scale 4; arms base, low20, low30; depths 20 and 30 m; aim from 650 m", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 3301 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    T.SCALE === 4 && J(T.ARMS) === J(["base", "low20", "low30"]) && J(T.DEPTH) === J({ low20: 20, low30: 30 }) && T.AIM_FROM_M === 650);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-LOW.md"), "utf8");
ok("the registration says the same", /Fresh seeds 3301-3332/.test(note) && /\*\*farther than 650 m\*\*/.test(note) && /D = 20 m/.test(note) && /D = 30 m/.test(note));
let mode = "attack"; const asked = [], craft = { reattackMode: () => mode }, bomber = { state: { pos: [0, 0, 1000] } }, w = T.lowPilot((s, t) => { asked.push(t); return {}; }, bomber, craft, 30), tgt = { heading: 2, altitude: 1004, airspeed: 160 };
w({ pos: [2000, 0, 1000] }, tgt, [0, 0, 0]); w({ pos: [600, 0, 1000] }, tgt, [0, 0, 0]); mode = "extend"; w({ pos: [2000, 0, 1000] }, tgt, [0, 0, 0]);
ok("!! in an attack beyond 650 m only the altitude moves, to the bomber's -30 m; within 650 m, and outside an attack, the target passes untouched; ticks counted",
    J(asked[0]) === J({ heading: 2, altitude: 970, airspeed: 160 }) && asked[1] === tgt && asked[2] === tgt && craft.extra().lowTicks === 1, J(asked));
const three = T.ARMS.map((a) => T.flyArm(15, a)), fp = (f) => f.fighters.map((x) => [x.status, x.extra.firedPerAttack, x.extra.lowTicks ?? null]);
ok("!! seed 15 as flown when this gate was written (seen early, said in the RESULT): BASE rams (36 hits); LOW 20 and LOW 30 fire nothing, two jets collide with each other, the bomber survives",
    three[0].bomberStatus === "collided" && three[0].roundsHit === 36 && J(fp(three[1])) === J([["airborne", [0, 0], 719], ["collided", [0], 395], ["collided", [0], 399]]) &&
    J(fp(three[2])) === J([["airborne", [0, 0], 718], ["collided", [0], 394], ["collided", [0], 399]]) && three[1].bomberStatus === "airborne" && three[2].roundsHit === 0, J(three.map((f) => [f.bomberStatus, f.roundsHit, fp(f)])));
const fx = (o) => ({ id: 1, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [5, 2], takenAtSecond: 3, handBacks: [{ linedUp: true }] }, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne", fighters: [1, 2, 3].map((id) => fx({ id })) })));
const R = T.reading(plant({ base: { shot: 18, ram: 13 }, low20: { shot: 24, ram: 7 }, low30: { shot: 0, ram: 0 } }));
ok("the readings are the scale-4 ram round's, against BASE", R.low20.r1 === "IT TAKES OUT THE RAMS" && R.low20.r2 === "GUNFIRE STILL WINS" && R.low20.r3 === "NOT SHOWN" && R.low30.r1 === "IT TAKES OUT THE RAMS" && R.low30.r2 === "NOT SHOWN" && R.low30.r3 === "IT COSTS THE KILL" &&
    T.report(plant({ base: { shot: 18, ram: 13 }, low20: { shot: 24, ram: 7 }, low30: { shot: 0, ram: 0 } })).low30.rammed === 0, J([R.low20, R.low30]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4Low.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it keeps the slide under the low pilot in the line-up round's arena, with the ram round's report and reading, imported; refuses to fly twice; this gate flies no seed of the round",
    /lowPilot\(JS\.slidePilot\(p, b, c\), b, c, DEPTH\[arm\]\)/.test(src) && /S4\.reading\(fights, ARMS\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
