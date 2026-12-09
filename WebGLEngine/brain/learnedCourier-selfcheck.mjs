// WebGLEngine/brain/learnedCourier-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node brain/learnedCourier-selfcheck.mjs
//
// THE GATE OF brain/learnedCourier.mjs (round 11 of the submarine stations, brain/SUB_STATIONS_WIP.md section 27) and of breachCourierTask.run's `make`.
//   1  the ten features and the constants as registered; 2 the two units on hand-made ticks; 3 ALL-ZERO WEIGHTS ARE THE HELM AND DAMAGE CONTROL, flown through round 7's own loop; 4 the ES, pinned on a stub; 5 the frozen file; 6 round 15; 7 round 18; 8 round 24
// Flies no TRAIN, SELECTION or HELD seed of round 11 (its runs are round 7's DEV seeds).
// SABOTAGED -- 12 mutants of brain/learnedCourier.mjs and breachCourierTask.mjs, each alone in place and restored, EVERY ONE RED BY NAME (final pass): M01 the need by the straight line always | M02 the need not less the charge |
//   M03 a 10 s goal window | M04 a goal never noted | M05 charging counted as spent | M06 breached never latched | M07 DROP from the SURFACE weights | M08 the fitness without survival | M09 the seed 9010 |
//   M10 the choice by training fitness | M11 HELD from 205002 | M12 `make` ignored. M05 WENT 0 RED FIRST (no row had the battery rise); a fall then a charge is asked now.
// 2026-11-20 -- ROUND 15 (section 6): 9 mutants of learnedCourier.mjs, every one red by name (final pass): P01 the price at 2 a boat | P02 the time left from 600 s | P03 a lost boat free | P04 a kept boat +2 | P05 round 11's
//   fitness | P06 ES15 at 9009 | P07 24 generations | P08 HELD on round 11's | P09 no lostAt accepted; and round 15's verdict, 4 more, every one red: V01 the verdict on goals | V02 p 0.1 | V03 the value not computed | V04 the sides swapped. P05 WENT 0 RED FIRST (the row's 60 s run kept its boat, where the value IS the goals); a lost run (DEV 189001) is asked now.
//   AND A ROW OF MINE CLAIMED TOO MUCH: it said the stub ES's best climbs. A (mu, lambda) ES keeps no parents, and on this stub the best falls after generation 0; the claim is gone and the comment says why.
// 2026-11-25 -- ROUND 18 (section 7): 7 mutants of learnedCourier.mjs, every one red by name (final pass): R01 30 generations | R02 sigma halving every 7 | R03 the seed 9015 | R04 sigma0 1 | R05 16 TRAIN seeds |
//   R06 HELD on round 15's 211001 | R07 SELECTION on round 15's 210501.
// 2026-12-05 -- ROUND 24 (section 8): 9 mutants of learnedCourier.mjs, every one red by name (first pass): D01 the seed 9018 | D02 round 15's ES numbers | D03 the price not doubled (3 red) |
//   D04 the fitness at the mission's price | D05 the time left from 600 s (2) | D06 a lost boat with no lostAt free | D07 TRAIN from 226002 | D08 HELD on round 18's | D09 SELECTION 226502.
// 2026-12-06 -- ROUND 26 (section 10): 9 mutants of learnedCourier.mjs's round-26 code, byte-safe worktree runner, this gate alone: S01 the seed 9025 1 | S02 HELD counting this tick too 1 | S03 HELD not reset when the
//   blow stops 1 | S04 HELD's weight ignored 1 | S05 HELD in minutes 2 | S06 the ballast flooded 1 | S07 BLOW's weights from DROP's 2 | S08 the held set overlapping round 25's 1 | S09 the fitness of round 25's
//   captain 0 FIRST (both of the row's thetas are valued the same by either captain); a theta that blows on every other tick (HELD's weight -60000) was added to the row, and S09 re-ran RED (1).
// 2026-12-05 -- ROUND 25 (section 9): 9 mutants of learnedCourier.mjs, every one red by name (first pass): B01 the seed 9018 | B02 BLOW from SURFACE's weights (2 red) | B03 the ballast flooded, not blown |
//   B04 the fitness at the doubled price | B05 nw ignored | B06 HELD from 229002 | B07 TRAIN on round 24's | B08 BLOW never counted | B09 the inner captain shown a changed weight.
"use strict";
import fs from "node:fs";
import * as L from "./learnedCourier.mjs";
import * as BC from "./breachCourierTask.mjs";
import * as SS from "./subStations.mjs";
import * as AS from "./autopilotSub.mjs";
import * as NT from "./needsTask.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";

let fails = 0, finished = false;
process.on("exit", () => { if (!finished) { console.log("  FAIL  !! THE GATE ENDED BEFORE IT FINISHED"); process.exitCode = 1; } });
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const sec = (t) => console.log("\n" + t);
const guarded = (name, f) => { try { f(); } catch (e) { ok(`${name} ran to the end`, false, "THREW " + String((e && e.stack) || e).split("\n").slice(0, 2).join(" | ").slice(0, 300)); } };
const throws = (f) => { try { f(); return null; } catch (e) { return String(e.message || e); } };
const J = JSON.stringify;
console.log("learnedCourier-selfcheck -- round 11: a learned captain on the breached courier\n");
const MODEL = NT.model(), FP = "-15.573321,-16.865171,-18.192908,-19.890771";   // the ES fingerprint, read off the stub at the registered seed
const ctxOf = ({ frac = 0.4, depth = 30, sn = { arrivals: 0, goal: { x: 100, y: 0 }, travel: 0 }, route = null } = {}) => ({ read: () => ({ cls: "battery", frac, depth, refills: true, refillDepth: 0.7, flood: 0, damage: 0 }), nav: { snapshot: () => sn, routeLength: () => route }, pos: () => [0, 0], model: MODEL });

