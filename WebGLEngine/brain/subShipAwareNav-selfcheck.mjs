// WebGLEngine/brain/subShipAwareNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subShipAwareNav-selfcheck.mjs      (about 15 s: the constants, the arm names and the grid, flights against subEnergyNav.flyCapped, the yield range and speed, the record, the designation)
//
// WHAT THIS HOLDS (the module is brain/subShipAwareNav.mjs; the registration is "FOLLOW-UP 20 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md; the plan, the field, the yield test, the vessel and the battery are called and not held here):
//   1  THE CONSTANTS    the base cap, the ranges, the speeds, the control cell, the sets
//   2  THE ARM NAMES    shipArm, parseShip, what is refused, the grid
//   3  THE FLIGHT       the control cell is flyCapped's @2.5 flight; fixed arms are flyCapped's; a range of 0 to 20 m adds no test; a speed at or over 2.5 adds no slowing; a longer range slows on more ticks; known flights field for field; the record
//   4  THE DESIGNATION  most completed, then fewer collisions, then the smaller range, then the higher speed
//
// SABOTAGE LOG (serial mutation pass of brain/subShipAwareNav.mjs, one mutant per code line and operator, at most four of each operator on a line, in a throwaway copy of the tree; the run was cut by a worker restart and resumed from its checkpoint): 99 mutants; 72 red on the
//   first pass and 27 survivors. Rows added after the pass (a fixed arm that leaves the region, field for field and with its known record; a flight of six ticks with a finite joules a metre over a path under a metre): 3 CLOSED (re-run: red). 24 LEFT, said plainly, each
//   with its reason. EQUIVALENT or NOT REACHABLE (16): the sea floor at 1,001 m (the flights stay at 20 to 35 m); the extra yield test at `>=` the 20 m of hardTarget's own (at 20 m hardTarget has already yielded, so the extra test cannot fire); the replan interval clamped at 2
//   (it is 30 ticks); `i > 1` for the replan test; `>=` for `>` on the cap, on the clearance minimum, on the collision test (two) and on the region edges (four; both sides measure zero); `path >= 0` for `path > 0` in joules a metre (0/0 either way); and the three clauses
//   of the designation rule below the first (`hits !==`, `speed >=` and the range conjunction: the grid is walked by range up and by speed down, so a later cell never has a smaller range or a higher speed at the same range and the clauses are dead; the rows hold the rule's
//   outcomes). NOT REACHED, flights tried and no difference seen (8): the first field built with the own-position edge pad at tick 0 and at t = 1 (L45, two mutants), the initial clearance at t = 1 s (L48), the replan at tick 0 (L50), the hit label's search at depth `s.pos[3]` or with a
//   1 m margin (L61, two mutants: label only), the field after a waypoint built without the pad (L66), and both x exits of the region (`&&` for `||` at L62: no flight tried leaves through x).
//   NOT CHECKED, said plainly: the HELD20 flights themselves (flown once) and the planner, the field, the yield test, the vessel and the battery (called, held by their own gates). A reading of the registration: it says a range or speed "of zero or less is refused"; a yield speed of
//   zero or less is refused here and a range of 0 m is ALLOWED and adds no test (it is under hardTarget's own 20 m), because the same registration asks for the 0 m range to fly the extra test off.
"use strict";
import * as A from "./subShipAwareNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as H from "./subHardNav.mjs";
import * as AP from "./autopilotSub.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const pilot = (s, t, c) => AP.decide(s, t, c);
const throws = (f) => { try { f(); return false; } catch { return true; } };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const strip = (r) => { const { arm, cap, range, speed, yieldTicks, ...rest } = r; return JSON.stringify(Object.keys(rest).sort().map((k) => [k, rest[k]])); }, same = (a, b) => strip(a) === strip(b);

