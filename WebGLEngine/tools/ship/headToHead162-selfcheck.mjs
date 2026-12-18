// WebGLEngine/tools/ship/headToHead162-selfcheck.mjs -- the gate for Round H162 (right LB3b singly; MN9's own rising direct inhibitors).
// The connectome and annotations never enter the tree, so the round is held on a hand graph: one right LB3b drives an excitatory relay
// onto an inhibitor of Shiu's MN9, the other two do nothing; a steady inhibitor onto MN9 and a rising inhibitor elsewhere must stay out
// of K. The verdict must be CONCENTRATED; K CARRIES. Runaways are tested on made-up readings.
// Sabotages (2026-12-18, scratch worktree, each restored): S1 K ignoring the target -> red 2, 3; S2 K taking excitatory neurons -> red 2;
// S3 rise bar strict, S4 the 1.5x ratio dropped -> red 2 each; S5 runaway at >= 5x -> red 4b; S6 runaways kept in the ranking -> red 4b;
// S7 concentrated bar strict -> red 4, 4b; S8 a runaway K arm not refused -> red 4b; S9 restore bar strict -> red 4, 4b; S10 Veto not
// compared with H159 -> red 4c; S11 the finite check skipping singles -> red 4c; S12 K chosen on the left MN9 -> red 3. All twelve red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead162.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H162, REGISTERED"));
ok("1 150 Hz, seeds 0-9, 12 right LB3b, rise 5 Hz and 1.5x, runaway 5x, bars 0.5 and 0.8; the registration says so",
   H.HZ === 150 && H.SEEDS.join() === "0,1,2,3,4,5,6,7,8,9" && H.STEPS === 10000 && H.RIGHT_LB3B === 12 && H.RISE_HZ === 5 && H.RISE_X === 1.5 && H.RUNAWAY_X === 5
   && H.CONCENTRATED === 0.5 && H.RESTORE === 0.8 && H.SHIU_MN9 === F.MN9.right && H.h159Veto().length === 10
   && /exceed 5 times Base's/.test(sec) && /by at least 50% from Base/.test(sec) && /at least 0\.8 times Base/.test(sec) && /at least 5 Hz and at least 1\.5 times/.test(sec));

// 2. chooseK on a made-up net: 0..5, target 5
const net = L.buildNet(6, [0, 1, 2, 3, 4, 4], [5, 5, 5, 0, 5, 1], [-3, -3, 4, -1, -2, 6]);
const inh = Uint8Array.from([1, 1, 0, 1, 0, 0]);
const K = H.chooseK(net, inh, 5, [0, 10, 0, 0, 0, 0], [5, 15, 50, 50, 50, 0]);
ok("2 K takes inhibitory neurons onto the target that rise by exactly 5 Hz and 1.5x; not an excitatory one, a mixed-sign one, or a riser that does not touch the target",
   K.join() === "0,1" && H.chooseK(net, inh, 5, [0, 10, 0, 0, 0, 0], [4.9, 14.9, 0, 0, 0, 0]).length === 0 && H.chooseK(net, inh, 5, [0, 20, 0, 0, 0, 0], [5, 26, 0, 0, 0, 0]).join() === "0");

// 3. the hand graph
const sug = F.SUGAR_GRN_630.filter((id) => id !== "720575940620900446"), rb = ["rb0", "rb1", "rb2"];
const names = [...sug, ...rb, "PL", "E", "KI", "IC", "J", "Z", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) syn(s, "PL", 6);
syn("PL", F.MN9.right, 150); syn("PL", "IC", 150); syn("IC", F.MN9.right, -5);
syn("rb0", "E", 60); syn("E", "KI", 150); syn("KI", F.MN9.right, -1500); syn("rb0", "J", 60); syn("J", "Z", -1); syn("rb1", "Z", 1); syn("rb2", "Z", 1);
const graph = { index: ix, ids: names.map(String), net: L.buildNet(names.length, pre, post, cnt) };
const gus = (side, type) => ({ side, cell_type: type, cell_class: "gustatory", nerve: "MxLbN" });
const ann = new Map([...sug.map((id) => [id, gus("left", "LB3c")]), ...rb.map((id) => [id, gus("right", "LB3b")])]);
const rd = H.readOn(graph, ann, { steps: 3000, seeds: [0, 1, 2] });
const cks = H.checks({ ...rd, rightLB3b: 12 }, { rig: rd.base.trials, veto: rd.veto.trials }), v = H.verdictOf(rd, cks);
ok("3 on the hand graph rb0 alone cuts Shiu's MN9; K is KI only (not the steady IC or the off-target J); CONCENTRATED; K CARRIES; no runaway; spikes are counted",
   rd.singles.map((s) => s.id).join() === "rb0,rb1,rb2" && rd.K.join() === "KI" && cks.every((c) => c.ok) && v.verdict === "CONCENTRATED; K CARRIES" && v.top.id === "rb0" && v.runaways.length === 0 && rd.base.spikes > 0,
   JSON.stringify({ base: rd.base.shiu, veto: rd.veto.shiu, s: rd.singles.map((s) => s.shiu), K: rd.K, vK: rd.vetoK && rd.vetoK.shiu, sp: rd.base.spikes, v: v.verdict }));
let used = ""; H.readOn(graph, ann, { steps: 10, seeds: [0], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("3b readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead162.mjs"), "utf8")));