sec("1. the features and the constants");
guarded("section 1", () => {
    const st = S.createState({ depth: 30, speed: 2, model: MODEL }); st.vel[2] = -0.2; st.tank = { ...(st.tank || {}), air: 3, airMax: 6, released: false };
    const c = L.learnedCourierCaptain(ctxOf({ frac: 0.4, depth: 30, route: 300 }), new Array(20).fill(0)); c(st, { depth: 20, heading: 0, speed: 2 });
    // need: prior 0.001 x 300 m (the route) x 1.5 + 0.05 = 0.50; less the charge 0.4 = 0.10
    ok("the ten features: charge 0.4, depth/60 0.5, vz -0.2, (depth - mission)/10 1, breached 0, air 3/6, dropped 0, the next leg's need by its PLANNED route less the charge (0.50 - 0.4), no goal just reached, a constant 1",
        J(c.features.map((v) => +v.toFixed(6))) === J([0.4, 0.5, -0.2, 1, 0, 0.5, 0, 0.1, 0, 1]), J(c.features));
    ok("the registered constants: 10 features, 20 weights; ES mu 4, lambda 8, sigma 0.5 halving every 7, 20 generations, seed 9009; TRAIN 201001-201016, SELECTION 201501-201516, HELD 205001-205096",
        L.NF === 10 && L.NW === 20 && J(L.ES) === '{"mu":4,"lambda":8,"sigma0":0.5,"halveEvery":7,"generations":20,"seed":9009}' && L.TRAIN_SET.length === 16 && L.TRAIN_SET[0] === 201001 && L.SELECTION_SET.length === 16 && L.SELECTION_SET[0] === 201501 &&
        L.HELD_SET.length === 96 && L.HELD_SET[0] === 205001 && L.HELD_SET[95] === 205096 && L.FEATURES.length === 10 && Object.isFrozen(L.ES));
    // a goal reached: the arrivals move, and for 5 s the feature reads 1
    let sn = { arrivals: 0, goal: { x: 100, y: 0 }, travel: 0 }; const ctx = { ...ctxOf(), nav: { snapshot: () => sn, routeLength: () => null } }, g = L.learnedCourierCaptain(ctx, new Array(20).fill(0)), mission = { depth: 30, heading: 0, speed: 2 }, s0 = S.createState({ depth: 30, speed: 2, model: MODEL });
    g(s0, mission); sn = { ...sn, arrivals: 1 }; g(s0, mission); const just = g.features[8];
    for (let i = 0; i < 160; i++) g(s0, mission); const after = g.features[8];
    ok("A GOAL JUST REACHED reads 1 when the arrivals move and for 5 s after, then 0 (161 ticks of 1/30 s later)", just === 1 && after === 0, J([just, after]));
    { let frac = 0.5; const sn2 = { arrivals: 0, goal: { x: 100, y: 0 }, travel: 100 }, cx = { ...ctxOf(), read: () => ({ cls: "battery", frac, depth: 30, refills: true, refillDepth: 0.7, flood: 0, damage: 0 }), nav: { snapshot: () => sn2, routeLength: () => null } };
      const k = L.learnedCourierCaptain(cx, new Array(20).fill(0)); k(s0, mission); frac = 0.4; k(s0, mission); frac = 0.6; k(s0, mission);
      // spent counts the FALL only (0.1, not the 0.2 charged back): need 0.1 / 100 m x 100 m x 1.5 + 0.05 = 0.20; less the charge 0.6 = -0.40
      ok("the need counts only what was SPENT: a fall of 0.1 then a charge of 0.2 prices a 100 m leg at 0.20 (the feature reads 0.20 - 0.6 = -0.40)", Math.abs(k.features[7] - (-0.4)) < 1e-9, String(k.features[7])); }
    ok("without a planned route the need falls back to the straight line (100 m: 0.20 - 0.4 = -0.20)", (() => { const h = L.learnedCourierCaptain(ctxOf({ route: null }), new Array(20).fill(0)); h(s0, mission); return Math.abs(h.features[7] - (-0.2)) < 1e-9; })());
});

guarded("section 1b", () => { ok("GOAL_WINDOW is the registered 5 s", L.GOAL_WINDOW === 5); });

sec("2. the two units on hand-made ticks");
guarded("section 2", () => {
    const st = S.createState({ depth: 30, speed: 2, model: MODEL }), mission = { depth: 30, heading: 0, speed: 2 }, th = (surf, drop) => { const t = new Array(20).fill(0); t[9] = surf; t[19] = drop; return t; };
    const a = L.learnedCourierCaptain(ctxOf(), th(1, -1)), ca = a(st, mission);
    ok("SURFACE that fires claims the surface at the energy priority ('learned'); DROP that does not, drops nothing", a.log.con === "learned" && a.log.flown.surface === true && ca.release === undefined && J(a.fired) === '{"surface":1,"drop":0}');
    const b = L.learnedCourierCaptain(ctxOf(), th(-1, 1)), cb = b(st, mission), gone = S.createState({ depth: 30, speed: 2, model: MODEL }); gone.tank = { ...(gone.tank || {}), released: true }; const cg = b(gone, mission);
    ok("DROP that fires releases the weight while it is aboard, and asks nothing once it has gone", cb.release === 1 && cg.release === undefined && b.fired.drop === 1);
    ok("a theta of the wrong length or with a NaN, or no context, is refused by name", /theta must be 20 finite numbers/.test(throws(() => L.learnedCourierCaptain(ctxOf(), [1])) || "") && /theta must be 20/.test(throws(() => L.learnedCourierCaptain(ctxOf(), new Array(20).fill(NaN))) || "") &&
        /a context \{ read, nav, pos \} is needed/.test(throws(() => L.learnedCourierCaptain({}, new Array(20).fill(0))) || ""));
    const latch = new Array(20).fill(0); latch[4] = 1; latch[9] = -0.5; const c = L.learnedCourierCaptain(ctxOf({ frac: 0.9 }), latch), sink = S.createState({ depth: 45, speed: 2, model: MODEL }); sink.vel[2] = -0.5;
    c(sink, mission); c(st, mission);
    ok("BREACHED latches: once damage control has acted, a SURFACE unit reading only 'breached' fires on a later calm tick", c.log.con === "learned" && c.features[4] === 1, J([c.log.con, c.features[4]]));
});

