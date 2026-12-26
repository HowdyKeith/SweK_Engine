// headless self-check: the docking policy learns thruster control -- untrained can't dock, trained does.
// SABOTAGE LOG, denseSums (2026-12-26) -- each applied to brain/rl/dockPolicy.js in a throwaway copy, this file run, the policy restored and its sha256 compared; each ends in FAIL and exit 1: the last four sums do not overlap the four before them |
//   the third sum reads the second's weights | the bias added last (the last bit), in the four and in the plain loop | a zero input skipped, which PASSED the first time: an infinite weight on a zero input is among the cases because of it.
import { FlightPolicy, evaluate, trainDockES, denseSums } from "./dockPolicy.js";
const before = evaluate(new FlightPolicy({ hidden: [16, 16], seed: 3 }).getParams(), { episodes: 40 });
// v3969 -- observed so this round's run contributes to the lesson corpus; see dock-hazard-selfcheck.
let _watch = { onIter: undefined, flush: () => {} };
try { const L = await import("./lessons.mjs");
      // v3969 -- THE READ SIDE. What prior runs of this environment got stuck on, worst-first by how
      // long each plateau held. Printed rather than acted on: this is a note to whoever reads the gate
      // output, not an input to the trainer -- a retrieval step that silently changed hyperparameters
      // would make every future run un-reproducible from its own source.
      console.log(L.lessonsBrief("dockEnv"));
      _watch = L.watchTraining({ env: "dockEnv", params: { iters: 60, pop: 20, sigma: 0.12, lr: 0.08, trainEps: 10, seed: 3 } }); } catch {}
const { params, best } = trainDockES({ iters: 60, pop: 20, sigma: 0.12, lr: 0.08, trainEps: 10, seed: 3, onIter: _watch.onIter });
_watch.flush();
const after = evaluate(params, { episodes: 40 });
console.log("UNTRAINED: dockRate " + (before.dockRate * 100).toFixed(0) + "%  avgDist " + before.avgDist.toFixed(0) + "u");
console.log("TRAINED:   dockRate " + (after.dockRate * 100).toFixed(0) + "%  avgDist " + after.avgDist.toFixed(0) + "u");
// 2026-12-26 -- THE POLICY'S LAYERS ARE denseSums', AND denseSums IS THE PLAIN LOOP. It carries four sums side by side for speed (memoryPolicy.js uses it too); here it is held to one sum at a time, in the order of the inputs, to the bit:
// layers of 1 to 11 outputs and 1 to 17 inputs, so that the last four overlap the four before them in every way they can, with zeros, minus zeros, infinities and a NaN among the inputs, an infinite weight on a zero input (not a number, so a zero may not be skipped), and room beyond the last output left alone.
let sums = 0, sumsSame = true; { let seed = 26; const u = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
    for (let nOut = 1; nOut <= 11; nOut++) for (let nIn = 1; nIn <= 17; nIn++) for (let k = 0; k < 6; k++) {
        const W = Float32Array.from({ length: nIn * nOut }, u), b = Float32Array.from({ length: nOut }, u), x = Float32Array.from({ length: nIn }, u), out = new Float64Array(nOut + 2).fill(7); if (k === 2) { x[0] = 0; W[(nOut - 1) * nIn] = Infinity; } if (k === 3) { x[0] = -0; x[nIn - 1] = 0; } if (k === 4) x[nIn >> 1] = Infinity; if (k === 5) x[0] = NaN;
        denseSums(W, b, x, nIn, nOut, out); for (let o = 0; o < nOut; o++) { let a = b[o]; for (let i = 0; i < nIn; i++) a += W[o * nIn + i] * x[i]; sums++; if (!Object.is(out[o], a)) sumsSame = false; } if (out[nOut] !== 7 || out[nOut + 1] !== 7) sumsSame = false;
    } }
console.log("denseSums: " + (sumsSame ? "PASS" : "FAIL") + " -- " + sums + " sums against one at a time, to the bit");
const learned = after.dockRate >= before.dockRate + 0.25 && after.avgDist < before.avgDist * 0.5;
console.log("result: " + (learned ? "PASS -- policy learned to dock (thruster control with momentum/drift)" : "WEAK"));
process.exit(learned && sumsSame ? 0 : 1);
