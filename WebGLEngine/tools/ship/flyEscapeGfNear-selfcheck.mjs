// WebGLEngine/tools/ship/flyEscapeGfNear-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeGfNear-selfcheck.mjs      (a few seconds; IT NEVER RUNS THE ROUND -- before the verdict it scores flies only on its own few lives and reads no record of the round's)
//
// THE GATE OF ESCAPE ROUND 19 (registered in brain/FLY_ESCAPE_GF_NEAR_WIP.md before this round's code was committed): round 14's Giant Fiber model fly in the take-off scene.
//
//   1  THE ROUND'S NUMBERS      the grid and the fly are round 14's; the lives (disjoint from round 14's and the audit's); the words; the registration says the same
//   2  THE TAKE-OFF SCENE       off by default it changes nothing; on, a jump is away at once, out of reach, not feeding, for AWAY ticks, and a strike gives it up; it lands when it stops asking
//   3  THE RECORDS              made here: G1 and G2 better, worse and not told; the choice by rule; broken sets refused
//   4  THE COMMAND              run | read; before the verdict no round life is scored and no record read
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red: T1 the test lives round 14's 1 | T2 the round in the walking scene 1 | T3 AWAY 6 2 | T4 a jump a tick late 1 | T5 an
//   away fly feeds 1 | T6 an away fly can be caught 4 | T7 it walks when it jumps 1 | T8 it lands while still asking 2 | T9 the option on by default 1 | T10 G1 reversed 2 | T11 the command another
//   round's 1 | T12 a round life scored before the verdict 1 | T13 an expectation moved 1. FINDING: T12 first went 0 red -- the check looked for C.TEST) and missed C.TEST.slice(...); it now refuses
//   any lifeReturns over the round's lives. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeGfNear.mjs";
import * as C14 from "./flyEscapeGfModel.mjs";
import * as R3 from "./flyEscapeFresh.mjs";
import { EscapeEnv, RULES, AWAY } from "../../brain/rl/escapeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = Object.freeze([123457, 123459, 123461]);

console.log("flyEscapeGfNear-selfcheck -- escape round 19 (the Giant Fiber model in the take-off scene): the numbers, the scene, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! THE FLY AND THE GRID ARE ROUND 14's, unchanged: gfFly, potentialOf, the 200-point grid, the choice's rule", C.gfFly === C14.gfFly && C.potentialOf === C14.potentialOf && C.GRID === C14.GRID && C.chooseOf === C14.chooseOf && C.GRID.length === 200);
    const all = new Set([...C.TRIAL, ...C.TEST]), old = new Set([...C14.TRIAL, ...C14.TEST, ...R3.AUDIT]);
    ok("!! TRIAL 200 at 62000001 and TEST 400 at 72000001 (step 7919): disjoint, none round 14's or the audit's, none the gate's", C.TRIAL.length === 200 && C.TEST.length === 400 && C.TRIAL[0] === 62000001 && C.TEST[0] === 72000001 && C.TEST[1] - C.TEST[0] === 7919 && all.size === 600 &&
        [...all].every((s) => !old.has(s)) && OWN.every((s) => !all.has(s)));
    ok("!! the take-off scene, the words, alpha 0.01, the results file", J(C.SCENE) === J({ takeoff: true }) && AWAY === 8 && C.ALPHA === 0.01 && C.RESULTS === "brain/flyEscapeGfNearRound.jsonl" &&
        J(C.WORDS.G1) === J(["IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER THAN THE REFLEX", "IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL ESCAPES WORSE THAN THE REFLEX", "IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL CANNOT BE TOLD APART FROM THE REFLEX"]) &&
        J(C.WORDS.G2) === J(["IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER THAN FLEEING FROM EVERYTHING", "IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL ESCAPES WORSE THAN FLEEING FROM EVERYTHING", "IN THE TAKE-OFF SCENE THE PUBLISHED GIANT FIBER MODEL CANNOT BE TOLD APART FROM FLEEING FROM EVERYTHING"]));
    const note = src("brain/FLY_ESCAPE_GF_NEAR_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the scene, AWAY 8, the lives, the tests, the expectations", /\*\*AWAY = 8 ticks\*\*/.test(note) && /\*\*TRIAL\*\*: 200 lives at 62000001 \+ 7919 k\. \*\*TEST\*\*: 400 lives at 72000001 \+ 7919 k/.test(note) &&
        /G1 BETTER: 85\. G1 CANNOT: 12\. G1 WORSE: 3\. \* G2 BETTER: 97\./.test(note) && /The chosen tick 10 ms or longer: 90/.test(note));
});

