// WebGLEngine/brain/subAvoidStuckMissionNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subAvoidStuckMissionNav-selfcheck.mjs      (about 40 s: the constants, the arm names, the edge test, the half-band choice on real states, the flights)
//
// WHAT THIS HOLDS (the module is brain/subAvoidStuckMissionNav.mjs; the registration is "FOLLOW-UP 25 [SERIES B], Step 2" of brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS   the cap, the prefix, the half band, the sets, the arms
//   2  THE ARM NAMES   parseStuck
//   3  THE EDGE TEST   edgeArc at the rule's band equals subAvoidNav.conflictArc's edge test; the half band on each side; the boundary
//   4  THE CHOICE      stuckChoice on states captured from a real flight: the rule's own choice where it is not stuck, the first offset clear of the ships, the statics and the half band where it is, the branch off
//   5  THE FLIGHTS     flyArm hands the other arms to subAvoidMissionNav unchanged, the designated arm's record, the control (branch off equals avoid@2.5), the hook, determinism, the refusals
//
// SABOTAGE LOG (serial, in place, a mutant at a time, 55 listed mutants of subAvoidStuckMissionNav.mjs: the constants, the name's regex, each side and the sign of the edge test, the look's last second, the arc's arguments, the stuck and relax tests, the offset order and sign, each option of the ships/statics/edge test, the half band and its heading, the returned fields, the flyArm delegation, the loop's turn flag, plan, relax argument, counts, hook and speed cap): 43 applied, 34 red on the first pass, 9 survived:
//   the name without its @, the look's last second, the half band set to 0, the heading of the half-band test, the relax argument in the loop, the stuck count, the heading applied: seven rows added or changed (a name row, a k = 25 row, an independent first-clear-offset check on 40 captured relaxed ticks, the control moved to seed 2 where the branch is taken, the counts compared with the hook's), re-run RED.
//   LEFT, said plainly: the sign of the offset inside a pair (`h0 - d` for `h0 + d`): NOT REACHED (on all 91 ticks of seed 2 where the half-band branch is taken, never do both members of a 15-degree pair clear, so the order inside a pair does not matter on the real data); and `const rest = opts` for `const { relax, ...rest } = opts` in flyArm: EQUIVALENT (subAvoidMissionNav ignores a relax option).
// 43 applied in all: 41 red, 2 left (1 not reached, 1 equivalent).
"use strict";
import * as K from "./subAvoidStuckMissionNav.mjs";
import * as AM from "./subAvoidMissionNav.mjs";
import * as AV from "./subAvoidNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as H from "./subHardNav.mjs";
import * as N from "./subFieldNav.mjs";
import * as AP from "./autopilotSub.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const pilot = (s, t, c) => AP.decide(s, t, c);

console.log("1  THE CONSTANTS");
ok("the cap is 2.5, the prefix avoidstuck@, the half band 10 m (half of the rule's 20)", K.BASE_CAP === 2.5 && K.STUCK_PREFIX === "avoidstuck@" && K.HALF_BAND === 10 && K.HALF_BAND === H.EDGE_EXTRA / 2 && H.EDGE_EXTRA === 20);
ok("HELD25 is 60 missions from seed 20,301 and DEV 30 from seed 1", K.HELD_FIRST === 20301 && K.HELD_N === 60 && K.DEV_FIRST === 1 && K.DEV_N === 30);
ok("the designated arm is avoidstuck@2.5, the comparison's reference avoid@2.5, and the arms are the four in order, frozen", K.DESIGNATED === "avoidstuck@2.5" && K.stuckArm() === "avoidstuck@2.5" && K.stuckArm(1.5) === "avoidstuck@1.5" && K.REFERENCE_AVOID === "avoid@2.5" && JSON.stringify(K.HELD_ARMS) === JSON.stringify([E.REFERENCE, E.armOf(2.5), "avoid@2.5", "avoidstuck@2.5"]) && Object.isFrozen(K.HELD_ARMS));

