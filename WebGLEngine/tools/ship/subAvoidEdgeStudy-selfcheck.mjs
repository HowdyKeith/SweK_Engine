// WebGLEngine/tools/ship/subAvoidEdgeStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subAvoidEdgeStudy-selfcheck.mjs      (about 25 s: the constants, the summary, the pairs, the verdict, the controls on injected flights and on real ones, the exact text, the command)
//
// WHAT THIS HOLDS (the study is tools/ship/subAvoidEdgeStudy.mjs; the registration is "FOLLOW-UP 29 [SERIES B], Step 2" of brain/SUB_FIELD_NAV_WIP.md; the flight code is brain/subAvoidEdgeMissionNav.mjs, held by its own gate):
//   1  THE CONSTANTS   the file, the sets, the thresholds, the arms
//   2  THE SUMMARY     counts by outcome and by what was hit, medians, joules a metre, path over chord, the rule's fires, turns, stuck ticks and the new trigger's ticks; the pairs, the chord halves
//   3  THE VERDICT     C1 to C4 at their boundaries, the verdict for each count, P1 to P6, a missing cell a miss
//   4  THE CONTROLS    the registered flights reproduced, what is named when one is not, the real flights
//   5  THE TEXT AND THE COMMAND   exact text, arguments, the write and its refusal, a fake flight run, a child process
//
// SABOTAGE LOG (serial, in place, a mutant at a time, 85 listed mutants of subAvoidEdgeStudy.mjs: the file and the sets, each threshold both ways, the arms, the summary's columns and counts, the pairs and their order, the chord halves, each test's comparison and boundary, the verdict counts, the prediction flags and P9's two parts, the null change, the controls, the arguments, refusals, text and write): 74 red on the first pass, 1 did not apply, 10 survived.
//   Closed by rows added, all re-run RED: ship against berg counts, P6 against three tests holding, the reshuffle kind when only one of C1 and C2 holds, the paired lines' order, the text of C1, the `--seeds` message, the prediction line's held and missed, the DEV sanity's second condition (the plan keeps 40 m but the rule never fires), and the controls flag in the verdict: 10 of 10.
//   LEFT, said plainly, both EQUIVALENT: `median(chords)` without the empty guard (median of nothing is NaN either way); the main guard -> true (killed by a worker restart on its run, EQUIVALENT under the import check: process.argv[1] is undefined for `node -e`).
// 85 listed in all: 83 red, 2 left (2 equivalent). NOT CHECKED, said plainly: the HELD29 flights themselves (flown once); the flight code is brain/subAvoidEdgeMissionNav.mjs, held by its own gate; a real one-mission DEV run IS in this gate.
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as St from "./subAvoidEdgeStudy.mjs";
import * as A from "../../brain/subAvoidEdgeMissionNav.mjs";
import * as AM from "../../brain/subAvoidMissionNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import { signP } from "./subNoiseStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const REF = E.REFERENCE, B = E.armOf(2.5), AV = AM.DESIGNATED, ST = A.DESIGNATED, HERE = path.dirname(fileURLToPath(import.meta.url));
const fl = (arm, seed, status, o = {}) => ({ arm, seed, status, complete: status === "complete", hit: status === "collided" ? "ship" : null, legs: status === "complete" ? 3 : 1, t: status === "complete" ? 500 : null, path: 1000, ticks: 10000, chord: 900 + seed, energyUsed: 2e6, fires: 0, turns: 0, stuck: 0, edgeFires: 0, ...o });

console.log("1  THE CONSTANTS");
ok("the file and the sets: DEV 30 from seed 1, HELD29 60 from seed 20,481 (after F24's reserved start)", St.OUT === "brain/subAvoidEdgeHeld29.jsonl" && St.OUTS.held29 === St.OUT && Object.isFrozen(St.OUTS) && St.SETS.dev.first === 1 && St.SETS.dev.n === 30 && St.SETS.held29.first === 20481 && St.SETS.held29.n === 60 && Object.isFrozen(St.SETS) && Object.keys(St.SETS).join() === "dev,held29");
ok("the thresholds are 4 fewer exits, 3 more done, 3 of collision slack and 3 energy-out; five control missions at 450 s", St.THRESH.fewerExits === 4 && St.THRESH.moreDone === 3 && St.THRESH.collSlack === 3 && St.THRESH.energyOut === 3 && Object.isFrozen(St.THRESH) && St.CONTROL_MISSIONS === 5 && St.CONTROL_SECONDS === 450);
ok("the base arm is @2.5, the comparison's reference avoid@2.5 and the designated arm avoidedge@2.5", St.BASE === B && St.AVOID === "avoid@2.5" && St.DESIGNATED === "avoidedge@2.5");
ok("the sets fly the reference, @2.5, avoid@2.5 and avoidedge@2.5", JSON.stringify(St.armsFor()) === JSON.stringify([REF, B, AV, ST]) && St.armsFor().length === 4);

