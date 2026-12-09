// WebGLEngine/tools/ship/subEnergyAdaptiveStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subEnergyAdaptiveStudy-selfcheck.mjs      (about 25 s: the arms of a set, the summary, the pairs, the cap share, the chord halves, the verdict, the controls on injected flights and on real ones, the exact text, the command)
//
// WHAT THIS HOLDS (the study is tools/ship/subEnergyAdaptiveStudy.mjs; the registration is "FOLLOW-UP 19 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md; the flight code is brain/subEnergyAdaptiveNav.mjs, held by its own gate):
//   1  THE CONSTANTS   the file, the sets, the thresholds, the arms of DEV and of HELD19
//   2  THE SUMMARY     counts by outcome, medians, joules a metre, legs; the pairs, the cap share, the chord halves
//   3  THE VERDICT     A1, A2 and A3 at their boundaries, the verdict for each count, E1 to E8, a missing cell a miss
//   4  THE CONTROLS    the registered flights reproduced, what is named when one is not, the real flights
//   5  THE TEXT AND THE COMMAND   exact text, arguments, the write and its refusal, a fake flight run, a real run in a child process
//
// SABOTAGE LOG (serial mutation pass of tools/ship/subEnergyAdaptiveStudy.mjs, one mutant per code line and operator, at most four of each operator on a line, in throwaway copies of the tree): 123 mutants (run in two chunks); 114 red on the first pass and 9
//   survivors: 7 CLOSED by rows added after the pass (re-run: red): the four widths of the adaptive-against-fixed paired line (the exact lines) and the three comparators that order the cap share (a cap-share row with the caps in an order other than the
//   sorted one). 2 LEFT, said plainly: `checked > 1` for `checked > 0` in the controls (EQUIVALENT: the checks come eight to a mission) and `process.argv[2]` for `process.argv[1]` in the entry guard (differs only for a run with NO arguments, the full DEV
//   set, which this gate does not fly: NOT REACHED). A DISCLOSURE: three mutants on the lines that write the file (L99, L100 and L110, in the first pass) made an injected-flight run write the held-set file for real in a throwaway copy of the tree (the runner
//   deletes any file written to the held-set path after every mutant and found these); nothing was written to the real tree. NOT CHECKED, said plainly: the HELD19 flights themselves (flown once), the flight code (brain/subEnergyAdaptiveNav.mjs, held by its
//   own gate) and a real DEV run end to end in this gate (run by hand at 2 and at 30 missions; a child process here would add a minute a mutant).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as St from "./subEnergyAdaptiveStudy.mjs";
import * as A from "../../brain/subEnergyAdaptiveNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as SB from "../../brain/subMissionNav.mjs";
import { signP } from "./subNoiseStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const REF = E.REFERENCE, F25 = E.armOf(2.5), F2 = E.armOf(2), F15 = E.armOf(1.5), AD = A.adaptArm(1.25), HERE = path.dirname(fileURLToPath(import.meta.url));
const fl = (arm, seed, status, o = {}) => ({ arm, seed, status, complete: status === "complete", legs: status === "complete" ? 3 : 1, t: status === "complete" ? 500 : null, path: 1000, chord: 900 + seed, energyUsed: 2e6, capTicks: {}, ...o });

console.log("1  THE CONSTANTS");
ok("the file and the two sets", St.OUT === "brain/subEnergyHeld19.jsonl" && St.SETS.dev.first === 1 && St.SETS.dev.n === 30 && St.SETS.held19.first === 20001 && St.SETS.held19.n === 60 && Object.isFrozen(St.SETS));
ok("the thresholds are 3 energy-out and 20 over the reference; five control missions at 450 s", St.THRESH.energyOut === 3 && St.THRESH.gainRef === 20 && Object.isFrozen(St.THRESH) && St.CONTROL_MISSIONS === 5 && St.CONTROL_SECONDS === 450);
ok("the slow arm is @1.5 and the fixed arms are 2.5, 2.0 and 1.5", St.SLOW === F15 && JSON.stringify(St.BEST_FIXED_ARMS) === JSON.stringify([F25, F2, F15]) && Object.isFrozen(St.BEST_FIXED_ARMS));
ok("DEV flies the four held arms and the three margins", JSON.stringify(St.armsFor("dev")) === JSON.stringify([REF, F25, F2, F15, "adapt@1.1", "adapt@1.25", "adapt@1.4"]));
ok("HELD19 flies the four held arms and the one margin", JSON.stringify(St.armsFor("held19", 1.4)) === JSON.stringify([REF, F25, F2, F15, "adapt@1.4"]));

