// WebGLEngine/tools/ship/subAvoidDirectionStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subAvoidDirectionStudy-selfcheck.mjs      (about 25 s: the constants, the summary, the pairs, the verdict, the controls on injected flights and on real ones, the exact text, the command)
//
// WHAT THIS HOLDS (the study is tools/ship/subAvoidDirectionStudy.mjs; the registration is "FOLLOW-UP 26 [SERIES B], Step 2" of brain/SUB_FIELD_NAV_WIP.md; the flight code is brain/subAvoidDirectionMissionNav.mjs, held by its own gate):
//   1  THE CONSTANTS   the file, the sets, the thresholds, the arms
//   2  THE SUMMARY     counts by outcome and by what was hit, medians, joules a metre, path over chord, the rule's fires, turns, stuck and slowed ticks; the pairs, the chord halves
//   3  THE VERDICT     Z1 to Z4 at their boundaries, the verdict for each count, V3 to V8, a missing cell a miss
//   4  THE CONTROLS    the registered flights reproduced, what is named when one is not, the real flights
//   5  THE TEXT AND THE COMMAND   exact text, arguments, the write and its refusal, a fake flight run, a child process
//
// SABOTAGE LOG (serial, in place, a mutant at a time, 55 listed mutants of subAvoidDirectionStudy.mjs: the file and the sets, each threshold both ways, the arms, each test's comparison and its boundary, the verdict counts, the prediction flags, the summary, the pairs and their order, the controls, the command's arguments, refusals, text and write): 50 applied, 45 red on the first pass, 5 survived:
//   V4 against Z2 (the verdict row had all four holding, so Z1 and Z2 were indistinguishable), the default flight (the command's tests inject one), the blank line before the verdict, the draws put beside a flight (the fake flight carried its own), and one mission's chord as its own split: five rows added or changed, re-run RED.
// 50 applied in all: 50 red, none left. NOT CHECKED, said plainly: the HELD26 flights themselves (flown once) and the flight code (brain/subAvoidDirectionMissionNav.mjs, held by its own gate); a real one-mission DEV run IS in this gate (about 10 s).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as St from "./subAvoidDirectionStudy.mjs";
import * as A from "../../brain/subAvoidDirectionMissionNav.mjs";
import * as AM from "../../brain/subAvoidMissionNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import { signP } from "./subNoiseStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const REF = E.REFERENCE, B = E.armOf(2.5), AV = AM.DESIGNATED, ST = A.DESIGNATED, HERE = path.dirname(fileURLToPath(import.meta.url));
const fl = (arm, seed, status, o = {}) => ({ arm, seed, status, complete: status === "complete", hit: status === "collided" ? "ship" : null, legs: status === "complete" ? 3 : 1, t: status === "complete" ? 500 : null, path: 1000, ticks: 10000, chord: 900 + seed, energyUsed: 2e6, fires: 0, turns: 0, stuck: 0, slowed: 0, ...o });

console.log("1  THE CONSTANTS");
ok("the file and the sets: DEV 30 from seed 1, HELD26 60 from seed 20,361 (after F24's reserved start)", St.OUT === "brain/subAvoidDirectionHeld26.jsonl" && St.OUTS.held26 === St.OUT && Object.isFrozen(St.OUTS) && St.SETS.dev.first === 1 && St.SETS.dev.n === 30 && St.SETS.held26.first === 20361 && St.SETS.held26.n === 60 && Object.isFrozen(St.SETS) && Object.keys(St.SETS).join() === "dev,held26");
ok("the thresholds are 4 fewer exits, 3 more done, 3 of collision slack and 3 energy-out; five control missions at 450 s", St.THRESH.fewerExits === 4 && St.THRESH.moreDone === 3 && St.THRESH.collSlack === 3 && St.THRESH.energyOut === 3 && Object.isFrozen(St.THRESH) && St.CONTROL_MISSIONS === 5 && St.CONTROL_SECONDS === 450);
ok("the base arm is @2.5, the comparison's reference avoid@2.5 and the designated arm avoiddir@2.5", St.BASE === B && St.AVOID === "avoid@2.5" && St.DESIGNATED === "avoiddir@2.5");
ok("the sets fly the reference, @2.5, avoid@2.5 and avoiddir@2.5", JSON.stringify(St.armsFor()) === JSON.stringify([REF, B, AV, ST]) && St.armsFor().length === 4);

