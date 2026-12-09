// WebGLEngine/brain/subEnergyAdaptiveNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subEnergyAdaptiveNav-selfcheck.mjs      (about 10 s: the constants, the arm names, the joules table, the cap rule at its boundaries, the path left, flights against subEnergyNav.flyCapped, the designation)
//
// WHAT THIS HOLDS (the module is brain/subEnergyAdaptiveNav.mjs; the registration is "FOLLOW-UP 19 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md; the plan, the field, the vessel and the battery are called and not held here):
//   1  THE CONSTANTS    the speeds, the path ratio, the margins, the fixed arms, the sets
//   2  THE ARM NAMES    marginOf and adaptArm, what is refused
//   3  THE RULE         the joules table, capFor at its boundaries, pathLeft
//   4  THE FLIGHT       a fixed arm is flyCapped's flight; an adaptive arm with no cost flies the reference and with a prohibitive one flies the 1.5 floor; the cap is re-chosen as the charge falls; the record
//   5  THE DESIGNATION  the margin with the most completed missions, ties to the smaller, nothing for no rows
//
// SABOTAGE LOG (serial mutation pass of brain/subEnergyAdaptiveNav.mjs, one mutant per code line and operator, at most four of each operator on a line, in a throwaway copy of the tree): 98 mutants; 75 red on the first pass and 23 survivors. Rows added after the
//   pass (a margin of 1, the ship hit, the region exit and the battery run-out compared field for field with flyCapped's and their known records, a finite joules a metre over a path under a metre): 4 CLOSED (re-run of the 23: red). 19 LEFT, said plainly, all in
//   the flight loop written out again from subEnergyNav.flyCapped and of the same kinds as the survivors recorded in brain/subEnergyNav-selfcheck.mjs: EQUIVALENT or NOT REACHABLE (12): the sea floor at 1,001 m (the flights stay at 20 to 35 m); the replan interval
//   clamped at 2 (it is 30 ticks); `i > 1` for the replan test; `>=` for `>` on the cap, on the clearance minimum, on the collision test and on the region edges (both sides measure zero); `path >= 0` and `path > 1` in joules a metre
//   (a path of exactly 0 is 0/0 either way; the one under a metre is held by the row but the survivor on `>= 0` is the same 0/0). NOT REACHED, flights tried and no difference seen (7): the first field built with the own-position edge pad (L59, L64-o3b0),
//   the field after a waypoint built without it (L81), the initial clearance at t = 1 s (L62), the hit label's search at depth `s.pos[3]` or with a 1 m margin (L76, two mutants: label only), and both x exits of the region (`&&` for `||`).
//   NOT CHECKED, said plainly: the HELD19 flights themselves (flown once) and the planner, the field, the vessel and the battery (called, held by their own gates). The check the registration names with a 1e9 J battery is done instead with a table of joules of
//   zero and of 1e12: the needs layer clamps the charge to the battery's capacity, so a larger starting charge is not a larger battery.
"use strict";
import * as A from "./subEnergyAdaptiveNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as SB from "./subMissionNav.mjs";
import * as AP from "./autopilotSub.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const pilot = (s, t, c) => AP.decide(s, t, c);
const throws = (f) => { try { f(); return false; } catch { return true; } };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const strip = (r) => { const { arm, cap, margin, capTicks, ...rest } = r; return JSON.stringify(Object.keys(rest).sort().map((k) => [k, rest[k]])); }, same = (a, b) => strip(a) === strip(b);

