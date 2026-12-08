// WebGLEngine/tools/ship/subShipAwareStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subShipAwareStudy-selfcheck.mjs      (about 25 s: the arms of a set, the summary, the pairs, the chord halves, the verdict, the controls on injected flights and on real ones, the exact text, the command)
//
// WHAT THIS HOLDS (the study is tools/ship/subShipAwareStudy.mjs; the registration is "FOLLOW-UP 20 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md; the flight code is brain/subShipAwareNav.mjs, held by its own gate):
//   1  THE CONSTANTS   the file, the sets, the thresholds, the arms of DEV and of HELD20
//   2  THE SUMMARY     counts by outcome and by what was hit, medians, joules a metre, legs, the yield share; the pairs, the chord halves
//   3  THE VERDICT     S1, S2 and S3 at their boundaries, the verdict for each count, E1 to E8, a missing cell a miss
//   4  THE CONTROLS    the registered flights reproduced, what is named when one is not, the real flights
//   5  THE TEXT AND THE COMMAND   exact text, arguments, the write and its refusal, a fake flight run, a child process
//
// SABOTAGE LOG (serial mutation pass of tools/ship/subShipAwareStudy.mjs, one mutant per code line and operator, at most four of each operator on a line, in throwaway copies of the tree; cut once by a worker restart and resumed from its checkpoint): 125 mutants (run in two
//   chunks); 118 red on the first pass and 7 survivors: 4 CLOSED by rows added after the pass (re-run: red): the yield share over one tick (`ticks > 1`), the chord equal to the split in the low half only (`>=`), and the two digits of "a range of 0 m is a range of 20 m" in the
//   controls line (the exact line). 3 LEFT, said plainly: `ticks >= 0` for `ticks > 0` in the yield share (EQUIVALENT: 0/0 is NaN either way), `checked > 1` for `checked > 0` in the controls (EQUIVALENT: the checks come seven to a mission) and `process.argv[2]` for
//   `process.argv[1]` in the entry guard (differs only for a run with NO arguments, the full DEV set, which this gate does not fly: NOT REACHED). A DISCLOSURE: three mutants on the lines that write the file (L93, L94 and L104, in the first pass) made an injected-flight run write
//   the held-set file for real in a throwaway copy of the tree (the runner deletes any file written to the held-set path after every mutant and found these); nothing was written to the real tree. NOT CHECKED, said plainly: the HELD20 flights themselves (flown once), the flight
//   code (brain/subShipAwareNav.mjs, held by its own gate) and a real DEV run end to end in this gate (run by hand at 2 and at 30 missions; a child process here would add minutes a mutant).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as St from "./subShipAwareStudy.mjs";
import * as A from "../../brain/subShipAwareNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as SB from "../../brain/subMissionNav.mjs";
import { signP } from "./subNoiseStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const REF = E.REFERENCE, B = E.armOf(2.5), SL = E.armOf(1.5), CT = A.shipArm(20, 2), C1 = A.shipArm(40, 1.5), HERE = path.dirname(fileURLToPath(import.meta.url));
const fl = (arm, seed, status, o = {}) => ({ arm, seed, status, complete: status === "complete", hit: status === "collided" ? "ship" : null, legs: status === "complete" ? 3 : 1, t: status === "complete" ? 500 : null, path: 1000, ticks: 10000, chord: 900 + seed, energyUsed: 2e6, yieldTicks: 0, ...o });

console.log("1  THE CONSTANTS");
ok("the file and the two sets", St.OUT === "brain/subShipAwareHeld20.jsonl" && St.SETS.dev.first === 1 && St.SETS.dev.n === 30 && St.SETS.held20.first === 20061 && St.SETS.held20.n === 60 && Object.isFrozen(St.SETS));
ok("the thresholds are 5 fewer collisions, 2 of slack and 3 energy-out; five control missions at 450 s", St.THRESH.fewer === 5 && St.THRESH.slack === 2 && St.THRESH.energyOut === 3 && Object.isFrozen(St.THRESH) && St.CONTROL_MISSIONS === 5 && St.CONTROL_SECONDS === 450);
ok("the base arm is @2.5 and the slow arm @1.5", St.BASE === B && St.SLOW === SL);
ok("DEV flies the three base arms and the eight grid cells", JSON.stringify(St.armsFor("dev")) === JSON.stringify([REF, B, SL, ...A.GRID]) && St.armsFor("dev").length === 11);
ok("HELD20 flies the three base arms and the one cell", JSON.stringify(St.armsFor("held20", C1)) === JSON.stringify([REF, B, SL, C1]));

