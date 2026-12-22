// WebGLEngine/tools/ship/headToHead126-selfcheck.mjs -- H126's library (tools/ship/headToHead126.mjs) and the fast network
// (physics/learned/nedoNetFast.mjs): bit-identical to nedoNet.forward, faster.
//
// The blocked dense layer against nedoNet's plain one at every remainder shape; H97's fixtures bit-identical; buffers reused
// across calls without leaking one call into the next or aliasing a returned array; a mesh of the wrong size and a missing
// tensor refused; a short run through nedoSolver bit-identical; the three checks failing by name; the verdict's 2x edge; the
// timing's medians and load reading on a fake clock; the command is export-free.
//
// SABOTAGE LOG (2026-12-15, each in a separate git worktree, never the live tree):
//   S1  linearInto's 4-wide block writes b[o] + a0 instead of a0 + b[o]      0 red -- HARMLESS: IEEE addition is commutative,
//       so the two round identically; it is not a change. S1b (the accumulator starts at b[o]) went 4 red: rows 1, 2, 3, 5.
//   S2  the neighbour-mean buffer not cleared between calls                   2 red: rows 3, 5
//   S3  the returned rawGradient aliases the reused buffer                    2 red: rows 3, 5
//   S4  check 3 accepts a load equal to half the cores                       1 red: row 6
//   S5  the trajectory row compares positions only                           0 red -- HARMLESS: the step's velocity is
//       (positions - x) / dt from the same two arrays, so identical positions at every step give identical velocities.
//   S6  the verdict's 2x edge made strict                                    1 red: row 7
//   S7  the size check on a call removed                                     1 red: row 4
import fs from "node:fs";
import * as H from "./headToHead126.mjs";
import { linearInto, makeFastForward } from "../../physics/learned/nedoNetFast.mjs";
import { loadWeights, forward, meshGraph } from "../../physics/learned/nedoNet.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const dir = new URL("../../physics/learned/nedo/", import.meta.url);
const W = loadWeights(JSON.parse(fs.readFileSync(new URL(C.WEIGHTS_FILES.manifest, dir), "utf8")), new Uint8Array(fs.readFileSync(new URL(C.WEIGHTS_FILES.bin, dir))));
const fixtures = JSON.parse(fs.readFileSync(new URL("./nedo-fixtures.json", import.meta.url), "utf8"));

// nedoNet's linear(), as written there (it is not exported).
function plain(x, R, I, Wt, b, O) { const y = new Float64Array(R * O); for (let r = 0; r < R; r++) for (let o = 0; o < O; o++) { let s = 0; for (let i = 0; i < I; i++) s += x[r * I + i] * Wt[o * I + i]; y[r * O + o] = s + b[o]; } return y; }
{ let all = true; const shapes = [];
  for (const [R, I, O] of [[1, 96, 3], [2, 9, 96], [3, 5, 7], [5, 96, 384], [7, 384, 96], [4, 1, 4], [1, 96, 96]]) {
      const x = new Float64Array(R * I).map((_, i) => Math.sin(1.3 * i + R)), Wt = new Float64Array(O * I).map((_, i) => Math.cos(0.7 * i + O) * 1e3), b = new Float64Array(O).map((_, i) => 1e-3 * i);
      const s = plain(x, R, I, Wt, b, O).every((v, i) => Object.is(v, linearInto(new Float64Array(R * O), x, R, I, Wt, b, O)[i]));
      all = all && s; shapes.push(`${R}x${I}->${O} ${s}`); }
  ok("1 the blocked dense layer is bit-identical to nedoNet's plain one at every remainder shape (odd rows, outputs not a multiple of 4)", all, shapes.join("; ")); }

{ const f = H.fixtureIdentity(fixtures, W);
  ok("2 H97's three network fixtures: every output bit-identical", f.length === 3 && f.every((c) => c.identical), f.map((c) => c.case + " " + c.identical).join(", ")); }

{ const c = fixtures.network[1], graph = meshGraph(c.n, c.edges), F = makeFastForward(W, c.n, graph);
  const in1 = { gradient: c.gradient, lastGradient: c.lastGradient, lastUpdate: c.lastUpdate, logScale: c.logScale };
  const in2 = { gradient: c.gradient.map((q) => -2 * q), lastGradient: c.lastGradient.map((q) => 0), lastUpdate: c.lastUpdate.map((q) => 3 * q), logScale: c.logScale.map((s) => s + 0.5) };
  const a = F(in1, c.pinned), keep = Float64Array.from(a.update), b = F(in2, c.pinned);
  ok("3 the reused buffers: a second call with other inputs matches nedoNet bit for bit, and leaves the first call's returned arrays untouched",
     H.outputsIdentical(b, forward(W, in2, c.pinned, graph)) && a.update.every((v, i) => Object.is(v, keep[i])) && a.update !== b.update && a.rawGradient !== b.rawGradient); }