sec("3. all-zero weights are the helm and damage control, through round 7's own loop");
guarded("section 3", () => {
    // neither unit fires at zeros: the captain is the helm and damage control -- the same crew built by hand, flown through the same loop with `make`, on round 7's DEV seed 189008 (breached at 62 s)
    const z = L.runLearned(189008, new Array(20).fill(0), { seconds: 200 }), plain = BC.run(189008, "X", { seconds: 200, make: (ctx) => SS.captain({ helm: SS.helmOf(AS.pilot(), { model: ctx.model }), stations: [SS.damageStation()] }) });
    const strip = (r) => { const { crew, ...rest } = r; return rest; };
    ok("the whole run's record is the hand-built crew's (the goals, the status, the weight, the surface seconds), and it goes through round 7's loop", J(strip(z)) === J(strip(plain)) && z.crew === "LEARNED", J([strip(z), strip(plain)]).slice(0, 300));
    const up = new Array(20).fill(0); up[9] = 1; const u = L.runLearned(189008, up, { seconds: 200 });
    ok("...and a captain that is NOT all zeros flies its own run (surface always: a different record)", J(strip(u)) !== J(strip(z)));
    const f = L.fitness(new Array(20).fill(0), [189008], { seconds: 200 });
    ok("the fitness is goals + 2 x survived + 0.001 x the seconds lived (1,200 s for a run kept; the time of the loss for one lost)", Math.abs(f - (z.goals + (z.survived ? 2 + 0.001 * 1200 : 0.001 * (z.lostAt || 0)))) < 1e-9, String(f));
});

sec("4. the ES, pinned on a stub");
await (async () => {
    try {
        const target = Array.from({ length: 20 }, (_, i) => (i % 3) - 1), fit = async (th) => -th.reduce((a, w, i) => a + (w - target[i]) ** 2, 0);
        const a = await L.train({ seeds: [], es: { ...L.ES, generations: 14 }, fit }), b = await L.train({ seeds: [], es: { ...L.ES, generations: 14 }, fit });
        // NOT asserted: that the best climbs. A (mu, lambda) ES does not keep its parents, and on this 20-weight stub with lambda 8 the best FALLS after generation 0 and wanders (-11.7, -15.9, ... -17.2): a property of the
        //   registered method, said here rather than hidden by a stub picked to climb. The fingerprint row below pins the method exactly.
        ok("deterministic for its seed; mu parents, best first; sigma halves at generation 7", J(a.parents) === J(b.parents) && a.parents.length === 4 && a.parents.every((p, i) => i === 0 || p.fit <= a.parents[i - 1].fit) && a.history[6].sigma === 0.5 && a.history[7].sigma === 0.25);
        const fp = (await L.train({ seeds: [], es: { ...L.ES, generations: 3 }, fit })).parents.map((p) => p.fit.toFixed(6)).join(",");
        ok("THE ES AS REGISTERED, pinned: three generations on the stub from seed 9009", fp === FP, fp);
        const ch = await L.select([{ theta: target, fit: 0 }, { theta: new Array(20).fill(0), fit: 5 }], { seeds: [], fit });
        ok("the choice is the parent best on SELECTION, whatever its training fitness", J(ch.theta) === J(target));
    } catch (e) { ok("section 4 ran to the end", false, "THREW " + String(e && e.message)); }
})();

sec("5. the frozen file");
guarded("section 5", () => {
    const f = new URL("./learnedCourier.json", import.meta.url);
    if (!fs.existsSync(f)) { console.log("  NOT YET  brain/learnedCourier.json is written by the training (tools/ship/trainLearnedCourier.mjs --write) and committed before HELD is flown"); return; }
    const j = JSON.parse(fs.readFileSync(f, "utf8"));
    ok("the frozen captain is 20 finite weights, the registered ES and sets, its fitness and 20 generations of history", j.theta.length === 20 && j.theta.every(Number.isFinite) && J(j.es) === J(L.ES) && j.train === 16 && j.selection === 16 && j.history.length === 20 && Number.isFinite(j.selFit));
});

