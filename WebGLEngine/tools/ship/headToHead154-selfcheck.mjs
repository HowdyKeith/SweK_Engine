// WebGLEngine/tools/ship/headToHead154-selfcheck.mjs -- the gate for Round H154 (silencing the CB0553 pair together).
// The real connectome never enters the tree, so the round is held on a hand graph built with the registered ids: two parallel relays
// from sugar to MN9, each cutting part alone and most together; the H151 comparison is exact to the spike; CARRIES MOST sits on 75%.
// Sabotages (scratch worktree, each restored): S1 the 75% bar strict -> 3; S2 only one CB0553 silenced -> 2; S3 check 2 on the right MN9
// only -> 3c; S5 one CB0553 enough for check 1 -> 3c; S6 the 10 Hz floor strict -> 3c; S7 the pair's finiteness ignored -> 3c; S8 the
// independent figure as the sum -> 3b; S9 graded on the other MN9 -> 3, 3b; S10 21 sugar GRNs accepted -> 3c. One crashed instead of
// failing by name: S4 (check 2's length test dropped) indexed past a 29-trial reference -> the comparison now guards each index, and
// row 3c adds a 31-trial reference; S4 re-sabotaged goes red on 3c.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead154.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H154, REGISTERED"));
ok("1 sugar 100 Hz, seeds 0-29, the two registered CB0553 ids, CARRIES MOST at 75%, 10 Hz floor, Shiu's MN9; the singles are H151's on the same seeds",
   H.HZ === 100 && H.SEEDS.join() === Array.from({ length: 30 }, (_, k) => k).join() && H.STEPS === 10000 && H.MOST === 0.75 && H.MIN_CONTROL_HZ === 10 && H.SHIU_MN9 === F.MN9.right
   && H.PAIR.join() === "720575940607272649,720575940623211725" && H.PAIR.every((id) => sec.includes(id)) && /75% or more/.test(sec) && /seeds 0-29/.test(sec)
   && Object.keys(H.h151Reference().alone).length === 2 && H.h151Reference().control.length === 30);

// 2. a hand graph: sugar -> P1 and P2 (parallel relays) -> MN9
const sug = F.SUGAR_GRN_630.slice(0, 20), [P1, P2] = H.PAIR, names = [...sug, P1, P2, F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) { syn(s, P1, 6); syn(s, P2, 6); }
syn(P1, F.MN9.right, 150); syn(P2, F.MN9.right, 150); syn(P1, F.MN9.left, 40); syn(P2, F.MN9.left, 40);
const graph = { index: ix, ids: names.map(String), net: L.buildNet(names.length, pre, post, cnt) };
const rd = H.readOn(graph, { steps: 3000, seeds: [0, 1, 2], hz: 150 });
const alone = Object.fromEntries(H.PAIR.map((id) => [id, (() => { const one = H.readOn(graph, { steps: 3000, seeds: [0, 1, 2], hz: 150, pair: [id] }); return { trials: one.pair.trials, shiu: one.pair.shiu }; })()]));
const ref = { control: rd.control.trials, controlShiu: rd.control.shiu, alone };
const cks = H.checks(rd, { ref }), v = H.verdictOf(rd, cks, { ref });
ok("2 on the hand graph both relays are found, the control fires MN9, each relay alone cuts part of it and the pair cuts it entirely: CARRIES MOST",
   rd.pairFound === 2 && rd.sugarFound === 20 && rd.control.shiu > 0 && cks.every((c) => c.ok) && v.verdict === "CARRIES MOST" && v.cut === 1 && v.single.every((x) => x > 0 && x < 1),
   JSON.stringify({ control: rd.control.shiu, pair: rd.pair.shiu, single: v.single }));
