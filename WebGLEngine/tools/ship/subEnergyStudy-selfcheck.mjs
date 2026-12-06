// WebGLEngine/tools/ship/subEnergyStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subEnergyStudy-selfcheck.mjs      (about 15 s: the summary, the pairs, the chord halves, the verdict, the controls on injected flights, the exact text, the command on injected flights, a real run in a child process)
//
// WHAT THIS HOLDS (the study is tools/ship/subEnergyStudy.mjs; the registration is "FOLLOW-UP 18 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md; the flight code is brain/subEnergyNav.mjs, held by its own gate):
//   1  THE CONSTANTS   the file, the sets, the thresholds 10, 3, 5 and 10, the controls
//   2  THE SUMMARY     counts by outcome, the medians of the completed missions, joules a metre over all flights, the mean legs; the pairs and their sign test; the chord halves
//   3  THE VERDICT     Q1, Q2 and Q3 at their boundaries, the verdict for each count, E1 to E8, a missing cell a miss
//   4  THE CONTROLS    the registered flights reproduced, what is named when one is not
//   5  THE COMMAND     exact text, arguments, the write and its refusal, a fake flight run, a real run in a child process
//
// SABOTAGE LOG (serial mutation pass of tools/ship/subEnergyStudy.mjs, one mutant per code line and operator, at most four of each operator on a line, in throwaway copies of the tree): 110 mutants (run in two chunks); 98 red on the first pass and 12
//   survivors: 10 CLOSED by rows added after the pass (re-run: red): `path > 0` as `>= 0` and `> 1` in joules a metre (a flight of no path and one of half a metre), the controls flag defaulting to `false` (a call with no third argument), `d || r` in place of
//   `d && r` in Q1 and in Q3 (a missing designated cell and a missing reference cell, which must not throw), four widths of the table header (the exact header row, which the gate lacked), the entry guard as `||` (importing the study must run and print nothing).
//   2 LEFT, said plainly: `checked > 1` for `checked > 0` in the controls (EQUIVALENT: the checks come two to a mission, so a count of one cannot happen) and `process.argv[2]` for `process.argv[1]` in the entry guard (differs only for a run with NO
//   arguments, the full DEV set, which this gate does not fly: NOT REACHED). A DISCLOSURE: three mutants on the lines that write the file (L81, L82 and L92, in the first pass) made an injected-flight run write the held-set file for real in a
//   throwaway copy of the tree (the runner deletes any file written to the held-set path after every mutant and found these); nothing was written to the real tree.
//   NOT CHECKED, said plainly: the HELD18 flights themselves (flown once) and the flight code (brain/subEnergyNav.mjs, held by its own gate).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as St from "./subEnergyStudy.mjs";
import * as AP from "../../brain/autopilotSub.mjs";
import * as SM from "../../physics/mechanics/subModel6dof.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as SB from "../../brain/subMissionNav.mjs";
import { signP } from "./subNoiseStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const REF = E.REFERENCE, A = E.armOf;
const fl = (arm, seed, status, o = {}) => ({ arm, seed, status, complete: status === "complete", legs: status === "complete" ? 3 : 1, t: status === "complete" ? 500 : null, path: 1000, chord: 900 + seed, energyUsed: 2e6, ...o });

console.log("1  THE CONSTANTS");
ok("!! pilot is the plain autopilot, unchanged: the same command as autopilotSub.decide for the same state, target and current (v4939)", (() => { const st = SM.createState({ depth: 30, speed: 2.5 }), tg = { depth: 42, heading: 0.4, speed: 2 }, cur = [0.15, -0.05, 0]; return JSON.stringify(St.pilot(st, tg, cur)) === JSON.stringify(AP.decide(st, tg, cur)) && Number.isFinite(St.pilot(st, tg, cur).pitch); })());
ok("the file, the two sets", St.OUT === "brain/subEnergyHeld18.jsonl" && St.SETS.dev.first === 1 && St.SETS.dev.n === 30 && St.SETS.held18.first === 19001 && St.SETS.held18.n === 60 && Object.isFrozen(St.SETS));
ok("the thresholds are 10, 3, 5 and 10", St.THRESH.gain === 10 && St.THRESH.energyOut === 3 && St.THRESH.collideSlack === 5 && St.THRESH.timeouts === 10 && Object.isFrozen(St.THRESH));
ok("five control missions at 450 s", St.CONTROL_MISSIONS === 5 && St.CONTROL_SECONDS === 450);

