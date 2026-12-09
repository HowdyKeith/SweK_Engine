// WebGLEngine/brain/subAvoidMissionNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subAvoidMissionNav-selfcheck.mjs      (about 20 s: the constants, the arm names, the rule's heading against subAvoidNav's, flights against subEnergyNav.flyCapped, the record, the avoid arm's known flights)
//
// WHAT THIS HOLDS (the module is brain/subAvoidMissionNav.mjs; the registration is "FOLLOW-UP 22 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md; the rule's own gate is brain/subAvoidNav-selfcheck.mjs; the plan, the field, the vessel and the battery are called and not held here):
//   1  THE CONSTANTS    the base cap, the options (FOLLOW-UP 13's), the plan, the sets, the held arms
//   2  THE ARM NAMES    avoidArm, parseAvoid, what is refused
//   3  THE RULE         avoidChoice is subAvoidNav.avoidHeadingArc with FOLLOW-UP 13's options; quiet with no ship in the look; the avoid plan has no yield
//   4  THE FLIGHT       fixed arms are flyCapped's flights; the avoid arm's known flights field for field (fires, turns, stuck); a lower cap moves less far; the record
//
// HOOK EDIT (FOLLOW-UP 24): the `onTick` option and its one call in the turn block carry four rows; the audit's gate (tools/ship/subAvoidExitAudit-selfcheck.mjs) reads the hook's values on 20 real flights and on injected ones, and its mutation pass of the audit tool is logged there. The hook lines were not given a separate serial pass of their own.
// SABOTAGE LOG (serial mutation pass of brain/subAvoidMissionNav.mjs, one mutant per code line and operator, at most four of each operator on a line, in throwaway copies of the tree, in one run): 75 mutants; 54 red on the first pass and 21 survivors, none closed by a row (every
//   survivor is of a kind the earlier loops' logs name), 21 LEFT, said plainly, each with its reason. EQUIVALENT (12): the sea floor at 1,001 m (the flights stay at 20 to 35 m); the replan interval clamped at 2 (it is 30 ticks); `>=` for `>` on the cap, on the clearance minimum, on the
//   collision test (two) and on the region edges (four; both sides of each measure zero); the energy test at 1 J for 0; `path >= 0` for `path > 0` in joules a metre (0/0 either way). NOT REACHED, flights tried and no difference seen (9): the first field built with the own-position pad at
//   tick 0 and at t = 1 (two), the initial clearance at t = 1 s, the replan at tick 0 and `i > 1` for `i > 0` (two), the hit label's search at depth `s.pos[3]` or with a 1 m margin (two: label only), the field after a waypoint built without the pad, and the x exit of the region (`&&` for
//   `||`: no flight tried leaves through x). The rule's heading, its options and its three counts are held by the known flights (seed 1 at 450 s, seed 2 at 450 s and complete, seed 2 at cap 1.5): a change to any of them moves a pinned number.
//   NOT CHECKED, said plainly: the HELD22 flights themselves (flown once); the rule's own correctness (brain/subAvoidNav-selfcheck.mjs holds it), the plan, the field, the vessel and the battery (called, held by their own gates).
"use strict";
import * as A from "./subAvoidMissionNav.mjs";
import * as AV from "./subAvoidNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as H from "./subHardNav.mjs";
import * as AP from "./autopilotSub.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const pilot = (s, t, c) => AP.decide(s, t, c);
const throws = (f) => { try { f(); return false; } catch { return true; } };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const strip = (r) => { const { arm, cap, turn, fires, turns, stuck, ...rest } = r; return JSON.stringify(Object.keys(rest).sort().map((k) => [k, rest[k]])); }, same = (a, b) => strip(a) === strip(b);

console.log("1  THE CONSTANTS");
ok("the base cap is 2.5, the prefix avoid@ and the plan any+predict+edge", A.BASE_CAP === 2.5 && A.AVOID_PREFIX === "avoid@" && A.AVOID_PLAN === "any+predict+edge");
ok("the options are FOLLOW-UP 13's designated: edge, least and leastEdge, all true, frozen", JSON.stringify(A.OPTIONS) === '{"edge":true,"least":true,"leastEdge":true}' && Object.isFrozen(A.OPTIONS));
ok("DEV is 30 missions from seed 1, HELD22 is 60 from seed 20,181 (after HELD21's 20,121 to 20,180)", A.DEV_FIRST === 1 && A.DEV_N === 30 && A.HELD_FIRST === 20181 && A.HELD_N === 60);
ok("the battery class", A.CLASS === "battery");
ok("the designated arm is avoid@2.5 and the held arms are the reference, @2.5, @1.5 and it", A.DESIGNATED === "avoid@2.5" && JSON.stringify(A.HELD_ARMS) === JSON.stringify([E.REFERENCE, E.armOf(2.5), E.armOf(1.5), "avoid@2.5"]) && Object.isFrozen(A.HELD_ARMS));
ok("the avoid plan has no yield and the fixed arms' plan does", H.ARM_SPEC[A.AVOID_PLAN].yield === false && H.ARM_SPEC[E.BASE_ARM].yield === true && H.ARM_SPEC[A.AVOID_PLAN].replan === "predict" && H.ARM_SPEC[A.AVOID_PLAN].edge === H.EDGE_EXTRA);

