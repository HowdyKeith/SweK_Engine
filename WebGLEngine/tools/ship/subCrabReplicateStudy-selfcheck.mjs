// WebGLEngine/tools/ship/subCrabReplicateStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subCrabReplicateStudy-selfcheck.mjs      (about 20 s: the loader, the summary, the pairs, the verdict, the controls on injected flights, the exact text, the command on injected flights, a real run in a child process)
//
// WHAT THIS HOLDS (the study is tools/ship/subCrabReplicateStudy.mjs; the registration is "FOLLOW-UP 17 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md; the flight code is brain/subCurrentNav.mjs, unchanged and not held here):
//   1  THE CONSTANTS   the files, the arms, the set of 120 seeds from 18,001, the thresholds 8 and 3, the control seeds
//   2  THE LOADER AND THE SUMMARY   a file read, the arms kept, a missing file empty; the counts and the medians
//   3  THE PAIRS       the gained and lost of the told arm against the floor, the pooled reading, the seeds the told arm lost
//   4  THE VERDICT     R1 and R2 at their boundaries, the verdict for each combination, E1 to E6, a missing cell a miss
//   5  THE CONTROLS    the recorded flights reproduced (24), what is named when one is not, and the real files on the real flights
//   6  THE COMMAND     exact text, arguments, the write and its refusal, a fake flight run, a real run in a child process
//
// SABOTAGE LOG (serial mutation pass of tools/ship/subCrabReplicateStudy.mjs, one mutant per code line and operator, at most four of each operator on a line): 116 mutants (run in three chunks in throwaway copies of the tree); 106 red on the
//   first pass and 10 survivors: 9 CLOSED by rows added after the pass (re-run: red): the default of the controls flag `true` as `false` (the default row), the percent in the table as a subtraction, as 101 and as one decimal, the reached column as
//   13 wide and the collided column as 9 (the table row, which this gate lacked), the pooled seed count over the floor's seeds instead of the told arm's (a row with a seed only the floor flew), the path tolerance of a micrometre as a tenth of one
//   (the 5e-7 and 2e-6 row), the list of lost seeds read from HELD7's file as well (a lost seed in the HELD7 rows of the fake). 1 LEFT, said plainly: `process.argv[1]` as `process.argv[2]` in the entry guard, which differs only for a run with NO
//   arguments at all (the full DEV set, 240 flights), which this gate does not fly: NOT REACHED, not equivalent. A DISCLOSURE: one mutant on the line that writes the file (L101, in the first pass) made an injected-flight --write run write the
//   held-set file for real once, in a throwaway copy of the tree (the runner deletes any file written to the held-set path after every mutant and found this one); nothing was written to the real tree.
//   NOT CHECKED, said plainly: the HELD17 flights themselves (the study is flown once) and the flight code (brain/subCurrentNav.mjs, held by its own gate).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as St from "./subCrabReplicateStudy.mjs";
import * as AP from "../../brain/autopilotSub.mjs";
import * as SM from "../../physics/mechanics/subModel6dof.mjs";
import { signP } from "./subNoiseStudy.mjs";
import * as C from "../../brain/subCurrentNav.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const T = St.TOLD, F = St.FLOOR;
console.log("subCrabReplicateStudy-selfcheck -- does the told crab arm repeat\n");

