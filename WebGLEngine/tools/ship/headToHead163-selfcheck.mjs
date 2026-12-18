// WebGLEngine/tools/ship/headToHead163-selfcheck.mjs -- the gate for Round H163 (runaway onset, alone, at 75 Hz, H158 recount, steppers).
// The connectome and annotations never enter the tree, so the round is held on a hand graph: Shiu's 20 drive the right MN9 through a relay;
// twelve right LB3b each excite every neuron of an 80-neuron recurrent pool, which runs away once five of them are driven together (and
// with all twelve without sugar, and at 75 Hz). The verdict must be ONSET k = 5; RUNAWAY ALONE; RUNAWAY AT 75; H158 RUNAWAY; STEPPERS AGREE.
// Sabotages (2026-12-18, scratch worktree, each restored): S1 the cumulative arms ignoring H162's order -> GREEN at first (all twelve
// hand LB3b were alike); rb11 is now strong and row 2b catches it; S2 k off by one -> red 2; S3 runaway at >= 5x, S4 H162's k = 12 unused,
// S5 H162's k = 1 unused, S8 H158 read from one arm only -> red 4 each; S6 the alone arm with sugar, S7 the 75 Hz arm at 150 -> GREEN at
// first (no row read those arms' inputs); row 2b now checks the alone arm's silent MN9 and the 75 Hz arm's lower MN9, red each; S9 differing
// neurons not counted -> red 3; S10 Base spikes unchecked, S11 the order's count unchecked, S12 the finite check skipping cumulative arms
// -> red 4b each; S13 both steppers the fast one -> GREEN at first; row 3 now checks the defaults, red. All thirteen red by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead163.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuPort.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H163, REGISTERED"));
const ref162 = H.h162Reference();
ok("1 150 and 75 Hz, seeds 0-9, 12 right LB3b, 44 for H158, runaway 5x, a 1,000-step stepper slice; the registration says so; H162's order puts 720575940629884119 first",
   H.HZ === 150 && H.LOW_HZ === 75 && H.SEEDS.join() === "0,1,2,3,4,5,6,7,8,9" && H.STEPS === 10000 && H.RIGHT_LB3B === 12 && H.H158_R === 44 && H.RUNAWAY_X === 5 && H.SLICE === 1000
   && ref162.order.length === 12 && ref162.order[0] === "720575940629884119" && ref162.baseSpikes === 15821 && ref162.k12 === 785015.5
   && /above 5 times Base's/.test(sec) && /k = 2 to 11/.test(sec) && /seed 0, 1,000 steps/.test(sec));

// 2. the hand graph
const sug = F.SUGAR_GRN_630.filter((id) => id !== "720575940620900446"), rb = Array.from({ length: 12 }, (_, k) => "rb" + String(k).padStart(2, "0")), pool = Array.from({ length: 80 }, (_, k) => "E" + k);
const names = [...sug, ...rb, ...pool, "PL", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) syn(s, "PL", 6);
syn("PL", F.MN9.right, 150);
for (const r of rb) for (const e of pool) syn(r, e, r === "rb11" ? 40 : 6);
for (const a of pool) for (const b of pool) if (a !== b) syn(a, b, 20);
const graph = { index: ix, ids: names.map(String), net: L.buildNet(names.length, pre, post, cnt) };
const gus = (side, type) => ({ side, cell_type: type, cell_class: "gustatory", nerve: "MxLbN" });
const ann = new Map([...sug.map((id) => [id, gus("left", "LB3c")]), ...rb.map((id) => [id, gus("right", "LB3b")])]);
const rd = H.readOn(graph, ann, { steps: 3000, seeds: [0, 1], ref: { order: rb, baseSpikes: 0, k1: 0, k12: 0 }, slice: 300 });
const href = { order: rb, baseSpikes: rd.base.spikes, k1: rd.cumulative[2].spikes - 1, k12: rd.cumulative[11].spikes };
const cks = H.checks({ ...rd, h158R: 44 }, { rig: rd.base.trials, ref: href }), v = H.verdictOf(rd, cks, { ref: href });
ok("2 on the hand graph the pool runs away from k = 5; alone and at 75 Hz too; H158's set (here the twelve) too; the steppers agree and count the same spikes",
   cks.every((c) => c.ok) && v.verdict === "ONSET k = 5; RUNAWAY ALONE; RUNAWAY AT 75; H158 RUNAWAY; STEPPERS AGREE" && rd.steppers.spikesRef === rd.steppers.spikesActive && rd.steppers.spikesRef > 0
   && rd.orderFound === 12 && rd.h158R === 12,
   JSON.stringify({ base: rd.base.spikes, k: Object.fromEntries(Object.entries(rd.cumulative).map(([k, a]) => [k, Math.round(a.spikes)])), alone: rd.alone.spikes, low: rd.low.spikes, st: rd.steppers, v: v.verdict }));
const rd2 = H.readOn(graph, ann, { steps: 3000, seeds: [0, 1], ref: { order: [...rb].reverse(), baseSpikes: 0, k1: 0, k12: 0 }, slice: 10 });
ok("2b the cumulative arms follow the given order: with the strong rb11 first, k = 2 runs away, where in id order it does not; the 12-alone arm has no sugar (Shiu's MN9 silent) and the 75 Hz arm drives MN9 less than Base",
   rd2.cumulative[2].spikes > 5 * rd.base.spikes && rd.cumulative[2].spikes < 5 * rd.base.spikes && rd.alone.shiu === 0 && rd.low.shiu > 0 && rd.low.shiu < rd.base.shiu,
   JSON.stringify({ k2rev: rd2.cumulative[2].spikes, k2: rd.cumulative[2].spikes, alone: rd.alone.shiu, low: rd.low.shiu, base: rd.base.shiu }));
let st = H.compareSteppers(graph.net, L.inputsOf(names.length, { rate: (() => { const x = new Float64Array(names.length); for (const r of rb) x[ix.get(r)] = 150; return x; })(), silenced: new Uint8Array(names.length) }), { steps: 200, fast: (net, inp, s, steps, o) => { L.stepCpuActive(net, inp, s, steps, o); s.counts[3] += 1; s.counts[7] += 2; } });
ok("3 compareSteppers counts every neuron that differs and both totals; its defaults are the plain port (stepCpu) against the fast one (stepCpuActive)", st.differ === 2 && st.spikesActive === st.spikesRef + 3
   && /ref = L\.stepCpu, fast = L\.stepCpuActive/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead163.mjs"), "utf8")));

// 4. verdicts and checks on made-up readings
const T = (l, r) => Array.from({ length: 10 }, () => [l, r]), arm = (sp) => ({ trials: T(60, 95), finite: true, shiu: 95, other: 60, spikes: sp });
const mk = (cum, alone, low, hr, hb, differ = 0) => ({ n: 1, sugarFound: 20, rightLB3b: 12, orderFound: 12, h158R: 44, mn9: { found: 2, shiuIsRight: true }, base: arm(1000),
    cumulative: Object.fromEntries(Array.from({ length: 10 }, (_, j) => [j + 2, arm(cum[j])])), alone: arm(alone), low: arm(low), h158Right: arm(hr), h158Both: arm(hb), steppers: { differ, spikesRef: 1, spikesActive: 1 } });
const R = { order: [], baseSpikes: 1000, k1: 1000, k12: 50000 }, vd = (r, rr = R) => H.verdictOf(r, H.checks(r, { rig: r.base.trials, ref: rr }), { ref: rr }).verdict;
const flat = Array(10).fill(1000), step3 = [1000, 5001, 9000, 9000, 9000, 9000, 9000, 9000, 9000, 9000];
ok("4 a runaway is over exactly 5x (5,000 is not); ONSET is the first k over it, using H162's k = 1 and k = 12; NO ONSET if none; each other verdict reads its own arm; STEPPERS DIFFER names the count",
   vd(mk(step3, 1000, 1000, 1000, 1000)) === "ONSET k = 3; NOT ALONE; NOT AT 75; H158 NOT RUNAWAY; STEPPERS AGREE" && vd(mk(flat, 1000, 1000, 1000, 1000)) === "ONSET k = 12; NOT ALONE; NOT AT 75; H158 NOT RUNAWAY; STEPPERS AGREE"
   && vd(mk(flat, 1000, 1000, 1000, 1000), { ...R, k12: 5000 }) === "NO ONSET; NOT ALONE; NOT AT 75; H158 NOT RUNAWAY; STEPPERS AGREE" && vd(mk(flat, 1000, 1000, 1000, 1000), { ...R, k1: 5001 }).startsWith("ONSET k = 1;")
   && vd(mk(Array(10).fill(5000), 5001, 5000, 1000, 5001, 7)) === "ONSET k = 12; RUNAWAY ALONE; NOT AT 75; H158 RUNAWAY; STEPPERS DIFFER (7 neurons)" && vd(mk(flat, 1000, 5001, 5001, 1000)) === "ONSET k = 12; NOT ALONE; RUNAWAY AT 75; H158 RUNAWAY; STEPPERS AGREE");
const g = mk(flat, 1000, 1000, 1000, 1000), chk = (r, rig, rr = R) => H.checks(r, { rig: rig || r.base.trials, ref: rr });
const b = mk(flat, 1000, 1000, 1000, 1000); b.orderFound = 11; const c = mk(flat, 1000, 1000, 1000, 1000); c.h158R = 43; const d = mk(flat, 1000, 1000, 1000, 1000); d.cumulative[7].finite = false; const e = mk(flat, 1000, 1000, 1000, 1000); e.h158Both.finite = false;
ok("4b off H142, or Base spikes off H162's, fails check 2; an LB3b missing from the order or 43 for H158 fails check 1; a non-finite cumulative or H158 arm fails check 3; all NOT WEIGHED",
   chk(g).every((x) => x.ok) && !chk(g, g.base.trials.map((t, k) => (k === 1 ? [60, 96] : t)))[1].ok && !chk(g, null, { ...R, baseSpikes: 1000.5 })[1].ok && !chk(b)[0].ok && !chk(c)[0].ok && !chk(d)[2].ok && !chk(e)[2].ok
   && [b, c, d, e].every((r) => vd(r) === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead163Cmd.mjs"), "utf8");
ok("5 the command exports nothing, fetches the connectome and H153's annotation pin only through the pinned fetcher, and writes H163's own file",
   !/^export /m.test(cmd) && /ensureData\(\{ repoRoot, log \}\)/.test(cmd) && /ensureData\(\{ repoRoot, pins: ANNOT_PIN/.test(cmd) && /head-to-head163/.test(cmd) && !/162/.test(cmd));
console.log(fails ? `headToHead163-selfcheck: ${fails} FAILED` : "headToHead163-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
