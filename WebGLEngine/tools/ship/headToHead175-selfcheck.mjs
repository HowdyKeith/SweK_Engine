// WebGLEngine/tools/ship/headToHead175-selfcheck.mjs -- the gate for Round H175 (brain/HEAD_TO_HEAD.md): the runaway seed rate, our port against
// Shiu's own code. Checks the registered numbers, the trial against H172's runner, the statistics against published or hand-worked values,
// the validity checks and the three-way verdict.
// Sabotaged 2026-12-22 in a scratch worktree, 16 ways in headToHead175.mjs, every one red by name on the first pass (rows in brackets):
//   D1 bar 80,000 -> 60,000 [2, 5]; D2 tipped made >= [5]; D3 Fisher one-sided [4]; D4 Wilson at 90% [4b, 4c]; D5 Newcombe's ends swapped [4c];
//   D6 margin 10 -> 20 points [2, 5b, 5c]; D7 ALIKE ignores the upper end [5b]; D8 ignores the lower end [5c]; D9 MORE and LESS swapped [5b];
//   D10 V1 ignores repeated seeds [5d]; D11 ignores the neurons found [5d]; D12 V2 dropped [5d]; D13 V3 checks the port only [5d];
//   D14 the port runs sugar alone [3]; D15 the seed is ignored [3]; D16 untipped means include tipped seeds [5].
// 2026-12-22, rows 7b added; the two sides' names swapped [7b]: red by name.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead175.mjs";
import * as H170 from "./headToHead170.mjs";
import * as H172 from "./headToHead172.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const near = (a, b, e) => Math.abs(a - b) <= e;

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i0 = reg.indexOf("## Round H175, REGISTERED"), sec = i0 < 0 ? "" : reg.slice(i0, reg.indexOf("\n## ", i0 + 10) > 0 ? reg.indexOf("\n## ", i0 + 10) : undefined);
ok("1 the registration names the bar, the seeds, the controls, the test and the margin", i0 > 0 && ["**80,000**", "seeds 100 to 299", "294,858", "365,238", "18,620", "21,467", "p < 0.05", "-10 to +10 points", "PORT TIPS MORE", "ALIKE", "UNRESOLVED"].every((x) => sec.includes(x)));
ok("2 the library carries them: sugar 200 + Ir94e 200, seeds 100 to 299, bar 80,000, 38 neurons, alpha 0.05, margin 0.10", H.ARM === "sugar200+ir94e200" && H.SEEDS.length === 200 && H.SEEDS[0] === 100 && H.SEEDS[199] === 299 && H.BAR === 80000 && H.LATE_BAR === 40000
   && H.FOUND === 38 && H.ALPHA === 0.05 && H.MARGIN === 0.1 && JSON.stringify(H.CONTROLS) === JSON.stringify({ P: { 1: 294858, 5: 365238 }, B: { 0: 18620, 3: 21467 } }));

// 3: one port trial on a hand graph is H172's runner on that arm and seed.
const index = new Map(); H170.LISTS.SUGAR.slice(0, 20).forEach((id) => index.set(id, 0)); H170.LISTS.IR94E.forEach((id) => index.set(id, 1)); index.set(H170.MN9, 2);
const graph = { net: L.buildNet(3, [0, 1], [2, 2], [200, -60]), index }, t = H.portTrial(graph, 7, { steps: 1500 }), a = H170.arms().find((x) => x.name === H.ARM), w = H172.runArm(graph, a, { seeds: [7], steps: 1500 });
ok("3 a port trial is H172's runner for that arm and seed: whole-brain total, MN9 count, 38 neurons found, finite", t.side === "P" && t.seed === 7 && t.total === w.perSeed[0] && t.right === w.counts[0] && t.right > 0 && t.total > t.right && t.found === 38 && t.finite === true, JSON.stringify(t));

// 4: the statistics.
ok("4 Fisher, two-sided: the tea-tasting table 3/4 v 1/4 is 0.4857; H172's probe 3/20 v 0/20 is 0.2308; 10/10 v 0/10 is 2/C(20,10); equal counts give 1",
   near(H.fisher(3, 4, 1, 4), 34 / 70, 1e-9) && near(H.fisher(3, 20, 0, 20), 2 * 1140 / 9880, 1e-9) && near(H.fisher(10, 10, 0, 10), 2 / 184756, 1e-12) && near(H.fisher(5, 50, 5, 50), 1, 1e-9) && near(H.fisher(1, 4, 3, 4), H.fisher(3, 4, 1, 4), 1e-12));
const w1 = H.wilson(81, 263), w0 = H.wilson(0, 20);
ok("4b Wilson: Newcombe's 81 of 263 is 0.2553 to 0.3662; 0 of 20 is 0 to 0.1611", near(w1[0], 0.2553, 5e-5) && near(w1[1], 0.3662, 5e-5) && w0[0] === 0 && near(w0[1], 0.1611, 5e-5), w1.concat(w0).map((x) => x.toFixed(4)).join(" "));
const n1 = H.newcombe(56, 70, 48, 80), n2 = H.newcombe(10, 10, 0, 10);
ok("4c Newcombe's difference: 56/70 - 48/80 is 0.0524 to 0.3339; 10/10 - 0/10 is 0.6075 to 1", near(n1[0], 0.0524, 5e-5) && near(n1[1], 0.3339, 5e-5) && near(n2[0], 0.6075, 5e-5) && near(n2[1], 1, 1e-9), n1.concat(n2).map((x) => x.toFixed(4)).join(" "));