console.log("1. THE CONSTANTS");
{
    ok("!! pilot is the plain autopilot, unchanged: the same command as autopilotSub.decide for the same state, target and current (v4939)", (() => { const st = SM.createState({ depth: 30, speed: 2.5 }), tg = { depth: 42, heading: 0.4, speed: 2 }, cur = [0.15, -0.05, 0]; return JSON.stringify(St.pilot(st, tg, cur)) === JSON.stringify(AP.decide(st, tg, cur)) && Number.isFinite(St.pilot(st, tg, cur).pitch); })());
    ok("!! the output is brain/subCrabReplicateHeld17.jsonl, the earlier files are brain/subCurrentHeld7.jsonl and brain/subEstCurrentHeld16.jsonl", St.OUT === "brain/subCrabReplicateHeld17.jsonl" && St.HELD7_FILE === "brain/subCurrentHeld7.jsonl" && St.HELD16_FILE === "brain/subEstCurrentHeld16.jsonl");
    ok("!! two arms: any (the floor) and any+crab (the told arm); HELD17 is 120 seeds, 18001 to 18120, frozen; DEV is 1 to 30", same(St.ARMS, ["any", "any+crab"]) && Object.isFrozen(St.ARMS) && T === "any+crab" && F === "any" && St.HELD17.length === 120 && St.HELD17[0] === 18001 && St.HELD17[119] === 18120 && Object.isFrozen(St.HELD17) && St.SETS.held17 === St.HELD17 && St.SETS.dev.length === 30 && St.SETS.dev[0] === 1 && same(Object.keys(St.SETS), ["dev", "held17"]));
    ok("!! the thresholds: gain 8, slack 3; the control seeds are 701 to 703 of HELD7 and 17001 to 17003 of HELD16", same(St.THRESH, { gain: 8, slack: 3 }) && Object.isFrozen(St.THRESH) && same(St.CONTROL_SEEDS, { held7: [701, 702, 703], held16: [17001, 17002, 17003] }));
}

console.log("\n2. THE LOADER AND THE SUMMARY");
{
    const text = [{ arm: "any", seed: 1 }, { arm: "any+crab", seed: 1 }, { arm: "est@30", seed: 1 }, { arm: "any+margin", seed: 1 }].map((r) => JSON.stringify(r)).join("\n") + "\n\n";
    const got = St.loadRows("brain/x.jsonl", () => true, () => text), none = St.loadRows("brain/x.jsonl", () => false, () => { throw new Error("must not read"); });
    ok("!! the loader keeps the rows of the two arms and drops the others and blank lines; a file that is not there is an empty list and is not read", got.length === 2 && got[0].arm === "any" && got[1].arm === "any+crab" && none.length === 0);
    const f = (strength, arm, status, o = {}) => ({ strength, arm, status, reached: status === "reached", t: 100, path: 110, chord: 100, ...o });
    const runs = [f("x1.5", T, "reached", { t: 120, path: 126 }), f("x1.5", T, "reached", { t: 140, path: 154 }), f("x1.5", T, "collided"), f("x1.5", T, "left"), f("x1.5", T, "timeout"), f("x1.5", T, "nope"), f("x1.0", F, "reached", { t: 90 })];
    const s = St.summarize(runs), x = s.cells["x1.5"][T];
    ok("!! counts by strength and arm: n, reached and its rate, collided, left, timeout, a status of the vessel's own counted apart as `other`", x.n === 6 && x.reached === 2 && Math.abs(x.rate - 2 / 6) < 1e-12 && x.collided === 1 && x.left === 1 && x.timeout === 1 && x.other === 1);
    ok("!! the median time and the median path over chord are over the arrivals only (120 and 140 -> 130; 1.26 and 1.54 -> 1.4); only the cells flown appear", x.medianTime === 130 && Math.abs(x.medianChord - 1.4) < 1e-12 && s.cells["x1.0"][F].medianTime === 90 && same(Object.keys(s.cells).sort(), ["x1.0", "x1.5"]) && Object.keys(St.summarize([]).cells).length === 0);
}

