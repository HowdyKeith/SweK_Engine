// WebGLEngine/tools/ship/headToHead149-selfcheck.mjs -- the gate for Round H149 (silencing one neuron at a time; Shiu fig 1F).
// The real connectome never enters the tree, so the screen is held on a hand graph built with the registered ids: the ranking picks the
// busiest neurons, silencing the relay that carries sugar to MN9 cuts it and silencing a side neuron does not, the controls are compared
// to the spike, and SPARSE sits on its bars.
// Sabotages (scratch worktree, each restored): T1 the 50% cut strict -> 3; T2 at most 19 -> 3; T3 silencing not applied -> 2; T4 the
// ranking ascending -> 1b, 2; T5 check 2 compares the right MN9 only -> 3d; T7 check 4 ignores the screen -> 3d; T8 the mild count on the
// 50% bar -> 3b; T9 the sugar flag lost -> 2. Two went 0 red at first: T6 (graded on the other MN9: on the hand graph A silenced both
// MN9 alike) -> row 2c now recomputes the graded rate from each arm's own trials; T10 (the 10 Hz floor strict: only 9.99 was tried) ->
// 3d now passes a control of exactly 10 Hz. Both re-sabotaged red by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead149.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H149, REGISTERED"));
ok("1 rank at 200 Hz on seeds 0-9, the top 200, screen at 100 Hz on seeds 0-4, check at 150 Hz on seeds 0-9; SPARSE is 1..20 neurons cutting by 50%; 10 Hz control floor; Shiu's MN9",
   H.RANK_HZ === 200 && H.TOP === 200 && H.SCREEN_HZ === 100 && H.CHECK_HZ === 150 && H.RANK_SEEDS.join() === "0,1,2,3,4,5,6,7,8,9" && H.SCREEN_SEEDS.join() === "0,1,2,3,4" && H.STEPS === 10000
   && H.CUT === 0.5 && H.SPARSE_MAX === 20 && H.MILD === 0.2 && H.MIN_CONTROL_HZ === 10 && H.SHIU_MN9 === F.MN9.right
   && /at least 1 and at most 20 \(10%\)/.test(sec) && /seeds 0-4/.test(sec) && /at 200 Hz, 10 trials \(seeds 0-9\)/.test(sec) && /10 Hz or more/.test(sec));
ok("1b rankTop orders by count, highest first, ties to the lower index", H.rankTop(new Float64Array([3, 9, 9, 1, 5]), 4).join() === "1,2,4,0");

// 2. a hand graph: sugar -> relay A -> both MN9 (strongly), sugar -> side neuron B -> MN9 (weakly)
const sug = F.SUGAR_GRN_630.slice(0, 20), names = [...sug, "A", "B", "C", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) { syn(s, "A", 6); syn(s, "B", 6); }
syn("A", F.MN9.left, 60); syn("A", F.MN9.right, 90); syn("B", F.MN9.right, 1); syn("B", "C", 60);
const ids = names.map(String), graph = { index: ix, ids, net: L.buildNet(names.length, pre, post, cnt) };
const rd = H.readOn(graph, { steps: 3000, top: 24, rankSeeds: [0, 1], screenSeeds: [0, 1], checkSeeds: [0], screenHz: 150 });
const by = (id) => rd.screen.find((x) => x.id === id), C = rd.control.shiu;
ok("2 on the hand graph the ranking takes the busiest neurons (A and B among them), the control fires Shiu's MN9, silencing A cuts it by half or more and silencing B by under 20%",
   rd.rank.top.length === 24 && !!by("A") && !!by("B") && C > 0 && by("A").shiu <= 0.5 * C && by("B").shiu > 0.8 * C && rd.rank.top.filter((t) => t.sugar).length === 20 && rd.sugarFound === 20,
   JSON.stringify({ control: C, A: by("A") && by("A").shiu, B: by("B") && by("B").shiu, top: rd.rank.top.map((t) => t.id).filter((x) => !sug.includes(x)) }));
const rightHz = (x) => x.trials.reduce((q, t) => q + t[1], 0) * 1e4 / 3000 / x.trials.length, leftHz = (x) => x.trials.reduce((q, t) => q + t[0], 0) * 1e4 / 3000 / x.trials.length;
ok("2c the graded rate is Shiu's MN9 (the right one by flysim's labels), read from each arm's own trials, and differs from the other MN9's on this graph",
   rd.control.shiu === rightHz(rd.control) && by("B").shiu === rightHz(by("B")) && rightHz(rd.control) !== leftHz(rd.control), JSON.stringify({ right: rightHz(rd.control), left: leftHz(rd.control) }));
