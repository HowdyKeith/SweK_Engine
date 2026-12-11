// WebGLEngine/brain/flyLatticeCalibration-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node brain/flyLatticeCalibration-selfcheck.mjs
//
// THE GATE OF brain/flyLatticeCalibration.mjs AND tools/ship/takeFlyLatticeCalibration.mjs (Part 46 of brain/FLY_RETINOTOPY_RF_WIP.md, registered first).
// No registered calibration is run here, and no FAFB value is read: every map below is synthetic (Zhao's repository is GPL-3 and is not in this tree).
// AFTER PART 47'S READ (NOT CALIBRATED): the registered (a, -b) step was found wrong (with indices as given the outline covers all of Zhao's map); section 2's row holds the code to Part 46 as
//   registered, which is what its committed run used, and is not a claim that the step is right.
//   1  THE CONSTANTS     as registered: the reading's bands, Zhao's commit, the neighbours, the 5 degrees reported against
//   2  THE LATTICE       the male-cns convention (a, b) -> (a, -b); the 12 symmetries (distinct, each keeps the neighbours, a group); the plane (neighbours 1 apart)
//   3  THE ALIGNMENT     a known symmetry and shift recovered exactly from a synthetic DRA and outline; the DRA's choice against the outline's when they differ; the tie-breaks
//   4  THE MAP           the triangle and its weights; a column gives its own direction; inside interpolates, outside names the nearest column; degrees a column; a step's angle
//   5  THE ANGLES        Zhao's conversion (y negated: +y stored is LEFT), the elevation, the left side mirrored, (-180, 180]
//   6  THE FIT AND THE READING   fitError on the synthetic truth; the three readings at their edges
//   7  THE WHOLE RUN     calibrate() on a fixture: the left mirrored, a cell without its centroid dropped, Part 42's population, no FAFB value in the output
//   8  THE LANDMARKS     vendor/male-cns/eye-lattice-landmarks.json as fetched (tools/maleCnsEyeLattice.py): its counts and shape
//   9  THE COMMAND       export-free; the dry run names the file; --read and --write refusals by the tree's state; an --eyemap inside the repository refused; an unknown option refused
//  10  PART 48           the corrected round (indices as given): the bands; the truth recovered inside the outline's set; the 99 % line; the order; the two readings at their edges; the run; the command
// FIRST RUN (the gate's own error, before any registered run): two rows asked the outline's shift to be the truth's exactly; the fixture's male-cns lattice is one column
//   fatter than Zhao's, so Zhao's fits inside it at several shifts and the registered tie-break (the smaller |t1| + |t2|) takes (2, -5), one column off. The rows now ask for that.
// SABOTAGED 2026-11-30, 38 mutants (34 of brain/flyLatticeCalibration.mjs, 4 of the command), each alone on a .mutbak copy and restored, every one red by name (final pass):
//   K1 the convention dropped 2 | K2 the turn for the other convention 2 | K3 no reflections 7 | K4 the plane sheared the other way 5 | K5 the DRA tie skips the outline 1 |
//   K6 the larger shift wins a tie 4 | K7 the fit taken from the outline 5 | K8 the outline's shift for g* taken as its own best 1 | K9 the triangle's diagonal to the other side 1 |
//   K10 the weights swapped 3 | K11 not normalised 1 | K12 inside on two corners 2 | K13 the nearest column by index distance 1 | K14 y not negated 2 | K15 the elevation as the polar
//   angle 4 | K16 the left not mirrored 2 | K17 -180 kept 1 | K18 the DRA distance to the farthest 1 | K19 the cover counts male-cns columns 1 | K20 the shift gap in index units 1 |
//   K21-K25 each band made strict 1 each | K26 LPLC2 read at its lobula 5 | K27 the left cells not mirrored 1 | K28 the left lobula angles not mirrored 1 | K29 the inside share over
//   both sides 1 | K30 Part 42's counted set ignored 1 | K31 the median over outside cells too 1 | K32 the step's frame not flipped 1 | K33 degrees a column over two edges 1 |
//   K34 the outline's best by the DRA count 1 | C1 an --eyemap inside the repository allowed 1 | C2 any commit's map allowed 1 | C3 --read with --write allowed 1 | C4 --write
//   without --eyemap 1. EIGHT WENT 0 RED FIRST (K8 K9 K11 K12 K13 K20 K27 K30): a row each was added (the outline's shift FOR g*; the diagonal point; a unit vector; two corners
//   on the map is outside; the plane's outside distance; a (1, -1) shift gap; a left cell off the meridian at its read centroid; an uncounted right LPLC2).
// THE v4945 RIG FIX (the last block, 2026-12-11), SABOTAGED in tools/ship/takeFlyLatticeCalibration.mjs, each alone and restored (md5-checked), red by name: D1 the old prefix test back 1 | D2 path.relative with the prefix test
//   kept beside it 1 | D4 the parent folder counted inside 1 | D5 nothing is inside 2 | D6 everything is inside 1. D7 (`startsWith("..")` for `".." + path.sep`, which would call a child named `..x` outside) WENT 0 RED AND
//   STAYS 0: no row can name such a child without writing one inside the repository. The drive-letter row runs on win32 only and was NOT run here; the rig's gate request is its run.
// PART 48 (section 10), SABOTAGED 2026-11-30: 27 mutants (25 of the module, 2 of the command), each alone on a .mutbak copy and restored, every one red by name (final pass):
//   P1 a Part 48 side converts after all 3 | P2 the outline's line at 98 % 2 | P3 the need floored 1 | P4 the set takes every shift 2 | P5 the DRA distance reversed 5 | P6 fewer DRA columns on
//   first 1 | P7 the cover tie dropped 1 | P8 no tie tolerance 1 | P9 the runner-up may share the fit's symmetry 1 | P10 the slide over every symmetry 1 | P11 the margin ignored 1 | P12 different
//   symmetries allowed 1 | P13 the DRA band strict 1 | P14 the inside band strict 1 | P15 the scale band's floor strict 1 | P16 one step read 1 | P17 the Part 48 side not as given 3 | P18 the fit's
//   error converted 1 | P19 the left not mirrored in Part 48 1 | P20 a side with no fit placed anyway 1 | P21 Part 42's counted set ignored 1 | P22 the farthest over outside cells too 1 | P23 the fold
//   dropped 1 | P24 the median over every counted cell 1 | P25 the runner-up's distance not reported 1 | CM1 any round accepted 1 | CM2 Part 48's dry run names Part 46's file 2.
//   P10, P21 and P25 WENT 0 RED FIRST and P20 CRASHED the gate (a crash is not a red): the slide is now checked exactly, an uncounted right LPLC2 joined the fixture, the runner-up's distance is
//   asserted, and the no-fit run is wrapped so it fails as a row. Part 46's 38 mutants re-run against the shared code (conv): all red (K26-K30 re-anchored to Part 46's own lines).
//   NOT GATED: --round 48 --read's "NOT READ" for Part 42's scale under NOT CALIBRATED, and its --write refusal once the run exists (both need the run).
// NOT GATED: the command's --write refusal once the run exists (rows 9 check it only after the run is committed); tools/flyEyemapRead.py and tools/maleCnsEyeLattice.py (they read
//   a GPL-3 clone and Neuprint; section 8 pins the landmark file they made).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as C from "./flyLatticeCalibration.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..");
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const J = JSON.stringify, near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const hexDist = ([a, b]) => (a * b >= 0 ? Math.max(Math.abs(a), Math.abs(b)) : Math.abs(a) + Math.abs(b));
const disc = (r) => { const o = []; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (hexDist([a, b]) <= r) o.push([a, b]); return o; };
const mul = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
const inv = (g) => C.SYMMETRIES.find((h) => J(mul(h.m, g.m)) === J([[1, 0], [0, 1]]));
const uniq = (pts) => { const s = new Map(); for (const p of pts) s.set(C.key(p[0], p[1]), p); return [...s.values()]; };
// a synthetic map: hex (a, b) looks at 4 x its plane position, in degrees (azimuth, elevation), stored in Zhao's frame (+y LEFT)
const synthDir = (h, k = 4) => { const [px, py] = C.plane(h), az = (k * px * Math.PI) / 180, el = (k * py * Math.PI) / 180; return [Math.cos(el) * Math.cos(az), -Math.cos(el) * Math.sin(az), Math.sin(el)]; };
// THE FIXTURE: Zhao's side F (a disc of 8 and an off-axis bump) and its DRA (an asymmetric strip along one rim); male-cns made from a known T, one column fatter
const F = uniq([...disc(8), [9, 0], [9, 1], [9, 2], [9, 3], [10, 2]]);
const FD = F.filter(([a, b]) => b === 8 || (b === 7 && a >= 5) || (a === 9 && b <= 1));
const G_TRUE = C.SYMMETRIES[7], T_TRUE = [3, -5];
const toMale = (fz, g = G_TRUE, t = T_TRUE) => C.fromMaleCns(C.applyG(inv(g), [fz[0] - t[0], fz[1] - t[1]]));
const Fat = uniq([...F, ...F.map(([a, b]) => [a + 1, b]), ...F.map(([a, b]) => [a, b + 1])]);
const M = Fat.map((p) => toMale(p)), MD = FD.map((p) => toMale(p));
const MAP = C.makeMap(F.map((h) => ({ hex: h, dir: synthDir(h), dra: FD.some((d) => d[0] === h[0] && d[1] === h[1]) })));

