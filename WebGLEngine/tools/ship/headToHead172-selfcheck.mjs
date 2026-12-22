// WebGLEngine/tools/ship/headToHead172-selfcheck.mjs -- the gate for Round H172 (brain/HEAD_TO_HEAD.md): H170's arms on FlyWire v630 plus
// Shiu's own code on the Ir94e runaway arm. Checks the v630 pins, the per-seed runner against H170's, the Brian2 grouping, the per-connectome
// runaway rule, the validity checks and the grading (a runaway arm counts as a figure miss).
// Sabotage log (scratch worktree, library broken one way at a time; each went red by name): S1 bar factor 5 -> 4 -> 2b, 5, 6d. S2 runaway made >= -> 5.
// S3 the runaway arm drives sugar only -> 4. S4 v630 sha off by one -> 2. S5 v630 expects 20 sugar -> 2b, 6b. S6 a runaway arm not a figure miss -> 6c.
// S7 perSeed keeps the read neuron's count -> 3, 3b. S8 V3 ignores seed order -> 6b. S9 V4 dropped -> 6b. S10 the strong-Ir94e list misses one -> 6, 6c, 6e.
// S11 Brian2 lines not sorted by seed -> 4b. S12 the library swapped for lifShiuPort.mjs -> 3.
// 2026-12-22, rows 3a, 8b added; the report's verdict blanked [8b]: red by name.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead172.mjs";
import * as H170 from "./headToHead170.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as F from "../../brain/flywireData.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i0 = reg.indexOf("## Round H172, REGISTERED"), sec = i0 < 0 ? "" : reg.slice(i0, reg.indexOf("\n## ", i0 + 10) > 0 ? reg.indexOf("\n## ", i0 + 10) : undefined);
ok("1 the registration exists and names V1-V4, the 5x per-connectome bar, the 40 Brian2 trials, 23 of 28, 15 of 18 and the strong-Ir94e count",
   i0 > 0 && ["V1", "V2", "V3", "V4", "5 times the sugar-200-alone", "40 trials", "at least 23 of 28", "at least 15 of 18", "STRONG IR94E", "94db8c65", "e6b71e17"].every((x) => sec.includes(x)));

// 2: the pins.
ok("2 v630 pinned to Shiu's commit 91bdd1e by sha256 and size", H.PINS_630.connectivity.sha256 === "94db8c650533bc36ffa3223f2e62325d5648b8d6bd31c3a4e1c804628c7557b3" && H.PINS_630.connectivity.bytes === 86630944
   && H.PINS_630.completeness.sha256 === "e6b71e17671a9bdb05f55e4bc6774640a1418cb7a05125e0fc994ad40f9bfdfb" && H.PINS_630.completeness.bytes === 3057611
   && Object.values(H.PINS_630).every((p) => p.url.includes("/91bdd1e7dcf193f3e7ca5a8933497fcef63b7960/" + p.file)));
ok("2b v630 expects all 21 sugar, 18 Ir94e, 20 bitter, 69 JO-CE, 60 JO-F; seeds, steps and H170's bar carried over",
   JSON.stringify(H.FOUND_630) === JSON.stringify({ SUGAR: 21, IR94E: 18, BITTER: 20, JO_CE: 69, JO_F: 60 }) && H.SEEDS === H170.SEEDS && H.STEPS === H170.STEPS && H.H170_BAR === 64239 && H.BAR_FACTOR === 5);

// 3: the runner on H170's hand graph matches H170's runner, and keeps each seed's whole-brain total.
const index = new Map(); const put = (ids, i) => ids.forEach((id) => index.set(id, i));
put(H170.LISTS.SUGAR.slice(0, 20), 0); put(H170.LISTS.IR94E, 1); put(H170.LISTS.BITTER, 2); put(H170.LISTS.JO_CE, 4); put(H170.LISTS.JO_F, 5); index.set(H170.MN9, 3); index.set(H170.ABN1, 6);
const E = [[0, 3, 200], [1, 3, -100], [2, 3, -400], [4, 6, 200], [5, 6, 30]];
const graph = { net: L.buildNet(7, E.map((e) => e[0]), E.map((e) => e[1]), E.map((e) => e[2])), index };
const pick = (a) => ["sugar200", "sugar200+ir94e200", "jo_ce180"].includes(a.name);
const mine = H.readOn(graph, { seeds: [0, 1, 2], steps: 1500, only: pick }), theirs = H170.readOn(graph, { seeds: [0, 1, 2], steps: 1500, only: pick });
ok("3 the runner gives H170's counts, Hz and mean spikes arm for arm, on the main library", mine.arms.length === 3 && mine.arms.every((a, j) => JSON.stringify(a.counts) === JSON.stringify(theirs.arms[j].counts)
   && a.hz === theirs.arms[j].hz && Math.abs(a.spikes - theirs.arms[j].spikes) < 1e-9) && /from "\.\.\/\.\.\/brain\/lifShiuWgsl\.mjs"/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead172.mjs"), "utf8")),
   mine.arms.map((a) => a.hz.toFixed(1)).join(","));