console.log("1  THE CONSTANTS");
ok("the speeds, from the planner's 3.0 down to 1.5", JSON.stringify(A.SPEEDS) === "[3,2.75,2.5,2.25,2,1.5]" && Object.isFrozen(A.SPEEDS));
ok("the path ratio is 1.21 and the margins 1.1, 1.25, 1.4", A.PATH_RATIO === 1.21 && JSON.stringify(A.MARGINS) === "[1.1,1.25,1.4]" && Object.isFrozen(A.MARGINS));
ok("the fixed arms are 2.5, 2.0, 1.5 and the held arms add the reference", JSON.stringify(A.FIXED) === "[2.5,2,1.5]" && A.HELD_ARMS.length === 4 && A.HELD_ARMS[0] === E.REFERENCE && A.HELD_ARMS[1] === E.armOf(2.5) && A.HELD_ARMS[3] === E.armOf(1.5) && Object.isFrozen(A.HELD_ARMS));
ok("DEV is 30 missions from seed 1, HELD19 is 60 from seed 20,001 (after HELD18's 19,001 to 19,060)", A.DEV_FIRST === 1 && A.DEV_N === 30 && A.HELD_FIRST === 20001 && A.HELD_N === 60 && A.HELD_FIRST > E.HELD_FIRST + E.HELD_N - 1);
ok("the prefix and the battery class", A.ADAPT_PREFIX === "adapt@" && A.CLASS === "battery");

console.log("2  THE ARM NAMES");
ok("a margin is read from its name", A.marginOf("adapt@1.25") === 1.25 && A.marginOf("adapt@1.1") === 1.1 && A.marginOf("adapt@2") === 2);
ok("a fixed arm, the reference or another name is not adaptive", A.marginOf(E.REFERENCE) === null && A.marginOf(E.armOf(2.5)) === null && A.marginOf("adapt") === null && A.marginOf("xadapt@1.25") === null && A.marginOf("adapt@1.25x") === null && A.marginOf("adapt@") === null && A.marginOf("adapt@-1") === null && A.marginOf(undefined) === null);
ok("a margin of 1 is a margin", A.marginOf("adapt@1") === 1);
ok("a margin of zero is refused", throws(() => A.marginOf("adapt@0")) && throws(() => A.marginOf("adapt@0.0")));
ok("adaptArm inverts marginOf", A.MARGINS.every((m) => A.marginOf(A.adaptArm(m)) === m) && A.adaptArm(1.25) === "adapt@1.25");

console.log("3  THE RULE");
const jt = A.jTable();
ok("the joules a metre by the vessel's trim (2,675, 2,264, 1,891, 1,556, 1,259, 785)", [3, 2.75, 2.5, 2.25, 2, 1.5].map((v) => Math.round(jt[v])).join() === "2675,2264,1891,1556,1259,785");
ok("the table is the called function's values, frozen, and the same object twice", A.SPEEDS.every((v) => jt[v] === SB.joulesPerMetre(v)) && Object.isFrozen(jt) && A.jTable() === jt);
const T = { 3: 100, 2.75: 80, 2.5: 60, 2.25: 40, 2: 20, 1.5: 10 };
ok("everything fits: the fastest", A.capFor(1e9, 1000, 1.25, T) === 3);
ok("the boundary fits: margin x J x P equal to the charge", A.capFor(1.5 * 100 * 10, 10, 1.5, T) === 3 && A.capFor(1.5 * 60 * 10, 10, 1.5, T) === 2.5);
ok("one joule short falls one step", A.capFor(1.5 * 100 * 10 - 1, 10, 1.5, T) === 2.75 && A.capFor(1.5 * 80 * 10 - 1, 10, 1.5, T) === 2.5 && A.capFor(1.5 * 60 * 10 - 1, 10, 1.5, T) === 2.25 && A.capFor(1.5 * 40 * 10 - 1, 10, 1.5, T) === 2 && A.capFor(1.5 * 20 * 10 - 1, 10, 1.5, T) === 1.5);
ok("none fits: the slowest, even with no charge", A.capFor(1, 1e6, 1.25, T) === 1.5 && A.capFor(0, 10, 1.25, T) === 1.5);
ok("a larger margin never gives a faster cap", [1.1, 1.25, 1.4].every((m, i, a) => i === 0 || A.capFor(700, 10, m, T) <= A.capFor(700, 10, a[i - 1], T)) && A.capFor(700, 10, 1.0, T) === 2.5 && A.capFor(700, 10, 2.0, T) === 2);
ok("a path of nothing fits the fastest", A.capFor(0, 0, 1.25, T) === 3);
ok("a margin of zero or less is refused", throws(() => A.capFor(1e6, 100, 0, T)) && throws(() => A.capFor(1e6, 100, -1, T)) && throws(() => A.capFor(1e6, 100, NaN, T)));
ok("the default table is the vessel's: 3 MJ covers 900 m at margin 1.25 at 2.5 m/s, not faster", A.capFor(3e6, 1.21 * 900, 1.25) === 2.5 && A.capFor(3e6, 1.21 * 900, 1.0) === 3);
const fm = { points: [{ x: 3, y: 4 }, { x: 3, y: 14 }, { x: 3, y: 34 }], chords: [5, 10, 20] };
ok("the path left on the first leg: 1.21 x (distance to the waypoint + the later chords)", near(A.pathLeft(fm, 0, 0, 0), 1.21 * (5 + 10 + 20)));
ok("on the second leg only the chords after it count", near(A.pathLeft(fm, 1, 3, 4), 1.21 * (10 + 20)) && near(A.pathLeft(fm, 1, 3, 9), 1.21 * (5 + 20)));
ok("on the last leg it is the distance", near(A.pathLeft(fm, 2, 3, 24), 1.21 * 10));

