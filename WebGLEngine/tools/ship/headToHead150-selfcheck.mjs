// WebGLEngine/tools/ship/headToHead150-selfcheck.mjs -- the gate for Round H150 (sugar and water together drive MN9; Shiu fig 4e).
// The real connectome never enters the tree, so the grid is held on a hand graph built with the registered ids: each cell drives sugar
// and water at their own rates, Shiu's MN9 is graded, the controls are compared to the spike, and the findings sit on their bars.
// Sabotages (scratch worktree, each restored): U1 water driven at the sugar rate -> 2; U3 summates needs 2 of 4 -> 1, 3c; U4 check 3 reads
// the 260 Hz row only -> 3d; U5 monotone along sugar only -> 3b; U6 graded on the other MN9 -> 2; U7 summation against the smaller
// drive -> 3c; U8 check 2 compares the right MN9 only -> 3d. One went 0 red at first: U2 (the lower-water tolerance strict, so exactly 2 Hz
// below breaks) -- only 1.99 and 2.01 below were tried; row 3a now passes exactly 2 Hz below in both directions, and U2 re-sabotaged
// reads red at 3a by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead150.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H150, REGISTERED"));
ok("1 the grid (sugar 0/50/100/150/200 by water 0/100/180/260), 10 trials of 10,000 steps, 2 Hz tolerance, 3 of 4 inner cells, Shiu's MN9, and H147's two water rows",
   H.SUGAR.join() === "0,50,100,150,200" && H.WATER.join() === "0,100,180,260" && H.TRIALS === 10 && H.STEPS === 10000 && H.TOL_HZ === 2 && H.SUM_MIN === 3 && H.SHIU_MN9 === F.MN9.right
   && /0, 50, 100, 150 and 200 Hz by water GRNs at 0, 100, 180 and 260 Hz/.test(sec) && /less 2 Hz/.test(sec) && /at least three/.test(sec) && H.H147_WATER[180].length === 10 && H.H147_WATER[260][0].join() === "21,65");

// 2. a hand graph: sugar and water excite relay A -> both MN9, unequally
const sug = F.SUGAR_GRN_630.slice(0, 20), names = [...sug, ...F.WATER_GRN, "A", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) syn(s, "A", 6); for (const s of F.WATER_GRN) syn(s, "A", 3);
syn("A", F.MN9.left, 50); syn("A", F.MN9.right, 90);
const graph = { index: ix, net: L.buildNet(names.length, pre, post, cnt) };
const rd = H.readOn(graph, { trials: 2, steps: 3000, sugar: [0, 100], water: [0, 260] });
const c = (s, w) => rd.cells[H.key(s, w)];
ok("2 on the hand graph each cell drives sugar and water at its own rates: nothing at 0/0, each alone fires Shiu's MN9, both together fire it more, and the graded rate is the right MN9's",
   c(0, 0).shiu === 0 && c(100, 0).shiu > 0 && c(0, 260).shiu > 0 && c(100, 260).shiu > Math.max(c(100, 0).shiu, c(0, 260).shiu) && c(100, 260).shiu === c(100, 260).hz[1] && c(100, 260).hz[0] !== c(100, 260).hz[1] && rd.found.sugar === 20 && rd.found.water === 18,
   JSON.stringify(Object.fromEntries(Object.entries(rd.cells).map(([k, v]) => [k, v.hz.map((x) => +x.toFixed(1))]))));
let used = ""; H.readOn(graph, { trials: 1, steps: 10, sugar: [0], water: [0], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("2b readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead150.mjs"), "utf8")));

