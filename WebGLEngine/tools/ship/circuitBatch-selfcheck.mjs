// WebGLEngine/tools/ship/circuitBatch-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// GRADES THE EIGHT-LIVES CIRCUIT (brain/rl/circuitBatch.mjs and .cpp) AND ITS NATIVE BUILD (tools/native/circuitNative.mjs). The one promise is that a training with them ends at the same weights to the bit as the
// JavaScript's one-at-a-time walk; speed is printed and never graded (measured 2027-01-01 on a 4-core cloud box, 12 iterations of the wary fly's recipe: JavaScript 6.7 s, WebAssembly 3.3 s, addon 2.2 s).
// Exports held: LIVES, SOURCE_SHA, WASM_BASE64, useNative, nativeInUse, engineName, circuitBatch, batchOf, evaluateEight; nativePath, buildNative, agrees, loadNative; dockPolicy's evaluateWith; flyEscape.trainOne's
// oneByOne; flyEscapeOn.carryOn.
// BROKEN BY HAND, each alone in a scratch copy, 2027-01-01 (reds): the lives' seed step 18, 12; added in the order they end, 5; no refill of a free place, it stops with an error; load() without the biases, 21, or in the
// unsorted order, 6; answers not rounded, 7; the reflex's sum rounded, 1; crashes not counted, 5; "docked" whatever the end says, 12; a class made from the circuit taken for it, 1; weights never set, 3; each unit's order
// reversed, 2; evaluate() drops the seed, 7; the trainer does not pass the walk on, 1; carryOn without it, 1; oneByOne ignored, 1; the source changed and not the text, 1; rebuilt with unrounded sums, 6, one step fewer, 8,
// no rectifying of the inputs, 10; the checker asks nothing, 1, or leaves the addon in use, 1; a refused addon handed out, 0 at first, so the liar above was added, then 1; the switch does nothing, 1. Two controls: 0.
// REBUILT WITH FUSED ADDS, 0, AND THAT IS NOT A HOLE: each product is of two single-precision numbers, so it is exact in double and a fused add rounds the same. -ffp-contract=off stays as a belt.
// AT FULL LENGTH, 2027-01-01: round 43's committed flies trained again by tools/ship/flyEscapeWary.mjs ended at the committed weights: try 1 alone on the box the old way in 96.9 s, by
// WebAssembly in 43.3 s, by the addon in 27.7 s; try 2 by the addon, and the finer stage of draw 1 by WebAssembly (79.9 s), as well.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import * as B from "../../brain/rl/circuitBatch.mjs";
import * as N from "../native/circuitNative.mjs";
import { MaskedCircuitPolicy } from "../../brain/rl/maskedCircuitPolicy.mjs";
import { ReflexStart } from "../../brain/rl/reflexStart.mjs";
import { FlightPolicy, evaluate, trainDockES } from "../../brain/rl/dockPolicy.js";
import { EscapeEnv, RULES } from "../../brain/rl/escapeEnv.mjs";
import * as W from "./flyEscapeWary.mjs";
import * as ON from "./flyEscapeOn.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.join(HERE, "..", "..");
let fails = 0;
const ok = (name, cond, detail = "") => { console.log((cond ? "  PASS  " : "  FAIL  ") + name + (detail ? "   " + detail : "")); if (!cond) fails++; };
const J = JSON.stringify, throws = (f) => { try { f(); return false; } catch { return true; } };

