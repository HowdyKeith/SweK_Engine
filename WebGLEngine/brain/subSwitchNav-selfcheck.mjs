// WebGLEngine/brain/subSwitchNav-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subSwitchNav-selfcheck.mjs      (about 40 s: arithmetic, the detector against hand-built tracks, and a few dozen real flights)
//
// THE MODULE OF A BELIEF THAT FOLLOWS THE SHIP'S BEHAVIOUR (brain/subSwitchNav.mjs), held to its word before any seed of HELD15 is flown ("FOLLOW-UP 15" in brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS   the detector's numbers (3.72 sigma, two in a row, a floor of 1e-6 m, the oracle's and the scoring's 5 m), the four behaviours, the eight arms and their order, the designated arm, the sets
//   2  THE DETECTOR    the threshold, one step (a strict test, a run of two, a reset, a flag for good, the input untouched), the false-alarm rate on a ship that keeps its schedule, a hand-built stopping track flagged at 9 s
//   3  THE SCORING     a flag is false when the ship had not left its schedule by 5 m, the delay from that departure, every case of the table
//   4  THE WORLDS      react-mixed: the even ships wait for the vessel, the odd ones hold course; the others unchanged
//   5  THE ARMS        the names that parse (kf@s, switch@s and oracle@s for any s of 0 or more) and the ones that do not
//   6  THE FLIGHTS     the controls (the old arms are subNoiseNav's flights; in react-none the noiseless switch and the oracle are the nominal arm's, which are flyHard's), the record, the arms that do not detect flag nothing,
//                      the oracle's delay is zero, the mixed world deviates only its even ships, a 2 s limit, the replan count, a collision's struck obstacle, five flights pinned
//
// SABOTAGE LOG (serial mutation pass of brain/subSwitchNav.mjs, one mutant per code line and operator, at most four of each operator on a line): 169 mutants (the pass was killed three times by container restarts and
//   resumed from a per-mutant checkpoint file; the results are those of the resumed, complete run, in throwaway copies of the tree); 144 red on the first pass and 25 survivors. 4 CLOSED by rows added after the pass
//   (re-run: red): the median's comparator `p - q` as `p + q` (the median row), the starting least clearance read at 1 s instead of 0 (the no-tick flight), and the region's x test with `||` turned to `&&` in two places
//   (the four edge flights: a vessel that crosses the west, east, south and north edge has left). `median` is exported for that row. 21 LEFT, said plainly:
//   EQUIVALENT (11): `Math.max(1, ...)` as 2 in the replan interval and in the observation interval (both are floors that never bind: 90 and 30 ticks); the clock and the tick started at 1 (both rewritten at the top of the
//   first pass of the loop); the replan guard `i > 1` for `i > 0` (an interval of 90 ticks has no multiple at 1); `>` as `>=` on the true departure and on the oracle's 5 m (equality of a float distance with 5, never);
//   `<` as `<=` in the least clearance and in the collision test and in the search for the struck obstacle (equality with 0 of a float, never) and in the region's four bounds (equality with a float edge, never).
//   NOT REACHED, not equivalent (10): the sea floor 1000 as 1001 (no flight comes within a metre of it); the detector's run starting at 1 (it needs a single exceedance at the very first observation: 1 in a thousand ships by
//   design of the 3.72 sigma line, and no scenario of the gate has one); `noRoute` (three mutants: it is only recorded, and none of 40 scenarios has a start without a route); the vertical coordinate read as `pos[3]` and the
//   struck-obstacle search with `< 1` (the first needs an obstacle with a keel above the vessel, the second two obstacles of different kinds within a metre; the hard-traffic scenes have neither).
//   NOT CHECKED, said plainly: that the switch helps the planner (that is the study's test, S1 to S4); the module only holds that each belief is the one registered and that the controls are the flights they must be.
"use strict";
import * as SW from "./subSwitchNav.mjs";
import * as NZ from "./subNoiseNav.mjs";
import * as R from "./subReactNav.mjs";
import * as H from "./subHardNav.mjs";
import * as N from "./subFieldNav.mjs";
import * as AP from "./autopilotSub.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const pilot = (s, t, c) => AP.decide(s, t, c);
const key = (r) => `${r.status}/${r.ticks}/${Number(r.path).toFixed(6)}`;
const msg = (f) => { try { f(); return ""; } catch (e) { return String(e.message); } };
const fl = (arm, seed, b, o) => SW.flySwitch(pilot, H.hardScenario(seed, "hard-traffic"), arm, b, o);
console.log("subSwitchNav-selfcheck -- a belief that follows the ship's behaviour\n");

