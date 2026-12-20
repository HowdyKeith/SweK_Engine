// WebGLEngine/tools/ship/headToHead164-selfcheck.mjs -- the gate for Round H164 (Shiu et al.'s Brian2 model on the runaway inputs).
// Brian2 and Shiu's code never enter the tree, so the gate holds the grading: the harness's JSON lines are summarized, the registered
// bars (5x runaway, a factor of 1.5 on spikes, 20% on the sugar MN9) are tested at their edges, our recorded means are read from H162 and
// H163, and the harness is checked to call Shiu's run_trial with his default_params, setting only the rate.
// Sabotages (2026-12-18, each restored; run in the working tree on untracked files, not a scratch worktree, by mistake -- restored and
// re-checked): S1 runaway at >= 5x -> red 3; S2 tip judged against our sugar arm -> GREEN at first (the two sugar arms were equal in row
// 3); row 3b now separates them and S2 is red 3b; S3 the 1/1.5 edge open -> GREEN at first; row 3b holds an exact 1/1.5 and S3 is red 3b;
// S4 the 1.5 edge strict, S5 the MN9 tolerance strict, S6 the MN9 ignored, S7 the alone arm not compared -> red 3 each; S8 the hash
// unchecked, S9 the seeds unchecked -> red 4 each; S10 found as the largest -> red 2; S11 ours from the wrong single -> red 1b; S12 the
// harness changing another parameter, S13 no per-trial seed -> red 5 each. All thirteen red by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead164.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H164, REGISTERED"));
ok("1 the pinned commit and connectome hash, seeds 0-9, 150 Hz, 5x, 1.5x, 20%, inputs 20/21/12; the registration says so",
   H.SHIU_COMMIT.startsWith("91bdd1e7") && H.CONNECTOME_SHA256 === "efeb23fb99098e9c390f6869969b2a121a2ee92c833cfc45ecb2c1d8e1af0347" && H.SEEDS.join() === "0,1,2,3,4,5,6,7,8,9" && H.HZ === 150
   && H.RUNAWAY_X === 5 && H.SPIKES_X === 1.5 && H.MN9_TOL === 0.2 && H.FOUND.sugar === 20 && H.FOUND.one === 21 && H.FOUND.alone === 12 && H.ONE === "720575940629884119"
   && /commit 91bdd1e7/.test(sec) && /exceed 5 times its arm \(1\)/.test(sec) && /within a factor of 1\.5/.test(sec) && /within 20% of ours/.test(sec));
const mine = H.ours();
ok("1b our means are H162's base and its 720575940629884119 single, and H163's 12-alone arm", mine.sugar.spikes === 15821 && mine.sugar.shiu === 95.3 && mine.one.spikes === 129886.2 && mine.one.shiu === 85.6 && mine.alone.spikes === 778288.7 && mine.alone.shiu === 0,
   JSON.stringify(mine));
const sm = H.summarize(['{"seed":0,"found":20,"total":100,"left":5,"right":10}', { seed: 1, found: 19, total: 300, left: 7, right: 30 }]);
ok("2 summarize takes JSON lines or objects: seeds in order, the smallest found, mean spikes and MN9 counts (Hz over 1 s)", sm.seeds.join() === "0,1" && sm.found === 19 && sm.spikes === 200 && sm.shiu === 20 && sm.other === 6 && Number.isNaN(H.summarize([]).spikes) && H.summarize([]).found === 0);