sec("6. ROUND 15 (section 31): the mission's price on a boat");
await (async () => {
    try {
        ok("THE PRICE AS REGISTERED: 2.42 goals per 1,200 s (COND on round 10's HELD runs), frozen", L.PRICE.goals === 2.42 && L.PRICE.seconds === 1200 && L.PRICE.rate === 2.42 / 1200 && Object.isFrozen(L.PRICE));
        const mv = L.missionValue;
        ok("the mission value: a kept boat is its goals; a boat lost at 600 s with 1 goal is 1 - 1.21; one lost at 1,200 s costs nothing more; one lost at 0 s costs the whole 2.42",
            mv({ goals: 3, survived: true, lostAt: null }) === 3 && Math.abs(mv({ goals: 1, survived: false, lostAt: 600 }) - (1 - 1.21)) < 1e-12 && mv({ goals: 2, survived: false, lostAt: 1200 }) === 2 && Math.abs(mv({ goals: 0, survived: false, lostAt: 0 }) + 2.42) < 1e-12);
        ok("a record that is not a run, or a lost run with no time, is refused by name", /^learnedCourier\.missionValue: a run record/.test(throws(() => mv({ goals: 1 })) || "") && /^learnedCourier\.missionValue: a lost run needs its lostAt/.test(throws(() => mv({ goals: 1, survived: false, lostAt: null })) || ""));
        const th = Array.from({ length: 20 }, (_, i) => ((i * 7) % 5 - 2) / 4), seed = BC.DEV_SET[0], r = L.runLearned(seed, th, { seconds: 60 });
        ok("round 15's fitness is the mission value of the learned captain's runs, summed (a DEV seed of round 7, 60 s)", L.fitnessPriced(th, [seed, seed], { seconds: 60 }) === 2 * mv(r), J({ goals: r.goals, survived: r.survived }));
        const z = new Array(20).fill(0), lost = L.runLearned(189001, z);
        ok("...and on a LOST run it is the price, not the goals: DEV 189001 with all-zero weights is lost at 781 s with 0 goals, worth 0 - 2.42 x 419 / 1,200", !lost.survived && lost.goals === 0 && Math.abs(L.fitnessPriced(z, [189001]) - mv(lost)) < 1e-12 && L.fitnessPriced(z, [189001]) < -0.8, J({ lostAt: lost.lostAt, value: mv(lost) }));
        ok("round 15's ES is round 11's with ONLY the seed changed, to 9015", J({ ...L.ES15, seed: 9009 }) === J(L.ES) && L.ES15.seed === 9015 && Object.isFrozen(L.ES15));
        const target = Array.from({ length: 20 }, (_, i) => (i % 3) - 1), fit = async (t) => -t.reduce((a, w, i) => a + (w - target[i]) ** 2, 0);
        const fp15 = (await L.train({ seeds: [], es: { ...L.ES15, generations: 3 }, fit })).parents.map((p) => p.fit.toFixed(6)).join(",");
        ok("...and it draws other children than round 11's (the stub's fingerprint at 9015 is not 9009's)", fp15 !== FP, fp15);
        ok("round 15's sets: TRAIN 210001-210016, SELECTION 210501-210516, HELD 211001-211096, disjoint from round 11's", L.R15_TRAIN_SET.length === 16 && L.R15_TRAIN_SET[0] === 210001 && L.R15_SELECTION_SET[15] === 210516 && L.R15_HELD_SET.length === 96 && L.R15_HELD_SET[0] === 211001 && !L.R15_HELD_SET.some((x) => L.HELD_SET.includes(x)));
        const run = (seed, goals, survived, lostAt = null) => ({ seed, goals, survived, lostAt });
        const C6 = [1, 2, 3, 4, 5, 6].map((i) => run(i, 2, true)), P6 = [1, 2, 3, 4, 5, 6].map((i) => run(i, 3, true));
        const v1 = L.verdict15({ PRICED: P6, COND: C6 });
        ok("THE VERDICT: PRICED with more mission value on 6 of 6 runs (p = 1/64) BEATS COND, and goals and survival are reported beside it", v1.verdict === "PRICED BEATS COND" && v1.goals === "PRICED BEATS COND" && v1.survival === "NO DIFFERENCE SHOWN" && v1.n === 6, J(v1.pairs.value));
        const P6b = [1, 2, 3, 4, 5, 6].map((i) => run(i, 3, false, 0));   // one more goal each, but every boat lost at 0 s: 3 - 2.42 = 0.58 < 2
        const v2 = L.verdict15({ PRICED: P6b, COND: C6 });
        ok("...the VALUE decides, not the goals: one goal more on every run but every boat lost at 0 s (worth 0.58 each against COND's 2) is COND BEATS PRICED, while PRICED still wins goals", v2.verdict === "COND BEATS PRICED" && v2.goals === "PRICED BEATS COND" && v2.survival === "COND BEATS PRICED", J(v2.means));
        const P4 = [1, 2, 3, 4, 5, 6].map((i) => run(i, i <= 4 ? 3 : 2, true));
        ok("...4 to 0 is p = 1/16 > 0.05: NO DIFFERENCE SHOWN; and runs on different seeds are refused", L.verdict15({ PRICED: P4, COND: C6 }).verdict === "NO DIFFERENCE SHOWN" && /not flown on the same seeds/.test(throws(() => L.verdict15({ PRICED: P6.slice(1), COND: C6 })) || ""));
        const f = new URL("./learnedCourierPriced.json", import.meta.url);
        if (!fs.existsSync(f)) { console.log("  NOT YET  brain/learnedCourierPriced.json is written by the training (tools/ship/trainLearnedCourier.mjs --round 15 --write) and committed before HELD is flown"); return; }
        const j = JSON.parse(fs.readFileSync(f, "utf8"));
        ok("the frozen PRICED captain is 20 finite weights, round 15's ES, price and sets, its fitness and 20 generations of history", j.round === 15 && j.theta.length === 20 && j.theta.every(Number.isFinite) && J(j.es) === J(L.ES15) && J(j.price) === J(L.PRICE) && j.train === 16 && j.selection === 16 && j.history.length === 20 && Number.isFinite(j.selFit));
    } catch (e) { ok("section 6 ran to the end", false, "THREW " + String(e && e.message)); }
})();

