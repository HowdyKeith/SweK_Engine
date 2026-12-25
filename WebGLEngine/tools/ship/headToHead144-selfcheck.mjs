// WebGLEngine/tools/ship/headToHead144-selfcheck.mjs -- the gate for Round H144 (why the right MN9 fires faster than the left).
// The real connectome never enters the tree (brain/FLYSIM_REVIEW.md), so this holds the machinery on a hand graph built with the
// registered ids: the arms silence what they name and nothing else, the control is compared with H142's rig trials to the spike,
// and the verdict sits on the registered 71 Hz bar.
// Sabotages (scratch worktree, each restored), all red by name on the first try:
//   V1 arms silence nothing -> 2b   V2 check 2 compares the left side only -> 3c   V3 the bar made strict (< 71) -> 3
//   V4 left and right swapped in the record -> 2b   V5 the verdict reads the left MN9 -> 3b   V6 check 1 ignores silenced ids not found -> 3e
//   V7 every trial on seed 0 -> 2b   V8 check 2 accepts fewer than 10 control trials -> 3d
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead144.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

// 1. the registration's numbers and ids
const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H144, REGISTERED"));
const rig = JSON.parse(fs.readFileSync(path.join(ENG, "brain/rig-results/head-to-head142.json"), "utf8"));
ok("1 the arms name the registered ids, the bar is 71 Hz, 10 trials, and RIG_H142 is H142's rig trials 0-9 to the spike",
   H.R_EXTRA.every((id) => sec.includes(id.slice(-9))) && sec.includes(H.L_INHIBITOR[0].slice(-9)) && H.EXPLAINED_HZ === 71 && /at most 71 Hz/.test(sec) && H.TRIALS === 10
   && JSON.stringify(H.RIG_H142) === JSON.stringify(rig.trials.slice(0, 10).map((t) => t.mn9)) && H.ARMS.map((a) => a.id).join() === "control,rExtra,lInhibitor");

// 2. a hand graph: the 20 found sugar ids drive relay A -> left MN9, the two R-extra relays -> right MN9, and the inhibitor -> left MN9
const sugarIds = F.SUGAR_GRN_630.slice(0, 20), names = [...sugarIds, "A", ...H.R_EXTRA, ...H.L_INHIBITOR, F.MN9.left, F.MN9.right, "idle"];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sugarIds) { syn(s, "A", 6); for (const r of H.R_EXTRA) syn(s, r, 6); syn(s, H.L_INHIBITOR[0], 4); }
syn("A", F.MN9.left, 90); for (const r of H.R_EXTRA) syn(r, F.MN9.right, 40); syn(H.L_INHIBITOR[0], F.MN9.left, -6);
const graph = { ids: names, index: ix, net: L.buildNet(names.length, pre, post, cnt) };
const rd = H.readOn(graph, { trials: 2, steps: 3000, sugarIds });
const hz = (a, k) => rd.arms[a].hz[k];
ok("2 on the hand graph both MN9 fire in the control, and every arm found what it silences", hz("control", 0) > 0 && hz("control", 1) > 0 && rd.arms.rExtra.silenced === 2 && rd.arms.lInhibitor.silenced === 1 && rd.arms.control.silenced === 0,
   JSON.stringify(Object.fromEntries(Object.entries(rd.arms).map(([k, a]) => [k, a.hz.map((x) => +x.toFixed(1))]))));
ok("2b silencing R-extra stops the right MN9 and leaves the left exactly as in the control; silencing the inhibitor raises the left and leaves the right exactly",
   hz("rExtra", 1) === 0 && JSON.stringify(rd.arms.rExtra.trials.map((t) => t[0])) === JSON.stringify(rd.arms.control.trials.map((t) => t[0]))
   && hz("lInhibitor", 0) > hz("control", 0) && JSON.stringify(rd.arms.lInhibitor.trials.map((t) => t[1])) === JSON.stringify(rd.arms.control.trials.map((t) => t[1])));
let stepUsed = ""; H.readOn(graph, { trials: 1, steps: 10, sugarIds, arms: [H.ARMS[0]], step: (...a) => { stepUsed = "custom"; return L.stepCpu(...a); } });
const src = fs.readFileSync(path.join(ENG, "tools/ship/headToHead144.mjs"), "utf8");
ok("2c readOn steps with the step it is given, and the registered default is stepCpuActive", stepUsed === "custom" && /step = L\.stepCpuActive/.test(src));

