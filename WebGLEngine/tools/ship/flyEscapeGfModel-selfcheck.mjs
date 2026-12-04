// WebGLEngine/tools/ship/flyEscapeGfModel-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeGfModel-selfcheck.mjs      (a few seconds; IT NEVER RUNS THE ROUND -- before the verdict it scores flies only on its own few lives, reads no record of the round's, starts no process)
//
// THE GATE OF ESCAPE ROUND 14 (registered in brain/FLY_ESCAPE_GF_MODEL_WIP.md before tools/ship/flyEscapeGfModel.mjs and tools/ship/takeFlyEscapeGfModel.mjs existed): the published Giant Fiber model
// (Ache et al. 2019) as a hand-written escape fly, its threshold and tick length chosen on trial lives, tested once on fresh lives against the reflex and fleeing everything.
//
//   1  THE ROUND'S NUMBERS      the grid, the lives (disjoint from each other, the audit's and every trainer's), the words, alpha; the registration says the same
//   2  THE FLY                  its potential IS brain/flyGfLoomModel.mjs's on the same disk sampled at the tick; it reads the observation as registered; it jumps at the threshold and stays jumped
//   3  THE RECORDS              made here, returns planted: G1 and G2 each better, worse and not told, ties against the claim; the choice by rule; broken sets refused
//   4  THE COMMAND              run | read; before the verdict no round life is scored and no record read
// SABOTAGE LOG (2026-12-04) -- byte-safe runner, this gate alone, rows red: T1 the test lives the trial's 1 | T2 a threshold missing 1 | T4 the rate not over the tick 1 | T5 theta not halved 1 |
//   T6 no latch 1 | T7 the latch kept past the mover 1 | T8 W_i1 dropped 2 | T9 ties to the later point 1 | T10 G1 reversed 4 | T11 alpha 0.05 1 | T12 the choice unchecked 1 | T13 the test fly
//   order unchecked 1 | T14 the command chooses on TEST 1 | T15 the command overwrites 1 | T16 a round life scored before the verdict 2 | T17 an expectation moved 1 | T18 the tie order the other way 2 |
//   T3b LC4 read at i2's delay 1. FINDINGS: T4 and T5 first went 0 red -- the observation check fed one tick, when every component is still inside its delay and the potential is 0 both ways; it now
//   feeds four. T3 (LC4 at LPLC2's delay) went 0 red and was the wrong sabotage: d1 and d2 are both 19 ms as printed, so it changes nothing; T3b moves it to d4. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeGfModel.mjs";
import * as R3 from "./flyEscapeFresh.mjs";
import * as M from "../../brain/flyGfLoomModel.mjs";
import { RULES } from "../../brain/rl/escapeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), DEG = 180 / Math.PI;
const OWN = Object.freeze([123457, 123459, 123461]);   // the gate's own lives, none of the round's

