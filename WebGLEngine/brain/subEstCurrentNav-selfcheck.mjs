// WebGLEngine/brain/subEstCurrentNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subEstCurrentNav-selfcheck.mjs      (about 30 s: the arm names, the estimator against hand-built measurements, the error's statistics, and a few dozen real flights)
//
// WHAT THIS HOLDS (the module is brain/subEstCurrentNav.mjs; the registration is "FOLLOW-UP 16 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS   the sensor error 0.07 m/s, its own stream, the 90 s that counts as late, the six arms, the designated one, the set of 60 seeds from 17,001
//   2  THE ARM NAMES   the two fixed names, est@W and est@Ww for a whole W of 1 or more; everything else is null
//   3  THE ESTIMATOR   the average of the last W measurements, zero-filled or warm, checked on hand-built lists: the ramp, the forgetting, the order, the empty list
//   4  THE ERROR       deterministic, its own stream, zero mean, the registered deviation (0.07 within 2 percent over 100,000 draws), independent axes
//   5  THE FLIGHTS     any and any+crab are flyCurrent's flights, the record's fields, the number of measurements, the error recomputed independently, the limits, six pinned flights
//
// SABOTAGE LOG (serial mutation pass of brain/subEstCurrentNav.mjs, one mutant per code line and operator, at most four of each operator on a line): 84 mutants (run serially in throwaway copies of the tree); 69 red on the first pass and 15 survivors, none closed
//   by a row, all declared. EQUIVALENT (9): `Math.max(1, ...)` as 2 in the measurement interval (a floor that never binds: 30 ticks); the plan made at t = 1 instead of 0 and the starting least clearance read at t = 1 (hard-current has only static
//   obstacles, so no time changes a gap); `<` as `<=` in the least clearance and in the collision test (equality with 0 of a float, never) and in the region's four bounds (equality with a float edge, never).
//   NOT REACHED, not equivalent (6): the sea floor 1000 as 1001 (no flight comes within a metre of it); `noRoute` in two operators (it is only recorded, and none of the scenarios flown has a start without a route); the region test's `||` turned
//   into `&&` in three places (a flight that leaves the region: no scenario of hard-current at the two strengths does, and flyEst takes no start of its own; the same test is flyCurrent's, whose own gate holds it).
//   A DISCLOSURE: one study mutant (below) made an injected-flight --write run write for real once into a throwaway copy of the tree; nothing was written to the real tree.
//   NOT CHECKED, said plainly: that the estimate helps the vessel (that is the study's test, T1 to T3); the module only holds that the estimate is the one registered and that the controls are the flights they must be.
"use strict";
import * as EC from "./subEstCurrentNav.mjs";
import * as C from "./subCurrentNav.mjs";
import * as NZ from "./subNoiseNav.mjs";
import * as ST from "./subTask.mjs";
import * as H from "./subHardNav.mjs";
import * as N from "./subFieldNav.mjs";
import * as AP from "./autopilotSub.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const pilot = (s, t, c) => AP.decide(s, t, c);
const key = (r) => `${r.status}/${r.ticks}/${Number(r.path).toFixed(6)}`;
const fl = (arm, k, seed, o) => EC.flyEst(pilot, seed, k, arm, o);
const msg = (f) => { try { f(); return ""; } catch (e) { return String(e.message); } };
const vec = (a, b) => near(a[0], b[0]) && near(a[1], b[1]);
console.log("subEstCurrentNav-selfcheck -- a current the vessel has to estimate\n");

console.log("1. THE CONSTANTS");
{
    ok("!! the sensor error is 0.07 m/s a axis, on a stream of its own (9000, not a ship's index), and the late measurements are those from 90 s", EC.SIGMA_V === 0.07 && EC.STREAM === 9000 && EC.LATE_S === 90);
    ok("!! six arms: any, any+crab, est@1, est@30, est@90, est@30w; the designated arm is est@30, the reference any and the ceiling any+crab", same(EC.EST_ARMS, ["any", "any+crab", "est@1", "est@30", "est@90", "est@30w"]) && Object.isFrozen(EC.EST_ARMS) && EC.DESIGNATED === "est@30" && EC.REFERENCE === "any" && EC.CEILING === "any+crab");
    ok("!! HELD16 is 60 seeds, 17001 to 17060, frozen; DEV is 1 to 30; the sets are the two", EC.HELD16.length === 60 && EC.HELD16[0] === 17001 && EC.HELD16[59] === 17060 && Object.isFrozen(EC.HELD16) && same(EC.SETS.dev, H.HARD_SETS.dev) && EC.SETS.held16 === EC.HELD16 && same(Object.keys(EC.SETS), ["dev", "held16"]) && Object.isFrozen(EC.SETS));
}