console.log("1. THE CONSTANTS");
{
    ok("!! the detector: 3.72 sigma (the square root of the chi-squared 99.9th percentile 13.8), two in a row, a floor of 1e-6 m, the oracle at 5 m and the false-flag scoring at 5 m", SW.DETECT_C === 3.72 && SW.DETECT_M === 2 && SW.THRESHOLD_FLOOR === 1e-6 && SW.ORACLE_M === 5 && SW.FALSE_M === 5 && near(SW.DETECT_C, Math.sqrt(13.8), 0.01));
    ok("!! the four behaviours: subReactNav's three, then react-mixed, frozen", same(SW.BEHAVIOURS, ["react-none", "react-turn", "react-stop", "react-mixed"]) && Object.isFrozen(SW.BEHAVIOURS) && same(SW.BEHAVIOURS.slice(0, 3), R.BEHAVIOURS));
    ok("!! the eight arms, in order, frozen; the designated arm is switch@3; the three belief names are subNoiseNav's", same(SW.SWITCH_ARMS, ["any+replan", "any+predict+edge+yield", "est+predict+edge+yield", "kf@3", "switch@1.5", "switch@3", "switch@6", "oracle@3"]) && Object.isFrozen(SW.SWITCH_ARMS) && SW.DESIGNATED === "switch@3" && SW.NOMINAL === NZ.NOMINAL && SW.EXACT === NZ.EXACT && SW.REFERENCE === NZ.REFERENCE);
    ok("!! HELD15 is seeds 16,001 to 16,060 (60) and the sets are dev (subHardNav's) and held15", SW.HELD15.length === 60 && SW.HELD15[0] === 16001 && SW.HELD15[59] === 16060 && SW.SETS.dev === H.HARD_SETS.dev && SW.SETS.held15 === SW.HELD15 && Object.isFrozen(SW.HELD15));
    ok("!! no seed of HELD15 is one of the sets already read (subReactNav's HELD6, subNoiseNav's HELD14, subHardNav's dev and held4)", !SW.HELD15.some((s) => R.HELD6.includes(s) || NZ.HELD14.includes(s) || H.HARD_SETS.dev.includes(s) || H.HARD_SETS.held4.includes(s)) && SW.HELD15.every((s) => s > 16000));
}