console.log("\n3. THE PAIRS");
{
    const g = (strength, arm, seed, reached, o = {}) => ({ strength, arm, seed, reached, status: reached ? "reached" : "collided", currentMean: 1, minClearance: 5, ...o });
    const rs = [g("x1.5", T, 1, true), g("x1.5", T, 2, true), g("x1.5", T, 3, false), g("x1.5", F, 1, false), g("x1.5", F, 2, true), g("x1.5", F, 3, true), g("x1.0", T, 1, false), g("x1.0", T, 2, false), g("x1.0", F, 1, true), g("x1.0", F, 2, true), g("x1.5", T, 9, true)];
    const p15 = St.paired(rs, "x1.5"), p10 = St.paired(rs, "x1.0");
    ok("!! paired counts only the flights of that strength and the seeds both arms flew: x1.5 is 1 gained (seed 1), 1 lost (seed 3), seed 2 tied, seed 9 (one arm only) ignored; x1.0 is 0 gained and 2 lost; the sign test follows", p15.gained === 1 && p15.lost === 1 && p15.p === 1 && p10.gained === 0 && p10.lost === 2 && Math.abs(p10.p - 0.5) < 1e-12);
    const ls = St.lostSeeds([g("x1.0", T, 7, false, { status: "left", currentMean: 0.8, minClearance: 3 }), g("x1.0", F, 7, true, { minClearance: 9 }), g("x1.0", T, 5, false, { status: "collided", currentMean: 1.2, minClearance: -0.1 }), g("x1.0", F, 5, true, { minClearance: 2 }), g("x1.0", T, 6, false), g("x1.0", F, 6, false), g("x1.0", T, 4, true), g("x1.0", F, 4, true), g("x1.5", T, 3, false), g("x1.5", F, 3, true)], "x1.0");
    ok("!! the lost seeds are those where the floor arrived and the told arm did not, at that strength only, in seed order, each with the told arm's status, the current and both least clearances", same(ls, [{ seed: 5, status: "collided", currentMean: 1.2, clearTold: -0.1, clearFloor: 2 }, { seed: 7, status: "left", currentMean: 0.8, clearTold: 3, clearFloor: 9 }]));
    const pl = St.pooledOf([[g("x1.5", T, 1, true), g("x1.5", F, 1, false), g("x1.0", T, 1, false), g("x1.0", F, 1, true)], [g("x1.5", T, 2, true), g("x1.5", F, 2, false), g("x1.5", T, 3, false), g("x1.5", F, 3, true), g("x1.0", T, 2, true), g("x1.0", F, 2, true)]]);
    ok("!! the pooled reading puts the sets' rows together (the seeds are different in each): x1.5 is 2 gained, 1 lost over 3 seeds; x1.0 is 0 gained, 1 lost over 2 seeds; each with the sign test", pl["x1.5"].gained === 2 && pl["x1.5"].lost === 1 && pl["x1.5"].n === 3 && Math.abs(pl["x1.5"].p - signP(2, 1)) < 1e-12 && pl["x1.0"].gained === 0 && pl["x1.0"].lost === 1 && pl["x1.0"].n === 2);
    const pn = St.pooledOf([[g("x1.5", T, 1, true), g("x1.5", F, 1, false), g("x1.5", F, 2, true), g("x1.5", F, 3, true)]]);
    ok("!! the pooled seed count is the told arm's seeds, not the floor's (one told seed and three floor seeds: 1)", pn["x1.5"].n === 1 && pn["x1.0"].n === 0);
    ok("!! a pair line is exact: the strength to 12, the arms, the gained and lost to 3 columns and p to three places", St.pairedLines("x1.5", { gained: 7, lost: 3, p: 0.34375 }) === "  x1.5         any+crab against any:   7 gained,   3 lost (p 0.344)");
}