// 3. checks and verdicts on made-up grids
const mk = (f) => {
    const cells = {};
    for (const s of H.SUGAR) for (const w of H.WATER) { const v = f(s, w); cells[H.key(s, w)] = { sugar: s, water: w, trials: [], finite: true, hz: [v / 2, v], shiu: v }; }
    cells[H.key(150, 0)].trials = H.RIG_H142.map((t) => [...t]); cells[H.key(0, 180)].trials = H.H147_WATER[180].map((t) => [...t]); cells[H.key(0, 260)].trials = H.H147_WATER[260].map((t) => [...t]);
    return { n: 138639, found: { sugar: 20, water: 18 }, mn9: { found: 2, shiuIsRight: true }, cells };
};
const vd = (r) => H.verdictOf(r, H.checks(r));
const add = (s, w) => s * 0.5 + w * 0.2;
ok("3 an additive grid passes every check and reads ADDS UP, top at sugar 200 / water 260", H.checks(mk(add)).every((x) => x.ok) && vd(mk(add)).verdict === "ADDS UP" && vd(mk(add)).top === "s200w260");
const edgeW = mk(add); edgeW.cells[H.key(100, 260)].shiu = edgeW.cells[H.key(100, 180)].shiu - 2;
const edgeS = mk(add); edgeS.cells[H.key(100, 0)].shiu = edgeS.cells[H.key(50, 0)].shiu - 2;
ok("3a exactly 2 Hz below either lower neighbour (lower water, lower sugar) is still MONOTONE", vd(edgeW).verdict === "ADDS UP" && vd(edgeS).verdict === "ADDS UP");
const dip = (s, w) => add(s, w) - (s === 100 && w === 260 ? 0.2 * 260 - 0.2 * 180 + 2.01 : 0);
const dipOk = (s, w) => add(s, w) - (s === 100 && w === 260 ? 0.2 * 260 - 0.2 * 180 + 1.99 : 0);
ok("3b a cell more than 2 Hz below its lower-water neighbour breaks MONOTONE; 1.99 Hz below does not", vd(mk(dip)).verdict === "NOT REPRODUCED: not MONOTONE" && vd(mk(dipOk)).verdict === "ADDS UP");
// sum fails: inner cells equal max(single) + 2 exactly (not more than 2) in 2 of 4
const flat = (s, w) => (s > 0 && w > 0 && ((s === 50 && w === 100) || (s === 100 && w === 100)) ? Math.max(add(s, 0), add(0, w)) + 2 : add(s, w));
const flat1 = (s, w) => (s === 50 && w === 100 ? Math.max(add(s, 0), add(0, w)) + 2 : add(s, w));
ok("3c two inner cells no more than 2 Hz over both single drives break SUMMATES; one does not", vd(mk(flat)).verdict === "NOT REPRODUCED: not SUMMATES" && vd(mk(flat1)).verdict === "ADDS UP", JSON.stringify(vd(mk(flat)).inner));
const off = mk(add); off.cells[H.key(150, 0)].trials[4] = [61, 90];
const offL = mk(add); offL.cells[H.key(0, 180)].trials[0] = [8, 28];
const offR = mk(add); offR.cells[H.key(0, 260)].trials[9] = [25, 65];
const few = mk(add); few.found.water = 17; const swap = mk(add); swap.mn9.shiuIsRight = false; const nf = mk(add); nf.cells[H.key(200, 100)].finite = false;
ok("3d one spike off H142 fails check 2; one off either H147 row on either MN9 fails check 3; 17 water or the wrong MN9 fails check 1; non-finite fails check 4; each NOT WEIGHED",
   !H.checks(off)[1].ok && H.checks(off)[2].ok && !H.checks(offL)[2].ok && !H.checks(offR)[2].ok && !H.checks(few)[0].ok && !H.checks(swap)[0].ok && !H.checks(nf)[3].ok
   && [off, offL, offR, few, swap, nf].every((r) => vd(r).verdict === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead150Cmd.mjs"), "utf8");
ok("4 the command exports nothing, reads the data only through the pinned fetcher, and writes H150's own file", !/^export /m.test(cmd) && /ensureData\(/.test(cmd) && /H\.readOn\(graph/.test(cmd) && /head-to-head150/.test(cmd) && !/14[0-9]/.test(cmd));
console.log(fails ? `headToHead150-selfcheck: ${fails} FAILED` : "headToHead150-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
