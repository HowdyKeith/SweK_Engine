// WebGLEngine/tools/ship/subSwitchStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subSwitchStudy-selfcheck.mjs      (about 90 s: arithmetic on hand-built summaries, a command with injected flights, and two real runs of the command, the first with the real controls)
//
// THE STUDY OF A BELIEF THAT FOLLOWS THE SHIP'S BEHAVIOUR (tools/ship/subSwitchStudy.mjs), held to its word before HELD15 is flown ("FOLLOW-UP 15" in brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS   the file, the sets, the thresholds
//   2  THE SUMMARY     counts by behaviour and arm, the flags a flight (mean), the delay's median over the flights that have one, only the cells flown, in order
//   3  THE VERDICT     S1 (kf@3 minus 3), S2 (the nominal arm minus 2), S3 (a total 5 above both), S4 (3 above both in the mixed world), each at its boundary and on each side; the verdict over all sixteen combinations;
//                      E1 to E10 each at its boundary; a missing cell is a miss
//   4  THE CONTROLS    the control check on injected flights: a pass over 75 flights, and each way it can fail named
//   5  THE TEXT AND THE COMMAND   the verdict block and table rows word for word, bad arguments (exit 2, named), --write goes with held15 only and refuses a second write, a command run with a fake that answers by
//                      behaviour and arm (so a mixed-up cell shows), the rows written, the pairs, the controls line, run as a process (the controls and the flights real), imported it prints nothing
//
// SABOTAGE LOG (serial mutation pass of tools/ship/subSwitchStudy.mjs, one mutant per code line and operator, at most four of each operator on a line): 108 mutants (run in two halves in throwaway copies of the tree);
//   102 red on the first pass and 6 survivors: `r.hit === "ship"` -> `!==` in the ship-hit count (the fixture had one ship hit and one berg hit, so both counted 1: now two and one), the fallback 0 -> 1 for a record without the
//   flag fields (a row with such a record added), the header's `false` -> `true` and the announcement's `kf@3` -> `kf@4` (both only regex-checked: exact lines added); run again: red. LEFT, said plainly:
//   `reduce((a, b) => a + reached(b, arm), 0)` -> `, 1)` in S3's total, EQUIVALENT (the same constant is added to the nominal arm's total, to kf@3's and to the switch's, so it cancels in the comparison), and
//   `process.argv[1]` -> `process.argv[2]` in the entry guard, which differs only for a run with NO arguments at all: that is the full DEV set (960 flights, about 7 minutes), which this gate does not fly. NOT REACHED, not equivalent.
//   A DISCLOSURE: one mutant on the `writeFile = io.writeFile || fs.writeFileSync` line made an injected-flight `--write` run write for real, once, into a throwaway copy of the tree (the runner deletes any file written to
//   the held-set path after every mutant and found this one); nothing was written to the real tree.
//   NOT CHECKED, said plainly: the full HELD15 flights themselves (the module's gate holds the beliefs, the detector and the controls; the study is flown once).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as St from "./subSwitchStudy.mjs";
import { signP } from "./subNoiseStudy.mjs";
import * as SW from "../../brain/subSwitchNav.mjs";
import * as NZ from "../../brain/subNoiseNav.mjs";
import * as R from "../../brain/subReactNav.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const NM = SW.NOMINAL, D = SW.DESIGNATED, KF = "kf@3", OR = "oracle@3";
const cellOf = (reached, o = {}) => ({ n: 60, reached, rate: reached / 60, collided: 0, shipHits: 0, left: 0, timeout: 0, other: 0, medianTime: 150, flagged: 0, falseFlags: 0, deviated: 0, delay: NaN, ...o });
const SUM = (spec) => ({ cells: Object.fromEntries(Object.entries(spec).map(([b, arms]) => [b, Object.fromEntries(Object.entries(arms).map(([a, r]) => [a, typeof r === "number" ? cellOf(r) : cellOf(r.reached, r)]))])) });
const BASE = () => ({ "react-none": { [NM]: 51, [KF]: 45, [D]: { reached: 51, falseFlags: 0 }, [OR]: 52 }, "react-turn": { [NM]: 47, [KF]: 47, [D]: 60 }, "react-stop": { [NM]: 47, [KF]: 57, [D]: { reached: 56, delay: 5.5 }, [OR]: 58 }, "react-mixed": { [NM]: 45, [KF]: 46, [D]: 52, [OR]: 53 } });
const J = (spec = BASE(), controls = true) => St.judge(SUM(spec), controls);
const patch = (w, arm, v) => { const x = BASE(); x[w][arm] = v; return x; };
console.log("subSwitchStudy-selfcheck -- the study of a belief that follows the ship's behaviour\n");