console.log("4  THE FLIGHT");
const ms = E.missions(1, 4).placed, m1 = ms[0], m3 = ms[2], m4 = ms[3];
for (const arm of [E.REFERENCE, E.armOf(2.5), E.armOf(1.5)]) ok(`a fixed arm is flyCapped's flight at 450 s (${arm.slice(E.BASE_ARM.length) || "reference"}, seed 1)`, same(A.flyAdaptive(pilot, m1, arm, { seconds: 450 }), E.flyCapped(pilot, m1, arm, { seconds: 450 })));
ok("a fixed arm that completes is flyCapped's flight (seed 3 at 2.0 m/s, 1,200 s)", same(A.flyAdaptive(pilot, m3, E.armOf(2)), E.flyCapped(pilot, m3, E.armOf(2))));
const m2 = ms[1], m4b = ms[3];
ok("a fixed arm is flyCapped's flight on a ship hit (seed 2 reference), a flight that leaves the region (seed 3 at 1.5) and one that runs the battery out (seed 4 reference), field for field", same(A.flyAdaptive(pilot, m2, E.REFERENCE, { seconds: 450 }), E.flyCapped(pilot, m2, E.REFERENCE, { seconds: 450 })) && same(A.flyAdaptive(pilot, m3, E.armOf(1.5), { seconds: 450 }), E.flyCapped(pilot, m3, E.armOf(1.5), { seconds: 450 })) && same(A.flyAdaptive(pilot, m4b, E.REFERENCE, { seconds: 450 }), E.flyCapped(pilot, m4b, E.REFERENCE, { seconds: 450 })));
const left = A.flyAdaptive(pilot, m3, E.armOf(1.5), { seconds: 450 }), nrg = A.flyAdaptive(pilot, m4b, E.REFERENCE, { seconds: 450 }), shp = A.flyAdaptive(pilot, m2, E.REFERENCE, { seconds: 450 });
ok("and their records are the known ones: left at tick 9,172, energy-out at tick 11,073 after two legs, a ship hit with no leg", left.status === "left" && left.ticks === 9172 && left.hit === null && nrg.status === "energy-out" && nrg.ticks === 11073 && nrg.legs === 2 && shp.status === "collided" && shp.hit === "ship" && shp.legs === 0);
const zero = Object.fromEntries(A.SPEEDS.map((v) => [v, 0])), huge = Object.fromEntries(A.SPEEDS.map((v) => [v, 1e12]));
const z = A.flyAdaptive(pilot, m1, A.adaptArm(1.25), { seconds: 450, jt: zero }), h = A.flyAdaptive(pilot, m1, A.adaptArm(1.25), { seconds: 450, jt: huge });
ok("an adaptive arm that costs nothing flies the reference's flight", same(z, E.flyCapped(pilot, m1, E.REFERENCE, { seconds: 450 })));
ok("one that costs everything flies the 1.5 floor", same(h, E.flyCapped(pilot, m1, E.armOf(1.5), { seconds: 450 })));
ok("their cap ticks are all at 3.0 and all at 1.5", Object.keys(z.capTicks).join() === "3" && z.capTicks[3] === z.ticks && Object.keys(h.capTicks).join() === "1.5" && h.capTicks[1.5] === h.ticks);
const R = A.flyAdaptive(pilot, m4, A.adaptArm(1.25));
ok("seed 4 at margin 1.25 completes at 411.03 s, the cap falling as the charge does", R.status === "complete" && near(R.t, 411.0333333333333, 1e-6) && R.legs === 3 && R.ticks === Math.round(R.t / S.DT));
ok("its cap ticks are 2,881 at 3.0, 6,480 at 2.75 and 2,970 at 2.5, and add up to the ticks", R.capTicks[3] === 2881 && R.capTicks[2.75] === 6480 && R.capTicks[2.5] === 2970 && Object.values(R.capTicks).reduce((a, b) => a + b, 0) === R.ticks && Object.keys(R.capTicks).length === 3);
ok("the record: the arm, the margin, no fixed cap, the seed and the chord", R.arm === "adapt@1.25" && R.margin === 1.25 && R.cap === null && R.seed === 4 && R.chord === m4.chord && R.energyLeft > 0 && near(R.energyUsed + R.energyLeft, 3e6, 1e-3));
const F = A.flyAdaptive(pilot, m1, E.armOf(2.5), { seconds: 30 });
ok("a fixed arm's record has its cap, no margin and no cap ticks", F.cap === 2.5 && F.margin === null && Object.keys(F.capTicks).length === 0 && F.arm === E.armOf(2.5));
const Z = A.flyAdaptive(pilot, m1, A.adaptArm(1.25), { energy: 2000 });
ok("a battery of 2 kJ ends in 60 ticks at the 1.5 floor", Z.status === "energy-out" && Z.ticks === 60 && Z.capTicks[1.5] === 60 && Object.keys(Z.capTicks).length === 1);
const Y = A.flyAdaptive(pilot, m1, E.REFERENCE, { energy: 2000 });
ok("a flight of 6 ticks has a finite joules a metre over a path of under a metre", Y.ticks === 6 && Number.isFinite(Y.jPerM) && near(Y.jPerM, Y.energyUsed / Y.path, 1e-9) && Y.path > 0 && Y.path < 1);
ok("the clock is the limit (30 s is 900 ticks)", A.flyAdaptive(pilot, m1, A.adaptArm(1.1), { seconds: 30 }).ticks === Math.round(30 / S.DT));
ok("a dropped mission is refused", throws(() => A.flyAdaptive(pilot, { ...m1, dropped: true }, E.REFERENCE)));
ok("an unknown arm is refused", throws(() => A.flyAdaptive(pilot, m1, "any")) && throws(() => A.flyAdaptive(pilot, m1, "adapt@0")));

console.log("5  THE DESIGNATION");
const row = (m, n, done) => Array.from({ length: n }, (_, i) => ({ arm: A.adaptArm(m), complete: i < done }));
ok("the margin with the most completed missions", A.chooseMargin([...row(1.1, 5, 2), ...row(1.25, 5, 4), ...row(1.4, 5, 3)]) === 1.25 && A.chooseMargin([...row(1.1, 5, 2), ...row(1.25, 5, 3), ...row(1.4, 5, 5)]) === 1.4);
ok("ties go to the smaller margin", A.chooseMargin([...row(1.1, 5, 3), ...row(1.25, 5, 3), ...row(1.4, 5, 3)]) === 1.1 && A.chooseMargin([...row(1.25, 5, 2), ...row(1.4, 5, 2)]) === 1.25);
ok("a fixed arm or the reference is not a margin", A.chooseMargin([...row(1.4, 3, 1), { arm: E.REFERENCE, complete: true }, { arm: E.armOf(2.5), complete: true }]) === 1.4 && A.chooseMargin([{ arm: E.REFERENCE, complete: true }]) === null);
ok("no rows is null; a margin with no rows is not chosen", A.chooseMargin([]) === null && A.chooseMargin(row(1.25, 2, 0)) === 1.25);

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
