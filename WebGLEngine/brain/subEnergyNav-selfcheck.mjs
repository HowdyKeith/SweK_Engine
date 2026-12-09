// WebGLEngine/brain/subEnergyNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subEnergyNav-selfcheck.mjs      (about 10 s: the constants, the arm names, the mission placement, short flights against subMissionNav.flyMission, the cap and the clock and the battery, the designation rule)
//
// WHAT THIS HOLDS (the module is brain/subEnergyNav.mjs; the registration is "FOLLOW-UP 18 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md; the plan, the field, the vessel and the battery are called and not held here):
//   1  THE CONSTANTS    the reference, the five caps, the 1,200 s limit, the 900 to 1,050 m window, the seeds of the two sets and their sizes
//   2  THE ARM NAMES    capOf and armOf, what is refused
//   3  THE MISSIONS     placement over consecutive seeds from the first, the window, the skipped seeds, the bound on the search
//   4  THE FLIGHT       the reference is subMissionNav.flyMission's flight; a cap above the planner's speed is the reference; a lower cap spends fewer joules in the same time; the clock; the battery; a dropped mission is refused
//   5  THE DESIGNATION  the cap with the most completed missions, ties to the faster, the reference excluded, nothing for no rows
//
// SABOTAGE LOG (serial mutation pass of brain/subEnergyNav.mjs, one mutant per code line and operator, at most four of each operator on a line, in a throwaway copy of the tree): 85 mutants; 54 red on the first pass and 31 survivors. Rows added after the
//   pass (the full flight record compared with subMissionNav.flyMission's on three missions and both arms, absolute rows for a berg hit, a ship hit, a flight that leaves the region and one that runs the battery out, the exact path and energy of a completed flight,
//   the exact chords of twelve missions, a cap of 1, a finite joules a metre on a path under a metre): 8 CLOSED (re-run of the 31: red). 23 LEFT, said plainly, each with its reason: EQUIVALENT or NOT REACHABLE (13): the sea floor at 1,001 m instead of
//   1,000 (the flights stay at 20 to 35 m); the replan interval clamped at 2 instead of 1 (it is 30 ticks); `i > 1` and `i >= 0` for the replan test (tick 1 is no multiple of the interval; tick 0 is the unreached case below); `>=` for `>` on the cap (a speed
//   equal to the cap is set to the cap), on the clearance minimum, on the collision test and on the region edges (both sides measure zero); the battery test `<= 1` J (a charge between 0 and 1 J); `path >= 0` for `path > 0` in joules a metre (a path of
//   exactly 0 is 0/0 either way); the tie clause in the designation (CAPS is walked from the fastest down, so `cap > best.cap` is never true and a tie already goes to the faster: the clause is dead, the rows hold the tie). NOT REACHED, flights tried and
//   no difference seen (10): the first field built with the own-position edge pad at tick 0 (L50, L55-o3b0), the field after a waypoint built without it (L70), the initial clearance taken at t = 1 s (L53), the obstacle search of the hit label at depth `s.pos[3]` or
//   with a margin of 1 m (L65, three mutants: label only), the window's upper bound read as `WINDOW[2]` (no chord over 1,050 m in the first 60 seeds, so it never binds there), and both x exits of the region (`&&` for `||`: no flight tried leaves through x).
//   NOT CHECKED, said plainly: the HELD18 flights themselves (flown once) and the planner, the field, the vessel and the battery (called, held by their own gates).
"use strict";
import * as E from "./subEnergyNav.mjs";
import * as SB from "./subMissionNav.mjs";
import * as AP from "./autopilotSub.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as NS from "../physics/mechanics/subNeeds.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const pilot = (s, t, c) => AP.decide(s, t, c);
const throws = (f) => { try { f(); return false; } catch { return true; } };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