console.log("flyEscapeGfModel-selfcheck -- escape round 14 (the published Giant Fiber model as a hand-written fly): the numbers, the fly, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the grid: thresholds 0.05 to 2.00 mV by 0.05 (40), ticks 5, 10, 20, 40, 80 ms; 200 points, the shorter tick first, then the lower threshold", C.VOLTS.length === 40 && C.VOLTS[0] === 0.05 && C.VOLTS.at(-1) === 2 && C.VOLTS.every((v, i) => Math.abs(v - 0.05 * (i + 1)) < 1e-12) &&
        J(C.TICKS) === J([0.005, 0.01, 0.02, 0.04, 0.08]) && C.GRID.length === 200 && C.GRID[0].tick === 0.005 && C.GRID[0].volts === 0.05 && C.GRID[1].volts === 0.1 && C.GRID[40].tick === 0.01);
    const all = new Set([...C.TRIAL, ...C.TEST]), audit = new Set(R3.AUDIT);
    ok("!! TRIAL 200 lives at 60000001 and TEST 400 at 70000001 (step 7919): disjoint, none the audit's, all above every trainer's episodes (below 32 million), none the gate's",
        C.TRIAL.length === 200 && C.TEST.length === 400 && C.TRIAL[0] === 60000001 && C.TEST[0] === 70000001 && C.TRIAL[1] - C.TRIAL[0] === 7919 && C.TEST[1] - C.TEST[0] === 7919 && all.size === 600 &&
        [...all].every((s) => !audit.has(s) && s > 32000000) && OWN.every((s) => !all.has(s)) && R3.AUDIT.length === 200);
    ok("!! the words, alpha 0.01, the results file", J(C.WORDS.G1) === J(["THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER THAN THE REFLEX", "THE PUBLISHED GIANT FIBER MODEL ESCAPES WORSE THAN THE REFLEX", "THE PUBLISHED GIANT FIBER MODEL CANNOT BE TOLD APART FROM THE REFLEX"]) &&
        J(C.WORDS.G2) === J(["THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER THAN FLEEING FROM EVERYTHING", "THE PUBLISHED GIANT FIBER MODEL ESCAPES WORSE THAN FLEEING FROM EVERYTHING", "THE PUBLISHED GIANT FIBER MODEL CANNOT BE TOLD APART FROM FLEEING FROM EVERYTHING"]) &&
        C.ALPHA === 0.01 && C.RESULTS === "brain/flyEscapeGfModelRound.jsonl" && C.MAX_STEPS === 160);
    const note = src("brain/FLY_ESCAPE_GF_MODEL_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the grid, the lives, the choice's tie order, the tests, the expectations", /thresholds 0\.05 to 2\.00 mV in steps of 0\.05 \(40\), by tick lengths 5, 10, 20, 40 and 80 ms \(5\): 200 flies/.test(note) &&
        /\*\*TRIAL\*\*: 200 lives at 60000001 \+ 7919 k\. \*\*TEST\*\*: 400 lives at 70000001 \+ 7919 k/.test(note) && /On a tie, the shorter tick, then the lower threshold/.test(note) &&
        /G1 WORSE: 95\. \* G2 WORSE: 45\. G2 CANNOT: 50\. G2 BETTER: 5\./.test(note) && /The chosen tick 20 ms or longer: 70/.test(note));
});

console.log("\n2. THE FLY");
section(() => {
    // a looming disk sampled at the tick, as the fly would keep it, against the model's own components on the same disk drawn between the samples
    let worst = 0;
    for (const tick of C.TICKS) for (const n of [1, 2, 3, 5, 9]) {
        const hist = Array.from({ length: n }, (_, i) => [8 + 3 * i + 0.4 * i * i, 120 + 50 * i]);
        const lin = (j) => (t) => { const x = t / tick; if (x < 0) return 0; const i = Math.floor(x), f = x - i; return i + 1 < n ? hist[i][j] * (1 - f) + hist[i + 1][j] * f : hist[Math.min(i, n - 1)][j]; };
        const stim = { start: 0, theta: lin(0), thetaDot: lin(1) }, t = (n - 1) * tick;
        worst = Math.max(worst, Math.abs(C.potentialOf(hist, tick) - M.gfPotential(stim, t)));
    }
    ok("!! THE FLY'S POTENTIAL IS brain/flyGfLoomModel.mjs's gfPotential, AS PRINTED, on the same disk (linear between the ticks; each component 0 before its delay): 25 histories over the 5 ticks", worst < 1e-12, `worst ${worst.toExponential(2)} mV`);
    const f = C.gfFly(9, 0.02), feed = [[0.3, 0.5], [0.4, 0.6], [0.55, 0.8], [0.7, 0.9]].map(([a, b], k) => { const o = new Float32Array(13); o[0] = 1; o[1] = a; o[2] = b; o[10] = k / 160; f(o); return [o[1] / 2 * DEG, o[2] / 20 * DEG / 0.02]; });
    const want = C.potentialOf(feed, 0.02);
    ok("!! it reads the observation as registered: theta obs[1] / 2 radians in degrees, the rate obs[2] / 20 radians a tick over the tick length (four ticks, every delay passed)", want > 0.3 && Math.abs(f.v - want) < 1e-12, `${f.v} | ${want}`);
    const g = C.gfFly(0.5, 0.02), seq = [], mk = (v1, v2, t, seen = 1) => { const x = new Float32Array(13); x[0] = seen; x[1] = v1; x[2] = v2; x[10] = t; return x; };
    seq.push(g(mk(0.05, 0, 0))[0], g(mk(1, 1, 0.01))[0], g(mk(1, 1, 0.02))[0], g(mk(1, 1, 0.03))[0], g(mk(0.02, -1, 0.04))[0], g(mk(0.02, -1, 0.05))[0], g(mk(0, 0, 0.06, 0))[0], g(mk(0.02, 0, 0.07))[0]);
    ok("!! IT JUMPS AT THE THRESHOLD AND STAYS JUMPED until the mover is gone, then feeds again (a far disk: feed; a near one: jump; it shrinks: still home; gone: feed; a new far one: feed)", J(seq) === J([-1, -1, 1, 1, 1, 1, -1, -1]), J(seq));
    const never = C.lifeReturns(() => C.gfFly(99, 0.02), OWN), freeze = C.lifeReturns(() => RULES.freeze, OWN), sight = C.lifeReturns(() => C.gfFly(0.05, 0.08), OWN), flee = C.lifeReturns(() => RULES.fleeAll, OWN);
    ok("!! on the gate's own 3 lives: a threshold nothing reaches is the fly that never flees, to the bit; a threshold under any disk's flees nearly every pass", J(never.returns) === J(freeze.returns) && sight.fledPass >= flee.fledPass - 1 && sight.passes > 0, J([sight.fledPass, flee.fledPass, sight.passes]));
    ok("the potential for a still disk at 8 cells (8.6 degrees) is 0.109 mV, the tonic term less a little of i2 -- NOT the 0.12 to 0.13 the registration wrote from a hand estimate (section 8 says so)", Math.abs(C.potentialOf(Array.from({ length: 10 }, () => [2 * Math.atan(0.6 / 8) * DEG, 0]), 0.01) - 0.1093) < 5e-4, C.potentialOf(Array.from({ length: 10 }, () => [2 * Math.atan(0.6 / 8) * DEG, 0]), 0.01).toFixed(4));
});

