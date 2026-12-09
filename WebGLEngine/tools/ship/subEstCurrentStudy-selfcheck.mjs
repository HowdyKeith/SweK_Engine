// WebGLEngine/tools/ship/subEstCurrentStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subEstCurrentStudy-selfcheck.mjs      (about 30 s: the summary, the verdict, the controls, the exact text and the command on injected flights, and two real process runs)
//
// WHAT THIS HOLDS (the study is tools/ship/subEstCurrentStudy.mjs; the registration is "FOLLOW-UP 16 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS   the output file, the sets, the thresholds 5, 3 and 0.2, the control seeds
//   2  THE SUMMARY     the counts by strength and arm, medians over the right flights, the error medians
//   3  THE VERDICT     T1, T2, T3 at their boundaries, all eight combinations, E1 to E9, a missing cell a miss
//   4  THE CONTROLS    any and any+crab against flyCurrent: what passes, what is named
//   5  THE COMMAND     exact table and verdict text, arguments, the write and its refusal, a fake flight run, a real run in a child process
//
// SABOTAGE LOG (serial mutation pass of tools/ship/subEstCurrentStudy.mjs, one mutant per code line and operator, at most four of each operator on a line): 107 mutants (run serially in throwaway copies of the tree); 101 red on the first pass and 6
//   survivors: 5 CLOSED by rows added after the pass (re-run: red): the pairing's strength test `===` as `!==` (the paired row), the default of the controls flag `true` as `false` (the default row), the paired block's filter in three operators
//   (the one-strength, two-arm block row). 1 LEFT, said plainly: `process.argv[1]` as `process.argv[2]` in the entry guard, which differs only for a run with NO arguments at all (the full DEV set, 360 flights), which this gate does not fly:
//   NOT REACHED, not equivalent. A DISCLOSURE: one mutant on the `writeFile` line made an injected-flight --write run write the held-set file for real once, in a throwaway copy of the tree (the runner deletes any file written to the held-set path after
//   every mutant and found this one); nothing was written to the real tree.
//   NOT CHECKED, said plainly: the full HELD16 flights themselves (the module's gate holds the estimator and the controls; the study is flown once).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as St from "./subEstCurrentStudy.mjs";
import { signP } from "./subNoiseStudy.mjs";
import * as EC from "../../brain/subEstCurrentNav.mjs";
import * as C from "../../brain/subCurrentNav.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const D = EC.DESIGNATED, REF = EC.REFERENCE, CE = EC.CEILING;
const cellOf = (reached, o = {}) => ({ n: 60, reached, rate: reached / 60, collided: 0, left: 0, timeout: 0, other: 0, noRoute: 0, medianTime: 150, medianChord: 1.05, errMed: null, errLate: null, ...o });
const SUM = (spec) => ({ cells: Object.fromEntries(Object.entries(spec).map(([k, arms]) => [k, Object.fromEntries(Object.entries(arms).map(([a, r]) => [a, typeof r === "number" ? cellOf(r) : cellOf(r.reached, r)]))])) });
const BASE = () => ({ "x1.0": { [REF]: { reached: 56, collided: 4 }, [CE]: 60, "est@1": 55, [D]: { reached: 57, collided: 3 }, "est@90": 56, "est@30w": 58 }, "x1.5": { [REF]: 38, [CE]: 48, "est@1": 40, [D]: { reached: 46, errLate: 0.11 }, "est@90": 44, "est@30w": 47 } });
const J = (spec = BASE(), controls = true) => St.judge(SUM(spec), controls);
const mk = (k, arm, v) => { const b = BASE(); b[k][arm] = v; return b; };
console.log("subEstCurrentStudy-selfcheck -- the study of a current the vessel has to estimate\n");

