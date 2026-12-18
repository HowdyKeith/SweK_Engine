// WebGLEngine/physics/learned/nedoClothProposer-selfcheck.mjs -- H102's gate (brain/HEAD_TO_HEAD.md, Round H102 §3, §6)
//
// The cloth scene's Roundhouse proposers and H102's library, on short windows (a few steps, not the registered 60:
// the registered run is tools/ship/headToHead102Cmd.mjs's, and its check 2 refuses anything shorter).
//
//   1. the adjudicator says NO when it must: XPBD's matched arm handed in as a "candidate" (gap near 1) is refused
//   2. ...and YES when it must: NeDO at 20 iterations on HANG is accepted
//   3. the proposer cannot reach the reference: only adjudicateOn() calls lbfgs, and propose/score/search build
//      candidates from a count and the weights alone
//   4. the score orders the counts cheap-first, and a candidate that is not one is -Infinity
//   5. without the weights every candidate is refused BY NAME, not passed and not thrown
//   6. registerSlow() registers the three, on the triage row's instrument; registerAll() does not
//   7. the ROUTE runs the cloth scene's HANG proposer (?sheet=HANG) and its answer has what physics-lab.html renders
//   8. the warm start changes x0 and nothing else; the default is the inertial prediction, unchanged
//   (H102's verdict lines, Part II summary and checks are tools/ship/headToHead102-selfcheck.mjs's)
//
// SABOTAGE LOG (each in an isolated copy, restored; the reds named are the rows that went red):
//   Three passes of single-operator mutants over physics/learned/nedoClothProposer.mjs (comparisons, arithmetic,
//   && / ||, every / some, true / false, !!), the gate run in a tarred copy of the engine for each, never the live tree.
//   pass 1: 51 mutants, 22 survived -- the judge's exact thresholds, a non-finite velocity, a pin moved in y or z,
//           the step-count override, ready()'s return and the notes were untested. Rows added for each.
//   pass 2: 5 survived -- ready()'s return, judge's pass:false, a single NaN velocity (every -> some): rows added.
//   pass 3: 3 survived, then 1 row added and re-sabotaged:
//     L114 nx.x every -> some: the NaN row filled every coordinate. Row "a single non-finite position coordinate"
//       added (one NaN on a free vertex); the mutant re-applied by hand goes red BY NAME ("REFUSED: within the key").
//     L100 `&&` -> `||` in envSteps: EQUIVALENT in node (process and process.env always exist).
//     L119 `den < GAP_FLOOR` -> `<=`: EQUIVALENT on every reachable input (a denominator exactly at the floor, 1e-12 J,
//       does not occur on the three sheets; the floor itself is H96's and is held by H96's gate).
// 2026-12-10 (H104 -> the lab's window is 300 steps): W1 LAB_STEPS set to 60 -> the window row and the H104 row red by name; W2 the default back to
// KEY.steps -> the window row red by name ("1,60,60,60,60"). Both in the real file, restored and sha-checked.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./nedoClothProposer.mjs";
import * as X96 from "../../tools/ship/headToHead96.mjs";
import * as FP from "../../tools/ship/headToHead124.mjs";
import { resetRegistry, listProposers, getProposer } from "../proposers.mjs";
import { registerAll, registerSlow } from "../knobRegistry.mjs";
import { SCENE_TRIAGE } from "../labScenes.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (name, pass, detail = "") => { if (!pass) fails++; console.log(`  ${pass ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const SHORT = 3;

console.log("nedoClothProposer-selfcheck -- H102: NeDO's iteration count on the cloth scene, adjudicated by H96's reference\n");
await C.ready();
const W = C.weights();