console.log("\n3. THE RECORDS (made here)");
const plant = (gfR, rxR, faR, trial = (i) => (i === 57 ? 0.6 : 0.4)) => [...C.GRID.map((g, i) => ({ kind: "grid", tick: g.tick, volts: g.volts, trial: trial(i), caught: 1, strikes: 2 })),
    (() => { const c = C.chooseOf(C.GRID.map((g, i) => ({ tick: g.tick, volts: g.volts, trial: trial(i) }))); return { kind: "choice", tick: c.tick, volts: c.volts, trial: c.trial }; })(),
    ...[["GF", gfR], ["reflex", rxR], ["fleeAll", faR]].map(([fly, returns]) => ({ kind: "test", fly, returns, caught: 1, strikes: 2, fledPass: 1, passes: 2, fed: 0.5 }))];
section(() => {
    const base = C.TEST.map((_, i) => 0.5 + 0.1 * Math.sin(i)), up = base.map((x) => x + 0.01), dn = base.map((x) => x - 0.01);
    const R1 = C.reading(plant(up, base, dn), { deep: false }), R2 = C.reading(plant(dn, base, up), { deep: false }), R0 = C.reading(plant(base, base, base), { deep: false });
    ok("!! G1 and G2: above on every life BETTER, below WORSE; the same returns on every life CANNOT (a tie against the claim)", R1.checks.length === 0 && R1.G1.word === C.WORDS.G1[0] && R1.G2.word === C.WORDS.G2[0] && R2.G1.word === C.WORDS.G1[1] && R2.G2.word === C.WORDS.G2[1] &&
        R0.G1.word === C.WORDS.G1[2] && R0.G1.ties === 400 && R0.G2.word === C.WORDS.G2[2]);
    const mixed = base.map((x, i) => x + (i < 215 ? 0.01 : -0.01)), Rm = C.reading(plant(mixed, base, base), { deep: false }), told = base.map((x, i) => x + (i < 240 ? 0.01 : -0.01)), Rt = C.reading(plant(told, base, base), { deep: false });
    ok("!! G1 IS THE EXACT SIGN TEST BY LIFE AT 0.01: 215 to 185 is not told, 240 to 160 is", Rm.G1.word === C.WORDS.G1[2] && Rm.G1.above === 215 && Rt.G1.word === C.WORDS.G1[0] && Rt.G1.p < 0.01 && Rm.G1.p > 0.01, J([Rm.G1.p, Rt.G1.p]));
    const halfTie = base.map((x, i) => (i < 200 ? x : x + 0.01)), Rh = C.reading(plant(halfTie, base, base), { deep: false });
    ok("!! a tie counts against the claim: 200 above and 200 equal is weighed over all 400, and is not told", Rh.G1.ties === 200 && Rh.G1.above === 200 && Rh.G1.n === 400 && Rh.G1.word === C.WORDS.G1[2]);
    const tied = (i) => (i === 3 || i === 120 ? 0.7 : 0.4), Rc = C.reading(plant(up, base, dn, tied), { deep: false });
    ok("!! THE CHOICE: the highest trial mean, on a tie the first in the grid's order (the shorter tick)", Rc.choice.tick === C.GRID[3].tick && Rc.choice.volts === C.GRID[3].volts && Rc.edge.tick && !Rc.edge.volts && Rc.byTick[0].volts === C.GRID[3].volts);
    const good = plant(up, base, dn), broke = [
        ["a grid point missing", good.filter((r, i) => i !== 9)], ["the grid out of order", [good[1], good[0], ...good.slice(2)]], ["another choice", good.map((r) => (r.kind === "choice" ? { ...r, volts: 1.5 } : r))],
        ["two choices", [...good, good[200]]], ["a test fly missing", good.slice(0, -1)], ["the test flies out of order", [...good.slice(0, 201), good[202], good[201], good[203]]],
        ["399 test lives", good.map((r) => (r.fly === "reflex" ? { ...r, returns: r.returns.slice(1) } : r))], ["a record of no kind", [...good, { kind: "draw" }]], ["a trial score not a number", good.map((r, i) => (i === 5 ? { ...r, trial: null } : r))]];
    const refused = broke.map(([n, L]) => [n, C.reading(L, { deep: false })]);
    ok("!! each of 9 broken record sets is refused by name, and nothing is weighed", refused.every(([, R]) => R.checks.length > 0 && R.G1 === null), J(refused.filter(([, R]) => !R.checks.length).map(([n]) => n)));
    const L = C.readingLines(R1);
    ok("readingLines prints the checks, the choice, the best at each tick, the three flies, both tests and words, the potential at five distances", L.length === 12 && /^chosen: threshold/.test(L[1]) && L.includes("  " + C.WORDS.G1[0]) && L.includes("  " + C.WORDS.G2[0]) && /^described: the potential for a strike at 16 cells/.test(L.at(-1)));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run, read -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run" }) && J(C.parseArgs(["read"])) === J({ cmd: "read" }) && [[], ["run", "x"], ["job"], ["bogus"], null].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeGfModel.mjs");
    ok("!! the command is this round's: it writes runRecords once and refuses an existing file, prints no score; read prints the reading", /GF\.runRecords\(\)/.test(c) && /fs\.existsSync\(file\)\) \{ console\.error/.test(c) && /GF\.readingLines\(GF\.reading\(lines\)\)/.test(c) && /no score is printed/.test(c) && /import \* as GF from "\.\/flyEscapeGfModel\.mjs"/.test(c));
    const lib = src("tools/ship/flyEscapeGfModel.mjs");
    ok("!! runRecords scores the grid on TRIAL, chooses by rule, then the chosen fly, the reflex and fleeing everything on TEST, in that order", /lifeReturns\(\(\) => gfFly\(g\.volts, g\.tick\), TRIAL\)/.test(lib) && /const c = chooseOf\(points\)/.test(lib) &&
        /fly\("GF", \(\) => gfFly\(c\.volts, c\.tick\)\), fly\("reflex", \(\) => RULES\.reflex\), fly\("fleeAll", \(\) => RULES\.fleeAll\)/.test(lib) && /\.\.\.lifeReturns\(mk, TEST\)/.test(lib));
    const me = src("tools/ship/flyEscapeGfModel-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0];
    const lives = [...pre.matchAll(/C\.lifeReturns\([^;]*?, (\w+)\)/g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE SCORES ONLY ITS OWN LIVES, RUNS NOTHING OF THE ROUND'S, READS NO RECORD, and starts no process", parts.length === 2 && lives.length === 4 && lives.every((x) => x === "OWN") && !/C\.runRecords\(|C\.TRIAL\)|C\.TEST\)|path\.join\(ENG, C\.RESULTS\)/.test(pre.replace(/\/\/.*$/gm, "")) && !/import[^;]*child_process/.test(me), J(lives));
});

// === THE VERDICT (brain/FLY_ESCAPE_GF_MODEL_WIP.md section 8): the only scores on the round's lives and reads of its records are below this line
console.log(`\nflyEscapeGfModel-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
