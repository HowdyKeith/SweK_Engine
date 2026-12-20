// WebGLEngine/tools/ship/headToHead147-selfcheck.mjs -- the gate for Round H147 (water on Shiu's setup: his rate sweep, his MN9).
// The real connectome never enters the tree, so the machinery is held on a hand graph built with the registered ids: each arm drives
// its set at its own rate, Shiu's MN9 is the one graded, the controls are compared to the spike, and the two findings sit on their bars.
// Sabotages (scratch worktree, each restored; all nine red by name on the first try): S1 readOn's graded rate taken from the other
// MN9 -> 2; S2 the 20 Hz bar made strict -> 3; S3 rises needs 9 of 12 -> 1, 3b; S4 check 2 compares the right MN9 only -> 3d; S6 each
// arm driven at 150 Hz whatever its rate -> 2; S7 check 1 ignores which MN9 is Shiu's -> 3d; S8 check 4 reads the sugar arm only -> 3d;
// S9 a flat step counted as a rise -> 3b; S10 the first rate over the bar read on the other MN9 -> 3.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead147.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

// 1. the registration
const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H147, REGISTERED"));
ok("1 Shiu's 13 rates 20-260 Hz, his MN9 id (flysim's right), the 20 Hz bar, rises in 10 of 12, 10 trials of 10,000 steps, plus the 150 Hz water and sugar controls",
   H.RATES.join() === "20,40,60,80,100,120,140,160,180,200,220,240,260" && H.SHIU_MN9 === "720575940660219265" && F.MN9.right === H.SHIU_MN9 && H.BAR_HZ === 20 && H.RISES_MIN === 10
   && H.TRIALS === 10 && H.STEPS === 10000 && /at least 20 Hz/.test(sec) && /at least 10 of the 12/.test(sec) && /720575940660219265/.test(sec)
   && H.ARMS.length === 15 && H.ARMS.at(-2).id === "water150" && H.ARMS.at(-2).rate === 150 && H.ARMS.at(-1).drive.join() === "sugar" && H.ARMS.at(-1).rate === 150
   && H.ARMS.slice(0, 13).every((a, k) => a.drive.join() === "water" && a.rate === H.RATES[k]));

// 2. a hand graph: sugar and water excite relay A -> both MN9, unequally
const sug = F.SUGAR_GRN_630.slice(0, 20), names = [...sug, ...F.WATER_GRN, "A", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) syn(s, "A", 6); for (const s of F.WATER_GRN) syn(s, "A", 6);
syn("A", F.MN9.left, 50); syn("A", F.MN9.right, 90);
const graph = { index: ix, net: L.buildNet(names.length, pre, post, cnt) };
const arms = [{ id: "water40", drive: ["water"], rate: 40 }, { id: "water260", drive: ["water"], rate: 260 }, { id: "sugar150", drive: ["sugar"], rate: 150 }];
const rd = H.readOn(graph, { trials: 2, steps: 3000, arms });
const a = rd.arms;
ok("2 on the hand graph each arm drives its set at its own rate; Shiu's MN9 is the right one; more water rate fires it more",
   rd.found.sugar === 20 && rd.found.water === 18 && rd.mn9.shiuIsRight && a.water260.shiu > a.water40.shiu && a.water260.shiu === a.water260.hz[1] && a.water260.hz[0] !== a.water260.hz[1] && a.sugar150.shiu > 0,
   JSON.stringify(Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v.hz.map((x) => +x.toFixed(1))]))));
const noW = H.readOn(graph, { trials: 1, steps: 3000, arms: [{ id: "s", drive: ["sugar"], rate: 150 }], sets: { sugar: F.WATER_GRN, water: F.WATER_GRN } });
ok("2b the sets given are the sets driven (sugar given the water ids drives 18)", noW.found.sugar === 18);
let used = ""; H.readOn(graph, { trials: 1, steps: 10, arms: [arms[0]], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("2c readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead147.mjs"), "utf8")));

// 3. checks and verdicts on made-up readings
const sweepArm = (hz, other = 0) => ({ trials: [], finite: true, hz: [other, hz], shiu: hz });
const mk = (sweep, extra = {}) => {
    const arms = Object.fromEntries(H.RATES.map((x, k) => ["water" + x, sweepArm(sweep[k])]));
    arms.water150 = { ...sweepArm(12), trials: H.H146_WATER.map((t) => [...t]) };
    arms.sugar150 = { ...sweepArm(95), trials: H.RIG_H142.map((t) => [...t]) };
    return { n: 138639, found: { sugar: 20, water: 18 }, mn9: { found: 2, shiuIsRight: true }, arms, ...extra };
};
const up = (top) => H.RATES.map((x, k) => (top * (k + 1)) / 13);
const edge = mk(up(20)), ec = H.checks(edge), ev = H.verdictOf(edge, ec);
ok("3 at the bar exactly (20 Hz at 260, rising every step) every check passes and the round reads REPRODUCED", ec.every((c) => c.ok) && ev.verdict === "REPRODUCED" && ev.firstAt === 260, ev.verdict);
const v = (s) => H.verdictOf(mk(s), H.checks(mk(s))).verdict;
const flat2 = up(40); flat2[3] = flat2[2]; flat2[6] = flat2[5];
const flat3 = up(40); flat3[3] = flat3[2]; flat3[6] = flat3[5]; flat3[9] = flat3[8];
ok("3b 19.99 Hz at 260 is not WATER DRIVES; two flat steps still RISES, three do not; a sweep that ends below its start does not rise",
   v(up(19.99)) === "NOT REPRODUCED: not WATER DRIVES AT 260" && v(flat2) === "REPRODUCED" && v(flat3) === "NOT REPRODUCED: not RISES WITH RATE"
   && v([...up(40)].reverse().map((x, k) => (k === 12 ? 25 : x + 30))) === "NOT REPRODUCED: not RISES WITH RATE");
const grade = mk(up(40)); grade.arms.water260 = sweepArm(10, 50);
ok("3c the grade reads Shiu's MN9, not the other one or their mean (10 Hz on his, 50 on the other: not WATER DRIVES)", H.verdictOf(grade, H.checks(grade)).drives === false);
const off = mk(up(40)); off.arms.sugar150.trials[4] = [61, 90];
const offL = mk(up(40)); offL.arms.water150.trials[7] = [1, 8];
const offR = mk(up(40)); offR.arms.water150.trials[2] = [1, 11];
const few = mk(up(40), { found: { sugar: 20, water: 17 } }), swapped = mk(up(40), { mn9: { found: 2, shiuIsRight: false } });
const nf = mk(up(40)); nf.arms.water100.finite = false;
ok("3d one spike off H142 fails check 2; one off H146 on either MN9 fails check 3; 17 water or the wrong MN9 fails check 1; non-finite fails check 4; each NOT WEIGHED",
   !H.checks(off)[1].ok && H.checks(off)[2].ok && !H.checks(offL)[2].ok && !H.checks(offR)[2].ok && !H.checks(few)[0].ok && !H.checks(swapped)[0].ok && !H.checks(nf)[3].ok
   && [off, offL, few, swapped, nf].every((r) => H.verdictOf(r, H.checks(r)).verdict === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead147Cmd.mjs"), "utf8");
ok("4 the command exports nothing, reads the data only through the pinned fetcher, and writes H147's own file", !/^export /m.test(cmd) && /ensureData\(/.test(cmd) && /H\.readOn\(graph/.test(cmd) && /head-to-head147/.test(cmd) && !/146/.test(cmd));
console.log(fails ? `headToHead147-selfcheck: ${fails} FAILED` : "headToHead147-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
