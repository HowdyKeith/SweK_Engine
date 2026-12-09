// WebGLEngine/tools/ship/subAvoidMissionStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subAvoidMissionStudy-selfcheck.mjs      (about 25 s: the arms, the summary, the pairs, the chord halves, the verdict, the controls on injected flights and on real ones, the exact text, the command)
//
// WHAT THIS HOLDS (the study is tools/ship/subAvoidMissionStudy.mjs; the registration is "FOLLOW-UP 22 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md; the flight code is brain/subAvoidMissionNav.mjs, held by its own gate):
//   1  THE CONSTANTS   the file, the sets, the thresholds, the arms
//   2  THE SUMMARY     counts by outcome and by what was hit, medians, joules a metre, path over chord, legs, the rule's fires, turns and stuck; the pairs, the chord halves
//   3  THE VERDICT     V1, V2 and V3 at their boundaries, the verdict for each count, Q1 to Q9, a missing cell a miss
//   4  THE CONTROLS    the registered flights reproduced, what is named when one is not, the real flights
//   5  THE TEXT AND THE COMMAND   exact text, arguments, the write and its refusal, a fake flight run, a child process
//
// SABOTAGE LOG (serial mutation pass of tools/ship/subAvoidMissionStudy.mjs, one mutant per code line and operator, at most four of each operator on a line, in throwaway copies of the tree, two runs in parallel): 125 mutants; 119 red on the first pass and 6 survivors: 3 CLOSED by rows
//   added after the pass (re-run: red): the stuck share over a flight with exactly one fire (`fires > 1`), and the DEV sanity text for a rule that fires once and turns once (`fires > 1`, `turns > 1`). 3 LEFT, said plainly: `fires >= 0` for `fires > 0` in the stuck share (EQUIVALENT: 0/0 is NaN
//   either way), `checked > 1` for `checked > 0` in the controls (EQUIVALENT: the checks come five to a mission) and `process.argv[2]` for `process.argv[1]` in the entry guard (differs only for a run with NO arguments, the full DEV set, which this gate does not fly: NOT REACHED).
//   FOLLOW-UP 23 EDIT (the set held23 and its own output file, lines 18, 19, 102, 103, 113 and 115 of the study): a second mutation pass on those lines only, 12 mutants, 12 red, none left; rows added in the same edit (the set, its file, a HELD23 write beside an existing HELD22 file, the refusal naming HELD23, the seed it asks from).
//   NOT CHECKED, said plainly: the HELD22 flights themselves (flown once), the flight code (brain/subAvoidMissionNav.mjs, held by its own gate) and a real DEV run end to end in this gate (run by hand at 2 and at 30 missions; a child process here would add minutes a mutant).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as St from "./subAvoidMissionStudy.mjs";
import * as A from "../../brain/subAvoidMissionNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as SB from "../../brain/subMissionNav.mjs";
import { signP } from "./subNoiseStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const REF = E.REFERENCE, B = E.armOf(2.5), SL = E.armOf(1.5), AV = A.DESIGNATED, HERE = path.dirname(fileURLToPath(import.meta.url));
const fl = (arm, seed, status, o = {}) => ({ arm, seed, status, complete: status === "complete", hit: status === "collided" ? "ship" : null, legs: status === "complete" ? 3 : 1, t: status === "complete" ? 500 : null, path: 1000, ticks: 10000, chord: 900 + seed, energyUsed: 2e6, fires: 0, turns: 0, stuck: 0, ...o });

