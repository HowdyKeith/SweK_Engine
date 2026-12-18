// WebGLEngine/tools/ship/headToHead155-selfcheck.mjs -- the gate for Round H155 (what carries the last 16% of sugar's drive to MN9).
// The real connectome never enters the tree, so the round is held on a hand graph built with the registered ids: with the CB0553 pair
// silenced a side relay still drives MN9, it is found as a candidate, and silencing it takes the rest; the candidate rules (excitatory,
// active, ranked, capped), the H154 comparison and DIRECT INPUTS sit on their bars.
// Sabotages (scratch worktree, each restored), all red by name on the first run: S1 the silenced pair not excluded -> 3; S2 inhibitory
// inputs allowed -> 2, 2b; S3 silent inputs allowed -> 2b, 3; S4 ranked by rate alone -> 2b; S5 ties to the higher index -> 2b; S6 a cap
// of 21 -> 1, 2c; S7 the 2 Hz bar strict -> 4; S8 the half-residual bar strict -> 4; S9 check 2 on the right MN9 only -> 4b; S10 the
// all-candidates arm's finiteness ignored -> 4b. (Before these, row 3 found the pair-as-candidate bug that the registration amends.)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead155.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H155, REGISTERED"));
ok("1 sugar 100 Hz, seeds 0-29, the CB0553 pair silenced throughout, at most 20 candidates, DIRECT INPUTS at 2 Hz, half the residual; Shiu's MN9; H154's pair arm is the reference",
   H.HZ === 100 && H.SEEDS.join() === Array.from({ length: 30 }, (_, k) => k).join() && H.STEPS === 10000 && H.CAP === 20 && H.ZERO_HZ === 2 && H.HALF === 0.5 && H.SHIU_MN9 === F.MN9.right
   && H.PAIR.join() === "720575940607272649,720575940623211725" && /at most 20/.test(sec) && /2 Hz or less/.test(sec) && /\*Amended 2026-12-18 before any result:\* and not one of the two CB0553/.test(sec) && H.h154Pair().length === 30);

// 2. the candidate rules on a small graph
const net = L.buildNet(6, [0, 1, 1, 2, 3, 3, 4], [5, 5, 0, 5, 5, 0, 0], [4, 2, -1, 3, 1, 9, 7]);
const inp = H.excitatoryInputs(net, 5);
ok("2 excitatory inputs: every outgoing count positive and at least one synapse onto the target, summed (a mixed sender and a non-partner are not)",
   JSON.stringify(inp) === JSON.stringify([{ i: 0, syn: 4 }, { i: 2, syn: 3 }, { i: 3, syn: 1 }]), JSON.stringify(inp));
const c1 = H.chooseCandidates(inp, [10, 99, 0, 40, 5, 0]);
ok("2b candidates are the active ones, ranked by rate x synapses (40 x 1 = 40 = 10 x 4: ties to the lower index); a silent input is dropped", c1.qualified === 2 && c1.list.map((x) => x.i).join() === "0,3", JSON.stringify(c1));
const many = Array.from({ length: 25 }, (_, k) => ({ i: k, syn: 1 })), c2 = H.chooseCandidates(many, Array.from({ length: 25 }, (_, k) => 25 - k));
ok("2c more than 20 qualifying keeps the top 20 by score", c2.qualified === 25 && c2.list.length === 20 && c2.list[0].i === 0 && c2.list[19].i === 19);

// 3. a hand graph: sugar -> CB0553 pair -> MN9 (strong); sugar -> S (side relay) -> MN9 (weak); sugar -> X -| nothing on MN9
const sug = F.SUGAR_GRN_630.slice(0, 20), [P1, P2] = H.PAIR, names = [...sug, P1, P2, "S", "Q", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) { syn(s, P1, 6); syn(s, P2, 6); syn(s, "S", 6); }
syn(P1, F.MN9.right, 150); syn(P2, F.MN9.right, 150); syn("S", F.MN9.right, 90); syn("Q", F.MN9.right, 50);
const graph = { index: ix, ids: names.map(String), net: L.buildNet(names.length, pre, post, cnt) };
const rd = H.readOn(graph, { steps: 3000, seeds: [0, 1, 2], hz: 150 });
const cks = H.checks(rd, { ref: rd.base.trials }), v = H.verdictOf(rd, cks);
const ids = rd.arms.map((a) => a.id);
ok("3 on the hand graph, with the pair silenced, MN9 still fires; the side relay is a candidate, the silent input Q and the silenced pair (which still spikes) are not; silencing them all takes the rest: DIRECT INPUTS",
   rd.base.shiu > 2 && ids.includes("S") && !ids.includes("Q") && !ids.includes(P1) && !ids.includes(P2) && cks.every((c) => c.ok) && v.verdict === "DIRECT INPUTS" && v.rows.find((x) => x.id === "S").share >= 0.5,
   JSON.stringify({ base: rd.base.shiu, all: rd.all.shiu, ids, S: v.rows.find((x) => x.id === "S") }));
