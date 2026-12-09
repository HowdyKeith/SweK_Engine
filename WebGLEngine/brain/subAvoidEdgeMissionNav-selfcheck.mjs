// WebGLEngine/brain/subAvoidEdgeMissionNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subAvoidEdgeMissionNav-selfcheck.mjs      (about 40 s: the constants, the arm names, the trigger's fixtures, the control, the real flights, the record, the hook, the refusals)
//
// WHAT THIS HOLDS (the module is brain/subAvoidEdgeMissionNav.mjs; the registration is "FOLLOW-UP 29 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS   the cap, the prefix, the sets, the arms
//   2  THE ARM NAMES   parseEdge
//   3  THE TRIGGER     avoidEdgeChoice on constructed states: quiet in the middle, fires inside the band and takes the first clear offset, the old rule's answer when it fires, the least-bad heading when boxed, the switch off
//   4  THE FLIGHTS     flyArm hands the other arms to subAvoidMissionNav unchanged (edgeFires 0); the control (trigger off is avoid@2.5 field for field); the trigger changes real flights; golden anchors; the record; the hook; determinism; the refusals
//
// SABOTAGE LOG (serial, in place, a mutant at a time, 95 listed mutants of subAvoidEdgeMissionNav.mjs: the constants, the name's regex and cap check, the delegation and the edgeFires it adds, the trigger's switch, its conflict test (ships, statics, edge), its candidate test and order, the least-bad fallback, the hook's fields, the counts, the speed cap, the step, the region, the legs, the energy, the record): 74 red on the first pass, 5 listed patterns that match nothing (the module has no wall option), 16 survived. A ship on the first clear offset's arc was added (a ship the old rule does not see, which the candidate test must avoid): the candidate test without ships went RED.
//   LEFT, said plainly, 15 of the 90 that applied and NOT closed: `rest` for `opts` in flyArm (EQUIVALENT: subAvoidMissionNav ignores a `trigger` option); the dropped-mission message's text (COSMETIC); `ships: true` in the trigger's quiet test (EQUIVALENT: when a ship is in the plan's arc the old rule has already fired); the ladder's `edgeExtra: spec.edge` dropped (EQUIVALENT: the default is the same 20 m); the least-bad search's tie (`>=` for `>`) and its start offset (the fixtures' best margin is unique); and nine that NO ANCHORED FLIGHT REACHES OR CHANGES, as in subAvoidSteerMissionNav's gate: the first tick's replan, a west or south exit of the region, the field rebuilt after a leg with the own-ship marker, the mission's minimum depth, the time given to the ship positions and to the current, and the initial field's own marker.
// 90 applied in all: 75 red, 15 left (6 equivalent or cosmetic, 9 not reached by the anchored flights).
"use strict";
import * as K from "./subAvoidEdgeMissionNav.mjs";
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
ok("the cap is 2.5 and the prefix avoidedge@", K.BASE_CAP === 2.5 && K.EDGE_PREFIX === "avoidedge@");
ok("HELD29 is 60 missions from seed 20,481 and DEV 30 from seed 1", K.HELD_FIRST === 20481 && K.HELD_N === 60 && K.DEV_FIRST === 1 && K.DEV_N === 30);
ok("the designated arm is avoidedge@2.5, the comparison's reference avoid@2.5, and the arms are the four in order, frozen", K.DESIGNATED === "avoidedge@2.5" && K.edgeArm() === "avoidedge@2.5" && K.edgeArm(1.5) === "avoidedge@1.5" && K.REFERENCE_AVOID === "avoid@2.5" && JSON.stringify(K.HELD_ARMS) === JSON.stringify([E.REFERENCE, E.armOf(2.5), "avoid@2.5", "avoidedge@2.5"]) && Object.isFrozen(K.HELD_ARMS));

console.log("2  THE ARM NAMES");
ok("parseEdge reads the cap of avoidedge@C", K.parseEdge("avoidedge@2.5") === 2.5 && K.parseEdge("avoidedge@3") === 3 && K.parseEdge("avoidedge@0.5") === 0.5);
ok("it is null for any other name (avoid@C, avoidsteer@C included), without the @, or malformed", K.parseEdge("avoid@2.5") === null && K.parseEdge("avoidsteer@2.5") === null && K.parseEdge(E.REFERENCE) === null && K.parseEdge("avoidedge@") === null && K.parseEdge("avoidedge2.5") === null && K.parseEdge("avoidedge@2.5x") === null && K.parseEdge("xavoidedge@2.5") === null && K.parseEdge(undefined) === null && K.parseEdge("avoidedge@-1") === null);
ok("a cap of zero is refused", (() => { try { K.parseEdge("avoidedge@0"); return false; } catch (e) { return /cap must be positive/.test(e.message); } })());