console.log("1  THE CONSTANTS");
ok("the file and the two sets", St.OUT === "brain/subAvoidMissionHeld22.jsonl" && St.SETS.dev.first === 1 && St.SETS.dev.n === 30 && St.SETS.held22.first === 20181 && St.SETS.held22.n === 60 && Object.isFrozen(St.SETS));
ok("HELD23 is 60 missions from seed 20,241, with its own file, and the files differ", St.SETS.held23.first === 20241 && St.SETS.held23.n === 60 && St.HELD23_FIRST === 20241 && St.OUTS.held23 === "brain/subAvoidMissionHeld23.jsonl" && St.OUTS.held22 === St.OUT && St.OUTS.held23 !== St.OUTS.held22 && Object.isFrozen(St.OUTS) && St.SETS.held23.first > 20240);
ok("the thresholds are 5 fewer collisions, 2 of slack and 3 energy-out; five control missions at 450 s", St.THRESH.fewer === 5 && St.THRESH.slack === 2 && St.THRESH.energyOut === 3 && Object.isFrozen(St.THRESH) && St.CONTROL_MISSIONS === 5 && St.CONTROL_SECONDS === 450);
ok("the base arm is @2.5, the slow arm @1.5 and the designated arm avoid@2.5", St.BASE === B && St.SLOW === SL && St.DESIGNATED === "avoid@2.5");
ok("both sets fly the reference, @2.5, @1.5 and avoid@2.5", JSON.stringify(St.armsFor()) === JSON.stringify([REF, B, SL, AV]) && St.armsFor().length === 4);

console.log("2  THE SUMMARY AND THE PAIRS");
const runs = [
    fl(REF, 1, "collided"), fl(REF, 2, "complete", { t: 400, energyUsed: 2.4e6, path: 1200, chord: 1000 }), fl(REF, 3, "energy-out"), fl(REF, 4, "timeout"), fl(REF, 5, "left"), fl(REF, 6, "collided", { hit: "berg" }),
    fl(AV, 1, "complete", { t: 600, energyUsed: 1.5e6, path: 1200, chord: 1000, fires: 100, turns: 60, stuck: 20 }), fl(AV, 2, "complete", { t: 800, energyUsed: 1.7e6, path: 1500, chord: 1000, fires: 50, turns: 10, stuck: 10 }), fl(AV, 3, "complete", { t: 700, energyUsed: 1.6e6, path: 1800, chord: 1000 }), fl(AV, 4, "collided", { hit: "berg" }), fl(AV, 5, "timeout"), fl(AV, 6, "collided"),
];
const sum = St.summarize(runs), r0 = sum[REF], a0 = sum[AV];
ok("only the arms flown have cells", Object.keys(sum).length === 2 && !sum[B] && !sum[SL]);
ok("the reference's counts, ship and berg split", r0.n === 6 && r0.complete === 1 && r0.energyOut === 1 && r0.collided === 2 && r0.hitShip === 1 && r0.hitBerg === 1 && r0.left === 1 && r0.timeout === 1 && r0.other === 0);
ok("the avoid arm's counts", a0.n === 6 && a0.complete === 3 && a0.energyOut === 0 && a0.collided === 2 && a0.hitShip === 1 && a0.hitBerg === 1 && a0.left === 0 && a0.timeout === 1);
ok("median time and energy are of the completed missions only", r0.medianTime === 400 && r0.medianEnergy === 2.4e6 && a0.medianTime === 700 && a0.medianEnergy === 1.6e6);
ok("joules a metre are energy over path of every flight; legs are the mean", near(r0.jPerM, (2.4e6 + 5 * 2e6) / (1200 + 5000)) && near(a0.jPerM, (1.5e6 + 1.7e6 + 1.6e6 + 3 * 2e6) / (1200 + 1500 + 1800 + 3000)) && near(r0.legs, 8 / 6) && near(a0.legs, 12 / 6));
ok("path over chord is the median over the completed missions", near(r0.pathOverChord, 1.2) && near(a0.pathOverChord, 1.5));
ok("the rule's fires, turns and stuck are summed and the stuck share is stuck over fires", a0.fires === 150 && a0.turns === 70 && a0.stuck === 30 && near(a0.stuckShare, 0.2) && r0.fires === 0 && Number.isNaN(r0.stuckShare));
ok("one fire gives a stuck share of stuck over one, not NaN", near(St.summarize([fl(AV, 1, "collided", { fires: 1, turns: 1, stuck: 1 })])[AV].stuckShare, 1) && near(St.summarize([fl(AV, 1, "collided", { fires: 1, turns: 0, stuck: 0 })])[AV].stuckShare, 0));
ok("a flight with no fires recorded counts zero, not a throw", St.summarize([{ ...fl(REF, 1, "collided"), fires: undefined, turns: undefined, stuck: undefined }])[REF].fires === 0);
ok("a mission whose chord is the split is in the low half only", (() => { const b = St.byChord([fl(REF, 1, "complete"), fl(REF, 2, "complete"), fl(REF, 3, "collided")]); return b.split === 902 && b.low[REF].n === 2 && b.high[REF].n === 1; })());
ok("a status of the vessel's own is counted in other; no completed missions gives a NaN median and a NaN path over chord", St.summarize([fl(REF, 1, "capsized")])[REF].other === 1 && Number.isNaN(St.summarize([fl(REF, 1, "collided")])[REF].medianTime) && Number.isNaN(St.summarize([fl(REF, 1, "collided")])[REF].pathOverChord));
const pr = St.paired(runs, AV);
ok("paired against the reference: seeds 1 and 3 gained, none lost, the sign test", pr.gained === 2 && pr.lost === 0 && near(pr.p, signP(2, 0)));
const pr2 = St.paired([...runs, fl(REF, 7, "complete"), fl(AV, 7, "collided"), fl(AV, 8, "complete")], AV);
ok("a loss is counted and a mission only one arm flew is not", pr2.gained === 2 && pr2.lost === 1);
const pr3 = St.paired([fl(B, 1, "complete"), fl(B, 2, "collided"), fl(AV, 1, "collided"), fl(AV, 2, "complete")], AV, B);
ok("the base of a pair can be another arm", pr3.gained === 1 && pr3.lost === 1 && near(pr3.p, signP(1, 1)));
const bc = St.byChord(runs);
ok("the split is the median chord and the halves partition the missions", bc.split === 953 && bc.low[REF].n === 5 && bc.high[REF].n === 1 && bc.low[AV].n === 3 && bc.low[AV].complete === 0 && bc.high[AV].complete === 3 && bc.high[REF].complete === 1 && bc.low[REF].complete === 0);
ok("no flights gives a NaN split", Number.isNaN(St.byChord([]).split));