console.log("2  THE SUMMARY AND THE PAIRS");
const runs = [
    fl(REF, 1, "collided"), fl(REF, 2, "complete", { t: 400, energyUsed: 2.4e6 }), fl(REF, 3, "energy-out"), fl(REF, 4, "timeout"), fl(REF, 5, "left"), fl(REF, 6, "collided", { hit: "berg" }),
    fl(C1, 1, "complete", { t: 600, energyUsed: 1.5e6, path: 1200, ticks: 8000, yieldTicks: 800 }), fl(C1, 2, "complete", { t: 800, energyUsed: 1.7e6, path: 1200, ticks: 12000, yieldTicks: 1200 }), fl(C1, 3, "complete", { t: 700, energyUsed: 1.6e6, path: 1200 }), fl(C1, 4, "collided", { hit: "berg" }), fl(C1, 5, "timeout"), fl(C1, 6, "collided"),
];
const sum = St.summarize(runs), r0 = sum[REF], a0 = sum[C1];
ok("only the arms flown have cells", Object.keys(sum).length === 2 && !sum[B] && !sum[SL]);
ok("the reference's counts, ship and berg split", r0.n === 6 && r0.complete === 1 && r0.energyOut === 1 && r0.collided === 2 && r0.hitShip === 1 && r0.hitBerg === 1 && r0.left === 1 && r0.timeout === 1 && r0.other === 0);
ok("the ship-aware cell's counts", a0.n === 6 && a0.complete === 3 && a0.energyOut === 0 && a0.collided === 2 && a0.hitShip === 1 && a0.hitBerg === 1 && a0.left === 0 && a0.timeout === 1);
ok("median time and energy are of the completed missions only", r0.medianTime === 400 && r0.medianEnergy === 2.4e6 && a0.medianTime === 700 && a0.medianEnergy === 1.6e6);
ok("joules a metre are energy over path of every flight; legs are the mean", near(r0.jPerM, (2.4e6 + 5 * 2e6) / 6000) && near(a0.jPerM, (1.5e6 + 1.7e6 + 1.6e6 + 3 * 2e6) / (3 * 1200 + 3 * 1000)) && near(r0.legs, 8 / 6) && near(a0.legs, 12 / 6));
ok("the yield share is yield ticks over ticks of every flight", near(a0.yieldShare, 2000 / (8000 + 12000 + 4 * 10000)) && r0.yieldShare === 0);
ok("a flight of one tick has a yield share of its yield tick", near(St.summarize([fl(REF, 1, "collided", { ticks: 1, yieldTicks: 1 })])[REF].yieldShare, 1));
ok("a mission whose chord is the split is in the low half only", (() => { const b = St.byChord([fl(REF, 1, "complete"), fl(REF, 2, "complete"), fl(REF, 3, "collided")]); return b.split === 902 && b.low[REF].n === 2 && b.high[REF].n === 1; })());
ok("a status of the vessel's own is counted in other; no completed missions gives a NaN median", St.summarize([fl(REF, 1, "capsized")])[REF].other === 1 && Number.isNaN(St.summarize([fl(REF, 1, "collided")])[REF].medianTime));
ok("a flight with no ticks recorded gives a NaN yield share, not a throw", Number.isNaN(St.summarize([fl(REF, 1, "collided", { ticks: 0 })])[REF].yieldShare) && St.summarize([{ ...fl(REF, 1, "collided"), yieldTicks: undefined }])[REF].yieldShare === 0);
const pr = St.paired(runs, C1);
ok("paired against the reference: seeds 1 and 3 gained, none lost, the sign test", pr.gained === 2 && pr.lost === 0 && near(pr.p, signP(2, 0)));
const pr2 = St.paired([...runs, fl(REF, 7, "complete"), fl(C1, 7, "collided"), fl(C1, 8, "complete")], C1);
ok("a loss is counted and a mission only one arm flew is not", pr2.gained === 2 && pr2.lost === 1);
const pr3 = St.paired([fl(B, 1, "complete"), fl(B, 2, "collided"), fl(C1, 1, "collided"), fl(C1, 2, "complete")], C1, B);
ok("the base of a pair can be another arm", pr3.gained === 1 && pr3.lost === 1 && near(pr3.p, signP(1, 1)));
const bc = St.byChord(runs);
ok("the split is the median chord and the halves partition the missions", bc.split === 903.5 && bc.low[REF].n === 3 && bc.high[REF].n === 3 && bc.low[C1].complete === 3 && bc.high[C1].complete === 0 && bc.low[REF].complete === 1);
ok("no flights gives a NaN split", Number.isNaN(St.byChord([]).split));

