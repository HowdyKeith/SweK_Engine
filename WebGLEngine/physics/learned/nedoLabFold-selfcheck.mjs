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
import fs from "node:fs";
import * as LS from "./nedoLabScene.mjs";
import * as X96 from "../../tools/ship/headToHead96.mjs";
import * as H from "../../tools/ship/headToHead107.mjs";
import { loadWeights, meshGraph } from "./nedoNet.mjs";
import { createState, step } from "./nedoSolver.mjs";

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
const direct = (withPairs) => { const st = createState(folded, down); step(st, model, ctxAt(folded, n0), { iterations: ITERS, weights: W, graph, ...(withPairs ? { selfContact: H.selfContactOf(model) } : {}) }); return st; };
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

console.log("nedoLabFold-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