console.log("3  THE VERDICT");
const mk = (done, o = {}) => ({ n: 60, complete: done, energyOut: 0, collided: 16, left: 4, medianTime: 480, medianEnergy: 2.2e6, pathOverChord: 1.15, ...o });
const cells = (o = {}) => ({ [REF]: mk(12, { collided: 17 }), [B]: mk(38), [SL]: mk(35, { collided: 14 }), [AV]: mk(38, { collided: 11, pathOverChord: 1.3, medianEnergy: 2.4e6 }), ...o });
const J = (c, ctl = true) => St.judge(c, ctl), base = cells();
ok("5 fewer collisions than @2.5, completed within 2, 3 energy-out: SUPPORTED", J(cells({ [AV]: mk(36, { collided: 11, energyOut: 3 }) })).verdict === "SUPPORTED");
ok("4 fewer collisions fail V1; 5 and more hold it", !J(cells({ [AV]: mk(38, { collided: 12 }) })).s1 && J(cells({ [AV]: mk(38, { collided: 11 }) })).s1 && J(cells({ [AV]: mk(38, { collided: 0 }) })).s1);
ok("3 fewer completed than @2.5 fail V2; 2 fewer and more hold it", !J(cells({ [AV]: mk(35, { collided: 11 }) })).s2 && J(cells({ [AV]: mk(36, { collided: 11 }) })).s2 && J(cells({ [AV]: mk(50, { collided: 11 }) })).s2);
ok("4 energy-out fail V3; 3 hold it", !J(cells({ [AV]: mk(38, { collided: 11, energyOut: 4 }) })).s3 && J(cells({ [AV]: mk(38, { collided: 11, energyOut: 3 }) })).s3);
ok("one test holding is PARTLY SUPPORTED, two too, none is NOT SUPPORTED", J(cells({ [AV]: mk(10, { collided: 30, energyOut: 9 }) })).verdict === "NOT SUPPORTED" && J(cells({ [AV]: mk(10, { collided: 30, energyOut: 0 }) })).verdict === "PARTLY SUPPORTED" && J(cells({ [AV]: mk(10, { collided: 0, energyOut: 0 }) })).verdict === "PARTLY SUPPORTED");
ok("Q1 is the controls flag, defaulting to held; Q2 to Q4 are V1 to V3; Q5 is SUPPORTED", J(base, false).e.Q1 === false && J(base).e.Q1 === true && St.judge(base).e.Q1 === true && J(base).e.Q2 === J(base).s1 && J(base).e.Q3 === J(base).s2 && J(base).e.Q4 === J(base).s3 && J(base).e.Q5 === (J(base).verdict === "SUPPORTED") && J(base).e.Q5);
ok("Q6: the avoid arm collides less than @2.5, by any amount, not equal", J(cells({ [AV]: mk(38, { collided: 15 }) })).e.Q6 && !J(cells({ [AV]: mk(38, { collided: 16 }) })).e.Q6);
ok("Q7: its path over chord is higher than @2.5's, not equal", J(cells({ [AV]: mk(38, { collided: 11, pathOverChord: 1.16 }) })).e.Q7 && !J(cells({ [AV]: mk(38, { collided: 11, pathOverChord: 1.15 }) })).e.Q7 && !J(cells({ [AV]: mk(38, { collided: 11, pathOverChord: NaN }) })).e.Q7);
ok("Q8: its left count is at most @2.5's plus 3, 4 more is a miss", J(cells({ [AV]: mk(38, { collided: 11, left: 7 }) })).e.Q8 && !J(cells({ [AV]: mk(38, { collided: 11, left: 8 }) })).e.Q8 && J(cells({ [AV]: mk(38, { collided: 11, left: 0 }) })).e.Q8);
ok("Q9: its median energy is higher than @2.5's, not equal", J(cells({ [AV]: mk(38, { collided: 11, medianEnergy: 2.3e6 }) })).e.Q9 && !J(cells({ [AV]: mk(38, { collided: 11, medianEnergy: 2.2e6 }) })).e.Q9 && !J(cells({ [AV]: mk(38, { collided: 11, medianEnergy: NaN }) })).e.Q9);
const empty = St.judge({}, true), noB = St.judge({ [AV]: base[AV] }, true);
ok("empty cells are a miss and NOT SUPPORTED, never a throw", empty.verdict === "NOT SUPPORTED" && !empty.s1 && !empty.s2 && !empty.s3 && !empty.e.Q6 && !empty.e.Q7 && !empty.e.Q8 && !empty.e.Q9 && empty.e.Q1);
ok("a missing @2.5 fails V1, V2 and Q6 to Q9; the avoid arm's own energy test still reads", !noB.s1 && !noB.s2 && noB.s3 && !noB.e.Q6 && !noB.e.Q7 && !noB.e.Q8 && !noB.e.Q9);

