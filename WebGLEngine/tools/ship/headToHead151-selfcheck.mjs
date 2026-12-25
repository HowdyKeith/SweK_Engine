// WebGLEngine/tools/ship/headToHead151-selfcheck.mjs -- the gate for Round H151 (H149's silencing cuts on 30 trials).
// The real connectome never enters the tree, so the round is held on a hand graph built with the registered ids: silencing the relay
// cuts Shiu's MN9, silencing a side neuron does not, silencing an inhibitory neuron raises it; the H149 comparison is exact to the spike;
// HOLDS and the reported counts sit on their bars.
// Sabotages (scratch worktree, each restored): S1 the 50% bar strict -> 3; S3 silencing not applied -> 2; S4 check 2 on the right MN9
// only -> 3d; S5 check 2 on the control only -> 3d; S6 check 4 on the control only -> 3d; S8 raisers ignored -> 3b; S9 4 reference trials
// -> 1, 3d; S10 the 10 Hz floor strict -> 3d. Two went 0 red: S2 (the mild 20% bar strict) -- the exact bar cannot be written in floating
// point (1 - 48/60 is 0.19999999999999996), the same as H149's, so it is left to rounding and said so in row 3b; S7 (the 10-point
// tolerance strict) -- 57.2 Hz landed a hair under 10 points -> row 3c now uses 57.200000000000017, a hair over, and S7 goes red on 3c.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead151.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H151, REGISTERED"), reg.indexOf("## Round H152, REGISTERED"));
const h149 = JSON.parse(fs.readFileSync(path.join(ENG, "brain/rig-results/head-to-head149.json"), "utf8"));
const lowest12 = [...h149.screen].sort((a, b) => a.shiu - b.shiu).slice(0, 12).map((x) => x.id), C149 = h149.control.shiu;
const raisers149 = h149.screen.filter((x) => 1 - x.shiu / C149 <= -0.2).map((x) => x.id).sort();
ok("1 sugar 100 Hz, seeds 0-29, H149's first 5 trials compared; the 14 neurons are H149's 12 lowest MN9 readings and its 2 raisers, each named in the registration; Shiu's MN9; bars 50% / 20% / 10 Hz / 10 points",
   H.HZ === 100 && H.SEEDS.join() === Array.from({ length: 30 }, (_, k) => k).join() && H.REF_TRIALS === 5 && H.STEPS === 10000 && H.CUT === 0.5 && H.MILD === 0.2 && H.MIN_CONTROL_HZ === 10 && H.NEAR === 0.1
   && H.SHIU_MN9 === F.MN9.right && H.STRONG === H.CUTTERS[0] && H.CUTTERS.join() === lowest12.join() && [...H.RAISERS].sort().join() === raisers149.join()
   && H.NEURONS.length === 14 && H.NEURONS.every((id) => sec.includes(id)) && /seeds 0-29/.test(sec) && /50% or more/.test(sec));

// 2. a hand graph: sugar -> relay A -> both MN9; sugar -> side B -> MN9 (weakly); sugar -> inhibitory I -| MN9
const sug = F.SUGAR_GRN_630.slice(0, 20), A = H.CUTTERS[0], B = H.CUTTERS[1], I = H.RAISERS[0], names = [...sug, A, B, I, F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) { syn(s, A, 6); syn(s, B, 6); syn(s, I, 4); }
syn(A, F.MN9.left, 60); syn(A, F.MN9.right, 90); syn(B, F.MN9.right, 1); syn(I, F.MN9.right, -45);
const graph = { index: ix, ids: names.map(String), net: L.buildNet(names.length, pre, post, cnt) };
const rd = H.readOn(graph, { steps: 3000, seeds: [0, 1, 2], neurons: [A, B, I], hz: 150 });
const by = (id) => rd.arms.find((x) => x.id === id), C = rd.control.shiu;
ok("2 on the hand graph the control fires Shiu's MN9, silencing the relay cuts it by half or more, the side neuron by under 20%, and silencing the inhibitory neuron raises it by 20% or more",
   C > 0 && by(A).shiu <= 0.5 * C && by(B).shiu > 0.8 * C && by(I).shiu >= 1.2 * C && rd.sugarFound === 20 && rd.neuronsFound === 3,
   JSON.stringify({ control: C, A: by(A).shiu, B: by(B).shiu, I: by(I).shiu }));