console.log("2  THE SUMMARY AND THE PAIRS");
const runs = [
    fl(REF, 1, "collided"), fl(REF, 2, "complete", { t: 400, energyUsed: 2.4e6, path: 1200, chord: 1000 }), fl(REF, 3, "energy-out"), fl(REF, 4, "timeout"), fl(REF, 5, "left"), fl(REF, 6, "collided", { hit: "berg" }),
    fl(ST, 1, "complete", { t: 600, energyUsed: 1.5e6, path: 1200, chord: 1000, fires: 100, turns: 60, stuck: 20, edgeFires: 20 }), fl(ST, 2, "complete", { t: 800, energyUsed: 1.7e6, path: 1500, chord: 1000, fires: 50, turns: 10, stuck: 10, edgeFires: 10 }), fl(ST, 3, "complete", { t: 700, energyUsed: 1.6e6, path: 1800, chord: 1000 }), fl(ST, 4, "collided", { hit: "berg" }), fl(ST, 5, "timeout"), fl(ST, 6, "collided"),
];
const sum = St.summarize(runs), r0 = sum[REF], a0 = sum[ST];
ok("only the arms flown have cells", Object.keys(sum).length === 2 && !sum[B] && !sum[AV]);
ok("the reference's counts, ship and berg split", r0.n === 6 && r0.complete === 1 && r0.energyOut === 1 && r0.collided === 2 && r0.hitShip === 1 && r0.hitBerg === 1 && r0.left === 1 && r0.timeout === 1 && r0.other === 0);
ok("the designated arm's counts", a0.n === 6 && a0.complete === 3 && a0.energyOut === 0 && a0.collided === 2 && a0.hitShip === 1 && a0.hitBerg === 1 && a0.left === 0 && a0.timeout === 1);
ok("median time and energy are of the completed missions only", r0.medianTime === 400 && r0.medianEnergy === 2.4e6 && a0.medianTime === 700 && a0.medianEnergy === 1.6e6);
ok("joules a metre are energy over path of every flight; legs are the mean", near(r0.jPerM, (2.4e6 + 5 * 2e6) / (1200 + 5000)) && near(a0.jPerM, (1.5e6 + 1.7e6 + 1.6e6 + 3 * 2e6) / (1200 + 1500 + 1800 + 3000)) && near(r0.legs, 8 / 6) && near(a0.legs, 12 / 6));
ok("path over chord is the median over the completed missions", near(r0.pathOverChord, 1.2) && near(a0.pathOverChord, 1.5));
ok("fires, turns and stuck ticks are summed, the new trigger's ticks are summed; the stuck share is stuck over fires", a0.fires === 150 && a0.turns === 70 && a0.stuck === 30 && a0.edgeFires === 30 && near(a0.stuckShare, 0.2) && r0.fires === 0 && r0.edgeFires === 0 && Number.isNaN(r0.stuckShare));
ok("one fire gives a stuck share of stuck over one; a flight with no counts recorded counts zero", near(St.summarize([fl(ST, 1, "collided", { fires: 1, turns: 1, stuck: 1 })])[ST].stuckShare, 1) && near(St.summarize([fl(ST, 1, "collided", { fires: 1, stuck: 0 })])[ST].stuckShare, 0) && (() => { const c = St.summarize([{ ...fl(REF, 1, "collided"), fires: undefined, turns: undefined, stuck: undefined, edgeFires: undefined }])[REF]; return c.fires === 0 && c.edgeFires === 0 && c.turns === 0 && c.stuck === 0; })());
ok("a status of the vessel's own is counted in other; no completed missions gives NaN medians", St.summarize([fl(REF, 1, "capsized")])[REF].other === 1 && Number.isNaN(St.summarize([fl(REF, 1, "collided")])[REF].medianTime) && Number.isNaN(St.summarize([fl(REF, 1, "collided")])[REF].pathOverChord) && Number.isNaN(St.summarize([fl(REF, 1, "collided")])[REF].medianEnergy));
const pr = St.paired(runs, ST);
ok("paired against the reference: seeds 1 and 3 gained, none lost, the sign test", pr.gained === 2 && pr.lost === 0 && near(pr.p, signP(2, 0)));
const pr2 = St.paired([...runs, fl(REF, 7, "complete"), fl(ST, 7, "collided"), fl(ST, 8, "complete")], ST);
ok("a loss is counted and a mission only one arm flew is not", pr2.gained === 2 && pr2.lost === 1);
const pr3 = St.paired([fl(AV, 1, "complete"), fl(AV, 2, "collided"), fl(ST, 1, "collided"), fl(ST, 2, "complete")], ST, AV);
ok("the base of a pair can be another arm", pr3.gained === 1 && pr3.lost === 1 && near(pr3.p, signP(1, 1)));
const bc = St.byChord(runs);
ok("the split is the median chord and the halves partition the missions", bc.split === 953 && bc.low[REF].n === 5 && bc.high[REF].n === 1 && bc.low[ST].n === 3 && bc.high[ST].complete === 3);
ok("no flights gives a NaN split; a mission whose chord is the split is in the low half", Number.isNaN(St.byChord([]).split) && (() => { const b = St.byChord([fl(REF, 1, "complete"), fl(REF, 2, "complete"), fl(REF, 3, "collided")]); return b.split === 902 && b.low[REF].n === 2 && b.high[REF].n === 1; })());