console.log("1. the built text is this source's, and answers the JavaScript's answers");
{
    ok("the WebAssembly was built from the circuitBatch.cpp beside it", crypto.createHash("sha256").update(fs.readFileSync(path.join(ENG, "brain/rl/circuitBatch.cpp"))).digest("hex").slice(0, 16) === B.SOURCE_SHA, B.SOURCE_SHA);
    ok("it is valid WebAssembly and is what runs here", WebAssembly.validate(Uint8Array.from(atob(B.WASM_BASE64), (c) => c.charCodeAt(0))) && B.engineName() === "wasm" && B.nativeInUse() === null, B.engineName());
    const bad = N.agrees(null); ok("400 random questions, random circuits: every answer to the bit", bad === "", bad);
    const p = new MaskedCircuitPolicy({ obsDim: 3, units: 4, inputs: [[2, 0], [0, 1], [2, 2], [2, 1]], edges: [[1, 2], [3, 1], [1, 0], [0, 3]], outputs: [3, 1], seed: 9 }); p.setParams(Float32Array.from({ length: p.paramCount() }, (_, i) => Math.sin(i * 7.3) * 3));
    const odd = [[NaN, 1, 0], [-0, -0, -0], [1e38, 1e38, -1e38], [1e-45, 1, 1], [Infinity, 0, 0], [0.1, -0.2, 0.3], [5, 5, 5], [-9, 3, 2]].map((o) => Float32Array.from(o)), b = B.circuitBatch(p); b.load();
    for (const n of [1, 5, B.LIVES]) { const got = Array.from(b.act(odd, n)).slice(0, n); ok(`odd numbers, ${n} at once`, got.every((x, j) => Object.is(x, p.act(odd[j])[0])), J(got.slice(0, 4))); }
    const before = Array.from(b.act(odd, 8)); p.setParams(p.getParams().map((x) => x * 0.5)); const still = Array.from(b.act(odd.slice(3), 1))[0]; b.load(); const now = b.act(odd.slice(3), 1)[0];
    ok("the weights are the policy's as load() found them", now === p.act(odd[3])[0] && now !== before[3] && still !== now, `${before[3]}, ${still}, ${now}`);
    const rule = RULES.reflex, mk = () => new ReflexStart(new MaskedCircuitPolicy({ obsDim: 13, units: 5, inputs: [[0, 0], [1, 2], [2, 3], [3, 9]], edges: [[4, 0], [4, 1], [0, 2], [2, 3]], outputs: [4, 2], seed: 4 }), { rule, tail: 3 }), r = mk(); r.setParams(r.getParams().map((x, i) => x + Math.cos(i)));
    const see = Array.from({ length: 8 }, (_, j) => Float32Array.from({ length: 13 }, (_, i) => (j % 2 && i < 4 ? [1, 0.5, 0.5, 0][i] : Math.sin(i * 3 + j)))), rb = B.batchOf(r); rb.load(); const rg = Array.from(rb.act(see, 8));
    ok("through the reflex start as well", rg.every((x, j) => Object.is(x, r.act(see[j])[0])) && new Set(rg.map((x) => x > 0)).size === 2, J(rg.slice(0, 3)));
    class Kind extends MaskedCircuitPolicy { act() { return [0]; } } class Start extends ReflexStart {} const plain = { obsDim: 2, units: 2, inputs: [[0, 0]], edges: [[1, 0]], outputs: [1], seed: 1 };
    ok("so is a class made from either", B.batchOf(new MaskedCircuitPolicy(plain)) !== null && B.batchOf(new Kind(plain)) === null && B.batchOf(new Start(new MaskedCircuitPolicy(plain), { rule, tail: 2 })) === null);
    ok("any other policy is left to the old way", B.circuitBatch(new FlightPolicy({})) === null && B.batchOf(new FlightPolicy({})) === null && B.batchOf(new ReflexStart(new FlightPolicy({ actDim: 1 }), { rule, tail: 2 })) === null && B.evaluateEight({ envFactory: () => null, policy: new FlightPolicy({}) }) === null);
}

