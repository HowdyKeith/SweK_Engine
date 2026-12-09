// WebGLEngine/brain/subAvoidSteerMissionNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subAvoidSteerMissionNav-selfcheck.mjs      (about 40 s: the constants, the arm names, the control, the wall on real flights, the record, the hook, the refusals)
//
// WHAT THIS HOLDS (the module is brain/subAvoidSteerMissionNav.mjs; the registration is "FOLLOW-UP 27 [SERIES B], Step 2" of brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS   the cap, the prefix, the plan's wall (40 m), the sets, the arms
//   2  THE ARM NAMES   parseSteer
//   3  THE FLIGHTS     flyArm hands the other arms to subAvoidMissionNav unchanged (plus edgeExtra 20); the control (the wall at the unchanged 20 m is avoid@2.5 field for field); the wall at 40 changes the flight; the golden anchors; the record; the hook; determinism; the refusals
//
// SABOTAGE LOG (serial, in place, a mutant at a time, 71 listed mutants of subAvoidSteerMissionNav.mjs: the constants, the name's regex and cap check, the delegation and the edgeExtra it adds, the wall (the default, the choice, each of the two ladder builds), the refusals, the replan cadence, the rule's call, the hook's fields, the counts, the speed cap, the step, the region, the legs, the energy, the record): 50 red on the first pass, 6 did not apply (a pattern listed twice), 15 survived. A second pass of the 19 that survived or did not apply, after a row of four full-length golden flights (seeds 2, 3, 7 and 10 at the 1,200 s limit: status, ticks, legs, time, path, energy) and a row on the hook's heading were added: 10 more red, 9 survived.
//   LEFT, said plainly, 11 of 71 and NOT closed: `rest` for `opts` in flyArm (EQUIVALENT: subAvoidMissionNav ignores a `wide` option); the dropped-mission message's text (COSMETIC: only /dropped/ is asserted); and nine that NO ANCHORED FLIGHT REACHES OR CHANGES, which this gate therefore does not hold: the first tick's replan (`i > 0`), a west or south exit of the region (x0, y0), the field rebuilt after a leg with the own-ship marker, the energy-out line, the mission's minimum depth, the time given to the ship positions and to the current, and the initial field's own marker. The twelve missions flown here have no current that moves the result, no energy-out and no west or south exit, and the study's controls compare against avoid@2.5's flights (which hold the same loop), so these are covered only to the extent the 60 HELD27 flights are the same code as avoid@2.5's.
// 71 listed in all: 60 red, 11 left (2 equivalent or cosmetic, 9 not reached by the anchored flights).
"use strict";
import * as K from "./subAvoidSteerMissionNav.mjs";
import * as AM from "./subAvoidMissionNav.mjs";
import * as H from "./subHardNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as AP from "./autopilotSub.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const pilot = (s, t, c) => AP.decide(s, t, c);

console.log("1  THE CONSTANTS");
ok("the cap is 2.5, the prefix avoidsteer@, the plan's wall 40 m (twice the ladder's 20)", K.BASE_CAP === 2.5 && K.STEER_PREFIX === "avoidsteer@" && K.PLAN_EDGE === 40 && H.EDGE_EXTRA === 20);
ok("HELD27 is 60 missions from seed 20,421 and DEV 30 from seed 1", K.HELD_FIRST === 20421 && K.HELD_N === 60 && K.DEV_FIRST === 1 && K.DEV_N === 30);
ok("the designated arm is avoidsteer@2.5, the comparison's reference avoid@2.5, and the arms are the four in order, frozen", K.DESIGNATED === "avoidsteer@2.5" && K.steerArm() === "avoidsteer@2.5" && K.steerArm(1.5) === "avoidsteer@1.5" && K.REFERENCE_AVOID === "avoid@2.5" && JSON.stringify(K.HELD_ARMS) === JSON.stringify([E.REFERENCE, E.armOf(2.5), "avoid@2.5", "avoidsteer@2.5"]) && Object.isFrozen(K.HELD_ARMS));

console.log("2  THE ARM NAMES");
ok("parseSteer reads the cap of avoidsteer@C", K.parseSteer("avoidsteer@2.5") === 2.5 && K.parseSteer("avoidsteer@3") === 3 && K.parseSteer("avoidsteer@0.5") === 0.5);
ok("it is null for any other name (avoid@C, avoiddir@C included), without the @, or malformed", K.parseSteer("avoid@2.5") === null && K.parseSteer("avoiddir@2.5") === null && K.parseSteer(E.REFERENCE) === null && K.parseSteer("avoidsteer@") === null && K.parseSteer("avoidsteer2.5") === null && K.parseSteer("avoidsteer@2.5x") === null && K.parseSteer("xavoidsteer@2.5") === null && K.parseSteer(undefined) === null && K.parseSteer("avoidsteer@-1") === null);
ok("a cap of zero is refused", (() => { try { K.parseSteer("avoidsteer@0"); return false; } catch (e) { return /cap must be positive/.test(e.message); } })());