ok("ship and berg collisions are counted apart: two ship hits and one berg hit", (() => { const c = St.summarize([fl(REF, 1, "collided"), fl(REF, 2, "collided"), fl(REF, 3, "collided", { hit: "berg" })])[REF]; return c.hitShip === 2 && c.hitBerg === 1 && c.collided === 3; })());
console.log("3  THE VERDICT");
const mk = (done, o = {}) => ({ n: 60, complete: done, energyOut: 0, collided: 4, left: 10, medianTime: 480, medianEnergy: 2.2e6, pathOverChord: 1.15, ...o });
const cells = (o = {}) => ({ [REF]: mk(12), [B]: mk(40), [AV]: mk(43), [ST]: mk(46, { left: 6 }), ...o });
const J = (c, ctl = true, nl = false) => St.judge(c, ctl, nl), base = cells();
ok("4 fewer exits, 3 more done, collisions +3, 3 energy-out: SUPPORTED", J(cells({ [ST]: mk(46, { left: 6, collided: 7, energyOut: 3 }) })).verdict === "SUPPORTED");
ok("3 fewer exits fail C1; 4 and more hold it", !J(cells({ [ST]: mk(46, { left: 7 }) })).c1 && J(cells({ [ST]: mk(46, { left: 6 }) })).c1 && J(cells({ [ST]: mk(46, { left: 0 }) })).c1);
ok("2 more done fail C2; 3 and more hold it", !J(cells({ [ST]: mk(45, { left: 6 }) })).c2 && J(cells({ [ST]: mk(46, { left: 6 }) })).c2 && J(cells({ [ST]: mk(60, { left: 6 }) })).c2);
ok("collisions 4 more than avoid@2.5's fail C3; 3 more hold it", !J(cells({ [ST]: mk(46, { left: 6, collided: 8 }) })).c3 && J(cells({ [ST]: mk(46, { left: 6, collided: 7 }) })).c3 && J(cells({ [ST]: mk(46, { left: 6, collided: 0 }) })).c3);
ok("4 energy-out fail C4; 3 hold it", !J(cells({ [ST]: mk(46, { left: 6, energyOut: 4 }) })).c4 && J(cells({ [ST]: mk(46, { left: 6, energyOut: 3 }) })).c4);
ok("none holding is NOT SUPPORTED, one to three PARTLY SUPPORTED", J(cells({ [ST]: mk(10, { left: 20, collided: 30, energyOut: 9 }) })).verdict === "NOT SUPPORTED" && J(cells({ [ST]: mk(10, { left: 20, collided: 30, energyOut: 0 }) })).verdict === "PARTLY SUPPORTED" && J(cells({ [ST]: mk(46, { left: 6, energyOut: 9 }) })).verdict === "PARTLY SUPPORTED" && J(cells({ [ST]: mk(10, { left: 0, collided: 4, energyOut: 9 }) })).verdict === "PARTLY SUPPORTED");
ok("P2 follows C1 and P3 follows C2 apart: exits down by 4 but done up by 2 gives P2 held, P3 missed", (() => { const j = J(cells({ [ST]: mk(45, { left: 6 }) })); return j.e.P2 === true && j.e.P3 === false && j.c1 && !j.c2; })() && (() => { const j = J(cells({ [ST]: mk(46, { left: 7 }) })); return j.e.P2 === false && j.e.P3 === true; })());
ok("P1 is the controls flag (default held); P2 to P5 are C1 to C4; P6 is SUPPORTED; there are ten", J(base, false).e.P1 === false && J(base).e.P1 === true && St.judge(base).e.P1 === true && J(base).e.P2 === J(base).c1 && J(base).e.P3 === J(base).c2 && J(base).e.P4 === J(base).c3 && J(base).e.P5 === J(base).c4 && J(base).e.P6 && Object.keys(J(base).e).join() === "P1,P2,P3,P4,P5,P6,P7,P8,P9,P10" && !J(cells({ [ST]: mk(10, { left: 20 }) })).e.P6);
const empty = St.judge({}, true), noB = St.judge({ [ST]: base[ST] }, true);
ok("empty cells are NOT SUPPORTED with every test a miss, never a throw", empty.verdict === "NOT SUPPORTED" && !empty.c1 && !empty.c2 && !empty.c3 && !empty.c4 && empty.e.P1);
ok("a missing avoid@2.5 fails C1 to C3; C4 still reads the designated arm's own energy-out", !noB.c1 && !noB.c2 && !noB.c3 && noB.c4);

