// WebGLEngine/tools/ship/headToHead158-selfcheck.mjs -- the gate for Round H158 (sugar on both sides).
// The connectome and annotations never enter the tree, so the round is held on a hand graph and hand annotations with the registered
// ids: right-side neurons are chosen by the four types and side, each side's GRNs drive the far MN9 through a crossing relay, and
// MIRROR / BALANCED / SYMMETRIC sit on their bars (left faster right-only; 0.8 both).
// Sabotages (2026-12-18, scratch worktree, each restored): S1 balance bar 0.79 -> red rows 1, 4; S2 >= to > -> red row 4 (exactly 0.8);
// S3 mirror reversed -> red rows 3, 4; S4 nerve unchecked -> red 3c; S5 class unchecked -> red 3c; S6 MN9 side unchecked -> red 4b;
// S7 only the left-only arm's finiteness checked -> red 4b; S8 both MN9 silent counted balanced -> red 4; S9 LB3d dropped from the types
// -> red rows 1, 3, 3c; S10 verdict ignores failures -> red 4. All ten red by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead158.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H158, REGISTERED"));
ok("1 sugar 150 Hz, seeds 0-9, the four types, MxLbN, gustatory, the 0.8 balance; Shiu's MN9; the left-only arm is checked against H142",
   H.HZ === 150 && H.SEEDS.join() === "0,1,2,3,4,5,6,7,8,9" && H.STEPS === 10000 && H.TYPES.join() === "LB3b,LB3c,LB3d,LB4b" && H.NERVE === "MxLbN" && H.CLASS === "gustatory"
   && H.BALANCE === 0.8 && H.SHIU_MN9 === F.MN9.right && H.RIG_H142.length === 10 && /LB3b, LB3c, LB3d or LB4b/.test(sec) && /at least 0\.8 times/.test(sec));
const pa = H.parseAnnotations("nerve\troot_id\tcell_class\tside\tcell_type\tx\nMxLbN\t7\tgustatory\tright\tLB3c\t1\n");
ok("2 annotations parse by column name; a missing column is refused", pa.get("7").nerve === "MxLbN" && pa.get("7").cell_type === "LB3c" && (() => { try { H.parseAnnotations("root_id\tside\n1\tleft\n"); return false; } catch (e) { return /missing columns/.test(e.message); } })());

// 3. a hand graph: Shiu's 20 (left) -> X (left) -> right MN9; four right neurons of the types -> Y (right) -> left MN9
const sug = F.SUGAR_GRN_630.filter((id) => id !== "720575940620900446"), Rn = ["r1", "r2", "r3", "r4"], names = [...sug, ...Rn, "rOff", "rNo", "X", "Y", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) syn(s, "X", 6);
for (const r of Rn) syn(r, "Y", 30);
syn("X", F.MN9.right, 150); syn("Y", F.MN9.left, 150); syn("rOff", "Y", 30);
const graph = { index: ix, ids: names.map(String), net: L.buildNet(names.length, pre, post, cnt) };
const g = (side, type, extra = {}) => ({ side, cell_type: type, cell_class: "gustatory", nerve: "MxLbN", ...extra });
const ann = new Map([...sug.map((id, k) => [id, g("left", H.TYPES[k % 4])]), ...Rn.map((id, k) => [id, g("right", H.TYPES[k])]), ["rOff", g("right", "LB5a")], ["notInCon", g("right", "LB3c")],
    ["X", { side: "left", cell_type: "RX", cell_class: "", nerve: "" }], ["Y", { side: "right", cell_type: "RY", cell_class: "", nerve: "" }]]);
const rd = H.readOn(graph, ann, { steps: 3000, seeds: [0, 1, 2] });
const cks = H.checks(rd, { rig: rd.leftOnly.trials }), v = H.verdictOf(rd, cks);
ok("3 on the hand graph R is the four right neurons of the types (not another type, not one absent from the connectome); right only drives the left MN9 harder; both sides balance: SYMMETRIC",
   rd.R.ids.join() === "r1,r2,r3,r4" && rd.R.byType.LB3c === 1 && cks.every((c) => c.ok) && v.mirror && v.balanced && v.verdict === "SYMMETRIC" && rd.leftOfTypes.count === 20 && rd.leftOfTypes.shiuAll === true,
   JSON.stringify({ R: rd.R.ids, right: [rd.rightOnly.shiu, rd.rightOnly.other], both: [rd.both.shiu, rd.both.other], v }));
let used = ""; H.readOn(graph, ann, { steps: 10, seeds: [0], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("3b readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead158.mjs"), "utf8")));
const badNerve = new Map(ann); badNerve.set("r2", g("right", "LB3c", { nerve: "PhN" }));
const badClass = new Map(ann); badClass.set("r3", g("right", "LB3d", { cell_class: "mechanosensory" }));
ok("3c an R neuron on another nerve or of another class fails check 3", !H.checks(H.readOn(graph, badNerve, { steps: 10, seeds: [0] }), { rig: [[0, 0]] })[2].ok && !H.checks(H.readOn(graph, badClass, { steps: 10, seeds: [0] }), { rig: [[0, 0]] })[2].ok);