console.log("flyLatticeCalibration-selfcheck -- Part 46's calibration\n");
console.log("1. THE CONSTANTS");
ok("!! the reading's bands as registered: shifts within 2 columns, the DRA's mean distance 1.0 (2.0 for NOT), 90 % of Zhao's columns covered, 80 % of the cells inside", holds(() => J(C.READING) === J({ shift: 2, draMean: 1.0, draNot: 2.0, cover: 0.9, inside: 0.8 })), J(C.READING));
ok("!! Zhao's commit 99d2a43 (in full), the hex neighbours (+-1, 0), (0, +-1), +-(1, 1), and Parts 42-45's 5 degrees a column reported against", holds(() => C.CAL.eyemapCommit === "99d2a43123db636cedb55af9ff31a59657e7d17e"
    && J(C.CAL.neighbours) === J([[1, 0], [1, 1], [0, 1], [-1, 0], [-1, -1], [0, -1]]) && C.CAL.degPerColUsed === 5 && C.CAL.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 46"));

console.log("\n2. THE LATTICE");
ok("!! the male-cns convention: (a, b) -> (a, -b), so its measured third neighbour (1, -1) becomes Zhao's (1, 1)", holds(() => J(C.fromMaleCns([1, -1])) === J([1, 1]) && J(C.fromMaleCns([4, 7])) === J([4, -7])));
const NB = new Set(C.CAL.neighbours.map((p) => C.key(p[0], p[1])));
ok("!! 12 symmetries, all different, each sends the six neighbours onto the six neighbours", holds(() => C.SYMMETRIES.length === 12 && new Set(C.SYMMETRIES.map((g) => J(g.m))).size === 12
    && C.SYMMETRIES.every((g) => C.CAL.neighbours.every((p) => NB.has(C.key(...C.applyG(g, p)))))));
ok("!! they are a group: the identity is R0, R1 turns (1, 0) to (1, 1), R1 six times is the identity, R0S swaps the indices, and any two composed are one of the twelve", holds(() => {
    const ms = new Set(C.SYMMETRIES.map((g) => J(g.m))), R1 = C.SYMMETRIES[1].m; let P = [[1, 0], [0, 1]]; for (let i = 0; i < 6; i++) P = mul(R1, P);
    return J(C.SYMMETRIES[0].m) === J([[1, 0], [0, 1]]) && J(C.applyG(C.SYMMETRIES[1], [1, 0])) === J([1, 1]) && J(P) === J([[1, 0], [0, 1]]) && J(C.applyG(C.SYMMETRIES[6], [2, 5])) === J([5, 2])
        && C.SYMMETRIES.every((g) => C.SYMMETRIES.every((h) => ms.has(J(mul(g.m, h.m)))));
}));
ok("!! the plane: all six neighbours 1 apart, (1, -1) is sqrt 3 (the second ring)", holds(() => C.CAL.neighbours.every((p) => near(C.planeDist([0, 0], p), 1, 1e-12)) && near(C.planeDist([0, 0], [1, -1]), Math.sqrt(3), 1e-12)));

console.log("\n3. THE ALIGNMENT");
{
    const A = C.alignSide(M, MD, MAP.F, MAP.FD);
    ok("!! THE TRUTH RECOVERED: a male-cns lattice made from a known symmetry (R1S) and shift (3, -5), one column fatter, is laid back by the DRA's choice exactly", A.gStar === G_TRUE.name && J(A.tStar) === J(T_TRUE), J({ g: A.gStar, t: A.tStar }));
    ok("!! the outline's own choice agrees on the truth's symmetry; its shift is (2, -5), ONE column off: the fat male-cns lattice holds Zhao's at several shifts and the tie goes to the smaller |t1| + |t2|; the 12 scores are all reported",
        A.gO === G_TRUE.name && J(A.tOgStar) === J([2, -5]) && near(C.planeDist(A.tOgStar, T_TRUE), 1, 1e-12) && A.scores.length === 12 && A.scores.every((s) => s.dra && s.outline), J({ gO: A.gO, tO: A.tO, tOgStar: A.tOgStar }));
    const sTrue = A.scores.find((s) => s.g === G_TRUE.name);
    ok("!! the truth's scores: every DRA column on a DRA column, every Zhao column receiving one", sTrue.dra.dra === FD.length && sTrue.dra.outline === F.length && sTrue.outline.outline === F.length, J(sTrue));
    const G2 = C.SYMMETRIES[2], MD2 = FD.map((p) => toMale(p, G2, [1, 1])), B = C.alignSide(M, MD2, MAP.F, MAP.FD);
    ok("!! WHEN THE DRA AND THE OUTLINE DISAGREE: a DRA laid by another symmetry (R2) moves the fit there, and the outline's choice stays on the truth", B.gStar === G2.name && J(B.tStar) === J([1, 1]) && B.gO === G_TRUE.name, J({ g: B.gStar, t: B.tStar, gO: B.gO }));
    ok("!! there, the outline's shift reported for g* is the outline's best shift FOR g* (R2), not the outline's own best (for R1S)", J(B.tOgStar) === J(B.scores.find((x) => x.g === G2.name).outline.t) && J(B.tOgStar) !== J(B.tO), J({ tOgStar: B.tOgStar, tO: B.tO }));
    const sym = C.scoreSymmetry(C.SYMMETRIES[0], [[0, 0]], [[0, 0]], [[2, 0], [0, 2], [5, 5]], [[2, 0], [0, 2]]);
    ok("!! the tie-breaks: two shifts with the same DRA and outline scores go to the smaller |t1| + |t2|, then to the lexically smaller t", sym.dra.dra === 1 && J(sym.dra.t) === J([0, 2]) && J(sym.outline.t) === J([0, 2]), J(sym));
    const sym2 = C.scoreSymmetry(C.SYMMETRIES[0], [[0, 0], [1, 0]], [[0, 0]], [[2, 0], [3, 0], [0, 2]], [[2, 0], [0, 2]]);
    ok("!! a DRA tie goes to the larger outline before the smaller shift", J(sym2.dra.t) === J([2, 0]) && sym2.dra.outline === 2, J(sym2));
    ok("!! an empty set refused by name", /alignSide: an empty set/.test((() => { try { C.alignSide([], MD, MAP.F, MAP.FD); return ""; } catch (e) { return e.message; } })()));
}

console.log("\n4. THE MAP");
ok("!! the triangle: (0.7, 0.2) lies in (0,0) (1,0) (1,1) with weights 0.3, 0.5, 0.2; (0.2, 0.7) in (0,0) (0,1) (1,1) with 0.3, 0.5, 0.2; a column is its own corner; on the diagonal (0.5, 0.5) the first triangle (fa >= fb)", holds(() => {
    const t1 = C.triangleOf([0.7, 0.2]), t2 = C.triangleOf([0.2, 0.7]), t3 = C.triangleOf([3, -2]), t4 = C.triangleOf([0.5, 0.5]);
    return J(t1.corners) === J([[0, 0], [1, 0], [1, 1]]) && t1.w.every((w, i) => near(w, [0.3, 0.5, 0.2][i], 1e-12)) && J(t2.corners) === J([[0, 0], [0, 1], [1, 1]]) && t2.w.every((w, i) => near(w, [0.3, 0.5, 0.2][i], 1e-12))
        && J(t3.corners[0]) === J([3, -2]) && t3.w[0] === 1 && t3.w[1] === 0 && t3.w[2] === 0 && J(t4.corners) === J([[0, 0], [1, 0], [1, 1]]);
}));
ok("!! a column gives its own direction exactly; a hex given twice is refused", holds(() => { const d = C.directionAt(MAP, [2, 3]); return d.inside && d.dir.every((x, i) => near(x, synthDir([2, 3])[i], 1e-12)); })
    && /twice/.test((() => { try { C.makeMap([{ hex: [0, 0], dir: [1, 0, 0] }, { hex: [0, 0], dir: [1, 0, 0] }]); return ""; } catch (e) { return e.message; } })()));
ok("!! inside, between columns, the direction interpolates (the synthetic map is 4 degrees a plane unit: (0.4, 0.3) looks within 0.02 degrees of 4 x its plane place), a unit vector", holds(() => {
    const d = C.directionAt(MAP, [0.4, 0.3]), a = C.toAngles(d.dir), [px, py] = C.plane([0.4, 0.3]); return d.inside && near(a.az, 4 * px, 0.02) && near(a.el, 4 * py, 0.02) && near(Math.hypot(...d.dir), 1, 1e-12);
}));
ok("!! the weights decide: (0.9, 0.1) is nearer (1, 0)'s direction than (0, 0)'s, and (0.1, 0.9) nearer (0, 1)'s", holds(() => {
    const d1 = C.directionAt(MAP, [0.9, 0.1]).dir, d2 = C.directionAt(MAP, [0.1, 0.9]).dir;
    return C.angleDeg(d1, synthDir([1, 0])) < C.angleDeg(d1, synthDir([0, 0])) && C.angleDeg(d2, synthDir([0, 1])) < C.angleDeg(d2, synthDir([0, 0]));
}));
ok("!! local degrees a column: about 4 on the 4 degree map near the centre", holds(() => near(C.directionAt(MAP, [0.3, 0.2]).degPerCol, 4, 0.01)), String(C.directionAt(MAP, [0.3, 0.2]).degPerCol));
ok("!! OUTSIDE (a corner off the map): no interpolation; the nearest column's direction, flagged, with its plane distance", holds(() => {
    const d = C.directionAt(MAP, [-8.6, 0]); return d.inside === false && J(d.nearest) === J([-8, 0]) && near(d.dist, 0.6, 1e-12) && d.dir.every((x, i) => near(x, synthDir([-8, 0])[i], 1e-12)) && d.degPerCol === undefined;
}));
ok("!! TWO corners on the map is still outside: (-8, 0.5)'s triangle has (-8, 1) off the disc", holds(() => C.directionAt(MAP, [-8, 0.5]).inside === false));
ok("!! the outside distance is the PLANE's: (-3.5, 4.6) is 0.458 columns from (-3, 5) (its index distance would be 0.640)", holds(() => { const d = C.directionAt(MAP, [-3.5, 4.6]); return J(d.nearest) === J([-3, 5]) && near(d.dist, C.planeDist([-3.5, 4.6], [-3, 5]), 1e-12) && near(d.dist, 0.458, 0.001); }),
    String(C.directionAt(MAP, [-3.5, 4.6]).dist));
ok("!! a lattice step's angle: with T the identity, male-cns (+1, +1) is Zhao's (1, -1): 30 degrees below the horizontal, sqrt 3 x 4 degrees; (-1, +1) is Zhao's (-1, -1): 120 degrees below, 4 degrees", holds(() => {
    const T = { T: { g: C.SYMMETRIES[0], t: [0, 0] } }, s1 = C.stepAt(MAP, T, [0, 0], [1, 1]), s2 = C.stepAt(MAP, T, [0, 0], [-1, 1]);
    return near(s1.fromHorizontal, -30, 0.2) && near(s1.deg, 4 * Math.sqrt(3), 0.05) && near(s2.fromHorizontal, -120, 0.2) && near(s2.deg, 4, 0.05);
}), J(C.stepAt(MAP, { T: { g: C.SYMMETRIES[0], t: [0, 0] } }, [0, 0], [1, 1])));
ok("!! a step that leaves the map gives nothing", holds(() => C.stepAt(MAP, { T: { g: C.SYMMETRIES[0], t: [0, 0] } }, [-8, 0], [-1, -1]) === null));

console.log("\n5. THE ANGLES");
ok("!! Zhao's conversion: +x is azimuth 0, elevation 0; STORED +y IS THE LEFT, so (0, -1, 0) is azimuth +90 (right) and (0, +1, 0) is -90; +z is elevation 90", holds(() => {
    const a = C.toAngles([1, 0, 0]), r = C.toAngles([0, -1, 0]), l = C.toAngles([0, 1, 0]), u = C.toAngles([0, 0, 1]);
    return near(a.az, 0) && near(a.el, 0) && near(r.az, 90) && near(l.az, -90) && near(u.el, 90);
}));
ok("!! a left-side cell is mirrored (the azimuth negated, the elevation kept); straight behind is +180, never -180", holds(() => {
    const d = [Math.cos(0.3) * Math.cos(0.5), -Math.cos(0.3) * Math.sin(0.5), Math.sin(0.3)], r = C.toAngles(d), l = C.toAngles(d, true), b = C.toAngles([-1, 0, 0], true), b2 = C.toAngles([-1, 1e-18, 0]);
    return near(l.az, -r.az, 1e-12) && near(l.el, r.el, 1e-12) && near(r.el, 0.3 * 180 / Math.PI, 1e-9) && near(b.az, 180) && b2.az > 0;
}));

console.log("\n6. THE FIT AND THE READING");
{
    const A = C.alignSide(M, MD, MAP.F, MAP.FD), f = C.fitError(MAP, A, M, MD);
    ok("!! on the synthetic truth: every DRA column on, mean distance 0 columns and 0 degrees, every Zhao column covered, the fat ring off the map, the shifts 1 column apart (the outline's tie, section 3), orientations agree",
        f.draOn === FD.length && f.draMale === MD.length && f.draFafb === FD.length && f.draMeanDist === 0 && near(f.draMeanDeg, 0, 1e-6) && f.draDegN === FD.length && f.cover === 1 && f.maleOff === Fat.length - F.length && near(f.shiftGap, 1, 1e-12) && f.agree === true, J(f));
    const B = C.alignSide(M, MD.map(([a, b]) => [a + 2, b]), MAP.F, MAP.FD), g = C.fitError(MAP, { ...B, T: { g: G_TRUE, t: T_TRUE }, gStar: G_TRUE.name, tStar: T_TRUE, tOgStar: T_TRUE }, M, MD.map(([a, b]) => [a + 2, b]));
    ok("!! a DRA moved 2 columns along male-cns's first index: no column on, a mean distance above 0, the mean angle above 0", g.draOn < FD.length && g.draMeanDist > 0 && g.draMeanDeg > 0, J({ on: g.draOn, d: g.draMeanDist, deg: g.draMeanDeg }));
    const h = C.fitError(MAP, { T: { g: G_TRUE, t: T_TRUE }, gStar: G_TRUE.name, gO: G_TRUE.name, tStar: T_TRUE, tOgStar: [T_TRUE[0] - 1, T_TRUE[1] + 1] }, M, MD);
    ok("!! the shifts' gap is measured in the plane: (1, -1) apart is sqrt 3 columns (not sqrt 2)", near(h.shiftGap, Math.sqrt(3), 1e-12), String(h.shiftGap));
    const base = { agree: true, shiftGap: 2, draMeanDist: 1.0, cover: 0.9, insideFrac: 0.8 };
    ok("!! CALIBRATED at every band's edge (shifts 2 apart, mean distance 1.0, 90 % covered, 80 % inside) on both sides", C.readCalibration({ R: base, L: base }) === "CALIBRATED");
    ok("!! IN PART just past each band: shifts 2.01 apart, mean distance 1.01, 89.9 % covered, 79.9 % inside (each alone, on one side)", ["shiftGap", "draMeanDist", "cover", "insideFrac"].every((k) => {
        const v = { shiftGap: 2.01, draMeanDist: 1.01, cover: 0.899, insideFrac: 0.799 }[k]; return C.readCalibration({ R: base, L: { ...base, [k]: v } }) === "IN PART";
    }));
    ok("!! NOT CALIBRATED: orientations differing on one side, or a mean distance above 2 on one side; a mean distance of exactly 2 is IN PART", C.readCalibration({ R: { ...base, agree: false }, L: base }) === "NOT CALIBRATED"
        && C.readCalibration({ R: base, L: { ...base, draMeanDist: 2.01 } }) === "NOT CALIBRATED" && C.readCalibration({ R: base, L: { ...base, draMeanDist: 2 } }) === "IN PART");
    ok("!! one side alone is refused", /both sides/.test((() => { try { C.readCalibration({ R: base }); return ""; } catch (e) { return e.message; } })()));
}

console.log("\n7. THE WHOLE RUN");
{
    const eyemap = { commit: C.CAL.eyemapCommit, columns: MAP.cols };
    const landmarks = { mi1Columns: { R: M, L: M }, draColumns: { R: MD, L: MD } };
    const at = (fz) => { const m = toMale(fz); return { x: m[0], y: m[1] }; };
    const retino = { cells: [
        { bodyId: 1, type: "LPLC2", side: "R", lo: at([1, 1]), lop: at([0, 0]) }, { bodyId: 2, type: "LPLC2", side: "L", lo: at([1, 1]), lop: at([0, 0]) },
        { bodyId: 3, type: "LC4", side: "R", lo: at([2, 3]), lop: null }, { bodyId: 4, type: "LPLC2", side: "R", lo: at([1, 1]) }, { bodyId: 5, type: "LPLC2", side: "R", lo: at([0, 0]), lop: at([-8.6, 0]) },
        { bodyId: 6, type: "LPLC2", side: "R", lo: at([0, 0]), lop: at([2, 1]) }, { bodyId: 7, type: "LPLC2", side: "L", lo: at([0, 0]), lop: at([2, 1]) }] };
    const r = C.calibrate(eyemap, landmarks, retino, [1, 5]);
    const c1 = r.cells.find((c) => c.bodyId === 1), c2 = r.cells.find((c) => c.bodyId === 2), c3 = r.cells.find((c) => c.bodyId === 3), c5 = r.cells.find((c) => c.bodyId === 5), c6 = r.cells.find((c) => c.bodyId === 6), c7 = r.cells.find((c) => c.bodyId === 7);
    ok("!! LPLC2 is read at its lobula-plate centroid (and reported at its lobula), LC4 at its lobula; a right LPLC2 at Zhao's (0, 0) looks straight ahead", c1.at === "lop" && near(c1.az, 0, 1e-9) && near(c1.el, 0, 1e-9) && c1.inside && c1.lo && c1.lo.inside && c3.at === "lo" && c3.lo === undefined,
        J({ c1, c3 }));
    ok("!! the left side is mirrored: the same lattice place on the left has the azimuth negated, at the centroid it is read at and at its lobula", near(c2.lo.az, -c1.lo.az, 1e-9) && near(c2.lo.el, c1.lo.el, 1e-9) && c1.lo.az !== 0
        && near(c7.az, -c6.az, 1e-9) && near(c7.el, c6.el, 1e-9) && c6.az !== 0, J({ c6: [c6.az, c6.el], c7: [c7.az, c7.el] }));
    ok("!! a cell without the centroid it is read at is dropped by name; an outside cell is kept, flagged, with its nearest column", r.dropped.length === 1 && r.dropped[0].bodyId === 4 && /no lop centroid/.test(r.dropped[0].why)
        && c5.inside === false && c5.nearest && near(c5.dist, 0.6, 1e-9), J({ dropped: r.dropped, c5 }));
    ok("!! per side: the fit, the cells counted and the share inside (right: 3 of 4 inside, the outside one included; left 2)", r.sides.R.fit.cells === 4 && near(r.sides.R.fit.insideFrac, 3 / 4, 1e-12) && r.sides.L.fit.cells === 2 && r.sides.R.gStar === G_TRUE.name, J(r.sides.R.fit));
    ok("!! Part 42's population: ONLY the counted right LPLC2 given (2 here, 1 inside; cell 6 is not counted), the median degrees a column over the inside ones, the centre and both diagonals reported", r.population.counted === 2 && r.population.countedInside === 1
        && near(r.population.medianDegPerCol, c1.degPerCol, 1e-12) && r.population.centre && "+1+1" in r.population.diagonals && "-1+1" in r.population.diagonals && r.population.degPerColUsed === 5, J(r.population));
    const s = JSON.stringify(r);
    ok("!! THE OUTPUT HOLDS NO FAFB VALUE: no column list, no direction vector (the licence: only per-cell angles and the fit's numbers)", !/"columns"|"dir"|"byKey"/.test(s));
    const runFile = path.join(ENG, "brain", "flyLatticeCalibrationRun.json");
    ok("!! the committed run, if there is one, holds no FAFB value either and credits Zhao et al. 2025", !fs.existsSync(runFile) || (() => { const t = fs.readFileSync(runFile, "utf8"); return !/"columns"|"dir"/.test(t) && /Zhao et al\. 2025/.test(t); })(),
        fs.existsSync(runFile) ? "present" : "not run yet");
}

console.log("\n8. THE LANDMARKS");
{
    const L = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "eye-lattice-landmarks.json"), "utf8"));
    const ints = (cols) => cols.every((c) => Array.isArray(c) && c.length === 2 && Number.isInteger(c[0]) && Number.isInteger(c[1]));
    ok("!! as fetched: male-cns:v1.0; Mi1 columns 886 right (887 cells), 875 left (875 of 886 cells with a hex); unconverted indices said so", L.dataset === "male-cns:v1.0" && L.mi1Columns.R.length === 886 && L.mi1Columns.L.length === 875
        && L.mi1Counts.R.cells === 887 && L.mi1Counts.L.cells === 886 && L.mi1Counts.L.withHex === 875 && /NOT converted/.test(L.units) && ints(L.mi1Columns.R) && ints(L.mi1Columns.L), J(L.mi1Counts));
    ok("!! the DRA: R7d and R8d; 42 columns right, 41 left, from 157 cells; 1 cell without a medulla column dropped by id; every DRA cell's column among its side's columns", J(L.draTypes) === J(["R7d", "R8d"]) && L.draColumns.R.length === 42 && L.draColumns.L.length === 41
        && L.draCells.length === 157 && L.draDropped.length === 1 && L.draCells.every((c) => L.draColumns[c.side].some((d) => d[0] === c.col[0] && d[1] === c.col[1])) && ints(L.draColumns.R) && ints(L.draColumns.L));
    ok("!! no column twice on a side", ["R", "L"].every((s) => new Set(L.mi1Columns[s].map(J)).size === L.mi1Columns[s].length && new Set(L.draColumns[s].map(J)).size === L.draColumns[s].length));
}