ok("P9 is the null-change flag (default missed): judge(base, true, true).e.P9 holds and the default does not", J(base, true, true).e.P9 === true && J(base).e.P9 === false && St.judge(base, true).e.P9 === false && St.judge({}, true, 1).e.P9 === true);
const nc = (a, b) => St.nullChange([fl(AV, 1, a), fl(AV, 2, "complete"), fl(ST, 1, b), fl(ST, 2, "complete")]);
ok("a null change is the same status on every mission both flew, with at least one mission", nc("complete", "complete") && nc("left", "left") && !nc("complete", "left") && !nc("collided", "complete") && !St.nullChange([]) && !St.nullChange([fl(AV, 1, "complete")]) && !St.nullChange([fl(ST, 1, "complete")]) && !St.nullChange([fl(AV, 1, "complete"), fl(ST, 2, "complete")]) && St.nullChange([fl(AV, 1, "complete"), fl(ST, 1, "complete"), fl(ST, 2, "collided")]) && !St.nullChange([fl(AV, 1, "complete"), fl(AV, 2, "left"), fl(ST, 1, "complete"), fl(ST, 2, "complete")]));
ok("P9 is a null change OR a reshuffle: it fails when C1 or C2 holds and the outcomes differ, holds when neither holds and they differ (kind reshuffle), holds on a null change (kind null, whatever C1 and C2 say)", (() => { const w = J(cells({ [ST]: mk(46, { left: 6 }) })), x = J(cells({ [ST]: mk(10, { left: 20 }) })), y = J(cells({ [ST]: mk(46, { left: 7 }) })), z = J(cells({ [ST]: mk(45, { left: 6 }) })), nn = J(base, true, true), n2 = J(cells({ [ST]: mk(46, { left: 6 }) }), true, true); return !w.e.P9 && w.kind === null && x.e.P9 && x.kind === "reshuffle" && y.e.P9 === false && z.e.P9 === false && nn.kind === "null" && nn.e.P9 && n2.kind === "null" && n2.e.P9; })());
ok("the verdict text names a reshuffle only when P9 holds without a null change", St.verdictText(J(cells({ [ST]: mk(10, { left: 20 }) })))[0].endsWith("(a RESHUFFLE: some missions differ in outcome from avoid@2.5 and neither C1 nor C2 holds)") && !/RESHUFFLE|NULL/.test(St.verdictText(J(base))[0]) && !/RESHUFFLE/.test(St.verdictText(J(base, true, true))[0]));
ok("P6 is SUPPORTED itself, not three tests: three holding is PARTLY SUPPORTED with P6 missed", (() => { const j = J(cells({ [ST]: mk(46, { left: 6, energyOut: 9 }) })); return j.verdict === "PARTLY SUPPORTED" && j.e.P6 === false; })());
ok("the kind is null when C1 holds and C2 fails, or C2 holds and C1 fails (neither a null change nor a reshuffle)", J(cells({ [ST]: mk(46, { left: 7 }) })).kind === null && J(cells({ [ST]: mk(45, { left: 6 }) })).kind === null);
ok("the verdict text names C1 on its own: C1 holds and C2 fails reads C1 HOLDS, C2 FAILS", St.verdictText(J(cells({ [ST]: mk(45, { left: 6 }) })))[0].startsWith(`${ST}: C1 HOLDS, C2 FAILS, C3 HOLDS, C4 HOLDS -> PARTLY SUPPORTED`));
ok("the predictions line reads held for a holding flag and missed for a failing one", /P1 held, P2 missed/.test(St.verdictText(J(cells({ [ST]: mk(10, { left: 20 }) })))[1]) && /P2 held/.test(St.verdictText(J(base))[1]));
ok("P7 is strictly more collisions than avoid@2.5's: 8 against 7 holds, 7 against 7 misses; P8 is strictly fewer completions: 42 against 43 holds, 43 against 43 misses", J(cells({ [ST]: mk(46, { left: 6, collided: 8 }) })).e.P7 && !J(cells({ [ST]: mk(46, { left: 6, collided: 4 }) })).e.P7 && J(cells({ [ST]: mk(42, { left: 6 }) })).e.P8 && !J(cells({ [ST]: mk(43, { left: 6 }) })).e.P8 && !St.judge({}, true).e.P7 && !St.judge({}, true).e.P8);
ok("P10 is the new trigger's ticks more than twice the old rule's (fires less the new trigger's): 70 of 100 holds (70 > 60), 66 of 100 does not (66 < 68); exactly twice (200 of 300) does not", J(cells({ [ST]: mk(46, { left: 6, fires: 100, edgeFires: 70 }) })).e.P10 && !J(cells({ [ST]: mk(46, { left: 6, fires: 100, edgeFires: 66 }) })).e.P10 && !J(cells({ [ST]: mk(46, { left: 6, fires: 300, edgeFires: 200 }) })).e.P10 && !St.judge({}, true).e.P10);
console.log("4  THE CONTROLS");
const ms = E.missions(1, 2).placed, rec = () => ({ status: "x", ticks: 5, path: 2, energyUsed: 3, t: null });
const c1 = St.controlCheck(rec, rec, ms);
ok("flights alike are 2 x 4 = 8 checks and ok", c1.ok && c1.checked === 8 && c1.bad.length === 0);
const seenS = [], seenA = []; St.controlCheck((p, m, a, o) => { seenS.push([a, o.seconds, o.trigger]); return rec(); }, (p, m, a, o) => { seenA.push([a, o.seconds, o.trigger]); return rec(); }, ms.slice(0, 1));
ok("here the reference, @2.5, avoid@2.5 and avoidedge@2.5 with the trigger OFF (trigger false), all at 450 s", seenS.map((x) => x[0]).join() === [REF, B, AV, ST].join() && seenS.every((x) => x[1] === 450) && seenS.map((x) => x[2]).join() === ",,,false", seenS.map((x) => x[0]).join());
ok("subAvoidMissionNav is asked for the reference, @2.5 and avoid@2.5 three times and avoid@2.5 for the fourth, at 450 s, with no relax", seenA.map((x) => x[0]).join() === [REF, B, AV, AV].join() && seenA.every((x) => x[1] === 450 && x[2] === undefined));
for (const k of ["status", "ticks", "path", "energyUsed", "t"]) { const c = St.controlCheck((p, m, a) => ({ ...rec(), [k]: k === "status" ? "y" : 99 }), rec, ms.slice(0, 1)); ok(`a flight that differs in ${k} is named, all four`, !c.ok && c.bad.length === 4 && c.bad[0] === `${REF} seed 1` && c.bad[3] === `${ST} trigger off seed 1`, c.bad.join("|")); }
ok("the arm, the cap, the turn flag and the new trigger's ticks are not compared; fires and stuck are", St.controlCheck((p, m, a) => ({ ...rec(), arm: a, cap: 1, turn: true, edgeFires: 9 }), rec, ms.slice(0, 1)).ok && !St.controlCheck((p, m, a) => ({ ...rec(), fires: 2 }), rec, ms.slice(0, 1)).ok && !St.controlCheck((p, m, a) => ({ ...rec(), stuck: 2 }), rec, ms.slice(0, 1)).ok);
ok("no missions is not ok", !St.controlCheck(rec, rec, []).ok);
const real = St.controlCheck(undefined, undefined, E.missions(1, 1).placed);
ok("the real flights of seed 1 are the same in all four comparisons", real.ok && real.checked === 4, JSON.stringify(real.bad));