console.log("1  THE CONSTANTS");
ok("the reference is the uncapped yield arm", E.REFERENCE === "any+predict+edge+yield" && E.BASE_ARM === E.REFERENCE);
ok("the caps are 2.75, 2.5, 2.25, 2.0, 1.5", JSON.stringify(E.CAPS) === "[2.75,2.5,2.25,2,1.5]");
ok("the arms are the reference then the five caps", E.ARMS.length === 6 && E.ARMS[0] === E.REFERENCE && E.ARMS[1] === "any+predict+edge+yield@2.75" && E.ARMS[4] === "any+predict+edge+yield@2" && E.ARMS[5] === "any+predict+edge+yield@1.5");
ok("the time limit is 1,200 s, the window 900 to 1,050 m, 20,000 draws", E.SECONDS_ENERGY === 1200 && E.WINDOW[0] === 900 && E.WINDOW[1] === 1050 && E.DRAWS === 20000);
ok("DEV is 30 missions from seed 1, HELD18 is 60 from seed 19,001, the search is bounded at 400 seeds", E.DEV_FIRST === 1 && E.DEV_N === 30 && E.HELD_FIRST === 19001 && E.HELD_N === 60 && E.MAX_SEEDS === 400);
ok("the outcomes", JSON.stringify(E.OUTCOMES) === '["complete","energy-out","collided","left","timeout"]' && E.CLASS === "battery");
ok("the sets do not overlap and the arrays are frozen", Object.isFrozen(E.CAPS) && Object.isFrozen(E.ARMS) && Object.isFrozen(E.OUTCOMES) && Object.isFrozen(E.WINDOW) && E.DEV_FIRST + E.MAX_SEEDS <= E.HELD_FIRST);

console.log("2  THE ARM NAMES");
ok("the reference is uncapped", E.capOf(E.REFERENCE) === Infinity);
ok("a capped name gives its number", E.capOf("any+predict+edge+yield@2.5") === 2.5 && E.capOf("any+predict+edge+yield@2") === 2 && E.capOf("any+predict+edge+yield@1.5") === 1.5);
ok("armOf inverts capOf for every arm", E.ARMS.every((a) => E.armOf(E.capOf(a)) === a));
ok("armOf of Infinity is the reference", E.armOf(Infinity) === E.REFERENCE);
ok("a cap of 1 is a cap", E.capOf("any+predict+edge+yield@1") === 1);
ok("a zero, negative or non-numeric cap is refused", throws(() => E.capOf("any+predict+edge+yield@0")) && throws(() => E.capOf("any+predict+edge+yield@-1")) && throws(() => E.capOf("any+predict+edge+yield@x")) && throws(() => E.capOf("any+predict+edge+yield@")));
ok("another arm's name, or a suffix, is refused", throws(() => E.capOf("any")) && throws(() => E.capOf("any+predict+edge@2.5")) && throws(() => E.capOf("xany+predict+edge+yield@2.5")) && throws(() => E.capOf("any+predict+edge+yield@2.5x")) && throws(() => E.capOf(undefined)));

console.log("3  THE MISSIONS");
const dev = E.missions(E.DEV_FIRST, 3);
ok("three missions from seed 1 are seeds 1, 2, 3", dev.placed.map((m) => m.seed).join() === "1,2,3" && !dev.short && dev.skipped.length === 0);
ok("their chords are 927, 941, 907 m (series B's generator, this window)", dev.placed.map((m) => Math.round(m.chord)).join() === "927,941,907");
ok("every chord is inside the window", dev.placed.every((m) => m.chord >= 900 && m.chord <= 1050 && !m.dropped && m.points.length === 3));
ok("the count asked is the count placed", E.missions(1, 1).placed.length === 1 && E.missions(1, 2).placed.length === 2);
const none = E.missions(1, 2, { draws: 1, chordLo: 1e9, chordHi: 2e9 });
ok("an impossible window places none, skips every seed to the bound and says short", none.placed.length === 0 && none.skipped.length === E.MAX_SEEDS && none.short && none.skipped[0] === 1 && none.skipped[E.MAX_SEEDS - 1] === E.MAX_SEEDS);
const some = E.missions(1, 2, { staticClear: 1e6, draws: 2 });
ok("a rule that places nothing skips seeds in order", some.skipped.every((s, i) => s === i + 1));
ok("missions are the same missions twice", JSON.stringify(E.missions(2, 1).placed) === JSON.stringify(E.missions(2, 1).placed));

