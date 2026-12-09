// WebGLEngine/tools/ship/headToHead105-selfcheck.mjs -- H105's library (tools/ship/headToHead105.mjs), on fabricated readings
//
// The seeded generator and the noise starts (same on every call, the pins on their targets, the amplitude 2.5 mm);
// the golden verdict and its 1e-3 line (a low AT the line is not safe); the disagreement count's 1e-9 line; the four
// checks failing by name; a real 2-step DRAPE sheet, so runSheet is driven rather than only read; the command's
// short smoke written beside the result, never as it.
//
// SABOTAGE LOG (each in an isolated copy of the file, never the live tree):
//   verdictOf's `< SAFE` -> `<= SAFE` -> row 3c red by name.
//   the disagreement test `r.low > AGREE` -> `r.low >= 0` -> row 3b red by name.
//   check 1's bar removed (`>= 0`) -> row 4 red by name.
//   determinism compared to 1e-6 instead of bit for bit -> row 4 red by name.
//   noise built around x_n instead of the prediction -> went 0 red at first: row 2 used a state at rest, where the two
//     are the same point. Row 2 now moves the sheet at 1 m/s; re-sabotaged -> row 2 red by name.
import fs from "node:fs";
import * as H from "./headToHead105.mjs";
import * as X96 from "./headToHead96.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };

{ const a = H.mulberry32(42), b = H.mulberry32(42), c = H.mulberry32(43);
  const xa = [a(), a(), a()], xb = [b(), b(), b()], xc = [c(), c(), c()];
  ok("1 the generator: same seed same draws, another seed other draws, all in [0, 1)",
     JSON.stringify(xa) === JSON.stringify(xb) && JSON.stringify(xa) !== JSON.stringify(xc) && [...xa, ...xc].every((u) => u >= 0 && u < 1));
  ok("1b seeds differ by scene, step and start", new Set([H.seedOf("HANG", 0, 1), H.seedOf("DRAPE", 0, 1), H.seedOf("HANG", 1, 1), H.seedOf("HANG", 0, 2)]).size === 4); }

{ const scene = X96.sceneOf("DRAPE"), model = X96.modelOf(scene), x = Float64Array.from(scene.rest), v = new Float64Array(x.length);
  for (let i = 1; i < v.length; i += 3) v[i] = -1;   // moving at 1 m/s: the prediction is 3.3 mm from x_n, more than the noise
  const pc = X96.stepProblem(scene, x, v, 0), s1 = H.startsOf(scene, model, pc, x, 0, "DRAPE"), s2 = H.startsOf(scene, model, pc, x, 0, "DRAPE");
  let maxOff = 0;
  for (const s of s1.slice(2)) for (let i = 0; i < x.length; i++) maxOff = Math.max(maxOff, Math.abs(s.x0[i] - pc.x0[i]));
  ok("2 six starts in order, COLD is the inertial prediction itself, STILL is x_n, noise within 2.5 mm and repeatable",
     JSON.stringify(s1.map((s) => s.id)) === JSON.stringify(H.STARTS) && s1[0].x0 === pc.x0 && s1.slice(2).every((s) => !s.invalid && s.amplitude === H.NOISE) &&
     maxOff > 0 && maxOff <= H.NOISE && s1.every((s, i) => s.x0.every((q, j) => Object.is(q, s2[i].x0[j]))), "max offset " + maxOff); }

const row = (n, low, extra = {}) => ({ n, den: 1, coldOk: true, graded: true, low, dist: 1e-4, best: "STILL", converged: 6, invalid: 0, E: [], ...extra });
const sheet = (scene, lows) => ({ scene, rows: Array.from({ length: H.STEPS }, (_, n) => row(n, lows[n] ?? 0)) });
const green = () => ({ steps: H.STEPS, sheets: [sheet("HANG", {}), sheet("DRAPE", { 73: 8e-6, 74: 5e-7 }), sheet("TWIST", { 10: 1e-12 })],
                       determinism: { a: [[1, 2], [3, 4]], b: [[1, 2], [3, 4]] } });
{ const L = H.report(green());
  ok("3 golden verdict: largest low 8e-6 on DRAPE step 73 is SAFE", L[0] === "THE REFERENCE IS SAFE NEAR CONTACT: YES (largest low 8.00e-6 on DRAPE step 73, from STILL)", L[0]);
  ok("3b disagreements count lows above 1e-9 only: DRAPE 2, TWIST's 1e-12 not one",
     L.some((l) => l.startsWith("  DRAPE: 2 of 300 graded steps disagree") && l.includes("steps 73,74")) && L.some((l) => l.startsWith("  TWIST: 0 of 300")));
  const atLine = green(); atLine.sheets[2].rows[5].low = H.SAFE;
  ok("3c a low AT 1e-3 is not safe, and the scene and step are named", H.verdictOf(atLine).line === "THE REFERENCE IS SAFE NEAR CONTACT: NO (largest low 1.00e-3 on TWIST step 5, from STILL)", H.verdictOf(atLine).line); }

{ const bad = (f) => { const r = green(); f(r); return H.checksOf(r).filter((c) => !c.pass).map((c) => c.id).join(","); };
  ok("4 each check fails by name: cold below 99.5%, a short sheet, too few converged starts, invalid starts above 5%, determinism",
     bad(() => {}) === "" &&
     bad((r) => { for (let n = 0; n < 5; n++) r.sheets[1].rows[n].coldOk = false; }) === "1" &&
     bad((r) => { r.sheets[0].rows.pop(); }) === "1" &&
     bad((r) => { for (let n = 0; n < 50; n++) r.sheets[0].rows[n].converged = 2; }) === "2" &&
     bad((r) => { for (let n = 0; n < 50; n++) r.sheets[0].rows[n].invalid = 4; }) === "3" &&
     bad((r) => { r.determinism.b[1][0] = 3.0000000001; }) === "4" && bad((r) => { r.determinism = null; }) === "4",
     bad((r) => { for (let n = 0; n < 5; n++) r.sheets[1].rows[n].coldOk = false; }));
  const notW = H.report({ ...green(), determinism: null });
  ok("4b a failed check reads NOT WEIGHED, never the verdict", notW[0].startsWith("NOT WEIGHED: check 4")); }

{ const s = H.runSheet("DRAPE", { steps: 2 });
  ok("5 a real 2-step DRAPE sheet: six energies per step, the cold solve converged, low >= 0",
     s.rows.length === 2 && s.rows.every((r) => r.E.length === 6 && r.coldOk && r.low !== null && r.low >= 0 && r.invalid === 0) && s.reference === "h101",
     JSON.stringify(s.rows.map((r) => r.low))); }

{ const cmd = fs.readFileSync(new URL("./headToHead105Cmd.mjs", import.meta.url), "utf8");
  ok("6 the command writes a short smoke beside the result, never as it, and runs the determinism sheet",
     /SHORT \? "head-to-head105-short\.json" : "head-to-head105\.json"/.test(cmd) && /"--sheet", "HANG", "--steps", String\(DET_STEPS\)/.test(cmd)); }

console.log("headToHead105-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
