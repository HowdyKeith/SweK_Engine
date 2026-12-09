// WebGLEngine/brain/subAvoidDirectionMissionNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subAvoidDirectionMissionNav-selfcheck.mjs      (about 40 s: the constants, the arm names, the stuck speed cap on real flights, the control, the record, the hook)
//
// WHAT THIS HOLDS (the module is brain/subAvoidDirectionMissionNav.mjs; the registration is "FOLLOW-UP 26 [SERIES B], Step 2" of brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS   the cap, the prefix, the stuck cap, the sets, the arms
//   2  THE ARM NAMES   parseDir
//   3  THE FLIGHTS     flyArm hands the other arms to subAvoidMissionNav unchanged; the control (the added cap off is avoid@2.5 field for field); the cap applies on the stuck ticks and only there (seen in the speed flown); the record; the hook; determinism; the refusals
//
// SABOTAGE LOG (serial, in place, a mutant at a time, 41 listed mutants of subAvoidDirectionMissionNav.mjs: the constants, the name's regex, the delegation, the loop's turn flag, plan, option default, the stuck test for the cap, the cap's min and its operands, the speed comparison, the counts, the hook and the heading applied): 34 applied, 30 red on the first pass, 4 survived:
//   the min of the arm's cap and the stuck cap (`STUCK_CAP` alone): a row added (avoiddir@1.0 on a run of 400 stuck ticks flies at most 1.1 m/s), re-run RED.
//   LEFT, said plainly, all EQUIVALENT: `const rest = opts` for `const { slow, ...rest } = opts` in flyArm (subAvoidMissionNav ignores a slow option); `turn && slowNow` -> `slowNow` (turn is always true in this loop, the module flies only avoiddir arms); `let slowNow = true` for false (it is assigned on every tick inside `if (turn)`, which always runs).
// 34 applied in all: 31 red, 3 left (3 equivalent).
"use strict";
import * as K from "./subAvoidDirectionMissionNav.mjs";
import * as AM from "./subAvoidMissionNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as AP from "./autopilotSub.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const pilot = (s, t, c) => AP.decide(s, t, c);

console.log("1  THE CONSTANTS");
ok("the cap is 2.5, the prefix avoiddir@, the stuck cap 1.5 m/s", K.BASE_CAP === 2.5 && K.DIR_PREFIX === "avoiddir@" && K.STUCK_CAP === 1.5);
ok("HELD26 is 60 missions from seed 20,361 and DEV 30 from seed 1", K.HELD_FIRST === 20361 && K.HELD_N === 60 && K.DEV_FIRST === 1 && K.DEV_N === 30);
ok("the designated arm is avoiddir@2.5, the comparison's reference avoid@2.5, and the arms are the four in order, frozen", K.DESIGNATED === "avoiddir@2.5" && K.dirArm() === "avoiddir@2.5" && K.dirArm(1.5) === "avoiddir@1.5" && K.REFERENCE_AVOID === "avoid@2.5" && JSON.stringify(K.HELD_ARMS) === JSON.stringify([E.REFERENCE, E.armOf(2.5), "avoid@2.5", "avoiddir@2.5"]) && Object.isFrozen(K.HELD_ARMS));

console.log("2  THE ARM NAMES");
ok("parseDir reads the cap of avoiddir@C", K.parseDir("avoiddir@2.5") === 2.5 && K.parseDir("avoiddir@3") === 3 && K.parseDir("avoiddir@0.5") === 0.5);
ok("it is null for any other name (avoid@C, avoidstuck@C included), without the @, or malformed", K.parseDir("avoid@2.5") === null && K.parseDir("avoidstuck@2.5") === null && K.parseDir(E.REFERENCE) === null && K.parseDir("avoiddir@") === null && K.parseDir("avoiddir2.5") === null && K.parseDir("avoiddir@2.5x") === null && K.parseDir("xavoiddir@2.5") === null && K.parseDir(undefined) === null && K.parseDir("avoiddir@-1") === null);
ok("a cap of zero is refused", (() => { try { K.parseDir("avoiddir@0"); return false; } catch (e) { return /cap must be positive/.test(e.message); } })());