// 3. checks and verdict on made-up readings
const mk = (ctl, rr, li, extra = {}) => ({ n: 138639, sugar: { found: 20, missing: [] }, mn9: { found: 2 }, arms: {
    control: { silenced: 0, missing: [], finite: true, trials: ctl, hz: [0, 1].map((k) => ctl.reduce((s, t) => s + t[k], 0) / ctl.length) },
    rExtra: { silenced: 2, missing: [], finite: true, trials: [], hz: rr }, lInhibitor: { silenced: 1, missing: [], finite: true, trials: [], hz: li } }, ...extra });
const good = mk(H.RIG_H142.map((t) => [...t]), [61, 71], [80, 95]), gc = H.checks(good);
ok("3 a reading whose control equals the rig passes all three checks and reads EXPLAINED at exactly 71 Hz", gc.every((c) => c.ok) && H.verdictOf(good, gc).verdict === "EXPLAINED");
const over = mk(H.RIG_H142.map((t) => [...t]), [61, 71.01], [80, 95]);
ok("3b 71.01 Hz reads NOT EXPLAINED", H.verdictOf(over, H.checks(over)).verdict === "NOT EXPLAINED");
const off = mk(H.RIG_H142.map((t, k) => (k === 7 ? [t[0], t[1] + 1] : [...t])), [40, 50], [80, 95]), oc = H.checks(off);
ok("3c one spike off the rig in one trial fails check 2 by name and the round is NOT WEIGHED", !oc[1].ok && oc[0].ok && oc[2].ok && H.verdictOf(off, oc).verdict === "NOT WEIGHED");
const short = mk(H.RIG_H142.slice(0, 9).map((t) => [...t]), [40, 50], [80, 95]);
ok("3d nine control trials fail check 2", !H.checks(short)[1].ok);
const miss = mk(H.RIG_H142.map((t) => [...t]), [40, 50], [80, 95]); miss.arms.rExtra.missing = [H.R_EXTRA[0]];
const sug = mk(H.RIG_H142.map((t) => [...t]), [40, 50], [80, 95], { sugar: { found: 21, missing: [] } });
const nf = mk(H.RIG_H142.map((t) => [...t]), [40, 50], [80, 95]); nf.arms.lInhibitor.finite = false;
ok("3e a silenced id not found, or 21 sugar found, fails check 1; a non-finite arm fails check 3", !H.checks(miss)[0].ok && !H.checks(sug)[0].ok && !H.checks(nf)[2].ok && H.checks(nf)[0].ok);
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead144Cmd.mjs"), "utf8");
ok("4 the command exports nothing and reads the data only through the pinned fetcher", !/^export /m.test(cmd) && /ensureData\(/.test(cmd) && !/Connectivity_783/.test(cmd));
// 2026-12-22 (brain/BRANCH_EXPORTS_2026-12-22.md, step 3): other files read this export and no gate had named it.
//   Broken once, red by name: headToHead144.mjs "a.hz.map((x) =>" made "[...a.hz].reverse().map((x) =>"; headToHead144.mjs "SUGAR_FOUND = 20" made "SUGAR_FOUND = 19"; headToHead144.mjs "STEPS = 10000" made "STEPS = 5000".
{ const v = H.verdictOf(good, gc), t = H.report({ ...good, checks: gc, verdict: v }), u = H.report({ ...off, checks: oc, verdict: H.verdictOf(off, oc) }), few = mk(H.RIG_H142.map((x) => [...x]), [61, 71], [80, 95]); few.sugar.found = H.SUGAR_FOUND - 1;
  ok("5 report gives each arm's two rates, each check with ok or FAIL, and the verdict beside its bar; a round that was not run says only that", t.length === 1 + 3 + gc.length + 1 && t.some((l) => /^  rExtra +61\.0 \/ 71\.0   \(2 silenced\)$/.test(l)) && t.at(-1) === "[h144] EXPLAINED  (right MN9 with R-extra silenced: 71.0 Hz, bar 71)" && u.filter((l) => l.startsWith("  FAIL ")).length === 1 && u.at(-1) === "[h144] NOT WEIGHED" && H.report({ notRun: "no data" }).join() === "[h144] NOT RUN: no data", t.at(-1));
  ok("5b SUGAR_FOUND is the 20 neurons check 1 asks for (19 fail it), and STEPS is the run's default: a second of 0.1 ms steps", H.SUGAR_FOUND === 20 && gc[0].ok && !H.checks(few)[0].ok && H.STEPS === 10000 && JSON.stringify(H.readOn(graph, { trials: 1, sugarIds })) === JSON.stringify(H.readOn(graph, { trials: 1, steps: H.STEPS, sugarIds })) && JSON.stringify(H.readOn(graph, { trials: 1, sugarIds })) !== JSON.stringify(H.readOn(graph, { trials: 1, steps: 3000, sugarIds }))); }
console.log(fails ? `headToHead144-selfcheck: ${fails} FAILED` : "headToHead144-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