sec("7. ROUND 18 (section 35): round 15's learner and price with a bigger budget");
await (async () => {
    try {
        ok("round 18's ES is round 11's with 40 generations, sigma halving every 14, seed 9018 -- nothing else changed", J({ ...L.ES18, generations: 20, halveEvery: 7, seed: 9009 }) === J(L.ES) && L.ES18.generations === 40 && L.ES18.halveEvery === 14 && L.ES18.seed === 9018 && Object.isFrozen(L.ES18), J(L.ES18));
        const all = [L.TRAIN_SET, L.SELECTION_SET, L.HELD_SET, L.R15_TRAIN_SET, L.R15_SELECTION_SET, L.R15_HELD_SET];
        ok("round 18's sets: TRAIN 214001-214032 (32), SELECTION 214501-214516, HELD 215001-215096, each consecutive and disjoint from rounds 11 and 15",
            L.R18_TRAIN_SET.length === 32 && L.R18_TRAIN_SET[0] === 214001 && L.R18_TRAIN_SET[31] === 214032 && L.R18_SELECTION_SET.length === 16 && L.R18_SELECTION_SET[0] === 214501 && L.R18_SELECTION_SET[15] === 214516
            && L.R18_HELD_SET.length === 96 && L.R18_HELD_SET[0] === 215001 && L.R18_HELD_SET[95] === 215096 && [L.R18_TRAIN_SET, L.R18_SELECTION_SET, L.R18_HELD_SET].every((S) => S.every((x, i) => i === 0 || x === S[i - 1] + 1))
            && ![...L.R18_TRAIN_SET, ...L.R18_SELECTION_SET, ...L.R18_HELD_SET].some((x) => all.some((S) => S.includes(x))));
        const f = new URL("./learnedCourierBudget.json", import.meta.url);
        if (!fs.existsSync(f)) { console.log("  NOT YET  brain/learnedCourierBudget.json is written by the training (tools/ship/trainLearnedCourier.mjs --round 18 --write) and committed before HELD is flown"); return; }
        const j = JSON.parse(fs.readFileSync(f, "utf8"));
        ok("the frozen BUDGET captain is 20 finite weights, round 18's ES, round 15's price, 32 TRAIN and 16 SELECTION runs, its fitness and 40 generations of history",
            j.round === 18 && j.theta.length === 20 && j.theta.every(Number.isFinite) && J(j.es) === J(L.ES18) && J(j.price) === J(L.PRICE) && j.train === 32 && j.selection === 16 && j.history.length === 40 && Number.isFinite(j.selFit) && Number.isFinite(j.trainFit), J({ trainFit: j.trainFit, selFit: j.selFit }));
    } catch (e) { ok("section 7 ran to the end", false, "THREW " + String(e && e.message)); }
})();

sec("8. ROUND 24 (section 52): round 18's learner and ES numbers, a lost boat priced at TWICE the mission's rate in the training only");
await (async () => {
    try {
        ok("round 24's ES is round 18's with the seed 9024 -- nothing else changed", J({ ...L.ES24, seed: 9018 }) === J(L.ES18) && L.ES24.seed === 9024 && Object.isFrozen(L.ES24), J(L.ES24));
        ok("the training's price is twice the mission's (4.84 goals per 1,200 s), and the mission's own price is untouched", L.DEAR_PRICE.rate === 2 * L.PRICE.rate && L.DEAR_PRICE.goals === 4.84 && L.DEAR_PRICE.seconds === 1200 && L.PRICE.goals === 2.42 && Object.isFrozen(L.DEAR_PRICE), J(L.DEAR_PRICE));
        const lost = { goals: 3, survived: false, lostAt: 600 }, kept = { goals: 3, survived: true, lostAt: null };
        ok("the value at a price: a kept boat is its goals at any price; a boat lost at 600 s costs 600 s at the rate; at PRICE it is missionValue's own",
            L.missionValueAt(kept, L.DEAR_PRICE.rate) === 3 && Math.abs(L.missionValueAt(lost, L.DEAR_PRICE.rate) - (3 - 4.84 / 2)) < 1e-12 && L.missionValueAt(lost, L.PRICE.rate) === L.missionValue(lost)
            && /lostAt/.test(throws(() => L.missionValueAt({ goals: 1, survived: false }, 1)) || "") && /rate/.test(throws(() => L.missionValueAt(kept, NaN)) || ""), String(L.missionValueAt(lost, L.DEAR_PRICE.rate)));
        const z = new Array(L.NW).fill(0), r = L.runLearned(189001, z);
        ok("round 24's fitness is the value at the doubled price, summed -- on a run whose boat is lost (DEV 189001), so it is not round 15's", !r.survived && L.fitnessDear(z, [189001]) === L.missionValueAt(r, L.DEAR_PRICE.rate) && L.fitnessDear(z, [189001]) < L.fitnessPriced(z, [189001]), J({ lostAt: r.lostAt, goals: r.goals }));
        const all = [L.TRAIN_SET, L.SELECTION_SET, L.HELD_SET, L.R15_TRAIN_SET, L.R15_SELECTION_SET, L.R15_HELD_SET, L.R18_TRAIN_SET, L.R18_SELECTION_SET, L.R18_HELD_SET];
        ok("round 24's sets: TRAIN 226001-226032 (32), SELECTION 226501-226516, HELD 227001-227096, each consecutive and disjoint from rounds 11, 15 and 18",
            L.R24_TRAIN_SET.length === 32 && L.R24_TRAIN_SET[0] === 226001 && L.R24_TRAIN_SET[31] === 226032 && L.R24_SELECTION_SET.length === 16 && L.R24_SELECTION_SET[0] === 226501 && L.R24_SELECTION_SET[15] === 226516
            && L.R24_HELD_SET.length === 96 && L.R24_HELD_SET[0] === 227001 && L.R24_HELD_SET[95] === 227096 && [L.R24_TRAIN_SET, L.R24_SELECTION_SET, L.R24_HELD_SET].every((S) => S.every((x, i) => i === 0 || x === S[i - 1] + 1))
            && ![...L.R24_TRAIN_SET, ...L.R24_SELECTION_SET, ...L.R24_HELD_SET].some((x) => all.some((S) => S.includes(x))));
        const f = new URL("./learnedCourierDear.json", import.meta.url);
        if (!fs.existsSync(f)) { console.log("  NOT YET  brain/learnedCourierDear.json is written by the training (tools/ship/trainLearnedCourier.mjs --round 24 --write) and committed before HELD is flown"); return; }
        const j = JSON.parse(fs.readFileSync(f, "utf8"));
        ok("the frozen DEAR captain is 20 finite weights, round 24's ES, the doubled price with the mission's for the verdict, 32 TRAIN and 16 SELECTION runs, its fitness and 40 generations of history",
            j.round === 24 && j.theta.length === 20 && j.theta.every(Number.isFinite) && J(j.es) === J(L.ES24) && J(j.price) === J(L.DEAR_PRICE) && J(j.verdictPrice) === J(L.PRICE) && j.train === 32 && j.selection === 16 && j.history.length === 40 && Number.isFinite(j.selFit) && Number.isFinite(j.trainFit), J({ trainFit: j.trainFit, selFit: j.selFit }));
    } catch (e) { ok("section 8 ran to the end", false, "THREW " + String(e && e.message)); }
})();

