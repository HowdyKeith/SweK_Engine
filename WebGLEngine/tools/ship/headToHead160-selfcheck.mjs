// WebGLEngine/tools/ship/headToHead160-selfcheck.mjs -- the gate for Round H160 (the LB3b veto path; left LB3b; MN9 addition at 75 Hz).
// The connectome and annotations never enter the tree, so the round is held on a hand graph: Shiu's 20 (left) drive the right MN9 through
// a typed relay; twelve right LB3b feed an inhibitory Q that vetoes both MN9; two left LB3b (not Shiu's) feed a left inhibitory Q; an
// inhibitory control neuron fires the same with or without the veto; twenty right "good" GRNs drive the left MN9 through the mirror relay.
// R must be the right Q, C the control, and the verdict R CARRIES; LEFT SUPPRESSES; ADDS AT 75.
// Sabotages (2026-12-18, scratch worktree, each restored): S1 driven neurons not excluded -> red 2, 2b; S2 rise bar strict -> red 2, 2b;
// S3 the 1.5x ratio dropped -> GREEN at first (no row had a 5 Hz rise under 1.5x); row 2 now has 20 -> 26 Hz and S3 is red 2; S4 C allowed
// to overlap R -> GREEN at first (no R member had the smallest change); row 2b now has one and S4 is red 2b; S5 C ties reversed -> red 2b;
// S6 Shiu's own LB3b left in the left add -> red 3; S7 restore bar strict, S8 control bar <=, S9 addition on one MN9 only -> red 4 each;
// S10 M not compared with H159's, S11 the finite check skipping the 75 Hz arms -> red 4b each. All eleven red by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead160.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H160, REGISTERED"));
ok("1 150 and 75 Hz, seeds 0-9, 12 right LB3b, rise 5 Hz and 1.5x capped at 200, bars 0.8 / 0.5 / 0.5 / 0.8; the registration says so",
   H.HZ === 150 && H.LOW_HZ === 75 && H.SEEDS.join() === "0,1,2,3,4,5,6,7,8,9" && H.STEPS === 10000 && H.RIGHT_LB3B === 12 && H.RISE_HZ === 5 && H.RISE_X === 1.5 && H.CAP === 200
   && H.RESTORE === 0.8 && H.CONTROL === 0.5 && H.SUPPRESS === 0.5 && H.ADD === 0.8 && H.SHIU_MN9 === F.MN9.right
   && /at least 5 Hz and at least 1\.5 times/.test(sec) && /at least 0\.8 times Base, and V with C silenced leaves it below 0\.5/.test(sec) && /at least 0\.8 times the sum/.test(sec));
const ref = H.h159Reference();
ok("1b H159's reference reads its veto arm (10 trials) and its M (20 ids)", ref.veto.length === 10 && ref.M.length === 20 && ref.veto[0].length === 2);

// 2. chooseSets on made-up rates: index 0..7
const inh = Uint8Array.from([1, 1, 1, 1, 1, 0, 1, 1]);
const base = [0, 10, 10, 20, 3, 0, 2, 2], veto = [5, 15, 14.9, 26, 3, 50, 2, 9];
const cs = H.chooseSets(inh, base, veto, [7]);
ok("2 R takes a rise of exactly 5 Hz and 1.5x (0 -> 5, 10 -> 15), not 4.9 Hz or 6 Hz at 1.3x, never an excitatory or a driven neuron; largest rise first, equal rises to the lower index",
   cs.R.join() === "0,1" && cs.qualified === 2 && H.chooseSets(inh, base, veto.map((x, i) => (i === 1 ? 16 : x)), [7]).R.join() === "1,0", JSON.stringify(cs));
ok("2b C is as many active inhibitory neurons not in R or driven, smallest |change| first, ties to the more active in base then lower index",
   cs.C.join() === "4,6" && H.chooseSets(inh, base, veto, [7], { cap: 1 }).R.join() === "0" && H.chooseSets(inh, base, veto, [7], { cap: 1 }).C.join() === "4"
   && H.chooseSets(Uint8Array.from([1, 1, 1]), [3, 3, 5], [3, 3, 5], []).C.length === 0 && H.chooseSets(Uint8Array.from([1, 1, 1]), [10, 2, 8], [15, 9, 1], []).C.join() === "2");