console.log("\n9. THE COMMAND");
{
    const cmd = path.join(ENG, "tools", "ship", "takeFlyLatticeCalibration.mjs"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { cwd: ENG, encoding: "utf8" });
    const src = fs.readFileSync(cmd, "utf8"), runFile = path.join(ENG, "brain", "flyLatticeCalibrationRun.json"), has = fs.existsSync(runFile);
    ok("!! export-free (the library is the module)", !/^\s*export\s/m.test(src));
    const dry = run();
    ok("!! the dry run names its output and writes nothing", dry.status === 0 && /brain\/flyLatticeCalibrationRun\.json/.test(dry.stdout) && fs.existsSync(runFile) === has, dry.stdout.trim().slice(0, 160));
    const rd = run("--read");
    ok(has ? "!! --read on the committed run prints a READING" : "!! --read before the run exists is refused", has ? rd.status === 0 && /READING: (CALIBRATED|IN PART|NOT CALIBRATED)/.test(rd.stdout) : rd.status === 2 && /does not exist/.test(rd.stderr), (rd.stderr || "").trim().slice(0, 160));
    const w1 = run("--write"), w2 = run("--write", "--eyemap", path.join("vendor", "male-cns", "eye-lattice-landmarks.json"));
    ok(has ? "!! --write refused once the run exists (with or without --eyemap)" : "!! --write without --eyemap refused; an --eyemap inside this repository refused (Zhao's values are kept outside it)",
        has ? w1.status === 2 && /exists/.test(w1.stderr) && w2.status === 2 && /exists/.test(w2.stderr) : w1.status === 2 && /needs --eyemap/.test(w1.stderr) && w2.status === 2 && /inside this repository/.test(w2.stderr), (w1.stderr + " | " + w2.stderr).trim().slice(0, 200));
    const both = run("--read", "--write"), unk = run("--bogus");
    ok("!! --read with --write refused; an unknown option refused", both.status === 2 && /together/.test(both.stderr) && unk.status === 2);
    ok("!! the run is written once and read at --read: the command refuses a map from any other commit than Part 46's", /eyemap\.commit !== C\.CAL\.eyemapCommit/.test(src));
}