// 5: the summary, checks and verdict.
const side = (s, k) => H.SEEDS.map((seed, i) => ({ side: s, seed, found: 38, total: i < k ? 200000 : 19000 + (i % 2) * 100, right: i < k ? 5 : 50, ...(s === "P" ? { finite: true } : {}) }));
const ctl = (s) => Object.entries(H.CONTROLS[s]).map(([k, v]) => ({ side: s, seed: Number(k), found: 38, total: v, right: 1 }));
const R = (p, b, f = null) => { const x = { P: side("P", p), B: side("B", b), controls: { P: ctl("P"), B: ctl("B") } }; if (f) f(x); return x; }, V = (x) => H.verdictOf(x).verdict;
const m = H.summary([{ seed: 1, total: 80000, right: 40 }, { seed: 2, total: 80001, right: 1 }, { seed: 3, total: 40000, right: 60 }, { seed: 4, total: 40001, right: 50 }]);
ok("5 a seed tips above 80,000, not at it; above 40,000 counted apart; the untipped means leave tipped seeds out", m.tipped === 1 && m.seeds.join() === "2" && m.late === 3 && near(m.quietSpikes, (80000 + 40000 + 40001) / 3, 1e-6) && m.quietMn9 === 50, JSON.stringify(m));
ok("5b the verdict: 20 v 4 PORT TIPS MORE, 4 v 20 PORT TIPS LESS, 10 v 10 and 0 v 0 ALIKE, 60 v 60 ALIKE, 100 v 90 UNRESOLVED", V(R(20, 4)) === "PORT TIPS MORE" && V(R(4, 20)) === "PORT TIPS LESS" && V(R(10, 10)) === "ALIKE" && V(R(0, 0)) === "ALIKE" && V(R(60, 60)) === "ALIKE" && V(R(100, 90)) === "UNRESOLVED",
   [[20, 4], [4, 20], [10, 10], [0, 0], [60, 60], [100, 90]].map(([p, b]) => V(R(p, b))).join(", "));
ok("5c ALIKE needs both ends of the interval inside the margin: 90 v 100 is UNRESOLVED too", V(R(90, 100)) === "UNRESOLVED");
const bad = [["V1", (x) => x.P.pop()], ["V1", (x) => x.B.pop()], ["V1", (x) => { x.B[3].seed = 100; }], ["V1", (x) => { x.P[9].found = 37; }], ["V2", (x) => { x.P[5].finite = false; }], ["V3", (x) => { x.controls.P[0].total++; }], ["V3", (x) => { x.controls.B.pop(); }]];
ok("5d NOT WEIGHED, by name, on a missing or repeated seed, a missing neuron, a non-finite trial, or a control that is off or absent", bad.every(([id, f]) => V(R(10, 10, f)) === `NOT WEIGHED (${id})`), bad.map(([, f]) => V(R(10, 10, f))).join(", "));
ok("5e the order trials finish in does not matter", V(R(10, 10, (x) => { x.P.reverse(); x.B.reverse(); })) === "ALIKE");
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead175Cmd.mjs"), "utf8");
ok("6 the command has no exports, keeps the controls out of the 200, drives Shiu's code with H172's 38 ids at 200 Hz", !/^export /m.test(cmd) && /r\[s\] = t\.filter\(\(x\) => x\.seed >= H\.SEEDS\[0\]\)/.test(cmd) && /brian2Ids\(H\.ARM\)\), JSON\.stringify\(todo\.slice\(k, k \+ 5\)\), "200"\]/.test(cmd));

const resF = path.join(ENG, "brain/rig-results/head-to-head175.json");
if (!fs.existsSync(resF)) console.log("  ----  7 not run: no result yet");
else { const r = JSON.parse(fs.readFileSync(resF, "utf8")); ok("7 the recorded trials re-grade to the recorded checks and verdict", JSON.stringify(H.checks(r)) === JSON.stringify(r.checks) && JSON.stringify(H.verdictOf(r)) === JSON.stringify(r.verdict), H.verdictOf(r).verdict);
    const said = H.report(r); ok("7b the report has a line per side and per check and ends on the graded verdict", H.SIDES.join() === "P,B" && said.length === H.SIDES.length + r.checks.length + 2 && said.at(-1) === "[h175] VERDICT: " + r.verdict.verdict && said[0].includes("port: 5 of 200") && said[1].includes("Shiu's code: 3 of 200"), said.at(-1)); }

console.log(fails ? `[h175] ${fails} FAILED` : "[h175] all checks pass");
process.exit(fails ? 1 : 0);