console.log("3  THE VERDICT");
const mk = (done, o = {}) => ({ n: 60, complete: done, energyOut: 0, collided: 16, medianTime: 480, ...o });
const cells = (o = {}) => ({ [REF]: mk(12, { collided: 17 }), [B]: mk(38), [SL]: mk(35, { collided: 14, medianTime: 782 }), [C1]: mk(38, { collided: 11, medianTime: 500 }), ...o });
const J = (c, cell = C1, ctl = true) => St.judge(c, cell, ctl), base = cells();
ok("5 fewer collisions than @2.5, completed within 2, 3 energy-out: SUPPORTED", J(cells({ [C1]: mk(36, { collided: 11, energyOut: 3 }) })).verdict === "SUPPORTED");
ok("4 fewer collisions fail S1; 5 and more hold it", !J(cells({ [C1]: mk(38, { collided: 12 }) })).s1 && J(cells({ [C1]: mk(38, { collided: 11 }) })).s1 && J(cells({ [C1]: mk(38, { collided: 0 }) })).s1);
ok("3 fewer completed than @2.5 fail S2; 2 fewer and more hold it", !J(cells({ [C1]: mk(35, { collided: 11 }) })).s2 && J(cells({ [C1]: mk(36, { collided: 11 }) })).s2 && J(cells({ [C1]: mk(50, { collided: 11 }) })).s2);
ok("4 energy-out fail S3; 3 hold it", !J(cells({ [C1]: mk(38, { collided: 11, energyOut: 4 }) })).s3 && J(cells({ [C1]: mk(38, { collided: 11, energyOut: 3 }) })).s3);
ok("one test holding is PARTLY SUPPORTED, two too, none is NOT SUPPORTED", J(cells({ [C1]: mk(10, { collided: 30, energyOut: 9 }) })).verdict === "NOT SUPPORTED" && J(cells({ [C1]: mk(10, { collided: 30, energyOut: 0 }) })).verdict === "PARTLY SUPPORTED" && J(cells({ [C1]: mk(10, { collided: 0, energyOut: 0 }) })).verdict === "PARTLY SUPPORTED");
ok("the designated cell names the arm read", J(base, C1).s1 && !J(base, A.shipArm(40, 2)).s1);
ok("E1 is the controls flag, defaulting to held; E2 to E4 are S1 to S3; E5 is SUPPORTED", J(base, C1, false).e.E1 === false && J(base).e.E1 === true && St.judge(base, C1).e.E1 === true && J(base).e.E2 === J(base).s1 && J(base).e.E3 === J(base).s2 && J(base).e.E4 === J(base).s3 && J(base).e.E5 === (J(base).verdict === "SUPPORTED") && J(base).e.E5);
ok("E6 holds for a range of 40 or 60 m only", J(cells({ [A.shipArm(40, 1)]: mk(38) }), A.shipArm(40, 1)).e.E6 && J(cells({ [A.shipArm(60, 2)]: mk(38) }), A.shipArm(60, 2)).e.E6 && !J(cells({ [A.shipArm(20, 1)]: mk(38) }), A.shipArm(20, 1)).e.E6 && !J(base, B).e.E6);
ok("E7: the cell collides less than @2.5, by any amount, not equal", J(cells({ [C1]: mk(38, { collided: 15 }) })).e.E7 && !J(cells({ [C1]: mk(38, { collided: 16 }) })).e.E7);
ok("E8: its median time is longer than @2.5's, not equal", J(cells({ [C1]: mk(38, { collided: 11, medianTime: 481 }) })).e.E8 && !J(cells({ [C1]: mk(38, { collided: 11, medianTime: 480 }) })).e.E8 && !J(cells({ [C1]: mk(38, { collided: 11, medianTime: NaN }) })).e.E8);
const empty = St.judge({}, C1, true), noB = St.judge({ [C1]: base[C1] }, C1, true);
ok("empty cells are a miss and NOT SUPPORTED, never a throw (E6 reads the cell's name alone)", empty.verdict === "NOT SUPPORTED" && !empty.s1 && !empty.s2 && !empty.s3 && empty.e.E6 && !empty.e.E7 && !empty.e.E8 && empty.e.E1);
ok("a missing @2.5 fails S1, S2, E7 and E8; the cell's own energy test still reads; a name that is not a ship arm is a miss for E6", !noB.s1 && !noB.s2 && noB.s3 && !noB.e.E7 && !noB.e.E8 && noB.e.E6 && !J(base, "any").e.E6);