console.log("1-2. THE ADJUDICATOR SAYS BOTH NO AND YES");
{
    const xp = { iterations: 20, arm: X96.xpbdArm("XPBD-MATCHED-20", X96.MATCHED, 20) };
    // TWIST, not HANG: from rest HANG and DRAPE start in near free fall, where XPBD's first steps sit close to the
    // minimum too (HANG, 3 steps: median gap 2.9e-5, accepted). H96's 0.9 is a whole-run median. On TWIST the pins turn
    // from the first step, and XPBD's gap is 0.34 at once (measured at build).
    const no = C.adjudicateOn("TWIST", xp, { steps: SHORT });
    ok("XPBD's matched arm handed in as a candidate is REFUSED (TWIST)", no.pass === false && no.median > 0.1, `median gap ${no.median?.toExponential(2)}: ${no.reason}`);
    const yes = C.adjudicateOn("HANG", C.candidateOf(2), { steps: SHORT });
    ok("NeDO at 20 iterations on HANG is ACCEPTED", yes.pass === true && yes.ran === SHORT, `median gap ${yes.median?.toExponential(2)}: ${yes.reason}`);
    ok("...each verdict records its window and its reference", no.steps === SHORT && yes.reference === C.reference() && C.reference() === "h101", `${yes.steps} steps, ${yes.reference}`);
    const bent = { iterations: 20, arm: { id: "PIN-MOVER", make: (sc, m) => { const s = C.nedoArm(20, W).make(sc, m); return (x, v, n) => { const r = s(x, v, n); const y = Float64Array.from(r.x); y[3 * sc.pins[0]] += 1e-3; return { x: y, v: r.v }; }; } } };
    const moved = C.adjudicateOn("HANG", bent, { steps: SHORT });
    ok("a candidate that moves a pin is refused for it, whatever its gap", moved.pass === false && /pin/.test(moved.reason), moved.reason);
    const nan = { iterations: 20, arm: { id: "NAN", make: () => (x, v) => ({ x: Float64Array.from(x).fill(NaN), v }) } };
    const nv = C.adjudicateOn("HANG", nan, { steps: SHORT });
    ok("a candidate that goes non-finite is refused for it and stops", nv.pass === false && /non-finite/.test(nv.reason) && nv.ran === 0, nv.reason);
    // third sabotage pass: every -> some on the POSITION check survived, because the row above makes every coordinate
    // NaN. One non-finite coordinate on a free vertex (11: not a pin on any sheet's corner) must be enough.
    const oneNaN = { iterations: 20, arm: { id: "ONE-NAN", make: (sc, m) => { const st = C.nedoArm(20, W).make(sc, m); return (x, v, n) => { const r = st(x, v, n); const xx = Float64Array.from(r.x); xx[3 * 11 + 1] = NaN; return { x: xx, v: r.v }; }; } } };
    const o1 = C.adjudicateOn("HANG", oneNaN, { steps: SHORT });
    ok("a single non-finite position coordinate is refused too", o1.pass === false && /non-finite/.test(o1.reason) && o1.ran === 0, o1.reason);
}