console.log("3  THE FLIGHTS");
const m1 = E.missions(1, 1).placed[0], m2 = E.missions(1, 6).placed[1], o450 = { seconds: 450 };
const strip = (r) => { const { arm, slowed, ...x } = r; return JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); };
for (const arm of [E.REFERENCE, E.armOf(2.5), AM.DESIGNATED]) { const a = K.flyArm(pilot, m1, arm, o450), b = AM.flyAvoidMission(pilot, m1, arm, o450); ok(`${arm}: flyArm is subAvoidMissionNav's flight with slowed 0`, a.slowed === 0 && a.arm === arm && strip(a) === strip(b)); }
ok("a slow option on another arm is ignored (no throw, the same flight)", strip(K.flyArm(pilot, m2, AM.DESIGNATED, { ...o450, slow: false })) === strip(AM.flyAvoidMission(pilot, m2, AM.DESIGNATED, o450)));
const ticks = [], d = K.flyArm(pilot, m2, K.DESIGNATED, { ...o450, onTick: (p) => ticks.push(p) }), dOff = K.flyArm(pilot, m2, K.DESIGNATED, { ...o450, slow: false }), avF = AM.flyAvoidMission(pilot, m2, AM.DESIGNATED, o450);
ok("the control (seed 2, where the rule is stuck often): with the cap off the flight is avoid@2.5's field for field (slowed 0), and the cap on changes it", dOff.slowed === 0 && strip(dOff) === strip(avF) && strip(d) !== strip(avF) && dOff.stuck > 0 && dOff.arm === "avoiddir@2.5");
ok("the designated record: arm, cap 2.5 (the arm's cap, not the stuck cap), turn, seed, counts, and a slowed count equal to the stuck ticks the hook saw", d.arm === "avoiddir@2.5" && d.cap === 2.5 && d.turn === true && d.seed === m2.seed && d.chord === m2.chord && d.shipSpeed === m2.scenario.shipSpeed && d.slowed === ticks.filter((t) => t.choice.stuck).length && d.slowed > 0 && d.stuck === d.slowed && d.fires === ticks.filter((t) => t.choice.fired).length && d.turns === ticks.filter((t) => t.choice.turned).length);
const dt = S.DT, speeds = ticks.slice(1).map((t, i) => ({ stuck: ticks[i].choice.stuck && t.choice.stuck, v: Math.hypot(t.x - ticks[i].x, t.y - ticks[i].y) / dt }));
let run = 0, best = null; for (let i = 0; i < speeds.length; i++) { run = speeds[i].stuck ? run + 1 : 0; if (run >= 400 && !best) best = i; }
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
ok("on a run of 400 consecutive stuck ticks the vessel's speed over the last 100 is at most 1.6 m/s (the stuck cap), and on free ticks of the avoid flight it exceeds 2.0", best !== null && mean(speeds.slice(best - 99, best + 1).map((x) => x.v)) <= 1.6 && mean(speeds.slice(best - 99, best + 1).map((x) => x.v)) > 1.0, best === null ? "no run" : `${mean(speeds.slice(best - 99, best + 1).map((x) => x.v)).toFixed(2)} m/s`);
const freeTicks = []; AM.flyAvoidMission(pilot, m2, AM.DESIGNATED, { ...o450, onTick: (p) => freeTicks.push(p) });
const fsp = freeTicks.slice(1).map((t, i) => ({ free: !freeTicks[i].choice.fired && !t.choice.fired, v: Math.hypot(t.x - freeTicks[i].x, t.y - freeTicks[i].y) / dt })).filter((x) => x.free);
ok("without the cap, on ticks where the rule does not fire, the avoid flight's speed is about its 2.5 m/s cap", fsp.length > 100 && mean(fsp.map((x) => x.v)) > 2.0 && mean(fsp.map((x) => x.v)) < 2.7, `${mean(fsp.map((x) => x.v)).toFixed(2)} m/s over ${fsp.length} ticks`);
let n = 0, keys = null, tickOk = true; const dd = K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 20, onTick: (p) => { if (p.tick !== n) tickOk = false; n++; keys = Object.keys(p).join(); } });
ok("the hook is called on every tick before the step with tick, x, y, hc, h0 and choice", tickOk && n === dd.ticks && keys === "tick,x,y,hc,h0,choice");
ok("the same flight twice is the same record (no clock, no random)", JSON.stringify(K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 })) === JSON.stringify(K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 })));
ok("flyDirMission refuses an arm that is not avoiddir and a dropped mission", (() => { try { K.flyDirMission(pilot, m1, "avoid@2.5", { seconds: 5 }); return false; } catch (e) { return /not an avoiddir arm/.test(e.message); } })() && (() => { try { K.flyDirMission(pilot, { ...m1, dropped: true }, K.DESIGNATED, { seconds: 5 }); return false; } catch (e) { return /dropped/.test(e.message); } })());
ok("the arm's own cap is the speed cap off the stuck ticks: avoiddir@1.5 flies less path in 60 s than avoiddir@2.5 and reports cap 1.5", (() => { const a = K.flyArm(pilot, m1, K.dirArm(1.5), { seconds: 60 }), b = K.flyArm(pilot, m1, K.DESIGNATED, { seconds: 60 }); return a.cap === 1.5 && a.path < b.path; })());
const t10 = []; K.flyArm(pilot, m2, K.dirArm(1.0), { ...o450, onTick: (q) => t10.push(q) });
const sp10 = t10.slice(1).map((t, i) => ({ stuck: t10[i].choice.stuck && t.choice.stuck, v: Math.hypot(t.x - t10[i].x, t.y - t10[i].y) / dt })); let r10 = 0, b10 = null; for (let i = 0; i < sp10.length; i++) { r10 = sp10[i].stuck ? r10 + 1 : 0; if (r10 >= 400 && !b10) b10 = i; }
ok("a cap below the stuck cap is kept even on stuck ticks: on a run of 400 stuck ticks avoiddir@1.0 flies at most 1.1 m/s over the last 100", b10 !== null && mean(sp10.slice(b10 - 99, b10 + 1).map((x) => x.v)) <= 1.1, b10 === null ? "no run" : `${mean(sp10.slice(b10 - 99, b10 + 1).map((x) => x.v)).toFixed(2)} m/s`);
ok("a cap below the stuck cap is kept (min): avoiddir@1.0 never flies faster than 1.0 even stuck (path in 60 s below avoiddir@1.5's)", K.flyArm(pilot, m1, K.dirArm(1.0), { seconds: 60 }).path < K.flyArm(pilot, m1, K.dirArm(1.5), { seconds: 60 }).path);

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