// 4. verdicts on made-up readings
const T = (l, r) => Array.from({ length: 10 }, () => [l, r]), arm = (shiu, spikes, id) => ({ ...(id ? { id } : {}), trials: T(10, shiu), finite: true, shiu, other: 10, spikes });
const mk = (singles, K, vK) => ({ n: 1, sugarFound: 20, rightLB3b: 12, mn9: { found: 2, shiuIsRight: true }, base: arm(100, 1000), veto: arm(14, 1200), singles: singles.map(([id, s, sp]) => arm(s, sp, id)), K, vetoK: vK });
const vd = (r) => H.verdictOf(r, H.checks(r, { rig: r.base.trials, veto: r.veto.trials }));
const s1 = [["a", 50, 1000], ["b", 70, 1000]];
ok("4 a cut of exactly 50% is CONCENTRATED and 49% is SPREAD; a restore of exactly 0.8 carries and 0.79 does not; an empty K is NONE RISE",
   vd(mk(s1, ["k"], arm(80, 1000))).verdict === "CONCENTRATED; K CARRIES" && vd(mk([["a", 51, 1000]], ["k"], arm(79, 1000))).verdict === "SPREAD; NOT CARRIES" && vd(mk(s1, [], null)).verdict === "CONCENTRATED; NONE RISE"
   && vd(mk(s1, ["k"], arm(80, 1000))).top.id === "a");
ok("4b a runaway is over exactly 5 times Base's spikes: a single over it leaves the ranking and is named, one at exactly 5x stays; a K arm over it is K RUNAWAY whatever its rate; a runaway veto is named",
   vd(mk([["a", 0, 5001], ["b", 60, 1000]], ["k"], arm(80, 1000))).verdict === "SPREAD; K CARRIES" && vd(mk([["a", 0, 5001], ["b", 60, 1000]], ["k"], arm(80, 1000))).runaways.join() === "a"
   && vd(mk([["a", 0, 5000]], ["k"], arm(80, 1000))).verdict === "CONCENTRATED; K CARRIES" && vd(mk(s1, ["k"], arm(200, 5001))).verdict === "CONCENTRATED; K RUNAWAY"
   && (() => { const r = mk(s1, ["k"], arm(80, 1000)); r.veto.spikes = 9000; return vd(r).runaways.join() === "veto"; })());
const g = mk(s1, ["k"], arm(80, 1000)), chk = (r, rig, vt) => H.checks(r, { rig: rig || r.base.trials, veto: vt || r.veto.trials });
const b2 = mk(s1, ["k"], arm(80, 1000)); b2.rightLB3b = 11; const c2 = mk(s1, ["k"], arm(80, 1000)); c2.mn9.shiuIsRight = false;
const d2 = mk(s1, ["k"], arm(80, 1000)); d2.singles[1].finite = false; const e2 = mk(s1, ["k"], arm(80, 1000)); e2.vetoK.finite = false;
ok("4c off H142 or off H159's veto fails check 2; 11 right LB3b or the wrong MN9 fails check 1; a non-finite single or K arm fails check 3; all NOT WEIGHED",
   chk(g).every((x) => x.ok) && !chk(g, g.base.trials.map((t, k) => (k === 4 ? [10, 99] : t)))[1].ok && !chk(g, null, g.veto.trials.map((t, k) => (k === 9 ? [11, 14] : t)))[1].ok
   && !chk(b2)[0].ok && !chk(c2)[0].ok && !chk(d2)[2].ok && !chk(e2)[2].ok && [b2, c2, d2, e2].every((r) => vd(r).verdict === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead162Cmd.mjs"), "utf8");
ok("5 the command exports nothing, fetches the connectome and H153's annotation pin only through the pinned fetcher, and writes H162's own file",
   !/^export /m.test(cmd) && /ensureData\(\{ repoRoot, log \}\)/.test(cmd) && /ensureData\(\{ repoRoot, pins: ANNOT_PIN/.test(cmd) && /head-to-head162/.test(cmd) && !/161/.test(cmd));
console.log(fails ? `headToHead162-selfcheck: ${fails} FAILED` : "headToHead162-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