{
    // Added after the sabotage pass (see the log): edges the first rows never reached.
    ok("...the accepted run's reference converged on every one of its solves, and counts them", (() => { const y = C.adjudicateOn("HANG", C.candidateOf(2), { steps: SHORT }); return y.refConverged === SHORT; })());
    const tw = C.adjudicateOn("TWIST", C.candidateOf(2), { steps: SHORT });
    ok("NeDO on TWIST keeps its turning pins on their targets", tw.pins === true && tw.finite === true, tw.reason);
    const vNaN = { iterations: 20, arm: { id: "VNAN", make: (sc, m) => { const st = C.nedoArm(20, W).make(sc, m); return (x, v, n) => { const r = st(x, v, n); const vv = Float64Array.from(r.v); vv[7] = NaN; return { x: r.x, v: vv }; }; } } };
    ok("a velocity that goes non-finite is refused too", /non-finite/.test(C.adjudicateOn("HANG", vNaN, { steps: SHORT }).reason));
    const zMover = { iterations: 20, arm: { id: "PIN-Z", make: (sc, m) => { const st = C.nedoArm(20, W).make(sc, m); return (x, v, n) => { const r = st(x, v, n); const y = Float64Array.from(r.x); y[3 * sc.pins[1] + 2] += 1e-9; return { x: y, v: r.v }; }; } } };
    const yMover = { iterations: 20, arm: { id: "PIN-Y", make: (sc, m) => { const st = C.nedoArm(20, W).make(sc, m); return (x, v, n) => { const r = st(x, v, n); const y = Float64Array.from(r.x); y[3 * sc.pins[1] + 1] -= 1e-9; return { x: y, v: r.v }; }; } } };
    ok("a pin moved a nanometre in z, or in y, is refused", /pin/.test(C.adjudicateOn("HANG", zMover, { steps: 1 }).reason) && /pin/.test(C.adjudicateOn("HANG", yMover, { steps: 1 }).reason));
    ok("another reference is used when asked, and recorded", C.adjudicateOn("HANG", C.candidateOf(2), { steps: 1, reference: "h96" }).reference === "h96" &&
       C.adjudicateOn("HANG", C.candidateOf(2), { steps: 1, reference: "h7" }).reason === "no reference h7" && C.adjudicateOn("HANG", C.candidateOf(2), { steps: 1, reference: "h7" }).pass === false);
    ok("no candidate is refused as no candidate", C.adjudicateOn("HANG", null).reason === "no candidate" && C.adjudicateOn("HANG", { iterations: 5, arm: null }).reason === C.adjudicateOn("HANG", { iterations: 10, arm: null }).reason);
    let e = null; try { C.setReference("h7"); } catch (x) { e = x.message; }
    ok("an unknown reference cannot be set", e === "nedoClothProposer: no reference h7" && C.reference() === "h101");
    const sv = process.env.SWEK_NEDO_CLOTH_STEPS, win = (val) => { process.env.SWEK_NEDO_CLOTH_STEPS = val; const r = C.adjudicateOn("HANG", { iterations: 1, arm: { id: "STILL", make: () => (x, v) => ({ x: Float64Array.from(x).fill(NaN), v }) } }).steps; return r; };
    const w = ["1", "0", "-2", "1.5", "abc"].map(win); if (sv === undefined) delete process.env.SWEK_NEDO_CLOTH_STEPS; else process.env.SWEK_NEDO_CLOTH_STEPS = sv;
    ok("SWEK_NEDO_CLOTH_STEPS shortens the window only to a whole number of steps above zero", w.join(",") === "1,300,300,300,300", w.join(","));
    ok("H104: the lab's window is 300 steps; H102's registered 60 stays KEY.steps, and H102's command passes it", C.LAB_STEPS === 300 && C.KEY.steps === 60 &&
       /P1STEPS = \+val\("--part1-steps", C\.KEY\.steps\)/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead102Cmd.mjs"), "utf8")) && /partOne\(name, W, \{ steps: P1STEPS/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead102Cmd.mjs"), "utf8")));
    ok("each arm is named for its count and its gradient (H128: the proposer feeds NeDO the exact one)", C.candidateOf(1).arm.id === "NEDO-EXACT-10" && C.candidateOf(0).iterations === 5 && C.PROPOSER_GRADIENT === "exact");
}

