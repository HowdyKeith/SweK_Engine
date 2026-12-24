// WebGLEngine/tools/ship/headToHead152-selfcheck.mjs -- the gate for Round H152 (H150's high-water dip and recruited inhibition).
// The real connectome never enters the tree, so the round is held on a hand graph built with the registered GRN ids: strong water
// switches on an inhibitory neuron that brakes MN9, silencing it removes the dip and silencing a steady inhibitory neuron does not;
// the set rules (inhibitory, R's rise bars and cap, C's amended rule) and the three verdicts sit on their bars.
// Sabotages (scratch worktree, each restored), all red by name on the first run: S1 inhibitory on any negative synapse -> 2; S2 the 5 Hz
// rise strict -> 2b, 2c; S3 the 1.5x bar ignored -> 2b, 2c; S4 C may include R -> 2c, 2d; S5 C in the pre-amendment order -> 2c; S6 the
// 2 Hz dip bar strict -> 4; S7 check 2 on the right MN9 only -> 4b; S8 check 3 ignores C's size -> 4b; S9 a cap of 201 -> 1, 2d; S10 the R
// arms silence C -> 3.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead152.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H152, REGISTERED"));
ok("1 sugar 150 Hz, water 180 vs 260, seeds 0-9; R rises 5 Hz and 1.5x, cap 200; 2 Hz dip bar; C amended before the run and the amendment written down; Shiu's MN9",
   H.SUGAR_HZ === 150 && H.LOW === 180 && H.HIGH === 260 && H.SEEDS.join() === "0,1,2,3,4,5,6,7,8,9" && H.STEPS === 10000 && H.RISE_HZ === 5 && H.RISE_X === 1.5 && H.CAP === 200 && H.TOL_HZ === 2
   && H.SHIU_MN9 === F.MN9.right && /at least 5 Hz above, and at least 1\.5 times/.test(sec) && /more than 200 qualify/.test(sec) && /\*Amended 2026-12-17 before the full run\.\*/.test(sec) && /smallest absolute rate change/.test(sec));

// 2. the set rules on made-up rates
const net = L.buildNet(4, [0, 0, 1, 1, 2], [3, 3, 3, 0, 3], [-2, -1, -3, 4, 5]);
ok("2 inhibitory means every outgoing count negative and at least one synapse: mixed, excitatory and silent senders are not", H.inhibitory(net).join() === "1,0,0,0");
const inh = new Uint8Array(8).fill(1); inh[7] = 0;
const lo = [10, 10, 10, 0, 20, 30, 0, 0], hi = [15, 16, 14.99, 5, 29, 30.5, 0, 50];
const s1 = H.chooseSets(inh, lo, hi);
ok("2b R takes a rise of at least 5 Hz and 1.5x (15 from 10 and 5 from 0 qualify; 14.99 and 29 from 20 do not; an excitatory riser never does), largest rise first",
   s1.R.join() === "1,0,3" && s1.qualified === 3, JSON.stringify(s1));
ok("2c C is as many inhibitory neurons, none in R, active at the low rate, smallest absolute change first (ties: more active first); silent ones never",
   s1.C.join() === "5,2,4", JSON.stringify(s1.C));
const many = new Uint8Array(300).fill(1), mlo = Array.from({ length: 300 }, () => 10), mhi = Array.from({ length: 300 }, (_, k) => 20 + (k % 7));
const s2 = H.chooseSets(many, mlo, mhi);
ok("2d more than 200 qualifying keeps the 200 largest risers, ties to the lower index; C can then be short (checked by check 3)",
   s2.R.length === 200 && s2.qualified === 300 && s2.R[0] === 6 && s2.R[1] === 13 && s2.C.length === 100);

// 3. a hand graph: sugar -> relay A -> MN9; water -> Ih (fires only under strong water) -| A; sugar -> Ic -| D (off path)
const sug = F.SUGAR_GRN_630.slice(0, 20), wat = F.WATER_GRN.slice(0, 18), names = [...sug, ...wat, "A", "Ih", "Ic", "D", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) { syn(s, "A", 3); syn(s, "Ic", 6); }
for (const w of wat) syn(w, "Ih", 2);
syn("A", F.MN9.left, 60); syn("A", F.MN9.right, 90); syn("Ih", "A", -40); syn("Ic", "D", -40);
const graph = { index: ix, ids: names.map(String), net: L.buildNet(names.length, pre, post, cnt) };
const rd = H.readOn(graph, { steps: 3000, seeds: [0, 1, 2], low: 60, high: 260, sugarHz: 150 });
const ref = { 60: rd.base[60].trials, 260: rd.base[260].trials };
const cks = H.checks(rd, { ref, low: 60, high: 260 }), v = H.verdictOf(rd, cks, { low: 60, high: 260 });
ok("3 on the hand graph strong water recruits Ih into R, C is the steady inhibitory neuron, and silencing R removes the dip while silencing C does not: RECRUITED INHIBITION",
   rd.sets.R.map((x) => x.id).join() === "Ih" && rd.sets.C.map((x) => x.id).join() === "Ic" && v.verdict === "RECRUITED INHIBITION" && v.dip.base > 2,
   JSON.stringify({ R: rd.sets.R.map((x) => x.id), C: rd.sets.C.map((x) => x.id), dip: v.dip, verdict: v.verdict }));
const rightHz = (x) => x.trials.reduce((q, t) => q + t[1], 0) * 1e4 / 3000 / x.trials.length;
ok("3b the dip is graded on Shiu's MN9, read from each arm's own trials", rd.base[60].shiu === rightHz(rd.base[60]) && rd.R[260].shiu === rightHz(rd.R[260]));
let used = ""; H.readOn(graph, { steps: 10, seeds: [0], low: 60, high: 260, step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("3c readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead152.mjs"), "utf8")));