const fly = () => { const p = W.ROUND.policyOf("NOSTART", W.ROUND.SEEDS[0]); return p; };
console.log("2. a battery of lives, and a training");
{
    for (const report of ["return", "lived"]) {
        let made = 0; const envFactory = (o = {}) => { made++; return new EscapeEnv({ maxSteps: 60, report, takeoff: true, ...W.SCENE, ...o }); }, p = fly(), eight = B.evaluateEight({ envFactory, policy: p }), w = p.getParams().map((x, i) => x + 0.3 * Math.sin(i)), dims = { obsDim: p.inDim, actDim: 1 };
        for (const [episodes, seedBase, maxSteps] of [[1, undefined, 60], [7, 77, 60], [8, undefined, 90], [27, 1234567, 60], [undefined, undefined, undefined]]) {
            made = 0; const a = evaluate(w, { envFactory, ...dims, policyFactory: fly, episodes, seedBase, maxSteps }); made = 0; const b = evaluate(w, { envFactory, ...dims, evaluateWith: eight, episodes, seedBase, maxSteps });
            ok(`${report}: ${episodes ?? "the usual"} lives from seed ${seedBase ?? "the usual"}, ${maxSteps ?? "the usual"} ticks`, J(a) === J(b) && made <= B.LIVES && Number.isFinite(a.avgReturn), J(b));
        }
    }
    const lived = B.evaluateEight({ envFactory: (o = {}) => new EscapeEnv({ report: "lived", takeoff: true, ...W.SCENE, ...o }), policy: fly() })(fly().getParams(), { episodes: 40, maxSteps: 160 });
    ok("the battery holds lives that end early and lives that do not", lived.dockRate > 0 && lived.dockRate < 1 && lived.avgCrashes > 0, J(lived));
    const TINY = { ...W.ROUND.RECIPE, maxSteps: 80, iters: 4, pop: 8, trainEps: 5, battery: 30 }, s = W.ROUND.SEEDS[1], audit = W.ROUND.AUDIT.slice(0, 12), seen = [];
    const a = W.ROUND.trainOne("NOSTART", s, TINY, audit, { oneByOne: true, onPoint: (t) => seen.push(t) }), b = W.ROUND.trainOne("NOSTART", s, TINY, audit, { onPoint: (t) => seen.push(t) });
    ok("a training ends at the same record, the weights' hash with it", J(a) === J(b) && a.weightsHash === b.weightsHash, `${a.weightsHash}, ${b.weightsHash}`);
    ok("every point of its walk is the same", seen.length === 8 && seen.slice(0, 4).every((t, i) => Buffer.compare(Buffer.from(t.buffer), Buffer.from(seen[i + 4].buffer)) === 0) && Buffer.compare(Buffer.from(seen[0].buffer), Buffer.from(seen[3].buffer)) !== 0);
    const c = W.ROUND.trainOne("START", s, TINY, audit, { oneByOne: true }), d = W.ROUND.trainOne("START", s, TINY, audit); ok("the arm that starts at the reflex as well", J(c) === J(d) && c.weightsHash !== a.weightsHash, c.weightsHash);
    const recipe = { ...TINY, sigma: 0.05 }, on = ON.carryOn(fly, recipe, 5, W.SCENE), envFactory = (o = {}) => new EscapeEnv({ maxSteps: recipe.maxSteps, report: W.ROUND.REPORT, takeoff: true, ...W.SCENE, ...o });
    const res = trainDockES({ envFactory, obsDim: W.ROUND.OBS_DIM, actDim: 1, ...recipe, seed: 5, policyFactory: fly, freshEpisodes: true, batteryEps: recipe.battery });
    ok("training on from a fly (round 36's) as well", Buffer.compare(Buffer.from(on.params.buffer), Buffer.from(res.params.buffer)) === 0 && on.own.best === res.best.avgReturn && on.own.itself === evaluate(fly().getParams(), { envFactory, obsDim: W.ROUND.OBS_DIM, actDim: 1, maxSteps: recipe.maxSteps, policyFactory: fly, episodes: recipe.battery }).avgReturn, J(on.own));
}

console.log("3. both trainings are on the fast road, seen and not assumed");
{
    const real = MaskedCircuitPolicy.prototype.act, TINY = { ...W.ROUND.RECIPE, maxSteps: 40, iters: 1, pop: 2, trainEps: 2, battery: 8 }; let n = 0; MaskedCircuitPolicy.prototype.act = function (o) { n++; return real.call(this, o); };
    try {
        W.ROUND.trainOne("NOSTART", W.ROUND.SEEDS[0], TINY, W.ROUND.AUDIT.slice(0, 1)); const fast = n; n = 0; W.ROUND.trainOne("NOSTART", W.ROUND.SEEDS[0], TINY, W.ROUND.AUDIT.slice(0, 1), { oneByOne: true }); const slow = n; n = 0; ON.carryOn(fly, TINY, 5, W.SCENE);
        ok("trainOne asks the one-at-a-time circuit only in its audit; carryOn never", fast <= 40 && slow > 200 && n === 0, `${fast} asked, ${slow} the old way, ${n} in carryOn`);
    } finally { MaskedCircuitPolicy.prototype.act = real; }
}