console.log("2  THE ARM NAMES");
ok("a name without the @ is null", K.parseStuck("avoidstuck2.5") === null && K.parseStuck("avoidstuck.5") === null);
ok("parseStuck reads the cap of avoidstuck@C", K.parseStuck("avoidstuck@2.5") === 2.5 && K.parseStuck("avoidstuck@3") === 3 && K.parseStuck("avoidstuck@0.5") === 0.5);
ok("it is null for any other name, avoid@C included, and for a malformed one", K.parseStuck("avoid@2.5") === null && K.parseStuck(E.REFERENCE) === null && K.parseStuck("avoidstuck@") === null && K.parseStuck("avoidstuck@2.5x") === null && K.parseStuck("xavoidstuck@2.5") === null && K.parseStuck(undefined) === null && K.parseStuck("avoidstuck@-1") === null);
ok("a cap of zero is refused", (() => { try { K.parseStuck("avoidstuck@0"); return false; } catch (e) { return /cap must be positive/.test(e.message); } })());

console.log("3  THE EDGE TEST");
const R = N.REGION;
let same = 0, total = 0;
for (const x of [R.x0 + 5, R.x0 + 30, 100, R.x1 - 15, R.x1 - 60]) for (const y of [R.y0 + 8, 0, R.y1 - 25, R.y1 - 100]) for (const hc of [0, 1, 2.2, -1.5, 3]) for (const h of [0, 0.7, -1.2, 2.9]) { total++; if (K.edgeArc(x, y, hc, h, H.EDGE_EXTRA) === AV.conflictArc(x, y, 0, hc, h, [], 0, { ships: false, statics: false, edge: true })) same++; }
ok("at the rule's band, edgeArc is conflictArc's edge test on 400 states", same === total && total === 400, `${same} of ${total}`);
const sides = [["west", R.x0 + 15, 0], ["east", R.x1 - 15, 0], ["south", 100, R.y0 + 15], ["north", 100, R.y1 - 15]];
for (const [nm, x, y] of sides) {
    const hs = Array.from({ length: 24 }, (_, i) => i * Math.PI / 12 - Math.PI), pairs = hs.flatMap((hc) => hs.map((h) => [hc, h]));
    ok(`${nm} side, 15 m in: every pair of headings is within the 20 m band, and some pair keeps clear of the 10 m band`, pairs.every(([hc, h]) => K.edgeArc(x, y, hc, h, 20)) && pairs.some(([hc, h]) => !K.edgeArc(x, y, hc, h, 10)));
}
ok("5 m in from the west side every pair of headings is within even the 10 m band; mid-region with a short look is clear of it", [-1, 0, 1].every((h) => K.edgeArc(R.x0 + 5, 0, 0, h, 10)) && !K.edgeArc(100, 0, 0, 0, 10) && !K.edgeArc(100, 0, 0, 0, 20));
ok("the band is strict at the boundary: a start exactly the band from the edge is not within it at its first sample, 1e-6 inside it is", !K.edgeArc(R.x0 + 10, 0, 0, 0, 10, 0.0001) && K.edgeArc(R.x0 + 10 - 1e-6, 0, 0, 0, 10) && (() => { const [px] = AV.arcPos(R.x0 + 10, 0, 0, 0, 0); return px === R.x0 + 10; })());
ok("the last whole second of the look (k = 25) is tested: an arc that touches the band only there is within it", (() => { const [px] = AV.arcPos(0, 0, 0, 0, AV.SHIP_LOOK_S, 1); const dir = px > 0 ? 1 : -1, edgeX = dir > 0 ? R.x1 : R.x0, x0 = edgeX - dir * (10 + 24.5); return K.edgeArc(x0, 0, 0, 0, 10, 1) && !K.edgeArc(edgeX - dir * (10 + 25.5), 0, 0, 0, 10, 1); })());
ok("a wider band is never clearer than a narrower one (monotone) on 18 states", (() => { for (const x of [R.x0 + 5, 100, R.x1 - 15]) for (const y of [R.y0 + 8, 0]) for (const h of [0, 1, -1]) { if (K.edgeArc(x, y, 0, h, 10) && !K.edgeArc(x, y, 0, h, 20)) return false; } return true; })());