console.log("1. THE CONSTANTS");
{
    ok("!! the output is brain/subEstCurrentHeld16.jsonl, the sets are the module's, the control seeds are 1 to 5, frozen", St.OUT === "brain/subEstCurrentHeld16.jsonl" && St.SETS === EC.SETS && same(St.CONTROL_SEEDS, [1, 2, 3, 4, 5]) && Object.isFrozen(St.CONTROL_SEEDS));
    ok("!! the thresholds: gain 5, ceiling gap 3, late error 0.2 m/s", same(St.THRESH, { gain: 5, ceilGap: 3, errLate: 0.2 }) && Object.isFrozen(St.THRESH));
}

console.log("\n2. THE SUMMARY");
{
    const f = (strength, arm, status, o = {}) => ({ strength, arm, status, reached: status === "reached", t: 100, path: 110, chord: 100, noRoute: false, errMed: null, errLate: null, ...o });
    const runs = [f("x1.5", D, "reached", { t: 120, path: 126, errMed: 0.1, errLate: 0.05 }), f("x1.5", D, "reached", { t: 140, path: 154, errMed: 0.3, errLate: 0.15 }), f("x1.5", D, "collided"), f("x1.5", D, "left"), f("x1.5", D, "timeout", { errMed: 0.2 }), f("x1.5", D, "nope", { noRoute: true }), f("x1.0", REF, "reached", { t: 90 })];
    const s = St.summarize(runs), x = s.cells["x1.5"][D];
    ok("!! counts by strength and arm: n, reached and its rate, collided, left, timeout, a status of the vessel's own counted apart as `other`, the no-route scenarios", x.n === 6 && x.reached === 2 && Math.abs(x.rate - 2 / 6) < 1e-12 && x.collided === 1 && x.left === 1 && x.timeout === 1 && x.other === 1 && x.noRoute === 1);
    ok("!! the median time and the median path over chord are over the arrivals only (120 and 140 -> 130; 1.26 and 1.54 -> 1.4)", x.medianTime === 130 && Math.abs(x.medianChord - 1.4) < 1e-12 && s.cells["x1.0"][REF].medianTime === 90);
    ok("!! the error medians are over the flights that have one (0.1, 0.3, 0.2 -> 0.2; 0.05 and 0.15 -> 0.1) and null for the arms that estimate nothing", Math.abs(x.errMed - 0.2) < 1e-12 && Math.abs(x.errLate - 0.1) < 1e-12 && Number.isNaN(s.cells["x1.0"][REF].errMed) && Number.isNaN(s.cells["x1.0"][REF].errLate));
    ok("!! only the cells flown appear, under their strength and in the arms' order", same(Object.keys(s.cells).sort(), ["x1.0", "x1.5"]) && Object.keys(St.summarize([]).cells).length === 0);
}