const arm = (spikes, shiu, found, seeds = H.SEEDS) => ({ seeds: [...seeds], found, spikes, shiu, other: 1, trials: [] });
const mk = (s, o, a, shiuS = 95.3) => ({ connectomeSha: H.CONNECTOME_SHA256, sugar: arm(s, shiuS, 20), one: arm(o, 50, 21), alone: arm(a, 0, 12) });
const M = { sugar: { spikes: 1000, shiu: 100 }, one: { spikes: 10000, shiu: 80 }, alone: { spikes: 50000, shiu: 0 } };
const vd = (r) => H.verdictOf(r, H.checks(r), { mine: M }).verdict;
ok("3 runaway and tip are over exactly 5x Brian2's own sugar arm (5x is not); the spike ratio passes at exactly 1/1.5 and 1.5 and fails just outside; the sugar MN9 passes at exactly 20% and fails above; failures are named",
   vd(mk(1000, 10000, 50000, 100)) === "BRIAN2 RUNS AWAY; ONE NEURON TIPS IT; PORT AGREES" && vd(mk(1000, 5000, 5000, 100)).startsWith("BRIAN2 DOES NOT RUN AWAY; ONE NEURON DOES NOT TIP IT; PORT DIFFERS (one, alone)")
   && vd(mk(1000, 15000, 50000, 120)) === "BRIAN2 RUNS AWAY; ONE NEURON TIPS IT; PORT AGREES" && vd(mk(1500, 10000, 50000, 80)) === "BRIAN2 RUNS AWAY; ONE NEURON TIPS IT; PORT AGREES"
   && vd(mk(1000, 15001, 50000, 100)) === "BRIAN2 RUNS AWAY; ONE NEURON TIPS IT; PORT DIFFERS (one)" && vd(mk(1000, 10000, 33333, 100)) === "BRIAN2 RUNS AWAY; ONE NEURON TIPS IT; PORT DIFFERS (alone)"
   && vd(mk(1000, 10000, 50000, 120.1)) === "BRIAN2 RUNS AWAY; ONE NEURON TIPS IT; PORT DIFFERS (sugar MN9)" && vd(mk(1000, 10000, 50000, 79.9)) === "BRIAN2 RUNS AWAY; ONE NEURON TIPS IT; PORT DIFFERS (sugar MN9)");
const M2 = { ...M, sugar: { spikes: 2000, shiu: 100 }, alone: { spikes: 75000, shiu: 0 } };
ok("3b runaway and tip are judged against Brian2's own sugar arm, not ours; a spike ratio of exactly 1/1.5 agrees",
   H.verdictOf(mk(1000, 5001, 50000, 100), H.checks(mk(1000, 5001, 50000, 100)), { mine: M2 }).tips === true && 50000 / 75000 === 1 / 1.5
   && !H.verdictOf(mk(1000, 5001, 50000, 100), H.checks(mk(1000, 5001, 50000, 100)), { mine: M2 }).off.includes("alone"));
const g = mk(1000, 10000, 50000, 100), bad = (f) => { const r = mk(1000, 10000, 50000, 100); f(r); return r; };
const b1 = bad((r) => { r.connectomeSha = "x"; }), b2 = bad((r) => { r.one.found = 20; }), b3 = bad((r) => { r.alone.seeds = [0, 1, 2, 3, 4, 5, 6, 7, 8]; }), b4 = bad((r) => { r.sugar.seeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; });
ok("4 another connectome hash or an input not found fails check 1; a missing or different seed fails check 2; all NOT WEIGHED",
   H.checks(g).every((c) => c.ok) && !H.checks(b1)[0].ok && !H.checks(b2)[0].ok && !H.checks(b3)[1].ok && !H.checks(b4)[1].ok && [b1, b2, b3, b4].every((r) => vd(r) === "NOT WEIGHED"));
const py = fs.readFileSync(path.join(ENG, "tools/ship/headToHead164Brian2.py"), "utf8"), cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead164Cmd.mjs"), "utf8");
ok("5 the harness calls Shiu's run_trial with a copy of his default_params, sets only r_poi, seeds Brian2 per trial and silences nothing; the command exports nothing and hashes the connectome it was given",
   /M\.run_trial\(exc, \[\], \[\], comp, con, params\)/.test(py) && /params = dict\(M\.default_params\); params\["r_poi"\] = rate \* brian2\.Hz/.test(py) && (py.match(/params\[/g) || []).length === 1 && /brian2\.seed\(s\)/.test(py)
   && !/^export /m.test(cmd) && /createHash\("sha256"\)\.update\(fs\.readFileSync\(arg\("--connectome"\)\)\)/.test(cmd) && /head-to-head164/.test(cmd));
console.log(fails ? `headToHead164-selfcheck: ${fails} FAILED` : "headToHead164-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