console.log("2  THE ARM NAMES");
ok("avoidArm writes the cap, 2.5 by default", A.avoidArm(2.5) === "avoid@2.5" && A.avoidArm() === "avoid@2.5" && A.avoidArm(1.5) === "avoid@1.5" && A.avoidArm(3) === "avoid@3");
ok("parseAvoid reads the cap back", A.parseAvoid("avoid@2.5") === 2.5 && A.parseAvoid("avoid@1.5") === 1.5 && A.parseAvoid("avoid@3") === 3 && A.parseAvoid("avoid@0.5") === 0.5);
ok("another arm's name, or a malformed one, is not an avoid arm", ["any", E.REFERENCE, E.armOf(2.5), "avoid@", "avoid@-1", "avoid@2.5x", "xavoid@2.5", "avoid 2.5", "route@10/30", "avoid@2.5/1", undefined].every((a) => A.parseAvoid(a) === null));
ok("a cap of zero is refused", throws(() => A.parseAvoid("avoid@0")) && throws(() => A.parseAvoid("avoid@0.0")));

console.log("3  THE RULE");
const ms = E.missions(1, 3).placed, m1 = ms[0], m2 = ms[1], m3 = ms[2], sc2 = m2.scenario, st = sc2.start;
const stateAt = (h) => S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: h, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model: S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })) });
const found = [];
for (let t = 0; t <= 400 && found.length < 5; t += 8) for (let k = 0; k < 8 && found.length < 5; k++) { const h0 = k * Math.PI / 4, s = stateAt(st.heading), a = AV.avoidHeadingArc(s.pos[0], s.pos[1], t, S.attitude(s).heading, h0, sc2.obstacles, sc2.minDepth, A.OPTIONS); if (a.fired) found.push([t, h0, a]); }
ok("the fixture search finds five fired states on seed 2 (the rule is not dead there)", found.length === 5);
ok("avoidChoice is avoidHeadingArc with FOLLOW-UP 13's options on those five states, every field", found.every(([t, h0, a]) => { const c = A.avoidChoice(stateAt(st.heading), t, h0, sc2); return JSON.stringify(c) === JSON.stringify(a); }));
ok("a fired state names a heading, and at least one of the five turned and at least one was stuck or turned (the three flags are booleans)", found.every(([, , a]) => typeof a.heading === "number" && a.fired === true && typeof a.turned === "boolean" && typeof a.stuck === "boolean") && found.some(([, , a]) => a.turned || a.stuck));
const none = { ...sc2, obstacles: [] }, q = A.avoidChoice(stateAt(0.7), 5, 1.1, none);
ok("with nothing in the look the rule is quiet: the plan's heading, no flags", q.heading === 1.1 && q.fired === false && q.turned === false && q.stuck === false);