console.log("\n10. PART 48: THE CORRECTED CALIBRATION (indices as given)");
{
    ok("!! Part 48's bands as registered: 99 % of Zhao's columns for the outline's set, the DRA within 1.0 (2.0 for NOT), a 0.5 column margin, 80 % inside; Part 42's step 5 sqrt 2 with the band 5.3 to 8.8",
        holds(() => J(C.READING48) === J({ coverMin: 0.99, draMean: 1.0, draNot: 2.0, margin: 0.5, inside: 0.8 }) && near(C.SCALE42.step, 5 * Math.SQRT2, 1e-12) && J(C.SCALE42.band) === J([5.3, 8.8])));
    ok("!! the reading of indices: a Part 48 side takes them as given, Part 46's converts", holds(() => J(C.conv({ asGiven: true }, [1, -1])) === J([1, -1]) && J(C.conv({}, [1, -1])) === J([1, 1]) && J(C.conv({ T: 1 }, [4, 7])) === J([4, -7])));
    const asGiven = (fz, g = G_TRUE, t = T_TRUE) => C.applyG(inv(g), [fz[0] - t[0], fz[1] - t[1]]);
    const M48 = Fat.map((p) => asGiven(p)), MD48 = FD.map((p) => asGiven(p)), A = C.alignSide48(M48, MD48, MAP);
    ok("!! THE TRUTH RECOVERED: indices as given, a fat lattice from R1S + (3, -5): the DRA picks the true shift inside the outline's set, at distance 0", A.fit && A.fit.g === G_TRUE.name && J(A.fit.t) === J(T_TRUE) && A.fit.draMeanDist === 0 && A.fit.cover === F.length
        && A.T.g === G_TRUE && J(A.T.t) === J(T_TRUE) && A.asGiven === true, J(A.fit));
    const mineG = A.set.filter((x) => x.g === A.fit.g);
    ok("!! the outline lets the fat lattice slide: several full-cover shifts for the fit's symmetry, the farthest at least a column away (the slide counts the fit's symmetry only); the 12 best covers reported", A.gShifts === mineG.length && A.gShifts >= 2 && A.slide >= 1
        && near(A.slide, Math.max(...mineG.map((x) => C.planeDist(x.t, A.fit.t))), 1e-12) && A.set.length > mineG.length && A.coverByG.length === 12 && A.coverByG.find((x) => x.g === G_TRUE.name).cover === F.length,
        J({ gShifts: A.gShifts, slide: A.slide, setSize: A.setSize }));
    ok("!! the runner-up has another symmetry and no smaller DRA distance; the set is in Part 48's order", (A.runnerUp === null || (A.runnerUp.g !== A.fit.g && A.runnerUp.draMeanDist >= A.fit.draMeanDist)) && A.set.every((c, i) => i === 0 || C.order48(A.set[i - 1], c) <= 0),
        J(A.runnerUp));
    const drop = (k) => { const out = [], skip = new Set(); for (const p of F) { if (skip.size < k && !FD.some((d) => d[0] === p[0] && d[1] === p[1]) && C.planeDist(p, [0, 0]) > 7) skip.add(C.key(...p)); } return F.filter((p) => !skip.has(C.key(...p))); };
    const A2 = C.alignSide48(drop(2).map((p) => asGiven(p)), MD48, MAP), A3 = C.alignSide48(drop(3).map((p) => asGiven(p)), MD48, MAP);
    ok("!! THE 99 % LINE: 222 columns need 220; a lattice missing 2 of them is in the set (cover 220), one missing 3 leaves the set empty (no fit, no T)", A2.need === 220 && A2.fit && A2.fit.cover === 220 && J(A2.fit.t) === J(T_TRUE)
        && A3.setSize === 0 && A3.fit === null && A3.T === null && A3.runnerUp === null, J({ need: A2.need, c2: A2.fit && A2.fit.cover, s3: A3.setSize }));
    const c = (o) => ({ draMeanDist: 1, draOn: 5, cover: 10, t: [1, 1], gi: 3, ...o });
    ok("!! Part 48's order: the DRA distance first (1e-12 apart is a tie), then more on, more covered, the smaller |t1| + |t2|, t lexically, then g", C.order48(c({ draMeanDist: 0.9 }), c({})) < 0 && C.order48(c({ draMeanDist: 1 + 1e-12, draOn: 6 }), c({})) < 0
        && C.order48(c({ cover: 11 }), c({})) < 0 && C.order48(c({ t: [1, 0] }), c({})) < 0 && C.order48(c({ t: [0, 2] }), c({ t: [1, 1] })) < 0 && C.order48(c({ t: [1, -1] }), c({ t: [1, 1] })) < 0 && C.order48(c({ gi: 2 }), c({})) < 0 && C.order48(c({}), c({})) === 0);
    ok("!! an empty set refused by name", /alignSide48: an empty set/.test((() => { try { C.alignSide48([], MD48, MAP); return ""; } catch (e) { return e.message; } })()));
    const b = { setSize: 5, g: "R0S", draMeanDist: 1.0, runnerUpDist: 1.5, insideFrac: 0.8 };
    ok("!! CALIBRATED at every band's edge (DRA 1.0, margin exactly 0.5, 80 % inside, one symmetry on both sides); a missing runner-up passes the margin", C.readCalibration48({ R: b, L: b }) === "CALIBRATED" && C.readCalibration48({ R: { ...b, runnerUpDist: null }, L: b }) === "CALIBRATED");
    ok("!! IN PART just past each band: DRA 1.01, margin 0.49, 79.9 % inside (each alone, on one side)", ["draMeanDist", "runnerUpDist", "insideFrac"].every((k) => C.readCalibration48({ R: b, L: { ...b, [k]: { draMeanDist: 1.01, runnerUpDist: 1.49, insideFrac: 0.799 }[k] } }) === "IN PART"));
    ok("!! NOT CALIBRATED: an empty set on one side, a DRA distance above 2.0 on one side, or the two sides' symmetries differing; exactly 2.0 is IN PART", C.readCalibration48({ R: b, L: { ...b, setSize: 0 } }) === "NOT CALIBRATED"
        && C.readCalibration48({ R: b, L: { ...b, draMeanDist: 2.01, runnerUpDist: 3 } }) === "NOT CALIBRATED" && C.readCalibration48({ R: b, L: { ...b, g: "R5" } }) === "NOT CALIBRATED"
        && C.readCalibration48({ R: b, L: { ...b, draMeanDist: 2, runnerUpDist: 3 } }) === "IN PART" && /both sides/.test((() => { try { C.readCalibration48({ R: b }); return ""; } catch (e) { return e.message; } })()));
    ok("!! Part 42's scale: both steps at 5.3 and 8.8 HOLDS; 5.29 or 8.81 on either DOES NOT; a step off the map is NOT READ", C.readScale42({ "+1+1": { deg: 5.3 }, "-1+1": { deg: 8.8 } }) === "PART 42'S SCALE HOLDS"
        && C.readScale42({ "+1+1": { deg: 5.29 }, "-1+1": { deg: 7 } }) === "PART 42'S SCALE DOES NOT HOLD" && C.readScale42({ "+1+1": { deg: 7 }, "-1+1": { deg: 8.81 } }) === "PART 42'S SCALE DOES NOT HOLD"
        && /^NOT READ/.test(C.readScale42({ "+1+1": null, "-1+1": { deg: 7 } })));
    const eyemap = { commit: C.CAL.eyemapCommit, columns: MAP.cols };
    const at = (fz) => { const m = asGiven(fz); return { x: m[0], y: m[1] }; };
    const retino = { cells: [{ bodyId: 1, type: "LPLC2", side: "R", lo: at([1, 1]), lop: at([0, 0]) }, { bodyId: 6, type: "LPLC2", side: "R", lo: at([0, 0]), lop: at([2, 1]) },
        { bodyId: 7, type: "LPLC2", side: "L", lo: at([0, 0]), lop: at([2, 1]) }, { bodyId: 3, type: "LC4", side: "R", lo: at([2, 3]) }, { bodyId: 8, type: "LPLC2", side: "R", lo: at([0, 0]), lop: at([-8.6, 0]) },
        { bodyId: 9, type: "LPLC2", side: "R", lo: at([0, 0]), lop: at([-1, 2]) }] };
    const r = C.calibrate48(eyemap, { mi1Columns: { R: M48, L: M48 }, draColumns: { R: MD48, L: MD48 } }, retino, [1, 6, 8]);
    const g = (id) => r.cells.find((x) => x.bodyId === id);
    ok("!! THE WHOLE RUN, indices as given: a right LPLC2 at Zhao's (0, 0) looks straight ahead; the left mirrored; LC4 at its lobula; an outside cell flagged", near(g(1).az, 0, 1e-9) && near(g(1).el, 0, 1e-9) && g(1).at === "lop"
        && near(g(7).az, -g(6).az, 1e-9) && near(g(7).el, g(6).el, 1e-9) && g(6).az !== 0 && g(3).at === "lo" && g(8).inside === false && r.sides.R.g === G_TRUE.name && r.sides.L.g === G_TRUE.name, J({ c1: g(1), c6: g(6), c7: g(7) }));
    ok("!! per side: the fit's error from fitError on the same T (cover 100 %, the DRA at 0), the cells and the share inside (right 4 of 5); the runner-up's distance reported (R5's here)", r.sides.R.cover === 1 && r.sides.R.draMeanDist === 0 && r.sides.R.draOn === FD.length && r.sides.R.cells === 5 && near(r.sides.R.insideFrac, 0.8, 1e-12)
        && A.runnerUp && r.sides.R.runnerUpDist === A.runnerUp.draMeanDist && r.sides.R.runnerUp.g === A.runnerUp.g
        && r.sides.L.cells === 1, J({ cover: r.sides.R.cover, d: r.sides.R.draMeanDist, cells: r.sides.R.cells, inside: r.sides.R.insideFrac }));
    const P48 = r.population;
    ok("!! Part 42's steps on the even 4 degree map: (+1, +1) is a neighbour, 4 degrees; (-1, +1) is sqrt 3 x 4; at right angles", near(P48.steps["+1+1"].deg, 4, 0.05) && near(P48.steps["-1+1"].deg, 4 * Math.sqrt(3), 0.05) && near(P48.between, 90, 0.5),
        J({ s: P48.steps, between: P48.between }));
    ok("!! the population: only Part 42's counted right cells (3 given, 2 inside; cell 9 is not counted), the median over the inside ones, the farthest inside one's angle from the centre, Part 42's own figures beside them", P48.counted === 3 && P48.countedInside === 2
        && near(P48.medianDegPerCol, (g(1).degPerCol + g(6).degPerCol) / 2, 1e-12) && near(P48.maxFromCentre, Math.max(C.azelAngle(g(1), P48.centre), C.azelAngle(g(6), P48.centre)), 1e-12) && P48.maxFromCentre > 0
        && J(P48.part42) === J({ stepDeg: 5 * Math.SQRT2, reach: 75, degPerCol: 5 }), J({ counted: P48.counted, inside: P48.countedInside, max: P48.maxFromCentre }));
    ok("!! azelAngle: the angle between two directions given as azimuth and elevation; betweenDeg folds a plane angle to [0, 180] (170 and -170 are 20 apart)", near(C.azelAngle({ az: 0, el: 0 }, { az: 90, el: 0 }), 90, 1e-9) && near(C.azelAngle({ az: 30, el: 0 }, { az: 30, el: 40 }), 40, 1e-9)
        && near(C.betweenDeg(170, -170), 20, 1e-12) && near(C.betweenDeg(-30, 60), 90, 1e-12) && near(C.betweenDeg(0, 180), 180, 1e-12));
    const rL = (() => { try { return C.calibrate48(eyemap, { mi1Columns: { R: M48, L: M48.slice(0, 20) }, draColumns: { R: MD48, L: MD48 } }, retino, [1]); } catch (e) { return { err: e.message, sides: { L: {} }, dropped: [] }; } })();
    ok("!! a side with no fit: its cells dropped by name, its record empty, and the reading NOT CALIBRATED", !rL.err && rL.sides.L.setSize === 0 && rL.sides.L.fit === null && rL.dropped.some((d) => d.bodyId === 7 && /no fit on its side/.test(d.why))
        && C.readCalibration48(rL.sides) === "NOT CALIBRATED");
    ok("!! THE OUTPUT HOLDS NO FAFB VALUE (no column list, no direction vector)", !/"columns"|"dir"|"byKey"/.test(JSON.stringify(r)));
    const cmd = path.join(ENG, "tools", "ship", "takeFlyLatticeCalibration.mjs"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { cwd: ENG, encoding: "utf8" });
    const f48 = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), has48 = fs.existsSync(f48);
    const dry = run("--round", "48"), bad = run("--round", "7");
    ok("!! --round 48's dry run names its own file; any other round is refused", dry.status === 0 && /brain\/flyLatticeCalibration48Run\.json/.test(dry.stdout) && fs.existsSync(f48) === has48 && bad.status === 2 && /--round 7/.test(bad.stderr));
    const rd = run("--round", "48", "--read");
    ok(has48 ? "!! --round 48 --read prints both readings" : "!! --round 48 --read before its run exists is refused", has48 ? rd.status === 0 && /READING \(the calibration\): (CALIBRATED|IN PART|NOT CALIBRATED)/.test(rd.stdout) && /READING \(Part 42's scale\)/.test(rd.stdout)
        : rd.status === 2 && /does not exist/.test(rd.stderr));
    const w1 = run("--round", "48", "--write"), w2 = run("--round", "48", "--write", "--eyemap", path.join("vendor", "male-cns", "eye-lattice-landmarks.json"));
    ok("!! --round 48 --write without --eyemap refused, and with an --eyemap inside this repository refused, before and after its run exists", w1.status === 2 && /needs --eyemap/.test(w1.stderr) && w2.status === 2 && /inside this repository/.test(w2.stderr),
        (w1.stderr + " | " + w2.stderr).trim().slice(0, 200));
    ok("!! the committed Part 48 run, if there is one, holds no FAFB value and credits Zhao et al. 2025", !has48 || (() => { const t = fs.readFileSync(f48, "utf8"); return !/"columns"|"dir"/.test(t) && /Zhao et al\. 2025/.test(t) && /Part 48/.test(t); })(), has48 ? "present" : "not run yet");
}