console.log("2  THE SUMMARY AND THE PAIRS");
const runs = [
    fl(REF, 1, "collided"), fl(REF, 2, "complete", { t: 400, energyUsed: 2.4e6 }), fl(REF, 3, "energy-out"), fl(REF, 4, "timeout"), fl(REF, 5, "left"),
    fl(A(2), 1, "complete", { t: 600, energyUsed: 1.5e6, path: 1200 }), fl(A(2), 2, "complete", { t: 800, energyUsed: 1.7e6, path: 1200 }), fl(A(2), 3, "complete", { t: 700, energyUsed: 1.6e6, path: 1200 }), fl(A(2), 4, "collided"), fl(A(2), 5, "timeout"),
];
const sum = St.summarize(runs), r0 = sum[REF], r2 = sum[A(2)];
ok("only the arms flown have cells", Object.keys(sum).length === 2 && !sum[A(1.5)]);
ok("the reference's counts", r0.n === 5 && r0.complete === 1 && r0.energyOut === 1 && r0.collided === 1 && r0.left === 1 && r0.timeout === 1 && r0.other === 0);
ok("the 2.0 arm's counts", r2.n === 5 && r2.complete === 3 && r2.energyOut === 0 && r2.collided === 1 && r2.left === 0 && r2.timeout === 1);
ok("median time and energy are of the completed missions only", r0.medianTime === 400 && r0.medianEnergy === 2.4e6 && r2.medianTime === 700 && r2.medianEnergy === 1.6e6);
ok("joules a metre are energy over path of every flight", near(r0.jPerM, (2.4e6 + 4 * 2e6) / 5000) && near(r2.jPerM, (1.5e6 + 1.7e6 + 1.6e6 + 2e6 + 2e6) / (3 * 1200 + 2 * 1000)));
ok("the legs are the mean over every flight", near(r0.legs, (1 + 3 + 1 + 1 + 1) / 5) && near(r2.legs, (3 + 3 + 3 + 1 + 1) / 5));
ok("a status of the vessel's own is counted in other", St.summarize([fl(REF, 1, "capsized")])[REF].other === 1);
ok("no completed missions gives a NaN median, not a throw", Number.isNaN(St.summarize([fl(REF, 1, "collided")])[REF].medianTime));
const pr = St.paired(runs, A(2));
ok("paired: seeds 1 and 3 gained, none lost, the sign test", pr.gained === 2 && pr.lost === 0 && near(pr.p, signP(2, 0)));
const pr2 = St.paired([...runs, fl(REF, 6, "complete"), fl(A(2), 6, "collided"), fl(A(2), 7, "complete")], A(2));
ok("a loss is counted and a mission only one arm flew is not", pr2.gained === 2 && pr2.lost === 1);
const bc = St.byChord(runs);
ok("the split is the median chord and the halves partition the missions", bc.split === 903 && bc.low[REF].n === 3 && bc.high[REF].n === 2 && bc.low[A(2)].n === 3 && bc.high[A(2)].n === 2);
ok("a chord equal to the split is in the low half", bc.low[REF].complete === 1 && bc.low[A(2)].complete === 3 && bc.high[A(2)].complete === 0);
ok("no flights gives a NaN split", Number.isNaN(St.byChord([]).split));

ok("joules a metre of flights that went nowhere are NaN, of a short path are the ratio", Number.isNaN(St.summarize([fl(REF, 1, "collided", { path: 0 })])[REF].jPerM) && near(St.summarize([fl(REF, 1, "collided", { path: 0.5, energyUsed: 1 })])[REF].jPerM, 2));