console.log("3  THE TRIGGER");
const model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 }));
const st = (x, y, h) => S.createState({ pos: [x, y, -30], speed: 2.5, heading: h, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model });
const none = { obstacles: [], minDepth: 0 }, ship = { type: "ship", group: 1, x: 200, y: 0, r: 5, keel: Infinity, vx: 0, vy: 0 };
const sMid = st(200, 0, 0), hcMid = S.attitude(sMid).heading;
const qm = K.avoidEdgeChoice(sMid, 0, hcMid, none);
ok("in the middle of the region with nothing near the choice is the plan's heading, nothing fired", qm.heading === hcMid && qm.fired === false && qm.turned === false && qm.stuck === false && qm.edgeFired === false);
const sEdge = st(350, 0, 0), hcE = S.attitude(sEdge).heading, ce = K.avoidEdgeChoice(sEdge, 0, hcE, none);
const clearE = (h) => !AV.conflictArc(350, 0, 0, hcE, h, none.obstacles, 0, { ships: true, statics: true, edge: true });
ok("heading east at x = 350 (the plan's arc ends past the 420 m band) the old rule is quiet and the new trigger fires and turns", AV.conflictArc(350, 0, 0, hcE, hcE, [], 0, { ships: false, statics: false, edge: true }) && !AV.conflictArc(350, 0, 0, hcE, hcE, [], 0) && ce.fired && ce.turned && ce.edgeFired && !ce.stuck);
const firstClear = AV.OFFSETS.find((d) => clearE(hcE + d));
ok("it takes the FIRST offset in the rule's order whose arc clears the edge (+15, -15, +30 ...): here the offset is the first clear one, and the earlier ones are not clear", firstClear !== undefined && near(ce.heading, hcE + firstClear) && AV.OFFSETS.slice(0, AV.OFFSETS.indexOf(firstClear)).every((d) => !clearE(hcE + d)) && AV.OFFSETS.indexOf(firstClear) > 0);
ok("the switch off gives avoid@C's answer unchanged: nothing fired, the plan's heading, edgeFired false", (() => { const o = K.avoidEdgeChoice(sEdge, 0, hcE, none, false); return o.heading === hcE && !o.fired && !o.edgeFired && JSON.stringify({ ...o, edgeFired: undefined }) === JSON.stringify({ ...AM.avoidChoice(sEdge, 0, hcE, none), edgeFired: undefined }); })());
const sShip = st(200, 0, 0), cs = K.avoidEdgeChoice(sShip, 0, S.attitude(sShip).heading, { obstacles: [{ ...ship, x: 270 }], minDepth: 0 });
ok("with a ship in the arc the old rule fires and its answer is returned with edgeFired false (the new trigger is never the one that fired)", cs.fired && cs.turned && cs.edgeFired === false && JSON.stringify({ ...cs, edgeFired: 0 }) === JSON.stringify({ ...AM.avoidChoice(sShip, 0, S.attitude(sShip).heading, { obstacles: [{ ...ship, x: 270 }], minDepth: 0 }), edgeFired: 0 }));
const sCorner = st(425, 130, 0), hcC = S.attitude(sCorner).heading, cc = K.avoidEdgeChoice(sCorner, 0, hcC, none);
const mc = (h) => AV.minClearArc(425, 130, 0, hcC, h, [], 0, { edge: true });
let bestH = hcC, bestM = mc(hcC); for (const d of AV.OFFSETS) { const m = mc(hcC + d); if (m > bestM) { bestM = m; bestH = hcC + d; } }
ok("boxed in a corner no offset clears the edge: the trigger fires, is stuck and not turned, and the heading is the one with the best minimum clearance with the edge priced in", cc.fired && cc.edgeFired && cc.stuck && !cc.turned && AV.OFFSETS.every((d) => !clearE2(hcC + d)) && near(cc.heading, bestH), `${cc.heading.toFixed(3)} v ${bestH.toFixed(3)}`);
function clearE2(h) { return !AV.conflictArc(425, 130, 0, hcC, h, [], 0, { ships: true, statics: true, edge: true }); }
ok("the least-bad search keeps the plan's heading when no offset beats it (a state where the plan's own arc is the best)", (() => { const s2 = st(200, 0, 0); return K.avoidEdgeChoice(s2, 0, S.attitude(s2).heading, none).heading === S.attitude(s2).heading; })());
ok("a static obstacle ahead in mid-region fires neither trigger (the old rule looks at ships only; the edge is far)", (() => { const berg = { type: "berg", group: 2, x: 270, y: 0, r: 8, keel: Infinity, vx: 0, vy: 0 }, c = K.avoidEdgeChoice(sShip, 0, S.attitude(sShip).heading, { obstacles: [berg], minDepth: 0 }); return !c.fired && !c.edgeFired; })());
ok("near the edge a static obstacle on the first clear offset's arc is avoided by the candidate test: the trigger takes a later offset", (() => { const [bx, by] = AV.arcPos(350, 0, hcE, ce.heading, 15), berg = { type: "berg", group: 2, x: bx, y: by, r: 6, keel: Infinity, vx: 0, vy: 0 }, c = K.avoidEdgeChoice(sEdge, 0, hcE, { obstacles: [berg], minDepth: 0 }); return c.edgeFired && c.heading !== ce.heading && AV.OFFSETS.indexOf(AV.OFFSETS.find((d) => near(hcE + d, c.heading))) > AV.OFFSETS.indexOf(firstClear); })());
ok("a ship that the old rule does not see (it is clear of the plan's arc) but that sits on the first clear offset's arc at 25 s is avoided by the candidate test: the trigger takes another offset", (() => { const s3 = st(370, 0, 0), hc3 = S.attitude(s3).heading, c0 = K.avoidEdgeChoice(s3, 0, hc3, none), [bx, by] = AV.arcPos(370, 0, hc3, c0.heading, 25), sh = { type: "ship", group: 1, x: bx, y: by, r: 1, keel: Infinity, vx: 0, vy: 0 }, oc = { obstacles: [sh], minDepth: 0 }, c = K.avoidEdgeChoice(s3, 0, hc3, oc); return c0.turned && !AM.avoidChoice(s3, 0, hc3, oc).fired && c.edgeFired && c.heading !== c0.heading; })());
ok("an obstacle the vessel passes beneath does not block a candidate: only the edge fires and the offset is the edge-only first clear one", (() => { const deep = { type: "berg", group: 3, x: 395, y: 40, r: 8, keel: 5, vx: 0, vy: 0 }, c = K.avoidEdgeChoice(sEdge, 0, hcE, { obstacles: [deep], minDepth: 20 }); return c.edgeFired && near(c.heading, ce.heading); })());