console.log("\n3. THE VERDICT");
{
    ok("!! the registered shape of the answer: T1 to T3 held gives SUPPORTED with every E held", J().verdict === "SUPPORTED" && J().t1 && J().t2 && J().t3 && ["e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9"].every((k) => J()[k]));
    ok("!! T1: est@30 at least 5 above any at x1.5: 43 of any's 38 holds, 42 misses (and E2 follows)", J(mk("x1.5", D, { reached: 43, errLate: 0.1 })).t1 && !J(mk("x1.5", D, { reached: 42, errLate: 0.1 })).t1 && J(mk("x1.5", D, { reached: 43, errLate: 0.1 })).e2 && !J(mk("x1.5", D, { reached: 42, errLate: 0.1 })).e2);
    ok("!! T2: est@30 at least the ceiling's 48 minus 3 at x1.5: 45 holds, 44 misses (and E3 follows)", J(mk("x1.5", D, { reached: 45, errLate: 0.1 })).t2 && !J(mk("x1.5", D, { reached: 44, errLate: 0.1 })).t2 && J(mk("x1.5", D, { reached: 45, errLate: 0.1 })).e3 && !J(mk("x1.5", D, { reached: 44, errLate: 0.1 })).e3);
    ok("!! T3 needs BOTH at x1.0: reached no fewer than any's 56 (56 holds, 55 misses) and collisions no more than any's 4 (4 holds, 5 misses); E4 follows", J(mk("x1.0", D, { reached: 56, collided: 4 })).t3 && !J(mk("x1.0", D, { reached: 55, collided: 4 })).t3 && !J(mk("x1.0", D, { reached: 56, collided: 5 })).t3 && J(mk("x1.0", D, { reached: 56, collided: 4 })).e4 && !J(mk("x1.0", D, { reached: 55, collided: 4 })).e4);
    const at = (t1, t2, t3) => { const x = BASE(), [d, r] = t1 && t2 ? [46, 38] : t1 ? [43, 38] : t2 ? [45, 41] : [40, 38]; x["x1.5"][D] = { reached: d, errLate: 0.1 }; x["x1.5"][REF] = r; x["x1.0"][D] = { reached: t3 ? 57 : 50, collided: 3 }; return x; };
    const bad = []; for (let m = 0; m < 8; m++) { const t = [!!(m & 1), !!(m & 2), !!(m & 4)], j = J(at(...t)), n = t.filter(Boolean).length; if (j.t1 !== t[0] || j.t2 !== t[1] || j.t3 !== t[2] || j.verdict !== (n === 3 ? "SUPPORTED" : n >= 1 ? "PARTLY SUPPORTED" : "NOT SUPPORTED")) bad.push(m); }
    ok("!! the verdict over all eight combinations of T1 to T3, each moved alone by its own knob: SUPPORTED for three, PARTLY SUPPORTED for one or two, NOT SUPPORTED for none", bad.length === 0, bad.join(","));
    const j0 = J(mk("x1.5", D, { reached: 40, errLate: 0.1 })), j1 = J(mk("x1.5", D, { reached: 43, errLate: 0.1 })), j2 = J({ ...BASE(), "x1.5": { ...BASE()["x1.5"], [D]: { reached: 36, errLate: 0.1 } }, "x1.0": { ...BASE()["x1.0"], [D]: { reached: 50, collided: 9 } } });
    ok("!! the verdict: 40 at x1.5 is T2 missed (below 45) and T1 missed with T3 held -> PARTLY SUPPORTED (one test); 43 is T1 and T3 held and T2 missed -> PARTLY; all three missed -> NOT SUPPORTED", j0.verdict === "PARTLY SUPPORTED" && !j0.t1 && !j0.t2 && j0.t3 && j1.verdict === "PARTLY SUPPORTED" && j1.t1 && !j1.t2 && j1.t3 && j2.verdict === "NOT SUPPORTED" && !j2.t1 && !j2.t2 && !j2.t3);
    ok("!! E5 is SUPPORTED and nothing less; E1 is the controls flag", J().e5 && !J(mk("x1.5", D, { reached: 43, errLate: 0.1 })).e5 && !J(BASE(), false).e1 && J(BASE(), true).e1);
    ok("!! E6: est@30w at least est@30's count at x1.5 (46 holds, 45 misses); E7: est@30 at least est@1's (40 holds, 41 misses); E8: est@90 no more than est@30's (46 holds, 47 misses)", J(mk("x1.5", "est@30w", 46)).e6 && !J(mk("x1.5", "est@30w", 45)).e6 && J(mk("x1.5", "est@1", 46)).e7 && !J(mk("x1.5", "est@1", 47)).e7 && J(mk("x1.5", "est@90", 46)).e8 && !J(mk("x1.5", "est@90", 47)).e8);
    ok("!! E9: the late error of est@30 at x1.5 under 0.2 (0.19 holds, 0.2 misses, NaN and null misses)", J(mk("x1.5", D, { reached: 46, errLate: 0.19 })).e9 && !J(mk("x1.5", D, { reached: 46, errLate: 0.2 })).e9 && !J(mk("x1.5", D, { reached: 46, errLate: NaN })).e9 && !J(mk("x1.5", D, { reached: 46, errLate: null })).e9);
    ok("!! the controls flag is TRUE when the caller says nothing about it (the default), and the flag given is the one reported", St.judge(SUM(BASE())).e1 === true && St.judge(SUM(BASE()), false).e1 === false && St.judge(SUM(BASE()), true).e1 === true);
    {
        const g = (strength, arm, seed, reached) => ({ strength, arm, seed, reached }), rs = [g("x1.5", D, 1, true), g("x1.5", D, 2, true), g("x1.5", D, 3, false), g("x1.5", REF, 1, false), g("x1.5", REF, 2, true), g("x1.5", REF, 3, true), g("x1.0", D, 1, false), g("x1.0", D, 2, false), g("x1.0", REF, 1, true), g("x1.0", REF, 2, true), g("x1.5", CE, 9, true)];
        const p15 = St.paired(rs, "x1.5", D, REF), p10 = St.paired(rs, "x1.0", D, REF), pc = St.paired(rs, "x1.5", D, CE), blk = St.pairedBlock([g("x1.5", D, 1, true), g("x1.5", REF, 1, false)]).split("\n");
        ok("!! paired counts only the flights of that strength and only the seeds both arms flew: x1.5 est@30 against any is 1 gained (seed 1), 1 lost (seed 3), seed 2 tied; at x1.0 0 gained and 2 lost; against an arm with no seed in common nothing; the sign test follows", p15.gained === 1 && p15.lost === 1 && p15.p === 1 && p10.gained === 0 && p10.lost === 2 && Math.abs(p10.p - 0.5) < 1e-12 && pc.gained === 0 && pc.lost === 0);
        ok("!! the paired block lists only the strengths and arms that were flown: one strength and two arms are the announcement and two lines, in the strength and arm order", blk.length === 3 && blk[0] === "paired against any and against any+crab, gained / lost (exact sign test p; labelled post hoc):" && /^  x1\.5  any      vs any  0\/ 0/.test(blk[1]) && /^  x1\.5  est@30   vs any  1\/ 0/.test(blk[2]), blk.join(" || "));
    }
    const miss = (() => { try { return St.judge({ cells: {} }, false); } catch { return null; } })();
    ok("!! a missing cell is a miss, never a throw: nothing flown is NOT SUPPORTED with every E missed", miss && miss.verdict === "NOT SUPPORTED" && ["t1", "t2", "t3", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9"].every((k) => !miss[k]));
}

console.log("\n4. THE CONTROLS");
{
    const rec = { status: "reached", ticks: 100, path: 10 };
    const good = St.controlCheck(() => rec, () => rec);
    ok("!! with flights that are the flights they must be the control check passes over 20 flights (five seeds, two strengths, two arms)", good.ok === true && good.checked === 20 && good.bad.length === 0);
    const b1 = St.controlCheck((p, seed, k, arm) => (arm === "any+crab" && k === "x1.5" && seed === 3 ? { ...rec, ticks: 101 } : rec), () => rec), b2 = St.controlCheck((p, seed, k, arm) => (arm === "any" && k === "x1.0" && seed === 5 ? { ...rec, status: "collided" } : rec), () => rec);
    ok("!! a flight that drifts from flyCurrent's is named with its arm, strength and seed (any+crab x1.5 on 3; any x1.0 on 5)", !b1.ok && same(b1.bad, ["any+crab x1.5 3"]) && !b2.ok && same(b2.bad, ["any x1.0 5"]));
    ok("!! a path a micrometre off is not a different flight; a different path, ticks or outcome each is", St.controlCheck(() => ({ ...rec, path: 10.0000001 }), () => rec).ok && [{ ...rec, path: 10.01 }, { ...rec, ticks: 99 }, { ...rec, status: "left" }].every((x) => !St.controlCheck(() => x, () => rec).ok));
}

console.log("\n5. THE TEXT AND THE COMMAND");
{
    const exact = "T1 at x1.5 est@30 reaches at least 5 more than any HELD; T2 at x1.5 it reaches at least any+crab's count minus 3 HELD; T3 at x1.0 it reaches no fewer and collides no more than any HELD => SUPPORTED\n" +
        "E1 the controls hold (any and any+crab are flyCurrent's flights): HELD\nE2 T1: HELD\nE3 T2: HELD\nE4 T3: HELD\nE5 the verdict is SUPPORTED: HELD\nE6 est@30w reaches at least est@30's count at x1.5: HELD\n" +
        "E7 est@30 reaches at least est@1's count at x1.5: HELD\nE8 est@90 reaches no more than est@30's count at x1.5: HELD\nE9 the median error of est@30 from 90 s on at x1.5 is under 0.2 m/s: HELD";
    ok("!! the verdict block is exactly the registered wording: T1 to T3 with their bars, the verdict, E1 to E9, every number", St.verdictText(J()).join("\n") === exact);
    ok("!! a MISSED block says MISSED on the lines that missed and the verdict follows", /=> NOT SUPPORTED$/m.test(St.verdictText(J({})).join("\n")) && /E5 the verdict is SUPPORTED: MISSED$/m.test(St.verdictText(J({})).join("\n")) && /> E6|E6 .*: MISSED$/m.test(St.verdictText(J(mk("x1.5", "est@30w", 0))).join("\n")));
    const tl = St.table(SUM({ "x1.0": { [REF]: { reached: 56, collided: 4, left: 1, timeout: 2, medianTime: 155.6, medianChord: 1.09 }, "est@30": { reached: 57, errMed: 0.083, errLate: 0.061 } }, "x1.5": { [REF]: cellOf(38, { medianTime: NaN, medianChord: NaN }) } }), "T").split("\n");
    ok("!! the table: the title, the header, then one row a cell in strength and arm order, exact columns (the counts, the median time and path over chord to two places or n/a, the estimate error as `median / late` or `-`)", tl[0] === "T" && tl[1] === "strength arm      | reached      | collided left timeout other | no route | median time (s) | path/chord | estimate error median / from 90 s (m/s)"
        && tl[2] === "x1.0     any      | 56/60 93%    |        4    1       2     0 |        0 |          155.60 |       1.09 | -" && tl[3] === "x1.0     est@30   | 57/60 95%    |        0    0       0     0 |        0 |          150.00 |       1.05 | 0.08 / 0.06" && tl[4] === "x1.5     any      | 38/60 63%    |        0    0       0     0 |        0 |             n/a |        n/a | -" && tl.length === 5, tl.slice(2).join(" || "));
    const run = (argv, io = {}) => { const o = [], e = [], w = []; const code = St.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), writeFile: (f, d) => w.push([f, d]), exists: () => false, controls: () => ({ ok: true, checked: 20, bad: [] }), ...io }); return { code, o: o.join("\n"), e: e.join("\n"), w }; };
    ok("!! bad arguments exit 2 naming the argument: an unknown --set, --seeds 0 or 1.5, an unknown flag", run(["--set", "nope"]).code === 2 && /--set needs one of dev, held16/.test(run(["--set", "nope"]).e) && run(["--seeds", "0"]).code === 2 && run(["--seeds", "1.5"]).code === 2 && /--seeds needs a positive whole number/.test(run(["--seeds", "0"]).e) && run(["--zzz"]).code === 2 && /unknown argument "--zzz"/.test(run(["--zzz"]).e));
    ok("!! --write goes with held16 only, and refuses a second write: HELD16 is read once", run(["--write"]).code === 2 && /--write goes with --set held16 only/.test(run(["--write"]).e) && run(["--set", "held16", "--seeds", "1", "--write"], { exists: () => true }).code === 2 && /exists: HELD16 is read once/.test(run(["--set", "held16", "--seeds", "1", "--write"], { exists: () => true }).e) && run(["--set", "held16", "--seeds", "1", "--write"], { exists: () => true }).w.length === 0);
    const ai = (a) => EC.EST_ARMS.indexOf(a), si = (k) => Object.keys(C.STRENGTHS).indexOf(k), reachedBy = (seed, arm, k) => ((ai(arm) + si(k)) % 3 === 0 ? true : (ai(arm) + si(k)) % 3 === 1 ? seed % 2 === 1 : false);
    const fake = (pilot, seed, k, arm) => { const r = reachedBy(seed, arm, k), est = arm.startsWith("est@"); return { arm, strength: k, seed, status: r ? "reached" : ai(arm) % 2 ? "collided" : "left", reached: r, t: 100 + ai(arm), path: 110, chord: 100, noRoute: false, errMed: est ? 0.1 * ai(arm) : null, errLate: est ? 0.01 * ai(arm) : null }; };
    const rd = run(["--set", "held16", "--seeds", "2", "--write"], { fly: fake }), lines = rd.o.split("\n"), cellRow = (k, a) => (lines.find((l) => l.startsWith(`${k.padEnd(8)} ${a.padEnd(8)} |`)) || "").split("|").map((x) => x.trim());
    const seeds2 = EC.SETS.held16.slice(0, 2), expect = (k, a) => seeds2.filter((s) => reachedBy(s, a, k)).length;
    ok("!! the header names the set and the counts: 2 scenarios, 2 strengths, 6 arms, measured every 1 s at 0.07 m/s; the title line carries the ladder, the cap and the clamp", lines[0] === "HELD16 set: 2 scenarios of hard-current x 2 strengths, 6 arms, the current measured every 1 s with an error of 0.07 m/s a axis" && lines.includes("ordinary ladder 12, 8, 6, 3 m, 260 s a flight, crab clamp 0.9"));
    ok("!! each cell counts its own flights: the reached of all 12 cells is what the fake gave that strength and arm (so no cell is another's)", Object.keys(C.STRENGTHS).every((k) => EC.EST_ARMS.every((a) => cellRow(k, a)[1].startsWith(`${expect(k, a)}/2 `))), cellRow("x1.5", "est@30")[1]);
    ok("!! every cell's median time is its arm's (100 + the arm's index, n/a when nothing arrived) and the estimating arms' error columns are the fake's (0.10 x the index and 0.01 x the index), `-` for the others", Object.keys(C.STRENGTHS).every((k) => EC.EST_ARMS.every((a) => { const c = cellRow(k, a), i = ai(a); return c[4] === (expect(k, a) > 0 ? (100 + i).toFixed(2) : "n/a") && c[6] === (i >= 2 ? `${(0.1 * i).toFixed(2)} / ${(0.01 * i).toFixed(2)}` : "-"); })));
    const rows = rd.w[0][1].trim().split("\n").map((l) => JSON.parse(l));
    ok("!! a held16 run with --write puts one row per flight in the OUT file: 2 scenarios x 2 strengths x 6 arms = 24, each labelled held16, two to each strength and arm", rd.code === 0 && rd.w.length === 1 && rd.w[0][0].split(path.sep).join("/").endsWith("brain/subEstCurrentHeld16.jsonl") && rows.length === 24 && rows.every((r) => r.set === "held16") && Object.keys(C.STRENGTHS).every((k) => EC.EST_ARMS.every((a) => rows.filter((r) => r.strength === k && r.arm === a).length === 2)) && /^wrote 24 flights to brain\/subEstCurrentHeld16.jsonl$/m.test(rd.o));
    const pl = (k, a) => lines.find((l) => l.startsWith(`  ${k.padEnd(5)} ${a.padEnd(8)} vs any `)) || "";
    const exPaired = (k, a, other) => { const A = seeds2.map((s) => reachedBy(s, a, k) || false), B = seeds2.map((s) => reachedBy(s, other, k)); return [A.filter((x, i) => x && !B[i]).length, A.filter((x, i) => !x && B[i]).length]; };
    const [rg, rl] = exPaired("x1.5", D, REF), [cg, cl] = exPaired("x1.5", D, CE);
    ok("!! the pairs: each line gives the arm's gained and lost against any and against any+crab, with the sign test's p", pl("x1.5", D).includes(`vs any ${String(rg).padStart(2)}/${String(rl).padStart(2)} (p ${signP(rg, rl).toFixed(3)})`) && pl("x1.5", D).includes(`vs any+crab ${String(cg).padStart(2)}/${String(cl).padStart(2)} (p ${signP(cg, cl).toFixed(3)})`) && lines.includes("paired against any and against any+crab, gained / lost (exact sign test p; labelled post hoc):"));
    ok("!! the controls line says the controls held over 20 flights, or names what did not and misses E1", /^controls: every control flight is the flight it must be \(20 flights\)$/m.test(rd.o) && /^E1 .*: HELD$/m.test(rd.o) && /^controls FAILED \(2 of 20\): any x1.0 3, any\+crab x1.5 4$/m.test(run(["--set", "held16", "--seeds", "1"], { fly: fake, controls: () => ({ ok: false, checked: 20, bad: ["any x1.0 3", "any+crab x1.5 4"] }) }).o) && /^E1 .*: MISSED$/m.test(run(["--set", "held16", "--seeds", "1"], { fly: fake, controls: () => ({ ok: false, checked: 20, bad: ["x"] }) }).o));
    ok("!! a dev run writes nothing and ends with the verdict block", run(["--set", "dev", "--seeds", "1"], { fly: fake }).w.length === 0 && /E9 the median error of est@30 from 90 s on at x1.5 is under 0.2 m\/s: (HELD|MISSED)$/.test(run(["--set", "dev", "--seeds", "1"], { fly: fake }).o));
    // v4939: a file:// URL, not a bare path -- on Windows import("C:\\...") is refused as an unknown URL scheme (the rig's verdict).
    const im = spawnSync(process.execPath, ["--input-type=module", "-e", `import(${JSON.stringify(pathToFileURL(path.join(HERE, "subEstCurrentStudy.mjs")).href)}).then(() => console.log("IMPORTED"))`], { encoding: "utf8", timeout: 60000 });
    ok("!! imported (not run as the command), the file prints nothing and flies nothing: the only output is the importer's own", im.status === 0 && im.stdout === "IMPORTED\n" && im.stderr === "", JSON.stringify(im.stdout.slice(0, 60)));
    const pr = spawnSync(process.execPath, [path.join(HERE, "subEstCurrentStudy.mjs"), "--set", "dev", "--seeds", "1"], { encoding: "utf8", timeout: 240000 }), bad = spawnSync(process.execPath, [path.join(HERE, "subEstCurrentStudy.mjs"), "--set", "nope"], { encoding: "utf8", timeout: 60000 });
    ok("!! run as a process: one DEV scenario exits 0, prints the header, the table with 12 cells, the controls line and the verdict; a bad --set exits 2 with the message on stderr", pr.status === 0 && /^DEV set: 1 scenarios of hard-current x 2 strengths, 6 arms/.test(pr.stdout) && /^controls: every control flight is the flight it must be \(20 flights\)$/m.test(pr.stdout) && /=> (SUPPORTED|PARTLY SUPPORTED|NOT SUPPORTED)$/m.test(pr.stdout) && (pr.stdout.match(/^x1\.[05]\s+(any|est@)/gm) || []).length === 12 && bad.status === 2 && /--set needs one of/.test(bad.stderr), `exit ${pr.status}`);
}

console.log(`\nsubEstCurrentStudy-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILURE(S)"}`);
process.exit(fails === 0 ? 0 : 1);
