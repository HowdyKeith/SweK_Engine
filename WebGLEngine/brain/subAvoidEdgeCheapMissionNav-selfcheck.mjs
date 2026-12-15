// WebGLEngine/brain/subAvoidEdgeCheapMissionNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subAvoidEdgeCheapMissionNav-selfcheck.mjs      (about 60 s: the constants, the arm names, the trigger's fixtures at the two sides of the band, the control, the real flights, the record, the hook, the refusals)
//
// WHAT THIS HOLDS (the module is brain/subAvoidEdgeCheapMissionNav.mjs; the registration is "FOLLOW-UP 30 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS   the cap, the prefix avoidedge0@, the sets (HELD30 from seed 20,541), the five arms, the grown region
//   2  THE ARM NAMES   parseEdge (avoidedge0@C only; FOLLOW-UP 29's avoidedge@C is not one)
//   3  THE TRIGGER     avoidEdgeChoice on constructed states: quiet where FOLLOW-UP 29's trigger fires (the arc brushes the band) and fires where the arc leaves the region; the first clear offset; the old rule's answer; the least-bad heading; the switch off
//   4  THE FLIGHTS     flyArm hands the other arms (FOLLOW-UP 29's included) to the earlier modules unchanged; the control (trigger off is avoid@2.5 field for field); golden anchors; the record; the hook; determinism; the refusals
//
// SABOTAGE LOG (serial, in place, a mutant at a time, run in a separate worktree, 106 listed mutants of subAvoidEdgeCheapMissionNav.mjs: FOLLOW-UP 29's list renamed plus the grown region, the three region arguments, the edge arm's delegation and its place among the arms): 75 red, 14 survived, 17 matched nothing (patterns absent from the new text).
//   Closed by a row added, re-run RED: the grown region dropped from the least-bad search's call (a boxed state with a ship off the arc, where pricing the band instead turns the boat the other way).
//   LEFT, said plainly, 13 of the 89 that applied and NOT closed, the same kind FOLLOW-UP 29 left in the loop it copies: the dropped-mission message's text (COSMETIC); `i > 0` in the replan test, the first-leg and the ladder's edgeExtra arguments, the waypoint rebuild's `withOwn` flag, the energy test's threshold, the planner's minDepth and time arguments and the current's time (not reached by the anchored flights); the region's low sides (x0, y0) dropped from the exit test (not reached: no anchored flight leaves on a low side); `if (!trigger || base.fired)` without `base.fired` (EQUIVALENT: when the old rule fired the plan's arc is not quiet to the new trigger's test in any state tried, and the new trigger would take avoid@C's own answer first); the least-bad start offset (not reached).
// 109 listed in all (106 and 3), 76 red. NOT CHECKED, said plainly: the HELD30 flights themselves (flown once); the two least-bad survivors above were tried on one boxed fixture each.
"use strict";
import * as K from "./subAvoidEdgeCheapMissionNav.mjs";
import * as EM from "./subAvoidEdgeMissionNav.mjs";
import * as AM from "./subAvoidMissionNav.mjs";
import * as AV from "./subAvoidNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as N from "./subFieldNav.mjs";
import * as AP from "./autopilotSub.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const pilot = (s, t, c) => AP.decide(s, t, c);
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

console.log("1  THE CONSTANTS");
ok("the cap is 2.5 and the prefix avoidedge0@", K.BASE_CAP === 2.5 && K.EDGE_PREFIX === "avoidedge0@");
ok("HELD30 is 60 missions from seed 20,541 and DEV 30 from seed 1", K.HELD_FIRST === 20541 && K.HELD_N === 60 && K.DEV_FIRST === 1 && K.DEV_N === 30);
ok("the designated arm is avoidedge0@2.5, the tests' reference avoid@2.5, FOLLOW-UP 29's avoidedge@2.5 is read beside it, and the arms are the five in order, frozen", K.DESIGNATED === "avoidedge0@2.5" && K.edgeArm() === "avoidedge0@2.5" && K.edgeArm(1.5) === "avoidedge0@1.5" && K.REFERENCE_AVOID === "avoid@2.5" && K.REFERENCE_EDGE === "avoidedge@2.5" && JSON.stringify(K.HELD_ARMS) === JSON.stringify([E.REFERENCE, E.armOf(2.5), "avoid@2.5", "avoidedge@2.5", "avoidedge0@2.5"]) && Object.isFrozen(K.HELD_ARMS));
ok("the grown region is the region widened by the 20 m band on every side, frozen", K.REGION0.x0 === N.REGION.x0 - 20 && K.REGION0.x1 === N.REGION.x1 + 20 && K.REGION0.y0 === N.REGION.y0 - 20 && K.REGION0.y1 === N.REGION.y1 + 20 && Object.isFrozen(K.REGION0) && N.REGION.x0 === -40 && N.REGION.x1 === 440);