console.log("\n2. THE DETECTOR");
{
    ok("!! the threshold is 3.72 sigma, and never below the floor (sigma 0 and a sigma too small to matter): 3 -> 11.16, 1.5 -> 5.58, 6 -> 22.32, 0 -> 1e-6, 1e-9 -> 1e-6", near(SW.threshold(3), 11.16) && near(SW.threshold(1.5), 5.58) && near(SW.threshold(6), 22.32) && SW.threshold(0) === 1e-6 && SW.threshold(1e-9) === 1e-6 && near(SW.threshold(0.5), 1.86));
    const s0 = Object.freeze({ run: 0, flagged: false }), thr = SW.threshold(3);
    const a = SW.detectStep(s0, thr + 0.01, 3), b = SW.detectStep(a, thr + 0.01, 3), c = SW.detectStep(a, 0, 3), d = SW.detectStep(b, 0, 3);
    ok("!! one exceedance is a run of one and no flag; two in a row flag; a quiet observation resets the run to zero; a flagged ship stays flagged whatever follows", same(a, { run: 1, flagged: false }) && same(b, { run: 2, flagged: true }) && same(c, { run: 0, flagged: false }) && same(d, b) && d.flagged === true);
    ok("!! the test is strict: a residual exactly at the threshold is not an exceedance (a run of 0) and one a hair over it is; the input state is not changed", same(SW.detectStep(s0, thr, 3), { run: 0, flagged: false }) && SW.detectStep(s0, thr + 1e-9, 3).run === 1 && same(s0, { run: 0, flagged: false }) && same(SW.detectStep({ run: 1, flagged: false }, thr, 3), { run: 0, flagged: false }));
    ok("!! with sigma 0 the floor is the threshold: 1e-7 is quiet and 2e-6 twice in a row flags", same(SW.detectStep(s0, 1e-7, 0), { run: 0, flagged: false }) && SW.detectStep(SW.detectStep(s0, 2e-6, 0), 2e-6, 0).flagged === true);
    // a ship that keeps its schedule: the residual is the noise alone; its length squared over sigma squared is chi-squared with two degrees of freedom, exceeding 13.8 about 0.1 percent of the time
    const N = 100000, sigma = 3; let exceed = 0, flags = 0, st = { run: 0, flagged: false };
    for (let j = 0; j < N; j++) { const d = Math.hypot(sigma * NZ.gauss(16001, 0, j, 0), sigma * NZ.gauss(16001, 0, j, 1)); if (d > SW.threshold(sigma)) exceed++; st = SW.detectStep(st, d, sigma); if (st.flagged) { flags++; st = { run: 0, flagged: false }; } }
    ok("!! on 100,000 observations of a ship that keeps its schedule at sigma 3 a residual exceeds the threshold on about 0.1 percent (60 to 140 of them) and two in a row almost never (at most 3 flags)", exceed >= 60 && exceed <= 140 && flags <= 3, `${exceed} exceedances, ${flags} flags`);
    // a ship that stops: speed 2 m/s on its schedule, the reaction starts at t = 0 and it brakes at 0.5 m/s squared to a halt at 4 m after 4 s; the deviation from the schedule is 0.25 t squared to t = 4 and 2 t - 4 after
    const dev = (t) => (t <= 4 ? 0.25 * t * t : 2 * t - 4); let g = { run: 0, flagged: false }, at = null;
    for (let t = 1; t <= 20 && at === null; t++) { g = SW.detectStep(g, dev(t), 3); if (g.flagged) at = t; }
    ok("!! a hand-built stopping ship (deviation 0.25 t squared to 4 s, then 2 t - 4: 12 m at 8 s, 14 m at 9 s) is flagged at 9 s, the second observation over 11.16 m", at === 9 && dev(7) < 11.16 && dev(8) > 11.16, `flagged at ${at} s`);
}

console.log("\n3. THE SCORING");
{
    const f = (flagged, flagAt, devAt) => SW.scoreFlag({ flagged, flagAt, devAt });
    ok("!! a ship that was not flagged scores nothing: no false flag, no delay", same(f(false, null, null), { falseFlag: false, delay: null }) && same(f(false, null, 7), { falseFlag: false, delay: null }));
    ok("!! a flag on a ship that had not left its schedule is FALSE and has no delay: it never did (devAt null) or it did only later", same(f(true, 9, null), { falseFlag: true, delay: null }) && same(f(true, 9, 10), { falseFlag: true, delay: null }));
    ok("!! a flag at the very observation the ship left its schedule is true with a delay of 0; a later flag has the seconds between", same(f(true, 9, 9), { falseFlag: false, delay: 0 }) && same(f(true, 9, 4), { falseFlag: false, delay: 5 }) && same(f(true, 12.5, 4), { falseFlag: false, delay: 8.5 }));
}