console.log("1  THE CONSTANTS");
ok("the base cap is 2.5 and the control cell is 20 m at 2.0 m/s", A.BASE_CAP === 2.5 && A.CONTROL.range === 20 && A.CONTROL.speed === 2.0 && Object.isFrozen(A.CONTROL));
ok("the ranges are 20, 40, 60 and the speeds 2.0, 1.5, 1.0", JSON.stringify(A.RANGES) === "[20,40,60]" && JSON.stringify(A.SPEEDS) === "[2,1.5,1]" && Object.isFrozen(A.RANGES) && Object.isFrozen(A.SPEEDS));
ok("the control cell is hardTarget's own: 20 m and 2.0 m/s", A.CONTROL.range === H.YIELD_CLEAR && A.CONTROL.speed === H.YIELD_SPEED);
ok("DEV is 30 missions from seed 1, HELD20 is 60 from seed 20,061 (after HELD19's 20,001 to 20,060)", A.DEV_FIRST === 1 && A.DEV_N === 30 && A.HELD_FIRST === 20061 && A.HELD_N === 60 && A.HELD_FIRST > 20060);
ok("the prefix and the battery class", A.SHIP_PREFIX === "ship@" && A.CLASS === "battery");
ok("the held base arms are the reference, @2.5 and @1.5", JSON.stringify(A.HELD_BASE) === JSON.stringify([E.REFERENCE, E.armOf(2.5), E.armOf(1.5)]) && Object.isFrozen(A.HELD_BASE));

console.log("2  THE ARM NAMES");
ok("shipArm writes range and speed", A.shipArm(40, 1.5) === "ship@40/1.5" && A.shipArm(20, 2) === "ship@20/2" && A.shipArm(60, 1) === "ship@60/1");
ok("parseShip reads them back", JSON.stringify(A.parseShip("ship@40/1.5")) === '{"range":40,"speed":1.5}' && JSON.stringify(A.parseShip("ship@60/1")) === '{"range":60,"speed":1}' && JSON.stringify(A.parseShip("ship@0/2")) === '{"range":0,"speed":2}' && A.parseShip("ship@12.5/0.5").range === 12.5);
ok("another arm's name, or a malformed one, is not a ship arm", ["any", E.REFERENCE, E.armOf(2.5), "ship@40", "ship@/1", "ship@40/", "xship@40/1", "ship@40/1x", "ship@-1/1", "ship@40/-1", "ship 40/1", undefined].every((a) => A.parseShip(a) === null));
ok("a yield speed of zero is refused", throws(() => A.parseShip("ship@40/0")) && throws(() => A.parseShip("ship@40/0.0")));
ok("the grid is the eight cells but the control, range then speed", JSON.stringify(A.GRID) === JSON.stringify(["ship@20/1.5", "ship@20/1", "ship@40/2", "ship@40/1.5", "ship@40/1", "ship@60/2", "ship@60/1.5", "ship@60/1"]) && Object.isFrozen(A.GRID) && !A.GRID.includes(A.shipArm(20, 2)));