console.log("4  THE CONTROLS");
const ms = E.missions(1, 2).placed, rec = () => ({ status: "x", ticks: 5, path: 2, energyUsed: 3, t: null });
const c1 = St.controlCheck(rec, rec, rec, ms);
ok("flights alike are 2 x (3 + 2) = 10 checks and ok", c1.ok && c1.checked === 10 && c1.bad.length === 0);
const seenS = [], seenE = [], seenB = []; St.controlCheck((p, m, a, o) => { seenS.push([a, o.seconds]); return rec(); }, (p, m, a, o) => { seenE.push([a, o.seconds]); return rec(); }, (p, m, a) => { seenB.push(a); return rec(); }, ms.slice(0, 1));
ok("the new loop flies the reference, @2.5 and @1.5, then the reference and @2.5 again, all at 450 s", seenS.map((x) => x[0]).join() === [REF, B, SL, REF, B].join() && seenS.every((x) => x[1] === 450), seenS.map((x) => x[0]).join());
ok("flyCapped is asked for the three fixed arms, flyMission for the reference and @2.5", seenE.map((x) => x[0]).join() === [REF, B, SL].join() && seenE.every((x) => x[1] === 450) && seenB.join() === [REF, SB.DESIGNATED].join());
for (const k of ["status", "ticks", "path", "energyUsed", "t"]) { const c = St.controlCheck((p, m, a) => ({ ...rec(), [k]: k === "status" ? "y" : 99 }), rec, rec, ms.slice(0, 1)); ok(`a new-loop flight that differs in ${k} is named`, !c.ok && c.bad[0] === `${REF} seed 1` && c.bad.length === 5 && c.bad.includes(`${REF} (flyMission) seed 1`), c.bad.join("|")); }
ok("the arm, the cap, the turn flag and the rule's counts are not compared", St.controlCheck((p, m, a) => ({ ...rec(), arm: a, cap: 1, turn: true, fires: 2, turns: 3, stuck: 4 }), rec, rec, ms.slice(0, 1)).ok);
ok("no missions is not ok", !St.controlCheck(rec, rec, rec, []).ok);
const real = St.controlCheck(undefined, undefined, undefined, E.missions(1, 1).placed);
ok("the real flights of seed 1 are the same in all five comparisons", real.ok && real.checked === 5, JSON.stringify(real.bad));