const st = L.makeState(7, 36); L.stepCpuActive(graph.net, L.inputsOf(7, { rate: Float64Array.from([200, 0, 0, 0, 0, 0, 0]) }), st, 1500, { seed: 1 });
{ const a = H170.arms().find((x) => x.name === H.RUNAWAY_ARM), one = H.runArm(graph, a, { seeds: [2], steps: 1500 }), full = mine.arms.find((x) => x.name === H.RUNAWAY_ARM); ok("3a runArm on one seed is that seed of the full reading", !!a && one.perSeed.length === 1 && one.perSeed[0] === full.perSeed[2] && one.perSeed[0] > 0, String(one.perSeed[0])); }
ok("3b perSeed holds each seed's whole-brain spike total, in seed order", mine.arms[0].perSeed.length === 3 && mine.arms[0].perSeed[1] === st.spikes.length
   && Math.abs(mine.arms[0].spikes - mine.arms[0].perSeed.reduce((s, x) => s + x, 0) / 3) < 1e-9);

// 4: Brian2's inputs and grouping.
ok("4 Brian2 is driven with the sugar list alone, or sugar plus Ir94e for the runaway arm", JSON.stringify(H.brian2Ids("sugar200")) === JSON.stringify([...H170.LISTS.SUGAR])
   && JSON.stringify(H.brian2Ids("sugar200+ir94e200")) === JSON.stringify([...H170.LISTS.SUGAR, ...H170.LISTS.IR94E]) && H.BRIAN2_ARMS.length === 4
   && ["v783", "v630"].every((c) => H.BRIAN2_ARMS.some((a) => a.conn === c && a.name === "sugar200") && H.BRIAN2_ARMS.some((a) => a.conn === c && a.name === "sugar200+ir94e200")));
const lines = []; for (const a of H.BRIAN2_ARMS) for (const s of [...H.SEEDS].reverse()) lines.push({ conn: a.conn, arm: a.name, seed: s, total: 1000 * (s + 1) + (a.conn === "v630" ? 7 : 0), right: s });
const BA = H.brian2Arms(lines);
ok("4b brian2Arms groups by connectome and arm, in seed order", BA.length === 4 && BA.every((b, j) => b.conn === H.BRIAN2_ARMS[j].conn && b.name === H.BRIAN2_ARMS[j].name && b.seeds.join() === H.SEEDS.join()
   && b.perSeed[0] === 1000 + (b.conn === "v630" ? 7 : 0) && b.mn9[9] === 9));
const harness = fs.readFileSync(path.join(ENG, "tools/ship/shiuBrian2Harness.py"), "utf8");
ok("4c the harness runs Shiu's model.py unmodified and tolerates an MN9 absent from a connectome (v630 has no left MN9)", /spec_from_file_location/.test(harness) && /fly2i\.get\(mn9\["left"\], -1\)/.test(harness) && /fly2i\.get\(mn9\["right"\], -1\)/.test(harness));

// 5: the runaway rule.
const arm = (p) => ({ perSeed: p });
const R1 = H.runaway(arm([500, 500]), arm([100, 100])), R2 = H.runaway(arm([501, 501]), arm([100, 100])), R3 = H.runaway(arm([2000, 100, 100, 100]), arm([100, 100, 100, 100]));
ok("5 runaway: mean strictly above 5x the base's mean; seeds over the bar counted one by one", !R1.runs && R2.runs && R1.bar === 500 && R3.runs === true && R3.seedsOver === 1 && R3.mean === 575,
   `${R1.runs} ${R2.runs} ${R3.seedsOver}`);

// 6: checks and verdict on synthetic records.
const A = H170.arms();
const base = { port: { found: { ...H.FOUND_630 }, reads: { MN9: true, ABN1: true }, arms: A.map((a) => ({ name: a.name, fig: a.fig, ref: a.ref, hz: a.ref, spikes: 10000, perSeed: Array(10).fill(10000), finite: true, counts: [] })) },
               brian2: H.BRIAN2_ARMS.map((a) => ({ conn: a.conn, name: a.name, seeds: [...H.SEEDS], perSeed: Array(10).fill(10000), mn9: Array(10).fill(50) })) };
