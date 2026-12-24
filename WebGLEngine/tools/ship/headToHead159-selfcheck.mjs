// WebGLEngine/tools/ship/headToHead159-selfcheck.mjs -- the gate for Round H159 (matched right-side sugar GRNs; by-type screen).
// The connectome and annotations never enter the tree, so the round is held on a hand graph: Shiu's 20 (left) feed a typed relay P on
// the left that drives the right MN9; twenty right "good" GRNs feed P on the right (the mirror) that drives the left MN9; three right
// LB3b "bad" GRNs feed a typed Q that inhibits both MN9; two left decoys feed Q on the left. The matching rule must pick the twenty good,
// recover all of Shiu's 20 on the left, call MATCHED HOLDS, and name LB3b alone as suppressing.
// Sabotages (2026-12-18, scratch worktree, each restored): S1 the right match unmirrored -> red 3; S2 a candidate's own profile kept in
// its mean -> red 2b; S3 signed synapse counts -> red 2, 2b; S4 ties by reverse id -> red 2b, 3; S5 the nerve dropped from candidates ->
// GREEN at first (M.ok's own nerve test caught the run, so 3c passed); 3c now tests candidates() directly and S5 is red 3c; S6 drives
// bar strict -> red 4; S7 holds without the balance -> red 4; S8 suppress bar strict -> red 4; S9 recovery bar 11 -> red 4b; S10 the
// finite check skips the type groups -> red 4b. All ten red by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead159.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H159, REGISTERED"));
ok("1 150 Hz, seeds 0-9, M of 20, left recovery 12, bars 0.5 / 0.8 / 0.8 / 0.5, MxLbN gustatory, Shiu's MN9 right; the registration says so",
   H.HZ === 150 && H.SEEDS.join() === "0,1,2,3,4,5,6,7,8,9" && H.STEPS === 10000 && H.M_SIZE === 20 && H.LEFT_RECOVER === 12 && H.DRIVES === 0.5 && H.HOLDS === 0.8 && H.BALANCE === 0.8
   && H.SUPPRESS === 0.5 && H.NERVE === "MxLbN" && H.CLASS === "gustatory" && H.SHIU_MN9 === F.MN9.right && H.RIG_H142.length === 10
   && /at least 12 of Shiu's 20/.test(sec) && /at least 0\.5 times/.test(sec) && /by at least 50%/.test(sec) && /top 20 by score, ties broken by id/.test(sec));

// a tiny graph for the profile maths
const mini = (() => {
    const names = ["a", "b", "pl", "pr", "u"], ix = new Map(names.map((x, i) => [x, i]));
    const net = L.buildNet(5, [0, 0, 1, 0], [2, 3, 3, 4], [5, -2, 7, 9]);
    return { index: ix, ids: names, net };
})();
const mann = new Map([["pl", { side: "left", cell_type: "P" }], ["pr", { side: "right", cell_type: "P" }], ["u", { side: "left", cell_type: "" }]]);
const pa = H.profileOf(mini, mann, "a"), pm = H.profileOf(mini, mann, "a", true), pb = H.profileOf(mini, mann, "b");
ok("2 a profile sums |synapses| by type and side over typed partners only; mirroring swaps the sides; cosine is 1 for equal and 0 for disjoint",
   pa.get("P|left") === 5 && pa.get("P|right") === 2 && !pa.has("|left") && pa.size === 2 && pm.get("P|right") === 5 && pm.get("P|left") === 2
   && Math.abs(H.cosine(pb, new Map([["P|right", 1]])) - 1) < 1e-12 && H.cosine(pb, new Map([["Q|right", 3]])) === 0 && H.cosine(new Map(), pb) === 0);
const rk = H.rankBy(mini, mann, ["b", "a"], ["a"], false, 2);
ok("2b rankBy leaves a candidate's own profile out of its mean, and breaks ties by id", rk.length === 2 && rk[0].id === "b" && rk[1].id === "a" && rk[1].score === 0
   && H.rankBy(mini, mann, ["b", "a"], ["pl"], false, 2).map((x) => x.id).join() === "a,b");

// 3. the hand graph
const sug = F.SUGAR_GRN_630.filter((id) => id !== "720575940620900446"), good = Array.from({ length: 20 }, (_, k) => "g" + String(k).padStart(2, "0")), bad = ["b0", "b1", "b2"], dec = ["d0", "d1"];
const names = [...sug, ...good, ...bad, ...dec, "PL", "PR", "QL", "QR", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) syn(s, "PL", 6);
for (const r of good) syn(r, "PR", 6);
for (const r of bad) syn(r, "QR", 30);
for (const r of dec) syn(r, "QL", 30);
syn("PL", F.MN9.right, 150); syn("PR", F.MN9.left, 150); syn("QR", F.MN9.right, -250); syn("QR", F.MN9.left, -250);
const graph = { index: ix, ids: names.map(String), net: L.buildNet(names.length, pre, post, cnt) };
const gus = (side, type) => ({ side, cell_type: type, cell_class: "gustatory", nerve: "MxLbN" });
const ann = new Map([...sug.map((id) => [id, gus("left", "LB3c")]), ...good.map((id) => [id, gus("right", "LB3c")]), ...bad.map((id) => [id, gus("right", "LB3b")]), ...dec.map((id) => [id, gus("left", "LB1a")]),
    ["PL", { side: "left", cell_type: "P", cell_class: "", nerve: "" }], ["PR", { side: "right", cell_type: "P", cell_class: "", nerve: "" }],
    ["QL", { side: "left", cell_type: "Q", cell_class: "", nerve: "" }], ["QR", { side: "right", cell_type: "Q", cell_class: "", nerve: "" }], ["notInCon", gus("right", "LB3c")]]);
const rd = H.readOn(graph, ann, { steps: 3000, seeds: [0, 1, 2], types: ["LB3b", "LB3c"] });
const cks = H.checks(rd, { rig: rd.leftOnly.trials }), v = H.verdictOf(rd, cks);
ok("3 on the hand graph M is the twenty good right GRNs (not the LB3b, not one absent from the connectome); the left rule recovers all 20; MATCHED HOLDS; LB3b alone suppresses",
   rd.M.ids.join() === good.join() && rd.M.ok && rd.leftRecovered === 20 && cks.every((c) => c.ok) && v.drives && v.holds && v.verdict === "MATCHED HOLDS; suppresses: LB3b" && rd.byType.LB3b.count === 3 && rd.byType.LB3c.count === 20,
   JSON.stringify({ M: rd.M.byType, base: rd.leftOnly.shiu, m: [rd.mOnly.shiu, rd.mOnly.other], both: [rd.both.shiu, rd.both.other], b: rd.byType.LB3b.shiu, v: v.verdict }));
let used = ""; H.readOn(graph, ann, { steps: 10, seeds: [0], types: ["LB3b"], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("3b readOn steps with the step it is given; the registered default is stepCpuActive; the default groups are H158's four types",
   used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead159.mjs"), "utf8")) && H.TYPES.join() === "LB3b,LB3c,LB3d,LB4b");
const ann2 = new Map(ann); for (const g of good.slice(0, 18)) ann2.set(g, { ...ann.get(g), nerve: "PhN" });
const rd2 = H.readOn(graph, ann2, { steps: 10, seeds: [0], types: [] });
ok("3c candidates are the gustatory MxLbN neurons in the connectome: with 18 good GRNs moved to another nerve, M has fewer than 20 or takes the bad ones, and check 3 fails",
   !H.checks(rd2, { rig: [[0, 0]] })[2].ok && H.candidates(graph, ann2, "right").join() === [...good.slice(18), ...bad].sort().join()
   && H.candidates(graph, ann, "left").length === 22 && !H.candidates(graph, ann, "right").includes("notInCon"));

// 4. verdicts and checks on made-up readings
const T = (l, r) => Array.from({ length: 10 }, () => [l, r]);
const arm = (shiu, other) => ({ trials: T(other, shiu), finite: true, shiu, other });
const mk = (m, both, groups = { LB3b: [40, 30], LB3c: [96, 60] }) => ({ n: 1, sugarFound: 20, mn9: { found: 2, shiuIsRight: true }, M: { ids: [], scores: [0], byType: {}, ok: true }, leftRecovered: 14,
    leftOnly: arm(100, 60), mOnly: arm(...m), both: arm(...both), byType: Object.fromEntries(Object.entries(groups).map(([t, a]) => [t, { count: 1, ...arm(...a) }])) });
const vd = (r) => H.verdictOf(r, H.checks(r, { rig: r.leftOnly.trials }));
ok("4 M alone at exactly 0.5 drives and 0.49 does not; both at exactly 0.8 holds and 0.79 does not; balance 0.8 passes and below fails; a 50% cut suppresses and 49% does not",
   vd(mk([40, 50], [80, 64])).verdict === "MATCHED HOLDS; suppresses: LB3b" && vd(mk([40, 49], [80, 64])).verdict === "NOT HOLDS: not M DRIVES; suppresses: LB3b"
   && vd(mk([40, 50], [79, 64])).verdict === "NOT HOLDS: not BILATERAL HOLDS; suppresses: LB3b" && vd(mk([40, 50], [90, 71])).holds === false && vd(mk([40, 50], [90, 72])).holds === true
   && vd(mk([40, 50], [80, 64], { LB3b: [50, 1], LB3d: [51, 1] })).suppress.join() === "LB3b" && vd(mk([10, 10], [10, 10], { LB3c: [99, 9] })).verdict === "NOT HOLDS: not M DRIVES, not BILATERAL HOLDS; suppresses: NONE");
const offR = mk([40, 50], [80, 64]), offRig = offR.leftOnly.trials.map((t, k) => (k === 3 ? [60, 99] : t)), offL = mk([40, 50], [80, 64]), offLRig = offL.leftOnly.trials.map((t, k) => (k === 9 ? [59, 100] : t));
const badM = mk([40, 50], [80, 64]); badM.M.ok = false; const lowRec = mk([40, 50], [80, 64]); lowRec.leftRecovered = 11; const okRec = mk([40, 50], [80, 64]); okRec.leftRecovered = 12;
const swap = mk([40, 50], [80, 64]); swap.mn9.shiuIsRight = false; const nfG = mk([40, 50], [80, 64]); nfG.byType.LB3c.finite = false; const nfM = mk([40, 50], [80, 64]); nfM.mOnly.finite = false;
ok("4b off H142 on either MN9 fails check 2; a bad M or a left recovery of 11 fails check 3 (12 passes); the wrong MN9 fails check 1; a non-finite group or M arm fails check 4; all NOT WEIGHED",
   !H.checks(offR, { rig: offRig })[1].ok && !H.checks(offL, { rig: offLRig })[1].ok && !H.checks(badM, { rig: badM.leftOnly.trials })[2].ok && !H.checks(lowRec, { rig: lowRec.leftOnly.trials })[2].ok
   && H.checks(okRec, { rig: okRec.leftOnly.trials })[2].ok && !H.checks(swap, { rig: swap.leftOnly.trials })[0].ok && !H.checks(nfG, { rig: nfG.leftOnly.trials })[3].ok && !H.checks(nfM, { rig: nfM.leftOnly.trials })[3].ok
   && [badM, lowRec, swap, nfG, nfM].every((r) => vd(r).verdict === "NOT WEIGHED") && H.verdictOf(offR, H.checks(offR, { rig: offRig })).verdict === "NOT WEIGHED");
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead159Cmd.mjs"), "utf8");
ok("5 the command exports nothing, fetches the connectome and H153's annotation pin only through the pinned fetcher, and writes H159's own file",
   !/^export /m.test(cmd) && /ensureData\(\{ repoRoot, log \}\)/.test(cmd) && /ensureData\(\{ repoRoot, pins: ANNOT_PIN/.test(cmd) && /head-to-head159/.test(cmd) && !/158/.test(cmd));
// 2026-12-22 (brain/BRANCH_EXPORTS_2026-12-22.md, step 3): other files read this export and no gate had named it.
//   Broken once, red by name: headToHead159.mjs "`[h159] M only: ${f(r.mOnly)}`" made "`[h159] M only: ${f(r.both)}`".
{ const r = mk([40, 50], [80, 64]), c = H.checks(r, { rig: r.leftOnly.trials }), v = H.verdictOf(r, c), t = H.report({ ...r, checks: c, verdict: v });
  ok("6 report gives each arm and each added type its rates with Shiu's side named, the cuts, and the verdict; not run says only that", t.includes("[h159] M only: Shiu's (right) 40.0, left 50.0 Hz") && t.includes("[h159] Shiu's 20 + M: Shiu's (right) 80.0, left 64.0 Hz") && t.includes("[h159] Shiu's 20 + right LB3c (1): Shiu's (right) 96.0, left 60.0 Hz") && /left rule recovers 14 of Shiu's 20$/.test(t[0]) && /^  drives true; holds true; balance 0\.80; cut \{"LB3b":0\.6,"LB3c":0\.04\}$/.test(t.at(-2)) && t.at(-1) === "[h159] MATCHED HOLDS; suppresses: LB3b" && H.report({ notRun: "no data" }).join() === "[h159] NOT RUN: no data", t.at(-2)); }
console.log(fails ? `headToHead159-selfcheck: ${fails} FAILED` : "headToHead159-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
