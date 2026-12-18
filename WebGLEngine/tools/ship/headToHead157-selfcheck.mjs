// WebGLEngine/tools/ship/headToHead157-selfcheck.mjs -- the gate for Round H157 (why the two MN9 fire at different rates under sugar).
// The connectome and annotations never enter the tree, so the round is held on a hand graph and hand annotations with the registered
// ids: one-sided GRNs drive a crossing relay onto the far MN9, the drive is rate x signed synapses split by type, GRNs are counted by
// side, and IN THE DRIVE sits on its 1.2 bar and needs the right MN9 to fire faster.
// Sabotages (scratch worktree, each restored), all red by name on the first run: S1 the 1.2 bar strict -> 4; S2 the rate order ignored
// -> 4; S3 unsigned drive -> 2; S4 the partner's rate ignored -> 2, 3; S5 the split ordered by signed size -> 2b; S6 shares of the right
// total -> 2b; S7 sides swapped -> 3; S8 check 2 on the right MN9 only -> 4b; S9 unannotated GRNs accepted -> 4b; S10 the side arms'
// finiteness ignored -> 4b.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead157.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H157, REGISTERED"));
ok("1 sugar 150 Hz, seeds 0-9, the 1.2 bar, the top five types, Shiu's MN9, Shiu's 21st id; the base arm is checked against H142",
   H.HZ === 150 && H.SEEDS.join() === "0,1,2,3,4,5,6,7,8,9" && H.STEPS === 10000 && H.RATIO === 1.2 && H.TOP === 5 && H.SHIU_MN9 === F.MN9.right
   && F.SUGAR_GRN_630.includes(H.SUGAR_21ST) && H.SUGAR_21ST === "720575940620900446" && H.RIG_H142.length === 10 && /at least 1\.2 times/.test(sec) && /five cell types/.test(sec));

// 2. drive and its split on a small graph
const net = L.buildNet(5, [0, 0, 1, 2, 3], [4, 4, 4, 4, 0], [3, 2, -4, 6, 1]);
const keys = ["A", "B", "C", "D", "E"], d = H.driveOnto(net, 4, [10, 5, 0, 1, 50], (i) => keys[i]);
ok("2 drive is partner rate x signed synapses summed per partner (10 x 5 = 50, 5 x -4 = -20), keyed by type; a silent partner and a non-partner add nothing",
   d.total === 30 && d.byKey.get("A") === 50 && d.byKey.get("B") === -20 && !d.byKey.has("C") && !d.byKey.has("D"), JSON.stringify([...d.byKey]));
const R = { total: 100, byKey: new Map([["X", 60], ["Y", 30], ["Z", 10]]) }, Lf = { total: 50, byKey: new Map([["X", 40], ["Y", 0], ["W", 10]]) };
const sp = H.splitDifference(R, Lf, 3);
ok("2b the difference is split by type, largest absolute first (ties by key), each with its share of the total; types on one side only count",
   sp.diff === 50 && sp.rows.map((x) => x.key).join() === "Y,X,W" && sp.rows[0].share === 0.6 && sp.rows[2].diff === -10 && sp.rows[2].share === -0.2, JSON.stringify(sp));

// 3. a hand graph: left GRNs -> crossing relay X (left) -> right MN9 strongly; X's partner Y (right) -> left MN9, driven weakly
const sug = F.SUGAR_GRN_630.filter((id) => id !== H.SUGAR_21ST), names = [...sug, "X", "Y", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) { syn(s, "X", 6); syn(s, "Y", 2); }
syn("X", F.MN9.right, 150); syn("Y", F.MN9.left, 150);
const graph = { index: ix, ids: names.map(String), net: L.buildNet(names.length, pre, post, cnt) };
const ann = new Map([...sug.slice(0, 14).map((id) => [id, { side: "left", cell_type: "GRN" }]), ...sug.slice(14).map((id) => [id, { side: "right", cell_type: "GRN" }]),
    ["X", { side: "left", cell_type: "RELAY" }], ["Y", { side: "right", cell_type: "RELAY" }], [F.MN9.left, { side: "left", cell_type: "CB0701" }], [F.MN9.right, { side: "right", cell_type: "CB0701" }]]);