console.log("1. THE CONSTANTS");
{
    ok("!! the output is brain/subSwitchHeld15.jsonl, the sets are the module's, the control seeds are 1 to 5, the three old worlds are subReactNav's", St.OUT === "brain/subSwitchHeld15.jsonl" && St.SETS === SW.SETS && same(St.CONTROL_SEEDS, [1, 2, 3, 4, 5]) && Object.isFrozen(St.CONTROL_SEEDS) && same(St.OLD_WORLDS, R.BEHAVIOURS));
    ok("!! the thresholds: keep 3, price 2, total 5, mixed 3, stop 5, false-flag rate 0.05, delay 4 to 12 s", same(St.THRESH, { keep: 3, price: 2, total: 5, mixed: 3, stop: 5, falseRate: 0.05, delayLo: 4, delayHi: 12 }) && Object.isFrozen(St.THRESH));
}

console.log("\n2. THE SUMMARY");
{
    const f = (behaviour, arm, status, o = {}) => ({ behaviour, arm, status, reached: status === "reached", hit: status === "collided" ? "ship" : null, t: 100, flagged: 0, falseFlags: 0, deviated: 0, delay: null, ...o });
    const runs = [f("react-stop", D, "reached", { t: 120, flagged: 2, falseFlags: 1, deviated: 2, delay: 4 }), f("react-stop", D, "reached", { t: 140, flagged: 1, falseFlags: 0, deviated: 1, delay: 8 }), f("react-stop", D, "collided", { flagged: 3, deviated: 3 }), f("react-stop", D, "collided", { hit: "berg" }), f("react-stop", D, "collided"), f("react-stop", D, "left"), f("react-stop", D, "timeout"), f("react-stop", D, "sunk"),
        f("react-none", NM, "reached", { t: 90 }), f("react-mixed", OR, "collided", { flagged: 2, deviated: 2, delay: 0 })];
    const s = St.summarize(runs), x = s.cells["react-stop"][D];
    ok("!! counts by behaviour and arm: n, reached, collided, left, timeout, a status of the vessel's own counted apart as `other`, ship hits only where the struck obstacle was a ship (two ship hits and one berg hit)", x.n === 8 && x.reached === 2 && x.collided === 3 && x.shipHits === 2 && x.left === 1 && x.timeout === 1 && x.other === 1 && Math.abs(x.rate - 2 / 8) < 1e-12);
    const bare = St.summarize([{ behaviour: "react-none", arm: NM, status: "reached", reached: true, t: 90 }, { behaviour: "react-none", arm: NM, status: "collided", reached: false, hit: "ship" }]).cells["react-none"][NM];
    ok("!! a record without the flag fields (an arm that does not detect, or an older file) counts as 0 flagged, 0 false and 0 that left, not as a number or NaN", bare.flagged === 0 && bare.falseFlags === 0 && bare.deviated === 0 && Number.isNaN(bare.delay));
    ok("!! the median time is over the arrivals only (120 and 140 -> 130)", x.medianTime === 130 && s.cells["react-none"][NM].medianTime === 90);
    ok("!! the flags are per flight, the mean over every flight of the cell: 6 flagged, 1 false flag and 6 ships that left over 8 flights", Math.abs(x.flagged - 6 / 8) < 1e-12 && Math.abs(x.falseFlags - 1 / 8) < 1e-12 && Math.abs(x.deviated - 6 / 8) < 1e-12);
    ok("!! the delay is the median over the flights that have one (4 and 8 -> 6), NaN when none does; a delay of 0 counts", x.delay === 6 && Number.isNaN(s.cells["react-none"][NM].delay) && s.cells["react-mixed"][OR].delay === 0);
    ok("!! only the cells flown appear, under their behaviour and in the arms' order", same(Object.keys(s.cells).sort(), ["react-mixed", "react-none", "react-stop"]) && Object.keys(St.summarize([]).cells).length === 0);
}