console.log("4  THE CONTROLS");
const ms = E.missions(1, 2).placed, rec = () => ({ status: "x", ticks: 5, path: 2, energyUsed: 3, t: null });
const c1 = St.controlCheck(rec, rec, rec, ms);
ok("flights alike are 2 x (1 + 3 + 2 + 1) = 14 checks and ok", c1.ok && c1.checked === 14 && c1.bad.length === 0);
const seenS = [], seenE = [], seenB = []; St.controlCheck((p, m, a, o) => { seenS.push([a, o.seconds]); return rec(); }, (p, m, a, o) => { seenE.push([a, o.seconds]); return rec(); }, (p, m, a) => { seenB.push(a); return rec(); }, ms.slice(0, 1));
ok("the new loop flies the control cell, the three base arms, the reference and @2.5 again, then ranges 0 and 20, all at 450 s", seenS.map((x) => x[0]).join() === [CT, REF, B, SL, REF, B, A.shipArm(0, 1.5), A.shipArm(20, 1.5)].join() && seenS.every((x) => x[1] === 450), seenS.map((x) => x[0]).join());
ok("flyCapped is asked for @2.5 against the control cell and for the three base arms, flyMission for the reference and @2.5", seenE.map((x) => x[0]).join() === [B, REF, B, SL].join() && seenE.every((x) => x[1] === 450) && seenB.join() === [REF, SB.DESIGNATED].join());
for (const k of ["status", "ticks", "path", "energyUsed", "t"]) { const c = St.controlCheck((p, m, a) => ({ ...rec(), [k]: k === "status" ? "y" : 99 }), rec, rec, ms.slice(0, 1)); ok(`a new-loop flight that differs in ${k} is named`, !c.ok && c.bad[0] === `${CT} seed 1` && c.bad[1] === `${REF} seed 1` && c.bad.length === 6 && c.bad.includes(`${REF} (flyMission) seed 1`), c.bad.join("|")); }
const rg = St.controlCheck((p, m, a) => (a === A.shipArm(0, 1.5) ? { ...rec(), ticks: 9 } : rec()), rec, rec, ms.slice(0, 1));
ok("a range of 0 m that flies a different flight from 20 m is named", !rg.ok && rg.bad.length === 1 && rg.bad[0] === "range 0 against range 20, seed 1");
ok("the arm, the cap, the range, the speed and the yield ticks are not compared", St.controlCheck((p, m, a) => ({ ...rec(), arm: a, cap: 1, range: 2, speed: 3, yieldTicks: 4 }), rec, rec, ms.slice(0, 1)).ok);
ok("no missions is not ok", !St.controlCheck(rec, rec, rec, []).ok);
const real = St.controlCheck(undefined, undefined, undefined, E.missions(1, 1).placed);
ok("the real flights of seed 1 are the same in all seven comparisons", real.ok && real.checked === 7, JSON.stringify(real.bad));

