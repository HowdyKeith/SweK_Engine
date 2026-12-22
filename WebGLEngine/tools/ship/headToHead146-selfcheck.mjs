// WebGLEngine/tools/ship/headToHead146-selfcheck.mjs -- the gate for Round H146 (water drives MN9; bitter does not and suppresses sugar).
// The real connectome never enters the tree, so the machinery is held on a hand graph built with the registered ids: each arm drives
// exactly its sets, the sugar arm is compared with H142's rig trials to the spike, and the three findings sit on their registered bars.
// Sabotages (scratch worktree, each restored): X1 each arm drives only its first set -> 2; X2 water's bar made strict -> 3; X3 bitter's
// bar inclusive -> 3b; X4 suppression read as any drop -> 3b; X6 check 1 counts sugar only -> 3c; X8 check 3 reads the sugar arm only
// -> 3c; X9 the water arm given the sugar ids -> 2. Two went 0 red at first: X5 (check 2 compares the right MN9 only; the made-up
// trial was off on the right) and X7 (an arm's mean read from the right MN9 only; the hand graph was symmetric). Fixed with a trial
// off on the left and an asymmetric hand graph; both re-sabotaged red by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead146.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

// 1. the registration and the id lists
const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H146, REGISTERED"));
const uniq = (a) => new Set(a).size === a.length;
ok("1 the bars (20 Hz, under 2 Hz, 0.8x), 10 trials of 10,000 steps at 150 Hz, and 18 water / 20 bitter distinct ids, none shared with sugar or MN9",
   H.WATER_HZ === 20 && H.BITTER_SILENT_HZ === 2 && H.SUPPRESS === 0.8 && H.TRIALS === 10 && H.STEPS === 10000 && H.RATE === 150 && /at least 20 Hz/.test(sec) && /under 2 Hz/.test(sec) && /0\.8x sugar alone/.test(sec)
   && F.WATER_GRN.length === 18 && F.BITTER_GRN.length === 20 && uniq([...F.WATER_GRN, ...F.BITTER_GRN, ...F.SUGAR_GRN_630, F.MN9.left, F.MN9.right])
   && H.ARMS.map((a) => a.id + ":" + a.drive.join("+")).join() === "sugar:sugar,water:water,bitter:bitter,sugarBitter:sugar+bitter");

// 2. a hand graph: sugar and water excite relay A -> both MN9; bitter excites inhibitor B -> A
const sug = F.SUGAR_GRN_630.slice(0, 20), names = [...sug, ...F.WATER_GRN, ...F.BITTER_GRN, "A", "B", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) syn(s, "A", 6); for (const s of F.WATER_GRN) syn(s, "A", 6); for (const s of F.BITTER_GRN) syn(s, "B", 6);
syn("A", F.MN9.left, 90); syn("A", F.MN9.right, 60); syn("B", "A", -40);
const graph = { index: ix, net: L.buildNet(names.length, pre, post, cnt) };
const rd = H.readOn(graph, { trials: 2, steps: 3000 });
const m = (a) => rd.arms[a].mean;
ok("2 on the hand graph each arm drives exactly its sets: sugar and water fire MN9, bitter alone does not, sugar+bitter fires less than sugar",
   rd.arms.sugar.hz[0] !== rd.arms.sugar.hz[1] && Object.values(rd.arms).every((a) => a.mean === (a.hz[0] + a.hz[1]) / 2) && m("sugar") > 0 && m("water") > 0 && m("bitter") === 0 && m("sugarBitter") < m("sugar") && rd.found.sugar === 20 && rd.found.water === 18 && rd.found.bitter === 20 && rd.mn9.found === 2,
   JSON.stringify(Object.fromEntries(Object.keys(rd.arms).map((k) => [k, +m(k).toFixed(1)]))));
let used = ""; H.readOn(graph, { trials: 1, steps: 10, arms: [H.ARMS[0]], step: (...a) => { used = "custom"; return L.stepCpu(...a); } });
ok("2b readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead146.mjs"), "utf8")));

// 3. checks and verdicts on made-up readings
const arm = (mean, trials = []) => ({ trials, finite: true, hz: [mean, mean], mean });
const mk = (w, b, sb, extra = {}) => ({ n: 138639, found: { sugar: 20, water: 18, bitter: 20 }, mn9: { found: 2 }, arms: { sugar: arm(79.4, H.RIG_H142.map((t) => [...t])), water: arm(w), bitter: arm(b), sugarBitter: arm(sb) }, ...extra });
const edge = mk(20, 1.99, 0.8 * 79.4), ec = H.checks(edge), ev = H.verdictOf(edge, ec);
ok("3 at the bars exactly (water 20 Hz, bitter 1.99 Hz, sugar+bitter 0.8x) every check passes and the round reads REPRODUCED", ec.every((c) => c.ok) && ev.verdict === "REPRODUCED");
const v = (w, b, sb) => H.verdictOf(mk(w, b, sb), H.checks(mk(w, b, sb))).verdict;
ok("3b just past each bar names that finding and only that one", v(19.99, 0, 10) === "NOT REPRODUCED: not WATER DRIVES" && v(30, 2, 10) === "NOT REPRODUCED: not BITTER SILENT" && v(30, 0, 0.8 * 79.4 + 0.01) === "NOT REPRODUCED: not BITTER SUPPRESSES"
   && v(0, 5, 79.4) === "NOT REPRODUCED: not WATER DRIVES, not BITTER SILENT, not BITTER SUPPRESSES");
const off = mk(30, 0, 10); off.arms.sugar.trials[4] = [61, 90];
const offL = mk(30, 0, 10); offL.arms.sugar.trials[2] = [70, 108];
const few = mk(30, 0, 10, { found: { sugar: 20, water: 17, bitter: 20 } }), nf = mk(30, 0, 10); nf.arms.water.finite = false;
ok("3c one spike off H142's rig fails check 2; 17 water found fails check 1; a non-finite arm fails check 3; each reads NOT WEIGHED",
   !H.checks(off)[1].ok && !H.checks(offL)[1].ok && H.checks(off)[0].ok && !H.checks(few)[0].ok && !H.checks(nf)[2].ok && [off, few, nf].every((r) => H.verdictOf(r, H.checks(r)).verdict === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead146Cmd.mjs"), "utf8");
ok("4 the command exports nothing and reads the data only through the pinned fetcher", !/^export /m.test(cmd) && /ensureData\(/.test(cmd) && /H\.readOn\(graph/.test(cmd));
console.log(fails ? `headToHead146-selfcheck: ${fails} FAILED` : "headToHead146-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