console.log("2  THE ARM NAMES");
ok("parseEdge reads the cap of avoidedge0@C", K.parseEdge("avoidedge0@2.5") === 2.5 && K.parseEdge("avoidedge0@3") === 3 && K.parseEdge("avoidedge0@0.5") === 0.5);
ok("it is null for any other name (avoidedge@C, avoid@C, avoidsteer@C included), without the @, or malformed", K.parseEdge("avoidedge@2.5") === null && K.parseEdge("avoid@2.5") === null && K.parseEdge("avoidsteer@2.5") === null && K.parseEdge(E.REFERENCE) === null && K.parseEdge("avoidedge0@") === null && K.parseEdge("avoidedge02.5") === null && K.parseEdge("avoidedge0@2.5x") === null && K.parseEdge("xavoidedge0@2.5") === null && K.parseEdge(undefined) === null);
ok("a cap of zero is refused", (() => { try { K.parseEdge("avoidedge0@0"); return false; } catch (e) { return /cap must be positive/.test(e.message); } })());

console.log("3  THE TRIGGER");
const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 }));
const st = (x, y, h) => S.createState({ pos: [x, y, -30], speed: 2.5, heading: h, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model });
const none = { obstacles: [], minDepth: 0 }, ship = { type: "ship", group: 1, x: 200, y: 0, r: 5, keel: Infinity, vx: 0, vy: 0 };
const sMid = st(200, 0, 0), hcMid = S.attitude(sMid).heading;
const qm = K.avoidEdgeChoice(sMid, 0, hcMid, none);
ok("in the middle of the region with nothing near the choice is the plan's heading, nothing fired", qm.heading === hcMid && qm.fired === false && qm.turned === false && qm.stuck === false && qm.edgeFired === false);
const sBrush = st(350, 0, 0), hcB = S.attitude(sBrush).heading, cb = K.avoidEdgeChoice(sBrush, 0, hcB, none), cb20 = EM.avoidEdgeChoice(sBrush, 0, hcB, none);
ok("at x = 350 heading east the plan's arc brushes the 20 m band but stays in the region: FOLLOW-UP 29's trigger fires and turns, this one stays quiet (the plan's heading, nothing fired)", cb20.edgeFired && cb20.turned && cb.heading === hcB && !cb.fired && !cb.turned && !cb.stuck && cb.edgeFired === false);
ok("the arc at x = 350 really stays in the region and enters the band (the fixture's premise)", (() => { let inR = true, inBand = false; for (let k = 0; k <= 25; k++) { const [px] = AV.arcPos(350, 0, hcB, hcB, k, 3); if (px > 440) inR = false; if (px > 420) inBand = true; } return inR && inBand; })());
const sEdge = st(380, 0, 0), hcE = S.attitude(sEdge).heading, ce = K.avoidEdgeChoice(sEdge, 0, hcE, none);
const clearE = (h) => !AV.conflictArc(380, 0, 0, hcE, h, none.obstacles, 0, { ships: true, statics: true, edge: true, region: K.REGION0 });
ok("heading east at x = 380 (the plan's arc leaves the region at 440 m) the old rule is quiet and the new trigger fires and turns", AV.conflictArc(380, 0, 0, hcE, hcE, [], 0, { ships: false, statics: false, edge: true, region: K.REGION0 }) && !AV.conflictArc(380, 0, 0, hcE, hcE, [], 0) && ce.fired && ce.turned && ce.edgeFired && !ce.stuck);
const firstClear = AV.OFFSETS.find((d) => clearE(hcE + d));
ok("it takes the FIRST offset in the rule's order whose arc clears the edge (+15, -15, +30 ...): here the offset is the first clear one, and the earlier ones are not clear", firstClear !== undefined && near(ce.heading, hcE + firstClear) && AV.OFFSETS.slice(0, AV.OFFSETS.indexOf(firstClear)).every((d) => !clearE(hcE + d)) && AV.OFFSETS.indexOf(firstClear) > 0);
ok("the switch off gives avoid@C's answer unchanged: nothing fired, the plan's heading, edgeFired false", (() => { const o = K.avoidEdgeChoice(sEdge, 0, hcE, none, false); return o.heading === hcE && !o.fired && !o.edgeFired && JSON.stringify({ ...o, edgeFired: undefined }) === JSON.stringify({ ...AM.avoidChoice(sEdge, 0, hcE, none), edgeFired: undefined }); })());
const sShip = st(200, 0, 0), cs = K.avoidEdgeChoice(sShip, 0, S.attitude(sShip).heading, { obstacles: [{ ...ship, x: 270 }], minDepth: 0 });
ok("with a ship in the arc the old rule fires and its answer is returned with edgeFired false (the new trigger is never the one that fired)", cs.fired && cs.turned && cs.edgeFired === false && JSON.stringify({ ...cs, edgeFired: 0 }) === JSON.stringify({ ...AM.avoidChoice(sShip, 0, S.attitude(sShip).heading, { obstacles: [{ ...ship, x: 270 }], minDepth: 0 }), edgeFired: 0 }));
const sCorner = st(410, 0, 0), hcC = S.attitude(sCorner).heading, cc = K.avoidEdgeChoice(sCorner, 0, hcC, none);
const mc = (h) => AV.minClearArc(410, 0, 0, hcC, h, [], 0, { edge: true, region: K.REGION0 });
let bestH = hcC, bestM = mc(hcC); for (const d of AV.OFFSETS) { const m = mc(hcC + d); if (m > bestM) { bestM = m; bestH = hcC + d; } }
ok("at x = 410 heading east no offset clears the region's edge: the trigger fires, is stuck and not turned, and the heading is the one with the best minimum clearance with the edge priced in", cc.fired && cc.edgeFired && cc.stuck && !cc.turned && AV.OFFSETS.every((d) => !clearE2(hcC + d)) && near(cc.heading, bestH), `${cc.heading.toFixed(3)} v ${bestH.toFixed(3)}`);
function clearE2(h) { return !AV.conflictArc(410, 0, 0, hcC, h, [], 0, { ships: true, statics: true, edge: true, region: K.REGION0 }); }
ok("the least-bad search keeps the plan's heading when no offset beats it (a state where the plan's own arc is the best)", (() => { const s2 = st(200, 0, 0); return K.avoidEdgeChoice(s2, 0, S.attitude(s2).heading, none).heading === S.attitude(s2).heading; })());
ok("a static obstacle ahead in mid-region fires neither trigger (the old rule looks at ships only; the edge is far)", (() => { const berg = { type: "berg", group: 2, x: 270, y: 0, r: 8, keel: Infinity, vx: 0, vy: 0 }, c = K.avoidEdgeChoice(sShip, 0, S.attitude(sShip).heading, { obstacles: [berg], minDepth: 0 }); return !c.fired && !c.edgeFired; })());
ok("near the edge a static obstacle on the first clear offset's arc is avoided by the candidate test: the trigger takes a later offset", (() => { const [bx, by] = AV.arcPos(380, 0, hcE, ce.heading, 15), berg = { type: "berg", group: 2, x: bx, y: by, r: 6, keel: Infinity, vx: 0, vy: 0 }, c = K.avoidEdgeChoice(sEdge, 0, hcE, { obstacles: [berg], minDepth: 0 }); return c.edgeFired && c.heading !== ce.heading && AV.OFFSETS.indexOf(AV.OFFSETS.find((d) => near(hcE + d, c.heading))) > AV.OFFSETS.indexOf(firstClear); })());
ok("a ship that the old rule does not see (it is clear of the plan's arc) but that sits on the first clear offset's arc at 25 s is avoided by the candidate test: the trigger takes another offset", (() => { const s3 = st(390, 0, 0), hc3 = S.attitude(s3).heading, c0 = K.avoidEdgeChoice(s3, 0, hc3, none), [bx, by] = AV.arcPos(390, 0, hc3, c0.heading, 25), sh = { type: "ship", group: 1, x: bx, y: by, r: 1, keel: Infinity, vx: 0, vy: 0 }, oc = { obstacles: [sh], minDepth: 0 }, c = K.avoidEdgeChoice(s3, 0, hc3, oc); return c0.turned && !AM.avoidChoice(s3, 0, hc3, oc).fired && c.edgeFired && c.heading !== c0.heading; })());
ok("an obstacle the vessel passes beneath does not block a candidate: only the edge fires and the offset is the edge-only first clear one", (() => { const deep = { type: "berg", group: 3, x: 430, y: 40, r: 8, keel: 5, vx: 0, vy: 0 }, c = K.avoidEdgeChoice(sEdge, 0, hcE, { obstacles: [deep], minDepth: 20 }); return c.edgeFired && near(c.heading, ce.heading); })());

