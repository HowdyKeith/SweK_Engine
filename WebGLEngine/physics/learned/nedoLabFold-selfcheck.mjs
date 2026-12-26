// WebGLEngine/physics/learned/nedoLabFold-selfcheck.mjs -- the physics lab's FOLD sheet and NeDO self-contact switch
// (physics/learned/nedoLabScene.mjs, 2026-12-10; H107's sheet and port, tools/ship/headToHead107.mjs).
//
// What it holds: the lab's NeDO step on a folded sheet is the solver's own step WITH the pairs when the switch is on,
// and WITHOUT them (H98's step) when it is off, bit for bit; the switch can be thrown mid-run; FOLD never runs XPBD
// (no floor, no self-contact), so the page holds the sheet until NeDO has loaded and says so.
//
// SABOTAGE LOG (each in an isolated copy, never the live tree):
//   the lab's CPU step without the self-contact option -> rows 2, 4 red by name.
//   the solver's mid-run pair detection removed -> row 4 red by name (it throws on the missing pairs).
//   setSelfContact ignored -> row 4 (not row 3: the off arm is built off, not switched) red by name.
//   setSolver letting FOLD run XPBD -> row 1 red by name.
//   NEDO_ONLY emptied -> the gate threw at the first FOLD cloth; it now catches a throw and reports it as a named red.
//   2026-12-10, the GPU DAT wiring (rows 7-11), 11 sabotages, 9 red by name first:
//     dat never passed to stepAsync -> 7, 8; passed with the switch off -> 9; datOnGpu always false -> 7, 8, 10;
//     setDat ignored -> 7, 8, 10; the tick dropping the dat -> 10; the status line omitting it -> 10; the page building no
//     kernel, or not returning it -> 11; the solver ignoring opts.dat -> 7, 8.
//     NULL, then fixed: the CPU path not clearing datOnGpu -> row 9c added (GPU step, network cleared, CPU step), red by name.
//     NULL, equivalent: the tick keeping the dat when there is no network. The dat is read only on the WebGPU path, which
//     needs the network, so the cloth behaves identically and the status cannot claim it (row 10's second half).
import fs from "node:fs";
import * as LS from "./nedoLabScene.mjs";
import * as X96 from "../../tools/ship/headToHead96.mjs";
import * as H from "../../tools/ship/headToHead107.mjs";
import { loadWeights, meshGraph } from "./nedoNet.mjs";
import { createState, step } from "./nedoSolver.mjs";
import * as NN from "./nedoNet.mjs";
import { datFractions } from "../xpbd/clothSelfContact.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const W = loadWeights(JSON.parse(fs.readFileSync(new URL("./nedo/nedo-2026-12-08.manifest.json", import.meta.url), "utf8")),
                      new Uint8Array(fs.readFileSync(new URL("./nedo/nedo-2026-12-08.f32.bin", import.meta.url))));
const ITERS = 5;
process.on("uncaughtException", (e) => { ok("THE GATE THREW before it finished: " + String(e && e.message || e), false); console.log("nedoLabFold-selfcheck: " + fails + " FAILED"); process.exit(1); });
process.on("unhandledRejection", (e) => { ok("THE GATE THREW before it finished: " + String(e && e.message || e), false); console.log("nedoLabFold-selfcheck: " + fails + " FAILED"); process.exit(1); });