// 3. the hand graph
const sug = F.SUGAR_GRN_630.filter((id) => id !== "720575940620900446"), good = Array.from({ length: 20 }, (_, k) => "g" + String(k).padStart(2, "0"));
const rb = Array.from({ length: 12 }, (_, k) => "rb" + String(k).padStart(2, "0")), lb = ["lb0", "lb1"];
const names = [...sug, ...good, ...rb, ...lb, "PL", "PR", "QL", "QR", "IC", "Z", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) syn(s, "PL", 6);
for (const r of good) syn(r, "PR", 6);
for (const r of rb) syn(r, "QR", 30);
for (const r of lb) syn(r, "QL", 30);
syn("PL", F.MN9.right, 150); syn("PR", F.MN9.left, 150); syn("PL", "IC", 150); syn("IC", "Z", -1);
syn("QR", F.MN9.right, -250); syn("QR", F.MN9.left, -250); syn("QL", F.MN9.right, -250); syn("QL", F.MN9.left, -250);
const graph = { index: ix, ids: names.map(String), net: L.buildNet(names.length, pre, post, cnt) };
const gus = (side, type) => ({ side, cell_type: type, cell_class: "gustatory", nerve: "MxLbN" }), rel = (side, type) => ({ side, cell_type: type, cell_class: "", nerve: "" });
const ann = new Map([...sug.map((id, k) => [id, gus("left", k < 2 ? "LB3b" : "LB3c")]), ...good.map((id) => [id, gus("right", "LB3c")]), ...rb.map((id) => [id, gus("right", "LB3b")]), ...lb.map((id) => [id, gus("left", "LB3b")]),
    ["PL", rel("left", "P")], ["PR", rel("right", "P")], ["QL", rel("left", "Q")], ["QR", rel("right", "Q")], ["IC", rel("left", "I")], ["Z", rel("left", "Zt")]]);
const rd = H.readOn(graph, ann, { steps: 3000, seeds: [0, 1, 2] });
const cks = H.checks({ ...rd, rightLB3b: 12 }, { rig: rd.base.trials, ref: { veto: rd.veto.trials, M: good } }), v = H.verdictOf(rd, cks);
ok("3 on the hand graph the left LB3b added exclude Shiu's two; M is the twenty good; R is the right Q; C the control; R CARRIES; LEFT SUPPRESSES; ADDS AT 75",
   rd.rightLB3b === 12 && rd.leftLB3b === 2 && rd.M.join() === good.join() && rd.R.join() === "QR" && rd.C.join() === "IC" && cks.every((c) => c.ok) && v.verdict === "R CARRIES; LEFT SUPPRESSES; ADDS AT 75",
   JSON.stringify({ R: rd.R, C: rd.C, base: rd.base.shiu, veto: rd.veto.shiu, vR: rd.vetoR.shiu, vC: rd.vetoC.shiu, left: rd.leftAdd.shiu, low: [rd.low.shiu20.shiu, rd.low.m.other, rd.low.both.shiu, rd.low.both.other], v: v.verdict }));
let used = ""; H.readOn(graph, ann, { steps: 10, seeds: [0], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("3b readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead160.mjs"), "utf8")));

// 4. verdicts and checks on made-up readings
const T = (l, r) => Array.from({ length: 10 }, () => [l, r]), arm = (shiu, other) => ({ trials: T(other, shiu), finite: true, shiu, other });
const mk = (vR, vC, left, low = [[50, 30], [10, 40], [60, 70]]) => ({ n: 1, sugarFound: 20, rightLB3b: 12, leftLB3b: 11, mn9: { found: 2, shiuIsRight: true }, M: ["m"], R: ["r"], C: ["c"], qualified: 1,
    base: arm(100, 60), veto: arm(10, 5), vetoR: arm(vR, 50), vetoC: arm(vC, 5), leftAdd: arm(left, 30), low: { shiu20: arm(...low[0]), m: arm(...low[1]), both: arm(...low[2]) } });