console.log("2  THE SUMMARY AND THE PAIRS");
const runs = [
    fl(REF, 1, "collided"), fl(REF, 2, "complete", { t: 400, energyUsed: 2.4e6, path: 1200, chord: 1000 }), fl(REF, 3, "energy-out"), fl(REF, 4, "timeout"), fl(REF, 5, "left"), fl(REF, 6, "collided", { hit: "berg" }),
    fl(ST, 1, "complete", { t: 600, energyUsed: 1.5e6, path: 1200, chord: 1000, fires: 100, turns: 60, stuck: 20, slowed: 7 }), fl(ST, 2, "complete", { t: 800, energyUsed: 1.7e6, path: 1500, chord: 1000, fires: 50, turns: 10, stuck: 10, slowed: 3 }), fl(ST, 3, "complete", { t: 700, energyUsed: 1.6e6, path: 1800, chord: 1000 }), fl(ST, 4, "collided", { hit: "berg" }), fl(ST, 5, "timeout"), fl(ST, 6, "collided"),
];
const sum = St.summarize(runs), r0 = sum[REF], a0 = sum[ST];
ok("only the arms flown have cells", Object.keys(sum).length === 2 && !sum[B] && !sum[AV]);
ok("the reference's counts, ship and berg split", r0.n === 6 && r0.complete === 1 && r0.energyOut === 1 && r0.collided === 2 && r0.hitShip === 1 && r0.hitBerg === 1 && r0.left === 1 && r0.timeout === 1 && r0.other === 0);
ok("the designated arm's counts", a0.n === 6 && a0.complete === 3 && a0.energyOut === 0 && a0.collided === 2 && a0.hitShip === 1 && a0.hitBerg === 1 && a0.left === 0 && a0.timeout === 1);
ok("median time and energy are of the completed missions only", r0.medianTime === 400 && r0.medianEnergy === 2.4e6 && a0.medianTime === 700 && a0.medianEnergy === 1.6e6);
ok("joules a metre are energy over path of every flight; legs are the mean", near(r0.jPerM, (2.4e6 + 5 * 2e6) / (1200 + 5000)) && near(a0.jPerM, (1.5e6 + 1.7e6 + 1.6e6 + 3 * 2e6) / (1200 + 1500 + 1800 + 3000)) && near(r0.legs, 8 / 6) && near(a0.legs, 12 / 6));
ok("path over chord is the median over the completed missions", near(r0.pathOverChord, 1.2) && near(a0.pathOverChord, 1.5));
ok("fires, turns, stuck and slowed ticks are summed; the stuck share is stuck over fires", a0.fires === 150 && a0.turns === 70 && a0.stuck === 30 && a0.slowed === 10 && near(a0.stuckShare, 0.2) && r0.fires === 0 && r0.slowed === 0 && Number.isNaN(r0.stuckShare));
ok("one fire gives a stuck share of stuck over one; a flight with no counts recorded counts zero", near(St.summarize([fl(ST, 1, "collided", { fires: 1, turns: 1, stuck: 1 })])[ST].stuckShare, 1) && near(St.summarize([fl(ST, 1, "collided", { fires: 1, stuck: 0 })])[ST].stuckShare, 0) && (() => { const c = St.summarize([{ ...fl(REF, 1, "collided"), fires: undefined, turns: undefined, stuck: undefined, slowed: undefined }])[REF]; return c.fires === 0 && c.slowed === 0 && c.turns === 0 && c.stuck === 0; })());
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