// 2026-12-02 (definitionGates, the v4937 publish merge): mapPoint and cellAngles named by rows that hold them.
{
    const I = C.SYMMETRIES.find((h) => J(h.m) === J([[1, 0], [0, 1]])), q = C.mapPoint({ g: G_TRUE, t: T_TRUE }, [2, 3]), r = C.applyG(G_TRUE, [2, 3]);
    ok("!! mapPoint(T, p): the symmetry g applied to p, then the shift t", holds(() => J(q) === J([r[0] + T_TRUE[0], r[1] + T_TRUE[1]]) && J(C.mapPoint({ g: I, t: [0, 0] }, [2, 3])) === J([2, 3])), J(q));
    const side = { asGiven: true, T: { g: I, t: [0, 0] } }, a = C.cellAngles(MAP, side, [2, 3], false), d = C.directionAt(MAP, [2, 3]), want = C.toAngles(d.dir, false);
    const out = C.cellAngles(MAP, side, [-8.6, 0], false);
    ok("!! cellAngles: a cell's direction on the map, through its side's mapping, as azimuth and elevation -- inside, its degrees a column; outside, the nearest column and how far", holds(() =>
        a.inside && a.az === want.az && a.el === want.el && a.degPerCol === d.degPerCol && out.inside === false && J(out.nearest) === J([-8, 0]) && near(out.dist, 0.6, 1e-12) &&
        C.cellAngles(MAP, side, [2, 3], true).az === C.toAngles(d.dir, true).az), J([a.az, a.el]));
}