console.log("2  THE SUMMARY, THE PAIRS, THE CAP SHARE");
const runs = [
    fl(REF, 1, "collided"), fl(REF, 2, "complete", { t: 400, energyUsed: 2.4e6 }), fl(REF, 3, "energy-out"), fl(REF, 4, "timeout"), fl(REF, 5, "left"),
    fl(AD, 1, "complete", { t: 600, energyUsed: 1.5e6, path: 1200, capTicks: { 3: 10, 2.5: 30 } }), fl(AD, 2, "complete", { t: 800, energyUsed: 1.7e6, path: 1200, capTicks: { 2.5: 60 } }), fl(AD, 3, "complete", { t: 700, energyUsed: 1.6e6, path: 1200 }), fl(AD, 4, "collided"), fl(AD, 5, "timeout"),
];
const sum = St.summarize(runs), r0 = sum[REF], a0 = sum[AD];
ok("only the arms flown have cells", Object.keys(sum).length === 2 && !sum[F15] && !sum["adapt@1.1"]);
ok("the reference's counts", r0.n === 5 && r0.complete === 1 && r0.energyOut === 1 && r0.collided === 1 && r0.left === 1 && r0.timeout === 1 && r0.other === 0);
ok("the adaptive arm's counts", a0.n === 5 && a0.complete === 3 && a0.energyOut === 0 && a0.collided === 1 && a0.left === 0 && a0.timeout === 1);
ok("median time and energy are of the completed missions only", r0.medianTime === 400 && r0.medianEnergy === 2.4e6 && a0.medianTime === 700 && a0.medianEnergy === 1.6e6);
ok("joules a metre are energy over path of every flight; legs are the mean", near(r0.jPerM, (2.4e6 + 4 * 2e6) / 5000) && near(a0.jPerM, (1.5e6 + 1.7e6 + 1.6e6 + 2e6 + 2e6) / (3 * 1200 + 2 * 1000)) && near(r0.legs, 7 / 5) && near(a0.legs, 11 / 5));
ok("a status of the vessel's own is counted in other; no completed missions gives a NaN median", St.summarize([fl(REF, 1, "capsized")])[REF].other === 1 && Number.isNaN(St.summarize([fl(REF, 1, "collided")])[REF].medianTime));
const pr = St.paired(runs, AD);
ok("paired against the reference: seeds 1 and 3 gained, none lost, the sign test", pr.gained === 2 && pr.lost === 0 && near(pr.p, signP(2, 0)));
const pr2 = St.paired([...runs, fl(REF, 6, "complete"), fl(AD, 6, "collided"), fl(AD, 7, "complete")], AD);
ok("a loss is counted and a mission only one arm flew is not", pr2.gained === 2 && pr2.lost === 1);
const pr3 = St.paired([fl(F25, 1, "complete"), fl(F25, 2, "collided"), fl(AD, 1, "collided"), fl(AD, 2, "complete")], AD, F25);
ok("the base of a pair can be another arm", pr3.gained === 1 && pr3.lost === 1 && near(pr3.p, signP(1, 1)));
const cs = St.capShare(runs, AD);
ok("the cap share is the share of ticks at each cap over every flight of the arm", near(cs[3], 10 / 100) && near(cs[2.5], 90 / 100) && Object.keys(cs).length === 2 && Object.keys(St.capShare(runs, REF)).length === 0);
const bc = St.byChord(runs);
ok("the split is the median chord and the halves partition the missions", bc.split === 903 && bc.low[REF].n === 3 && bc.high[REF].n === 2 && bc.low[AD].n === 3 && bc.high[AD].n === 2 && bc.low[AD].complete === 3 && bc.high[AD].complete === 0 && bc.low[REF].complete === 1);
ok("no flights gives a NaN split", Number.isNaN(St.byChord([]).split));