console.log("\n4. THE VERDICT");
{
    const cell = (reached, collided) => ({ n: 120, reached, rate: reached / 120, collided, left: 0, timeout: 0, other: 0, medianTime: 150, medianChord: 1.05 });
    const SUMM = (r10t, c10t, r10f = 110, c10f = 5) => ({ cells: { "x1.0": { [T]: cell(r10t, c10t), [F]: cell(r10f, c10f) } } });
    const P = (gained, lost) => ({ gained, lost, p: 1 }), POOL = { "x1.5": { gained: 20, lost: 5 }, "x1.0": { gained: 3, lost: 8 } };
    const J = (sum = SUMM(110, 5), p = P(20, 8), ctl = true, pool = POOL) => St.judge(sum, p, ctl, pool);
    ok("!! the registered shape of the answer: R1 and R2 held gives SUPPORTED with every E held", J().verdict === "SUPPORTED" && J().held === 2 && ["e1", "e2", "e3", "e4", "e5", "e6"].every((k) => J()[k]));
    ok("!! R1: gained minus lost at least 8 at x1.5: 20 against 12 holds, 20 against 13 misses (E2 follows)", J(SUMM(110, 5), P(20, 12)).r1 && !J(SUMM(110, 5), P(20, 13)).r1 && J(SUMM(110, 5), P(20, 12)).e2 && !J(SUMM(110, 5), P(20, 13)).e2);
    ok("!! R2 needs BOTH at x1.0: reached no fewer than the floor's 110 minus 3 (107 holds, 106 misses) and collisions no more than the floor's 5 plus 3 (8 holds, 9 misses); E3 follows", J(SUMM(107, 5)).r2 && !J(SUMM(106, 5)).r2 && J(SUMM(110, 8)).r2 && !J(SUMM(110, 9)).r2 && J(SUMM(107, 8)).e3 && !J(SUMM(106, 8)).e3);
    const verdicts = [[true, true, "SUPPORTED"], [true, false, "PARTLY SUPPORTED"], [false, true, "PARTLY SUPPORTED"], [false, false, "NOT SUPPORTED"]];
    ok("!! the verdict for each combination of R1 and R2: both SUPPORTED, one PARTLY SUPPORTED, neither NOT SUPPORTED (and E4 only for SUPPORTED)", verdicts.every(([a, b, v]) => { const j = J(SUMM(b ? 110 : 100, 5), P(20, a ? 12 : 13)); return j.verdict === v && j.e4 === (v === "SUPPORTED") && j.r1 === a && j.r2 === b; }));
    ok("!! E1 is the controls flag; E5: pooled at x1.5 gained over lost (6 over 5 holds, 5 over 5 and 4 over 5 miss); E6: pooled at x1.0 gained no more than lost (5 and 5 holds, 6 and 5 misses)", !J(SUMM(110, 5), P(20, 8), false).e1 && J().e1 && J(undefined, undefined, true, { ...POOL, "x1.5": { gained: 6, lost: 5 } }).e5 && !J(undefined, undefined, true, { ...POOL, "x1.5": { gained: 5, lost: 5 } }).e5 && !J(undefined, undefined, true, { ...POOL, "x1.5": { gained: 4, lost: 5 } }).e5 && J(undefined, undefined, true, { ...POOL, "x1.0": { gained: 5, lost: 5 } }).e6 && !J(undefined, undefined, true, { ...POOL, "x1.0": { gained: 6, lost: 5 } }).e6);
    ok("!! the controls flag is TRUE when the caller says nothing about it (the default), and the flag given is the one reported", St.judge(SUMM(110, 5), P(20, 8)).e1 === true && St.judge(SUMM(110, 5), P(20, 8), false).e1 === false);
    const tl = St.table({ cells: { "x1.0": { [F]: { ...cell(116, 1), n: 120, medianTime: 155.6, medianChord: 1.09, rate: 116 / 120, left: 2, timeout: 1 }, [T]: { ...cell(7, 100), n: 120, rate: 7 / 120, medianTime: NaN, medianChord: NaN, other: 3 } }, "x1.5": { [T]: cell(5, 0) } } }, "T").split("\n");
    ok("!! the table: the title, the header, then a row a cell in strength and arm order with exact columns (reached and its whole percent to 12, the counts to 8, 4, 7 and 5, the median time and path over chord to two places or n/a)", tl[0] === "T" && tl[1] === "strength arm      | reached      | collided left timeout other | median time (s) | path/chord" && tl[2] === "x1.0     any      | 116/120 97%  |        1    2       1     0 |          155.60 |       1.09" && tl[3] === "x1.0     any+crab | 7/120 6%     |      100    0       0     3 |             n/a |        n/a" && tl[4] === "x1.5     any+crab | 5/120 4%     |        0    0       0     0 |          150.00 |       1.05" && tl.length === 5, tl.slice(2).join(" || "));
    const none = (() => { try { return St.judge({ cells: {} }, null, false, null); } catch { return null; } })();
    ok("!! a missing cell is a miss, never a throw: nothing flown is NOT SUPPORTED with every E missed (a DEV run has no pooled reading: E5 and E6 missed)", none && none.verdict === "NOT SUPPORTED" && ["r1", "r2", "e1", "e2", "e3", "e4", "e5", "e6"].every((k) => !none[k]) && !J(SUMM(110, 5), P(20, 8), true, null).e5 && !J(SUMM(110, 5), P(20, 8), true, null).e6);
    const ex = "R1 at x1.5 any+crab gains at least 8 more seeds than it loses against any HELD; R2 at x1.0 it reaches no fewer than any's count minus 3 and collides no more than any's plus 3 HELD => SUPPORTED\nE1 the flights are the recorded flights: HELD\nE2 R1: HELD\nE3 R2: HELD\nE4 the verdict is SUPPORTED: HELD\nE5 pooled over the three sets at x1.5 any+crab gains more seeds than it loses: HELD\nE6 pooled at x1.0 it gains no more seeds than it loses: HELD";
    ok("!! the verdict block is exactly the registered wording, every number; a miss says MISSED", St.verdictText(J()).join("\n") === ex && /=> NOT SUPPORTED$/m.test(St.verdictText(J(SUMM(100, 5), P(0, 0))).join("\n")) && /R1: MISSED$/m.test(St.verdictText(J(SUMM(110, 5), P(0, 0))).join("\n")));
}