// 2026-12-11 (the v4945 rig verify, c:\SweK_Engine_v4945_clone): "an --eyemap inside this repository" was decided by a PREFIX TEST on two strings. On Windows git spells the repository's drive letter
// 'C:/' and a console entered as `pushd c:\...` gives the child a cwd spelled 'c:\', so a map inside the repository did not start with the root, was read, and was refused for its COMMIT instead of for
// being inside -- the section 9 and section 10 rows went red on the rig and green here, where the two spellings cannot differ. The command now asks path.relative, which compares case-insensitively on win32.
{
    const cmd = path.join(ENG, "tools", "ship", "takeFlyLatticeCalibration.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { cwd: ENG, encoding: "utf8" });
    ok("!! the command asks path.relative whether the map is inside the repository, and keeps no prefix test on the two spelled strings (the drive letter's case is not the repository's)",
        /path\.relative\(root, emReal\)/.test(src) && !/emReal\.startsWith\(/.test(src) && !/emReal === root/.test(src));
    const atRoot = run("--round", "48", "--write", "--eyemap", ".."), inEng = run("--round", "48", "--write", "--eyemap", ".");
    ok("!! the repository's own directory, and a folder inside it, are each refused as inside (path.relative says '' for the first and a child path for the second)",
        atRoot.status === 2 && /inside this repository/.test(atRoot.stderr) && inEng.status === 2 && /inside this repository/.test(inEng.stderr), (atRoot.stderr + " | " + inEng.stderr).trim().slice(0, 120));
    const above = run("--round", "48", "--write", "--eyemap", path.join("..", ".."));
    ok("!! and the folder ABOVE the repository is not inside it (it is refused later, for not being a map)", !/inside this repository/.test(above.stderr) && above.status !== 0, above.stderr.trim().split("\n")[0].slice(0, 100));
    if (process.platform === "win32") {
        const inRepo = path.join(ENG, "vendor", "male-cns", "eye-lattice-landmarks.json"), flip = inRepo.replace(/^[a-z]:/i, (d) => (d === d.toLowerCase() ? d.toUpperCase() : d.toLowerCase()));
        const a = run("--round", "48", "--write", "--eyemap", inRepo), b = run("--round", "48", "--write", "--eyemap", flip);
        ok("!! --round 48 --write --eyemap inside this repository is refused for BEING inside whichever way the drive letter is cased", flip !== inRepo && a.status === 2 && /inside this repository/.test(a.stderr) && b.status === 2 && /inside this repository/.test(b.stderr), (a.stderr + " | " + b.stderr).trim().slice(0, 160));
    } else console.log("  ----  the drive-letter-case row is NOT RUN on " + process.platform + ": the two spellings exist only on win32 (the source row above is what holds the code here)");
}

console.log(`\nflyLatticeCalibration-selfcheck: ${n - fails}/${n} pass${fails ? ` -- ${fails} FAIL` : ""}`);
process.exit(fails ? 1 : 0);