// 4. checks and verdicts on made-up readings
const tr = (v) => Array.from({ length: 10 }, () => [5, v]);
const arm = (v) => ({ trials: tr(v), finite: true, shiu: v });
const mk = (b, r, c, nR = 3, nC = 3) => ({ n: 138639, found: { sugar: 20, water: 18 }, mn9: { found: 2, shiuIsRight: true },
    base: { 180: arm(b[0]), 260: arm(b[1]) }, R: { 180: arm(r[0]), 260: arm(r[1]) }, C: { 180: arm(c[0]), 260: arm(c[1]) },
    sets: { qualified: nR, R: Array.from({ length: nR }, (_, k) => ({ i: k, id: "r" + k, low: 1, high: 9 })), C: Array.from({ length: nC }, (_, k) => ({ i: k, id: "c" + k, low: 5, high: 5 })) } });
const refOf = (r) => ({ 180: r.base[180].trials, 260: r.base[260].trials });
const vd = (r) => H.verdictOf(r, H.checks(r, { ref: refOf(r) }));
ok("4 a dip of exactly 2 Hz with R silenced counts as removed; C at 2.5 Hz is not: RECRUITED INHIBITION; both at 2: NOT SPECIFIC; R at 2.5: NOT EXPLAINED with the dip named",
   vd(mk([124, 115], [140, 138], [130, 127.5])).verdict === "RECRUITED INHIBITION" && vd(mk([124, 115], [140, 138], [130, 128])).verdict === "INHIBITION, NOT SPECIFIC"
   && vd(mk([124, 115], [140, 137.5], [130, 120])).verdict === "NOT EXPLAINED: with R silenced the dip is 2.5 Hz");
const good = () => mk([124, 115], [140, 139], [130, 120]);
const off = good(), offRef = refOf(off); offRef[260] = offRef[260].map((t, k) => (k === 6 ? [5, 116] : t));
const offL = good(), offLRef = refOf(offL); offLRef[180] = offLRef[180].map((t, k) => (k === 0 ? [6, 124] : t));
const empty = mk([124, 115], [140, 139], [130, 120], 0, 0), shortC = mk([124, 115], [140, 139], [130, 120], 3, 2);
const nf = good(); nf.C[260].finite = false;
const wf = good(); wf.found.water = 17; const swap = good(); swap.mn9.shiuIsRight = false;
ok("4b a spike off H150 on either MN9 fails check 2; an empty R or a short C fails check 3; a missing GRN or the wrong MN9 fails check 1; non-finite fails check 4; each NOT WEIGHED",
   !H.checks(off, { ref: offRef })[1].ok && !H.checks(offL, { ref: offLRef })[1].ok && !H.checks(empty, { ref: refOf(empty) })[2].ok && !H.checks(shortC, { ref: refOf(shortC) })[2].ok
   && !H.checks(wf, { ref: refOf(wf) })[0].ok && !H.checks(swap, { ref: refOf(swap) })[0].ok && !H.checks(nf, { ref: refOf(nf) })[3].ok
   && H.verdictOf(off, H.checks(off, { ref: offRef })).verdict === "NOT WEIGHED" && [empty, shortC, nf, wf, swap].every((r) => vd(r).verdict === "NOT WEIGHED"));
const real = H.h150Reference();
ok("4c the reference is H150's committed sugar 150 / water 180 and 260 cells (10 trials each, means 124.3 and 115.3 Hz)",
   real[180].length === 10 && real[260].length === 10 && Math.abs(real[180].reduce((a, t) => a + t[1], 0) / 10 - 124.3) < 1e-9 && Math.abs(real[260].reduce((a, t) => a + t[1], 0) / 10 - 115.3) < 1e-9);
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead152Cmd.mjs"), "utf8");
ok("5 the command exports nothing, reads the data only through the pinned fetcher, and writes H152's own file", !/^export /m.test(cmd) && /ensureData\(/.test(cmd) && /H\.readOn\(graph/.test(cmd) && /head-to-head152/.test(cmd) && !/14[0-9]|15[13-9]/.test(cmd));
// 2026-12-22 (brain/BRANCH_EXPORTS_2026-12-22.md, step 3): other files read this export and no gate had named it.
//   Broken once, red by name: headToHead152.mjs "R silenced ${v.dip.R" made "R silenced ${v.dip.C".
{ const r = mk([124, 115], [140, 138], [130, 127.5]), c = H.checks(r, { ref: refOf(r) }), v = H.verdictOf(r, c), t = H.report({ ...r, checks: c, verdict: v });
  ok("6 report puts the three arms' rates and dips under their own names and ends with the verdict; not run says only that", t[0].endsWith("base: water 180 124.0 / water 260 115.0 Hz; R silenced: water 180 140.0 / water 260 138.0 Hz; C silenced: water 180 130.0 / water 260 127.5 Hz") && /R 3 \(of 3 qualifying\); largest risers: r0 1->9, r1 1->9, r2 1->9$/.test(t[1]) && t.at(-2) === "  dip: base 9.0, R silenced 2.0, C silenced 2.5 Hz" && t.at(-1) === "[h152] RECRUITED INHIBITION" && t.length === 2 + c.length + 2 && H.report({ notRun: "no data" }).join() === "[h152] NOT RUN: no data", t.at(-2)); }
console.log(fails ? `headToHead152-selfcheck: ${fails} FAILED` : "headToHead152-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