console.log("\n5. THE CONTROLS");
{
    const rec = (seed, k, arm) => ({ seed, strength: k, arm, status: "reached", ticks: 100 + seed % 7, path: 10 + seed % 5 });
    const rows = { held7: St.CONTROL_SEEDS.held7.flatMap((s) => Object.keys(C.STRENGTHS).flatMap((k) => St.ARMS.map((a) => rec(s, k, a)))), held16: St.CONTROL_SEEDS.held16.flatMap((s) => Object.keys(C.STRENGTHS).flatMap((k) => St.ARMS.map((a) => rec(s, k, a)))) };
    const fly = (p, seed, k, arm) => ({ ...rec(seed, k, arm) });
    const good = St.controlCheck(fly, rows);
    ok("!! flights that are the recorded flights pass over 24 (six seeds, two strengths, two arms)", good.ok && good.checked === 24 && good.bad.length === 0);
    const drift = (pick, d) => St.controlCheck((p, seed, k, arm) => (pick(seed, k, arm) ? { ...rec(seed, k, arm), ...d } : rec(seed, k, arm)), rows);
    const b1 = drift((s, k, a) => s === 702 && k === "x1.5" && a === T, { ticks: 999 }), b2 = drift((s, k, a) => s === 17003 && k === "x1.0" && a === F, { status: "collided" }), b3 = drift((s, k, a) => s === 701 && k === "x1.0" && a === F, { path: 10 + 701 % 5 + 0.01 });
    ok("!! a flight that differs from its record is named with its arm, strength and seed: ticks (any+crab x1.5 on 702), status (any x1.0 on 17003), path by 0.01 (any x1.0 on 701)", same(b1.bad, ["any+crab x1.5 702"]) && same(b2.bad, ["any x1.0 17003"]) && same(b3.bad, ["any x1.0 701"]) && !b1.ok);
    ok("!! a path a micrometre off is the same flight", drift(() => true, { path: 10 + 701 % 5 }).checked === 24 && St.controlCheck((p, seed, k, arm) => ({ ...rec(seed, k, arm), path: rec(seed, k, arm).path + 1e-7 }), rows).ok);
    ok("!! the path tolerance is a micrometre: 5e-7 off is the same flight, 2e-6 off is not", St.controlCheck((p, seed, k, arm) => ({ ...rec(seed, k, arm), path: rec(seed, k, arm).path + 5e-7 }), rows).ok && !St.controlCheck((p, seed, k, arm) => ({ ...rec(seed, k, arm), path: rec(seed, k, arm).path + 2e-6 }), rows).ok);
    const missing = St.controlCheck(fly, { held7: rows.held7.filter((r) => r.seed !== 703), held16: rows.held16 }), empty = St.controlCheck(fly, {});
    ok("!! a seed with no record in its file is a failure (703 missing: 4 named), and no files at all fails every one of the 24", !missing.ok && missing.bad.length === 4 && missing.bad.every((x) => x.endsWith(" 703")) && !empty.ok && empty.bad.length === 24);
    const real = St.controlCheck();
    ok("!! THE REAL FILES: flyCurrent reproduces the 24 recorded flights of HELD7 (701 to 703) and HELD16 (17001 to 17003) in the committed jsonl files", real.ok && real.checked === 24, real.bad.join(", "));
}

