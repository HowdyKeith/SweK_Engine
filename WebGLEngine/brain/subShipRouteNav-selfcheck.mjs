// WebGLEngine/brain/subShipRouteNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subShipRouteNav-selfcheck.mjs      (about 20 s: the constants, the arm names and the grid, the plan's shapes, flights against subEnergyNav.flyCapped, the record, the designation)
//
// WHAT THIS HOLDS (the module is brain/subShipRouteNav.mjs; the registration is "FOLLOW-UP 21 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md; the field, the ladder, the yield test, the vessel and the battery are called and not held here):
//   1  THE CONSTANTS    the base cap, the extras, the horizons, the control cell, the sets
//   2  THE ARM NAMES    routeArm, parseRoute, what is refused, the grid
//   3  THE SHAPES       routeShapes: only ships widen, the capsule length follows the horizon, the refusals, bergs and the depth filter as planShapes
//   4  THE FLIGHT       the control cell is flyCapped's @2.5 flight; fixed arms are flyCapped's; a wider berth or a longer look changes the flight; known flights field for field; the record
//   5  THE DESIGNATION  most completed, then fewer collisions, then the smaller extra, then the smaller horizon
//
// SABOTAGE LOG (serial mutation pass of brain/subShipRouteNav.mjs, one mutant per code line and operator, at most four of each operator on a line, in throwaway copies of the tree, three runs in parallel): 106 mutants; 78 red on the first pass and 28 survivors. Rows added after the pass (a
//   plan horizon of 1 or 0.5 s is read and not refused, in parseRoute and in routeShapes; a berg whose keel plus the vessel's margin equals the minimum depth is not blocked and the ship after it is still widened): 3 CLOSED (re-run: red). 25 LEFT, said plainly, each with its reason.
//   EQUIVALENT (15): the text of an error message (L33); the sea floor at 1,001 m (the flights stay at 20 to 35 m); the replan interval clamped at 2 (it is 30 ticks); `>=` for `>` on the cap, on the clearance minimum, on the collision test (two), and on the region edges (four; both sides
//   of each measure zero); the energy test at 1 J for 0; `path >= 0` for `path > 0` in joules a metre (0/0 either way); and the three clauses of the designation rule below the first (the grid is walked by extra up and by horizon up, so a later cell never has a smaller extra or horizon at the
//   same extra and the clauses are dead; the rows hold the rule's outcomes). NOT REACHED, flights tried and no difference seen (10): the first field built with the own-position pad at tick 0 and at t = 1 (two), the initial clearance at t = 1 s, the replan at tick 0 and `i > 1` for
//   `i > 0` (two), the hit label's search at depth `s.pos[3]` or with a 1 m margin (two: label only), the field after a waypoint built without the pad, and the x exit of the region (`&&` for `||`: no flight tried leaves through x).
//   NOT CHECKED, said plainly: the HELD21 flights themselves (flown once); the field, the ladder, the yield test, the vessel and the battery (called, held by their own gates); a plan whose ladder finds no free route at the vessel's start (the registration asks that it still fly: the loop is
//   flyCapped's and the ladder's last field is what it uses, but no fixture here forces that case).
"use strict";
import * as A from "./subShipRouteNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as H from "./subHardNav.mjs";
import * as AP from "./autopilotSub.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const pilot = (s, t, c) => AP.decide(s, t, c);
const throws = (f) => { try { f(); return false; } catch { return true; } };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const strip = (r) => { const { arm, cap, extra, horizon, ...rest } = r; return JSON.stringify(Object.keys(rest).sort().map((k) => [k, rest[k]])); }, same = (a, b) => strip(a) === strip(b);
const len = (s) => Math.hypot(s.bx - s.ax, s.by - s.ay);

console.log("1  THE CONSTANTS");
ok("the base cap is 2.5 and the control cell is 0 m at 30 s", A.BASE_CAP === 2.5 && A.CONTROL.extra === 0 && A.CONTROL.horizon === 30 && Object.isFrozen(A.CONTROL));
ok("the extras are 0, 10, 20 and the horizons 30, 45, 60", JSON.stringify(A.EXTRAS) === "[0,10,20]" && JSON.stringify(A.HORIZONS) === "[30,45,60]" && Object.isFrozen(A.EXTRAS) && Object.isFrozen(A.HORIZONS));
ok("the control cell's horizon is the planner's own", A.CONTROL.horizon === H.HORIZON_S);
ok("DEV is 30 missions from seed 1, HELD21 is 60 from seed 20,121 (after HELD20's 20,061 to 20,120)", A.DEV_FIRST === 1 && A.DEV_N === 30 && A.HELD_FIRST === 20121 && A.HELD_N === 60);
ok("the prefix and the battery class", A.ROUTE_PREFIX === "route@" && A.CLASS === "battery");
ok("the held base arms are the reference, @2.5 and @1.5", JSON.stringify(A.HELD_BASE) === JSON.stringify([E.REFERENCE, E.armOf(2.5), E.armOf(1.5)]) && Object.isFrozen(A.HELD_BASE));