{ const c = fixtures.network[0], graph = meshGraph(c.n, c.edges);
  let wrongN = false, missing = false;
  try { makeFastForward(W, c.n, graph)({ gradient: [], lastGradient: [], lastUpdate: [], logScale: [0, 0, 0] }, new Uint8Array(c.n + 1)); } catch (e) { wrongN = /built for/.test(e.message); }
  try { const W2 = { ...W }; delete W2["blocks.0.mlp.2.bias"]; makeFastForward(W2, c.n, graph); } catch (e) { missing = /no tensor blocks\.0\.mlp\.2\.bias/.test(e.message); }
  ok("4 a call for another mesh size and a missing tensor are refused by name", wrongN && missing); }

{ const t = await H.trajectoryIdentity("HANG", W, 2, 3);
  ok("5 a short run through nedoSolver (HANG, 2 steps at 3 iterations): positions and velocities bit-identical at every step", t.identical && t.firstDiff === null && t.steps === 2, JSON.stringify(t)); }

const good = () => ({ cores: 4, fixtures: [1, 2, 3].map((i) => ({ case: "c" + i, identical: true })), contact: { identical: true },
                      trajectories: ["HANG", "DRAPE", "TWIST"].map((s) => ({ scene: s, steps: 300, iterations: 10, identical: true, firstDiff: null })),
                      timing: H.SIDES.map((s) => ({ side: s, n: s * s, old: 70, fast: 28, factor: 2.5, maxLoad: 0.5 })) });
const failed = (mut) => { const r = good(); mut(r); return H.checksOf(r).failed.join(","); };
ok("6 each check fails by name: a fixture or the contact state not identical (1); a sheet missing, short of 300 steps or differing (2); a timing arm read at load >= half the cores, or a size missing (3)",
   failed(() => {}) === "" && failed((r) => { r.fixtures[2].identical = false; }) === "1" && failed((r) => { r.contact.identical = false; }) === "1" && failed((r) => { r.fixtures.pop(); }) === "1" &&
   failed((r) => { r.trajectories.pop(); }) === "2" && failed((r) => { r.trajectories[1].steps = 299; }) === "2" && failed((r) => { r.trajectories[0].identical = false; }) === "2" &&
   failed((r) => { r.timing[2].maxLoad = 2.0; }) === "3" && failed((r) => { r.timing[2].maxLoad = 1.99; }) === "" && failed((r) => { r.timing.pop(); }) === "3");
{ const at = (f) => { const r = good(); r.timing[0].factor = f; return H.verdictOf(r); };
  ok("7 the verdict's edge: 2.00x at 21 x 21 is FASTER, 1.99x is NOT FASTER; NOT WEIGHED names the check",
     at(2).faster === true && /^FASTER AT 21 x 21: 2\.00x/.test(at(2).line) && at(1.99).faster === false && /^NOT FASTER/.test(at(1.99).line) &&
     H.verdictOf({ ...good(), contact: { identical: false } }).line === "NOT WEIGHED: check 1 failed", at(2).line); }

{ let t = 0, calls = 0; const clock = () => { calls++; t += calls % 2 ? 0 : 1; return t; };   // every timed call reads 1 ms
  const r = H.timing(W, [5], 4, 1, clock, () => 0.25);
  ok("8 the timing on a fake clock: medians per arm, the factor, the largest load read, the sheet's size", r.length === 1 && r[0].n === 25 && r[0].old === 1 && r[0].fast === 1 && r[0].factor === 1 && r[0].maxLoad === 0.25, JSON.stringify(r)); }

{ const src = fs.readFileSync(new URL("./headToHead126Cmd.mjs", import.meta.url), "utf8");
  ok("9 the command is export-free, writes head-to-head126.json (a short run beside it), and times only after the parallel runs exit",
     !/^export /m.test(src) && /"head-to-head126\.json"/.test(src) && /"head-to-head126-short\.json"/.test(src) && src.indexOf("await Promise.all(X96.SCENES") < src.indexOf("timing: H.timing(W)")); }

// 2026-12-22 (brain/BRANCH_EXPORTS_2026-12-22.md, step 3): other files read this export and no gate had named it.
//   Broken once, red by name: headToHead126.mjs "rst differs at step " + t.firstDiff" made "rst differs at step " + t.steps".
{ const r = good(), b = good(); b.trajectories[1].identical = false; b.trajectories[1].firstDiff = 7; const t = H.report(r), u = H.report(b);
  ok("9 report opens with the verdict's own line, gives each sheet and each size a line, and says at which step a sheet first differs", t[0] === "[h126] VERDICT " + H.verdictOf(r).line && t.length === 2 + 3 + r.timing.length && t.some((l) => /21 x 21 \(441 vertices\): old 70\.0 ms, fast 28\.0 ms, 2\.50x; load at most 0\.50 on 4 cores/.test(l))
     && /NOT WEIGHED: check 2 failed/.test(u[0]) && u.some((l) => l === "[h126] DRAPE 300 steps at 10 iterations: first differs at step 7") && !t.some((l) => /first differs/.test(l)), u[0]); }
console.log(fails ? `${fails} check(s) FAILED` : "all checks pass");
process.exitCode = fails ? 1 : 0;