ok("boxed at x = 410 with a ship off the arc (the old rule quiet) the least-bad search prices the REAL edge together with the ship: it turns to -90 degrees, where pricing the band instead would turn to +90", (() => { const s4 = st(410, 0, 0), hc4 = S.attitude(s4).heading, sh = { type: "ship", group: 1, x: 420, y: -40, r: 5, keel: Infinity, vx: 0, vy: 0 }, c = K.avoidEdgeChoice(s4, 0, hc4, { obstacles: [sh], minDepth: 0 }); return c.edgeFired && c.stuck && !c.turned && near(c.heading, hc4 - Math.PI / 2); })());
console.log("4  THE FLIGHTS");
const ms = E.missions(1, 12).placed, m1 = ms[0], m2 = ms[1], m4 = ms[3], o450 = { seconds: 450 };
const strip = (r) => { const { arm, edgeFires, ...x } = r; return JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); };
for (const arm of [E.REFERENCE, E.armOf(2.5), AM.DESIGNATED]) { const a = K.flyArm(pilot, m1, arm, o450), b = AM.flyAvoidMission(pilot, m1, arm, o450); ok(`${arm}: flyArm is subAvoidMissionNav's flight with edgeFires 0`, a.edgeFires === 0 && a.arm === arm && strip(a) === strip(b)); }
for (const arm of [EM.DESIGNATED]) { const a = K.flyArm(pilot, m2, arm, o450), b = EM.flyArm(pilot, m2, arm, o450); ok(`${arm} (FOLLOW-UP 29's): flyArm is subAvoidEdgeMissionNav's flight, edgeFires included`, a.arm === arm && JSON.stringify(a) === JSON.stringify(b) && a.edgeFires > 0); }
ok("a trigger option on another arm is ignored (no throw, the same flight)", strip(K.flyArm(pilot, m2, AM.DESIGNATED, { ...o450, trigger: true })) === strip(AM.flyAvoidMission(pilot, m2, AM.DESIGNATED, o450)));
const ticks = [], d = K.flyArm(pilot, m2, K.DESIGNATED, { ...o450, onTick: (p) => ticks.push(p) }), dOff = K.flyArm(pilot, m2, K.DESIGNATED, { ...o450, trigger: false }), avF = AM.flyAvoidMission(pilot, m2, AM.DESIGNATED, o450);
ok("the control (seed 2): with the trigger off the flight is avoid@2.5's field for field (edgeFires 0), and the trigger changes it", dOff.edgeFires === 0 && strip(dOff) === strip(avF) && strip(d) !== strip(avF) && dOff.arm === "avoidedge0@2.5");
ok("the designated record: arm, cap 2.5, turn, seed, counts equal to what the hook saw (the trigger's own ticks among the fires)", d.arm === "avoidedge0@2.5" && d.cap === 2.5 && d.turn === true && d.seed === m2.seed && d.chord === m2.chord && d.shipSpeed === m2.scenario.shipSpeed && d.fires === ticks.filter((t) => t.choice.fired).length && d.turns === ticks.filter((t) => t.choice.turned).length && d.stuck === ticks.filter((t) => t.choice.stuck).length && d.edgeFires === ticks.filter((t) => t.choice.edgeFired).length && d.edgeFires > 0 && d.edgeFires <= d.fires);
const g1 = K.flyArm(pilot, m1, K.DESIGNATED, o450), g4 = K.flyArm(pilot, m4, K.DESIGNATED, o450);
ok("golden anchors (450 s): seed 1 collides at tick 1737 after 11 fires with the trigger never firing; seed 2 fires the trigger on 74 ticks of 2,187; seed 4 does not fire it at all (FOLLOW-UP 29's fired on 11)", g1.status === "collided" && g1.ticks === 1737 && g1.fires === 11 && g1.edgeFires === 0 && d.fires === 2187 && d.edgeFires === 74 && g4.fires === 0 && g4.edgeFires === 0 && g4.status === "timeout" && EM.flyArm(pilot, m4, EM.DESIGNATED, o450).edgeFires === 11);
const full = [[0, "collided", 1737, 0, null, 138.70, 298059, 11, 0], [1, "complete", 14908, 3, 496.93, 1215.83, 2442769, 2346, 233], [2, "complete", 14841, 3, 494.70, 1212.99, 2425364, 1801, 49], [3, "complete", 13613, 3, 453.77, 1118.00, 2207512, 0, 0], [6, "collided", 10734, 2, null, 870.51, 1773037, 3337, 185]].map(([i, stt, tk, lg, t, pa, en, fi, ef]) => { const r = K.flyArm(pilot, ms[i], K.DESIGNATED, {}); return r.status === stt && r.ticks === tk && r.legs === lg && (t === null ? r.t === null && r.complete === false : Math.abs(r.t - t) < 0.01 && r.complete === true) && Math.abs(r.path - pa) < 0.01 && Math.round(r.energyUsed) === en && r.fires === fi && r.edgeFires === ef; });
ok("golden full flights (1,200 s limit): seed 1 collides at tick 1,737; seeds 2, 3 and 4 complete (ticks 14,908, 14,841 and 13,613; seed 4 with the trigger never fired); seed 7 collides on its second leg (status, ticks, legs, time, path, energy, fires and the trigger's ticks)", full.every(Boolean), full.join());
ok("the hook's heading is the vessel's own: on tick 0 hc is the start heading", Math.abs(ticks[0].hc - m2.scenario.start.heading) < 1e-6, String(ticks[0].hc));
let n = 0, keys = null, tickOk = true; const dd = K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 20, onTick: (p) => { if (p.tick !== n) tickOk = false; n++; keys = Object.keys(p).join(); } });
ok("the hook is called on every tick before the step with tick, x, y, hc, h0 and choice", tickOk && n === dd.ticks && keys === "tick,x,y,hc,h0,choice");
ok("the same flight twice is the same record (no clock, no random)", JSON.stringify(K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 })) === JSON.stringify(K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 })));
ok("flyEdgeMission refuses an arm that is not avoidedge0 (avoidedge@2.5 too) and a dropped mission", (() => { try { K.flyEdgeMission(pilot, m1, "avoid@2.5", { seconds: 5 }); return false; } catch (e) { return /not an avoidedge0 arm/.test(e.message); } })() && (() => { try { K.flyEdgeMission(pilot, m1, "avoidedge@2.5", { seconds: 5 }); return false; } catch (e) { return /not an avoidedge0 arm/.test(e.message); } })() && (() => { try { K.flyEdgeMission(pilot, { ...m1, dropped: true }, K.DESIGNATED, { seconds: 5 }); return false; } catch (e) { return /dropped/.test(e.message); } })());
ok("the arm's own cap is the speed cap: avoidedge0@1.5 reports cap 1.5 and flies less path in 60 s than avoidedge0@2.5", (() => { const a = K.flyArm(pilot, m1, K.edgeArm(1.5), { seconds: 60 }), b = K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 }); return a.cap === 1.5 && a.path < b.path; })());

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