const rightHz = (x) => x.trials.reduce((q, t) => q + t[1], 0) * 1e4 / 3000 / x.trials.length, leftHz = (x) => x.trials.reduce((q, t) => q + t[0], 0) * 1e4 / 3000 / x.trials.length;
ok("2c the graded rate is Shiu's MN9, read from each arm's own trials, and differs from the other MN9's on this graph",
   rd.control.shiu === rightHz(rd.control) && by(B).shiu === rightHz(by(B)) && rightHz(rd.control) !== leftHz(rd.control));
let used = ""; H.readOn(graph, { steps: 10, seeds: [0], neurons: [A], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("2b readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead151.mjs"), "utf8")));
const ref3 = { control: rd.control.trials.slice(0, 2), screen: Object.fromEntries(rd.arms.map((a) => [a.id, a.trials.slice(0, 2)])) };
const ck3 = H.checks(rd, { ref: ref3, refTrials: 2, neurons: [A, B, I] });
ok("2d the hand reading passes its own checks against a reference made from its first 2 trials", ck3.every((c) => c.ok), JSON.stringify(ck3.filter((c) => !c.ok).map((c) => c.name)));

// 3. checks and verdicts on made-up readings: 30 trials each, first 5 shown to H149
const T = (v, v5 = v) => Array.from({ length: 30 }, (_, k) => [7, k < 5 ? v5 : v]);
const mk = (vals, ctl = 60) => ({ n: 138639, sugarFound: 20, neuronsFound: 14, mn9: { found: 2, shiuIsRight: true },
    control: { trials: T(ctl), finite: true, shiu: ctl }, arms: H.NEURONS.map((id, k) => { const [v, v5] = Array.isArray(vals[k]) ? vals[k] : [vals[k], vals[k]]; const tr = T(v, v5);
        return { id, i: k, trials: tr, finite: true, shiu: tr.reduce((a, t) => a + t[1], 0) / 30 }; }) });
const refOf = (r) => ({ control: r.control.trials.slice(0, 5), screen: Object.fromEntries(r.arms.map((a) => [a.id, a.trials.slice(0, 5)])) });
const vd = (r, ref = refOf(r)) => H.verdictOf(r, H.checks(r, { ref }));
const base = () => [30, ...Array(11).fill(50), 80, 80];
ok("3 the strong neuron at exactly half (30 of 60) HOLDS; at 31 it DOES NOT HOLD with its cut named",
   vd(mk(base())).verdict === "HOLDS" && (() => { const b = base(); b[0] = 31; return vd(mk(b)).verdict === "DOES NOT HOLD: 720575940607272649 cuts MN9 by 48%"; })());
ok("3b counts sit on their bars: 30 Hz cuts 50%, 47.99 Hz cuts 20% (mild) and 48.01 does not, 72.01 Hz raises 20% and 71.99 does not (the exact 20% bar is left to rounding)",
   (() => { const b = base(); b[1] = 30; b[2] = 47.99; b[3] = 48.01; b[12] = 72.01; b[13] = 72.01; const v = vd(mk(b)); return v.strong === 2 && v.mild === 3 && v.raised === true; })()
   && (() => { const b = base(); b[13] = 71.99; return vd(mk(b)).raised === false; })());
ok("3c a neuron whose 30-trial cut is exactly 10 points from its 5-trial cut is near (57.200000000000017 Hz rounds to 10 points and a hair, which the bar absorbs); 10.8 points is MOVED",
   (() => { const b = base(); b[4] = [50, 57.200000000000017]; return vd(mk(b)).allNear === true; })() && (() => { const b = base(); b[4] = [50, 57.8]; const v = vd(mk(b)); return v.allNear === false && v.rows[4].near === false; })());