console.log("3  THE FLIGHTS");
const ms = E.missions(1, 12).placed, m1 = ms[0], m2 = ms[1], m4 = ms[3], o450 = { seconds: 450 };
const strip = (r) => { const { arm, edgeExtra, ...x } = r; return JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); };
for (const arm of [E.REFERENCE, E.armOf(2.5), AM.DESIGNATED]) { const a = K.flyArm(pilot, m1, arm, o450), b = AM.flyAvoidMission(pilot, m1, arm, o450); ok(`${arm}: flyArm is subAvoidMissionNav's flight with edgeExtra 20`, a.edgeExtra === 20 && a.arm === arm && strip(a) === strip(b)); }
ok("a wide option on another arm is ignored (no throw, the same flight)", strip(K.flyArm(pilot, m2, AM.DESIGNATED, { ...o450, wide: true })) === strip(AM.flyAvoidMission(pilot, m2, AM.DESIGNATED, o450)));
const ticks = [], d = K.flyArm(pilot, m2, K.DESIGNATED, { ...o450, onTick: (p) => ticks.push(p) }), dOff = K.flyArm(pilot, m2, K.DESIGNATED, { ...o450, wide: false }), avF = AM.flyAvoidMission(pilot, m2, AM.DESIGNATED, o450);
ok("the control (seed 2, where the rule is stuck often): with the wall at the unchanged 20 m the flight is avoid@2.5's field for field (edgeExtra 20), and the wall at 40 changes it", dOff.edgeExtra === 20 && strip(dOff) === strip(avF) && strip(d) !== strip(avF) && dOff.stuck > 0 && dOff.arm === "avoidsteer@2.5");
ok("the designated record: arm, cap 2.5, turn, seed, edgeExtra 40, counts equal to what the hook saw", d.arm === "avoidsteer@2.5" && d.cap === 2.5 && d.turn === true && d.edgeExtra === 40 && d.seed === m2.seed && d.chord === m2.chord && d.shipSpeed === m2.scenario.shipSpeed && d.fires === ticks.filter((t) => t.choice.fired).length && d.turns === ticks.filter((t) => t.choice.turned).length && d.stuck === ticks.filter((t) => t.choice.stuck).length && d.stuck > 0);
const g1 = K.flyArm(pilot, m1, K.DESIGNATED, o450), g4 = K.flyArm(pilot, m4, K.DESIGNATED, o450);
ok("golden anchors (450 s): seed 1 collides at tick 1734 with 41 fires and 41 turns, edgeExtra 40; seed 4 leaves at tick 4951 with 43 fires", g1.status === "collided" && g1.ticks === 1734 && g1.fires === 41 && g1.turns === 41 && g1.stuck === 0 && g4.status === "left" && g4.ticks === 4951 && g4.fires === 43 && Math.abs(g4.path - 406.52) < 0.01 && Math.abs(g1.path - 139.57) < 0.01 && g1.edgeExtra === 40);
const full = [[1, "complete", 14774, 3, 492.47, 1204.49, 2422589], [2, "complete", 16578, 3, 552.6, 1345.99, 2743219], [6, "collided", 10489, 2, null, 851.51, 1728759], [9, "left", 6116, 1, null, 498.86, 998874]].map(([i, st, tk, lg, t, pa, en]) => { const r = K.flyArm(pilot, ms[i], K.DESIGNATED, {}); return r.status === st && r.ticks === tk && r.legs === lg && (t === null ? r.t === null && r.complete === false : Math.abs(r.t - t) < 0.01 && r.complete === true) && Math.abs(r.path - pa) < 0.01 && Math.round(r.energyUsed) === en && Math.abs(r.jPerM - en / pa) < 0.5; });
ok("golden full flights (1,200 s limit): seeds 2 and 3 complete all three legs at tick 14,774 and 16,578; seed 7 collides on its third leg at tick 10,489; seed 10 leaves at tick 6,116, with time, path and energy", full.every(Boolean), full.join());
ok("the hook's heading is the vessel's own: on tick 0 hc is the start heading", Math.abs(ticks[0].hc - m2.scenario.start.heading) < 1e-6, String(ticks[0].hc));
ok("the default is the wide wall: no wide option is edgeExtra 40", K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 20 }).edgeExtra === 40 && K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 20, wide: true }).edgeExtra === 40 && K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 20, wide: false }).edgeExtra === 20);
let n = 0, keys = null, tickOk = true; const dd = K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 20, onTick: (p) => { if (p.tick !== n) tickOk = false; n++; keys = Object.keys(p).join(); } });
ok("the hook is called on every tick before the step with tick, x, y, hc, h0 and choice", tickOk && n === dd.ticks && keys === "tick,x,y,hc,h0,choice");
ok("the same flight twice is the same record (no clock, no random)", JSON.stringify(K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 })) === JSON.stringify(K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 })));
ok("flySteerMission refuses an arm that is not avoidsteer and a dropped mission", (() => { try { K.flySteerMission(pilot, m1, "avoid@2.5", { seconds: 5 }); return false; } catch (e) { return /not an avoidsteer arm/.test(e.message); } })() && (() => { try { K.flySteerMission(pilot, { ...m1, dropped: true }, K.DESIGNATED, { seconds: 5 }); return false; } catch (e) { return /dropped/.test(e.message); } })());
ok("the arm's own cap is the speed cap: avoidsteer@1.5 reports cap 1.5 and flies less path in 60 s than avoidsteer@2.5", (() => { const a = K.flyArm(pilot, m1, K.steerArm(1.5), { seconds: 60 }), b = K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 }); return a.cap === 1.5 && a.path < b.path; })());

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
