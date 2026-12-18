// WebGLEngine/tools/ship/headToHead166-selfcheck.mjs -- the gate for Round H166 (the port's Brian2 rule; five fly rounds re-graded on it).
// The port's own rows for the rule are in brain/lifShiuWgsl-selfcheck.mjs (13, 13b, 14). This gate holds the round: the recorded labels it
// compares against, the step it runs on, the grading of each round through that round's own verdict rule (H154's reference taken from
// H166's own H151 run, H163's k = 1 and k = 12 from its own arms), and its checks.
// Sabotages (2026-12-18, scratch worktree, one at a time; all red by name):
//   S1 Part B steps on the port's rule -> 2.  S2 H154 graded against H151's record, not H166's own run -> 6.
//   S3 H163's k=1 and k=12 taken from H162 -> 5, 7.  S4 H151 compared by whole verdict text -> 4.  S5 B1 ignores H158's 44 -> 8.
//   S6 finiteness checked only at the top level -> 4 (prints a stack: the walk was deleted).  S7 A2's driven count unchecked -> 8.
//   S8 a recorded original label altered -> 1, 4.  S9 the command passes an empty H163 order -> 3.
//   The port's own rule (P1-P5) is sabotaged against brain/lifShiuWgsl-selfcheck.mjs; logged there.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead166.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";
import { h162Reference } from "./headToHead163.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const rec = (n) => JSON.parse(fs.readFileSync(path.join(ENG, `brain/rig-results/head-to-head${n}.json`), "utf8")).verdict.verdict;

ok("1 the labels compared against are the recorded verdicts of H151, H154, H155, H157 and H163's first four clauses",
   rec(151).startsWith(H.ORIGINAL[151] + ":") && rec(154) === H.ORIGINAL[154] && rec(155) === H.ORIGINAL[155] && rec(157) === H.ORIGINAL[157]
   && rec(163).split("; ").slice(0, 4).join("|") === H.ORIGINAL[163].join("|"), rec(163));