console.log("2  THE ARM NAMES");
ok("routeArm writes extra and horizon", A.routeArm(10, 45) === "route@10/45" && A.routeArm(0, 30) === "route@0/30" && A.routeArm(20, 60) === "route@20/60");
ok("parseRoute reads them back", JSON.stringify(A.parseRoute("route@10/45")) === '{"extra":10,"horizon":45}' && JSON.stringify(A.parseRoute("route@0/30")) === '{"extra":0,"horizon":30}' && A.parseRoute("route@2.5/12.5").horizon === 12.5 && A.parseRoute("route@2.5/12.5").extra === 2.5);
ok("another arm's name, or a malformed one, is not a route arm", ["any", E.REFERENCE, E.armOf(2.5), "route@10", "route@/1", "route@10/", "xroute@10/30", "route@10/30x", "route@-1/30", "route@10/-1", "route 10/30", "ship@40/1.5", undefined].every((a) => A.parseRoute(a) === null));
ok("a plan horizon of 1 or 0.5 s is read, not refused", A.parseRoute("route@10/1").horizon === 1 && A.parseRoute("route@10/0.5").horizon === 0.5);
ok("a plan horizon of zero is refused", throws(() => A.parseRoute("route@10/0")) && throws(() => A.parseRoute("route@10/0.0")));
ok("the grid is the eight cells but the control, extra then horizon", JSON.stringify(A.GRID) === JSON.stringify(["route@0/45", "route@0/60", "route@10/30", "route@10/45", "route@10/60", "route@20/30", "route@20/45", "route@20/60"]) && Object.isFrozen(A.GRID) && !A.GRID.includes(A.routeArm(0, 30)));

console.log("3  THE SHAPES");
const ms = E.missions(1, 3).placed, m1 = ms[0], m2 = ms[1], m3 = ms[2], sc2 = m2.scenario;
const plain = H.planShapes(sc2, 0, { mode: "predict" }), r0 = A.routeShapes(sc2, 0), r20 = A.routeShapes(sc2, 0, { extra: 20 }), r60 = A.routeShapes(sc2, 0, { horizon: 60 });
ok("seed 2 has four ships and two bergs; the plan blocks the four ships only (the bergs are above the vessel's depth)", sc2.obstacles.filter((o) => o.type === "ship").length === 4 && sc2.obstacles.filter((o) => o.type === "berg").length === 2 && plain.length === 4);
ok("extra 0 at the default horizon is planShapes' list, field for field", JSON.stringify(r0) === JSON.stringify(plain));
ok("an extra of 20 widens every ship by 20 m and moves nothing else", r20.every((s, i) => near(s.r, plain[i].r + 20, 1e-12) && s.ax === plain[i].ax && s.ay === plain[i].ay && s.bx === plain[i].bx && s.by === plain[i].by));
ok("a horizon of 60 doubles the swept capsule and keeps the start and the radius", r60.every((s, i) => near(len(s), 2 * len(plain[i]), 1e-9) && s.ax === plain[i].ax && s.ay === plain[i].ay && s.r === plain[i].r));
const ber = { ...sc2, obstacles: [{ type: "berg", x: 100, y: 100, vx: 0, vy: 0, r: 15, keel: 40 }, { type: "ship", x: 200, y: 100, vx: 1, vy: 0, r: 10, keel: 40 }] };
const bs = A.routeShapes({ ...ber, minDepth: 20 }, 0, { extra: 20, horizon: 60 }), bp = H.planShapes({ ...ber, minDepth: 20 }, 0, { mode: "predict", horizon: 60 });
ok("a berg the plan blocks keeps its radius while a ship beside it widens (the order of the list is the scenario's)", bs.length === 2 && bs[0].r === 15 && bp[0].r === 15 && bs[1].r === 30 && bp[1].r === 10 && near(len(bs[1]), 60, 1e-12));
const shallow = { ...ber, obstacles: [{ ...ber.obstacles[0], keel: 1 }, ber.obstacles[1]], minDepth: 20 }, blind = A.routeShapes(shallow, 0, { blind: true, extra: 7 }), seen = A.routeShapes(shallow, 0, { extra: 7 });
ok("a blind plan also blocks a shallow berg, without widening it; the sighted plan blocks the ship alone, widened", blind.length === 2 && blind[0].r === 15 && blind[1].r === 17 && seen.length === 1 && seen[0].r === 17);
ok("mode now has no swept length, and the extra still widens", A.routeShapes(sc2, 3, { mode: "now", extra: 5 }).every((s, i) => len(s) === 0 && near(s.r, H.planShapes(sc2, 3, { mode: "now" })[i].r + 5, 1e-12)));
ok("a time moves the ships (t = 10 s: the start is the position function's)", A.routeShapes(sc2, 10).every((s, i) => near(s.ax, H.planShapes(sc2, 10)[i].ax, 1e-12) && s.ax !== plain[i].ax || (sc2.obstacles.filter((o) => o.type === "ship")[i].vx === 0)));
const edge = { ...ber, obstacles: [{ type: "berg", x: 100, y: 100, vx: 0, vy: 0, r: 15, keel: 15 }, ber.obstacles[1]], minDepth: 20 }, es = A.routeShapes(edge, 0, { extra: 9 });
ok("a berg whose keel plus the vessel's margin equals the minimum depth is not blocked, and the ship after it is still widened", es.length === 1 && es[0].r === 19 && H.planShapes(edge, 0, { mode: "predict" }).length === 1);
ok("a horizon of 1 or 0.5 s is a plan, not a refusal", A.routeShapes(sc2, 0, { horizon: 1 }).length === 4 && A.routeShapes(sc2, 0, { horizon: 0.5 }).length === 4);
ok("an extra under 0, a horizon of 0 or less, or an unknown mode is refused", throws(() => A.routeShapes(sc2, 0, { extra: -1 })) && throws(() => A.routeShapes(sc2, 0, { horizon: 0 })) && throws(() => A.routeShapes(sc2, 0, { horizon: -5 })) && throws(() => A.routeShapes(sc2, 0, { mode: "x" })) && !throws(() => A.routeShapes(sc2, 0, { extra: 0 })));