console.log("3  THE VERDICT");
const cells = (refDone, d, slow = {}) => {
    const mk = (done, o = {}) => ({ n: 60, complete: done, energyOut: 0, collided: 0, left: 0, timeout: 0, ...o });
    return { [REF]: mk(refDone, { collided: 10 }), [A(2.75)]: mk(0), [A(2.5)]: mk(0), [A(2.25)]: mk(0), [A(2)]: mk(0), [A(1.5)]: mk(0), ...d, ...slow };
};
const J = (c, cap = 2.25, ctl = true) => St.judge(c, cap, ctl);
const base = cells(20, { [A(2.25)]: { n: 60, complete: 30, energyOut: 3, collided: 15, left: 0, timeout: 0 } });
ok("exactly +10, 3 energy-out, reference collisions +5 hold: SUPPORTED", J(base).verdict === "SUPPORTED" && J(base).q1 && J(base).q2 && J(base).q3);
ok("+9 fails Q1", !J(cells(20, { [A(2.25)]: { ...base[A(2.25)], complete: 29 } })).q1);
ok("4 energy-out fails Q2", !J(cells(20, { [A(2.25)]: { ...base[A(2.25)], energyOut: 4 } })).q2);
ok("collisions reference+6 fail Q3", !J(cells(20, { [A(2.25)]: { ...base[A(2.25)], collided: 16 } })).q3);
ok("one test holding is PARTLY SUPPORTED, two too, none is NOT SUPPORTED", J(cells(20, { [A(2.25)]: { ...base[A(2.25)], complete: 29, energyOut: 9, collided: 16 } })).verdict === "NOT SUPPORTED"
    && J(cells(20, { [A(2.25)]: { ...base[A(2.25)], complete: 29, energyOut: 9 } })).verdict === "PARTLY SUPPORTED" && J(cells(20, { [A(2.25)]: { ...base[A(2.25)], energyOut: 9 } })).verdict === "PARTLY SUPPORTED");
ok("the designated cap is the one read, not the best one", !J(base, 2.5).q1 && J(base, 2.25).q1);
ok("E1 is the controls flag; E2 to E4 are Q1 to Q3; E5 is SUPPORTED", J(base, 2.25, false).e.E1 === false && J(base).e.E1 === true && J(base).e.E2 && J(base).e.E3 && J(base).e.E4 && J(base).e.E5 && !J(base, 2.25, true).e.E6 === false);
ok("E6 holds for 2.5 and 2.25 only", J(base, 2.5).e.E6 && J(base, 2.25).e.E6 && !J(base, 2.75).e.E6 && !J(base, 2).e.E6 && !J(base, 1.5).e.E6);
const nonmono = cells(20, { [A(2.25)]: { ...base[A(2.25)], complete: 30 }, [A(2)]: { ...base[A(2.25)], complete: 25 }, [A(1.5)]: { ...base[A(2.25)], complete: 20 } });
ok("E7: an interior cap beating both ends is not monotone", J(nonmono).e.E7);
ok("E7 fails when the interior cap only ties the 1.5 arm or the reference", !J(cells(20, { [A(2.25)]: { ...base[A(2.25)], complete: 20 }, [A(1.5)]: { ...base[A(2.25)], complete: 10 } })).e.E7 && !J(cells(20, { [A(2.25)]: { ...base[A(2.25)], complete: 25 }, [A(1.5)]: { ...base[A(2.25)], complete: 25 } })).e.E7);
ok("E7 counts 2.75 and 2.0 as interior but not the reference or 1.5", J(cells(20, { [A(2.75)]: { ...base[A(2.25)], complete: 30 } })).e.E7 && J(cells(20, { [A(2)]: { ...base[A(2.25)], complete: 30 } })).e.E7 && !J(cells(20, { [A(1.5)]: { ...base[A(2.25)], complete: 40 } })).e.E7);
ok("E8: the 1.5 arm times out at least 10 times", J(cells(20, {}, { [A(1.5)]: { n: 60, complete: 0, energyOut: 0, collided: 0, left: 0, timeout: 10 } })).e.E8 && !J(cells(20, {}, { [A(1.5)]: { n: 60, complete: 0, energyOut: 0, collided: 0, left: 0, timeout: 9 } })).e.E8);
ok("the controls flag defaults to held (E1)", St.judge(base, 2.25).e.E1 === true);
const noD = (() => { try { return St.judge({ [REF]: base[REF] }, 2.25, true); } catch { return null; } })(), noR = (() => { try { return St.judge({ [A(2.25)]: base[A(2.25)] }, 2.25, true); } catch { return null; } })();
ok("a missing designated cell fails Q1 and Q3 and never throws; a missing reference fails Q1 and Q3 and holds Q2", !!noD && !noD.q1 && !noD.q2 && !noD.q3 && !!noR && !noR.q1 && noR.q2 && !noR.q3);
const empty = St.judge({}, 2.25, true);
ok("empty cells are a miss and NOT SUPPORTED, never a throw", empty.verdict === "NOT SUPPORTED" && !empty.q1 && !empty.q2 && !empty.q3 && !empty.e.E7 && !empty.e.E8 && empty.e.E1);