const rightHz = (a) => a.trials.reduce((q, t) => q + t[1], 0) * 1e4 / 3000 / a.trials.length, leftHz = (a) => a.trials.reduce((q, t) => q + t[0], 0) * 1e4 / 3000 / a.trials.length;
ok("2b the verdict reads Shiu's MN9 from each arm's own trials, and the other MN9 is reported from the left column", rd.control.shiu === rightHz(rd.control) && rd.control.other === leftHz(rd.control) && rd.control.other !== rd.control.shiu);
let used = ""; H.readOn(graph, { steps: 10, seeds: [0], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("2c readOn steps with the step it is given; the registered default is stepCpuActive", used === "custom" && /step = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead154.mjs"), "utf8")));

// 3. checks and verdicts on made-up readings
const T = (v) => Array.from({ length: 30 }, () => [40, v]);
const arm = (v, other = 40) => ({ trials: T(v), finite: true, shiu: v, other });
const mk = (pair, ctl = 60) => ({ n: 138639, sugarFound: 20, pairFound: 2, mn9: { found: 2, shiuIsRight: true }, control: arm(ctl), pair: arm(pair, 20) });
const refOf = (r, a = 30, b = 36) => ({ control: r.control.trials, controlShiu: r.control.shiu, alone: { [P1]: { shiu: a }, [P2]: { shiu: b } } });
const vd = (r, ref = refOf(r)) => H.verdictOf(r, H.checks(r, { ref }), { ref });
ok("3 a pair at exactly 15 of 60 Hz (75%) CARRIES MOST; 15.01 reads NOT MOST with the cut named", vd(mk(15)).verdict === "CARRIES MOST" && vd(mk(15.01)).verdict === "NOT MOST: the pair cuts MN9 by 75.0%");
const w = vd(mk(12));
ok("3b the reported figures: singles 50% and 40%, sum 90%, independent 70%, other MN9 halved, 30 points beyond the best single",
   Math.abs(w.single[0] - 0.5) < 1e-12 && Math.abs(w.single[1] - 0.4) < 1e-12 && Math.abs(w.sum - 0.9) < 1e-12 && Math.abs(w.indep - 0.7) < 1e-12 && Math.abs(w.other - 0.5) < 1e-12 && Math.abs(w.beyondBest - 0.3) < 1e-12);
const off = mk(12), offRef = refOf(off); offRef.control = offRef.control.map((t, k) => (k === 29 ? [40, 61] : t));
const offL = mk(12), offLRef = refOf(offL); offLRef.control = offLRef.control.map((t, k) => (k === 0 ? [41, 60] : t));
const short = mk(12), shortRef = refOf(short); shortRef.control = shortRef.control.slice(0, 29);
const long = mk(12), longRef = refOf(long); longRef.control = [...longRef.control, [40, 60]];
const one = mk(12); one.pairFound = 1; const swap = mk(12); swap.mn9.shiuIsRight = false; const fewer = mk(12); fewer.sugarFound = 21;
const low = mk(5, 9.99), atFloor = mk(5, 10), nf = mk(12); nf.pair.finite = false;
ok("3c a spike off H151's control on either MN9, on trial 0 or 29, or a control one trial short or long fails check 2; one CB0553, the wrong MN9 or 21 sugar fails check 1; 9.99 Hz fails check 3 and 10 passes; non-finite fails check 4; each NOT WEIGHED",
   !H.checks(off, { ref: offRef })[1].ok && !H.checks(offL, { ref: offLRef })[1].ok && !H.checks(short, { ref: shortRef })[1].ok && !H.checks(long, { ref: longRef })[1].ok
   && !H.checks(one, { ref: refOf(one) })[0].ok && !H.checks(swap, { ref: refOf(swap) })[0].ok && !H.checks(fewer, { ref: refOf(fewer) })[0].ok
   && !H.checks(low, { ref: refOf(low) })[2].ok && H.checks(atFloor, { ref: refOf(atFloor) })[2].ok && !H.checks(nf, { ref: refOf(nf) })[3].ok
   && vd(off, offRef).verdict === "NOT WEIGHED" && [one, swap, fewer, low, nf].every((r) => vd(r).verdict === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead154Cmd.mjs"), "utf8");
ok("4 the command exports nothing, reads the data only through the pinned fetcher, and writes H154's own file", !/^export /m.test(cmd) && /ensureData\(/.test(cmd) && /H\.readOn\(graph/.test(cmd) && /head-to-head154/.test(cmd) && !/14[0-9]|15[0235-9]/.test(cmd));
console.log(fails ? `headToHead154-selfcheck: ${fails} FAILED` : "headToHead154-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