console.log("\n2b. THE KEY'S EDGES (judge(), the decision adjudicateOn() returns)");
{
    const J = (gaps, finite = true, pins = true) => C.judge({ gaps, finite, pins });
    ok("median exactly 0.01 and largest exactly 0.1 PASS", J([0.01, 0.01, 0.1]).pass === true && J([0.01, 0.01, 0.1]).reason === "ACCEPTED: within the key");
    ok("a median just above 0.01 is refused, named", J([0.0100001, 0.0100001, 0.05]).reason === "REFUSED: median step gap 1.00e-2 > 0.01");
    ok("a largest just above 0.1 is refused, named", J([0.001, 0.001, 0.1000001]).reason === "REFUSED: largest step gap 1.00e-1 > 0.1");
    ok("no gap at all is refused, named", J([null, null]).reason === "REFUSED: no step had a gap" && J([null, null]).leftOut === 2);
    ok("non-finite outranks the gap, and pins outrank it too", J([0], false).reason === "REFUSED: a position went non-finite" && J([0], true, false).reason === "REFUSED: a pin left its target" && J([0], true, false).pass === false);
    ok("the weights load, and say so", (await C.ready()) === true && (C.setWeights(null), (await C.ready()) === true) && C.weights() !== null && C.weights() !== W);
    C.setWeights(W);
    ok("the score's value is steps per second at the measured cost", C.score(C.candidateOf(0)) === 1000 / (5 * C.CPU_MS_PER_ITERATION));
    ok("the notes state the key's numbers", /median step gap <= 0\.01, largest <= 0\.1/.test(C.proposerSpecs()[0].notes));
}

