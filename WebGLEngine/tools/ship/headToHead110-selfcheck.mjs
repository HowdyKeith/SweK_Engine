// WebGLEngine/tools/ship/headToHead110-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/headToHead110-selfcheck.mjs      (a few seconds: H106's fixtures, the emulations, hand-built tables)
//
// THE GATE OF tools/ship/headToHead110.mjs AND OF clothSelfContact.mjs's opts.closest (Round H110 of brain/HEAD_TO_HEAD.md).
//   1 THE EMULATIONS (float32 values, agreement with the float64 port away from ill-conditioning)   2 THE HOOK   3 VERDICT AND CHECKS
// SABOTAGE LOG (2026-12-10, an isolated worktree, each file restored and compared byte for byte), 16 sabotages, 15 red by name:
//   headToHead110.mjs: the float32 rounding taken out of dot() (red: the exact-value row, added after it first went null), out of
//   u = 1 - v - w (red: vertex-triangle inside), out of sInit (red: nearly parallel and exact-value); t = 0 instead of 1 past the
//   second edge's end (red: the short-edge row, added after it first went null); opts.closest not passed to clothTerms (red: both
//   hook rows); check 1's <= made < and PARTLY's half made "any drop" (red: the inclusive and just-over-half rows); the gates
//   dropped from check 2 and CROSSED's reproduction dropped (red: the NOT WEIGHED rows).
//   clothSelfContact.mjs: closest.ee ignored, closest.vt ignored, opts.closest not passed to resolvePair (each red: the hook rows).
//   NULL, said plainly: the rounding taken out of d1x = q1x - p1x. On the gate's inputs the difference of two nearby float32 values
//   is already exact (Sterbenz), so the rounding is a no-op there; on FOLDED it may not be, and nothing here tests that alone.
"use strict";
import fs from "node:fs";
import * as H from "./headToHead110.mjs";
import * as SC from "../../physics/xpbd/clothSelfContact.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const FX = JSON.parse(fs.readFileSync(new URL("./nedo-contact-fixtures.json", import.meta.url), "utf8"));
const f32 = (a) => a.every((v) => Object.is(v, Math.fround(v)));

console.log("1. THE EMULATIONS");
{ // well-conditioned: two perpendicular edges crossing at s = 0.25, t = 0.75
  const a = H.edgeEdgeClosest32(0, 0, 0, 1, 0, 0, 0.25, -0.75, 0.1, 0.25, 0.25, 0.1), b = SC.edgeEdgeClosest(0, 0, 0, 1, 0, 0, 0.25, -0.75, 0.1, 0.25, 0.25, 0.1);
  ok("!! edge-edge, well conditioned: float32 values, and the float64 port's (0.25, 0.75) to float32 precision", f32(a) && Math.abs(a[0] - 0.25) < 1e-7 && Math.abs(a[1] - 0.75) < 1e-7 && b[0] === 0.25 && b[1] === 0.75, JSON.stringify(a)); }
{ // nearly parallel: the float32 answer leaves the float64 one far behind
  const p = [0.1, 0.2, 0.3, 1.1, 0.2, 0.3, 0.4, 0.2 - 1e-3, 0.302, 0.9, 0.2 + 1.3e-3, 0.302], a = H.edgeEdgeClosest32(...p), b = SC.edgeEdgeClosest(...p);
  ok("!! edge-edge, nearly parallel: float32 and float64 disagree by more than 1e-4 in s or t at a 2e-3 crossing angle (1.07e-3 measured) (the ill-conditioning H110 is about)", f32(a) && Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) > 1e-4, JSON.stringify([a, b])); }
{ const a = H.triangleClosest32(0.2, 0.3, 0.5, 0, 0, 0, 1, 0, 0, 0, 1, 0), b = SC.triangleClosest(0.2, 0.3, 0.5, 0, 0, 0, 1, 0, 0, 0, 1, 0);
  ok("!! vertex-triangle, inside: float32 values within 1e-7 of the port's (0.5, 0.2, 0.3)", f32(a) && a.every((v, i) => Math.abs(v - b[i]) < 1e-7), JSON.stringify(a)); }
{ const a = H.triangleClosest32(2, -1, 0.5, 0, 0, 0, 1, 0, 0, 0, 1, 0), b = SC.triangleClosest(2, -1, 0.5, 0, 0, 0, 1, 0, 0, 0, 1, 0);
  ok("!! vertex-triangle, outside past a corner: the same corner as the port", JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a)); }
{ const a = H.triangleClosest32(0.5, -1, 0.5, 0, 0, 0, 1, 0, 0, 0, 1, 0);
  ok("!! vertex-triangle, outside an edge: on edge ab at its middle", Math.abs(a[0] - 0.5) < 1e-7 && Math.abs(a[1] - 0.5) < 1e-7 && a[2] === 0, JSON.stringify(a)); }
{ const d = H.edgeEdgeClosest32(0, 0, 0, 1e-4, 0, 0, 0, 1, 0, 1, 1, 0), e = H.edgeEdgeClosest32(0, 0, 0, 1, 0, 0, 0.5, 1, 0, 0.5, 1, 1e-4);
  ok("!! edge-edge, degenerate edges: a point against an edge projects onto it; an edge against a point projects the point", d[0] === 0 && d[1] === 0 && e[0] === 0.5 && e[1] === 0, JSON.stringify([d, e])); }