console.log("\n2. THE ARM NAMES");
{
    const t = [["any", "any", 0, false], ["any+crab", "told", 0, false], ["est@1", "est", 1, false], ["est@30", "est", 30, false], ["est@90", "est", 90, false], ["est@30w", "est", 30, true], ["est@7", "est", 7, false], ["est@120w", "est", 120, true]];
    ok("!! each name parses to its kind, window and warm flag", t.every(([n, k, w, wm]) => { const a = EC.parseArm(n); return a && a.kind === k && a.window === w && a.warm === wm; }), t.map(([n]) => n).join(" "));
    ok("!! a name that is none of them is null: a window of 0, a negative or fractional one, a leading zero, a missing one, a trailing character, a repeated w, other case, the margin arms of FOLLOW-UP 7, nothing, a number", ["est@0", "est@-1", "est@1.5", "est@030", "est@", "est@30x", "est@30ww", "Est@30", "est@30W", " est@30", "any+margin", "any+crab+margin", "est", "crab", ""].every((n) => EC.parseArm(n) === null) && EC.parseArm(undefined) === null && EC.parseArm(7) === null && EC.parseArm(null) === null);
    ok("!! all six registered arms parse", EC.EST_ARMS.every((n) => EC.parseArm(n) !== null));
}

console.log("\n3. THE ESTIMATOR");
{
    const c = [1, 2], k = (n) => Array.from({ length: n }, () => c);
    ok("!! no measurement yet: zero, zero-filled or warm", vec(EC.estimate([], 4, false), [0, 0]) && vec(EC.estimate([], 4, true), [0, 0]) && vec(EC.estimate([], 1, false), [0, 0]));
    ok("!! zero-filled in a constant current of (1, 2) with W = 4: k/4 of it after k measurements (the ramp), all of it from 4 on and after", [[1, 0.25], [2, 0.5], [3, 0.75], [4, 1], [5, 1], [9, 1]].every(([n, f]) => vec(EC.estimate(k(n), 4, false), [c[0] * f, c[1] * f])));
    ok("!! warm: all of the current after 1 measurement, 2, 3, 4 and after", [1, 2, 3, 4, 5, 9].every((n) => vec(EC.estimate(k(n), 4, true), c)));
    ok("!! W = 1 is the last measurement alone, zero-filled or warm", vec(EC.estimate([[5, 6], [7, 8]], 1, false), [7, 8]) && vec(EC.estimate([[5, 6], [7, 8]], 1, true), [7, 8]) && vec(EC.estimate([[5, 6]], 1, false), [5, 6]));
    ok("!! the window is the LAST W: of 5 measurements 1 to 5 on x, W = 3 averages 3, 4 and 5 (4), the first two have left; a window of 3 over 2 measurements zero-filled is their sum over 3, warm their mean", vec(EC.estimate([[1, 0], [2, 0], [3, 0], [4, 0], [5, 0]], 3, false), [4, 0]) && vec(EC.estimate([[1, 0], [2, 0], [3, 0], [4, 0], [5, 0]], 3, true), [4, 0]) && vec(EC.estimate([[3, 0], [6, 0]], 3, false), [3, 0]) && vec(EC.estimate([[3, 0], [6, 0]], 3, true), [4.5, 0]));
    ok("!! a measurement leaves the average exactly W measurements later: a lone 4 followed by W - 1 zeros is still in (1), followed by W zeros it is out (0)", vec(EC.estimate([[4, 0], [0, 0], [0, 0], [0, 0]], 4, false), [1, 0]) && vec(EC.estimate([[4, 0], [0, 0], [0, 0], [0, 0], [0, 0]], 4, false), [0, 0]));
    ok("!! the two axes are separate, and a negative component stays negative", vec(EC.estimate([[1, -3], [3, -5]], 2, false), [2, -4]));
}