// 4. verdicts and checks on made-up readings
const T = (l, r) => Array.from({ length: 10 }, () => [l, r]);
const arm = (shiu, other) => ({ trials: T(other, shiu), finite: true, shiu, other });
const mk = (right, both) => ({ n: 138639, sugarFound: 20, mn9: { found: 2, shiuIsRight: true }, R: { ids: ["a"], byType: {}, ok: true }, leftOfTypes: { count: 52, byType: {}, shiuAll: false },
    leftOnly: arm(95, 60), rightOnly: arm(...right), both: arm(...both) });
const vd = (r) => H.verdictOf(r, H.checks(r, { rig: r.leftOnly.trials }));
ok("4 a both-sides balance of exactly 0.8 is BALANCED and 0.79 is not; right only with the MN9 equal is not MIRROR; failures are named; both MN9 silent is not BALANCED",
   vd(mk([50, 60], [80, 100])).verdict === "SYMMETRIC" && vd(mk([50, 60], [79, 100])).verdict === "NOT SYMMETRIC: not BALANCED" && vd(mk([60, 60], [100, 100])).verdict === "NOT SYMMETRIC: not MIRROR"
   && vd(mk([70, 60], [10, 100])).verdict === "NOT SYMMETRIC: not MIRROR, not BALANCED" && vd(mk([50, 60], [0, 0])).balanced === false);
const off = mk([50, 60], [80, 100]), offRig = off.leftOnly.trials.map((t, k) => (k === 4 ? [60, 96] : t)), offL = mk([50, 60], [80, 100]), offLRig = offL.leftOnly.trials.map((t, k) => (k === 9 ? [61, 95] : t));
const noR = mk([50, 60], [80, 100]); noR.R.ok = false; const swap = mk([50, 60], [80, 100]); swap.mn9.shiuIsRight = false; const nf = mk([50, 60], [80, 100]); nf.both.finite = false;
ok("4b a spike off H142 on either MN9 fails check 2; a bad R fails check 3; the wrong MN9 fails check 1; a non-finite arm fails check 4; each NOT WEIGHED",
   !H.checks(off, { rig: offRig })[1].ok && !H.checks(offL, { rig: offLRig })[1].ok && !H.checks(noR, { rig: noR.leftOnly.trials })[2].ok && !H.checks(swap, { rig: swap.leftOnly.trials })[0].ok && !H.checks(nf, { rig: nf.leftOnly.trials })[3].ok
   && H.verdictOf(off, H.checks(off, { rig: offRig })).verdict === "NOT WEIGHED" && [noR, swap, nf].every((r) => vd(r).verdict === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead158Cmd.mjs"), "utf8");
ok("5 the command exports nothing, fetches the connectome and H153's annotation pin only through the pinned fetcher, and writes H158's own file",
   !/^export /m.test(cmd) && /ensureData\(\{ repoRoot, log \}\)/.test(cmd) && /ensureData\(\{ repoRoot, pins: ANNOT_PIN/.test(cmd) && /head-to-head158/.test(cmd));
// 2026-12-22 (brain/BRANCH_EXPORTS_2026-12-22.md, step 3): other files read this export and no gate had named it.
//   Broken once, red by name: headToHead158.mjs "&& index.has(id)" made "&& true"; headToHead158.mjs "Shiu's (right) ${a.shiu" made "Shiu's (right) ${a.other".
{ const w = (side, cell_type) => ({ side, cell_type }), mine = new Map([["b", w("right", "LB3b")], ["a", w("right", "LB3b")], ["c", w("left", "LB3b")], ["d", w("right", "LB5a")], ["e", w("right", "LB4b")], ["f", w("right", "LB3d")]]), index = new Map(["a", "b", "c", "d", "f"].map((id, i) => [id, i]));
  const right = H.ofTypes(mine, index, "right"), one = H.ofTypes(mine, index, "right", ["LB5a"]);
  ok("6 ofTypes takes the asked side, the asked types and only neurons the connectome holds, in id order, and counts each type", right.ids.join() === "a,b,f" && JSON.stringify(right.byType) === '{"LB3b":2,"LB3c":0,"LB3d":1,"LB4b":0}' && one.ids.join() === "d" && H.ofTypes(mine, index, "left").ids.join() === "c", right.ids.join());
  const r = mk([50, 60], [79, 100]), c = H.checks(r, { rig: r.leftOnly.trials }), v = H.verdictOf(r, c), t = H.report({ ...r, checks: c, verdict: v });
  ok("6b report keeps Shiu's side and the other apart in all three arms and ends with the verdict; not run says only that", t.includes("[h158] left only: Shiu's (right) 95.0, left 60.0 Hz") && t.includes("[h158] right only: Shiu's (right) 50.0, left 60.0 Hz") && t.includes("[h158] both: Shiu's (right) 79.0, left 100.0 Hz") && t.at(-2) === "  mirror true; balance (both) 0.79" && t.at(-1) === "[h158] NOT SYMMETRIC: not BALANCED" && t.length === 4 + c.length + 2 && H.report({ notRun: "no data" }).join() === "[h158] NOT RUN: no data", t.at(-2)); }
console.log(fails ? `headToHead158-selfcheck: ${fails} FAILED` : "headToHead158-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