console.log("\n6. THE COMMAND");
{
    const run = (argv, io = {}) => { const o = [], e = [], w = []; const code = St.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), writeFile: (f, d) => w.push([f, d]), exists: () => false, controls: () => ({ ok: true, checked: 24, bad: [] }), rows: () => [[], []], ...io }); return { code, o: o.join("\n"), e: e.join("\n"), w }; };
    ok("!! bad arguments exit 2 naming the argument: an unknown --set, --seeds 0 or 1.5, an unknown flag", run(["--set", "nope"]).code === 2 && /--set needs one of dev, held17/.test(run(["--set", "nope"]).e) && run(["--seeds", "0"]).code === 2 && run(["--seeds", "1.5"]).code === 2 && /--seeds needs a positive whole number/.test(run(["--seeds", "0"]).e) && run(["--zzz"]).code === 2 && /unknown argument "--zzz"/.test(run(["--zzz"]).e));
    ok("!! --write goes with held17 only, and refuses a second write: HELD17 is read once", run(["--write"]).code === 2 && /--write goes with --set held17 only/.test(run(["--write"]).e) && run(["--set", "held17", "--seeds", "1", "--write"], { exists: () => true }).code === 2 && /exists: HELD17 is read once/.test(run(["--set", "held17", "--seeds", "1", "--write"], { exists: () => true }).e) && run(["--set", "held17", "--seeds", "1", "--write"], { exists: () => true }).w.length === 0);
    const ai = (a) => St.ARMS.indexOf(a), si = (k) => Object.keys(C.STRENGTHS).indexOf(k), reachedBy = (seed, arm, k) => (ai(arm) === 0 ? seed % 3 !== 0 : k === "x1.5" ? seed % 2 === 1 : seed % 4 === 0);
    const fake = (p, seed, k, arm) => { const r = reachedBy(seed, arm, k); return { arm, strength: k, seed, status: r ? "reached" : "collided", reached: r, t: 100 + ai(arm) + si(k), path: 110, chord: 100, currentMean: 0.5 + 0.1 * si(k), minClearance: r ? 7 : -0.1 }; };
    const prior = [[{ arm: T, strength: "x1.5", seed: 1, reached: true }, { arm: F, strength: "x1.5", seed: 1, reached: false }, { arm: T, strength: "x1.0", seed: 701, reached: false, status: "collided", currentMean: 1, minClearance: 0 }, { arm: F, strength: "x1.0", seed: 701, reached: true, minClearance: 5 }], [{ arm: T, strength: "x1.0", seed: 17001, reached: false, status: "left", currentMean: 0.9, minClearance: 4 }, { arm: F, strength: "x1.0", seed: 17001, reached: true, minClearance: 8 }]];
    const rd = run(["--set", "held17", "--seeds", "4", "--write"], { fly: fake, rows: () => prior }), lines = rd.o.split("\n"), seeds4 = St.HELD17.slice(0, 4);
    ok("!! the header names the set and the counts: 4 scenarios, 2 strengths, 2 arms; the title line carries the ladder, the cap, the clamp", lines[0] === "HELD17 set: 4 scenarios of hard-current x 2 strengths, 2 arms (any, any+crab)" && lines.includes("ordinary ladder 12, 8, 6, 3 m, 260 s a flight, crab clamp 0.9, the mean current told exactly"));
    const cellRow = (k, a) => (lines.find((l) => l.startsWith(`${k.padEnd(8)} ${a.padEnd(8)} |`)) || "").split("|").map((x) => x.trim()), expect = (k, a) => seeds4.filter((s) => reachedBy(s, a, k)).length;
    ok("!! each cell counts its own flights: the reached of the four cells is what the fake gave that strength and arm, and the median time is the fake's (100 + the arm's index + the strength's index, n/a when nothing arrived)", Object.keys(C.STRENGTHS).every((k) => St.ARMS.every((a) => cellRow(k, a)[1].startsWith(`${expect(k, a)}/4 `) && cellRow(k, a)[3] === (expect(k, a) > 0 ? (100 + ai(a) + si(k)).toFixed(2) : "n/a"))), cellRow("x1.5", T)[1]);
    const fa = (k, arm) => seeds4.map((s) => reachedBy(s, arm, k)), gl = (k) => { const A = fa(k, T), B = fa(k, F); return [A.filter((x, i) => x && !B[i]).length, A.filter((x, i) => !x && B[i]).length]; };
    const [g15, l15] = gl("x1.5"), [g10, l10] = gl("x1.0");
    ok("!! the paired lines of this set are the fake's gained and lost at each strength, in the order x1.5 then x1.0, with the sign test's p", lines.includes("paired, this set (exact sign test p; labelled post hoc):") && lines.includes(St.pairedLines("x1.5", { gained: g15, lost: l15, p: signP(g15, l15) })) && lines.includes(St.pairedLines("x1.0", { gained: g10, lost: l10, p: signP(g10, l10) })));
    const pooledLine = (k, extra) => St.pairedLines(k, { gained: extra[0], lost: extra[1], p: signP(extra[0], extra[1]) }) + ` over ${extra[2]} seeds`;
    ok("!! the pooled block follows on HELD17: the earlier rows and this set's together (x1.5: the one earlier gain plus the fake's; x1.0: the two earlier lost seeds, 701 and 17001, plus the fake's), each with its seeds", lines.includes("pooled over HELD7, HELD16 and this set (labelled post hoc; the sets are treated as one sample, which they are not):") && lines.includes(pooledLine("x1.5", [g15 + 1, l15, 5])) && lines.includes(pooledLine("x1.0", [g10, l10 + 2, 6])));
    ok("!! the seeds the crab lost at x1.0 are those of HELD16 (the second earlier file) and this set, with status, current and clearances; the first earlier file (HELD7) is not listed", lines.includes(`seeds the crab lost at x1.0 (the floor arrived, the told arm did not), HELD16 and this set: ${l10 + 1}`) && lines.includes("  seed 17001: left, current 0.90 m/s, least clearance 4.0 m (floor 8.0 m)") && seeds4.filter((s) => reachedBy(s, F, "x1.0") && !reachedBy(s, T, "x1.0")).every((s) => lines.includes(`  seed ${s}: collided, current 0.50 m/s, least clearance -0.1 m (floor 7.0 m)`)));
    const rows = rd.w[0][1].trim().split("\n").map((l) => JSON.parse(l));
    ok("!! a held17 run with --write puts one row per flight in the OUT file: 4 scenarios x 2 strengths x 2 arms = 16, each labelled held17, two to each strength and arm", rd.code === 0 && rd.w.length === 1 && rd.w[0][0].split(path.sep).join("/").endsWith("brain/subCrabReplicateHeld17.jsonl") && rows.length === 16 && rows.every((r) => r.set === "held17") && Object.keys(C.STRENGTHS).every((k) => St.ARMS.every((a) => rows.filter((r) => r.strength === k && r.arm === a).length === 4)) && /^wrote 16 flights to brain\/subCrabReplicateHeld17.jsonl$/m.test(rd.o));
    ok("!! the controls line says the flights are the recorded flights over 24, or names what did not and misses E1", /^controls: every control flight is the recorded flight \(24 flights\)$/m.test(rd.o) && /^E1 .*: HELD$/m.test(rd.o) && /^controls FAILED \(2 of 24\): any x1.0 701, any\+crab x1.5 17001$/m.test(run(["--set", "held17", "--seeds", "1"], { fly: fake, controls: () => ({ ok: false, checked: 24, bad: ["any x1.0 701", "any+crab x1.5 17001"] }) }).o) && /^E1 .*: MISSED$/m.test(run(["--set", "held17", "--seeds", "1"], { fly: fake, controls: () => ({ ok: false, checked: 24, bad: ["x"] }) }).o));
    const dv = run(["--set", "dev", "--seeds", "2"], { fly: fake, rows: () => prior });
    ok("!! a dev run writes nothing, says the pooled reading is read on HELD17 only, and ends with the verdict block", dv.w.length === 0 && /^pooled: read on HELD17 only$/m.test(dv.o) && !/pooled over HELD7/.test(dv.o) && /E6 pooled at x1.0 it gains no more seeds than it loses: MISSED$/.test(dv.o));
    // v4939: a file:// URL, not a bare path -- on Windows import("C:\\...") is refused as an unknown URL scheme (the rig's verdict).
    const im = spawnSync(process.execPath, ["--input-type=module", "-e", `import(${JSON.stringify(pathToFileURL(path.join(HERE, "subCrabReplicateStudy.mjs")).href)}).then(() => console.log("IMPORTED"))`], { encoding: "utf8", timeout: 60000 });
    ok("!! imported (not run as the command), the file prints nothing and flies nothing: the only output is the importer's own", im.status === 0 && im.stdout === "IMPORTED\n" && im.stderr === "", JSON.stringify(im.stdout.slice(0, 60)));
    const pr = spawnSync(process.execPath, [path.join(HERE, "subCrabReplicateStudy.mjs"), "--set", "dev", "--seeds", "1"], { encoding: "utf8", timeout: 240000 }), bad = spawnSync(process.execPath, [path.join(HERE, "subCrabReplicateStudy.mjs"), "--set", "nope"], { encoding: "utf8", timeout: 60000 });
    ok("!! run as a process: one DEV scenario exits 0, prints the header, a table of 4 cells, the controls line (24 flights) and the verdict; a bad --set exits 2 with the message on stderr", pr.status === 0 && /^DEV set: 1 scenarios of hard-current x 2 strengths, 2 arms/.test(pr.stdout) && /^controls: every control flight is the recorded flight \(24 flights\)$/m.test(pr.stdout) && (pr.stdout.match(/^x1\.[05]\s+any/gm) || []).length === 4 && /=> (SUPPORTED|PARTLY SUPPORTED|NOT SUPPORTED)$/m.test(pr.stdout) && bad.status === 2 && /--set needs one of/.test(bad.stderr), `exit ${pr.status}`);
}

console.log(`\nsubCrabReplicateStudy-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILURE(S)"}`);
process.exit(fails === 0 ? 0 : 1);