console.log("\n4. THE ERROR");
{
    const a = EC.measure(5, 3, [0.4, -0.2]), b = EC.measure(5, 3, [0.4, -0.2]), n0 = NZ.observe(5, EC.STREAM, 3, [0.4, -0.2], EC.SIGMA_V);
    ok("!! a measurement is the current plus the error of NZ.observe on stream 9000 at 0.07: deterministic, the same for the same seed, index and current", same(a, b) && same(a, n0) && !same(a, [0.4, -0.2]));
    ok("!! a different index, a different seed gives a different error; the error does not depend on the current (the same error added to another current)", !same(EC.measure(5, 4, [0, 0]), EC.measure(5, 3, [0, 0])) && !same(EC.measure(6, 3, [0, 0]), EC.measure(5, 3, [0, 0])) && near(EC.measure(5, 3, [10, 20])[0] - 10, EC.measure(5, 3, [0, 0])[0]) && near(EC.measure(5, 3, [10, 20])[1] - 20, EC.measure(5, 3, [0, 0])[1]));
    const xs = [], ys = []; for (let j = 0; j < 100000; j++) { const z = EC.measure(1, j, [0, 0]); xs.push(z[0]); ys.push(z[1]); }
    const mean = (v) => v.reduce((p, q) => p + q, 0) / v.length, sd = (v) => Math.sqrt(v.reduce((p, q) => p + q * q, 0) / v.length - mean(v) ** 2), mx = mean(xs), my = mean(ys), cov = xs.reduce((p, q, i) => p + q * ys[i], 0) / xs.length - mx * my;
    ok("!! over 100,000 draws both axes have zero mean (within 0.002) and the registered deviation 0.07 (within 2 percent), and the axes are independent (correlation under 0.02)", Math.abs(mx) < 0.002 && Math.abs(my) < 0.002 && Math.abs(sd(xs) / 0.07 - 1) < 0.02 && Math.abs(sd(ys) / 0.07 - 1) < 0.02 && Math.abs(cov / (sd(xs) * sd(ys))) < 0.02, `sd ${sd(xs).toFixed(4)} ${sd(ys).toFixed(4)}`);
}