console.log("3  THE FLIGHT");
const ms = E.missions(1, 3).placed, m1 = ms[0], m2 = ms[1], m3 = ms[2], o450 = { seconds: 450 };
for (const m of [m1, m2, m3]) ok(`the control cell is flyCapped's @2.5 flight, every field (seed ${m.seed}, 450 s)`, same(A.flyShip(pilot, m, A.shipArm(20, 2), o450), E.flyCapped(pilot, m, E.armOf(2.5), o450)));
for (const arm of [E.REFERENCE, E.armOf(2.5), E.armOf(1.5)]) ok(`a fixed arm is flyCapped's flight (${arm.slice(E.BASE_ARM.length) || "reference"}, seeds 1 and 2)`, same(A.flyShip(pilot, m1, arm, o450), E.flyCapped(pilot, m1, arm, o450)) && same(A.flyShip(pilot, m2, arm, o450), E.flyCapped(pilot, m2, arm, o450)));
ok("a fixed arm that completes is flyCapped's flight (seed 3 at 2.0 m/s, 1,200 s)", same(A.flyShip(pilot, m3, E.armOf(2)), E.flyCapped(pilot, m3, E.armOf(2))));
const left = A.flyShip(pilot, m3, E.armOf(1.5), o450);
ok("a fixed arm that leaves the region is flyCapped's flight (seed 3 at 1.5 m/s: left after one leg at tick 9,172, clear of everything)", same(left, E.flyCapped(pilot, m3, E.armOf(1.5), o450)) && left.status === "left" && left.legs === 1 && left.ticks === 9172 && left.hit === null && near(left.minClearance, 29.7004734072233, 1e-9));
const c20 = A.flyShip(pilot, m2, "ship@20/1.5", o450), c0 = A.flyShip(pilot, m2, "ship@0/1.5", o450), c10 = A.flyShip(pilot, m2, "ship@10/1.5", o450);
ok("a range of 0, 10 or 20 m adds no test: the same flight and no yield ticks", same(c20, c0) && same(c20, c10) && c0.yieldTicks === 0 && c10.yieldTicks === 0 && c20.yieldTicks === 0);
const y3 = A.flyShip(pilot, m2, "ship@60/3", o450);
ok("a yield speed above the cap slows nothing: no yield ticks, the flight of the same speed at 20 m", y3.yieldTicks === 0 && same(y3, A.flyShip(pilot, m2, "ship@20/3", o450)));
const y40 = A.flyShip(pilot, m2, "ship@40/2", o450), y60 = A.flyShip(pilot, m2, "ship@60/2", o450);
ok("a range of 40 m yields on 1,470 ticks and a range of 60 m on more (seed 2, 2.0 m/s)", y40.yieldTicks === 1470 && y60.yieldTicks > y40.yieldTicks);
ok("a longer range changes the flight", !same(y40, A.flyShip(pilot, m2, "ship@20/2", o450)) && !same(y40, y60));
const k1 = A.flyShip(pilot, m2, "ship@40/1", o450), k2 = A.flyShip(pilot, m2, "ship@40/1.5", o450);
ok("a lower yield speed yields on the same or fewer ticks and moves less far", k1.yieldTicks === 1203 && k1.path < y40.path && k2.path !== k1.path);
const a1 = A.flyShip(pilot, m1, "ship@40/2", o450), b1 = A.flyShip(pilot, m1, "ship@60/1", o450);
ok("seed 1 at 40 m / 2.0 yields on 1,959 ticks and times out clear (least clearance 1.075 m); at 60 m / 1.0 it yields on 884 ticks and hits a ship at tick 4,090", a1.status === "timeout" && a1.yieldTicks === 1959 && a1.ticks === 13500 && near(a1.minClearance, 1.075, 5e-4) && b1.status === "collided" && b1.hit === "ship" && b1.ticks === 4090 && b1.yieldTicks === 884 && b1.legs === 0);
const D = A.flyShip(pilot, m2, A.shipArm(60, 1));
ok("seed 2 at 60 m / 1.0 completes at 512.4 s: path 1,086.72 m, 1.991 MJ, 1,946 yield ticks, least clearance 9.32 m (the default limit is the 1,200 s)", D.status === "complete" && D.complete && near(D.t, 512.4, 1e-6) && D.ticks === 15372 && D.yieldTicks === 1946 && D.legs === 3 && near(D.path, 1086.7195849263348, 1e-6) && near(D.energyUsed, 1990983.0436540742, 1e-3) && near(D.minClearance, 9.319320427829037, 1e-9));
ok("the record: the arm, the cap 2.5, the range, the speed, the seed, the chord, the battery", D.arm === "ship@60/1" && D.cap === 2.5 && D.range === 60 && D.speed === 1 && D.seed === 2 && D.chord === m2.chord && near(D.energyUsed + D.energyLeft, 3e6, 1e-3) && near(D.jPerM, D.energyUsed / D.path, 1e-9));
const F = A.flyShip(pilot, m1, E.armOf(2.5), { seconds: 30 });
ok("a fixed arm's record has its cap, no range, no speed and no yield ticks", F.cap === 2.5 && F.range === null && F.speed === null && F.yieldTicks === 0 && F.arm === E.armOf(2.5));
ok("the clock is the limit (30 s is 900 ticks and a timeout)", F.ticks === Math.round(30 / S.DT) && F.status === "timeout" && F.t === null);
const Y = A.flyShip(pilot, m1, A.shipArm(40, 2), { energy: 2000 });
ok("a battery of 2 kJ ends in a few ticks, energy-out, with a finite joules a metre", Y.status === "energy-out" && Y.ticks > 0 && Y.ticks < 100 && Number.isFinite(Y.jPerM) && Y.energyLeft <= 0);
const Y6 = A.flyShip(pilot, m1, E.REFERENCE, { energy: 2000 });
ok("a flight of 6 ticks has a finite joules a metre over a path of under a metre", Y6.ticks === 6 && Y6.path > 0 && Y6.path < 1 && Number.isFinite(Y6.jPerM) && near(Y6.jPerM, Y6.energyUsed / Y6.path, 1e-9));
ok("a dropped mission is refused", throws(() => A.flyShip(pilot, { ...m1, dropped: true }, E.REFERENCE)));
ok("an unknown arm or a yield speed of zero is refused", throws(() => A.flyShip(pilot, m1, "any")) && throws(() => A.flyShip(pilot, m1, "ship@40/0")));

