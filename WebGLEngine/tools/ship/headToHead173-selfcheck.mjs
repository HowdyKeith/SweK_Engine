// WebGLEngine/tools/ship/headToHead173-selfcheck.mjs -- the gate for Round H173 (brain/HEAD_TO_HEAD.md): FOLD at 300 steps with H136's pairing
// and H138's visible count. Checks the length against FOLD's turn-over, the paired summary, the three validity checks and the two findings.
// Sabotage log (scratch worktree, library broken one way at a time): A1 steps 300 -> 150 -> 2, 4, 4b, 4d, 4e, 4f. A2 contact needs 40 -> 2, 4b.
// A3 contact steps counted as the first pair's index -> 3. A4 V1 made > -> 4b. A5 V2 ignores pins -> 4c. A6 V3 ignores visible over in-reach -> 4d.
// A7 AGREE ignores pair mismatches -> 4e. A8 AGREE made strict -> 4e. A9 CLEAN ignores the R runs -> 4f. A10 the paired run on DRAPE -> 2b.
// A11 firstOver made >= -> 0 red at first (no synthetic row sat exactly on the bound); row 3 now has one at step 205, and A11 goes red on 3.
// 2026-12-22, rows 4g, 6b added; runVisible with the seed ignored [2b, 4g]: red by name.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead173.mjs";
import * as H138 from "./headToHead138.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeBestForward } from "../../physics/learned/nedoNetSimd.mjs";
import * as H107 from "./headToHead107.mjs";
import * as H35 from "./headToHead135.mjs";
import * as H136 from "./headToHead136.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i0 = reg.indexOf("## Round H173, REGISTERED"), sec = i0 < 0 ? "" : reg.slice(i0, reg.indexOf("\n## ", i0 + 10) > 0 ? reg.indexOf("\n## ", i0 + 10) : undefined);
ok("1 the registration exists and names V1-V3, 50 of 300 steps, PAIRED_TOL, AGREE and CLEAN", i0 > 0 && ["V1", "V2", "V3", "at least 50 of its 300 steps", "5e-6", "AGREE", "CLEAN", "240 steps"].every((x) => sec.includes(x)));
ok("2 FOLD at 300 steps: past the 240-step turn-over by 60, 50 contact steps needed, H136's 5 starts, paths C and R, H135's tolerance",
   H.SCENE === "FOLD" && H.STEPS === 300 && H107.FOLD_STEPS === 240 && H.STEPS - H107.FOLD_STEPS === 60 && H.MIN_CONTACT_STEPS === 50 && H.SEEDS === H136.SEEDS && H.SEEDS.length === 5 && H.PATHS.join() === "C,R" && H.PAIRED_TOL === H35.PAIRED_TOL && H.PAIRED_TOL === 5e-6);
const lib = fs.readFileSync(path.join(ENG, "tools/ship/headToHead173.mjs"), "utf8");
ok("2b the runs are H136's runPaired and H138's runOne, on FOLD, at STEPS unless a smoke says otherwise", /H136\.runPaired\(SCENE, arms, \{ steps: STEPS, \.\.\.opts \}\)/.test(lib) && /H138\.runOne\(SCENE, path, seed, arms, \{ steps: STEPS, \.\.\.opts \}\)/.test(lib));

// 3: the paired summary on synthetic rows.
const rows = Array.from({ length: 300 }, (_, n) => ({ step: n, diff: n === 205 ? 5e-6 : n === 210 ? 7e-6 : n === 220 ? 9e-6 : 1e-9, samePairs: n !== 250, pairs: n >= 160 ? 3 : 0, halts: 0, submissions: 1, tW: 1, tR: 1 }));
const ps = H.pairedSummary(rows);
ok("3 pairedSummary: contact steps, the first pair, the first step over the bound, and H135's worst and mismatches", ps.contactSteps === 140 && ps.firstPair === 160 && ps.firstOver === 210 && ps.worstStep === 220 && ps.worstDiff === 9e-6
   && ps.pairMismatches.join() === "250" && ps.steps === 300, JSON.stringify({ c: ps.contactSteps, f: ps.firstPair, o: ps.firstOver, w: ps.worstStep }));