console.log("4  THE CHOICE");
const m2 = E.missions(1, 6).placed[1], model = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 }));
const ticks = []; K.flyArm(pilot, m2, K.DESIGNATED, { seconds: 450, onTick: (p) => ticks.push(p) });
const rel = ticks.filter((t) => t.choice.relaxed), stk = ticks.filter((t) => t.choice.stuck), calm = ticks.find((t) => !t.choice.fired);
ok("the real flight of seed 1's second mission (450 s) takes the half-band branch on some ticks and is still stuck on others", rel.length > 0 && stk.length > 0, `${rel.length} relaxed, ${stk.length} stuck of ${ticks.length}`);
const st = (p) => S.createState({ pos: [p.x, p.y, -m2.scenario.start.depth], speed: 2.4, heading: p.hc, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model });
const at = (p) => ({ s: st(p), t: p.tick * S.DT });
const pr = rel[0], q = at(pr), c1 = K.stuckChoice(q.s, q.t, pr.h0, m2.scenario);
ok("on a captured relaxed state the choice is the same offset the flight took, relaxed, fired, turned, not stuck", c1.relaxed === true && c1.turned === true && c1.fired === true && c1.stuck === false && near(c1.heading, pr.choice.heading, 1e-6), `${c1.heading} vs ${pr.choice.heading}`);
const hc1 = S.attitude(q.s).heading, offs = AV.OFFSETS, ob = m2.scenario.obstacles, md = m2.scenario.minDepth;
const okOff = (d) => !AV.conflictArc(pr.x, pr.y, q.t, hc1, pr.h0 + d, ob, md, { ships: true, statics: true, edge: false }) && !K.edgeArc(pr.x, pr.y, hc1, pr.h0 + d, 10);
const idx = offs.findIndex((d) => near(pr.h0 + d, c1.heading, 1e-6));
ok("it is the FIRST offset in the rule's order that clears the ships, the statics and the half band, and none before it does", idx >= 0 && okOff(offs[idx]) && offs.slice(0, idx).every((d) => !okOff(d)), `offset index ${idx}`);
ok("the rule itself was stuck at that state (no offset clears with the full band) and the plan's arc conflicts", AM.avoidChoice(q.s, q.t, pr.h0, m2.scenario).stuck === true && offs.every((d) => AV.conflictArc(pr.x, pr.y, q.t, hc1, pr.h0 + d, ob, md, { ships: true, statics: true, edge: true })));
const expectOf = (p, s0, t0) => { const hc = S.attitude(s0).heading; for (const d of offs) if (!AV.conflictArc(p.x, p.y, t0, hc, p.h0 + d, ob, md, { ships: true, statics: true, edge: false }) && !K.edgeArc(p.x, p.y, hc, p.h0 + d, 10)) return p.h0 + d; return null; };
const sample = rel.filter((_, i) => i % Math.max(1, Math.floor(rel.length / 40)) === 0);
let agree = 0; for (const p of sample) { const z = at(p), c = K.stuckChoice(z.s, z.t, p.h0, m2.scenario), e = expectOf(p, z.s, z.t); if (e !== null && near(c.heading, e, 1e-9) && c.relaxed) agree++ }
ok("on a sample of the captured relaxed ticks the choice is the independent first clear offset (ships, statics and the half band at the current heading) every time", sample.length >= 10 && agree === sample.length, `${agree} of ${sample.length}`);
const c2 = K.stuckChoice(q.s, q.t, pr.h0, m2.scenario, { relax: false }), a2 = AM.avoidChoice(q.s, q.t, pr.h0, m2.scenario);
ok("with the branch off the choice is avoid@2.5's (stuck, the least-bad heading), relaxed false", c2.relaxed === false && c2.stuck === true && c2.heading === a2.heading && c2.fired === a2.fired && c2.turned === a2.turned);
const sk = stk.find((t) => !t.choice.relaxed), qs = at(sk), c3 = K.stuckChoice(qs.s, qs.t, sk.h0, m2.scenario);
ok("on a captured state where no offset clears even the half band, the choice is avoid@2.5's least-bad: stuck, not relaxed, the same heading", c3.stuck === true && c3.relaxed === false && c3.heading === AM.avoidChoice(qs.s, qs.t, sk.h0, m2.scenario).heading && near(c3.heading, sk.choice.heading, 1e-6));
const qc = at(calm), c4 = K.stuckChoice(qc.s, qc.t, calm.h0, m2.scenario);
ok("on a state where the rule does not fire the choice is the plan's heading, not fired, not relaxed", c4.fired === false && c4.stuck === false && c4.turned === false && c4.relaxed === false && c4.heading === calm.h0);
const nonStuckFired = ticks.find((t) => t.choice.fired && t.choice.turned && !t.choice.relaxed), qn = at(nonStuckFired), c5 = K.stuckChoice(qn.s, qn.t, nonStuckFired.h0, m2.scenario);
ok("on a state where the rule fires and turns without being stuck the choice is avoid@2.5's, unchanged", c5.relaxed === false && c5.turned === true && c5.heading === AM.avoidChoice(qn.s, qn.t, nonStuckFired.h0, m2.scenario).heading && c5.fired === true);