sec("9. ROUND 25 (section 54): round 18's learner, price and ES numbers, with the blow as a third unit");
await (async () => {
    try {
        ok("round 25's ES is round 18's with the seed 9025 -- nothing else changed; the blow captain's theta is 30", J({ ...L.ES25, seed: 9018 }) === J(L.ES18) && L.ES25.seed === 9025 && Object.isFrozen(L.ES25) && L.NW3 === 30 && L.NW3 === 3 * L.NF, J(L.ES25));
        ok("the blow captain refuses a theta of 20 (round 18's) and a theta with a NaN", /30 finite/.test(throws(() => L.learnedBlowCaptain({ read: () => ({}), nav: {}, pos: () => [0, 0] }, new Array(20).fill(0))) || "") && /30 finite/.test(throws(() => L.learnedBlowCaptain({ read: () => ({}), nav: {}, pos: () => [0, 0] }, [...new Array(29).fill(0), NaN])) || ""));
        const z18 = new Array(L.NW).fill(0), z25 = new Array(L.NW3).fill(0), a = L.runLearned(189001, z18), b = L.runBlow(189001, z25);
        ok("!! ALL-ZERO WEIGHTS ARE ROUND 18'S ALL-ZERO CAPTAIN: on DEV 189001 the blow captain with BLOW silent flies the same run (goals, status, the moment it was lost, the time surfaced) and BLOW never fires", a.goals === b.goals && a.status === b.status && a.lostAt === b.lostAt && a.surfacedAfterBreachS === b.surfacedAfterBreachS && b.blowTicks === 0 && b.ticks > 0, J({ status: b.status, lostAt: b.lostAt, ticks: b.ticks }));
        const on = z25.slice(); on[L.NW + L.NF - 1] = 1;   // BLOW's bias: it fires on every tick
        const c = L.runBlow(189001, on);
        ok("!! BLOW FORCES THE BALLAST: with BLOW's bias weight 1 it fires on every tick flown, and the boat round 18's zero captain lost on 189001 is kept, surfaced far longer", c.blowTicks === c.ticks && c.ticks > 0 && c.survived && !a.survived && c.surfacedAfterBreachS > a.surfacedAfterBreachS + 60, J({ blowTicks: c.blowTicks, ticks: c.ticks, surfaced: c.surfacedAfterBreachS }));
        const sur = z25.slice(); sur[L.NF - 1] = 1;   // SURFACE's bias, BLOW silent: the first 20 weights reach round 18's captain unchanged
        const d = L.runBlow(189001, sur), e = L.runLearned(189001, sur.slice(0, L.NW));
        ok("...and the first 20 weights are round 18's captain's own: SURFACE's bias on, BLOW silent, flies round 18's run with the same 20", d.goals === e.goals && d.status === e.status && d.lostAt === e.lostAt && d.surfacedAfterBreachS === e.surfacedAfterBreachS && d.blowTicks === 0, J({ status: d.status, goals: d.goals }));
        ok("round 25's fitness is the mission value at the MISSION'S price of the blow captain's run, summed", L.fitnessBlow(z25, [189001]) === L.missionValue(b) && L.fitnessBlow(on, [189001]) === L.missionValue(c), String(L.fitnessBlow(z25, [189001])));
        const tr = await L.train({ seeds: [1], es: { ...L.ES25, generations: 1, lambda: 4, mu: 2 }, fit: async (th) => th.reduce((x, w) => x + w, 0), nw: L.NW3 });
        ok("the ES trains a theta of 30 when told nw (and 20, round 18's, when not)", tr.parents.every((p) => p.theta.length === 30) && (await L.train({ seeds: [1], es: { ...L.ES25, generations: 1, lambda: 4, mu: 2 }, fit: async () => 0 })).parents.every((p) => p.theta.length === 20));
        const all = [L.TRAIN_SET, L.SELECTION_SET, L.HELD_SET, L.R15_TRAIN_SET, L.R15_SELECTION_SET, L.R15_HELD_SET, L.R18_TRAIN_SET, L.R18_SELECTION_SET, L.R18_HELD_SET, L.R24_TRAIN_SET, L.R24_SELECTION_SET, L.R24_HELD_SET];
        ok("round 25's sets: TRAIN 228001-228032 (32), SELECTION 228501-228516, HELD 229001-229096, each consecutive and disjoint from rounds 11, 15, 18 and 24",
            L.R25_TRAIN_SET.length === 32 && L.R25_TRAIN_SET[0] === 228001 && L.R25_TRAIN_SET[31] === 228032 && L.R25_SELECTION_SET.length === 16 && L.R25_SELECTION_SET[0] === 228501 && L.R25_SELECTION_SET[15] === 228516
            && L.R25_HELD_SET.length === 96 && L.R25_HELD_SET[0] === 229001 && L.R25_HELD_SET[95] === 229096 && [L.R25_TRAIN_SET, L.R25_SELECTION_SET, L.R25_HELD_SET].every((S) => S.every((x, i) => i === 0 || x === S[i - 1] + 1))
            && ![...L.R25_TRAIN_SET, ...L.R25_SELECTION_SET, ...L.R25_HELD_SET].some((x) => all.some((S) => S.includes(x))));
        const f = new URL("./learnedCourierBlow.json", import.meta.url);
        if (!fs.existsSync(f)) { console.log("  NOT YET  brain/learnedCourierBlow.json is written by the training (tools/ship/trainLearnedCourier.mjs --round 25 --write) and committed before HELD is flown"); return; }
        const j = JSON.parse(fs.readFileSync(f, "utf8"));
        ok("the frozen BLOW captain is 30 finite weights in three units, round 25's ES, the mission's price, 32 TRAIN and 16 SELECTION runs, its fitness and 40 generations of history",
            j.round === 25 && j.theta.length === 30 && j.theta.every(Number.isFinite) && J(j.units) === J(["SURFACE", "DROP", "BLOW"]) && J(j.es) === J(L.ES25) && J(j.price) === J(L.PRICE) && j.verdictPrice === undefined && j.train === 32 && j.selection === 16 && j.history.length === 40 && Number.isFinite(j.selFit) && Number.isFinite(j.trainFit), J({ trainFit: j.trainFit, selFit: j.selFit }));
    } catch (e) { ok("section 9 ran to the end", false, "THREW " + String(e && e.message)); }
})();