const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H166, REGISTERED"));
ok("1b the registration names the rule, the four Part A checks and the five rounds", /r = max\(t_rfc steps, 1\)/.test(sec) && /A1\./.test(sec) && /A4\./.test(sec) && /H151 \(/.test(sec) && /H163 \(/.test(sec));

const n = 300, net = L.randomNet(n, 7000, { seed: 4, maxCount: 60, inhibitory: 0.2 }), inp = L.inputsOf(n, { rate: Array.from({ length: n }, (_, i) => (i < 15 ? 150 : 0)) });
const go = (fn, o = {}) => { const st = L.makeState(n, 36); fn(net, inp, st, 1500, { seed: 2, ...o }); return st.spikes; };
const eq = (a, b) => a.length === b.length && a.every((q, j) => q[0] === b[j][0] && q[1] === b[j][1]);
ok("2 Part B's step is the active-set step under the Brian2 rule: equal to stepCpu under it, unequal to the port's rule", eq(go(H.step), go(L.stepCpu, { rules: "brian2" })) && !eq(go(H.step), go(L.stepCpu)) && go(H.step).length > 100);
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead166Cmd.mjs"), "utf8");
ok("3 H163's order is H162's recorded single-addition order (h162Reference); the command has no exports", /run163\(graph, ann, \{ order: h162Reference\(\)\.order/.test(cmd) && !/^export /m.test(cmd) && h162Reference().order.length === 12);

// Synthetic parts, each in the shape its round's readOn returns.
const T = (r, k = 30, steps = 10000) => Array.from({ length: k }, () => [0, r * steps / 1e4]);
const armR = (shiu, k = 30) => ({ trials: T(shiu, k), shiu, finite: true });
const STRONG = "720575940607272649", LEFT = "720575940623211725", RAISERS = ["720575940640589171", "720575940612906518"];
const p151 = (strongHz) => ({ sugarFound: 20, neuronsFound: 14, mn9: { found: 2 }, control: armR(70), arms: [{ id: STRONG, ...armR(strongHz) }, { id: LEFT, ...armR(50) }, { id: "x1", ...armR(65) }, { id: "x2", ...armR(66) }, { id: "x3", ...armR(67) }, { id: RAISERS[0], ...armR(90) }, { id: RAISERS[1], ...armR(90) }] });
const p154 = (pairHz) => ({ sugarFound: 20, pairFound: 2, mn9: { found: 2 }, control: { ...armR(70), other: 50 }, pair: { ...armR(pairHz), other: 3 } });
const p155 = (allHz) => ({ sugarFound: 20, pairFound: 2, mn9: { found: 2 }, base: armR(12), qualified: 3, arms: [{ id: "a", syn: 9, rate: 5, ...armR(2) }, { id: "b", syn: 1, rate: 5, ...armR(10) }], all: armR(allHz) });
const p157 = (dr, dl) => ({ sugarFound: 20, mn9: { found: 2 }, base: { ...armR(80, 10), other: 60 }, drive: { right: dr, left: dl }, split: { rows: [{ key: "DNge062" }] }, leftOnly: armR(80, 10), rightOnly: armR(40, 10) });
const sp = (spikes) => ({ ...armR(10, 10), spikes });
const p163 = (k1, alone) => ({ sugarFound: 20, rightLB3b: 12, orderFound: 12, h158R: 44, mn9: { found: 2 }, base: sp(13000), cumulative: Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => [k, sp(400000)])),
                              alone: sp(alone), low: sp(90000), h158Right: sp(800000), h158Both: sp(800000), steppers: { differ: 0 }, k1: sp(k1), k12: sp(440000) });
const parts = (o = {}) => ({ A: { A1: { same: true, spikes: 5, ref: 5 }, A2: { testSame: true, connectome: { same: true, spikes: 9, driven: 32, steps: 1000 } }, A3: { same: true, spikes: 5 }, A4: { spikes: 19378, activeSame: true } },
                             151: p151(36), 154: p154(10), 155: p155(0), 157: p157(2, 1), 163: p163(130000, 430000), ...o });
const V = (p) => H.verdictOf(p, H.checks(p));
const g0 = V(parts());
ok("4 a result like the recorded ones grades SAME on all five", g0.weighed && ["151", "154", "155", "157", "163"].every((k) => g0.rounds[k].same), g0.verdict);
const g1 = V(parts({ 151: p151(30), 155: p155(5), 157: p157(1, 1), 163: p163(50000, 30000) }));
ok("5 CHANGED when a round's own rule gives another label: H151 HOLDS (strongest cuts >= 50%), H155 NOT DIRECT, H157 NOT IN THE DRIVE, H163 onset k = 2 and not alone (clause by clause)",
   !g1.rounds[151].same && g1.rounds[151].verdict === "HOLDS" && !g1.rounds[155].same && !g1.rounds[157].same && !g1.rounds[163].same
   && g1.rounds[163].clauses[0].now === "ONSET k = 2" && !g1.rounds[163].clauses[1].same && g1.rounds[163].clauses[2].same, g1.verdict);
const g2 = V(parts({ 154: p154(40) }));
ok("6 H154 is graded against H166's own H151 run (its control and the pair's single cuts), not H151's record: a pair at 40 Hz is not CARRIES MOST", !g2.rounds[154].same && Math.abs(g2.rounds[154].single[0] - (1 - 36 / 70)) < 1e-9, JSON.stringify(g2.rounds[154]));
const g3 = V(parts({ 163: p163(130000, 430000) })), g4 = V(parts({ 163: { ...p163(60000, 430000), k12: sp(60000) } }));
ok("7 H163's k = 1 and k = 12 are this round's own arms: k = 1 at 10x base tips at 1; at 4.6x base (and k = 12 too) the onset moves", g3.rounds[163].byK[1] === 130000 && g3.rounds[163].clauses[0].now === "ONSET k = 1" && g4.rounds[163].clauses[0].now === "ONSET k = 2");
const bad = (f) => { const p = parts(); f(p); return H.checks(p).filter((c) => !c.ok).map((c) => c.name.split(" ")[0]).join(","); };
ok("8 each check fails on its own break", bad((p) => { p.A.A1.same = false; }) === "A1" && bad((p) => { p.A.A2.connectome.same = false; }) === "A2" && bad((p) => { p.A.A2.connectome.driven = 31; }) === "A2"
   && bad((p) => { p.A.A3 = { same: false, noDevice: true }; }) === "A3" && bad((p) => { p.A.A4.spikes = 19377; }) === "A4" && bad((p) => { p[163].h158R = 43; }) === "B1" && bad((p) => { delete p[157]; }).includes("B1")
   && bad((p) => { p[163].cumulative[7].finite = false; }) === "B2" && bad((p) => { p[151].arms[3].finite = false; }) === "B2" && V((() => { const p = parts(); p.A.A1.same = false; return p; })()).verdict === "NOT WEIGHED");
const res = path.join(ENG, "brain/rig-results/head-to-head166.json");
if (fs.existsSync(res)) { const r = JSON.parse(fs.readFileSync(res, "utf8")), v = H.verdictOf(r.parts, H.checks(r.parts)); ok("9 the recorded result regrades to its recorded verdict", v.verdict === r.verdict.verdict, v.verdict); }
console.log(fails ? `${fails} FAILED` : "all checks pass");
process.exit(fails ? 1 : 0);