console.log("\n5. THE FLIGHTS");
{
    const t0 = Date.now(), bad = [];
    for (const k of Object.keys(C.STRENGTHS)) for (const seed of [1, 2, 3]) for (const arm of ["any", "any+crab"]) if (key(fl(arm, k, seed)) !== key(C.flyCurrent(pilot, seed, k, arm))) bad.push(`${arm} ${k} ${seed}`);
    ok("!! CONTROL: any and any+crab are flyCurrent's flights (status, ticks, path) at both strengths on three seeds", bad.length === 0, bad.join(", "));
    const e = fl("est@30", "x1.0", 1), a = fl("any", "x1.0", 1), t = fl("any+crab", "x1.0", 1), e1 = fl("est@1", "x1.5", 1);
    ok("!! the record is flyCurrent's plus the window, the warm flag, the number of measurements and the error's two medians; the arms that estimate nothing have no measurements and no error", e.window === 30 && e.warm === false && e.arm === "est@30" && e.strength === "x1.0" && e.kind === "hard-current" && "status" in e && "path" in e && "chord" in e && "noRoute" in e && a.window === 0 && a.measurements === 0 && a.errMed === null && a.errLate === null && t.measurements === 0 && t.errMed === null && fl("est@30w", "x1.0", 1, { seconds: 5 }).warm === true);
    ok("!! one measurement a second: the number of measurements is the whole seconds flown (ticks / 30 rounded down)", e.measurements === Math.floor(e.ticks / 30) && e1.measurements === Math.floor(e1.ticks / 30));
    ok("!! the estimating arms fly differently from each other and from the told arm (est@1 and est@30 and any+crab are three flights), and est@30 is not any", new Set([key(e), key(fl("est@1", "x1.0", 1)), key(t), key(a)]).size === 4);
    const sc = C.currentScenario(3, "x1.0"), mean = C.meanOf(sc), r = fl("est@30", "x1.0", 3, { seconds: 100 }), taken = [], errs = [], late = [];
    for (let j = 1; j <= 100; j++) { taken.push(EC.measure(3, taken.length, ST.currentAt(sc.current, j))); const es = EC.estimate(taken, 30, false), d = Math.hypot(es[0] - mean[0], es[1] - mean[1]); errs.push(d); if (j >= 90) late.push(d); }
    const med = (v) => { const s = v.slice().sort((p, q) => p - q); return s[Math.floor(0.5 * (s.length - 1))]; };
    ok("!! the error is the estimate's distance from the TRUE MEAN, taken after each measurement at the whole seconds: the median over all of them and over those from 90 s on, recomputed here from the estimator and the scenario (100 s flight)", r.ticks === 3000 && r.measurements === 100 && near(r.errMed, med(errs), 1e-6) && near(r.errLate, med(late), 1e-6), `${r.errMed} ${med(errs)} ${r.errLate} ${med(late)}`);
    const short = fl("est@30", "x1.0", 1, { seconds: 60 });
    ok("!! a flight shorter than 90 s has an error median but no late one", short.errMed !== null && short.errLate === null && short.measurements === 60);
    const z = fl("est@30", "x1.0", 1, { seconds: 0 }), to = fl("est@30", "x1.5", 1, { seconds: 2 });
    ok("!! a flight of no ticks flies nothing and measures nothing; a 2 s flight is a timeout of 60 ticks with 2 measurements", z.ticks === 0 && z.status === "timeout" && z.measurements === 0 && z.errMed === null && to.status === "timeout" && to.ticks === 60 && to.measurements === 2 && to.reached === false && to.t === null);
    const arr = fl("any+crab", "x1.5", 3);
    ok("!! a flight that arrives is reached with its time (the ticks over 30), a path and a chord that is the straight line", arr.reached === true && arr.status === "reached" && near(arr.t, arr.ticks / 30, 1e-9) && arr.path >= arr.chord && near(arr.chord, Math.hypot(C.currentScenario(3, "x1.5").goal.x - C.currentScenario(3, "x1.5").start.x, C.currentScenario(3, "x1.5").goal.y - C.currentScenario(3, "x1.5").start.y), 1e-9));
    ok("!! an unknown arm throws, naming it", /"nope"/.test(msg(() => fl("nope", "x1.0", 1))) && /"est@0"/.test(msg(() => fl("est@0", "x1.0", 1))) && /"any\+margin"/.test(msg(() => fl("any+margin", "x1.0", 1))));
    const pins = [["est@30", "x1.0", 1, "reached", 5855, 367.44001, 10.794035, 195, 0.08024, 0.068157], ["est@30", "x1.5", 3, "reached", 3182, 394.354174, 6.129273, 106, 0.041847, 0.035608], ["est@1", "x1.5", 1, "timeout", 7800, 337.633481, 9.41925, 260, 0.425746, 0.410568], ["est@90", "x1.0", 3, "reached", 3243, 390.909193, 7.079864, 108, 0.502802, 0.012093], ["est@30w", "x1.5", 2, "timeout", 7800, 406.24895, 11.494918, 260, 0.114391, 0.109087], ["any+crab", "x1.5", 3, "reached", 2920, 382.444349, 12.322991, 0, null, null]];
    ok("!! REGRESSION PIN: six flights are these flights (status, ticks, path and least clearance to a micrometre, measurements, the two error medians to a micrometre a second): the registered behaviour of the estimating arms, frozen", pins.every(([arm, k, seed, st, tk, pa, mc, ms, em, el]) => { const x = fl(arm, k, seed); return x.status === st && x.ticks === tk && near(x.path, pa, 1e-6) && near(x.minClearance, mc, 1e-6) && x.measurements === ms && (em === null ? x.errMed === null : near(x.errMed, em, 1e-6)) && (el === null ? x.errLate === null : near(x.errLate, el, 1e-6)); }));
    console.log(`  ----  flights took ${Date.now() - t0} ms`);
}

console.log(`\nsubEstCurrentNav-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILURE(S)"}`);
process.exit(fails === 0 ? 0 : 1);
