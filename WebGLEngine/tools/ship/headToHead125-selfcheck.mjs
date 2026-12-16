// WebGLEngine/tools/ship/headToHead125-selfcheck.mjs -- gate for Round H125 (NeDO's whole step on the GPU, one readback)
// and its module, physics/learned/nedoResident.mjs.
//
// Host-side packing (incidence lists, hi/lo positions, the per-face float64 parts, the uniforms) in JavaScript; then, where
// a headless GPU opens (node-webgpu, SwiftShader here), the WGSL gradient against incrementalPotential's on a pinned sheet
// and a contact state, one step on each sheet against the float64 step, sync() handing over to the CPU path, and the
// moved-state refusal; then H125's checks failing by name, the verdict's 0.5x edge, NOT RUN on a software adapter, and the
// command export-free. Nothing here is timed.
//
// SABOTAGE LOG (2026-12-15, in a separate worktree at bba268cb0, never the live tree; each restored with git checkout):
//   S1 atan2 without the zero-sine guard ......................... 3 red (rows 4, 6, 7)
//   S2 k_pcommit drops the snapshot refresh ...................... 0 red at first -> 1 red (8b) once 8b was added
//   S3 k_commit keeps pinned rows in the last gradient ............ 0 red at first -> 1 red (8b: 126 pinned rows nonzero)
//   S4 no exact pin placement after readback ..................... 1 red (row 6)
//   S5 no moved-state guard ...................................... 1 red (row 8)
//   S6 the cancelling stress (jm1 = J - 1) ........................ 3 red (rows 4, 6, 7)
//   S7 k_commit drops the snapshot refresh ....................... 0 red at first -> 1 red (8b)
//   S8 k_commit without the log-scale cap ......................... 0 red at first -> 1 red (8b: log scale off by 3.16)
//   The four misses had one cause: rows 6 and 7 start from rest, where DAT never refreshes and the cap is never reached.
//   Row 8b (a 3 m/s TWIST under query radius 0.002) reaches both; writing it also found that this gate's bind wrapper
//   dropped the config argument (fixed: (m, g, o) => R.bind(m, g, o)). At the default radius and 3 m/s the GPU and CPU
//   steps drift 1.3e-5 m by step 2 -- a 1e-7 m nudge between two CPU runs drifts 8.8e-6 m there, so that is float32
//   sensitivity of a fast sheet, not a kernel fault, and 8b uses the small radius where 2 steps agree to 1.2e-7 m.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead125.mjs";
import * as X96 from "./headToHead96.mjs";
import { packModel, packStep, uniformsOf, STEP_WGSL, makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { loadWeights, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { makeFastForward } from "../../physics/learned/nedoNetFast.mjs";
import { createState, step, datRadius, maxLogScale, NEDO_SOLVER } from "../../physics/learned/nedoSolver.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };

// ---------- host-side packing ----------
const hang = X96.sceneOf("HANG"), mH = X96.modelOf(hang), pm = packModel(mH);
{ const F = pm.F, H = pm.H, n = pm.n, tp = pm.tp, PN = 3 * F + 4 * H, FR = PN + n, FC = FR + n + 1, HR = FC + 3 * F, HC = HR + n + 1;
  let good = tp.length === HC + 4 * H;
  const seenF = new Uint8Array(3 * F), seenH = new Uint8Array(4 * H);
  for (let v = 0; v < n && good; v++) {
      for (let e = tp[FR + v]; e < tp[FR + v + 1]; e++) { const s = tp[FC + e]; if (mH.faces[s] !== v || seenF[s] || (e > tp[FR + v] && tp[FC + e - 1] >= s)) good = false; seenF[s] = 1; }
      for (let e = tp[HR + v]; e < tp[HR + v + 1]; e++) { const s = tp[HC + e]; if (mH.hinges[s] !== v || seenH[s] || (e > tp[HR + v] && tp[HC + e - 1] >= s)) good = false; seenH[s] = 1; }
  }
  ok("1 packModel: every face slot (3f+s) and hinge slot (4h+s) is in its own vertex's list exactly once, each list ascending; pinned flags and statics in place",
     good && seenF.every(Boolean) && seenH.every(Boolean) && tp[PN] === 1 && tp[PN + 20] === 1 && tp[PN + 1] === 0 && Math.fround(mH.vertexMass[7]) === pm.stat[7] && Math.fround(mH.bendingWeight[3]) === pm.stat[n + 5 * F + 3]); }
{ const n = mH.n, F = pm.F, X = Float64Array.from(hang.rest, (q, i) => q + 0.3 + 1e-9 * Math.sin(i)), v = X.map((_, i) => Math.cos(i)), prev = X.map((_, i) => Math.sin(i));
  const tg = hang.pinTargets(X96.DT).map((q) => q + 1e-4), b = packStep(mH, X, v, prev, { pinTargets: tg, planes: null });
  let hiLo = 0; for (let i = 0; i < 3 * n; i++) hiLo = Math.max(hiLo, Math.abs(b[i] + b[3 * n + i] - X[i]));
  const f = 5, i = 3 * mH.faces[3 * f], j = 3 * mH.faces[3 * f + 1], k = 3 * mH.faces[3 * f + 2], dm = mH.dmInv;
  let a2 = 0, ab = 0; for (let q = 0; q < 3; q++) { const ea = X[j + q] - X[i + q], eb = X[k + q] - X[i + q], f0 = ea * dm[4 * f] + eb * dm[4 * f + 2], f1 = ea * dm[4 * f + 1] + eb * dm[4 * f + 3]; a2 += f0 * f0; ab += f0 * f1; }
  const o = 27 * n + 9 * f;
  ok("2 packStep: X rebuilt from hi + lo to under 1e-15 m; v, previous v and the pin offsets (target - X, pinned rows only) in place; the per-face |F_X0|^2 - 1 and F_X0.F_X1 formed in float64",
     b.length === 27 * n + 9 * F && hiLo < 1e-15 && b[6 * n + 4] === Math.fround(v[4]) && b[9 * n + 4] === Math.fround(prev[4]) && b[12 * n] === Math.fround(tg[0] - X[0]) && b[12 * n + 3] === 0 && b[12 * n + 60] === Math.fround(tg[3] - X[60]) &&
     b[o + 6] === Math.fround(a2 - 1) && b[o + 8] === Math.fround(ab) && b.subarray(15 * n, 27 * n).every((q) => q === 0), `hi+lo error ${hiLo.toExponential(1)}`); }
{ const u = uniformsOf(mH, { dt: X96.DT, gravity: 9.81, planes: {} }), f = new Float32Array(u.buffer);
  ok("3 uniformsOf: n, F, H, the planes flag, dt, g dt^2, DAT's radius and refresh radius, the log-scale cap",
     u[0] === mH.n && u[1] === pm.F && u[2] === pm.H && u[3] === 1 && f[4] === Math.fround(X96.DT) && f[6] === Math.fround(9.81 * X96.DT * X96.DT) && f[14] === Math.fround(datRadius()) && f[15] === Math.fround(datRadius() * (1 - 1e-6)) && f[16] === Math.fround(maxLogScale())); }
ok("4 the kernel carries the two float32 fixes found in the build: the zero-sine guard on atan2 (SwiftShader's atan2(-0, 1) is pi) and the cancellation-free stress",
   /select\(atan2\(sine, cosine\), 0\.0, sine == 0\.0 && cosine > 0\.0\)/.test(STEP_WGSL) && /let jm1 = detm1 \/ \(J \+ 1\.0\);/.test(STEP_WGSL) && /F0 \* \(jm1 - e1\) \+ F1 \* p/.test(STEP_WGSL));

// ---------- on a GPU ----------
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): rows 5-8 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h125GateInstance = inst;
    const adapter = await inst.requestAdapter();
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBuffersPerShaderStage: 8 } });
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), W = loadWeights(manifest, bytes);
    const R = makeNedoResident(dev, { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage }), bind = (m, g, o) => R.bind(m, g, o);
    // a contact state without H101's twenty solves: DRAPE's sheet lowered so its middle sits 1 mm inside the sphere, sliding.
    const drape = X96.sceneOf("DRAPE"), mD = X96.modelOf(drape);
    const x = Float64Array.from(drape.rest, (q, i) => (i % 3 === 1 ? 0.149 - 0.5 * (drape.rest[i - 1] ** 2 + drape.rest[i + 1] ** 2) : q));
    const cur = Float64Array.from(x, (q, i) => q - (i % 3 === 0 ? 2e-5 : 0)), contact = { case: "DRAPE lowered", scene: "DRAPE", model: mD, x, ctx: { inertial: Float64Array.from(x, (q, i) => q + 1e-4 * Math.sin(i)), current: cur, planes: X96.spherePlanes(cur), dt: X96.DT, gravity: X96.G } };
    const g = await H.gradientAgreement(bind, [H.pinnedCases()[0], H.pinnedCases()[1], contact]);
    ok(`5 the WGSL "nedo" gradient within ${H.GRAD_TOL} of the largest component on HANG and TWIST perturbed (pinned) and on a sliding contact state`,
       g.length === 3 && g.every((c) => c.rel <= H.GRAD_TOL) && g[2].contacts > 0 && g[1].pinned === 42, g.map((c) => `${c.case}: ${c.rel.toExponential(2)} (${c.contacts} in contact)`).join("; "));
    const s = await H.stepAgreement(bind, W, X96.SCENES, 1, 5);
    ok(`6 one step at 5 iterations on each of HANG, DRAPE and TWIST within ${H.STEP_TOL} m of the float64 step, finite, pins exactly on target`,
       s.length === 3 && s.every((r) => r.maxDiff[0] <= H.STEP_TOL && r.finite && r.pinsExact), s.map((r) => `${r.scene} ${r.maxDiff[0].toExponential(2)} m`).join(", "));
    { const tw = X96.sceneOf("TWIST"), mT = X96.modelOf(tw), gT = meshGraph(mT.n, mT.edges), fast = makeFastForward(W, mT.n, gT), sim = bind(mT, gT);
      const a = createState(Float64Array.from(tw.rest), new Float64Array(3 * mT.n)), b = createState(Float64Array.from(tw.rest), new Float64Array(3 * mT.n));
      const ctx = (st, k) => ({ dt: X96.DT, gravity: tw.gravity, planes: null, pinTargets: tw.pinTargets((k + 1) * X96.DT) });
      for (let k = 0; k < 2; k++) { step(a, mT, ctx(a, k), { iterations: 5, weights: W, graph: gT, forward: (i, p) => fast(i, p) }); await sim.step(b, ctx(b, k), { iterations: 5 }); }
      const hidden = b.reference === null && b.history === null && b.resident === true;
      await sim.sync(b);
      let ref = 0, lg = 0; for (let i = 0; i < a.reference.length; i++) { ref = Math.max(ref, Math.abs(a.reference[i] - b.reference[i])); lg = Math.max(lg, Math.abs(a.history.lastUpdate[i] - b.history.lastUpdate[i])); }
      step(a, mT, ctx(a, 2), { iterations: 5, weights: W, graph: gT, forward: (i, p) => fast(i, p) }); step(b, mT, ctx(b, 2), { iterations: 5, weights: W, graph: gT, forward: (i, p) => fast(i, p) });
      let e = 0; for (let i = 0; i < a.positions.length; i++) e = Math.max(e, Math.abs(a.positions[i] - b.positions[i]));
      ok("7 sync(): after two resident TWIST steps the snapshot and history are read back (hidden from the state until then), and the CPU step carries on from them within 1e-6 m of an all-CPU run (log scale within 1e-3: ten float32 network calls move it ~3e-4)",
         hidden && ref < 1e-6 && lg < 1e-6 && a.history.logScale.every((q, k) => Math.abs(q - b.history.logScale[k]) < 1e-3) && e < 1e-6, `snapshot ${ref.toExponential(2)} m, last move ${lg.toExponential(2)} m, next step ${e.toExponential(2)} m`);
      let threw = false; const c = createState(Float64Array.from(tw.rest), new Float64Array(3 * mT.n)), sim2 = bind(mT, gT);
      await sim2.step(c, ctx(c, 0), { iterations: 1 }); c.positions[5] += 1e-3;
      try { await sim2.step(c, ctx(c, 1), { iterations: 1 }); } catch (err) { threw = /moved outside this sim/.test(err.message); }
      ok("8 a state moved behind the sim's back between steps is refused by name (its snapshot and history on the device would be stale)", threw); }
    // 8b (sabotage pass): rows 6 and 7 start from rest, where DAT never refreshes and the log scale never reaches its
    // cap, so a k_pcommit or k_commit that dropped the snapshot refresh, a k_commit that kept pinned rows in the last
    // gradient, and a k_commit without the cap all went 0 red. A fast TWIST under a small query radius exercises all three.
    { const tw = X96.sceneOf("TWIST"), mT = X96.modelOf(tw), gT = meshGraph(mT.n, mT.edges), fast = makeFastForward(W, mT.n, gT);
      const cfg = { ...NEDO_SOLVER, queryRadius: 0.002 }, cap = maxLogScale(cfg), sim = bind(mT, gT, { config: cfg });
      const v0 = Float64Array.from({ length: 3 * mT.n }, (_, i) => (i % 3 === 0 ? 3 : 0));
      const a = createState(Float64Array.from(tw.rest), v0), b = createState(Float64Array.from(tw.rest), v0);
      const ctx = (k) => ({ dt: X96.DT, gravity: tw.gravity, planes: null, pinTargets: tw.pinTargets((k + 1) * X96.DT) });
      let refreshed = false, capped = false;
      for (let k = 0; k < 2; k++) {
          const start = Float64Array.from(a.positions);
          step(a, mT, ctx(k), { iterations: 5, weights: W, graph: gT, config: cfg, forward: (i, p) => fast(i, p) });
          await sim.step(b, ctx(k), { iterations: 5 });
          if (a.reference.some((q, i) => q !== start[i])) refreshed = true;
          if (a.history.logScale.some((q) => q === cap)) capped = true;
      }
      await sim.sync(b);
      let pos = 0, ref = 0, lg = 0, lu = 0, pinRows = 0;
      for (let i = 0; i < a.positions.length; i++) {
          pos = Math.max(pos, Math.abs(a.positions[i] - b.positions[i])); ref = Math.max(ref, Math.abs(a.reference[i] - b.reference[i]));
          lg = Math.max(lg, Math.abs(a.history.lastGradient[i] - b.history.lastGradient[i]) / (1 + Math.abs(a.history.lastGradient[i])));
          lu = Math.max(lu, Math.abs(a.history.lastUpdate[i] - b.history.lastUpdate[i]));
          if (mT.pinned[Math.floor(i / 3)] && b.history.lastGradient[i] !== 0) pinRows++;
      }
      const ls = a.history.logScale.map((q, k) => Math.abs(q - b.history.logScale[k]));
      ok("8b a fast TWIST (3 m/s, query radius 0.002) where the CPU step refreshes DAT's snapshot and caps the log scale: positions, snapshot and last move within 1e-6 m, last gradient within 1e-3 relative with every pinned row exactly 0, log scale within 1e-3",
         refreshed && capped && pos < 1e-6 && ref < 1e-6 && lu < 1e-6 && lg < 1e-3 && pinRows === 0 && ls.every((q) => q < 1e-3),
         `refreshed ${refreshed}, capped ${capped}; positions ${pos.toExponential(2)}, snapshot ${ref.toExponential(2)}, last move ${lu.toExponential(2)} m; last gradient ${lg.toExponential(2)}, ${pinRows} pinned rows nonzero; log scale ${Math.max(...ls).toExponential(2)}`); }
}