let used = ""; H.readOn(graph, { steps: 10, top: 2, rankSeeds: [0], screenSeeds: [0], checkSeeds: [0], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("2b readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead149.mjs"), "utf8")));

// 3. checks and verdicts on made-up readings
const mk = (rates, extra = {}) => ({ n: 138639, sugarFound: 20, mn9: { found: 2, shiuIsRight: true },
    rank: { finite: true, top: rates.map((_, k) => ({ i: k, id: "n" + k, hz: 200 - k, sugar: k < 20 })) },
    check: { trials: H.RIG_H142.map((t) => [...t]), finite: true, shiu: 95 }, control: { trials: [], finite: true, shiu: 60 },
    screen: rates.map((hz, k) => ({ i: k, id: "n" + k, sugar: k < 20, trials: [], finite: true, shiu: hz })), ...extra });
const flat = (cutters, hz = 30) => Array.from({ length: 200 }, (_, k) => (k >= 100 && k < 100 + cutters ? hz : 60));
const vd = (r) => H.verdictOf(r, H.checks(r));
ok("3 one neuron at exactly half (30 of 60 Hz) reads SPARSE; twenty do; none reads NOT SPARSE (none); twenty-one reads NOT SPARSE (21)",
   H.checks(mk(flat(1))).every((c) => c.ok) && vd(mk(flat(1))).verdict === "SPARSE" && vd(mk(flat(20))).verdict === "SPARSE"
   && vd(mk(flat(0))).verdict === "NOT SPARSE: no neuron cuts MN9 by half" && vd(mk(flat(21))).verdict === "NOT SPARSE: 21 neurons cut MN9 by half");
ok("3b 30.01 Hz is not a 50% cut; the mild and raise counts sit on their 20% bars (47.99 and 72.01 Hz count, 48.01 and 71.99 do not; the exact bar is left to rounding)",
   vd(mk(flat(1, 30.01))).verdict === "NOT SPARSE: no neuron cuts MN9 by half"
   && (() => { const r = flat(0); r[5] = 47.99; r[6] = 48.01; r[7] = 72.01; r[8] = 71.99; const v = vd(mk(r)); return v.mild === 1 && v.up === 1; })());
const sugarCut = flat(0); sugarCut[3] = 10;
ok("3c a 50%-cutter that is a sugar GRN is named as one", vd(mk(sugarCut)).strong.length === 1 && vd(mk(sugarCut)).strong[0].sugar === true);
const off = mk(flat(1)); off.check.trials[4] = [61, 90];
const offL = mk(flat(1)); offL.check.trials[2] = [70, 108];
const low = mk(flat(1)); low.control.shiu = 9.99; const atFloor = mk(flat(1)); atFloor.control.shiu = 10; atFloor.screen[100].shiu = 5;
const dup = mk(flat(1)); dup.rank.top[7].i = 3;
const short = mk(flat(1)); short.screen.pop();
const nf = mk(flat(1)); nf.screen[150].finite = false;
const swap = mk(flat(1)); swap.mn9.shiuIsRight = false;
ok("3d a spike off H142 on either MN9 fails check 2; a 9.99 Hz control fails check 3 and exactly 10 Hz passes; a repeated or missing neuron or the wrong MN9 fails check 1; non-finite fails check 4; each NOT WEIGHED",
   !H.checks(off)[1].ok && !H.checks(offL)[1].ok && !H.checks(low)[2].ok && H.checks(atFloor)[2].ok && vd(atFloor).verdict !== "NOT WEIGHED" && !H.checks(dup)[0].ok && !H.checks(short)[0].ok && !H.checks(swap)[0].ok && !H.checks(nf)[3].ok
   && [off, low, dup, short, nf, swap].every((r) => vd(r).verdict === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead149Cmd.mjs"), "utf8");
ok("4 the command exports nothing, reads the data only through the pinned fetcher, and writes H149's own file", !/^export /m.test(cmd) && /ensureData\(/.test(cmd) && /H\.readOn\(graph/.test(cmd) && /head-to-head149/.test(cmd) && !/14[0-8]|15[0-9]/.test(cmd));
console.log(fails ? `headToHead149-selfcheck: ${fails} FAILED` : "headToHead149-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
