// WebGLEngine/tools/ship/headToHead169-selfcheck.mjs -- the gate for Round H169 (brain/HEAD_TO_HEAD.md): Shiu et al.'s Ir94e and
// antennal-grooming predictions on the Brian2-rule port. Runs on a small hand graph in seconds; the real run is headToHead169Cmd.mjs.
// Sabotage log (scratch worktree, library broken one way at a time; each went red by name): S1 Ir94e-alone bar 5 -> 50 -> 4b. S2 the cut bar
// 0.2 -> 0.1 -> 4b. S3 release on the ratio alone -> 4b. S4 grooming on aDN1 alone -> 4b. S5 silencing ignored -> 3. S6 the runaway bar moved
// by one spike -> 4c. S7 V2 ignores finiteness -> 4c. S8 JON-D_m dropped from the all-JON arm -> 2d. S9 Hz not averaged over seeds -> 3c.
// S10 F WEAKER read off the 100 Hz arm -> 4b. S11 V1 skips the read neurons -> 4c. S12 the library swapped for lifShiuPort.mjs -> 2e, 3c.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead169.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as F from "../../brain/flywireData.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H169, REGISTERED"));
ok("1 the registration exists and names the arms, the 64,239 runaway bar, V1-V3 and all five verdicts", reg.includes("## Round H169, REGISTERED") && sec.includes("64,239")
   && ["V1", "V2", "V3", "IR94E INHIBITS", "CE DRIVES aBN1", "F WEAKER", "RELEASE", "GROOMING DNs FIRE"].every((x) => sec.includes(x)));

// 2: the lists are flysim's, as 18-digit strings, distinct, at the registered sizes.
const all = Object.entries(H.LISTS);
ok("2 every list is distinct, of 18-digit id strings, the registered size (SUGAR the port's 21, 20 of them in v783); the read neurons are strings too", all.every(([k, v]) => v.length === (k === "SUGAR" ? 21 : H.SIZES[k]) && new Set(v).size === v.length && v.every((id) => /^7205759406\d{8}$/.test(id)))
   && [H.ABN1, H.ADN1, H.ADN2, H.SHIU_MN9].every((x) => typeof x === "string" && /^\d{18}$/.test(x)), all.map(([k, v]) => `${k} ${v.length}`).join(", "));
ok("2b SUGAR is the port's 20-id list and Shiu's MN9 is flywireData's right MN9", H.LISTS.SUGAR === F.SUGAR_GRN_630 && H.SHIU_MN9 === F.MN9.right);
ok("2c no neuron is in two lists", new Set(all.flatMap(([, v]) => v)).size === all.reduce((a, [, v]) => a + v.length, 0));
ok("2d ten arms, with the registered drives, silencing and reads", Object.keys(H.ARMS).length === 10 && H.ARMS.sugarIr200.drive.IR94E_GRN === 200 && H.ARMS.sugarIr200.drive.SUGAR === 100
   && H.ARMS.ir200.drive.SUGAR === undefined && H.ARMS.f200sil.silence[0] === "THREE_INHIBITORY" && H.ARMS.jon200.read === "ADN" && Object.keys(H.ARMS.jon200.drive).length === 3
   && H.ARMS.ce200.read === "ABN1" && H.ARMS.sugar100.read === "MN9" && H.ARMS.ce100.drive.JON_CE === 100);