console.log("3  THE VERDICT");
const mk = (done, o = {}) => ({ n: 60, complete: done, energyOut: 0, collided: 4, left: 10, medianTime: 480, medianEnergy: 2.2e6, pathOverChord: 1.15, ...o });
const cells = (o = {}) => ({ [REF]: mk(12), [B]: mk(40), [AV]: mk(43), [ST]: mk(46, { left: 6 }), ...o });
const J = (c, ctl = true, nl = false) => St.judge(c, ctl, nl), base = cells();
ok("4 fewer exits, 3 more done, collisions +3, 3 energy-out: SUPPORTED", J(cells({ [ST]: mk(46, { left: 6, collided: 7, energyOut: 3 }) })).verdict === "SUPPORTED");
ok("3 fewer exits fail Z1; 4 and more hold it", !J(cells({ [ST]: mk(46, { left: 7 }) })).z1 && J(cells({ [ST]: mk(46, { left: 6 }) })).z1 && J(cells({ [ST]: mk(46, { left: 0 }) })).z1);
ok("2 more done fail Z2; 3 and more hold it", !J(cells({ [ST]: mk(45, { left: 6 }) })).z2 && J(cells({ [ST]: mk(46, { left: 6 }) })).z2 && J(cells({ [ST]: mk(60, { left: 6 }) })).z2);
ok("collisions 4 more than avoid@2.5's fail Z3; 3 more hold it", !J(cells({ [ST]: mk(46, { left: 6, collided: 8 }) })).z3 && J(cells({ [ST]: mk(46, { left: 6, collided: 7 }) })).z3 && J(cells({ [ST]: mk(46, { left: 6, collided: 0 }) })).z3);
ok("4 energy-out fail Z4; 3 hold it", !J(cells({ [ST]: mk(46, { left: 6, energyOut: 4 }) })).z4 && J(cells({ [ST]: mk(46, { left: 6, energyOut: 3 }) })).z4);
ok("none holding is NOT SUPPORTED, one to three PARTLY SUPPORTED", J(cells({ [ST]: mk(10, { left: 20, collided: 30, energyOut: 9 }) })).verdict === "NOT SUPPORTED" && J(cells({ [ST]: mk(10, { left: 20, collided: 30, energyOut: 0 }) })).verdict === "PARTLY SUPPORTED" && J(cells({ [ST]: mk(46, { left: 6, energyOut: 9 }) })).verdict === "PARTLY SUPPORTED" && J(cells({ [ST]: mk(10, { left: 0, collided: 4, energyOut: 9 }) })).verdict === "PARTLY SUPPORTED");
ok("V4 follows Z1 and V5 follows Z2 apart: exits down by 4 but done up by 2 gives V4 held, V5 missed", (() => { const j = J(cells({ [ST]: mk(45, { left: 6 }) })); return j.e.V4 === true && j.e.V5 === false && j.z1 && !j.z2; })() && (() => { const j = J(cells({ [ST]: mk(46, { left: 7 }) })); return j.e.V4 === false && j.e.V5 === true; })());
ok("V3 is the controls flag (default held); V4 to V7 are Z1 to Z4; V8 is SUPPORTED; there are six", J(base, false).e.V3 === false && J(base).e.V3 === true && St.judge(base).e.V3 === true && J(base).e.V4 === J(base).z1 && J(base).e.V5 === J(base).z2 && J(base).e.V6 === J(base).z3 && J(base).e.V7 === J(base).z4 && J(base).e.V8 && Object.keys(J(base).e).join() === "V3,V4,V5,V6,V7,V8,V9" && !J(cells({ [ST]: mk(10, { left: 20 }) })).e.V8);
const empty = St.judge({}, true), noB = St.judge({ [ST]: base[ST] }, true);
ok("empty cells are NOT SUPPORTED with every test a miss, never a throw", empty.verdict === "NOT SUPPORTED" && !empty.z1 && !empty.z2 && !empty.z3 && !empty.z4 && empty.e.V3);
ok("a missing avoid@2.5 fails Z1 to Z3; Z4 still reads the designated arm's own energy-out", !noB.z1 && !noB.z2 && !noB.z3 && noB.z4);