const rd = H.readOn(graph, ann, { steps: 3000, seeds: [0, 1, 2] });
const cks = H.checks(rd, { rig: rd.base.trials }), v = H.verdictOf(rd, cks);
ok("3 on the hand graph the right MN9 fires faster, its drive is higher, the split names the relay type, GRNs are counted 14 left / 6 right, the 21st is not in the table, side-only arms run: IN THE DRIVE",
   cks.every((c) => c.ok) && rd.base.shiu > rd.base.other && rd.drive.right > 1.2 * rd.drive.left && rd.split.rows[0].key === "RELAY" && rd.sides.left === 14 && rd.sides.right === 6
   && rd.sides.twentyFirst === null && rd.leftOnly.trials.length === 3 && rd.rightOnly.trials.length === 3 && v.verdict === "IN THE DRIVE",
   JSON.stringify({ base: [rd.base.shiu, rd.base.other], drive: rd.drive, sides: rd.sides, top: rd.split.rows[0] }));
ok("3b an untyped partner is keyed by its own id", (() => { const a2 = new Map(ann); a2.delete("X"); const r2 = H.readOn(graph, a2, { steps: 300, seeds: [0] }); return r2.split.rows.some((x) => x.key === "id X"); })());
let used = ""; H.readOn(graph, ann, { steps: 10, seeds: [0], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("3c readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead157.mjs"), "utf8")));

// 4. verdicts and checks on made-up readings
const T = (l, r) => Array.from({ length: 10 }, () => [l, r]);
const mk = (dr, dl, shiu = 95, other = 60) => ({ n: 138639, sugarFound: 20, mn9: { found: 2, shiuIsRight: true }, annotated: { sugar: 20, mn9: 2 },
    base: { trials: T(other, shiu), finite: true, shiu, other }, drive: { right: dr, left: dl }, split: { diff: dr - dl, rows: [] }, sides: { left: 20, right: 0, other: 0, twentyFirst: null },
    leftOnly: { trials: T(1, 1), finite: true, shiu: 1, other: 1 }, rightOnly: { trials: T(0, 0), finite: true, shiu: 0, other: 0 } });
const vd = (r) => H.verdictOf(r, H.checks(r, { rig: r.base.trials }));
ok("4 a drive ratio of exactly 1.2 reads IN THE DRIVE; 1.19 reads NOT IN THE DRIVE with the ratio named; a high ratio with the right MN9 slower does not count",
   vd(mk(120, 100)).verdict === "IN THE DRIVE" && vd(mk(119, 100)).verdict === "NOT IN THE DRIVE: D(right) / D(left) = 1.19" && vd(mk(300, 100, 50, 60)).inDrive === false);
const off = mk(120, 100), offRig = off.base.trials.map((t, k) => (k === 9 ? [60, 96] : t)), offL = mk(120, 100), offLRig = offL.base.trials.map((t, k) => (k === 0 ? [61, 95] : t));
const unann = mk(120, 100); unann.annotated.sugar = 19; const unannM = mk(120, 100); unannM.annotated.mn9 = 1;
const fewer = mk(120, 100); fewer.sugarFound = 19; const swap = mk(120, 100); swap.mn9.shiuIsRight = false; const nf = mk(120, 100); nf.rightOnly.finite = false;
ok("4b a spike off H142 on either MN9 fails check 2; an unannotated GRN or MN9 fails check 3; 19 sugar GRNs or the wrong MN9 fails check 1; a non-finite side arm fails check 4; each NOT WEIGHED",
   !H.checks(off, { rig: offRig })[1].ok && !H.checks(offL, { rig: offLRig })[1].ok && !H.checks(unann, { rig: unann.base.trials })[2].ok && !H.checks(unannM, { rig: unannM.base.trials })[2].ok
   && !H.checks(fewer, { rig: fewer.base.trials })[0].ok && !H.checks(swap, { rig: swap.base.trials })[0].ok && !H.checks(nf, { rig: nf.base.trials })[3].ok
   && H.verdictOf(off, H.checks(off, { rig: offRig })).verdict === "NOT WEIGHED" && [unann, unannM, fewer, swap, nf].every((r) => vd(r).verdict === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead157Cmd.mjs"), "utf8");
ok("5 the command exports nothing, fetches the connectome and H153's annotation pin only through the pinned fetcher, and writes H157's own file",
   !/^export /m.test(cmd) && /ensureData\(\{ repoRoot, log \}\)/.test(cmd) && /ensureData\(\{ repoRoot, pins: ANNOT_PIN/.test(cmd) && /head-to-head157/.test(cmd));
console.log(fails ? `headToHead157-selfcheck: ${fails} FAILED` : "headToHead157-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
