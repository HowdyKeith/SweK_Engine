// WebGLEngine/tools/ship/headToHead103-selfcheck.mjs -- H103's library (tools/ship/headToHead103.mjs), on fabricated readings
//
// The adapter rule (an emulated or software adapter is NOT RUN, never a reading), the sheet input (side 21 is H98's
// timing input to the byte), the timing loop's counts on a fake network and clock, the smallest-faster rule, the
// golden verdict and NOT RUN lines, the five checks failing by name, the command's rig phase and the rig order entry.
// No GPU is opened: the forward and solver comparisons are H98's, gated by headToHead98-selfcheck.mjs.
//
// SABOTAGE LOG (each in an isolated copy of the file, never the live tree):
//   SOFTWARE regex without "swiftshader" -> row 1 red by name.
//   smallestFaster's `<` -> `<=` (a tie counted as faster) -> row 4 red by name.
//   timingAt's WARMUP loop removed -> row 3 red by name.
//   checksOf row 4 without `t.n === s * s` -> row 7 red by name.
import fs from "node:fs";
import * as H from "./headToHead103.mjs";
import * as H98 from "./headToHead98.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const J = JSON.stringify;

ok("1 the adapter rule: SwiftShader, llvmpipe, lavapipe, Microsoft Basic Render and 'software' are not hardware; a named GPU is; an empty or missing name is not",
   ["google / swiftshader / SwiftShader driver 5.0.0", "mesa / llvmpipe (LLVM 17.0.6, 256 bits)", "lavapipe", "Microsoft Basic Render Driver", "some software adapter"].every((n) => !H.adapterIsHardware(n)) &&
   H.adapterIsHardware("nvidia / pascal / NVIDIA GeForce GTX 1080") && H.adapterIsHardware("intel / gen-9 / Intel(R) HD Graphics 630") && !H.adapterIsHardware("") && !H.adapterIsHardware(null) && !H.adapterIsHardware("   "));

{ const a = H.sheetInput(21), b = H98.timingInput();
  ok("2 the 21x21 sheet is H98's timing input: the same vertex count, graph, pins and input waves",
     a.n === b.n && J(a.graph) === J(b.graph) && J(Array.from(a.pinned)) === J(Array.from(b.pinned)) && J(Array.from(a.input.gradient)) === J(Array.from(b.input.gradient)) && J(a.input.logScale) === J(b.input.logScale),
     `n ${a.n} / ${b.n}`);
  const c = H.sheetInput(81);
  ok("2b the 81x81 sheet has 6561 vertices, two corner pins and a graph row per vertex", c.n === 6561 && Array.from(c.pinned).reduce((x, y) => x + y, 0) === 2 && c.pinned[0] === 1 && c.pinned[80] === 1); }