console.log("5  THE FLIGHTS");
const m1 = E.missions(1, 1).placed[0], o450 = { seconds: 450 };
const strip = (r) => { const { arm, relaxed, ...x } = r; return JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); };
for (const arm of [E.REFERENCE, E.armOf(2.5), AM.DESIGNATED]) { const a = K.flyArm(pilot, m1, arm, o450), b = AM.flyAvoidMission(pilot, m1, arm, o450); ok(`${arm}: flyArm is subAvoidMissionNav's flight with relaxed 0`, a.relaxed === 0 && a.arm === arm && JSON.stringify({ ...a, relaxed: undefined }) === JSON.stringify({ ...b, relaxed: undefined }) && strip(a) === strip(b)); }
ok("a relax option on another arm is ignored (no throw, the same flight)", strip(K.flyArm(pilot, m1, AM.DESIGNATED, { ...o450, relax: true })) === strip(AM.flyAvoidMission(pilot, m1, AM.DESIGNATED, o450)));
const d = K.flyArm(pilot, m1, K.DESIGNATED, o450), dOff = K.flyArm(pilot, m2, K.DESIGNATED, { ...o450, relax: false }), avF = AM.flyAvoidMission(pilot, m2, AM.DESIGNATED, o450);
ok("the designated record: arm, cap, turn, seed, counts and a relaxed count", d.arm === "avoidstuck@2.5" && d.cap === 2.5 && d.turn === true && d.seed === m1.seed && typeof d.relaxed === "number" && d.relaxed >= 0 && Number.isInteger(d.fires) && Number.isInteger(d.turns) && Number.isInteger(d.stuck) && d.chord === m1.chord && d.shipSpeed === m1.scenario.shipSpeed);
ok("the control (seed 2, where the branch is taken when on): with the branch off the flight is avoid@2.5's field for field (relaxed 0), and it differs from the branch-on flight", dOff.relaxed === 0 && strip(dOff) !== strip(K.flyArm(pilot, m2, K.DESIGNATED, o450)) && dOff.stuck > 0 && strip(dOff) === strip(avF) && dOff.arm === "avoidstuck@2.5");
ok("the relaxed count is the ticks the hook saw taking the half band (seed 2, 450 s), at most the rule's turns and stuck ticks", (() => { const r = K.flyArm(pilot, m2, K.DESIGNATED, o450); return r.relaxed === rel.length && r.stuck === stk.length && r.fires === ticks.filter((t) => t.choice.fired).length && r.turns === ticks.filter((t) => t.choice.turned).length && r.relaxed > 0 && r.turns >= r.relaxed && r.fires >= r.stuck + r.relaxed; })());
let n = 0, keys = null, tickOk = true; const dd = K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 20, onTick: (p) => { if (p.tick !== n) tickOk = false; n++; keys = Object.keys(p).join(); } });
ok("the hook is called on every tick before the step with tick, x, y, hc, h0 and choice (and relaxed in it)", tickOk && n === dd.ticks && keys === "tick,x,y,hc,h0,choice" && "relaxed" in ticks[0].choice);
ok("the same flight twice is the same record (no clock, no random)", JSON.stringify(K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 })) === JSON.stringify(K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 })));
ok("flyStuckMission refuses an arm that is not avoidstuck, a dropped mission", (() => { try { K.flyStuckMission(pilot, m1, "avoid@2.5", { seconds: 5 }); return false; } catch (e) { return /not an avoidstuck arm/.test(e.message); } })() && (() => { try { K.flyStuckMission(pilot, { ...m1, dropped: true }, K.DESIGNATED, { seconds: 5 }); return false; } catch (e) { return /dropped/.test(e.message); } })());
ok("the cap of the arm is the speed cap flown: avoidstuck@1.5 is slower than @2.5 over 60 s", K.flyArm(pilot, m1, K.stuckArm(1.5), { seconds: 60 }).path < K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 }).path && K.flyArm(pilot, m1, K.stuckArm(1.5), { seconds: 60 }).cap === 1.5);

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