ok("2e the run is 10 seeds x 10,000 steps on the main library's default (Brian2's) rule; the bar is 5 x 12,847.7", H.STEPS === 10000 && H.SEEDS.length === 10 && H.RUNAWAY_X * H.BASE_SPIKES === 64238.5
   && /from "\.\.\/\.\.\/brain\/lifShiuWgsl\.mjs"/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead169.mjs"), "utf8")));

// 3: the arm runner on a hand graph. Every id of a list maps to one neuron: 0 sugar, 1 Ir94e, 2 MN9, 3 JON-CE, 4 aBN1, 5 the inhibitory pair,
// 6 JON-F, 7 JON-D_m, 8 aDN1, 9 aDN2. Edges: sugar -> MN9 (+), Ir94e -| MN9, CE -> aBN1, F -> aBN1 (weak), inhibitory -| aBN1, F -> inhibitory,
// CE/D_m -> aDN1/aDN2.
const map = [["SUGAR", 0], ["IR94E_GRN", 1], ["JON_CE", 3], ["THREE_INHIBITORY", 5], ["JON_F", 6], ["JON_D_M", 7]];
const index = new Map(); for (const [k, i] of map) for (const id of (k === "SUGAR" ? H.LISTS[k].slice(0, 20) : H.LISTS[k])) index.set(id, i);   // 20 sugar, as v783
index.set(H.SHIU_MN9, 2); index.set(H.ABN1, 4); index.set(H.ADN1, 8); index.set(H.ADN2, 9);
const E = [[0, 2, 200], [1, 2, -400], [3, 4, 200], [6, 4, 60], [5, 4, -400], [6, 5, 200], [3, 8, 200], [7, 9, 200], [3, 9, 100]];
const graph = { net: L.buildNet(10, E.map((e) => e[0]), E.map((e) => e[1]), E.map((e) => e[2])), index };
const r = { n: 10, ...H.readOn(graph, { seeds: [0, 1], steps: 2000 }) };
const hz = (k) => r.arms[k].hz;
ok("3 the runner: sugar drives MN9 and Ir94e cuts it; CE drives aBN1, F less; silencing the pair raises F's aBN1; all JONs drive both DNs",
   hz("sugar100")[0] > 20 && hz("sugarIr200")[0] < 0.5 * hz("sugar100")[0] && hz("ir200")[0] === 0 && hz("ce200")[0] > 20 && hz("f200")[0] < 0.5 * hz("ce200")[0]
   && hz("f200sil")[0] > hz("f200")[0] && hz("jon200")[0] > 10 && hz("jon200")[1] > 10, Object.entries(r.arms).map(([k, a]) => `${k} ${a.hz.map((x) => x.toFixed(0)).join("/")}`).join(", "));
ok("3b found counts every list in full and the read neurons; a missing neuron reads 0 Hz and fails V1", Object.entries(H.SIZES).every(([k, v]) => r.found[k] === v) && Object.values(r.singles).every(Boolean));
const st = L.makeState(10, 36), inp = L.inputsOf(10, { rate: Float64Array.from([100, 0, 0, 0, 0, 0, 0, 0, 0, 0]) }); L.stepCpuActive(graph.net, inp, st, 2000, { seed: 1 });
ok("3c the runner's Hz is counts x 10^4 / steps, averaged over seeds, and its spikes are all spikes in the brain", Math.abs(r.arms.sugar100.trials[1][0] - st.counts[2]) === 0
   && Math.abs(r.arms.sugar100.hz[0] - (r.arms.sugar100.trials[0][0] + r.arms.sugar100.trials[1][0]) * 5 / 2) < 1e-9 && r.arms.sugar100.spikes > r.arms.sugar100.hz[0] * 0.2);

// 4: checks and verdicts on synthetic records.
const A = (hz, spikes = 10000, finite = true) => ({ hz, spikes, finite, trials: [] });
const base = { found: { ...H.SIZES }, singles: { MN9: true, ABN1: true, ADN1: true, ADN2: true },
    arms: { sugar100: A([60]), sugarIr100: A([40]), sugarIr200: A([30]), ir200: A([1]), ce100: A([10]), ce200: A([30]), f100: A([2]), f200: A([10]), f200sil: A([20]), jon200: A([15, 12]) } };
const W = (patch) => { const x = structuredClone(base); patch(x); return x; };
const V = (x) => H.verdictOf(x, H.checks(x)).verdict;
ok("4 all five hold on a clean record", V(base) === "IR94E INHIBITS; CE DRIVES aBN1; F WEAKER; RELEASE; GROOMING DNs FIRE", V(base));
ok("4b each part flips at its bar: a 19% cut, Ir94e alone at 5 Hz, CE at 9.9 Hz, F at half of CE, a +49% or +4.9 Hz release, an aDN at 9.9 Hz",
   V(W((x) => { x.arms.sugarIr100.hz = [48.6]; })).startsWith("IR94E DOES NOT INHIBIT (Ir94e 100 Hz)") && V(W((x) => { x.arms.ir200.hz = [5]; })).startsWith("IR94E DOES NOT INHIBIT (Ir94e alone)")
   && V(W((x) => { x.arms.sugarIr100.hz = [48]; })).startsWith("IR94E INHIBITS") && V(W((x) => { x.arms.ce200.hz = [9.9]; })).includes("CE DOES NOT DRIVE aBN1")
   && V(W((x) => { x.arms.f200.hz = [15]; x.arms.f200sil.hz = [30]; })).includes("F NOT WEAKER") && V(W((x) => { x.arms.f200sil.hz = [14.9]; })).includes("NO RELEASE")
   && V(W((x) => { x.arms.f200.hz = [2]; x.arms.f200sil.hz = [6.9]; })).includes("NO RELEASE") && V(W((x) => { x.arms.f200.hz = [2]; x.arms.f200sil.hz = [7]; })).includes("; RELEASE")
   && V(W((x) => { x.arms.jon200.hz = [15, 9.9]; })).includes("GROOMING DNs DO NOT FIRE"));
ok("4c a missing list, a missing read neuron, a non-finite arm or a runaway arm (64,239 spikes) is NOT WEIGHED; 64,238 is not a runaway",
   V(W((x) => { x.found.JON_F = 59; })) === "NOT WEIGHED" && V(W((x) => { x.singles.ADN2 = false; })) === "NOT WEIGHED" && V(W((x) => { x.arms.ce100.finite = false; })) === "NOT WEIGHED"
   && V(W((x) => { x.arms.jon200.spikes = 64239; })) === "NOT WEIGHED" && V(W((x) => { x.arms.jon200.spikes = 64238; })) !== "NOT WEIGHED"
   && H.checks(W((x) => { x.arms.jon200.spikes = 64239; }))[2].detail === "jon200");
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead169Cmd.mjs"), "utf8");
ok("5 the command has no exports and writes head-to-head169.json from readOn, checks and verdictOf", !/^export /m.test(cmd) && /head-to-head169\.json/.test(cmd) && /H\.readOn\(graph/.test(cmd) && /H\.verdictOf\(r, r\.checks\)/.test(cmd));

const resF = path.join(ENG, "brain/rig-results/head-to-head169.json");
if (!fs.existsSync(resF)) console.log("  ----  6 not run: no result yet");
else { const R = JSON.parse(fs.readFileSync(resF, "utf8")), cks = H.checks(R), v = H.verdictOf(R, cks);
    ok("6 the recorded result re-grades to its own checks and verdict", JSON.stringify(cks.map((c) => c.ok)) === JSON.stringify(R.checks.map((c) => c.ok)) && v.verdict === R.verdict.verdict, v.verdict); }

// 2026-12-22 (brain/BRANCH_EXPORTS_2026-12-22.md, step 3): other files read this export and no gate had named it.
//   Broken once, red by name: headToHead169.mjs "c.detail ? " -- " + c.detail : """ made """".
{ const x = W((y) => { y.arms.jon200.spikes = 64239; }), c = H.checks(x), t = H.report({ ...x, checks: c, verdict: H.verdictOf(x, c) });
  ok("7 report gives every arm its rates and spikes, names what a failed check found, and ends with the verdict", t.length === 10 + c.length + 1 && t.includes("[h169] jon200     15.0 / 12.0 Hz  (64239 spikes/trial)") && t.filter((l) => l.startsWith("[h169] FAIL ")).length === 1 && t.some((l) => l.startsWith("[h169] FAIL ") && l.endsWith(" -- jon200")) && t.at(-1) === "[h169] VERDICT: NOT WEIGHED", t.at(-1)); }
console.log(fails ? `[h169] ${fails} FAILED` : "[h169] all checks pass");
process.exit(fails ? 1 : 0);