console.log("5  THE TEXT AND THE COMMAND");
const tab = St.table(sum, "TITLE").split("\n");
ok("the table has a title, an exact header and a row per arm flown", tab.length === 4 && tab[0] === "TITLE" && tab[1] === `  ${"arm".padEnd(30)}   n done  nrg coll ship berg left  tmo   t(s)    MJ    J/m   p/c   fire   turn   stuk   efir`, JSON.stringify(tab[1]));
ok("the reference row", tab[2] === `  ${REF.padEnd(30)}   6    1    1    2    1    1    1    1    400  2.40   2000  1.20      0      0      0      0`, JSON.stringify(tab[2]));
ok("the designated row", tab[3] === `  ${ST.padEnd(30)}   6    3    0    2    1    1    0    1    700  1.60   1440  1.50    150     70     30     30`, JSON.stringify(tab[3]));
ok("a missing median is a dash; no path gives NaN joules a metre, a short path the ratio", St.table(St.summarize([fl(REF, 1, "collided")]), "T").split("\n")[2].includes("     -     -") && Number.isNaN(St.summarize([fl(REF, 1, "collided", { path: 0 })])[REF].jPerM) && near(St.summarize([fl(REF, 1, "collided", { path: 0.5, energyUsed: 1 })])[REF].jPerM, 2));
const all = [...runs, fl(B, 1, "complete"), fl(AV, 1, "complete")];
const pl = St.pairedLines(all);
ok("paired lines: @2.5, avoid@2.5 and avoidedge@2.5 against the reference, then avoidedge@2.5 against @2.5 and avoid@2.5, exact", pl.length === 5 && pl[2] === `  ${ST.padEnd(30)} against the reference:   2 gained,   0 lost (p 0.500)` && pl[3] === `  ${ST.padEnd(30)} against @2.5     :   0 gained,   0 lost (p 1.000)` && pl[4] === `  ${ST.padEnd(30)} against avoid@2.5:   0 gained,   0 lost (p 1.000)`, pl.join("|"));
ok("an arm not flown has no line; without the designated arm there are no comparison lines", St.pairedLines(runs).length === 3 && St.pairedLines([fl(REF, 1, "complete")]).length === 0 && St.pairedLines(runs.filter((r) => r.arm !== ST)).length === 0 && St.pairedLines([...runs, fl(AV, 3, "complete")]).length === 4);
ok("the paired lines come in order: @2.5, avoid@2.5, then avoidedge@2.5 against the reference", pl[0].startsWith(`  ${B.padEnd(30)} against the reference:`) && pl[1].startsWith(`  ${AV.padEnd(30)} against the reference:`) && pl[2].startsWith(`  ${ST.padEnd(30)} against the reference:`));
const vt = St.verdictText(J(base));
ok("the verdict text names the arm, each test and the verdict", vt[0] === `${ST}: C1 HOLDS, C2 HOLDS, C3 HOLDS, C4 HOLDS -> SUPPORTED`, vt[0]);
ok("the predictions line scores every one", /^predictions held: P1 held, P2 held, P3 held, P4 held, P5 held, P6 held, P7 missed, P8 missed, P9 missed, P10 missed$/.test(vt[1]), vt[1]);
ok("the verdict text adds the null-change note only when P9 holds", /-> SUPPORTED$/.test(vt[0]) && St.verdictText(J(base, true, true))[0].endsWith("-> SUPPORTED (a NULL CHANGE: no mission differs in outcome from avoid@2.5)"));
ok("a failing test reads FAILS", St.verdictText(J(cells({ [ST]: mk(1, { left: 20 }) })))[0].includes("C1 FAILS"));
const run = (argv, io = {}) => { const o = [], e = []; const code = St.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), controls: () => ({ ok: true, checked: 8, bad: [] }), ...io }); return { code, out: o.join("\n"), err: e.join("\n") }; };
let flown = 0;
const fakeFly = (p, m, arm) => { flown++; return { ...fl(arm, m.seed, arm === ST ? "complete" : "collided", { fires: arm === ST ? 10 : 0, turns: arm === ST ? 4 : 0, stuck: arm === ST ? 2 : 0, edgeFires: arm === ST ? 1 : 0 }), chord: m.chord }; };
const fakeMs = (first, n) => ({ placed: Array.from({ length: n }, (_, i) => ({ seed: first + i, chord: 900 + i, draws: 7 })), skipped: [5], short: false });
const d = run(["--set", "dev", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("a DEV run flies four arms on each mission and exits 0", d.code === 0 && flown === 8);
ok("DEV says the new trigger fires, prints no verdict and its set line", /DEV sanity: the rule is NOT degenerate \(the new trigger fires\); DEV is not a result/.test(d.out) && !/SUPPORTED/.test(d.out) && /DEV set: 2 missions of 900 to 1050 m \(skipped seeds: 1\), 4 arms, 1200 s a mission/.test(d.out));
ok("the rule line gives fires, turns, stuck, the new trigger's ticks and the stuck share", /the rule on avoidedge@2\.5: fires 20, turns 8, stuck 4, new trigger 2 ticks \(stuck over fires 20\.0 %\)/.test(d.out));
ok("a branch never taken is called DEGENERATE on DEV; one taken once is not", /IS DEGENERATE \(the new trigger never fires\)/.test(run(["--set", "dev", "--seeds", "1"], { fly: (p, m, arm) => ({ ...fakeFly(p, m, arm), edgeFires: 0 }), missions: fakeMs }).out) && /is NOT degenerate/.test(run(["--set", "dev", "--seeds", "1"], { fly: fakeFly, missions: fakeMs }).out));
ok("the controls line says it passed; failed controls are named", /controls: the reference, @2\.5 and avoid@2\.5 are subAvoidMissionNav's flights and avoidedge@2\.5 with its trigger off is avoid@2\.5's \(8 flights\)/.test(d.out) && /controls FAILED \(2 of 8\): a, b/.test(run(["--seeds", "1"], { fly: fakeFly, missions: fakeMs, controls: () => ({ ok: false, checked: 8, bad: ["a", "b"] }) }).out));
ok("a short set says SHORT", /\(skipped seeds: 1, SHORT\)/.test(run(["--seeds", "1"], { fly: fakeFly, missions: (f, n) => ({ ...fakeMs(f, n), short: true }) }).out));
const h = run(["--set", "held29", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("HELD29 flies four arms, prints the verdict and the paired lines, and the by-chord tables", h.code === 0 && /HELD29 set: 2 missions .*4 arms/.test(h.out) && /avoidedge@2\.5: C1 /.test(h.out) && /avoidedge@2\.5 +against avoid@2\.5:/.test(h.out) && /by chord \(split at the median (900\.5|901) m/.test(h.out));
const sameFly = (p, m, arm) => ({ ...fakeFly(p, m, arm), status: arm === REF ? "collided" : "complete", complete: arm !== REF });
ok("a HELD29 run in which avoid@2.5 and avoidedge@2.5 end every mission alike says NULL CHANGE and P9 held; one where they differ (and neither C1 nor C2 holds) says RESHUFFLE and P9 held, not NULL CHANGE", /NULL CHANGE: no mission differs/.test(run(["--set", "held29", "--seeds", "2"], { fly: sameFly, missions: fakeMs }).out) && !/RESHUFFLE/.test(run(["--set", "held29", "--seeds", "2"], { fly: sameFly, missions: fakeMs }).out) && /P9 held/.test(run(["--set", "held29", "--seeds", "2"], { fly: sameFly, missions: fakeMs }).out) && /RESHUFFLE: some missions differ/.test(h.out) && !/NULL CHANGE/.test(h.out) && /P9 held/.test(h.out));
ok("a bad set, seeds or argument is refused", run(["--set", "nope"]).code === 2 && /--set needs one of dev, held29/.test(run(["--set", "nope"]).err) && run(["--seeds", "0"]).code === 2 && run(["--seeds", "1.5"]).code === 2 && run(["--seeds", "x"]).code === 2 && run(["--wat"]).code === 2 && run(["--set", "held22"]).code === 2);
ok("--write goes with HELD29 only", run(["--set", "dev", "--write"], { fly: fakeFly, missions: fakeMs }).code === 2 && /goes with --set held29 only/.test(run(["--set", "dev", "--write"]).err));
const writes = [];
const w = run(["--set", "held29", "--seeds", "1", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => false, writeFile: (p, c) => writes.push([p, c]) });
ok("--write puts one line per flight in the file, with the set and the flight, and says so", w.code === 0 && writes.length === 1 && /subAvoidEdgeHeld29\.jsonl$/.test(writes[0][0]) && writes[0][1].trim().split("\n").length === 4 && /wrote 4 flights to brain\/subAvoidEdgeHeld29\.jsonl/.test(w.out) && JSON.parse(writes[0][1].split("\n")[0]).set === "held29" && JSON.parse(writes[0][1].split("\n")[0]).arm === REF && JSON.parse(writes[0][1].split("\n")[0]).draws === 7);
const nf0 = flown, w2 = run(["--set", "held29", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => true, writeFile: () => { throw new Error("must not write"); } });
ok("a second --write is refused before any flight, naming the set and its file", w2.code === 2 && flown === nf0 && /subAvoidEdgeHeld29\.jsonl exists: HELD29 is read once and is not flown again/.test(w2.err));
ok("--seeds with a bad value says so, naming the whole-number rule", /--seeds needs a positive whole number/.test(run(["--seeds", "0"]).err));
ok("the DEV sanity needs the new trigger's ticks and nothing else: ticks on the old rule alone are DEGENERATE", /IS DEGENERATE/.test(run(["--set", "dev", "--seeds", "1"], { fly: (p, m, arm) => ({ ...fakeFly(p, m, arm), edgeFires: 0 }), missions: fakeMs }).out) && /is NOT degenerate/.test(run(["--set", "dev", "--seeds", "1"], { fly: (p, m, arm) => ({ ...fakeFly(p, m, arm), fires: 0, turns: 0, stuck: 0 }), missions: fakeMs }).out));
ok("failed controls make P1 missed in a HELD29 run and passing controls make it held", /P1 missed/.test(run(["--set", "held29", "--seeds", "2"], { fly: fakeFly, missions: fakeMs, controls: () => ({ ok: false, checked: 8, bad: ["a"] }) }).out) && /P1 held/.test(h.out));
const seedsSeen = []; run(["--set", "held29", "--seeds", "2"], { fly: fakeFly, missions: (f, n) => { seedsSeen.push([f, n]); return fakeMs(f, n); } });
ok("a blank line stands before the verdict, and each flight's mission draws are put beside it", /\n\navoidedge@2\.5: C1 /.test(h.out) && (() => { const wr = []; run(["--set", "held29", "--seeds", "1", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => false, writeFile: (q, c) => wr.push(c) }); return JSON.parse(wr[0].split("\n")[0]).draws === 7; })());
ok("one mission's chord is its own split, and it is in the low half", (() => { const b = St.byChord([fl(REF, 1, "complete")]); return b.split === 901 && b.low[REF].n === 1 && !b.high[REF]; })());
ok("HELD29 asks for its missions from seed 20,481", JSON.stringify(seedsSeen) === "[[20481,2]]");
const realRun = run(["--set", "dev", "--seeds", "1"], { controls: () => ({ ok: true, checked: 8, bad: [] }) });
ok("the default flight is the module's flyArm: a real one-mission DEV run flies avoidedge@2.5 (a row with its efir column) and says whether the trigger fires", realRun.code === 0 && new RegExp(`^  ${ST.replace(".", "\\.")} +1 `, "m").test(realRun.out) && /DEV sanity: the rule (is NOT|IS) /.test(realRun.out) && /the rule on avoidedge@2\.5: fires \d+, turns \d+, stuck \d+, new trigger \d+ ticks/.test(realRun.out), realRun.out.split("\n").slice(-2).join("|").slice(0, 150));
const cli = path.join(HERE, "subAvoidEdgeStudy.mjs"), bad = spawnSync(process.execPath, [cli, "--set", "nope"], { encoding: "utf8", timeout: 60000 });
ok("a child process with a bad set exits 2 and flies nothing", bad.status === 2 && /--set needs one of/.test(bad.stderr) && bad.stdout === "");
const imp = spawnSync(process.execPath, ["-e", `import(${JSON.stringify(new URL("./subAvoidEdgeStudy.mjs", import.meta.url).href)})`], { encoding: "utf8", timeout: 60000 });
ok("importing the study runs nothing and prints nothing", imp.status === 0 && imp.stdout === "" && imp.stderr === "", imp.stdout.slice(0, 80));
ok("a child process with a bad argument exits 2", spawnSync(process.execPath, [cli, "--wat"], { encoding: "utf8" }).status === 2);

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