console.log("4  THE FLIGHT");
const o450 = { seconds: 450 };
for (const arm of [E.REFERENCE, E.armOf(2.5), E.armOf(1.5)]) ok(`a fixed arm is flyCapped's flight (${arm.slice(E.BASE_ARM.length) || "reference"}, seeds 1 and 2)`, same(A.flyAvoidMission(pilot, m1, arm, o450), E.flyCapped(pilot, m1, arm, o450)) && same(A.flyAvoidMission(pilot, m2, arm, o450), E.flyCapped(pilot, m2, arm, o450)));
ok("a fixed arm that completes is flyCapped's flight (seed 3 at 2.0 m/s, 1,200 s)", same(A.flyAvoidMission(pilot, m3, E.armOf(2)), E.flyCapped(pilot, m3, E.armOf(2))));
const left = A.flyAvoidMission(pilot, m3, E.armOf(1.5), o450);
ok("a fixed arm that leaves the region is flyCapped's flight (seed 3 at 1.5 m/s: left after one leg at tick 9,172, clear of everything)", same(left, E.flyCapped(pilot, m3, E.armOf(1.5), o450)) && left.status === "left" && left.legs === 1 && left.ticks === 9172 && left.hit === null && near(left.minClearance, 29.7004734072233, 1e-9));
const F = A.flyAvoidMission(pilot, m1, E.armOf(2.5), { seconds: 30 });
ok("a fixed arm's record has its cap, no turn and zero fires, turns and stuck", F.cap === 2.5 && F.turn === false && F.fires === 0 && F.turns === 0 && F.stuck === 0 && F.arm === E.armOf(2.5));
ok("the clock is the limit (30 s is 900 ticks and a timeout)", F.ticks === Math.round(30 / S.DT) && F.status === "timeout" && F.t === null);
const b1 = A.flyAvoidMission(pilot, m1, "avoid@2.5", o450), b2 = A.flyAvoidMission(pilot, m2, "avoid@2.5", o450), c15 = A.flyAvoidMission(pilot, m2, "avoid@1.5", o450);
ok("seed 1 at 450 s hits a berg at tick 1,737 after 11 fires and 11 turns and no stuck tick", b1.status === "collided" && b1.hit === "berg" && b1.ticks === 1737 && b1.legs === 0 && b1.fires === 11 && b1.turns === 11 && b1.stuck === 0 && near(b1.minClearance, -0.0569542143261863, 1e-9));
ok("seed 2 at 450 s times out after two legs: 2,113 fires, 749 turns, 1,364 stuck, least clearance 16.10 m", b2.status === "timeout" && b2.ticks === 13500 && b2.legs === 2 && b2.fires === 2113 && b2.turns === 749 && b2.stuck === 1364 && near(b2.minClearance, 16.095904428298592, 1e-9) && near(b2.path, 1099.0660733213872, 1e-6));
ok("a cap of 1.5 flies the same rule slower: seed 2 at 450 s moves 665 m in one leg, against 1,099 m", c15.cap === 1.5 && c15.turn === true && c15.legs === 1 && c15.path < b2.path && near(c15.path, 665.4589799947713, 1e-6) && c15.fires === 1505 && c15.turns === 228 && c15.stuck === 1277);
const seen = [], hooked = A.flyAvoidMission(pilot, m1, "avoid@2.5", { seconds: 450, onTick: (p) => seen.push(p) }), seenFixed = [];
A.flyAvoidMission(pilot, m1, E.armOf(2.5), { seconds: 30, onTick: (p) => seenFixed.push(p) });
ok("the tick hook is called once per tick of an avoid arm, in order, and never for a fixed arm", seen.length === hooked.ticks && seen.every((p, i) => p.tick === i) && seenFixed.length === 0);
ok("the hook's payload: the position, the current and the plan's heading, and the rule's answer; its fires, turns and stuck are the record's", seen.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.hc) && Number.isFinite(p.h0) && typeof p.choice.fired === "boolean") && seen.filter((p) => p.choice.fired).length === hooked.fires && seen.filter((p) => p.choice.turned).length === hooked.turns && seen.filter((p) => p.choice.stuck).length === hooked.stuck && hooked.fires === 11);
ok("a hook changes nothing: the same flight with and without it, every field", same(hooked, b1) && hooked.fires === b1.fires && hooked.turns === b1.turns && hooked.stuck === b1.stuck);
ok("the first hook call is the start pose: tick 0 at the mission's start", seen[0].tick === 0 && near(seen[0].x, m1.scenario.start.x, 1e-9) && near(seen[0].y, m1.scenario.start.y, 1e-9));
const D = A.flyAvoidMission(pilot, m2, A.DESIGNATED);
ok("seed 2 completes at 489.83 s: path 1,198.65 m, 2.407 MJ, 2,113 fires (the default limit is the 1,200 s)", D.status === "complete" && D.complete && near(D.t, 489.8333333333333, 1e-6) && D.ticks === 14695 && D.legs === 3 && near(D.path, 1198.6494057070038, 1e-6) && near(D.energyUsed, 2407338.5040598284, 1e-3) && D.fires === 2113 && D.turns === 749 && D.stuck === 1364);
ok("the record: the arm, the cap 2.5, the turn flag, the seed, the chord, the battery", D.arm === "avoid@2.5" && D.cap === 2.5 && D.turn === true && D.seed === 2 && D.chord === m2.chord && near(D.energyUsed + D.energyLeft, 3e6, 1e-3) && near(D.jPerM, D.energyUsed / D.path, 1e-9));
const Y = A.flyAvoidMission(pilot, m2, A.DESIGNATED, { energy: 2000 });
ok("a battery of 2 kJ ends in a few ticks, energy-out, with a finite joules a metre", Y.status === "energy-out" && Y.ticks > 0 && Y.ticks < 100 && Number.isFinite(Y.jPerM) && Y.energyLeft <= 0);
const Y6 = A.flyAvoidMission(pilot, m1, E.REFERENCE, { energy: 2000 });
ok("a flight of 6 ticks has a finite joules a metre over a path of under a metre", Y6.ticks === 6 && Y6.path > 0 && Y6.path < 1 && Number.isFinite(Y6.jPerM) && near(Y6.jPerM, Y6.energyUsed / Y6.path, 1e-9));
ok("a dropped mission is refused", throws(() => A.flyAvoidMission(pilot, { ...m1, dropped: true }, E.REFERENCE)));
ok("an unknown arm or a cap of zero is refused", throws(() => A.flyAvoidMission(pilot, m1, "any")) && throws(() => A.flyAvoidMission(pilot, m1, "avoid@0")));

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