console.log("3  THE VERDICT");
const mk = (done, o = {}) => ({ n: 60, complete: done, energyOut: 0, collided: 10, left: 0, timeout: 0, medianTime: 500, ...o });
const cells = (o = {}) => ({ [REF]: mk(11), [F25]: mk(44), [F2]: mk(40), [F15]: mk(38, { collided: 17, medianTime: 786 }), [AD]: mk(44, { collided: 17 }), ...o });
const J = (c, m = 1.25, ctl = true) => St.judge(c, m, ctl), base = cells();
ok("tied with the best fixed cap, collisions equal to @1.5's, 3 energy-out: SUPPORTED", J(cells({ [AD]: mk(44, { collided: 17, energyOut: 3 }) })).verdict === "SUPPORTED");
ok("one short of the best fixed cap fails A1; ties and more hold it", !J(cells({ [AD]: mk(43, { collided: 17 }) })).a1 && J(cells({ [AD]: mk(44) })).a1 && J(cells({ [AD]: mk(45) })).a1);
ok("the best fixed cap is any of the three", !J(cells({ [F2]: mk(50), [AD]: mk(49) })).a1 && J(cells({ [F2]: mk(50), [AD]: mk(50) })).a1 && !J(cells({ [F15]: mk(50), [AD]: mk(49) })).a1);
ok("collisions one over @1.5's fail A2; equal or fewer hold it", !J(cells({ [AD]: mk(44, { collided: 18 }) })).a2 && J(cells({ [AD]: mk(44, { collided: 17 }) })).a2 && J(cells({ [AD]: mk(44, { collided: 0 }) })).a2);
ok("4 energy-out fails A3; 3 holds it", !J(cells({ [AD]: mk(44, { collided: 17, energyOut: 4 }) })).a3 && J(cells({ [AD]: mk(44, { collided: 17, energyOut: 3 }) })).a3);
ok("one test holding is PARTLY SUPPORTED, two too, none is NOT SUPPORTED", J(cells({ [AD]: mk(10, { collided: 30, energyOut: 9 }) })).verdict === "NOT SUPPORTED" && J(cells({ [AD]: mk(10, { collided: 30, energyOut: 0 }) })).verdict === "PARTLY SUPPORTED" && J(cells({ [AD]: mk(10, { collided: 0, energyOut: 0 }) })).verdict === "PARTLY SUPPORTED");
ok("the designated margin names the arm read", J(base, 1.25).a1 && !J(base, 1.4).a1 && !J(base, 1.4).a3);
ok("E1 is the controls flag, defaulting to held; E2 to E4 are A1 to A3; E5 is SUPPORTED", J(base, 1.25, false).e.E1 === false && J(base).e.E1 === true && St.judge(base, 1.25).e.E1 === true && J(base).e.E2 === J(base).a1 && J(base).e.E3 === J(base).a2 && J(base).e.E4 === J(base).a3 && J(base).e.E5 === (J(base).verdict === "SUPPORTED") && J(base).e.E5);
ok("E6 holds for the margins 1.25 and 1.4 only", J(base, 1.25).e.E6 && J(base, 1.4).e.E6 && !J(base, 1.1).e.E6);
ok("E7: the adaptive arm completes at least 20 more than the reference", J(cells({ [AD]: mk(31) })).e.E7 && !J(cells({ [AD]: mk(30) })).e.E7);
ok("E8: its median time is shorter than @1.5's, not equal", J(cells({ [AD]: mk(44, { medianTime: 785 }) })).e.E8 && !J(cells({ [AD]: mk(44, { medianTime: 786 }) })).e.E8 && !J(cells({ [AD]: mk(44, { medianTime: NaN }) })).e.E8);
const empty = St.judge({}, 1.25, true), noF = St.judge({ [AD]: base[AD], [REF]: base[REF], [F15]: base[F15] }, 1.25, true), noS = St.judge({ [AD]: base[AD], [REF]: base[REF], [F25]: base[F25], [F2]: base[F2], [F15]: undefined }, 1.25, true);
ok("empty cells are a miss and NOT SUPPORTED, never a throw", empty.verdict === "NOT SUPPORTED" && !empty.a1 && !empty.a2 && !empty.a3 && !empty.e.E7 && !empty.e.E8 && empty.e.E1);
ok("a missing fixed arm fails A1 and a missing slow arm fails A2 and E8; the adaptive arm's own energy test still reads", !noF.a1 && noF.a3 && !noS.a1 && !noS.a2 && !noS.e.E8);