const vd = (r) => H.verdictOf(r, H.checks(r, { rig: r.base.trials, ref: { veto: r.veto.trials, M: ["m"] } })).verdict;
ok("4 restore at exactly 0.8 counts and 0.79 does not; control at exactly 0.5 is not inert; a cut of exactly 50% suppresses; addition at exactly 0.8 on both MN9 adds, below on either does not",
   vd(mk(80, 49, 50)) === "R CARRIES; LEFT SUPPRESSES; ADDS AT 75" && vd(mk(79, 49, 50)) === "NOT CARRIES (R does not restore); LEFT SUPPRESSES; ADDS AT 75"
   && vd(mk(80, 50, 51)) === "NOT CARRIES (C not inert); LEFT DOES NOT SUPPRESS; ADDS AT 75" && vd(mk(79, 50, 50)) === "NOT CARRIES (R does not restore, C not inert); LEFT SUPPRESSES; ADDS AT 75"
   && vd(mk(80, 49, 50, [[50, 30], [10, 40], [48, 70]])) === "R CARRIES; LEFT SUPPRESSES; ADDS AT 75" && vd(mk(80, 49, 50, [[50, 30], [10, 40], [47, 70]])) === "R CARRIES; LEFT SUPPRESSES; DOES NOT ADD AT 75"
   && vd(mk(80, 49, 50, [[50, 30], [10, 40], [60, 55]])) === "R CARRIES; LEFT SUPPRESSES; DOES NOT ADD AT 75" && vd(mk(80, 49, 50, [[50, 30], [10, 40], [60, 56]])) === "R CARRIES; LEFT SUPPRESSES; ADDS AT 75");
const good4 = () => mk(80, 49, 50), chk = (r, rig, vref) => H.checks(r, { rig: rig || r.base.trials, ref: vref || { veto: r.veto.trials, M: ["m"] } });
const a = good4(), b = good4(), c = good4(), d = good4(), e = good4(), f = good4(), g = good4(), h = good4();
b.rightLB3b = 11; c.mn9.shiuIsRight = false; d.R = []; d.C = []; e.C = ["r"]; f.C = ["c", "d"]; g.vetoC.finite = false; h.low.both.finite = false;
ok("4b off H142, off H159's veto, or another M fails check 2; 11 right LB3b or the wrong MN9 fails check 1; an empty R, a C overlapping R or of another size fails check 3; a non-finite arm (any of the eight) fails check 4; all NOT WEIGHED",
   !chk(a, a.base.trials.map((t, k) => (k === 2 ? [60, 99] : t)))[1].ok && !chk(a, null, { veto: a.veto.trials.map((t, k) => (k === 9 ? [6, 10] : t)), M: ["m"] })[1].ok && !chk(a, null, { veto: a.veto.trials, M: ["x"] })[1].ok
   && chk(a).every((x) => x.ok) && !chk(b)[0].ok && !chk(c)[0].ok && !chk(d)[2].ok && !chk(e)[2].ok && !chk(f)[2].ok && !chk(g)[3].ok && !chk(h)[3].ok && [b, c, d, e, f, g, h].every((r) => vd(r) === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead160Cmd.mjs"), "utf8");
ok("5 the command exports nothing, fetches the connectome and H153's annotation pin only through the pinned fetcher, and writes H160's own file",
   !/^export /m.test(cmd) && /ensureData\(\{ repoRoot, log \}\)/.test(cmd) && /ensureData\(\{ repoRoot, pins: ANNOT_PIN/.test(cmd) && /head-to-head160/.test(cmd) && !/159/.test(cmd));
console.log(fails ? `headToHead160-selfcheck: ${fails} FAILED` : "headToHead160-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