// A folded sheet: FOLD's far half turned over the line y = AXIS_Y, z = 0 (where the run holds it after step 240), so it
// lies 6 mm above the near half, and that half moving down at 3 m/s -- 10 mm a step, past DAT's 8.5 mm ball -- so the
// pairs both exist and cut moves.
const scene = H.foldScene(), model = X96.modelOf(scene), graph = meshGraph(model.n, model.edges);
const folded = Float64Array.from(scene.rest), down = new Float64Array(folded.length);
for (let i = 0; i < model.n; i++) {
    const y = folded[3 * i + 1], z = folded[3 * i + 2];
    if (z > 1e-9) { folded[3 * i + 1] = 2 * H.AXIS_Y - y; folded[3 * i + 2] = -z; if (!model.pinned[i]) down[3 * i + 1] = -3; }
}
const n0 = H.FOLD_STEPS;   // the pins are at the end of their arc from here on
const ctxAt = (x, n) => ({ dt: X96.DT, gravity: scene.gravity, planes: scene.planesAt(x), pinTargets: scene.pinTargets((n + 1) * X96.DT) });
const labAt = (on) => { const c = LS.makeCloth({ scene: "FOLD", iterations: ITERS, weights: W, selfContact: on }); c.x = Float64Array.from(folded); c.v = Float64Array.from(down); c.frame = n0; return c; };
const direct = (withPairs) => { const st = createState(folded, down); step(st, model, ctxAt(folded, n0), { iterations: ITERS, weights: W, graph, gradient: LS.LAB_GRADIENT, ...(withPairs ? { selfContact: H.selfContactOf(model) } : {}) }); return st; };
const same = (a, b) => a.length === b.length && a.every((q, i) => Object.is(q, b[i]));

{ const def = LS.labSceneDef(() => new Promise(() => {})), p = Object.fromEntries(def.params.map((q) => [q.name, q]));
  let threw = ""; const c = LS.makeCloth({ scene: "FOLD", weights: W }); try { c.setSolver("XPBD"); } catch (e) { threw = e.message; }
  ok("1 the lab offers FOLD (scene 3) and a self-contact switch (contact 0/1, on by default); FOLD is NeDO only and refuses XPBD",
     LS.ALL_SCENES.join() === "HANG,DRAPE,TWIST,FOLD" && LS.LAB_SCENES.join() === "HANG,DRAPE,TWIST" && LS.NEDO_ONLY.join() === "FOLD" && p.scene.max === 3 && p.contact && p.contact.min === 0 && p.contact.max === 1 && p.contact.default === 1 && /NeDO only/.test(threw),
     threw); }

const onLab = labAt(true); onLab.step();
const onDirect = direct(true), offDirect = direct(false);
ok("2 switch on: the lab's step on a folded sheet is the solver's step with the pairs, bit for bit, and there are pairs",
   same(onLab.x, onDirect.positions) && onLab.pairCount() > 0, `${onLab.pairCount()} pairs`);

const offLab = labAt(false); offLab.step();
ok("3 switch off: the lab's step is H98's (no pairs, no DAT fractions), bit for bit, and it differs from the step with them",
   same(offLab.x, offDirect.positions) && !same(offLab.x, onLab.x) && offLab.pairCount() === 0,
   `largest difference on/off ${Math.max(...offLab.x.map((q, i) => Math.abs(q - onLab.x[i]))).toExponential(2)} m`);

{ let err = ""; const c = labAt(false);
  try { c.step(); c.setSelfContact(true); c.step(); } catch (e) { err = e.message; }
  ok("4 switched on mid-run: the next step keeps the snapshot, detects its pairs and runs", !err && c.pairCount() > 0 && c.finite, err || `${c.pairCount()} pairs`); }

{ let resolve; const def = LS.labSceneDef(() => new Promise((r) => { resolve = r; }));
  const s = def.build(), P = { scene: 3, solver: 1, iters: 0, contact: 1 };
  def.step(s, P); const heldFrame = s.cloth.frame, heldStatus = def.status(s);
  const h = def.build(); def.step(h, { scene: 0, solver: 1, iters: 0, contact: 1 });
  ok("5 before NeDO loads, FOLD holds its sheet and says why; HANG runs XPBD meanwhile",
     s.cloth.scene === "FOLD" && heldFrame === 0 && /waiting for NeDO/.test(heldStatus) && h.cloth.solver === "XPBD" && h.cloth.frame === 1,
     heldStatus);
  await new Promise((r) => setTimeout(r, 0));   // the page's load is called a microtask after build()
  resolve({ weights: W, network: null }); await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0));
  def.step(s, P);
  ok("6 once loaded, FOLD steps on NeDO and the status line names the switch and the pair count",
     s.cloth.frame === 1 && s.cloth.solver === "NEDO" && /self-contact on \(\d+ pairs\)/.test(def.status(s)), def.status(s)); }