console.log("5  THE TEXT AND THE COMMAND");
const tab = St.table(sum, "TITLE").split("\n");
ok("the table has a title, an exact header and a row per arm flown", tab.length === 4 && tab[0] === "TITLE" && tab[1] === `  ${"arm".padEnd(30)}   n done  nrg coll ship berg left  tmo   t(s)    MJ    J/m  yld%`, JSON.stringify(tab[1]));
ok("the reference row", tab[2] === `  ${REF.padEnd(30)}   6    1    1    2    1    1    1    1    400  2.40   2067   0.0`, JSON.stringify(tab[2]));
ok("the ship-aware row", tab[3] === `  ${C1.padEnd(30)}   6    3    0    2    1    1    0    1    700  1.60   1636   3.3`, JSON.stringify(tab[3]));
ok("a missing median is a dash", St.table(St.summarize([fl(REF, 1, "collided")]), "T").split("\n")[2].includes("     -     -"));
ok("joules a metre of flights that went nowhere are NaN, of a short path are the ratio", Number.isNaN(St.summarize([fl(REF, 1, "collided", { path: 0 })])[REF].jPerM) && near(St.summarize([fl(REF, 1, "collided", { path: 0.5, energyUsed: 1 })])[REF].jPerM, 2));
const all = [...runs, fl(B, 1, "complete"), fl(SL, 1, "complete")];
const pl = St.pairedLines(all, C1);
ok("paired lines: @2.5, @1.5 and the cell against the reference, then the cell against @2.5 and @1.5, exact", pl.length === 5 && pl[2] === `  ${C1.padEnd(30)} against the reference:   2 gained,   0 lost (p 0.500)` && pl[3] === `  ${C1.padEnd(30)} against @2.5 :   0 gained,   0 lost (p 1.000)` && pl[4] === `  ${C1.padEnd(30)} against @1.5 :   0 gained,   0 lost (p 1.000)`, pl.join("|"));
ok("DEV's paired lines have no cell pair, and an arm not flown has no line", St.pairedLines(all, null).length === 2 && St.pairedLines(runs, null).length === 0);
const vt = St.verdictText(J(base), C1);
ok("the verdict text names the cell, each test and the verdict", vt[0] === `designated cell ${C1} (DEV's): S1 HOLDS, S2 HOLDS, S3 HOLDS -> SUPPORTED`, vt[0]);
ok("the predictions line scores every one", /^predictions held: E1 held, E2 held, E3 held, E4 held, E5 held, E6 held, E7 held, E8 held$/.test(vt[1]) || /^predictions held: E1 \w+, E2 \w+, E3 \w+, E4 \w+, E5 \w+, E6 \w+, E7 \w+, E8 \w+$/.test(vt[1]), vt[1]);
ok("a failing test reads FAILS", St.verdictText(J(cells({ [C1]: mk(1) })), C1)[0].includes("S1 FAILS"));
const run = (argv, io = {}) => { const o = [], e = []; const code = St.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), controls: () => ({ ok: true, checked: 10, bad: [] }), ...io }); return { code, out: o.join("\n"), err: e.join("\n") }; };
let flown = 0;
const fakeFly = (p, m, arm) => { flown++; return { ...fl(arm, m.seed, arm === A.shipArm(60, 1.5) ? "complete" : "collided"), chord: m.chord, draws: m.draws }; };
const fakeMs = (first, n) => ({ placed: Array.from({ length: n }, (_, i) => ({ seed: first + i, chord: 900 + i, draws: 7 })), skipped: [5], short: false });
const d = run(["--set", "dev", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("a DEV run flies eleven arms on each mission and exits 0", d.code === 0 && flown === 22);
ok("DEV names the cell the rule designates, its counts, and no verdict", /DEV designates: ship@60\/1\.5 \(most completed among the grid cells, ties to the fewer collisions, then the smaller range, then the higher speed; completed\/collided ship@20\/1\.5: 0\/2, /.test(d.out) && /ship@60\/1\.5: 2\/0/.test(d.out) && !/SUPPORTED/.test(d.out) && /DEV set: 2 missions of 900 to 1050 m \(skipped seeds: 1\), 11 arms, 1200 s a mission/.test(d.out));
ok("the controls line says it passed; failed controls are named", /controls: the control cell and the fixed arms are subEnergyNav.flyCapped's flights, the reference and @2.5 are subMissionNav.flyMission's, a range of 0 m is a range of 20 m \(10 flights\)/.test(d.out) && /controls FAILED \(2 of 10\): a, b/.test(run(["--seeds", "1"], { fly: fakeFly, missions: fakeMs, controls: () => ({ ok: false, checked: 10, bad: ["a", "b"] }) }).out));
ok("a short set says SHORT", /\(skipped seeds: 1, SHORT\)/.test(run(["--seeds", "1"], { fly: fakeFly, missions: (f, n) => ({ ...fakeMs(f, n), short: true }) }).out));
const h = run(["--set", "held20", "--cell", "ship@60/1.5", "--seeds", "2"], { fly: fakeFly, missions: fakeMs });
ok("HELD20 flies four arms, prints the verdict and the paired lines with the base arms", h.code === 0 && /HELD20 set: 2 missions .*4 arms/.test(h.out) && /designated cell ship@60\/1\.5 \(DEV's\): S1 /.test(h.out) && /ship@60\/1\.5 +against @2\.5 /.test(h.out));
ok("by-chord tables are printed with the split", /by chord \(split at the median (900\.5|901) m/.test(h.out));
ok("HELD20 needs --cell; a cell not in the grid, the control cell included, is refused", run(["--set", "held20"]).code === 2 && /needs --cell/.test(run(["--set", "held20"]).err) && run(["--cell", "ship@20/2"]).code === 2 && run(["--cell", "x"]).code === 2 && run(["--cell"]).code === 2);
ok("a bad set, seeds or argument is refused", run(["--set", "nope"]).code === 2 && run(["--seeds", "0"]).code === 2 && run(["--seeds", "1.5"]).code === 2 && run(["--seeds", "x"]).code === 2 && run(["--wat"]).code === 2);
ok("--write goes with HELD20 only", run(["--set", "dev", "--write"], { fly: fakeFly, missions: fakeMs }).code === 2 && /goes with --set held20 only/.test(run(["--set", "dev", "--write"]).err));
const writes = [];
const w = run(["--set", "held20", "--cell", "ship@60/1.5", "--seeds", "1", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => false, writeFile: (p, c) => writes.push([p, c]) });
ok("--write puts one line per flight in the file and says so", w.code === 0 && writes.length === 1 && /subShipAwareHeld20\.jsonl$/.test(writes[0][0]) && writes[0][1].trim().split("\n").length === 4 && /wrote 4 flights to brain\/subShipAwareHeld20\.jsonl/.test(w.out));
ok("the lines are JSON with the set and the flight", JSON.parse(writes[0][1].split("\n")[0]).set === "held20" && JSON.parse(writes[0][1].split("\n")[0]).arm === REF && JSON.parse(writes[0][1].split("\n")[0]).draws === 7);
const w2 = run(["--set", "held20", "--cell", "ship@60/1.5", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => true, writeFile: () => { throw new Error("must not write"); } });
ok("a second --write is refused before any flight", w2.code === 2 && /is read once and is not flown again/.test(w2.err));
const nf = flown; run(["--set", "held20", "--cell", "ship@60/1.5", "--write"], { fly: fakeFly, missions: fakeMs, exists: () => true });
ok("the refusal flies nothing", flown === nf);
const cli = path.join(HERE, "subShipAwareStudy.mjs"), noCell = spawnSync(process.execPath, [cli, "--set", "held20"], { encoding: "utf8", timeout: 60000 });
ok("a child process asked for HELD20 with no cell exits 2 and flies nothing", noCell.status === 2 && /needs --cell/.test(noCell.stderr) && noCell.stdout === "");
const imp = spawnSync(process.execPath, ["-e", `import(${JSON.stringify(new URL("./subShipAwareStudy.mjs", import.meta.url).href)})`], { encoding: "utf8", timeout: 60000 });
ok("importing the study runs nothing and prints nothing", imp.status === 0 && imp.stdout === "" && imp.stderr === "", imp.stdout.slice(0, 80));
ok("a child process with a bad argument exits 2", spawnSync(process.execPath, [cli, "--wat"], { encoding: "utf8" }).status === 2);

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