ok("V9 is the null-change flag (default missed): judge(base, true, true).e.V9 holds and the default does not", J(base, true, true).e.V9 === true && J(base).e.V9 === false && St.judge(base, true).e.V9 === false && St.judge({}, true, 1).e.V9 === true);
const nc = (a, b) => St.nullChange([fl(AV, 1, a), fl(AV, 2, "complete"), fl(ST, 1, b), fl(ST, 2, "complete")]);
ok("a null change is the same status on every mission both flew, with at least one mission", nc("complete", "complete") && nc("left", "left") && !nc("complete", "left") && !nc("collided", "complete") && !St.nullChange([]) && !St.nullChange([fl(AV, 1, "complete")]) && !St.nullChange([fl(ST, 1, "complete")]) && !St.nullChange([fl(AV, 1, "complete"), fl(ST, 2, "complete")]) && St.nullChange([fl(AV, 1, "complete"), fl(ST, 1, "complete"), fl(ST, 2, "collided")]) && !St.nullChange([fl(AV, 1, "complete"), fl(AV, 2, "left"), fl(ST, 1, "complete"), fl(ST, 2, "complete")]));
console.log("4  THE CONTROLS");
const ms = E.missions(1, 2).placed, rec = () => ({ status: "x", ticks: 5, path: 2, energyUsed: 3, t: null });
const c1 = St.controlCheck(rec, rec, ms);
ok("flights alike are 2 x 4 = 8 checks and ok", c1.ok && c1.checked === 8 && c1.bad.length === 0);
const seenS = [], seenA = []; St.controlCheck((p, m, a, o) => { seenS.push([a, o.seconds, o.slow]); return rec(); }, (p, m, a, o) => { seenA.push([a, o.seconds, o.slow]); return rec(); }, ms.slice(0, 1));
ok("here the reference, @2.5, avoid@2.5 and avoiddir@2.5 with the branch OFF, all at 450 s", seenS.map((x) => x[0]).join() === [REF, B, AV, ST].join() && seenS.every((x) => x[1] === 450) && seenS.map((x) => x[2]).join() === ",,,false", seenS.map((x) => x[0]).join());
ok("subAvoidMissionNav is asked for the reference, @2.5 and avoid@2.5 three times and avoid@2.5 for the fourth, at 450 s, with no relax", seenA.map((x) => x[0]).join() === [REF, B, AV, AV].join() && seenA.every((x) => x[1] === 450 && x[2] === undefined));
for (const k of ["status", "ticks", "path", "energyUsed", "t"]) { const c = St.controlCheck((p, m, a) => ({ ...rec(), [k]: k === "status" ? "y" : 99 }), rec, ms.slice(0, 1)); ok(`a flight that differs in ${k} is named, all four`, !c.ok && c.bad.length === 4 && c.bad[0] === `${REF} seed 1` && c.bad[3] === `${ST} slow off seed 1`, c.bad.join("|")); }
ok("the arm, the cap, the turn flag and the slowed count are not compared; fires and stuck are", St.controlCheck((p, m, a) => ({ ...rec(), arm: a, cap: 1, turn: true, slowed: 9 }), rec, ms.slice(0, 1)).ok && !St.controlCheck((p, m, a) => ({ ...rec(), fires: 2 }), rec, ms.slice(0, 1)).ok && !St.controlCheck((p, m, a) => ({ ...rec(), stuck: 2 }), rec, ms.slice(0, 1)).ok);
ok("no missions is not ok", !St.controlCheck(rec, rec, []).ok);
const real = St.controlCheck(undefined, undefined, E.missions(1, 1).placed);
ok("the real flights of seed 1 are the same in all four comparisons", real.ok && real.checked === 4, JSON.stringify(real.bad));