console.log("4. the addon");
{
    ok("only an addon that can run is taken", throws(() => B.useNative({})) && throws(() => B.useNative(undefined)) && B.nativeInUse() === null);
    const lies = { run: () => 0 }, said = N.agrees(lies); ok("one that does nothing is refused, and is not left in use", said !== "" && B.nativeInUse() === null, said.slice(0, 90));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "circuitBatch-")), none = N.loadNative(dir);
    ok("one that is not built is said to be so", none.ok === false && /not built/.test(none.why) && N.nativePath(dir).includes(B.SOURCE_SHA), none.why);
    const nc = N.buildNative({ dir, cxx: ["no-such-compiler-here"] }); ok("without a compiler it says so", nc.ok === false && typeof nc.why === "string", nc.why);
    fs.writeFileSync(N.nativePath(dir), "not an addon"); const junk = N.loadNative(dir); ok("a damaged file is refused", junk.ok === false && /does not load/.test(junk.why), junk.why.slice(0, 90));
    const liar = N.loadNative(dir, () => lies); ok("one that loads and answers wrongly is refused, not handed out", liar.ok === false && !liar.addon && /^refused: question/.test(liar.why), String(liar.why).slice(0, 90));
    const built = N.buildNative({ dir });
    if (!built.ok) console.log(`  ....  NOT GRADED HERE, the built addon: ${built.why}`);
    else {
        const l = N.loadNative(dir); ok("built here, it gives the JavaScript's answers to the bit", l.ok === true, l.ok ? built.cxx : l.why);
        if (l.ok) {
            const TINY = { ...W.ROUND.RECIPE, maxSteps: 80, iters: 3, pop: 8, trainEps: 5, battery: 30 }, a = W.ROUND.trainOne("NOSTART", 1 * W.ROUND.SEEDS[2], TINY, W.ROUND.AUDIT.slice(0, 5)); B.useNative(l.addon);
            try { ok("and a training with it ends at the same record", B.engineName() === "native" && J(W.ROUND.trainOne("NOSTART", W.ROUND.SEEDS[2], TINY, W.ROUND.AUDIT.slice(0, 5))) === J(a), a.weightsHash); } finally { B.useNative(null); }
            const HOOK = pathToFileURL(path.join(ENG, "tools/native/useCircuitNative.mjs")).href;   // a bare drive-letter path dies on Windows before a line runs
            const ask = (home) => { const f = path.join(home, "native"); fs.mkdirSync(f, { recursive: true }); if (home.endsWith("with")) fs.copyFileSync(N.nativePath(dir), N.nativePath(f)); return spawnSync(process.execPath, ["--import", HOOK, "--input-type=module", "-e", `console.log((await import(${J(new URL("../../brain/rl/circuitBatch.mjs", import.meta.url).href)})).engineName())`], { encoding: "utf8", env: { ...process.env, NODE_OPTIONS: "", SWEK_HOME: home } }); };
            const yes = ask(path.join(dir, "with")), no = ask(path.join(dir, "out")); ok("the switch uses it where it is built, and goes on with the WebAssembly where it is not", yes.stdout.trim() === "native" && no.stdout.trim() === "wasm" && /going on without it/.test(no.stderr), `${yes.stdout.trim()}, ${no.stdout.trim()}`);
        }
    }
    const use = spawnSync(process.execPath, [path.join(ENG, "tools/native/useCircuitNative.mjs")], { encoding: "utf8" }); ok("the command without a word prints its use", use.status === 2 && /build/.test(use.stdout));
    fs.rmSync(dir, { recursive: true, force: true });
}
console.log(fails ? `circuitBatch-selfcheck: ${fails} FAILED` : "circuitBatch-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