console.log("\n3. THE PROPOSER CANNOT REACH THE REFERENCE");
{
    const src = fs.readFileSync(path.join(ENG, "physics/learned/nedoClothProposer.mjs"), "utf8").replace(/\/\/.*$/gm, "");
    const calls = [...src.matchAll(/X96\.lbfgs\(/g)].length, adj = src.slice(src.indexOf("export function adjudicateOn"), src.indexOf("export function proposerSpecs"));
    ok("lbfgs is called once, inside adjudicateOn", calls === 1 && /X96\.lbfgs\(/.test(adj), calls + " call(s)");
    const spec = C.proposerSpecs()[0], bodies = [spec.propose, spec.score, spec.search.make, C.candidateOf, C.score].map(String).join("\n");
    ok("propose, score and search.make never name the reference", !/lbfgs|stepProblem|REFERENCES|adjudicate/.test(bodies));
}

console.log("\n4-5. THE SCORE, AND A CANDIDATE WITHOUT WEIGHTS");
{
    const s = C.CLOTH_ITERS.map((_, i) => C.score(C.candidateOf(i)));
    ok("the score falls as the count rises (5 > 10 > 20)", s[0] > s[1] && s[1] > s[2], s.map((v) => v.toFixed(2)).join(" > "));
    ok("a non-candidate scores -Infinity", C.score(null) === -Infinity && C.score({ iterations: 0 }) === -Infinity);
    ok("the search's cheap end is the score's favourite", C.score(C.candidateOf(C.proposerSpecs()[0].search.cheap)) === Math.max(...s));
    C.setWeights(null);
    const c = C.candidateOf(0), v = C.adjudicateOn("HANG", c, { steps: SHORT });
    ok("without the weights the candidate is refused BY NAME", c.arm === null && v.pass === false && /weights are not loaded/.test(v.reason), v.reason);
    let threw = null; try { C.candidateOf(3); } catch (e) { threw = e.message; }
    ok("a slider index the page does not have is refused", /0, 1 or 2/.test(threw || ""), threw || "did not throw");
    C.setWeights(W);
}

console.log("\n6. REGISTERED WHERE THE ROUTE LOOKS, AND NOWHERE THE FAST GATES DO");
{
    resetRegistry(); registerAll();
    const fast = listProposers().filter((p) => p.instrument === C.INSTRUMENT).length;
    registerSlow();
    const slow = listProposers().filter((p) => p.instrument === C.INSTRUMENT);
    const row = SCENE_TRIAGE.find((r) => r.scene === "cloth");
    ok("registerAll() registers none of them", fast === 0, fast + " registered");
    ok("registerSlow() registers one per sheet on the triage row's instrument", slow.length === 3 && row && row.instrument === C.INSTRUMENT && slow.every((p) => p.tier === "propose" && p.needsReady),
       slow.map((p) => p.id).join(", "));
    ok("the triage row is a candidate, measured, and its knob is the page's slider", row && row.eligible === "candidate" && row.provenance === "measured" && row.knob === "iters" && /MEASURED \(H99/.test(row.key));
    ok("each proposer's adjudicator is its own sheet's", C.proposerSpecs().map((s) => s.id).join(",") === "nedo-cloth-hang,nedo-cloth-drape,nedo-cloth-twist" && getProposer("nedo-cloth-twist").search.costly === 2);
}

console.log("\n7. THE ROUTE RUNS IT, AND THE PAGE ASKS FOR ITS SHEET");
{
    process.env.SWEK_NEDO_CLOTH_STEPS = "2";
    const bridge = await import("../../ai-bridge/fingerprintBridge.js").then((m) => m.default || m);
    const r = await new Promise((resolve, reject) => {
        let status = 200;
        const res = { writeHead: (c) => { status = c; }, end: (b) => { try { resolve({ status, body: JSON.parse(b) }); } catch (e) { reject(e); } } };
        bridge.handle({ method: "GET", url: "/roundhouse/lab-scene-run?scene=cloth&sheet=HANG" }, res);
    });
    delete process.env.SWEK_NEDO_CLOTH_STEPS;
    const run = r.body.ok && r.body.runs && r.body.runs[0];
    ok("?scene=cloth&sheet=HANG runs exactly the HANG proposer", r.status === 200 && r.body.runs.length === 1 && run.id === "nedo-cloth-hang", JSON.stringify(r.body).slice(0, 160));
    ok("...its answer has what the drill-down renders (greedy verdict, accepted, nothing applied, tier propose)",
       run && typeof run.greedyVerdict?.pass === "boolean" && "accepted" in run && r.body.applied === false && run.tier === "propose",
       run ? `greedy: ${run.greedyVerdict?.reason}; accepted ${JSON.stringify(run.accepted)?.slice(0, 60)}` : "");
    const page = fs.readFileSync(path.join(ENG, "physics-lab.html"), "utf8");
    ok("physics-lab.html sends ?sheet= for the cloth scene it is showing", /scene === "cloth" && sceneDef === SCENES\.cloth/.test(page) && /"&sheet=" \+ sheet/.test(page));
}

console.log("\n8. THE WARM START MOVES x0 AND NOTHING ELSE");
{
    const sc = X96.sceneOf("TWIST"), x = Float64Array.from(sc.rest), v = new Float64Array(x.length).fill(0.01);
    const cold = X96.stepProblem(sc, x, v, 5), warm0 = Float64Array.from(x).fill(0.123), warm = X96.stepProblem(sc, x, v, 5, { warm: warm0 });
    const same = (a, b) => a.length === b.length && a.every((q, i) => q === b[i]);
    ok("the default x0 is the inertial prediction (unchanged)", same(cold.x0, cold.ctx.inertial));
    ok("a warm start's energy context is the cold one's", same(warm.ctx.inertial, cold.ctx.inertial) && same(warm.ctx.current, cold.ctx.current));
    ok("its x0 is the warm point with the pins placed on their targets", sc.pins.every((q, r) => warm.x0[3 * q + 1] === cold.targets[3 * r + 1]) && warm.x0[3 * 1] === 0.123 && warm0[3 * sc.pins[0] + 1] === 0.123);
}

// v4943 (definitionGates named these as unnamed): the per-sheet ids and the released weights' file names.
ok("proposerId names one proposer per sheet, in lower case, under the scene's instrument prefix",
   C.proposerId("HANG") === "nedo-cloth-hang" && C.proposerId("DRAPE") === "nedo-cloth-drape" && C.proposerId("TWIST") === "nedo-cloth-twist");
ok("WEIGHTS_FILES are the released manifest and its float32 body, both present beside the module",
   C.WEIGHTS_FILES.manifest === "nedo-2026-12-08.manifest.json" && C.WEIGHTS_FILES.bin === "nedo-2026-12-08.f32.bin" &&
   [C.WEIGHTS_FILES.manifest, C.WEIGHTS_FILES.bin].every((f) => fs.existsSync(path.join(ENG, "physics/learned/nedo", f))));

console.log("\n9. EVERY SHEET ON THE FULL ENERGY, NEDO FED THE EXACT GRADIENT (H128, Keith's call, 2026-12-15; H124's fixed point kept for the rounds that used it)");
// SABOTAGE LOG for section 9 (2026-12-15, worktree, each restored after):
//   W1 DRAPE's yardstick back to "fixed-point" -> 2 red (the yardsticks; DRAPE's candidate at 10 is H128's NeDO-exact-10).
//   W2 PROPOSER_GRADIENT "nedo" -> 2 red (arm naming; DRAPE's candidate at 10).
//   W3 candidateOf drops the gradient option -> 2 red (arm naming; DRAPE's candidate at 10).
//   W4 headToHead102's partOne uses candidateOf (the exact gradient) -> 1 red (the full-energy rounds keep NeDO's own gradient).
{
    ok("the yardsticks: every sheet on the full energy; the fixed point stays available by opts.yardstick",
       C.YARDSTICKS.DRAPE === "full" && C.YARDSTICKS.HANG === "full" && C.YARDSTICKS.TWIST === "full" && Object.isFrozen(C.YARDSTICKS));
    // 14 steps at 10 iterations: the sheet first touches the sphere at step 11.
    const a = C.adjudicateOn("DRAPE", C.candidateOf(1), { steps: 14, keepGaps: true });
    const h128 = JSON.parse(fs.readFileSync(path.join(ENG, "brain/rig-results/head-to-head128.json"), "utf8")).table["exact-10"];
    ok("DRAPE's candidate at 10 is H128's NeDO-exact-10 on the full energy: its first 14 gaps are H128's, bit for bit",
       a.yardstick === "full" && a.arm === "NEDO-EXACT-10" && a.gaps.length === 14 && a.gaps.every((g, i) => g === h128.gaps[i]), a.gaps.slice(10).map((g) => g.toExponential(2)).join(" "));
    // The fixed point, asked for with NeDO's own-gradient arm, is still H124's own: its runArm over 14 steps gives the same frozen series.
    const b = C.adjudicateOn("DRAPE", { iterations: 5, arm: C.nedoArm(5, W) }, { steps: 14, keepGaps: true, yardstick: "fixed-point" }), h124 = FP.runArm(C.nedoArm(5, W), 14);
    ok("asked for, the fixed-point yardstick with NeDO's own gradient still gives H124's frozen gaps, bit for bit", b.yardstick === "fixed-point" && h124.frozen.length === 14 && h124.frozen.every((g, i) => g === b.gaps[i]));
    ok("an unknown yardstick is refused by name", C.adjudicateOn("DRAPE", C.candidateOf(0), { steps: 1, yardstick: "floor" }).reason === "no yardstick floor");
    const h102 = fs.readFileSync(path.join(ENG, "tools/ship/headToHead102.mjs"), "utf8"), h121 = fs.readFileSync(path.join(ENG, "tools/ship/headToHead121Cmd.mjs"), "utf8");
    ok("the rounds that measured the full energy with NeDO's own gradient (H102 and H104 through partOne, H121's command) still ask for the full energy; nedoArm's default stays NeDO's own gradient",
       /arm: C\.nedoArm\(k, W\) \}/.test(h102) && /adjudicateOn\(sceneName, cand, \{ yardstick: "full", \.\.\.opts \}\)/.test(h102) && /yardstick: "full"/.test(h121) && C.nedoArm(5, W).id === "NEDO-5");
    ok("the proposer's notes say every sheet uses the exact gradient and the full energy, and cite H128 on DRAPE",
       C.proposerSpecs().every((sp) => /exact gradient/.test(sp.notes) && /full energy/.test(sp.notes)) && /H128/.test(C.proposerSpecs().find((sp) => sp.id === "nedo-cloth-drape").notes));
}

console.log(fails ? `\nnedoClothProposer-selfcheck: ${fails} FAILED` : "\nnedoClothProposer-selfcheck: all checks pass");
process.exitCode = fails ? 1 : 0;