console.log("5  THE TEXT AND THE COMMAND");
const tab = St.table(sum, "TITLE").split("\n");
ok("the table has a title, an exact header and a row per arm flown", tab.length === 4 && tab[0] === "TITLE" && tab[1] === `  ${"arm".padEnd(30)}   n done  nrg coll ship berg left  tmo   t(s)    MJ    J/m   p/c   fire   turn   stuk    slw`, JSON.stringify(tab[1]));
ok("the reference row", tab[2] === `  ${REF.padEnd(30)}   6    1    1    2    1    1    1    1    400  2.40   2000  1.20      0      0      0      0`, JSON.stringify(tab[2]));
ok("the designated row", tab[3] === `  ${ST.padEnd(30)}   6    3    0    2    1    1    0    1    700  1.60   1440  1.50    150     70     30     10`, JSON.stringify(tab[3]));
ok("a missing median is a dash; no path gives NaN joules a metre, a short path the ratio", St.table(St.summarize([fl(REF, 1, "collided")]), "T").split("\n")[2].includes("     -     -") && Number.isNaN(St.summarize([fl(REF, 1, "collided", { path: 0 })])[REF].jPerM) && near(St.summarize([fl(REF, 1, "collided", { path: 0.5, energyUsed: 1 })])[REF].jPerM, 2));
const all = [...runs, fl(B, 1, "complete"), fl(AV, 1, "complete")];
const pl = St.pairedLines(all);
ok("paired lines: @2.5, avoid@2.5 and avoiddir@2.5 against the reference, then avoiddir@2.5 against @2.5 and avoid@2.5, exact", pl.length === 5 && pl[2] === `  ${ST.padEnd(30)} against the reference:   2 gained,   0 lost (p 0.500)` && pl[3] === `  ${ST.padEnd(30)} against @2.5     :   0 gained,   0 lost (p 1.000)` && pl[4] === `  ${ST.padEnd(30)} against avoid@2.5:   0 gained,   0 lost (p 1.000)`, pl.join("|"));
ok("an arm not flown has no line; without the designated arm there are no comparison lines", St.pairedLines(runs).length === 3 && St.pairedLines([fl(REF, 1, "complete")]).length === 0 && St.pairedLines(runs.filter((r) => r.arm !== ST)).length === 0 && St.pairedLines([...runs, fl(AV, 3, "complete")]).length === 4);
const vt = St.verdictText(J(base));
ok("the verdict text names the arm, each test and the verdict", vt[0] === `${ST}: Z1 HOLDS, Z2 HOLDS, Z3 HOLDS, Z4 HOLDS -> SUPPORTED`, vt[0]);
ok("the predictions line scores every one", /^predictions held: V3 held, V4 held, V5 held, V6 held, V7 held, V8 held, V9 missed$/.test(vt[1]), vt[1]);
ok("the verdict text adds the null-change note only when V9 holds", /-> SUPPORTED$/.test(vt[0]) && St.verdictText(J(base, true, true))[0].endsWith("-> SUPPORTED (a NULL CHANGE: no mission differs in outcome from avoid@2.5)"));
ok("a failing test reads FAILS", St.verdictText(J(cells({ [ST]: mk(1, { left: 20 }) })))[0].includes("Z1 FAILS"));
const run = (argv, io = {}) => { const o = [], e = []; const code = St.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), controls: () => ({ ok: true, checked: 8, bad: [] }), ...io }); return { code, out: o.join("\n"), err: e.join("\n") }; };
let flown = 0;
const fakeFly = (p, m, arm) => { flown++; return { ...fl(arm, m.seed, arm === ST ? "complete" : "collided", { fires: arm === ST ? 10 : 0, turns: arm === ST ? 4 : 0, stuck: arm === ST ? 2 : 0, slowed: arm === ST ? 1 : 0 }), chord: m.chord }; };
const fakeMs = (first, n) => ({ placed: Array.from({ length: n }, (_, i) => ({ seed: first + i, chord: 900 + i, draws: 7 })), skipped: [5], short: false });
const d = run(["--set", "dev", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("a DEV run flies four arms on each mission and exits 0", d.code === 0 && flown === 8);
ok("DEV says the stuck speed cap applies, prints no verdict and its set line", /DEV sanity: the rule is NOT degenerate \(the stuck speed cap applies\); DEV is not a result/.test(d.out) && !/SUPPORTED/.test(d.out) && /DEV set: 2 missions of 900 to 1050 m \(skipped seeds: 1\), 4 arms, 1200 s a mission/.test(d.out));
ok("the rule line gives fires, turns, stuck, slowed ticks and the stuck share", /the rule on avoiddir@2\.5: fires 20, turns 8, stuck 4, slowed ticks 2 \(stuck over fires 20\.0 %\)/.test(d.out));
ok("a branch never taken is called DEGENERATE on DEV; one taken once is not", /IS DEGENERATE \(the stuck speed cap never applies\)/.test(run(["--set", "dev", "--seeds", "1"], { fly: (p, m, arm) => ({ ...fakeFly(p, m, arm), slowed: 0 }), missions: fakeMs }).out) && /is NOT degenerate/.test(run(["--set", "dev", "--seeds", "1"], { fly: fakeFly, missions: fakeMs }).out));
ok("the controls line says it passed; failed controls are named", /controls: the reference, @2\.5 and avoid@2\.5 are subAvoidMissionNav's flights and avoiddir@2\.5 with its cap off is avoid@2\.5's \(8 flights\)/.test(d.out) && /controls FAILED \(2 of 8\): a, b/.test(run(["--seeds", "1"], { fly: fakeFly, missions: fakeMs, controls: () => ({ ok: false, checked: 8, bad: ["a", "b"] }) }).out));
ok("a short set says SHORT", /\(skipped seeds: 1, SHORT\)/.test(run(["--seeds", "1"], { fly: fakeFly, missions: (f, n) => ({ ...fakeMs(f, n), short: true }) }).out));
const h = run(["--set", "held26", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("HELD26 flies four arms, prints the verdict and the paired lines, and the by-chord tables", h.code === 0 && /HELD26 set: 2 missions .*4 arms/.test(h.out) && /avoiddir@2\.5: Z1 /.test(h.out) && /avoiddir@2\.5 +against avoid@2\.5:/.test(h.out) && /by chord \(split at the median (900\.5|901) m/.test(h.out));
const sameFly = (p, m, arm) => ({ ...fakeFly(p, m, arm), status: arm === REF ? "collided" : "complete", complete: arm !== REF });
ok("a HELD26 run in which avoid@2.5 and avoiddir@2.5 end every mission alike says NULL CHANGE; one where they differ does not", /NULL CHANGE: no mission differs/.test(run(["--set", "held26", "--seeds", "2"], { fly: sameFly, missions: fakeMs }).out) && !/NULL CHANGE/.test(h.out) && /V9 held/.test(run(["--set", "held26", "--seeds", "2"], { fly: sameFly, missions: fakeMs }).out) && /V9 missed/.test(h.out));
ok("a bad set, seeds or argument is refused", run(["--set", "nope"]).code === 2 && /--set needs one of dev, held26/.test(run(["--set", "nope"]).err) && run(["--seeds", "0"]).code === 2 && run(["--seeds", "1.5"]).code === 2 && run(["--seeds", "x"]).code === 2 && run(["--wat"]).code === 2 && run(["--set", "held22"]).code === 2);
ok("--write goes with HELD26 only", run(["--set", "dev", "--write"], { fly: fakeFly, missions: fakeMs }).code === 2 && /goes with --set held26 only/.test(run(["--set", "dev", "--write"]).err));
const writes = [];
const w = run(["--set", "held26", "--seeds", "1", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => false, writeFile: (p, c) => writes.push([p, c]) });
ok("--write puts one line per flight in the file, with the set and the flight, and says so", w.code === 0 && writes.length === 1 && /subAvoidDirectionHeld26\.jsonl$/.test(writes[0][0]) && writes[0][1].trim().split("\n").length === 4 && /wrote 4 flights to brain\/subAvoidDirectionHeld26\.jsonl/.test(w.out) && JSON.parse(writes[0][1].split("\n")[0]).set === "held26" && JSON.parse(writes[0][1].split("\n")[0]).arm === REF && JSON.parse(writes[0][1].split("\n")[0]).draws === 7);
const nf0 = flown, w2 = run(["--set", "held26", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => true, writeFile: () => { throw new Error("must not write"); } });
ok("a second --write is refused before any flight, naming the set and its file", w2.code === 2 && flown === nf0 && /subAvoidDirectionHeld26\.jsonl exists: HELD26 is read once and is not flown again/.test(w2.err));
const seedsSeen = []; run(["--set", "held26", "--seeds", "2"], { fly: fakeFly, missions: (f, n) => { seedsSeen.push([f, n]); return fakeMs(f, n); } });
ok("a blank line stands before the verdict, and each flight's mission draws are put beside it", /\n\navoiddir@2\.5: Z1 /.test(h.out) && (() => { const wr = []; run(["--set", "held26", "--seeds", "1", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => false, writeFile: (q, c) => wr.push(c) }); return JSON.parse(wr[0].split("\n")[0]).draws === 7; })());
ok("one mission's chord is its own split, and it is in the low half", (() => { const b = St.byChord([fl(REF, 1, "complete")]); return b.split === 901 && b.low[REF].n === 1 && !b.high[REF]; })());
ok("HELD26 asks for its missions from seed 20,361", JSON.stringify(seedsSeen) === "[[20361,2]]");
const realRun = run(["--set", "dev", "--seeds", "1"], { controls: () => ({ ok: true, checked: 8, bad: [] }) });
ok("the default flight is the module's flyArm: a real one-mission DEV run flies avoiddir@2.5 (a row with its stuck-cap count) and says whether the branch is taken", realRun.code === 0 && new RegExp(`^  ${ST.replace(".", "\\.")} +1 `, "m").test(realRun.out) && /DEV sanity: the rule (is NOT|IS) /.test(realRun.out) && /the rule on avoiddir@2\.5: fires \d+, turns \d+, stuck \d+, slowed ticks \d+/.test(realRun.out), realRun.out.split("\n").slice(-2).join("|").slice(0, 150));
const cli = path.join(HERE, "subAvoidDirectionStudy.mjs"), bad = spawnSync(process.execPath, [cli, "--set", "nope"], { encoding: "utf8", timeout: 60000 });
ok("a child process with a bad set exits 2 and flies nothing", bad.status === 2 && /--set needs one of/.test(bad.stderr) && bad.stdout === "");
const imp = spawnSync(process.execPath, ["-e", `import(${JSON.stringify(new URL("./subAvoidDirectionStudy.mjs", import.meta.url).href)})`], { encoding: "utf8", timeout: 60000 });
ok("importing the study runs nothing and prints nothing", imp.status === 0 && imp.stdout === "" && imp.stderr === "", imp.stdout.slice(0, 80));
ok("a child process with a bad argument exits 2", spawnSync(process.execPath, [cli, "--wat"], { encoding: "utf8" }).status === 2);

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