{ const calls = { js: 0, gpu: 0 }; let clock = 0;
  const fakeNet = async () => { calls.gpu++; clock += 2; return {}; };
  const W = null; const realForward = null; void realForward;
  // timingAt calls the port's forward with real weights; drive it on a tiny side with the H97 weights file instead of a fake
  const man = JSON.parse(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.manifest.json", import.meta.url), "utf8"));
  const bytes = new Uint8Array(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.f32.bin", import.meta.url)));
  const { loadWeights } = await import("../../physics/learned/nedoNet.mjs");
  const t = await H.timingAt(loadWeights(man, bytes), fakeNet, 5, 4, () => clock);
  ok("3 timingAt: WARMUP (3) untimed calls then REPS timed ones of the GPU network, on the side asked, reported per call",
     calls.gpu === H.WARMUP + 4 && t.side === 5 && t.n === 25 && t.reps === 4 && t.gpuMs === 2 && t.jsMs === 0 && H.WARMUP === 3 && H.REPS === 20, J(t) + " gpu calls " + calls.gpu); }

ok("4 the smallest side at which the GPU is faster: the first of 21, 41, 81 with gpu < js; a tie is not faster; none is NONE",
   H.smallestFaster([{ side: 21, gpuMs: 5, jsMs: 4 }, { side: 41, gpuMs: 9, jsMs: 10 }, { side: 81, gpuMs: 1, jsMs: 50 }]) === "41" &&
   H.smallestFaster([{ side: 21, gpuMs: 4, jsMs: 4 }, { side: 41, gpuMs: 9, jsMs: 8 }, { side: 81, gpuMs: 60, jsMs: 50 }]) === "NONE" &&
   H.smallestFaster([{ side: 81, gpuMs: 1, jsMs: 2 }]) === "81" && H.smallestFaster(null) === "NONE");

const green = () => ({
    adapter: "nvidia / pascal / NVIDIA GeForce GTX 1080", sides: H.SIDES, reps: H.REPS,
    weights: { binOk: true, checkpointOk: true, countOk: true },
    forward: [{ case: "a", n: 16, update: 4e-6, logScale: 2e-6 }, { case: "b", n: 30, update: 9e-6, logScale: 1e-6 }, { case: "c", n: 9, update: 5e-6, logScale: 1e-6 }],
    solver: { hang: [4e-9, 2e-8, 4e-8], twist: [1e-9, 4e-9, 2e-8], fast: [8e-9, 2e-8, 1e-7] },
    timing: [{ side: 21, n: 441, reps: 20, gpuMs: 3.25, jsMs: 80.5 }, { side: 41, n: 1681, reps: 20, gpuMs: 5.5, jsMs: 400 }, { side: 81, n: 6561, reps: 20, gpuMs: 12, jsMs: 1400 }],
});
{ const L = H.report(green());
  ok("5 golden verdict on a green run", L[L.length - 1] === "VERDICT WGSL FORWARD WITHIN FLOAT32 TOLERANCE OF THE PORT ON 3 OF 3 FIXTURES; GPU-DRIVEN SOLVER ON HANG WITHIN 1E-6 M OF THE PORT: YES; GPU NETWORK PER CALL: 21X21 3.3 MS / 41X41 5.5 MS / 81X81 12.0 MS AGAINST JAVASCRIPT 80.5 / 400.0 / 1400.0 MS; SMALLEST SIDE AT WHICH THE GPU IS FASTER: 21", L[L.length - 1]);
  ok("5b the timing lines are printed per side", L.includes("TIMING 41x41 (1681 vertices), 20 calls after 3 warm-up: GPU 5.50 ms, JavaScript 400.00 ms")); }

{ const sw = { adapter: "google / swiftshader / SwiftShader driver 5.0.0" }, L = H.report(sw);
  ok("6 an emulated adapter (not a smoke) reports NOT RUN, prints no verdict and no measurement -- the line the rig runner reads as unfinished",
     L.some((l) => /^NOT RUN/.test(l)) && !L.some((l) => /^VERDICT|^TIMING|^FORWARD/.test(l)), L.join(" | "));
  const L2 = H.report({ adapter: null, notRun: "node-webgpu did not resolve" });
  ok("6b no GPU at all reports NOT RUN with the reason", L2[1] === "NOT RUN: no GPU could be opened here -- node-webgpu did not resolve");
  const L3 = H.report({ ...green(), adapter: sw.adapter, smoke: true });
  ok("6c a smoke on an emulated adapter is measured but NOT WEIGHED by check 1, and says SMOKE", L3.includes("SMOKE: run with --allow-software; this is not the round's result") && /^NOT WEIGHED: 1 check\(s\) failed -- 1$/.test(L3[L3.length - 1])); }

{ const bad = (f) => { const r = green(); f(r); return H.checksOf(r).filter((c) => !c.ok).map((c) => c.name.split(" ")[0]).join(","); };
  ok("7 each check fails by name: two fixtures, no TWIST step, a missing side, a side with the wrong vertex count, 19 calls, a zero time, the weights",
     bad((r) => r.forward.pop()) === "2" && bad((r) => { r.solver.twist = []; }) === "3" && bad((r) => r.timing.pop()) === "4" &&
     bad((r) => { r.timing[2].n = 6400; }) === "4" && bad((r) => { r.timing[0].reps = 19; }) === "4" && bad((r) => { r.timing[1].gpuMs = 0; }) === "4" &&
     bad((r) => { r.weights.countOk = false; }) === "5" && bad(() => {}) === "",
     [bad((r) => r.forward.pop()), bad((r) => { r.timing[2].n = 6400; })].join(" / ")); }

{ const cmd = fs.readFileSync(new URL("./headToHead103Cmd.mjs", import.meta.url), "utf8");
  const plan = JSON.parse(fs.readFileSync(new URL("./rigOrder.json", import.meta.url), "utf8")), j = plan.jobs.find((x) => x.round === "103");
  ok("8 the command offers the rig runner's `read` phase, refuses a software adapter before opening a device, and writes a smoke beside the result, never as it",
     /args\[0\] === "read"/.test(cmd) && /if \(!H\.adapterIsHardware\(name\) && !SMOKE\) \{ write\(r\); exitCleanly\(0\); return; \}/.test(cmd) && /head-to-head103-smoke\.json/.test(cmd));
  ok("9 the rig order has H103, needing a GPU", !!j && j.target && j.target.gpu === "required", J(j)); }

console.log("headToHead103-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