{ // the exact float32 answers, written down when the emulation was first run (2026-12-10): a rounding left out anywhere moves them
  const a = H.edgeEdgeClosest32(0.1, 0.2, 0.3, 1.1, 0.2, 0.3, 0.4, 0.2 - 1e-3, 0.302, 0.9, 0.2 + 1.3e-3, 0.302);
  const b = H.edgeEdgeClosest32(0.1, 0.2, 0.3, 1.1, 0.2, 0.3, 0.4, 0.2 - 1e-4, 0.302, 0.9, 0.2 + 1.3e-4, 0.302);
  ok("!! edge-edge in float32, exactly: (0.516853928565979, 0.4337078034877777) at a 2e-3 angle and (0.625, 0.6499999761581421) at 2e-4",
     JSON.stringify(a) === "[0.516853928565979,0.4337078034877777]" && JSON.stringify(b) === "[0.625,0.6499999761581421]", JSON.stringify([a, b])); }
{ const a = H.edgeEdgeClosest32(0, 0, 0, 1, 0, 0, 0.5, -2, 1, 0.5, -1, 1);
  ok("!! edge-edge, the second edge ends short of the first: t = 1 at its end, s = 0.5", JSON.stringify(a) === "[0.5,1]", JSON.stringify(a)); }

console.log("2. THE HOOK");
const folded = FX.contact.find((c) => c.case === "folded");
{ const g = H.selfContactGap(folded, null), id = H.selfContactGap(folded, { ee: SC.edgeEdgeClosest, vt: SC.triangleClosest });
  ok("!! no opts.closest reproduces H106's FOLDED 9.85e-6; handing in the port's own functions changes nothing", g.gap.toExponential(2) === "9.85e-6" && id.gap === g.gap && g.pairs === 1468, `${g.gap} ${id.gap}`); }
{ const zero = H.selfContactGap(folded, { ee: () => [0, 0] }), g = H.selfContactGap(folded, null);
  ok("!! the hook is used: an edge-edge closest point pinned to (0, 0) moves FOLDED's gap", zero.gap !== g.gap && zero.gap > 1e-6, zero.gap.toExponential(2)); }
{ const zero = H.selfContactGap(folded, { vt: () => [1, 0, 0] }), g = H.selfContactGap(folded, null);
  ok("!! and the vertex-triangle hook too: a closest point pinned to the first corner moves it", zero.gap !== g.gap, zero.gap.toExponential(2)); }

console.log("3. VERDICT AND CHECKS");
const T = (ee, f64 = 9.85e-6, cr = 8.19e-7) => ({ F64: { folded: f64, crossed: cr }, EE32: { folded: ee, crossed: 1e-7 }, "EE32+VT32": { folded: ee, crossed: 1e-7 } });
const G = { gates: true };
const v = (t, i, want, name) => { const got = H.verdictOf(t, i); ok("!! " + name + " -> " + want, got === want, got); };
v(T(9e-7), G, "EXPLAINED", "EE32 9e-7");
v(T(1e-6), G, "EXPLAINED", "EE32 exactly 1e-6 (inclusive)");
v(T(1.01e-6), G, "PARTLY", "EE32 1.01e-6");
v(T(4.925e-6), G, "PARTLY", "EE32 exactly half of F64");
v(T(4.93e-6), G, "NOT EXPLAINED", "EE32 just over half");
v(T(NaN), G, "NOT EXPLAINED", "EE32 NaN");
v(T(9e-7), { gates: false }, "NOT WEIGHED -- check 2", "a gate red");
v(T(9e-7), null, "NOT WEIGHED -- check 2", "gates never run");
v(T(9e-7, 9.86e-6), G, "NOT WEIGHED -- check 2", "F64 FOLDED 9.86e-6 (H106 does not reproduce)");
v(T(9e-7, 9.85e-6, 8.2e-7), G, "NOT WEIGHED -- check 2", "F64 CROSSED 8.20e-7");
{ const L = H.report(T(9e-7), G);
  ok("!! the report: verdict first, two check lines, a row an arm", L[0] === "H110: EXPLAINED" && L.filter((l) => /^  check [12] (PASS|FAIL)/.test(l)).length === 2 && L.length === 6 && /^  EE32\+VT32\s+FOLDED 9\.00e-7/.test(L[5]), JSON.stringify(L)); }

// v4944 (definitionGates): table is imported by headToHead110Cmd.mjs and headToHead112Cmd.mjs, so it is exercised here by name.
// SABOTAGE, restored (isolated copy): the EE32+VT32 arm removed -> the table row red by name.
{ const t = H.table(FX), cases = FX.contact.filter((c) => c.case !== "clear").map((c) => c.case);
  ok("!! table: one row per arm (F64, EE32, EE32+VT32), each over every non-clear case; F64's FOLDED is H106's 9.85e-6 and equals the hook-free gap",
     Object.keys(t).join() === "F64,EE32,EE32+VT32" && Object.values(t).every((row) => Object.keys(row).join() === cases.join()) &&
     t.F64.folded.toExponential(2) === "9.85e-6" && t.F64.folded === H.selfContactGap(folded, null).gap, JSON.stringify(t)); }

console.log("headToHead110-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