console.log("4  THE CONTROLS");
const ms = E.missions(1, 2).placed, rec = () => ({ status: "x", ticks: 5, path: 2, energyUsed: 3, t: null });
const c1 = St.controlCheck(rec, rec, rec, ms);
ok("flights alike are 2 x (4 + 2 + 2) = 16 checks and ok", c1.ok && c1.checked === 16 && c1.bad.length === 0);
const seen = []; St.controlCheck((p, m, a, o) => { seen.push([a, o.seconds, o.jt ? Object.values(o.jt)[0] : null]); return rec(); }, rec, rec, ms.slice(0, 1));
ok("the arms flown are the four held arms, the reference and @2.5 again, then the adaptive arm at zero and at a huge cost, all at 450 s", seen.length === 8 && seen.every(([, s]) => s === 450) && seen.slice(0, 4).map((x) => x[0]).join() === [REF, F25, F2, F15].join() && seen[4][0] === REF && seen[5][0] === SB.DESIGNATED && seen[6][0] === AD && seen[6][2] === 0 && seen[7][0] === AD && seen[7][2] === 1e12);
const used = []; St.controlCheck(rec, (p, m, a) => { used.push(a); return rec(); }, (p, m, a) => { used.push("B:" + a); return rec(); }, ms.slice(0, 1));
ok("the fixed arms are compared with flyCapped, the next two with flyMission, the limits with the reference and @1.5 of flyCapped", used.join() === [REF, F25, F2, F15, "B:" + REF, "B:" + SB.DESIGNATED, REF, F15].join(), used.join());
for (const k of ["status", "ticks", "path", "energyUsed", "t"]) { const c = St.controlCheck((p, m, a) => ({ ...rec(), [k]: k === "status" ? "y" : 99 }), rec, rec, ms.slice(0, 1)); ok(`a flight that differs in ${k} is named`, !c.ok && c.bad.length === 8 && c.bad[0] === `${REF} seed 1` && c.bad[4] === `${REF} (flyMission) seed 1` && c.bad[6] === "adaptive, zero joules, seed 1" && c.bad[7] === "adaptive, huge joules, seed 1`".slice(0, -1)); }
ok("the arm, the cap, the margin and the cap ticks are not compared", St.controlCheck((p, m, a) => ({ ...rec(), arm: a, cap: 1, margin: 2, capTicks: { 3: 1 } }), rec, rec, ms.slice(0, 1)).ok);
ok("no missions is not ok", !St.controlCheck(rec, rec, rec, []).ok);
const real = St.controlCheck(undefined, undefined, undefined, E.missions(1, 1).placed);
ok("the real flights of seed 1 are the same in all eight comparisons", real.ok && real.checked === 8, JSON.stringify(real.bad));