let used = ""; H.readOn(graph, { steps: 10, seeds: [0], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("3b readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead155.mjs"), "utf8")));

// 4. checks and verdicts on made-up readings
const T = (v) => Array.from({ length: 30 }, () => [3, v]);
const arm = (v) => ({ trials: T(v), finite: true, shiu: v });
const mk = (all, singles = [6, 11], base = 12) => ({ n: 138639, sugarFound: 20, pairFound: 2, mn9: { found: 2, shiuIsRight: true }, base: arm(base), qualified: singles.length,
    arms: singles.map((s, k) => ({ i: k, id: "c" + k, syn: 5, rate: 10, ...arm(s) })), all: arm(all) });
const vd = (r, ref = r.base.trials) => H.verdictOf(r, H.checks(r, { ref }));
ok("4 all candidates at exactly 2 Hz reads DIRECT INPUTS; 2.01 reads NOT DIRECT with the rate named; a single at exactly half the residual counts as removing half",
   vd(mk(2)).verdict === "DIRECT INPUTS" && vd(mk(2.01)).verdict === "NOT DIRECT: with all candidates silenced Shiu's MN9 still fires at 2.0 Hz" && vd(mk(1)).oneHalf === true && vd(mk(1, [6.01, 11])).oneHalf === false);
const capped = mk(1); capped.qualified = 25;
const off = mk(1), offRef = off.base.trials.map((t, k) => (k === 17 ? [3, 13] : t)), offL = mk(1), offLRef = offL.base.trials.map((t, k) => (k === 0 ? [4, 12] : t));
const none = mk(1, []), one = mk(1); one.pairFound = 1; const swap = mk(1); swap.mn9.shiuIsRight = false;
const nfA = mk(1); nfA.arms[1].finite = false; const nfAll = mk(1); nfAll.all.finite = false;
ok("4b capping is reported; a spike off H154 on either MN9 or a short reference fails check 2; no candidate fails check 3; one CB0553 or the wrong MN9 fails check 1; a non-finite arm or all-arm fails check 4; each NOT WEIGHED",
   vd(capped).capped === true && vd(mk(1)).capped === false && !H.checks(off, { ref: offRef })[1].ok && !H.checks(offL, { ref: offLRef })[1].ok && !H.checks(off, { ref: off.base.trials.slice(0, 29) })[1].ok
   && !H.checks(none, { ref: none.base.trials })[2].ok && !H.checks(one, { ref: one.base.trials })[0].ok && !H.checks(swap, { ref: swap.base.trials })[0].ok
   && !H.checks(nfA, { ref: nfA.base.trials })[3].ok && !H.checks(nfAll, { ref: nfAll.base.trials })[3].ok
   && vd(off, offRef).verdict === "NOT WEIGHED" && [none, one, swap, nfA, nfAll].every((r) => vd(r).verdict === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead155Cmd.mjs"), "utf8");
ok("5 the command exports nothing, reads the data only through the pinned fetcher, names types only from H153's pinned table already on disk, and writes H155's own file",
   !/^export /m.test(cmd) && /ensureData\(/.test(cmd) && /H\.readOn\(graph/.test(cmd) && /head-to-head155/.test(cmd) && /ANNOT_PIN\.annotations\.sha256/.test(cmd) && !/ensureData\(\{[^}]*ANNOT_PIN/.test(cmd));
console.log(fails ? `headToHead155-selfcheck: ${fails} FAILED` : "headToHead155-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
