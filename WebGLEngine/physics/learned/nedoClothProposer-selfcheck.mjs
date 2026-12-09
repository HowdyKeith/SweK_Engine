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
//   (written when the sabotage pass has run -- see the end of this header)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./nedoClothProposer.mjs";
import * as X96 from "../../tools/ship/headToHead96.mjs";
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

console.log(fails ? `\nnedoClothProposer-selfcheck: ${fails} FAILED` : "\nnedoClothProposer-selfcheck: all checks pass");
process.exitCode = fails ? 1 : 0;