console.log("5  THE TEXT AND THE COMMAND");
const tab = St.table(sum, "TITLE").split("\n");
ok("the table has a title, an exact header and a row per arm flown", tab.length === 4 && tab[0] === "TITLE" && tab[1] === `  ${"arm".padEnd(30)}   n done  nrg coll ship berg left  tmo   t(s)    MJ    J/m   p/c   fire   turn   stuk`, JSON.stringify(tab[1]));
ok("the reference row", tab[2] === `  ${REF.padEnd(30)}   6    1    1    2    1    1    1    1    400  2.40   2000  1.20      0      0      0`, JSON.stringify(tab[2]));
ok("the avoid row", tab[3] === `  ${AV.padEnd(30)}   6    3    0    2    1    1    0    1    700  1.60   1440  1.50    150     70     30`, JSON.stringify(tab[3]));
ok("a missing median is a dash", St.table(St.summarize([fl(REF, 1, "collided")]), "T").split("\n")[2].includes("     -     -"));
ok("joules a metre of flights that went nowhere are NaN, of a short path are the ratio", Number.isNaN(St.summarize([fl(REF, 1, "collided", { path: 0 })])[REF].jPerM) && near(St.summarize([fl(REF, 1, "collided", { path: 0.5, energyUsed: 1 })])[REF].jPerM, 2));
const all = [...runs, fl(B, 1, "complete"), fl(SL, 1, "complete")];
const pl = St.pairedLines(all);
ok("paired lines: @2.5, @1.5 and the avoid arm against the reference, then the avoid arm against @2.5 and @1.5, exact", pl.length === 5 && pl[2] === `  ${AV.padEnd(30)} against the reference:   2 gained,   0 lost (p 0.500)` && pl[3] === `  ${AV.padEnd(30)} against @2.5 :   0 gained,   0 lost (p 1.000)` && pl[4] === `  ${AV.padEnd(30)} against @1.5 :   0 gained,   0 lost (p 1.000)`, pl.join("|"));
ok("an arm not flown has no line, and without the avoid arm there are no avoid lines", St.pairedLines(runs).length === 3 && St.pairedLines(all, false).length === 2 && St.pairedLines([fl(REF, 1, "complete")]).length === 0);
const vt = St.verdictText(J(base));
ok("the verdict text names the arm, each test and the verdict", vt[0] === `${AV}: V1 HOLDS, V2 HOLDS, V3 HOLDS -> SUPPORTED`, vt[0]);
ok("the predictions line scores every one", /^predictions held: Q1 held, Q2 held, Q3 held, Q4 held, Q5 held, Q6 held, Q7 held, Q8 held, Q9 held$/.test(vt[1]), vt[1]);
ok("a failing test reads FAILS", St.verdictText(J(cells({ [AV]: mk(1) })))[0].includes("V1 FAILS"));
const run = (argv, io = {}) => { const o = [], e = []; const code = St.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), controls: () => ({ ok: true, checked: 10, bad: [] }), ...io }); return { code, out: o.join("\n"), err: e.join("\n") }; };
let flown = 0;
const fakeFly = (p, m, arm) => { flown++; return { ...fl(arm, m.seed, arm === AV ? "complete" : "collided", { fires: arm === AV ? 10 : 0, turns: arm === AV ? 4 : 0, stuck: arm === AV ? 2 : 0 }), chord: m.chord, draws: m.draws }; };
const fakeMs = (first, n) => ({ placed: Array.from({ length: n }, (_, i) => ({ seed: first + i, chord: 900 + i, draws: 7 })), skipped: [5], short: false });
const d = run(["--set", "dev", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("a DEV run flies four arms on each mission and exits 0", d.code === 0 && flown === 8);
ok("DEV says the rule is not degenerate, prints no verdict and its set line", /DEV sanity: the rule is NOT degenerate \(it fires and turns\); DEV is not a result/.test(d.out) && !/SUPPORTED/.test(d.out) && /DEV set: 2 missions of 900 to 1050 m \(skipped seeds: 1\), 4 arms, 1200 s a mission/.test(d.out));
ok("the rule line gives its fires, turns, stuck and the stuck share", /the rule on avoid@2\.5: fires 20, turns 8, stuck 4 \(stuck over fires 20\.0 %\)/.test(d.out));
const dd = run(["--set", "dev", "--seeds", "1"], { fly: (p, m, arm) => ({ ...fakeFly(p, m, arm), fires: 0, turns: 0, stuck: 0 }), missions: fakeMs });
ok("a rule that never fires is called DEGENERATE on DEV, and so is one that never turns", /IS DEGENERATE \(it never fires or never turns\)/.test(dd.out) && /IS DEGENERATE/.test(run(["--set", "dev", "--seeds", "1"], { fly: (p, m, arm) => ({ ...fakeFly(p, m, arm), turns: 0 }), missions: fakeMs }).out) && /IS DEGENERATE/.test(run(["--set", "dev", "--seeds", "1"], { fly: (p, m, arm) => ({ ...fakeFly(p, m, arm), fires: 0 }), missions: fakeMs }).out));
ok("a rule that fires once and turns once is not degenerate on DEV", /is NOT degenerate/.test(run(["--set", "dev", "--seeds", "1"], { fly: (p, m, arm) => ({ ...fakeFly(p, m, arm), fires: arm === AV ? 1 : 0, turns: arm === AV ? 1 : 0, stuck: 0 }), missions: fakeMs }).out));
ok("the controls line says it passed; failed controls are named", /controls: the fixed arms are subEnergyNav.flyCapped's flights, the reference and @2.5 are subMissionNav.flyMission's \(10 flights\)/.test(d.out) && /controls FAILED \(2 of 10\): a, b/.test(run(["--seeds", "1"], { fly: fakeFly, missions: fakeMs, controls: () => ({ ok: false, checked: 10, bad: ["a", "b"] }) }).out));
ok("a short set says SHORT", /\(skipped seeds: 1, SHORT\)/.test(run(["--seeds", "1"], { fly: fakeFly, missions: (f, n) => ({ ...fakeMs(f, n), short: true }) }).out));
const h = run(["--set", "held22", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("HELD22 flies four arms, prints the verdict and the paired lines with the base arms", h.code === 0 && /HELD22 set: 2 missions .*4 arms/.test(h.out) && /avoid@2\.5: V1 /.test(h.out) && /avoid@2\.5 +against @2\.5 /.test(h.out));
ok("by-chord tables are printed with the split", /by chord \(split at the median (900\.5|901) m/.test(h.out));
ok("a bad set, seeds or argument is refused, and --cell is gone", run(["--set", "nope"]).code === 2 && run(["--seeds", "0"]).code === 2 && run(["--seeds", "1.5"]).code === 2 && run(["--seeds", "x"]).code === 2 && run(["--wat"]).code === 2 && run(["--cell", "avoid@2.5"]).code === 2);
ok("--write goes with HELD22 or HELD23 only", run(["--set", "dev", "--write"], { fly: fakeFly, missions: fakeMs }).code === 2 && /goes with --set held22 or held23 only/.test(run(["--set", "dev", "--write"]).err));
const writes = [];
const w = run(["--set", "held22", "--seeds", "1", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => false, writeFile: (p, c) => writes.push([p, c]) });
ok("--write puts one line per flight in the file and says so", w.code === 0 && writes.length === 1 && /subAvoidMissionHeld22\.jsonl$/.test(writes[0][0]) && writes[0][1].trim().split("\n").length === 4 && /wrote 4 flights to brain\/subAvoidMissionHeld22\.jsonl/.test(w.out));
ok("the lines are JSON with the set and the flight", JSON.parse(writes[0][1].split("\n")[0]).set === "held22" && JSON.parse(writes[0][1].split("\n")[0]).arm === REF && JSON.parse(writes[0][1].split("\n")[0]).draws === 7);
const w2 = run(["--set", "held22", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => true, writeFile: () => { throw new Error("must not write"); } });
ok("a second --write is refused before any flight, naming the set and its file", w2.code === 2 && /subAvoidMissionHeld22\.jsonl exists: HELD22 is read once and is not flown again/.test(w2.err));
const w3 = [], hw = run(["--set", "held23", "--seeds", "1", "--write"], { fly: fakeFly, missions: fakeMs, exists: (p) => /Held22/.test(p), writeFile: (p, c) => w3.push([p, c]) });
ok("HELD23 writes its own file even where HELD22's exists, and says so", hw.code === 0 && w3.length === 1 && /subAvoidMissionHeld23\.jsonl$/.test(w3[0][0]) && /wrote 4 flights to brain\/subAvoidMissionHeld23\.jsonl/.test(hw.out) && JSON.parse(w3[0][1].split("\n")[0]).set === "held23" && /HELD23 set: 1 missions/.test(hw.out));
const hw2 = run(["--set", "held23", "--write"], { fly: fakeFly, missions: fakeMs, exists: (p) => /Held23/.test(p), writeFile: () => { throw new Error("must not write"); } });
ok("a second HELD23 --write is refused naming HELD23 and its file", hw2.code === 2 && /subAvoidMissionHeld23\.jsonl exists: HELD23 is read once/.test(hw2.err));
const seedsSeen = []; run(["--set", "held23", "--seeds", "2"], { fly: fakeFly, missions: (f, n) => { seedsSeen.push([f, n]); return fakeMs(f, n); } });
ok("HELD23 asks for its missions from seed 20,241", JSON.stringify(seedsSeen) === "[[20241,2]]");
const nf = flown; run(["--set", "held22", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => true });
ok("the refusal flies nothing", flown === nf);
const cli = path.join(HERE, "subAvoidMissionStudy.mjs"), bad = spawnSync(process.execPath, [cli, "--set", "nope"], { encoding: "utf8", timeout: 60000 });
ok("a child process with a bad set exits 2 and flies nothing", bad.status === 2 && /--set needs one of/.test(bad.stderr) && bad.stdout === "");
const imp = spawnSync(process.execPath, ["-e", `import(${JSON.stringify(new URL("./subAvoidMissionStudy.mjs", import.meta.url).href)})`], { encoding: "utf8", timeout: 60000 });
ok("importing the study runs nothing and prints nothing", imp.status === 0 && imp.stdout === "" && imp.stderr === "", imp.stdout.slice(0, 80));
ok("a child process with a bad argument exits 2", spawnSync(process.execPath, [cli, "--wat"], { encoding: "utf8" }).status === 2);

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