console.log("4  THE CONTROLS");
const ms = E.missions(1, 2).placed, own = (p, m, a, o) => ({ status: "x", ticks: 5, path: 2, energyUsed: 3, t: null, secs: o.seconds }), theirs = () => ({ status: "x", ticks: 5, path: 2, energyUsed: 3, t: null });
const c1 = St.controlCheck(own, theirs, ms);
ok("flights alike on both arms of both missions are four checks and ok", c1.ok && c1.checked === 4 && c1.bad.length === 0);
const seen = []; St.controlCheck((p, m, a, o) => { seen.push([a, o.seconds]); return theirs(); }, theirs, ms);
ok("the arms are the reference and the 2.5 arm, flown at 450 s", seen.length === 4 && seen.every(([, s]) => s === 450) && seen[0][0] === REF && seen[1][0] === SB.DESIGNATED);
for (const k of ["status", "ticks", "path", "energyUsed", "t"]) { const c = St.controlCheck((p, m, a, o) => ({ ...theirs(), [k]: k === "status" ? "y" : 99 }), theirs, ms.slice(0, 1)); ok(`a flight that differs in ${k} is named`, !c.ok && c.bad.length === 2 && c.bad[0] === `${REF} seed 1` && c.bad[1] === `${SB.DESIGNATED} seed 1`); }
ok("no missions is not ok", !St.controlCheck(own, theirs, []).ok);
const real = St.controlCheck(undefined, undefined, E.missions(1, 1).placed);
ok("the real flights of seed 1 are the same on both flyers", real.ok && real.checked === 2);

console.log("5  THE TEXT");
const tab = St.table(sum, "TITLE").split("\n");
ok("the table has a title, a header and a row per arm flown", tab.length === 4 && tab[0] === "TITLE" && /^  arm +n +done +nrg +coll +left +tmo +t\(s\) +MJ +J\/m +legs$/.test(tab[1]));
ok("the header is exact", tab[1] === `  ${"arm".padEnd(30)}   n done  nrg coll left  tmo   t(s)    MJ    J/m  legs`, JSON.stringify(tab[1]));
ok("the reference row", tab[2] === `  ${REF.padEnd(30)}   5    1    1    1    1    1    400  2.40   2080  1.40`, JSON.stringify(tab[2]));
ok("the 2.0 row", tab[3] === `  ${A(2).padEnd(30)}   5    3    0    1    0    1    700  1.60   1571  2.20`, JSON.stringify(tab[3]));
ok("a missing median is a dash", St.table(St.summarize([fl(REF, 1, "collided")]), "T").split("\n")[2].includes("     -     -"));
const pl = St.pairedLines(runs);
ok("one paired line per cap, the cap named", pl.length === 5 && pl[3] === "  @2     against the reference:   2 gained,   0 lost (p 0.500)" && pl[0].startsWith("  @2.75 ") && pl[4].startsWith("  @1.5  "));
const vt = St.verdictText(J(base), 2.25);
ok("the verdict text names the cap, each test and the verdict", vt[0] === "designated cap @2.25 (DEV's): Q1 HOLDS, Q2 HOLDS, Q3 HOLDS -> SUPPORTED", vt[0]);
ok("the predictions line scores every one", vt[1] === "predictions held: E1 held, E2 held, E3 held, E4 held, E5 held, E6 held, E7 held, E8 missed", vt[1]);
ok("a failing test reads FAILS", St.verdictText(J(cells(20, {})), 2.25)[0].includes("Q1 FAILS"));