console.log("4  THE FLIGHT");
const m1 = dev.placed[0], m3 = dev.placed[2];
const strip = (r) => { const { arm, cap, ...rest } = r; return JSON.stringify(Object.keys(rest).sort().map((k) => [k, rest[k]])); }, same = (a, b) => strip(a) === strip(b);
ok("the reference at 450 s is subMissionNav.flyMission's flight (seed 1)", same(E.flyCapped(pilot, m1, E.REFERENCE, { seconds: 450 }), SB.flyMission(pilot, m1, E.REFERENCE)));
ok("@2.5 at 450 s is subMissionNav's designated arm's flight (seed 1)", same(E.flyCapped(pilot, m1, SB.DESIGNATED, { seconds: 450 }), SB.flyMission(pilot, m1, SB.DESIGNATED)));
ok("@2.5 at 450 s is subMissionNav's designated arm's flight (seed 3, which reaches the goal at 2 m/s but times out here)", same(E.flyCapped(pilot, m3, SB.DESIGNATED, { seconds: 450 }), SB.flyMission(pilot, m3, SB.DESIGNATED)));
const R = E.flyCapped(pilot, m1, E.REFERENCE, { seconds: 30 }), C9 = E.flyCapped(pilot, m1, E.armOf(9), { seconds: 30 }), C25 = E.flyCapped(pilot, m1, E.armOf(2.5), { seconds: 30 }), C15 = E.flyCapped(pilot, m1, E.armOf(1.5), { seconds: 30 });
const m2 = dev.placed[1];
ok("@2.5 at 450 s is subMissionNav's designated arm's flight, every field (seed 2); the reference too", same(E.flyCapped(pilot, m2, SB.DESIGNATED, { seconds: 450 }), SB.flyMission(pilot, m2, SB.DESIGNATED)) && same(E.flyCapped(pilot, m2, E.REFERENCE, { seconds: 450 }), SB.flyMission(pilot, m2, E.REFERENCE)) && same(E.flyCapped(pilot, m3, E.REFERENCE, { seconds: 450 }), SB.flyMission(pilot, m3, E.REFERENCE)));
const berg = E.flyCapped(pilot, m1, E.REFERENCE, { seconds: 450 }), ship = E.flyCapped(pilot, m2, E.REFERENCE, { seconds: 450 });
ok("seed 1's reference hits a berg at tick 1,807, seed 2's hits a ship", berg.status === "collided" && berg.hit === "berg" && berg.ticks === 1807 && berg.minClearance < 0 && near(berg.minClearance, -0.0739959270063082, 1e-9) && ship.status === "collided" && ship.hit === "ship" && ship.legs === 0);
const left = E.flyCapped(pilot, m3, E.armOf(1.5), { seconds: 450 });
ok("seed 3 at 1.5 m/s leaves the region after one leg, at tick 9,172, clear of everything (least clearance 29.7 m)", left.status === "left" && left.legs === 1 && left.ticks === 9172 && left.hit === null && near(left.minClearance, 29.7004734072233, 1e-9));
const m4 = E.missions(4, 1).placed[0], nrg = E.flyCapped(pilot, m4, E.REFERENCE, { seconds: 450 });
ok("seed 4's reference runs the 3 MJ out after two legs at tick 11,073", nrg.status === "energy-out" && nrg.legs === 2 && nrg.ticks === 11073 && nrg.energyLeft === 0 && nrg.t === null && near(nrg.minClearance, 22.719935119806962, 1e-9));
ok("the chords of the first twelve missions are exact (the window's upper bound reaches the generator)", E.missions(1, 12).placed.map((m) => Math.round(m.chord)).join() === "927,941,907,941,1012,977,966,916,957,941,947,936");
ok("a cap of 9 flies the reference's flight", same(R, C9) && R.cap === Infinity && C9.cap === 9);
ok("the record names the arm, the seed and the cap", R.arm === E.REFERENCE && R.seed === 1 && C25.cap === 2.5 && C15.arm === "any+predict+edge+yield@1.5" && R.chord === m1.chord);
ok("30 s is 900 ticks and a timeout, whatever the cap", [R, C25, C15].every((r) => r.ticks === Math.round(30 / S.DT) && r.status === "timeout" && !r.complete && r.t === null));
ok("a lower cap goes less far in the same time and spends fewer joules", R.path > C25.path && C25.path > C15.path && R.energyUsed > C25.energyUsed && C25.energyUsed > C15.energyUsed);
ok("joules a metre fall with the cap (3,196, 2,210, 717 here)", R.jPerM > C25.jPerM && C25.jPerM > C15.jPerM && C15.jPerM < 800 && R.jPerM > 3000 && near(R.jPerM, R.energyUsed / R.path, 1e-9));
const cap = NS.CLASSES[E.CLASS].capacityJ;
ok("the battery is the needs layer's 3 MJ: energy used and left add up to it", cap === 3e6 && [R, C25, C15].every((r) => near(r.energyUsed + r.energyLeft, cap, 1e-3)));
const T = E.flyCapped(pilot, m1, E.REFERENCE, { energy: 2000 });
ok("a battery of 2 kJ ends the mission in a few ticks, energy-out", T.status === "energy-out" && T.ticks === 6 && T.energyLeft <= 0 && T.legs === 0 && T.t === null);
const D = E.flyCapped(pilot, m3, E.armOf(2), { seconds: 1200 });
ok("seed 3 at 2 m/s completes all three legs at 547.8 s (the default limit is the 1,200 s)", D.status === "complete" && D.complete && D.legs === 3 && near(D.t, 547.8333333333334, 1e-6) && D.ticks === Math.round(D.t / S.DT));
ok("a flight that completes keeps its path, its energy and its least clearance (seed 3 at 2 m/s)", near(D.path, 1078.2930848117023, 1e-6) && near(D.energyUsed, 1431582.9782336215, 1e-3) && near(D.minClearance, 20.51938672132485, 1e-9) && near(D.energyLeft, 1568417.0217663501, 1e-3));
ok("the clock is the limit: 400 s is too short for the same flight", E.flyCapped(pilot, m3, E.armOf(2), { seconds: 400 }).status === "timeout");
ok("a dropped mission is refused", throws(() => E.flyCapped(pilot, { ...m1, dropped: true }, E.REFERENCE)));
ok("a battery of 2 kJ gives a finite joules a metre over a path of under a metre", Number.isFinite(T.jPerM) && near(T.jPerM, T.energyUsed / T.path, 1e-9) && T.path < 1 && T.path > 0);
ok("an unknown arm is refused", throws(() => E.flyCapped(pilot, m1, "any")));

console.log("5  THE DESIGNATION");
const row = (cap, n, done) => Array.from({ length: n }, (_, i) => ({ arm: E.armOf(cap), complete: i < done }));
ok("the cap with the most completed missions", E.chooseCap([...row(2.5, 5, 3), ...row(2, 5, 4), ...row(1.5, 5, 1)]) === 2);
ok("ties go to the faster cap", E.chooseCap([...row(2.5, 5, 3), ...row(2, 5, 3), ...row(1.5, 5, 3)]) === 2.5 && E.chooseCap([...row(2.25, 5, 2), ...row(2.75, 5, 2)]) === 2.75);
ok("the reference is excluded from the choice", E.chooseCap([...row(Infinity, 5, 5), ...row(2, 5, 1)]) === 2);
ok("a cap with no rows is not chosen; no rows is null", E.chooseCap(row(1.5, 3, 0)) === 1.5 && E.chooseCap([]) === null && E.chooseCap(row(Infinity, 3, 3)) === null);
ok("a later cap is not chosen on a tie of zero over a faster one", E.chooseCap([...row(2.75, 4, 0), ...row(1.5, 4, 0)]) === 2.75);

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