console.log("\n2. THE TAKE-OFF SCENE");
section(() => {
    const a = new EscapeEnv({ maxSteps: 160 }), b = new EscapeEnv({ maxSteps: 160 }); let same = true;
    for (const seed of OWN) { let x = a.reset(seed), y = b.reset(seed), done = false, k = 0; while (!done) { if (J([...x]) !== J([...y])) same = false; const act = k++ % 9 < 3 ? [1] : RULES.reflex(x), r1 = a.step(act), r2 = b.step(act); x = r1.obs; y = r2.obs; done = r1.done; if (r1.reward !== r2.reward) same = false; } }
    ok("!! OFF BY DEFAULT: without the option a scene is a scene, and anything but true is refused", same && a.takeoff === false && (() => { try { new EscapeEnv({ takeoff: 1 }); return false; } catch { return true; } })());
    const e = new EscapeEnv({ maxSteps: 160, takeoff: true }); e.reset(OWN[0]); const x0 = e.x, z0 = e.z;
    let o = e.step([-1]).obs; const fedBefore = e.fed;
    o = e.step([1]).obs; const jumped = o[8] === 1 && o[9] === 0 && e.fed === fedBefore && e.x === x0 && e.z === z0;
    const stay = []; for (let i = 0; i < AWAY + 2; i++) { o = e.step([-1]).obs; stay.push(o[8]); }
    ok("!! A JUMP: away from the tick it is made (obs[8] 1, obs[9] 0), not feeding, not walking; away AWAY ticks in all, then it lands at its food when it stops asking", jumped && J(stay) === J([1, 1, 1, 1, 1, 1, 1, 0, 0, 0]) && e.x === x0 && e.atFood(), J(stay));
    const f = new EscapeEnv({ maxSteps: 160, takeoff: true }); f.reset(OWN[1]); let n = 0; while (n < 120) { f.step([1]); n++; }
    ok("!! asking to stay keeps it away past AWAY", f.away > AWAY && f.inRoom());
    const h = new EscapeEnv({ maxSteps: 160, takeoff: true }); let caught = 0, strikes = 0, gaveUp = 0; for (const seed of OWN) { let ob = h.reset(seed), done = false; while (!done) { const r = h.step([1]); ob = r.obs; done = r.done; } for (const m of h.log) if (m.kind === "strike") { strikes++; if (m.caught) caught++; if (m.age <= 1) gaveUp++; } }
    ok("!! a fly that is always away is never caught, and each strike gives it up at once", strikes > 0 && caught === 0 && gaveUp === strikes, J([strikes, caught, gaveUp]));
    const fz = new EscapeEnv({ maxSteps: 160, takeoff: true }), plain = new EscapeEnv({ maxSteps: 160 }); let sameFreeze = true;
    for (const seed of OWN) { fz.reset(seed); plain.reset(seed); let d1 = false; while (!d1) { const r1 = fz.step([-1]), r2 = plain.step([-1]); if (J([...r1.obs]) !== J([...r2.obs]) || r1.reward !== r2.reward) sameFreeze = false; d1 = r1.done; } }
    ok("!! a fly that never jumps lives the walking scene's life to the bit (the movers, their paths, the reward are the scene's)", sameFreeze);
});

console.log("\n3. THE RECORDS (made here)");
const plant = (gfR, rxR, faR, trial = (i) => (i === 57 ? 0.6 : 0.4)) => [...C.GRID.map((g, i) => ({ kind: "grid", tick: g.tick, volts: g.volts, trial: trial(i), caught: 1, strikes: 2 })),
    (() => { const c = C.chooseOf(C.GRID.map((g, i) => ({ tick: g.tick, volts: g.volts, trial: trial(i) }))); return { kind: "choice", tick: c.tick, volts: c.volts, trial: c.trial }; })(),
    ...[["GF", gfR], ["reflex", rxR], ["fleeAll", faR]].map(([fly, returns]) => ({ kind: "test", fly, returns, caught: 1, strikes: 2, fledPass: 1, passes: 2, fed: 0.5 }))];