console.log("6  THE COMMAND");
const run = (argv, io = {}) => { const o = [], e = []; const code = St.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), controls: () => ({ ok: true, checked: 10, bad: [] }), ...io }); return { code, out: o.join("\n"), err: e.join("\n") }; };
let flown = 0;
const fakeFly = (p, m, arm) => { flown++; return { ...fl(arm, m.seed, arm === A(2) ? "complete" : "collided"), chord: m.chord, draws: m.draws }; };
const fakeMs = (first, n) => ({ placed: Array.from({ length: n }, (_, i) => ({ seed: first + i, chord: 900 + i, draws: 7 })), skipped: [5], short: false });
const d = run(["--set", "dev", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("a DEV run flies every arm on every mission and exits 0", d.code === 0 && flown === 12);
ok("DEV names the cap the rule designates and no verdict", /DEV designates: cap @2 /.test(d.out) && !/SUPPORTED/.test(d.out) && /DEV set: 2 missions of 900 to 1050 m \(skipped seeds: 1\), 6 arms, 1200 s a mission/.test(d.out));
ok("the controls line says it passed", /controls: the reference and @2.5 at 450 s are subMissionNav.flyMission's flights \(10 flights\)/.test(d.out));
const bad = run(["--set", "dev", "--seeds", "1"], { fly: fakeFly, missions: fakeMs, controls: () => ({ ok: false, checked: 10, bad: ["a", "b"] }) });
ok("failed controls are named", /controls FAILED \(2 of 10\): a, b/.test(bad.out));
const sh = run(["--seeds", "1"], { fly: fakeFly, missions: (f, n) => ({ ...fakeMs(f, n), short: true }) });
ok("a short set says SHORT", /\(skipped seeds: 1, SHORT\)/.test(sh.out));
const h = run(["--set", "held18", "--cap", "2", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("HELD18 prints the verdict and the completed counts by cap", h.code === 0 && /designated cap @2 \(DEV's\): Q1 /.test(h.out) && /completed by cap on HELD18: @2.75 0, @2.5 0, @2.25 0, @2 2, @1.5 0; the reference 0/.test(h.out));
ok("by-chord tables are printed with the split", /by chord \(split at the median 900\.5 m|by chord \(split at the median 901 m/.test(h.out));
ok("HELD18 needs --cap", run(["--set", "held18"], { fly: fakeFly, missions: fakeMs }).code === 2 && /needs --cap/.test(run(["--set", "held18"], { fly: fakeFly, missions: fakeMs }).err));
ok("a cap not in the grid is refused", run(["--cap", "3"]).code === 2 && run(["--cap", "x"]).code === 2 && run(["--cap"]).code === 2);
ok("a bad set, seeds or argument is refused", run(["--set", "nope"]).code === 2 && run(["--seeds", "0"]).code === 2 && run(["--seeds", "1.5"]).code === 2 && run(["--seeds", "x"]).code === 2 && run(["--wat"]).code === 2);
ok("--write goes with HELD18 only", run(["--set", "dev", "--write"], { fly: fakeFly, missions: fakeMs }).code === 2 && /goes with --set held18 only/.test(run(["--set", "dev", "--write"]).err));
const writes = [];
const w = run(["--set", "held18", "--cap", "2", "--seeds", "1", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => false, writeFile: (p, c) => writes.push([p, c]) });
ok("--write puts one line per flight in the file and says so", w.code === 0 && writes.length === 1 && /subEnergyHeld18\.jsonl$/.test(writes[0][0]) && writes[0][1].trim().split("\n").length === 6 && /wrote 6 flights to brain\/subEnergyHeld18\.jsonl/.test(w.out));
ok("the lines are JSON with the set and the flight", JSON.parse(writes[0][1].split("\n")[0]).set === "held18" && JSON.parse(writes[0][1].split("\n")[0]).arm === REF && JSON.parse(writes[0][1].split("\n")[0]).draws === 7);
const w2 = run(["--set", "held18", "--cap", "2", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => true, writeFile: () => { throw new Error("must not write"); } });
ok("a second --write is refused before any flight", w2.code === 2 && /is read once and is not flown again/.test(w2.err));
const nf = flown; run(["--set", "held18", "--cap", "2", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => true });
ok("the refusal flies nothing", flown === nf);
const child = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), "subEnergyStudy.mjs"), "--set", "dev", "--seeds", "1"], { encoding: "utf8", timeout: 120000 });
ok("a real DEV run on one mission in a child process exits 0 and designates a cap", child.status === 0 && /DEV set: 1 missions of 900 to 1050 m/.test(child.stdout) && /controls: the reference and @2.5/.test(child.stdout) && /DEV designates: cap @/.test(child.stdout), child.stderr.slice(0, 200));
const imp = spawnSync(process.execPath, ["-e", `import(${JSON.stringify(new URL("./subEnergyStudy.mjs", import.meta.url).href)})`], { encoding: "utf8", timeout: 60000 });
ok("importing the study runs nothing and prints nothing", imp.status === 0 && imp.stdout === "" && imp.stderr === "", imp.stdout.slice(0, 80));
ok("a child process with a bad argument exits 2", spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), "subEnergyStudy.mjs"), "--wat"], { encoding: "utf8" }).status === 2);

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