console.log("\n3. THE VERDICT");
{
    ok("!! the registered shape of the answer: S1 to S4 held gives SUPPORTED with every E held (E8 needs the delay: the base has 5.5 s)", J().verdict === "SUPPORTED" && J().held === 4 && ["e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "e10"].every((k) => J()[k]));
    const mk = (spec, w, arm, v) => { const b = spec(); b[w][arm] = v; return b; };
    ok("!! S1 holds down to kf@3's count minus 3 in react-stop: 54 of 57 holds, 53 misses", J(mk(BASE, "react-stop", D, 54)).s1 && !J(mk(BASE, "react-stop", D, 53)).s1 && J(mk(BASE, "react-stop", D, 54)).e3 && !J(mk(BASE, "react-stop", D, 53)).e3);
    ok("!! S2 holds down to the nominal arm's count minus 2 in react-none: 49 of 51 holds, 48 misses", J(mk(BASE, "react-none", D, 49)).s2 && !J(mk(BASE, "react-none", D, 48)).s2 && J(mk(BASE, "react-none", D, 49)).e2 && !J(mk(BASE, "react-none", D, 48)).e2);
    // S3: totals over none, turn, stop; the nominal arm's total is 51 + 47 + 47 = 145 and kf@3's 45 + 47 + 57 = 149; the switch's 51 + t + 56
    const tot = (turn) => J(mk(BASE, "react-turn", D, turn));
    ok("!! S3 needs a total 5 above BOTH: the switch's 51 + t + 56 against the nominal arm's 145 (t = 43 holds, 42 misses) and kf@3's 149 (t = 47 holds, 46 misses): the dearer bar is kf@3's", tot(47).s3 && !tot(46).s3 && tot(60).s3);
    const nb = (turnSwitch) => J({ ...BASE(), "react-turn": { [NM]: 60, [KF]: 47, [D]: turnSwitch } });
    ok("!! ...and the nominal arm's total is a bar too: with the nominal arm at 60 in react-turn its total is 51 + 60 + 47 = 158, the bar 163, and the switch's 51 + t + 56 holds at t = 56 and misses at 55 (kf@3's bar of 154 is passed by both)", nb(56).s3 && !nb(55).s3 && nb(55).held === 3);
    ok("!! S4 needs 3 above BOTH the nominal arm (45) and kf@3 (46) in react-mixed: 49 holds, 48 misses; with the nominal arm at 47 the bar is 50", J(mk(BASE, "react-mixed", D, 49)).s4 && !J(mk(BASE, "react-mixed", D, 48)).s4 && J({ ...BASE(), "react-mixed": { [NM]: 47, [KF]: 46, [D]: 50, [OR]: 53 } }).s4 && !J({ ...BASE(), "react-mixed": { [NM]: 47, [KF]: 46, [D]: 49, [OR]: 53 } }).s4 && J(mk(BASE, "react-mixed", D, 49)).e5);
    // independent knobs: the switch's counts in turn (S3 slack), stop (S1), none (S2) and mixed (S4)
    const build = (s1, s2, s3, s4) => { const b = BASE(); b["react-turn"][D] = s3 ? 60 : 30; b["react-stop"][D] = { reached: s1 ? 56 : 53, delay: 5.5 }; b["react-none"][D] = { reached: s2 ? 51 : 48, falseFlags: 0 }; b["react-mixed"][D] = s4 ? 52 : 40; return b; };
    const combos = []; for (let m = 0; m < 16; m++) combos.push([!!(m & 1), !!(m & 2), !!(m & 4), !!(m & 8)]);
    const bad = combos.filter(([a, b, c, d]) => { const j = J(build(a, b, c, d)), n = [a, b, c, d].filter(Boolean).length; return j.s1 !== a || j.s2 !== b || j.s3 !== c || j.s4 !== d || j.held !== n || j.verdict !== (n === 4 ? "SUPPORTED" : n >= 2 ? "PARTLY SUPPORTED" : "NOT SUPPORTED"); });
    ok("!! the verdict over all sixteen combinations of S1 to S4: four SUPPORTED, two or three PARTLY SUPPORTED, one or none NOT SUPPORTED (each test moved alone by its own knob)", bad.length === 0, bad.map((x) => x.map((v) => (v ? 1 : 0)).join("")).join(","));
    ok("!! E7: the false flags a flight in react-none under 0.05 (0.04 holds, 0.05 misses); E8: the median delay in react-stop from 4 to 12 s (4 and 12 hold, 3.99 and 12.01 miss, NaN misses)",
        J(mk(BASE, "react-none", D, { reached: 51, falseFlags: 0.04 })).e7 && !J(mk(BASE, "react-none", D, { reached: 51, falseFlags: 0.05 })).e7 && [4, 12, 8].every((d) => J(mk(BASE, "react-stop", D, { reached: 56, delay: d })).e8) && [3.99, 12.01, NaN].every((d) => !J(mk(BASE, "react-stop", D, { reached: 56, delay: d })).e8));
    ok("!! E9: the oracle reaches at least the switch's count in react-stop AND in react-mixed (56 and 52 hold, 55 or 51 misses; either place)", J(mk(BASE, "react-stop", OR, 56)).e9 && !J(mk(BASE, "react-stop", OR, 55)).e9 && J(mk(BASE, "react-mixed", OR, 52)).e9 && !J(mk(BASE, "react-mixed", OR, 51)).e9);
    ok("!! E10: the switch (56) at least 5 above the nominal arm in react-stop (the nominal arm at 51 holds, at 52 misses); E1 is the controls flag and E6 the verdict", J(mk(BASE, "react-stop", NM, 51)).e10 && !J(mk(BASE, "react-stop", NM, 52)).e10 && !J(BASE(), false).e1 && J(BASE(), true).e1 && !J(build(true, true, true, false)).e6 && J().e6);
    const miss = (() => { try { return St.judge({ cells: {} }, false); } catch { return null; } })();
    ok("!! a missing cell is a miss, never a throw: nothing flown is NOT SUPPORTED with every E missed", miss && miss.verdict === "NOT SUPPORTED" && miss.held === 0 && ["s1", "s2", "s3", "s4", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "e10"].every((k) => !miss[k]));
}

console.log("\n4. THE CONTROLS");
{
    const rec = { status: "reached", ticks: 100, path: 10, flagged: 0 };
    const good = St.controlCheck(() => rec, () => rec, () => rec);
    ok("!! with flights that are the flights they must be the control check passes over 75 flights (five seeds: nominal against flyHard, switch@0 and the oracle in react-none, kf@3 and exact and nominal and any+replan in three behaviours)", good.ok === true && good.checked === 75 && good.bad.length === 0);
    const flyBad = (pick) => (pilot, sc, arm, b) => (pick(sc.seed, arm, b) ? { ...rec, ticks: 101 } : rec);
    const b1 = St.controlCheck(flyBad((s, a, b) => a === "switch@0" && s === 3), () => rec, () => rec), b2 = St.controlCheck(flyBad((s, a, b) => a === KF && b === "react-stop" && s === 4), () => rec, () => rec);
    ok("!! a noiseless switch that drifts from the nominal flight is named with its seed (switch@0 on 3); an old arm that drifts from subNoiseNav's with its behaviour and seed (kf@3 react-stop on 4)", !b1.ok && same(b1.bad, ["switch@0 3"]) && !b2.ok && same(b2.bad, ["kf@3 react-stop 4"]));
    const b3 = St.controlCheck((p, sc, a) => (a === OR && sc.seed === 2 ? { ...rec, flagged: 1 } : rec), () => rec, () => rec);
    ok("!! an oracle or a switch that FLAGS a ship in react-none is a control failure even if its flight is the same (the oracle on 2 with one flag)", !b3.ok && same(b3.bad, ["oracle@3 2"]));
    const b4 = St.controlCheck(() => rec, () => rec, (p, sc) => (sc.seed === 5 ? { ...rec, path: 11 } : rec));
    ok("!! a nominal arm that drifts from flyHard is named (nominal vs flyHard on 5), and a path a micrometre off is not a different flight; a different outcome, ticks or path each is", !b4.ok && same(b4.bad, ["nominal vs flyHard 5"]) && St.controlCheck(() => ({ ...rec, path: 10.0000001 }), () => rec, () => rec).ok && [{ ...rec, status: "collided" }, { ...rec, ticks: 99 }, { ...rec, path: 10.01 }].every((x) => !St.controlCheck(() => x, () => rec, () => rec).ok));
}

console.log("\n5. THE TEXT AND THE COMMAND");
{
    const exact = "S1 switch@3 reaches at least kf@3's count minus 3 in react-stop HELD; S2 at least any+predict+edge+yield's minus 2 in react-none HELD; S3 its total over react-none, react-turn and react-stop is at least 5 more than any+predict+edge+yield's and than kf@3's HELD; S4 in react-mixed it reaches at least 3 more than both HELD => SUPPORTED\n" +
        "E1 the controls hold (switch@0 and the oracle in react-none are the nominal arm's flights, and the old arms are subNoiseNav's): HELD\nE2 S2: HELD\nE3 S1: HELD\nE4 S3: HELD\nE5 S4: HELD\nE6 the verdict is SUPPORTED: HELD\n" +
        "E7 switch@3's false flags in react-none are under 0.05 a flight: HELD\nE8 its median delay in react-stop is from 4 to 12 s: HELD\nE9 oracle@3 reaches at least switch@3's count in react-stop and in react-mixed: HELD\nE10 switch@3 reaches at least 5 more than any+predict+edge+yield in react-stop: HELD";
    ok("!! the verdict block is exactly the registered wording: S1 to S4 with their bars, the verdict, E1 to E10, every number", St.verdictText(J()) === exact);
    ok("!! a MISSED block says MISSED on the lines that missed and the verdict follows", /=> NOT SUPPORTED$/m.test(St.verdictText(J({}))) && /E6 the verdict is SUPPORTED: MISSED$/m.test(St.verdictText(J({}))) && /S2 at least any\+predict\+edge\+yield's minus 2 in react-none MISSED;/.test(St.verdictText(J(patch("react-none", D, 40)))));
    const c2 = { cells: { "react-stop": { [D]: cellOf(50, { collided: 12, shipHits: 9, left: 2, timeout: 1, medianTime: 150.5, flagged: 2.5, falseFlags: 0.04, deviated: 2.25, delay: 5.5 }), [KF]: cellOf(57, { medianTime: 147.6 }) }, "react-none": { [OR]: cellOf(3, { n: 3, rate: 1, medianTime: NaN }) } } };
    const tl = St.table(c2, "T").split("\n");
    ok("!! a table row is exact: behaviour padded to 11, the arm to 22, reached and its percent to 12, the counts to their columns, the median time to two places or n/a, and for the switch and the oracle the flags a flight, the false flags, the ships that left and the delay (n/a for none), `-` for the other arms",
        tl[2] === "react-none  oracle@3               | 3/3 100%     |        0 ( 0)    0       0     0 |             n/a | 0.00 / 0.00 / 0.00, n/a" && tl[3] === "react-stop  kf@3                   | 57/60 95%    |        0 ( 0)    0       0     0 |          147.60 | -" && tl[4] === "react-stop  switch@3               | 50/60 83%    |       12 ( 9)    2       1     0 |          150.50 | 2.50 / 0.04 / 2.25, 5.50" && tl.length === 5);
    const all = St.table(SUM(BASE()), "T").split("\n");
    ok("!! the table's header line is exact: the columns reached, collided (ships), left, timeout, other, the median time, and the flags a flight, the false flags, the ships that left and the delay", all[1] === "behaviour   arm                    | reached      | collided (ships) left timeout other | median time (s) | flagged / false / deviated a flight, delay (s)");
    ok("!! the table is the title, the header and the cells in behaviour then arm order: react-none's four arms first, then react-turn, react-stop, react-mixed", all[0] === "T" && /^behaviour   arm /.test(all[1]) && /^react-none  any\+predict/.test(all[2]) && /^react-none  kf@3 /.test(all[3]) && /^react-none  switch@3 /.test(all[4]) && /^react-none  oracle@3 /.test(all[5]) && /^react-turn  any\+predict/.test(all[6]) && /^react-mixed oracle@3/.test(all[all.length - 1]) && all.length === 2 + 4 + 3 + 4 + 4);
    const run = (argv, io = {}) => { const o = [], e = [], w = []; const code = St.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), writeFile: (f, d) => w.push([f, d]), exists: () => false, controls: () => ({ ok: true, checked: 75, bad: [] }), ...io }); return { code, o: o.join("\n"), e: e.join("\n"), w }; };
    ok("!! bad arguments exit 2 naming the argument: an unknown --set, --seeds 0 or 1.5, an unknown flag", run(["--set", "nope"]).code === 2 && /--set needs one of dev, held15/.test(run(["--set", "nope"]).e) && run(["--seeds", "0"]).code === 2 && run(["--seeds", "1.5"]).code === 2 && /--seeds needs a positive whole number/.test(run(["--seeds", "0"]).e) && run(["--zzz"]).code === 2 && /unknown argument "--zzz"/.test(run(["--zzz"]).e));
    ok("!! --write goes with held15 only, and refuses a second write: HELD15 is read once", run(["--write"]).code === 2 && /--write goes with --set held15 only/.test(run(["--write"]).e) && run(["--set", "dev", "--write"]).code === 2 && run(["--set", "held15", "--seeds", "1", "--write"], { exists: () => true }).code === 2 && /exists: HELD15 is read once/.test(run(["--set", "held15", "--seeds", "1", "--write"], { exists: () => true }).e));
    // a fake that answers by behaviour and arm, so that a mixed-up cell shows
    const bi = (b) => SW.BEHAVIOURS.indexOf(b), ai = (a) => SW.SWITCH_ARMS.indexOf(a), det = (a) => a.startsWith("switch@") || a.startsWith("oracle@");
    const reachedBy = (seed, arm, b) => ((ai(arm) + bi(b)) % 3 === 0 ? true : (ai(arm) + bi(b)) % 3 === 1 ? seed % 2 === 1 : false);
    const fake = (pilot, sc, arm, b) => { const r = reachedBy(sc.seed, arm, b); return { arm, behaviour: b, seed: sc.seed, status: r ? "reached" : (ai(arm) % 2 ? "collided" : "left"), hit: r ? null : "ship", reached: r, t: 100 + ai(arm), minClearance: 5, flagged: det(arm) ? ai(arm) : 0, falseFlags: det(arm) ? bi(b) : 0, deviated: det(arm) ? ai(arm) + 1 : 0, delay: det(arm) ? 0.5 * ai(arm) : null }; };
    const rd = run(["--set", "held15", "--seeds", "2", "--write"], { fly: fake }), lines = rd.o.split("\n"), cellOfRow = (b, a) => (lines.find((l) => l.startsWith(`${b.padEnd(11)} ${a.padEnd(22)} |`)) || "").split("|").map((x) => x.trim());
    ok("!! the header names the set and the counts: 2 scenarios, 4 behaviours, 8 arms, observed every 1 s; the title line carries the ladder, the cap, the edge, the yield, the filter and the detector's numbers", lines[0] === "HELD15 set: 2 scenarios of hard-traffic x 4 ship behaviours, 8 arms, ships observed every 1 s" && lines.includes("margin ladder 12, 8, 6, 3 m, 260 s a flight, edge +20 m, yield 2 m/s, filter: acceleration noise 0.5 m/s2, detector: 3.72 sigma, 2 in a row, flagged for good, oracle 5 m"));
    const seeds2 = SW.SETS.held15.slice(0, 2), expect = (b, a) => seeds2.filter((s) => reachedBy(s, a, b)).length;
    ok("!! each cell counts its own flights: the reached of all 32 cells is what the fake gave that behaviour and arm (so no cell is another's)", SW.BEHAVIOURS.every((b) => SW.SWITCH_ARMS.every((a) => cellOfRow(b, a)[1].startsWith(`${expect(b, a)}/2 `))), cellOfRow("react-mixed", "switch@3")[1]);
    ok("!! every cell's median time is its arm's (100 + the arm's index, n/a when nothing arrived) and the detecting arms' flag columns are the fake's (flagged = the arm's index, false flags = the behaviour's index, ships that left = index + 1, delay = half the index), `-` for the others", SW.BEHAVIOURS.every((b) => SW.SWITCH_ARMS.every((a) => { const c = cellOfRow(b, a); return c[3] === (expect(b, a) > 0 ? (100 + ai(a)).toFixed(2) : "n/a") && c[4] === (det(a) ? `${ai(a).toFixed(2)} / ${bi(b).toFixed(2)} / ${(ai(a) + 1).toFixed(2)}, ${(0.5 * ai(a)).toFixed(2)}` : "-"); })), cellOfRow("react-stop", "oracle@3").join(" | "));
    const rows = rd.w[0][1].trim().split("\n").map((l) => JSON.parse(l));
    ok("!! a held15 run with --write puts one row per flight in the OUT file: 2 scenarios x 4 behaviours x 8 arms = 64, each labelled held15, two to each behaviour and arm", rd.code === 0 && rd.w.length === 1 && rd.w[0][0].endsWith("brain/subSwitchHeld15.jsonl") && rows.length === 64 && rows.every((r) => r.set === "held15") && SW.BEHAVIOURS.every((b) => SW.SWITCH_ARMS.every((a) => rows.filter((r) => r.behaviour === b && r.arm === a).length === 2)) && /wrote 64 flights/.test(rd.o));
    const pl = (b, a) => lines.find((l) => l.startsWith(`  ${b.padEnd(11)} ${a.padEnd(22)} vs nominal`)) || "";
    const exPaired = (b, a, other) => { const A = seeds2.map((s) => reachedBy(s, a, b)), B = seeds2.map((s) => reachedBy(s, other, b)); return [A.filter((x, i) => x && !B[i]).length, A.filter((x, i) => !x && B[i]).length]; };
    const [ng, nl] = exPaired("react-stop", D, NM), [kg, kl] = exPaired("react-stop", D, KF), [rg, rl] = exPaired("react-stop", D, SW.REFERENCE);
    ok("!! the pairs: each line gives the arm's gained and lost against the nominal arm, against kf@3 and against any+replan, with the sign test's p", pl("react-stop", D).includes(`vs nominal ${String(ng).padStart(2)}/${String(nl).padStart(2)} (p ${signP(ng, nl).toFixed(3)})`) && pl("react-stop", D).includes(`vs kf@3 ${String(kg).padStart(2)}/${String(kl).padStart(2)} (p ${signP(kg, kl).toFixed(3)})`) && pl("react-stop", D).includes(`vs any+replan ${String(rg).padStart(2)}/${String(rl).padStart(2)} (p ${signP(rg, rl).toFixed(3)})`) && lines.filter((l) => /vs nominal/.test(l)).length === 32);
    ok("!! the paired block is announced in words: against the nominal belief, against kf@3 and against any+replan, gained / lost, with the sign test and the label post hoc", lines.includes("paired against the nominal belief, against kf@3 and against any+replan, gained / lost (exact sign test p; labelled post hoc):"));
    ok("!! the controls line says the controls held over 75 flights, or names what did not and misses E1", /^controls: every control flight is the flight it must be \(75 flights\)$/m.test(rd.o) && /^E1 .*: HELD$/m.test(rd.o) && /^controls: NOT HELD switch@0 3, kf@3 react-stop 4 \(75 flights\)$/m.test(run(["--set", "held15", "--seeds", "1"], { fly: fake, controls: () => ({ ok: false, checked: 75, bad: ["switch@0 3", "kf@3 react-stop 4"] }) }).o) && /^E1 .*: MISSED$/m.test(run(["--set", "held15", "--seeds", "1"], { fly: fake, controls: () => ({ ok: false, checked: 75, bad: ["x"] }) }).o));
    ok("!! a dev run writes nothing and ends with the verdict block", run(["--set", "dev", "--seeds", "1"], { fly: fake }).w.length === 0 && /E10 switch@3 reaches at least 5 more than any\+predict\+edge\+yield in react-stop: (HELD|MISSED)$/.test(run(["--set", "dev", "--seeds", "1"], { fly: fake }).o));
    // v4939: a file:// URL, not a bare path -- on Windows import("C:\\...") is refused as an unknown URL scheme (the rig's verdict).
    const im = spawnSync(process.execPath, ["--input-type=module", "-e", `import(${JSON.stringify(pathToFileURL(path.join(HERE, "subSwitchStudy.mjs")).href)}).then(() => console.log("IMPORTED"))`], { encoding: "utf8", timeout: 60000 });
    ok("!! imported (not run as the command), the file prints nothing and flies nothing: the only output is the importer's own", im.status === 0 && im.stdout === "IMPORTED\n" && im.stderr === "", JSON.stringify(im.stdout.slice(0, 60)));
    const px = spawnSync(process.execPath, [path.join(HERE, "subSwitchStudy.mjs"), "--set", "dev", "--seeds", "1"], { encoding: "utf8", timeout: 400000 }), p2 = spawnSync(process.execPath, [path.join(HERE, "subSwitchStudy.mjs"), "--zzz"], { encoding: "utf8", timeout: 60000 });
    ok("!! run as a process: --set dev --seeds 1 flies the real controls (75 flights, every one the flight it must be) and the real flights and ends with the verdict block, exit 0; an unknown flag exits 2 with the reason on stderr", px.status === 0 && /controls: every control flight is the flight it must be \(75 flights\)/.test(px.stdout) && /E10 switch@3 reaches at least 5 more/.test(px.stdout) && p2.status === 2 && /unknown argument/.test(p2.stderr), `exit ${px.status} / ${p2.status}`);
}

console.log(`\nsubSwitchStudy-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILURE(S)"}`);
process.exit(fails === 0 ? 0 : 1);