// ---------- the round's checks and verdict on synthetic results ----------
const good = () => ({ adapter: "NVIDIA / pascal / GeForce GTX 1080",
    gradient: [{ case: "HANG perturbed", n: 441, contacts: 0, pinned: 2, rel: 3e-7, largest: 0.1 }, { case: "DRAPE step 20", n: 441, contacts: 17, pinned: 0, rel: 2e-6, largest: 0.01 }],
    steps: X96.SCENES.map((sc) => ({ scene: sc, steps: 3, iterations: 20, maxDiff: [1e-8, 2e-8, 4e-8], finite: true, pinsExact: true })),
    timing: H.SIDES.flatMap((sd) => H.ITERS.map((k) => ({ side: sd, n: sd * sd, iterations: k, reps: H.REPS, residentMs: 2, perCallMs: 10, jsMs: 50, finite: true, pinsExact: true }))) });
const failed = (mut) => { const r = good(); mut(r); return H.checksOf(r).filter((c) => !c.ok).map((c) => c.name.split(" ")[0]).join(","); };
ok("9 each check fails by name: a gradient over 1e-5, or no contact fixture, or no pinned one (1); a sheet missing, short a step, or one step over 1e-6 m (2); a non-finite or off-target step graded or timed (3); a software adapter or a cell missing (4)",
   failed(() => {}) === "" && failed((r) => { r.gradient[1].rel = 1.01e-5; }) === "1" && failed((r) => { r.gradient[1].rel = 1e-5; }) === "" && failed((r) => { r.gradient[1].contacts = 0; }) === "1" && failed((r) => { r.gradient[0].pinned = 0; }) === "1" &&
   failed((r) => { r.steps.pop(); }) === "2,3" && failed((r) => { r.steps[0].maxDiff.pop(); }) === "2" && failed((r) => { r.steps[2].maxDiff[2] = 1.01e-6; }) === "2" && failed((r) => { r.steps[2].maxDiff[2] = 1e-6; }) === "" && failed((r) => { r.steps[1].maxDiff[0] = NaN; }) === "2" &&
   failed((r) => { r.steps[1].finite = false; }) === "3" && failed((r) => { r.steps[1].pinsExact = false; }) === "3" && failed((r) => { r.timing[4].pinsExact = false; }) === "3" && failed((r) => { r.timing[4].finite = false; }) === "3" &&
   failed((r) => { r.adapter = "Google / SwiftShader"; }) === "4" && failed((r) => { r.timing.pop(); }) === "4" && failed((r) => { r.timing[0].reps = 3; }) === "4");
{ const at = (res, per) => { const r = good(); const t = r.timing.find((x) => x.side === 21 && x.iterations === 20); t.residentMs = res; t.perCallMs = per; return H.verdictOf(r); };
  ok("10 the verdict's edge at 21 x 21, 20 iterations: 0.50x the per-iteration time is FASTER, 0.51x is NOT FASTER; the 10-iteration cell does not decide it",
     at(5, 10).faster === true && /^FASTER AT 21 X 21/.test(at(5, 10).line) && at(5.1, 10).faster === false && /^NOT FASTER/.test(at(5.1, 10).line) &&
     (() => { const r = good(); r.timing.find((x) => x.side === 21 && x.iterations === 10).residentMs = 100; return H.verdictOf(r).faster === true; })()); }
{ const sw = H.report({ adapter: "Google / SwiftShader driver 5.0.0", gradient: [], steps: [], timing: [] }), nr = H.report({ notRun: "no Vulkan" });
  ok("11 NOT RUN on a software adapter (nothing graded unless --allow-software marks it a smoke) and when no GPU opens", sw.some((l) => /NOT RUN: the adapter/.test(l)) && !sw.some((l) => /CHECK/.test(l)) && nr.some((l) => /NOT RUN: no GPU/.test(l))); }
ok("12 the report names every gradient fixture, sheet and timing cell, and ends in the verdict when weighed", (() => { const L = H.report(good()); return L.filter((l) => /^GRADIENT/.test(l)).length === 2 && L.filter((l) => /^STEP/.test(l)).length === 3 && L.filter((l) => /^TIMING/.test(l)).length === 6 && /^VERDICT FASTER/.test(L[L.length - 1]); })());
{ const t = fs.readFileSync(new URL("./headToHead125Cmd.mjs", import.meta.url), "utf8");
  ok("13 the command is export-free and offers the rig runner's read phase", !/^export /m.test(t) && /args\[0\] === "read"/.test(t)); }

console.log(fails ? `headToHead125-selfcheck: ${fails} FAILED` : "all checks pass");
if (!skip) exitCleanly(fails ? 1 : 0); else process.exitCode = fails ? 1 : 0;