const offC = mk(base()), offA = mk(base()), offL = mk(base());
const refC = refOf(offC); refC.control[3] = [7, 61];
const refA = refOf(offA); refA.screen[H.NEURONS[9]][4] = [7, 51];
const refL = refOf(offL); refL.screen[H.NEURONS[2]][0] = [8, 50];
const missing = mk(base()); missing.neuronsFound = 13;
const short = mk(base()); short.arms.pop();
const low = mk(base(), 9.99), atFloor = mk(base(), 10);
const nf = mk(base()); nf.arms[7].finite = false;
const swap = mk(base()); swap.mn9.shiuIsRight = false;
ok("3d a spike off H149 in the control, an arm, or either MN9 fails check 2; a missing neuron or arm or the wrong MN9 fails check 1; a 9.99 Hz control fails check 3 and 10 Hz passes; non-finite fails check 4; each NOT WEIGHED",
   !H.checks(offC, { ref: refC })[1].ok && !H.checks(offA, { ref: refA })[1].ok && !H.checks(offL, { ref: refL })[1].ok
   && !H.checks(missing, { ref: refOf(missing) })[0].ok && !H.checks(short, { ref: refOf(short) })[0].ok && !H.checks(swap, { ref: refOf(swap) })[0].ok
   && !H.checks(low, { ref: refOf(low) })[2].ok && H.checks(atFloor, { ref: refOf(atFloor) })[2].ok && !H.checks(nf, { ref: refOf(nf) })[3].ok
   && vd(offC, refC).verdict === "NOT WEIGHED" && vd(offA, refA).verdict === "NOT WEIGHED" && [missing, short, low, nf, swap].every((r) => vd(r).verdict === "NOT WEIGHED"));
const realRef = H.h149Reference();
ok("3e the reference is H149's committed control and screen: 5 trials each, all 14 neurons present", realRef.control.length === 5 && H.NEURONS.every((id) => (realRef.screen[id] || []).length === 5));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead151Cmd.mjs"), "utf8");
ok("4 the command exports nothing, reads the data only through the pinned fetcher, and writes H151's own file", !/^export /m.test(cmd) && /ensureData\(/.test(cmd) && /H\.readOn\(graph/.test(cmd) && /head-to-head151/.test(cmd) && !/14[0-9]|15[02-9]/.test(cmd));
// 2026-12-22 (brain/BRANCH_EXPORTS_2026-12-22.md, step 3): other files read this export and no gate had named it.
//   Broken once, red by name: headToHead151.mjs "(100 * x.cut).toFixed(1)}%" made "(100 * x.cut5).toFixed(0)}%"; headToHead151.mjs "SUGAR_FOUND = 20" made "SUGAR_FOUND = 21".
{ const b = base(); b[0] = 31; const r = mk(b), c = H.checks(r, { ref: refOf(r) }), v = H.verdictOf(r, c), t = H.report({ ...r, checks: c, verdict: v }), few = mk(base()); few.sugarFound = H.SUGAR_FOUND - 1;
  ok("5 report gives the control, every check, one line a neuron with its cut, and the verdict; not run says only that", /^\[h151\] control \(sugar 100 Hz, 30 trials\): Shiu's MN9 60\.0 Hz$/.test(t[0]) && t.length === 1 + c.length + 14 + 1 + 1 && t.includes(`    ${H.NEURONS[0]}: 31.0 Hz, cut 48.3% (5 trials: 48.3%)`) && t.at(-1) === "[h151] " + v.verdict && /^DOES NOT HOLD/.test(v.verdict) && H.report({ notRun: "no data" }).join() === "[h151] NOT RUN: no data", t.at(-1));
  ok("5b SUGAR_FOUND is the 20 neurons check 1 asks for: 19 fail it", H.SUGAR_FOUND === 20 && c[0].ok && !H.checks(few, { ref: refOf(few) })[0].ok); }
console.log(fails ? `headToHead151-selfcheck: ${fails} FAILED` : "headToHead151-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