console.log("\n4. THE WORLDS");
{
    ok("!! react-mixed: the even ships (by their index among the scenario's ships) wait for the vessel, the odd ones hold course", [0, 2, 4, 6].every((k) => SW.shipBehaviour("react-mixed", k) === "react-stop") && [1, 3, 5, 7].every((k) => SW.shipBehaviour("react-mixed", k) === "react-none"));
    ok("!! every other behaviour is every ship's own, whatever the index", ["react-none", "react-turn", "react-stop"].every((b) => [0, 1, 2, 3, 4].every((k) => SW.shipBehaviour(b, k) === b)));
    const rows = [1, 2, 3, 4, 5, 6].map((seed) => ({ seed, mixed: fl("oracle@3", seed, "react-mixed"), stop: fl("oracle@3", seed, "react-stop"), none: fl("oracle@3", seed, "react-none") }));
    ok("!! in the mixed world only the even ships can leave their schedule: at most ceil(ships / 2) of them in each of six scenarios, none in react-none, and some scenario where react-stop moves more than half of its ships", rows.every((r) => r.mixed.deviated <= Math.ceil(r.mixed.ships / 2) && r.none.deviated === 0) && rows.some((r) => r.stop.deviated > Math.ceil(r.stop.ships / 2)), rows.map((r) => `${r.seed}: ${r.mixed.deviated}/${r.stop.deviated} of ${r.mixed.ships}`).join(" "));
}

console.log("\n5. THE ARMS");
{
    const t = [["any+replan", "replan", 0], ["any+predict+edge+yield", "nominal", 0], ["est+predict+edge+yield", "exact", 0], ["kf@3", "kf", 3], ["switch@3", "switch", 3], ["switch@1.5", "switch", 1.5], ["switch@0", "switch", 0], ["oracle@3", "oracle", 3], ["oracle@0.25", "oracle", 0.25]];
    ok("!! each name parses to its kind and sigma: the three fixed ones, kf@s, switch@s and oracle@s, any s of 0 or more", t.every(([n, k, s]) => { const a = SW.parseArm(n); return a && a.kind === k && a.sigma === s; }), t.map(([n]) => n).join(" "));
    ok("!! a name that is none of them is null: an unknown kind (diff and replan with a sigma are subNoiseNav's, not this module's), a missing or negative or malformed sigma, a trailing character", ["diff@3", "replan@3", "switch@", "switch@-1", "oracle@3x", "switch", "oracle", "Switch@3", " switch@3", "foo", ""].every((n) => SW.parseArm(n) === null) && SW.parseArm(undefined) === null && SW.parseArm(7) === null);
    ok("!! every one of the eight registered arms parses", SW.SWITCH_ARMS.every((n) => SW.parseArm(n) !== null));
}