console.log("4  THE DESIGNATION");
const row = (arm, n, done, hits) => Array.from({ length: n }, (_, i) => ({ arm, complete: i < done, status: i < done ? "complete" : i < done + hits ? "collided" : "timeout" }));
const a = (c, y) => A.shipArm(c, y);
ok("the cell with the most completed missions", A.chooseCell([...row(a(40, 2), 5, 3, 0), ...row(a(60, 1), 5, 4, 1), ...row(a(40, 1), 5, 2, 0)]) === a(60, 1));
ok("ties go to the fewer collisions", A.chooseCell([...row(a(40, 2), 5, 3, 2), ...row(a(60, 1), 5, 3, 1), ...row(a(40, 1), 5, 3, 2)]) === a(60, 1));
ok("then to the smaller range", A.chooseCell([...row(a(60, 1), 5, 3, 1), ...row(a(40, 1), 5, 3, 1), ...row(a(60, 2), 5, 3, 1)]) === a(40, 1));
ok("then to the higher speed", A.chooseCell([...row(a(40, 1), 5, 3, 1), ...row(a(40, 2), 5, 3, 1), ...row(a(40, 1.5), 5, 3, 1)]) === a(40, 2));
ok("the order of the rows does not matter", A.chooseCell([...row(a(40, 2), 5, 3, 1), ...row(a(40, 1), 5, 3, 1)]) === A.chooseCell([...row(a(40, 1), 5, 3, 1), ...row(a(40, 2), 5, 3, 1)]));
ok("the control cell, a fixed arm and the reference are not chosen", A.chooseCell([...row(a(20, 2), 5, 5, 0), ...row(E.armOf(2.5), 5, 5, 0), ...row(E.REFERENCE, 5, 5, 0), ...row(a(40, 2), 5, 1, 0)]) === a(40, 2) && A.chooseCell([...row(a(20, 2), 5, 5, 0), ...row(E.REFERENCE, 5, 5, 0)]) === null);
ok("no rows is null; a cell with no completed missions is still a cell", A.chooseCell([]) === null && A.chooseCell(row(a(60, 1), 3, 0, 0)) === a(60, 1));
ok("a fewer-collisions cell does not beat one with more completed missions", A.chooseCell([...row(a(40, 2), 5, 2, 0), ...row(a(60, 1), 5, 3, 2)]) === a(60, 1));

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