console.log("4  THE FLIGHTS");
const ms = E.missions(1, 12).placed, m1 = ms[0], m2 = ms[1], m4 = ms[3], o450 = { seconds: 450 };
const strip = (r) => { const { arm, edgeFires, ...x } = r; return JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); };
for (const arm of [E.REFERENCE, E.armOf(2.5), AM.DESIGNATED]) { const a = K.flyArm(pilot, m1, arm, o450), b = AM.flyAvoidMission(pilot, m1, arm, o450); ok(`${arm}: flyArm is subAvoidMissionNav's flight with edgeFires 0`, a.edgeFires === 0 && a.arm === arm && strip(a) === strip(b)); }
ok("a trigger option on another arm is ignored (no throw, the same flight)", strip(K.flyArm(pilot, m2, AM.DESIGNATED, { ...o450, trigger: true })) === strip(AM.flyAvoidMission(pilot, m2, AM.DESIGNATED, o450)));
const ticks = [], d = K.flyArm(pilot, m2, K.DESIGNATED, { ...o450, onTick: (p) => ticks.push(p) }), dOff = K.flyArm(pilot, m2, K.DESIGNATED, { ...o450, trigger: false }), avF = AM.flyAvoidMission(pilot, m2, AM.DESIGNATED, o450);
ok("the control (seed 2): with the trigger off the flight is avoid@2.5's field for field (edgeFires 0), and the trigger changes it", dOff.edgeFires === 0 && strip(dOff) === strip(avF) && strip(d) !== strip(avF) && dOff.arm === "avoidedge@2.5");
ok("the designated record: arm, cap 2.5, turn, seed, counts equal to what the hook saw (the trigger's own ticks among the fires)", d.arm === "avoidedge@2.5" && d.cap === 2.5 && d.turn === true && d.seed === m2.seed && d.chord === m2.chord && d.shipSpeed === m2.scenario.shipSpeed && d.fires === ticks.filter((t) => t.choice.fired).length && d.turns === ticks.filter((t) => t.choice.turned).length && d.stuck === ticks.filter((t) => t.choice.stuck).length && d.edgeFires === ticks.filter((t) => t.choice.edgeFired).length && d.edgeFires > 0 && d.edgeFires <= d.fires);
const g1 = K.flyArm(pilot, m1, K.DESIGNATED, o450), g4 = K.flyArm(pilot, m4, K.DESIGNATED, o450);
ok("golden anchors (450 s): seed 1 collides at tick 1737 after 11 fires with the trigger never firing; seed 2 fires the trigger on 80 ticks of 2,193; seed 4 fires it on 11 of 11 and no longer leaves", g1.status === "collided" && g1.ticks === 1737 && g1.fires === 11 && g1.edgeFires === 0 && d.fires === 2193 && d.edgeFires === 80 && g4.fires === 11 && g4.edgeFires === 11 && g4.status === "timeout");
const full = [[0, "collided", 1737, 0, null, 138.7, 298059, 11, 0], [2, "complete", 16294, 3, 543.13, 1328.45, 2675255, 2450, 698], [3, "complete", 13612, 3, 453.73, 1117.93, 2207259, 91, 91], [6, "collided", 10541, 2, null, 855.44, 1738683, 3657, 436], [1, "energy-out", 18040, 2, null, 1460, 3000172, 3533, 1420]].map(([i, stt, tk, lg, t, pa, en, fi, ef]) => { const r = K.flyArm(pilot, ms[i], K.DESIGNATED, {}); return r.status === stt && r.ticks === tk && r.legs === lg && (t === null ? r.t === null && r.complete === false : Math.abs(r.t - t) < 0.01 && r.complete === true) && Math.abs(r.path - pa) < 0.01 && Math.round(r.energyUsed) === en && r.fires === fi && r.edgeFires === ef; });
ok("golden full flights (1,200 s limit): seed 1 collides at tick 1,737; seed 3 completes at tick 16,294 and seed 4 at 13,612; seed 7 collides on its third leg; seed 2 runs out of energy at tick 18,040 (status, ticks, legs, time, path, energy, fires and the trigger's ticks)", full.every(Boolean), full.join());
ok("the hook's heading is the vessel's own: on tick 0 hc is the start heading", Math.abs(ticks[0].hc - m2.scenario.start.heading) < 1e-6, String(ticks[0].hc));
let n = 0, keys = null, tickOk = true; const dd = K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 20, onTick: (p) => { if (p.tick !== n) tickOk = false; n++; keys = Object.keys(p).join(); } });
ok("the hook is called on every tick before the step with tick, x, y, hc, h0 and choice", tickOk && n === dd.ticks && keys === "tick,x,y,hc,h0,choice");
ok("the same flight twice is the same record (no clock, no random)", JSON.stringify(K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 })) === JSON.stringify(K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 })));
ok("flyEdgeMission refuses an arm that is not avoidedge and a dropped mission", (() => { try { K.flyEdgeMission(pilot, m1, "avoid@2.5", { seconds: 5 }); return false; } catch (e) { return /not an avoidedge arm/.test(e.message); } })() && (() => { try { K.flyEdgeMission(pilot, { ...m1, dropped: true }, K.DESIGNATED, { seconds: 5 }); return false; } catch (e) { return /dropped/.test(e.message); } })());
ok("the arm's own cap is the speed cap: avoidedge@1.5 reports cap 1.5 and flies less path in 60 s than avoidedge@2.5", (() => { const a = K.flyArm(pilot, m1, K.edgeArm(1.5), { seconds: 60 }), b = K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 }); return a.cap === 1.5 && a.path < b.path; })());

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