const W = (patch) => { const x = structuredClone(base); patch(x); return x; }, V = (x) => H.verdictOf(x, H.checks(x)).verdict;
const P = (x, nm) => x.port.arms.find((a) => a.name === nm), B = (x, c, nm) => x.brian2.find((a) => a.conn === c && a.name === nm);
ok("6 a record equal to the figures, nothing running away", V(base) === "PORT v630 DOES NOT RUN AWAY; BRIAN2 v783 DOES NOT RUN AWAY (0 of 10 seeds); BRIAN2 v630 DOES NOT RUN AWAY (0 of 10 seeds); FIG 3 MATCHES; FIG 5G MATCHES; STRONG IR94E 3 OF 3", V(base));
ok("6b NOT WEIGHED on a missing list, a missing read neuron, a missing arm, a non-finite arm, a short Brian2 arm, a Brian2 seed out of order, or a sugar-200 base over 64,239",
   [(x) => { x.port.found.SUGAR = 20; }, (x) => { x.port.reads.MN9 = false; }, (x) => { x.port.arms.pop(); }, (x) => { x.port.arms[3].finite = false; }, (x) => { B(x, "v630", "sugar200").perSeed.pop(); },
    (x) => { B(x, "v783", "sugar200+ir94e200").seeds.reverse(); }, (x) => { x.brian2.pop(); }, (x) => { P(x, "sugar200").spikes = 64240; }].every((f) => V(W(f)) === "NOT WEIGHED")
   && V(W((x) => { P(x, "sugar200").spikes = 64239; P(x, "sugar200").perSeed = Array(10).fill(64239); })) !== "NOT WEIGHED");
const runP = W((x) => { P(x, "sugar200+ir94e200").perSeed = Array(10).fill(60000); P(x, "sugar200+ir94e200").spikes = 60000; });
const vP = H.verdictOf(runP, H.checks(runP));
ok("6c a port runaway arm reads RUNS AWAY and counts as a figure miss even with the right Hz", vP.verdict.startsWith("PORT v630 RUNS AWAY") && vP.fig3.hit === 27 && vP.strong === 2, vP.verdict);
const runB = W((x) => { B(x, "v630", "sugar200+ir94e200").perSeed = [90000, 90000, 90000, 90000, 90000, 90000, 10000, 10000, 10000, 10000]; B(x, "v783", "sugar200").perSeed = Array(10).fill(20000); B(x, "v783", "sugar200+ir94e200").perSeed = Array(10).fill(99000); });
ok("6d Brian2 runaways judged against their own connectome's base, with seeds over counted", V(runB).includes("BRIAN2 v783 DOES NOT RUN AWAY (0 of 10 seeds)") && V(runB).includes("BRIAN2 v630 RUNS AWAY (6 of 10 seeds)"), V(runB));
const miss = (x, fig, k) => x.port.arms.filter((a) => a.fig === fig).slice(0, k).forEach((a) => { a.hz = a.ref + 30; });
ok("6e fig. 3 matches with 5 misses, differs with 6; fig. 5g with 3 and 4; strong Ir94e counts its three named cells",
   V(W((x) => miss(x, "3", 5))).includes("FIG 3 MATCHES") && V(W((x) => miss(x, "3", 6))).includes("FIG 3 DIFFERS") && V(W((x) => miss(x, "5g", 3))).includes("FIG 5G MATCHES") && V(W((x) => miss(x, "5g", 4))).includes("FIG 5G DIFFERS")
   && V(W((x) => { P(x, "sugar100+ir94e200").hz += 40; P(x, "sugar140+ir94e200").hz += 40; })).endsWith("STRONG IR94E 1 OF 3") && JSON.stringify(H.STRONG_IR) === JSON.stringify(["sugar100+ir94e200", "sugar140+ir94e200", "sugar200+ir94e200"]));

const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead172Cmd.mjs"), "utf8");
ok("7 the command has no exports, reads v630 through ensureData with PINS_630, and grades with checks and verdictOf", !/^export /m.test(cmd) && /pins: H\.PINS_630/.test(cmd) && /H\.verdictOf\(r, r\.checks\)/.test(cmd) && /head-to-head172/.test(cmd));

const resF = path.join(ENG, "brain/rig-results/head-to-head172.json");
if (!fs.existsSync(resF)) console.log("  ----  8 not run: no result yet");
else { const R = JSON.parse(fs.readFileSync(resF, "utf8")), cks = H.checks(R), v = H.verdictOf(R, cks);
    ok("8 the recorded result re-grades to its own checks and verdict", JSON.stringify(cks.map((c) => c.ok)) === JSON.stringify(R.checks.map((c) => c.ok)) && v.verdict === R.verdict.verdict, v.verdict);
    const L8 = H.report(R); ok("8b the report has a line per port arm, Brian2 arm and check, and ends on the graded verdict", L8.length === R.port.arms.length + R.brian2.length + R.checks.length + 2 && L8.at(-1) === `[h172] VERDICT: ${v.verdict}`, L8.at(-1)); }

console.log(fails ? `[h172] ${fails} FAILED` : "[h172] all checks pass");
process.exit(fails ? 1 : 0);