console.log("5  THE TEXT AND THE COMMAND");
const tab = St.table(sum, "TITLE").split("\n");
ok("the table has a title, an exact header and a row per arm flown", tab.length === 4 && tab[0] === "TITLE" && tab[1] === `  ${"arm".padEnd(30)}   n done  nrg coll left  tmo   t(s)    MJ    J/m  legs`, JSON.stringify(tab[1]));
ok("the reference row", tab[2] === `  ${REF.padEnd(30)}   5    1    1    1    1    1    400  2.40   2080  1.40`, JSON.stringify(tab[2]));
ok("the adaptive row", tab[3] === `  ${AD.padEnd(30)}   5    3    0    1    0    1    700  1.60   1571  2.20`, JSON.stringify(tab[3]));
ok("a missing median is a dash", St.table(St.summarize([fl(REF, 1, "collided")]), "T").split("\n")[2].includes("     -     -"));
ok("joules a metre of flights that went nowhere are NaN, of a short path are the ratio", Number.isNaN(St.summarize([fl(REF, 1, "collided", { path: 0 })])[REF].jPerM) && near(St.summarize([fl(REF, 1, "collided", { path: 0.5, energyUsed: 1 })])[REF].jPerM, 2));
const all = [...runs, fl(F25, 1, "complete"), fl(F15, 1, "complete"), fl(F2, 1, "complete")];
const pl = St.pairedLines(all, AD);
ok("paired lines: three fixed arms against the reference, the adaptive arm against the reference and against each fixed arm", pl.length === 7 && pl[0].startsWith(`  ${F25} `) && pl[3].startsWith(`  ${AD.padEnd(30)} against the reference:   2 gained,   0 lost (p 0.500)`) && pl[4].includes("against @2.5 ") && pl[6].includes("against @1.5 "), pl.join("|"));
ok("the adaptive arm's lines against the fixed arms are exact", pl[4] === `  ${AD.padEnd(30)} against @2.5 :   0 gained,   0 lost (p 1.000)` && pl[5] === `  ${AD.padEnd(30)} against @2   :   0 gained,   0 lost (p 1.000)` && pl[6] === `  ${AD.padEnd(30)} against @1.5 :   0 gained,   0 lost (p 1.000)`, JSON.stringify(pl[4]));
ok("DEV's paired lines have no adaptive pair", St.pairedLines(runs, null).length === 0 && St.pairedLines(all, null).length === 3);
const vt = St.verdictText(J(base), 1.25);
ok("the verdict text names the margin, each test and the verdict", vt[0] === "designated margin 1.25 (DEV's): A1 HOLDS, A2 HOLDS, A3 HOLDS -> SUPPORTED", vt[0]);
ok("the predictions line scores every one", vt[1] === "predictions held: E1 held, E2 held, E3 held, E4 held, E5 held, E6 held, E7 held, E8 held" || /^predictions held: E1 held, E2 held, E3 held, E4 held, E5 held, E6 held, E7 (held|missed), E8 (held|missed)$/.test(vt[1]), vt[1]);
ok("a failing test reads FAILS", St.verdictText(J(cells({ [AD]: mk(1) })), 1.25)[0].includes("A1 FAILS"));
const run = (argv, io = {}) => { const o = [], e = []; const code = St.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), controls: () => ({ ok: true, checked: 10, bad: [] }), ...io }); return { code, out: o.join("\n"), err: e.join("\n") }; };
let flown = 0;
const fakeFly = (p, m, arm) => { flown++; return { ...fl(arm, m.seed, arm === "adapt@1.4" || arm === F2 ? "complete" : "collided"), chord: m.chord, draws: m.draws, capTicks: arm.startsWith("adapt") ? { 2.5: 3, 3: 5, 2.75: 1 } : {} }; };
const fakeMs = (first, n) => ({ placed: Array.from({ length: n }, (_, i) => ({ seed: first + i, chord: 900 + i, draws: 7 })), skipped: [5], short: false });
const d = run(["--set", "dev", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("a DEV run flies seven arms on each mission and exits 0", d.code === 0 && flown === 14);
ok("DEV names the margin the rule designates, its completed counts and no verdict", /DEV designates: margin 1.4 \(most completed among the adaptive arms, ties to the smaller; completed 1.1: 0, 1.25: 0, 1.4: 2\)/.test(d.out) && !/SUPPORTED/.test(d.out) && /DEV set: 2 missions of 900 to 1050 m \(skipped seeds: 1\), 7 arms, 1200 s a mission/.test(d.out));
ok("the cap share of each adaptive arm is printed", /cap share of adapt@1.4 \(share of ticks at each cap, post hoc\): 3 55.6%, 2.75 11.1%, 2.5 33.3%\n/.test(d.out) && /cap share of adapt@1.1/.test(d.out) && !/cap share of any/.test(d.out));
ok("the controls line says it passed; failed controls are named", /controls: the fixed arms are subEnergyNav.flyCapped's flights.*\(10 flights\)/.test(d.out) && /controls FAILED \(2 of 10\): a, b/.test(run(["--seeds", "1"], { fly: fakeFly, missions: fakeMs, controls: () => ({ ok: false, checked: 10, bad: ["a", "b"] }) }).out));
ok("a short set says SHORT", /\(skipped seeds: 1, SHORT\)/.test(run(["--seeds", "1"], { fly: fakeFly, missions: (f, n) => ({ ...fakeMs(f, n), short: true }) }).out));
const h = run(["--set", "held19", "--margin", "1.4", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("HELD19 flies five arms, prints the verdict and the paired lines with the fixed arms", h.code === 0 && /HELD19 set: 2 missions .*5 arms/.test(h.out) && /designated margin 1.4 \(DEV's\): A1 /.test(h.out) && /adapt@1.4 +against @2.5/.test(h.out));
ok("by-chord tables are printed with the split", /by chord \(split at the median 900\.5 m|by chord \(split at the median 901 m/.test(h.out));
ok("HELD19 needs --margin; a margin not in the grid is refused", run(["--set", "held19"]).code === 2 && /needs --margin/.test(run(["--set", "held19"]).err) && run(["--margin", "1.3"]).code === 2 && run(["--margin", "x"]).code === 2 && run(["--margin"]).code === 2);
ok("a bad set, seeds or argument is refused", run(["--set", "nope"]).code === 2 && run(["--seeds", "0"]).code === 2 && run(["--seeds", "1.5"]).code === 2 && run(["--seeds", "x"]).code === 2 && run(["--wat"]).code === 2);
ok("--write goes with HELD19 only", run(["--set", "dev", "--write"], { fly: fakeFly, missions: fakeMs }).code === 2 && /goes with --set held19 only/.test(run(["--set", "dev", "--write"]).err));
const writes = [];
const w = run(["--set", "held19", "--margin", "1.4", "--seeds", "1", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => false, writeFile: (p, c) => writes.push([p, c]) });
ok("--write puts one line per flight in the file and says so", w.code === 0 && writes.length === 1 && /subEnergyHeld19\.jsonl$/.test(writes[0][0]) && writes[0][1].trim().split("\n").length === 5 && /wrote 5 flights to brain\/subEnergyHeld19\.jsonl/.test(w.out));
ok("the lines are JSON with the set and the flight", JSON.parse(writes[0][1].split("\n")[0]).set === "held19" && JSON.parse(writes[0][1].split("\n")[0]).arm === REF && JSON.parse(writes[0][1].split("\n")[0]).draws === 7);
const w2 = run(["--set", "held19", "--margin", "1.4", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => true, writeFile: () => { throw new Error("must not write"); } });
ok("a second --write is refused before any flight", w2.code === 2 && /is read once and is not flown again/.test(w2.err));
const nf = flown; run(["--set", "held19", "--margin", "1.4", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => true });
ok("the refusal flies nothing", flown === nf);
const cli = path.join(HERE, "subEnergyAdaptiveStudy.mjs"), noMargin = spawnSync(process.execPath, [cli, "--set", "held19"], { encoding: "utf8", timeout: 60000 });
ok("a child process asked for HELD19 with no margin exits 2 and flies nothing", noMargin.status === 2 && /needs --margin/.test(noMargin.stderr) && noMargin.stdout === "");
const imp = spawnSync(process.execPath, ["-e", `import(${JSON.stringify(new URL("./subEnergyAdaptiveStudy.mjs", import.meta.url).href)})`], { encoding: "utf8", timeout: 60000 });
ok("importing the study runs nothing and prints nothing", imp.status === 0 && imp.stdout === "" && imp.stderr === "", imp.stdout.slice(0, 80));
ok("a child process with a bad argument exits 2", spawnSync(process.execPath, [cli, "--wat"], { encoding: "utf8" }).status === 2);

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