console.log("\n6. THE FLIGHTS");
{
    const t0 = Date.now(), bad = [];
    for (const seed of [1, 2]) for (const b of R.BEHAVIOURS) for (const arm of ["kf@3", SW.EXACT, SW.NOMINAL, SW.REFERENCE]) {
        const sc = H.hardScenario(seed, "hard-traffic"); if (key(SW.flySwitch(pilot, sc, arm, b)) !== key(NZ.flyNoise(pilot, sc, arm, b))) bad.push(`${arm} ${b} ${seed}`);
    }
    ok("!! CONTROL: kf@3, exact, the nominal arm and any+replan are subNoiseNav's flights (status, ticks, path) in the three old behaviours on two scenarios", bad.length === 0, bad.join(", "));
    const bad2 = [];
    for (const seed of [1, 2, 3]) {
        const sc = H.hardScenario(seed, "hard-traffic"), nom = SW.flySwitch(pilot, sc, SW.NOMINAL, "react-none"), hh = H.flyHard(pilot, sc, SW.NOMINAL);
        if (key(nom) !== key(hh)) bad2.push(`nominal vs flyHard ${seed}`);
        for (const a of ["switch@0", "oracle@3", "switch@3"]) { const r = SW.flySwitch(pilot, sc, a, "react-none"); if (key(r) !== key(nom) || r.flagged !== 0) bad2.push(`${a} ${seed}`); }
    }
    ok("!! CONTROL: in react-none the noiseless switch, the oracle and switch@3 itself (nothing to flag where the schedule is true) fly the nominal arm's flights, which are flyHard's, and flag no ship (three scenarios)", bad2.length === 0, bad2.join(", "));
    const a = fl("switch@3", 3, "react-stop"), o = fl("oracle@3", 3, "react-stop"), n = fl(SW.NOMINAL, 3, "react-stop"), k = fl("kf@3", 3, "react-stop");
    ok("!! the record is subNoiseNav's plus the ships, the flags, the false flags, the ships that truly left and the delay; switch@3 on scenario 3 in react-stop flags 2 of 2 ships, none falsely, with a delay of 5.5 s", a.sigma === 3 && a.filter === "switch" && a.ships === 2 && a.flagged === 2 && a.falseFlags === 0 && a.deviated === 2 && a.delay === 5.5 && a.behaviour === "react-stop" && "status" in a && "ticks" in a && "path" in a && "minClearance" in a && "replans" in a);
    ok("!! the arms that do not detect flag nothing and have no delay (the nominal arm, kf@3 and the replan), yet still count the ships that truly left their schedule", [n, k].every((r) => r.flagged === 0 && r.falseFlags === 0 && r.delay === null) && n.deviated === 2 && k.deviated === 2 && n.ships === 2);
    ok("!! the oracle flags a ship at the first observation at which it is more than 5 m from its schedule: delay 0, the same ships deviated and flagged, and it flies a different flight from the switch", o.delay === 0 && o.flagged === o.deviated && o.falseFlags === 0 && key(o) !== key(a));
    const sw = [1, 2, 3, 4, 5, 6].map((seed) => ({ s: fl("switch@3", seed, "react-turn"), o: fl("oracle@3", seed, "react-turn") }));
    ok("!! the switch's delay is never below the oracle's (it needs two exceedances) and where both have one it is longer in at least half of six scenarios; neither flags a ship falsely", sw.every((x) => x.s.falseFlags === 0 && x.o.falseFlags === 0 && (x.s.delay === null || x.o.delay === null || x.s.delay >= x.o.delay)) && sw.filter((x) => x.s.delay !== null && x.o.delay !== null && x.s.delay > x.o.delay).length >= 3, sw.map((x) => `${x.s.delay}/${x.o.delay}`).join(" "));
    const to = fl("switch@3", 1, "react-turn", { seconds: 2 });
    ok("!! a flight with a 2 s limit ends in a timeout after exactly 60 ticks, no replan and no flag", to.status === "timeout" && to.ticks === 60 && to.replans === 0 && to.reached === false && to.t === null && to.flagged === 0);
    const many = [fl("switch@3", 3, "react-stop"), fl("oracle@3", 3, "react-stop"), fl("switch@3", 2, "react-turn"), fl("switch@6", 5, "react-stop"), fl(SW.NOMINAL, 1, "react-none"), fl("switch@3", 4, "react-mixed")];
    ok("!! the replans are the multiples of 90 ticks (3 s) the flight lived through, none at tick 0: floor((ticks - 1) / 90), on six flights of four arms", many.every((r) => r.replans === Math.floor((r.ticks - 1) / 90)), many.map((r) => `${r.replans}/${r.ticks}`).join(" "));
    const arr = fl("kf@3", 1, "react-turn"), shp = fl(SW.REFERENCE, 1, "react-none"), brg = fl(SW.NOMINAL, 1, "react-none");
    const chord = (s) => { const x = H.hardScenario(s, "hard-traffic"); return Math.hypot(x.goal.x - x.start.x, x.goal.y - x.start.y); };
    ok("!! a flight that arrives is reached with its time and no struck obstacle, a flight that collides is not reached and names what it struck (a ship, or a berg), and the record's chord is the straight line from the start to the goal", arr.reached === true && arr.t > 0 && arr.hit === null && shp.status === "collided" && shp.hit === "ship" && shp.reached === false && shp.t === null && brg.hit === "berg" && near(arr.chord, chord(1)));
    ok("!! the median (of the delays of a flight) is the middle of the sorted values, the mean of the two middle ones for an even count, null for none: [3, 1, 2] -> 2, [4, 1, 3, 2] -> 2.5, [9, 7] -> 8, [5] -> 5, [] -> null", SW.median([3, 1, 2]) === 2 && SW.median([4, 1, 3, 2]) === 2.5 && SW.median([9, 7]) === 8 && SW.median([5]) === 5 && SW.median([]) === null && SW.median([10, 2, 33, 4, 1]) === 4);
    const z0 = fl("switch@3", 1, "react-stop", { seconds: 0 }), sc3 = H.hardScenario(1, "hard-traffic");
    ok("!! a flight of no ticks has the clearance of the start at t = 0 (every obstacle at its own place at time 0, not at 1 s) as its least clearance, and flies nothing", z0.ticks === 0 && z0.status === "timeout" && near(z0.minClearance, sc3.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, sc3.start.x, sc3.start.y, sc3.start.depth, 0)), Infinity)) && z0.minClearance !== sc3.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, sc3.start.x, sc3.start.y, sc3.start.depth, 1)), Infinity));
    const edge = (side) => { const sc = H.hardScenario(3, "hard-traffic"), st = { ...sc.start }; if (side === "west") { st.x = N.REGION.x0 + 1; st.heading = Math.PI; } else if (side === "east") { st.x = N.REGION.x1 - 1; st.heading = 0; } else if (side === "south") { st.y = N.REGION.y0 + 1; st.heading = Math.PI / 2; } else { st.y = N.REGION.y1 - 1; st.heading = -Math.PI / 2; } return SW.flySwitch(pilot, { ...sc, start: st, obstacles: [] }, SW.NOMINAL, "react-none", { seconds: 60 }); };   // the heading is measured so that +pi/2 points to -y
    const ed = ["west", "east", "south", "north"].map(edge);
    ok("!! a vessel that crosses any of the four edges of the region has left (status left): west, east, south and north, each started 1 m inside the edge, heading out, with nothing else in the water", ed.every((r) => r.status === "left"), ed.map((r) => r.status).join(" "));
    const pins = [["switch@3", 3, "react-stop", "reached", 4653, 393.375785, 2.745273, 51, 2, 2, 0, 2, 5.5], ["switch@3", 2, "react-turn", "collided", 6532, 490.205853, -0.021363, 72, 4, 3, 0, 3, 11], ["switch@3", 4, "react-mixed", "reached", 3891, 380.027469, 11.34483, 43, 2, 0, 0, 0, null], ["oracle@3", 3, "react-stop", "reached", 4295, 396.284419, 25.13215, 47, 2, 2, 0, 2, 0], ["switch@6", 5, "react-stop", "reached", 6318, 502.946313, 8.424478, 70, 4, 2, 0, 2, 12], ["switch@1.5", 2, "react-mixed", "left", 3067, 232.582135, 4.914704, 34, 4, 1, 0, 1, 1]];
    ok("!! REGRESSION PIN: six flights are these flights (status, ticks, path and least clearance to a micrometre, replans, ships, flagged, false flags, ships that left, the delay): the registered behaviour of the switch and the oracle in three worlds, frozen", pins.every(([arm, seed, b, st, tk, pa, mc, rp, sh, fg, ff, dv, dl]) => { const r = fl(arm, seed, b); return r.status === st && r.ticks === tk && near(r.path, pa, 1e-6) && near(r.minClearance, mc, 1e-6) && r.replans === rp && r.ships === sh && r.flagged === fg && r.falseFlags === ff && r.deviated === dv && r.delay === dl; }));
    ok("!! a flight twice is the same flight, flags included (no clock, no Math.random)", same(fl("switch@3", 2, "react-turn"), fl("switch@3", 2, "react-turn")) && same(fl("oracle@3", 3, "react-stop"), o));
    ok("!! an unknown arm or behaviour throws, naming it", /"nope"/.test(msg(() => fl("nope", 1, "react-stop"))) && /"switch@-1"/.test(msg(() => fl("switch@-1", 1, "react-stop"))) && /"react-nope"/.test(msg(() => fl("switch@3", 1, "react-nope"))) && /"diff@3"/.test(msg(() => fl("diff@3", 1, "react-stop"))));
    console.log(`  ----  flights took ${Date.now() - t0} ms`);
}

console.log(`\nsubSwitchNav-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILURE(S)"}`);
process.exit(fails === 0 ? 0 : 1);