section(() => {
    const base = C.TEST.map((_, i) => 0.5 + 0.1 * Math.sin(i)), up = base.map((x) => x + 0.01), dn = base.map((x) => x - 0.01);
    const R1 = C.reading(plant(up, base, dn), { deep: false }), R2 = C.reading(plant(dn, base, up), { deep: false }), R0 = C.reading(plant(base, base, base), { deep: false });
    ok("!! G1 and G2: above on every life BETTER, below WORSE; the same CANNOT (a tie against the claim)", R1.checks.length === 0 && R1.G1.word === C.WORDS.G1[0] && R1.G2.word === C.WORDS.G2[0] && R2.G1.word === C.WORDS.G1[1] && R2.G2.word === C.WORDS.G2[1] && R0.G1.word === C.WORDS.G1[2] && R0.G1.ties === 400);
    const good = plant(up, base, dn), broke = [["a grid point missing", good.filter((r, i) => i !== 9)], ["another choice", good.map((r) => (r.kind === "choice" ? { ...r, volts: 1.5 } : r))], ["a test fly missing", good.slice(0, -1)],
        ["399 test lives", good.map((r) => (r.fly === "reflex" ? { ...r, returns: r.returns.slice(1) } : r))], ["a record of no kind", [...good, { kind: "draw" }]]];
    const refused = broke.map(([n, L]) => [n, C.reading(L, { deep: false })]);
    ok("!! each of 5 broken record sets is refused by name, and nothing is weighed", refused.every(([, R]) => R.checks.length > 0 && R.G1 === null), J(refused.filter(([, R]) => !R.checks.length).map(([n]) => n)));
    const L = C.readingLines(R1);
    ok("readingLines prints the checks, the choice, the best at each tick, the three flies in the take-off scene, both tests and words, the potential at four distances", L.length === 12 && /\(take-off scene\)$/.test(L[3]) && L.includes("  " + C.WORDS.G1[0]) && /^described: the potential for a strike at 4 cells/.test(L.at(-1)));
    const r = C.lifeReturns(() => RULES.hide, OWN.slice(0, 1));
    ok("!! lifeReturns flies the take-off scene: a fly always away is never caught and never feeds", r.caught === 0 && r.fed === 0 && r.returns[0] === 0.5);
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run, read -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run" }) && J(C.parseArgs(["read"])) === J({ cmd: "read" }) && [[], ["run", "x"], ["bogus"], null].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeGfNear.mjs");
    ok("!! the command is this round's: it writes runRecords once and refuses an existing file, prints no score", /GF\.runRecords\(\)/.test(c) && /import \* as GF from "\.\/flyEscapeGfNear\.mjs"/.test(c) && /fs\.existsSync\(file\)\) \{ console\.error/.test(c) && /no score is printed/.test(c));
    const lib = src("tools/ship/flyEscapeGfNear.mjs");
    ok("!! runRecords scores the grid on TRIAL, chooses by rule, then the chosen fly, the reflex and fleeing everything on TEST, all in the take-off scene", /new EscapeEnv\(\{ maxSteps: MAX_STEPS, \.\.\.SCENE \}\)/.test(lib) && /lifeReturns\(\(\) => gfFly\(g\.volts, g\.tick\), TRIAL\)/.test(lib) &&
        /fly\("GF", \(\) => gfFly\(c\.volts, c\.tick\)\), fly\("reflex", \(\) => RULES\.reflex\), fly\("fleeAll", \(\) => RULES\.fleeAll\)/.test(lib));
    const me = src("tools/ship/flyEscapeGfNear-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0].replace(/\/\/.*$/gm, "");
    ok("!! BEFORE THE VERDICT THIS GATE SCORES ONLY ITS OWN LIVES, RUNS NOTHING OF THE ROUND'S, READS NO RECORD, and starts no process", parts.length === 2 && !/C\.runRecords\(|C\.lifeReturns\([^;]*C\.(TRIAL|TEST)|path\.join\(ENG, C\.RESULTS\)/.test(pre) && !/import[^;]*child_process/.test(me));
});

// === THE VERDICT (brain/FLY_ESCAPE_GF_NEAR_WIP.md section 8): the only scores on the round's lives and reads of its records are below this line
console.log(`\nflyEscapeGfNear-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