// The WebGPU path's DAT (2026-12-10): the page hands the scene { network, dat } on one device (physics-lab.html loadNedo,
// physics/learned/datWgsl.mjs). Here the network is the float64 port behind a promise and the dat is the JS port behind a
// counter, so the step must equal the solver's own CPU step bit for bit -- and a dat that lies must move the cloth.
{ const network = async (i, p, g) => NN.forward(W, i, p, g);
  const counted = (f) => { const d = { calls: 0, fractions: async (...a) => { d.calls++; return f(...a); } }; return d; };
  const gpuLab = (on, dat) => { const c = labAt(on); c.setNetwork(network); c.setDat(dat); return c; };
  const honest = counted(datFractions), c7 = gpuLab(true, honest); await c7.step();
  ok("7 WebGPU path, switch on, a dat handed in: DAT is answered by it (called each projection), the path says so, and the step is the solver's with the pairs, bit for bit",
     honest.calls > 0 && c7.datOnGpu === true && c7.path === "webgpu" && same(c7.x, onDirect.positions), `${honest.calls} calls`);
  const liar = counted((o) => new Float64Array(o.length / 3).fill(1)), c8 = gpuLab(true, liar); await c8.step();
  ok("8 a dat that never truncates (every fraction 1) moves the folded sheet differently: the handed-in dat is what decides the cut",
     liar.calls > 0 && !same(c8.x, c7.x), `largest difference ${Math.max(...c8.x.map((q, i) => Math.abs(q - c7.x[i]))).toExponential(2)} m`);
  const idle = counted(datFractions), c9 = gpuLab(false, idle); await c9.step();
  ok("9 switch off with a dat handed in: it is never called, the path does not claim it, and the step is H98's, bit for bit",
     idle.calls === 0 && c9.datOnGpu === false && same(c9.x, offDirect.positions));
  const c9c = gpuLab(true, honest); await c9c.step(); const was = c9c.datOnGpu; c9c.setNetwork(null); c9c.step();
  ok("9c the WebGPU path falling back to the CPU (the page's catch clears the network) stops claiming DAT on WebGPU",
     was === true && c9c.path === "cpu" && c9c.datOnGpu === false);
  const c9b = gpuLab(true, null); await c9b.step();
  ok("9b no dat handed in: the WebGPU path falls back to the solver's own DAT, bit for bit, and does not claim the GPU",
     c9b.datOnGpu === false && same(c9b.x, onDirect.positions)); }

{ const status = async (loadedValue) => {
    const def = LS.labSceneDef(() => Promise.resolve(loadedValue)), s = def.build(), P = { scene: 3, solver: 1, iters: 0, contact: 1 };
    await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0));
    const r = def.step(s, P); if (r && r.then) await r; await new Promise((r) => setTimeout(r, 0));
    return { st: def.status(s), cl: s.cloth, ld: def.loaded ? def.loaded() : null }; };
  const network = async (i, p, g) => NN.forward(W, i, p, g), dat = { calls: 0, fractions: async (...a) => { dat.calls++; return datFractions(...a); } };
  const withDat = await status({ weights: W, network, dat }), noNet = await status({ weights: W, network: null, dat });
  // (the flat sheet at frame 0 has no pairs, so the dat is not called here; rows 7-9 hold what it does when called)
  ok("10 the page's loaded { network, dat } reaches the cloth: the status line names DAT on WebGPU; without a network the dat is dropped and the line does not claim it",
     /self-contact on \(\d+ pairs, DAT on WebGPU\)/.test(withDat.st) && withDat.cl.datOnGpu === true &&
     noNet.cl.path === "cpu" && noNet.cl.datOnGpu === false && /self-contact on \(\d+ pairs\)/.test(noNet.st),
     withDat.st + "  |  " + noNet.st); }