console.log("4  THE FLIGHT");
const o450 = { seconds: 450 };
for (const m of [m1, m2, m3]) ok(`the control cell is flyCapped's @2.5 flight, every field (seed ${m.seed}, 450 s)`, same(A.flyRoute(pilot, m, A.routeArm(0, 30), o450), E.flyCapped(pilot, m, E.armOf(2.5), o450)));
for (const arm of [E.REFERENCE, E.armOf(2.5), E.armOf(1.5)]) ok(`a fixed arm is flyCapped's flight (${arm.slice(E.BASE_ARM.length) || "reference"}, seeds 1 and 2)`, same(A.flyRoute(pilot, m1, arm, o450), E.flyCapped(pilot, m1, arm, o450)) && same(A.flyRoute(pilot, m2, arm, o450), E.flyCapped(pilot, m2, arm, o450)));
ok("a fixed arm that completes is flyCapped's flight (seed 3 at 2.0 m/s, 1,200 s)", same(A.flyRoute(pilot, m3, E.armOf(2)), E.flyCapped(pilot, m3, E.armOf(2))));
const left = A.flyRoute(pilot, m3, E.armOf(1.5), o450);
ok("a fixed arm that leaves the region is flyCapped's flight (seed 3 at 1.5 m/s: left after one leg at tick 9,172, clear of everything)", same(left, E.flyCapped(pilot, m3, E.armOf(1.5), o450)) && left.status === "left" && left.legs === 1 && left.ticks === 9172 && left.hit === null && near(left.minClearance, 29.7004734072233, 1e-9));
const w30 = A.flyRoute(pilot, m2, "route@20/30", o450), h60 = A.flyRoute(pilot, m2, "route@10/60", o450), h45 = A.flyRoute(pilot, m2, "route@0/45", o450);
ok("a wider berth changes the flight: seed 2 at 20 m / 30 s hits a ship at tick 2,771, the control does not hit at 450 s", w30.status === "collided" && w30.hit === "ship" && w30.ticks === 2771 && w30.legs === 0 && !same(w30, A.flyRoute(pilot, m2, "route@0/30", o450)));
ok("a longer look changes the flight: seed 2 at 10 m / 60 s hits a ship at tick 1,199; at 0 m / 45 s it times out clear (least clearance 2.785 m)", h60.status === "collided" && h60.hit === "ship" && h60.ticks === 1199 && h45.status === "timeout" && h45.ticks === 13500 && near(h45.minClearance, 2.785012778715309, 1e-9) && h45.legs === 2);
const D = A.flyRoute(pilot, m2, A.routeArm(0, 45));
ok("seed 2 at 0 m / 45 s completes at 467.7 s: path 1,120.36 m, 2.160 MJ, least clearance 2.785 m (the default limit is the 1,200 s)", D.status === "complete" && D.complete && near(D.t, 467.7, 1e-6) && D.ticks === 14031 && D.legs === 3 && near(D.path, 1120.3576904373438, 1e-6) && near(D.energyUsed, 2159960.800290446, 1e-3) && near(D.minClearance, 2.785012778715309, 1e-9));
ok("the record: the arm, the cap 2.5, the extra, the horizon, the seed, the chord, the battery", D.arm === "route@0/45" && D.cap === 2.5 && D.extra === 0 && D.horizon === 45 && D.seed === 2 && D.chord === m2.chord && near(D.energyUsed + D.energyLeft, 3e6, 1e-3) && near(D.jPerM, D.energyUsed / D.path, 1e-9));
const F = A.flyRoute(pilot, m1, E.armOf(2.5), { seconds: 30 });
ok("a fixed arm's record has its cap and no extra and no horizon", F.cap === 2.5 && F.extra === null && F.horizon === null && F.arm === E.armOf(2.5));
ok("the clock is the limit (30 s is 900 ticks and a timeout)", F.ticks === Math.round(30 / S.DT) && F.status === "timeout" && F.t === null);
const Y = A.flyRoute(pilot, m1, A.routeArm(10, 45), { energy: 2000 });
ok("a battery of 2 kJ ends in a few ticks, energy-out, with a finite joules a metre", Y.status === "energy-out" && Y.ticks > 0 && Y.ticks < 100 && Number.isFinite(Y.jPerM) && Y.energyLeft <= 0);
const Y6 = A.flyRoute(pilot, m1, E.REFERENCE, { energy: 2000 });
ok("a flight of 6 ticks has a finite joules a metre over a path of under a metre", Y6.ticks === 6 && Y6.path > 0 && Y6.path < 1 && Number.isFinite(Y6.jPerM) && near(Y6.jPerM, Y6.energyUsed / Y6.path, 1e-9));
ok("a dropped mission is refused", throws(() => A.flyRoute(pilot, { ...m1, dropped: true }, E.REFERENCE)));
ok("an unknown arm or a plan horizon of zero is refused", throws(() => A.flyRoute(pilot, m1, "any")) && throws(() => A.flyRoute(pilot, m1, "route@10/0")));