// 4: checks and verdict on synthetic readings.
const run = (p, seed, extra = {}) => ({ scene: "FOLD", path: p, seed, steps: 300, finite: true, pins: true, all: 0, inScope: 0, visible: 0, visibleOverScope: 0, firstVisible: -1, onsets: p === "C" ? [] : null, ...extra });
const good = { steps: 300, paired: { ...H.pairedSummary(rows.map((r) => ({ ...r, diff: 1e-9, samePairs: true }))) }, runs: H.PATHS.flatMap((p) => H.SEEDS.map((k) => run(p, k))) };
const W = (f) => { const x = structuredClone(good); f(x); return x; }, V = (x) => H.verdictOf(x).verdict;
ok("4 a clean, agreeing reading reads AGREE; CLEAN", V(good) === "AGREE; CLEAN", V(good));
ok("4b NOT WEIGHED (V1) on 49 contact steps, not on 50", V(W((x) => { x.paired.contactSteps = 49; })) === "NOT WEIGHED (V1)" && V(W((x) => { x.paired.contactSteps = 50; })) === "AGREE; CLEAN");
ok("4c NOT WEIGHED (V2) on a short run, a missing run, a non-finite run, a pin miss, a short paired run or the wrong length",
   [(x) => { x.runs[3].steps = 299; }, (x) => { x.runs.pop(); }, (x) => { x.runs[7].finite = false; }, (x) => { x.runs[1].pins = false; }, (x) => { x.paired.steps = 299; }, (x) => { x.steps = 150; }].every((f) => V(W(f)).startsWith("NOT WEIGHED") && V(W(f)).includes("V2")));
ok("4d NOT WEIGHED (V3) on a filtered-route onset counted visible, or visible above in-reach", V(W((x) => { x.runs[0].onsets = [{ status: "FILTERED", visible: true }]; })) === "NOT WEIGHED (V3)"
   && V(W((x) => { x.runs[6].visibleOverScope = 1; })) === "NOT WEIGHED (V3)" && V(W((x) => { x.runs[0].onsets = [{ status: "FILTERED", visible: false }, { status: "MISSED", visible: true }]; })) === "AGREE; CLEAN");
ok("4e DISAGREES on drift over 5e-6 (not at it) or a pair-set mismatch, naming the first step over", V(W((x) => { x.paired.worstDiff = 5e-6; })) === "AGREE; CLEAN"
   && V(W((x) => { x.paired.worstDiff = 5.1e-6; x.paired.worstStep = 230; x.paired.firstOver = 212; })).startsWith("DISAGREES (worst 5.10e-6 m at step 230, first over at step 212")
   && V(W((x) => { x.paired.pairMismatches = [99]; })).includes("pair sets differ on 1 step(s)"));
ok("4f NOT CLEAN names each run with a visible crossing and its first step", V(W((x) => { x.runs[2].visible = 4; x.runs[2].firstVisible = 201; x.runs[8].visible = 1; x.runs[8].firstVisible = 260; })) === "AGREE; NOT CLEAN (C seed 2 from step 201, R seed 3 from step 260)");

{ // 4g: a run through the round's own wrapper is H138's on FOLD
    const S = H35.sceneFor(H.SCENE), dir = path.join(ENG, "physics/learned/nedo/nedo-2026-12-08"), W = loadWeights(JSON.parse(fs.readFileSync(dir + ".manifest.json", "utf8")), new Uint8Array(fs.readFileSync(dir + ".f32.bin"))), arms = { forward: makeBestForward(W, S.model.n, S.graph) };
    const a = await H.runVisible("C", H.SEEDS[1], arms, { steps: 2 }), b = await H138.runOne("FOLD", "C", H.SEEDS[1], arms, { steps: 2 });
    ok("4g runVisible is H138's run on FOLD, the same reading", JSON.stringify(a) === JSON.stringify(b) && a.scene === "FOLD" && a.steps === 2 && a.finite && a.pins, `${a.steps} steps`); }
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead173Cmd.mjs"), "utf8");
ok("5 the command has no exports, writes head-to-head173.json, runs the paired run then C and R from every start", !/^export /m.test(cmd) && /head-to-head173\.json/.test(cmd) && /H\.runPaired\(arms/.test(cmd) && /for \(const p of H\.PATHS\) for \(const seed of H\.SEEDS\)/.test(cmd) && /H\.pairedSummary\(rows\)/.test(cmd));

const resF = path.join(ENG, "brain/rig-results/head-to-head173.json");
if (!fs.existsSync(resF)) console.log("  ----  6 not run: no result yet");
else { const R = JSON.parse(fs.readFileSync(resF, "utf8"));
    ok("6 the recorded result re-grades to its own checks and verdict", JSON.stringify(H.checks(R).map((c) => c.pass)) === JSON.stringify(R.checks.map((c) => c.pass)) && H.verdictOf(R).verdict === R.verdict.verdict, H.verdictOf(R).verdict);
    const said = H.report(R); ok("6b the report has a line per check and ends on the graded verdict", said.at(-1) === "[h173] VERDICT: " + R.verdict.verdict && said.filter((l) => /^\[h173\] (ok  |FAIL) /.test(l)).length === R.checks.length, said.at(-1)); }

console.log(fails ? `[h173] ${fails} FAILED` : "[h173] all checks pass");
process.exit(fails ? 1 : 0);