// 2026-12-24: read from physics/labBench.mjs, where the lab's scenes and their loaders moved; physics-lab.html imports them
{ const html = fs.readFileSync(new URL("../labBench.mjs", import.meta.url), "utf8");
  ok("11 physics-lab.html builds the DAT kernel on the network's device and hands it to the scene",
     /import \{ makeDatGpu \} from "\.\/learned\/datWgsl\.mjs"/.test(html) && /makeDatGpu\(dev\)/.test(html) && /return \{ weights, network, dat, device \}/.test(html)); }

// 2026-12-15: feeding the lab's NeDO the exact gradient (H128) turned row 3's difference into NaN: the complex-step friction
// gradient took Math.sqrt of re^2 - im^2 = -1e-60 where a pair's relative motion was exactly along its normal.
{ const CS = await import("../xpbd/clothSelfContact.mjs");
  // a vertex 1 mm above a triangle in y = 0, moving straight down since the step began (no tangential motion at all)
  const x = Float64Array.from([0.2, 0.001, 0.2, 0, 0, 0, 1, 0, 0, 0, 0, 1]), cur = Float64Array.from(x); cur[1] = 0.002;
  const g = CS.frictionGradientCS(x, cur, null, null, "vt", 0, 0, [0, 1, 2, 3], CS.SELF_CONTACT.radius, CS.SELF_CONTACT.stiffness, 0.3, 0.01 * X96.DT);
  const onLab = labAt(true); onLab.step();
  ok("11 the exact friction gradient of a pair moving only along its normal is finite (zero to 1e-20: there is no tangential motion), and the lab's FOLD step with the exact gradient is finite",
     g.every((q) => Number.isFinite(q) && Math.abs(q) < 1e-20) && onLab.x.every((q) => Number.isFinite(q)), Array.from(g).slice(0, 3).join(",")); }

// SABOTAGE (2026-12-15, worktree): V1 clothSelfContact's complex sqrt unclamped -> row 11 red. V2 LAB_GRADIENT back to "nedo"
// -> 0 red at first (no row stepped a sheet in contact through the lab), then row 12 below was added and V2 -> row 12 red.
// H128 (Keith's call, 2026-12-15): the lab's NeDO takes the exact gradient. On DRAPE lowered into the sphere the lab's CPU step
// must be step()'s with gradient "exact", bit for bit, and differ from NeDO's own (sabotage V2: LAB_GRADIENT back to "nedo"
// went 0 red until this row).
{ const dr = X96.sceneOf("DRAPE"), md = X96.modelOf(dr), gD = meshGraph(md.n, md.edges);
  const x = Float64Array.from(dr.rest, (q, i) => (i % 3 === 1 ? 0.149 - 0.5 * (dr.rest[i - 1] ** 2 + dr.rest[i + 1] ** 2) : q)), v = new Float64Array(3 * md.n).map((_, i) => (i % 3 === 0 ? 0.2 : 0));
  const c = LS.makeCloth({ scene: "DRAPE", iterations: ITERS, weights: W }); c.x = Float64Array.from(x); c.v = Float64Array.from(v); c.frame = 0; c.step();
  const at = (gradient) => { const st = createState(x, v); step(st, md, { dt: X96.DT, gravity: dr.gravity, planes: dr.planesAt(x), pinTargets: dr.pinTargets(X96.DT) }, { iterations: ITERS, weights: W, graph: gD, gradient }); return st.positions; };
  const ex = at("exact"), own = at("nedo");
  ok("12 the lab feeds NeDO the exact gradient (H128): on DRAPE in contact its CPU step is step()'s with \"exact\", bit for bit, and not NeDO's own",
     LS.LAB_GRADIENT === "exact" && same(c.x, ex) && !same(c.x, own)); }

console.log("nedoLabFold-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