sec("10. ROUND 26 (section 56): round 25's blow captain with BLOW told how long it has been held");
await (async () => {
    try {
        ok("round 26's ES is round 18's with the seed 9026; the blow-stop theta is 31 (20 + BLOW's 10 + HELD), HELD in units of 600 s, BLOW's features the ten then held/600", J({ ...L.ES26, seed: 9018 }) === J(L.ES18) && L.ES26.seed === 9026 && Object.isFrozen(L.ES26) && L.NW_STOP === 31 && L.HELD_SCALE_S === 600 && J(L.BLOW_STOP_FEATURES) === J([...L.FEATURES, "held/600"]));
        ok("the blow-stop captain refuses round 25's theta of 30 and a theta with a NaN", /31 finite/.test(throws(() => L.learnedBlowStopCaptain({ read: () => ({}), nav: {}, pos: () => [0, 0] }, new Array(30).fill(0))) || "") && /31 finite/.test(throws(() => L.learnedBlowStopCaptain({ read: () => ({}), nav: {}, pos: () => [0, 0] }, [...new Array(30).fill(0), NaN])) || ""));
        const z25 = new Array(L.NW3).fill(0), z26 = new Array(L.NW_STOP).fill(0);
        const on25 = z25.slice(); on25[L.NW + L.NF - 1] = 1; const on26 = z26.slice(); on26[L.NW + L.NF - 1] = 1;
        const a = L.runBlow(189001, on25), b = L.runBlowStop(189001, on26), a0 = L.runBlow(189001, z25), b0 = L.runBlowStop(189001, z26);
        ok("!! WITH HELD'S WEIGHT 0 IT IS ROUND 25'S CAPTAIN: on DEV 189001, BLOW's bias on (fires every tick) and all zeros, the same runs as round 25's (goals, status, lost at, surfaced), the same ticks blown", J([a.goals, a.status, a.lostAt, a.surfacedAfterBreachS, a.blowTicks]) === J([b.goals, b.status, b.lostAt, b.surfacedAfterBreachS, b.blowTicks]) && J([a0.goals, a0.status, a0.lostAt, a0.blowTicks]) === J([b0.goals, b0.status, b0.lostAt, b0.blowTicks]) && b.longestHold === b.ticks && b0.longestHold === 0, J({ blow: b.blowTicks, ticks: b.ticks }));
        const stop = on26.slice(); stop[L.NW_STOP - 1] = -60;   // 1 - 60 x held/600 > 0 while held < 10 s
        const c = L.runBlowStop(189001, stop);
        ok("!! HELD COUNTS THE SECONDS HELD AND CAN STOP THE BLOW: bias 1 and HELD's weight -60 hold it exactly 10 s (300 ticks) at a time, let go for one tick, and take it again", c.longestHold === 300 && c.blowTicks < c.ticks && c.blowTicks >= c.ticks - Math.ceil(c.ticks / 301) && c.blowTicks > 0, J({ longest: c.longestHold, blow: c.blowTicks, ticks: c.ticks }));
        const pos = on26.slice(); pos[L.NW + L.NF - 1] = -1; pos[L.NW_STOP - 1] = 1000;   // fires only once held: never starts
        const d = L.runBlowStop(189001, pos);
        ok("!! HELD IS 0 WHEN THE BLOW WAS NOT HELD ON THE TICK BEFORE: a BLOW that fires only when already held never starts", d.blowTicks === 0 && d.longestHold === 0);
        const sur = z26.slice(); sur[L.NF - 1] = 1; const e = L.runBlowStop(189001, sur), f = L.runLearned(189001, sur.slice(0, L.NW));
        ok("...and the first 20 weights are round 18's captain's own: SURFACE's bias on, BLOW silent, flies round 18's run", e.goals === f.goals && e.status === f.status && e.lostAt === f.lostAt && e.surfacedAfterBreachS === f.surfacedAfterBreachS && e.blowTicks === 0);
        const flick = on26.slice(); flick[L.NW_STOP - 1] = -60000;   // held for one tick at a time: blown on every other tick, which loses this boat where round 25's held blow keeps it
        const g = L.runBlowStop(189001, flick);
        ok("round 26's fitness is the mission value at the MISSION'S price of the blow-stop captain's run, summed -- and not round 25's captain's (a blow flicked on every other tick is valued below the held one)", L.fitnessBlowStop(z26, [189001]) === L.missionValue(b0) && L.fitnessBlowStop(stop, [189001]) === L.missionValue(c) && L.fitnessBlowStop(flick, [189001]) === L.missionValue(g) && L.missionValue(g) < L.missionValue(L.runBlow(189001, flick.slice(0, L.NW3))), String(L.missionValue(g)));
        const tr = await L.train({ seeds: [1], es: { ...L.ES26, generations: 1, lambda: 4, mu: 2 }, fit: async (th) => th.reduce((x, w) => x + w, 0), nw: L.NW_STOP });
        ok("the ES trains a theta of 31 when told nw", tr.parents.every((p) => p.theta.length === 31));
        const all = [L.TRAIN_SET, L.SELECTION_SET, L.HELD_SET, L.R15_TRAIN_SET, L.R15_SELECTION_SET, L.R15_HELD_SET, L.R18_TRAIN_SET, L.R18_SELECTION_SET, L.R18_HELD_SET, L.R24_TRAIN_SET, L.R24_SELECTION_SET, L.R24_HELD_SET, L.R25_TRAIN_SET, L.R25_SELECTION_SET, L.R25_HELD_SET];
        ok("round 26's sets: TRAIN 230001-230032, SELECTION 230501-230516, HELD 231001-231096, each consecutive and disjoint from rounds 11, 15, 18, 24 and 25",
            L.R26_TRAIN_SET.length === 32 && L.R26_TRAIN_SET[0] === 230001 && L.R26_TRAIN_SET[31] === 230032 && L.R26_SELECTION_SET.length === 16 && L.R26_SELECTION_SET[0] === 230501 && L.R26_SELECTION_SET[15] === 230516
            && L.R26_HELD_SET.length === 96 && L.R26_HELD_SET[0] === 231001 && L.R26_HELD_SET[95] === 231096 && [L.R26_TRAIN_SET, L.R26_SELECTION_SET, L.R26_HELD_SET].every((S) => S.every((x, i) => i === 0 || x === S[i - 1] + 1))
            && ![...L.R26_TRAIN_SET, ...L.R26_SELECTION_SET, ...L.R26_HELD_SET].some((x) => all.some((S) => S.includes(x))));
        const note = fs.readFileSync(new URL("./SUB_STATIONS_WIP.md", import.meta.url), "utf8").replace(/\s+/g, " ");
        ok("the registration (section 56) says the same: HELD for BLOW only, seed 9026, the sets, the five crews", /an eleventh feature, for the BLOW unit only: HELD, the seconds the blow has been held, \/ 600/.test(note) && /seed 9026/.test(note) && /TRAIN: 230001 to 230032\. SELECTION: 230501 to 230516\. HELD: 231001 to 231096\./.test(note) && /BLOW-STOP, COND, BLOW, BUDGET and HOLD-C on each HELD seed/.test(note));
        const fz = new URL("./learnedCourierBlowStop.json", import.meta.url);
        if (!fs.existsSync(fz)) { console.log("  NOT YET  brain/learnedCourierBlowStop.json is written by the training (tools/ship/trainLearnedCourier.mjs --round 26 --write) and committed before HELD is flown"); return; }
        const j = JSON.parse(fs.readFileSync(fz, "utf8"));
        ok("the frozen BLOW-STOP captain is 31 finite weights, round 26's ES, the mission's price, 32 TRAIN and 16 SELECTION runs, its fitness and 40 generations of history",
            j.round === 26 && j.theta.length === 31 && j.theta.every(Number.isFinite) && J(j.units) === J(["SURFACE", "DROP", "BLOW"]) && J(j.blowFeatures) === J(L.BLOW_STOP_FEATURES) && J(j.es) === J(L.ES26) && J(j.price) === J(L.PRICE) && j.train === 32 && j.selection === 16 && j.history.length === 40 && Number.isFinite(j.selFit) && Number.isFinite(j.trainFit), J({ trainFit: j.trainFit, selFit: j.selFit }));
    } catch (e) { ok("section 10 ran to the end", false, "THREW " + String(e && e.message)); }
})();

finished = true;
console.log(fails ? `\nlearnedCourier-selfcheck: ${fails} FAILED` : "\nlearnedCourier-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