console.log("5  THE DESIGNATION");
const row = (arm, n, done, hits) => Array.from({ length: n }, (_, i) => ({ arm, complete: i < done, status: i < done ? "complete" : i < done + hits ? "collided" : "timeout" }));
const a = (e, h) => A.routeArm(e, h);
ok("the cell with the most completed missions", A.chooseCell([...row(a(10, 45), 5, 3, 0), ...row(a(20, 60), 5, 4, 1), ...row(a(10, 60), 5, 2, 0)]) === a(20, 60));
ok("ties go to the fewer collisions", A.chooseCell([...row(a(10, 45), 5, 3, 2), ...row(a(20, 60), 5, 3, 1), ...row(a(10, 60), 5, 3, 2)]) === a(20, 60));
ok("then to the smaller extra", A.chooseCell([...row(a(20, 45), 5, 3, 1), ...row(a(10, 45), 5, 3, 1), ...row(a(20, 30), 5, 3, 1)]) === a(10, 45));
ok("then to the smaller horizon", A.chooseCell([...row(a(10, 60), 5, 3, 1), ...row(a(10, 30), 5, 3, 1), ...row(a(10, 45), 5, 3, 1)]) === a(10, 30));
ok("the order of the rows does not matter", A.chooseCell([...row(a(10, 30), 5, 3, 1), ...row(a(10, 60), 5, 3, 1)]) === A.chooseCell([...row(a(10, 60), 5, 3, 1), ...row(a(10, 30), 5, 3, 1)]));
ok("the control cell, a fixed arm and the reference are not chosen", A.chooseCell([...row(a(0, 30), 5, 5, 0), ...row(E.armOf(2.5), 5, 5, 0), ...row(E.REFERENCE, 5, 5, 0), ...row(a(10, 30), 5, 1, 0)]) === a(10, 30) && A.chooseCell([...row(a(0, 30), 5, 5, 0), ...row(E.REFERENCE, 5, 5, 0)]) === null);
ok("no rows is null; a cell with no completed missions is still a cell", A.chooseCell([]) === null && A.chooseCell(row(a(20, 60), 3, 0, 0)) === a(20, 60));
ok("a fewer-collisions cell does not beat one with more completed missions", A.chooseCell([...row(a(10, 30), 5, 2, 0), ...row(a(20, 60), 5, 3, 2)]) === a(20, 60));

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
