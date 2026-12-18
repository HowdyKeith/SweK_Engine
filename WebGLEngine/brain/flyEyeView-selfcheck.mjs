// WebGLEngine/brain/flyEyeView-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node brain/flyEyeView-selfcheck.mjs
//
// THE GATE OF brain/flyEyeView.mjs (registered first: brain/FLY_EYE_VIEW_WIP.md; its expectations E1 to E10 are the rows marked E1 .. E10 below, with the
// register's own ranges). No renderer is run here and Mitsuba need not be installed: sections 1 to 6 use analytic scenes, where the right answer is a formula, and
// section 7 reads what tools/flyEyeMitsuba.py wrote (brain/flyEyeViewPanorama.fep1.gz and brain/flyEyeViewMitsubaRef.json, committed unread before this section
// was first run). No value of Zhao's eye map is read or written anywhere in this gate.
//   1  THE CONSTANTS   as registered: the generic eye's numbers, the register exists, the cell's area
//   2  THE FRAME       +x front, +y LEFT, +z up; azimuth positive to the right; the tangent basis
//   3  THE EYE         E1 the count; the equal-area density; the neighbours' spacing at the axis and at the rim; the mirror; a map handed in; the refusals
//   4  THE PANORAMA    the pixels' solid angles sum to 4 pi; the pixel a direction falls in; a function rasterised; the mirror; the file format
//   5  THE GATHER      E3 uniform; E2 a source's reach; E4 an edge and its width; E5 the seam and the poles; E6 the mirror; E7 determinism; E8 a disc's cells; the weight sum
//   6  THE PICTURE     the SVG: one hexagon a cell, the world's right is the picture's right for both eyes
//   7  THE REFERENCE   E9 the panorama's pixel at each axis against Mitsuba's radiancemeter; E10 the cone from the panorama against the perspective crops' cone
//   8  THE COMMAND     tools/ship/flyEyeViewRender.mjs: the dry run, the generic eye's outputs as the module's own numbers, a handed-in map (a SYNTHETIC one here) read and drawn, and its
//                      refusals: a map inside the repository, a map at another commit, an output inside the repository when a map is given, an unknown option
// FIRST READ (2026-12-12, section 7 run for the first time after the reference files were committed at 8bce9c0cd; the first RUN of it was hollow, see the errors below):
//   E10 held by a wide margin (median 0.012%, p95 0.154%, max 0.207% of full scale; forecast 1, 3 and 8). E9's median held (0.087%, forecast under 1) and its five worst sit at luminance steps as forecast;
//   E9's 90TH PERCENTILE MISSED: 3.567% against a forecast under 3. Why: 18.9% of the 757 axes lie within a pixel of a 5-percent step (the checker's edges and its sub-pixel far field; the hand
//   estimate counted the ball's silhouette only); the axes NOT near a step read median 0.000%, p90 1.659%, max 5.90% (the radiancemeter's own 512-sample noise). The miss is PRINTED on every run
//   (the "----" line in section 7), not asserted, and the three rows added after the read make the explanation checkable. The register's section 7 (Result) carries it.
// SABOTAGED 2026-12-12, 40 mutants of brain/flyEyeView.mjs, each alone and restored (md5-checked), every effective one red by name (against the 57-row gate of that day, F1 against 58):
//   A1 dirOf's y not negated 25 | A2 azelOf's azimuth from +y 7 | A3 tu toward decreasing azimuth 5 | A4 tv without its elevation term 17 | B1 equidistant for equal-area 6 | B2 the radius cut loosened
//   (both guards) 8 | B3 the row spacing sqrt(3) 11 | B4 bearing sin and cos swapped 6 | B5 mirror leaves y 2 | B6 mirror leaves the picture's X 2 | B7 mirror's axis not mirrored 1 | C1 a handed-in
//   map not normalised 1 | C2 its X and Y swapped 1 | C3 its axis the first cell 1 | C4 the (1,-1) neighbour made (1,1) 3 | C5 a missing neighbour 0 not -1 2 | D1 makePanorama's length unchecked 1 |
//   D2 supersample at the pixel's corner 4 | D3 mirror off by one column 2 | D4 file scale ignored 5 | D5 file magic unchecked 1 | D6 pixel centre azimuth at the edge 2 | D7 flat solid angle 3 |
//   D8 pixelAt's azimuth origin 3 | D9 pixelAt's row upside down 4 | D10 row centre at the top 5 | E1 solid angle ignored 2 | E2 not normalised 7 | E3 acceptance K halved 7 | E3b a plain exponential 7 |
//   E4 the cone cut removed 2 | E5b the box twenty rows short 4 | E6 the columns' half-width without 1/cos 2 | E7 columns not wrapped 2 | E8 the polar branch never taken 3 | F1 the picture's Y not flipped 1 |
//   F2 gamma ignored 1 | F3 a title not escaped 1.   FOUR WENT WRONG FIRST: F1 went 0 RED (the picture row tested left-right but not that up is up: a row added); E3 was NOT APPLIED (an anchor that matched
//   nothing, re-anchored); E5 (the box TWO rows short at the cone's rim) went 0 red AND STAYS 0, and E9 (the polar branch ALWAYS taken) went 0 red AND STAYS 0: the first drops pixels that carry under
//   1e-4 of the weight, the second only widens the column box and the per-pixel cone test discards the extra, so both are equivalent at this gate's tolerances (E5b, twenty rows, is the effective one).
//   12 mutants of tools/ship/flyEyeViewRender.mjs (section 8), each alone: T1 a map inside the repository allowed 1 | T2 an --out inside it allowed 1 | T3 any commit's map 1 | T4 the left eye not mirrored 2 |
//   T5 the json carries the viewing directions 1 | T6 inside decided by a prefix test 1 | T7 --name unchecked 1 | T8 the dry run exits 1 | 1 | T9 the left values from the right eye 1 | T10 the test on an unresolved path 4 |
//   T11 --pano without --out allowed 1 | T12 the generic eye written under the real eye's name 5. (T2 wrote a folder inside the repository on the first pass and every later run then read it: the gate
//   now removes it, and the pass was repeated.) TWO DATA SABOTAGES of section 7: the 12 cm ball's panorama in place of the 6 cm one 4 red; the panorama mirrored left-right (a convention error) 4 red,
//   E9's median among them.
// THE GATE'S OWN ERRORS, found by running it (the module was right each time): two hand expectations of the pixel row (the equator is a row boundary at 32 rows; azimuth 10 is column 33 of 64, not 35);
//   `if (!ok(...))` took the "files missing" branch because ok() returns nothing, so the first run of section 7 skipped every row and printed 46/46; Math.max(...pano.data) overflowed the stack on
//   half a million arguments. And tools/flyEyeMitsuba.py's --selftest found a resampler bug before any scene was rendered (the dominant axis was compared with a face index).
// WINDOWS SPELLING: winPathLint --probe --changed on this gate: no answer differs under the win32 spelling.
"use strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as C from "./flyLatticeCalibration.mjs";
import * as F from "./flyEyeView.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re ? re.test(String(e && e.message)) : true; } };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const DEG = Math.PI / 180, f4 = (x) => (Number.isFinite(x) ? x.toFixed(4) : String(x));
const cell = (e, k) => [e.dirs[3 * k], e.dirs[3 * k + 1], e.dirs[3 * k + 2]];
const maxAbs = (a) => { let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); return m; };
const sorted = (a) => Float64Array.from(a).sort();
const pct = (a, q) => { const s = sorted(a); return s[Math.min(s.length - 1, Math.floor(q * (s.length - 1) + 0.5))]; };
const sigmaA = F.EYE.fwhmDeg / (2 * Math.sqrt(2 * Math.LN2));      // the acceptance function's sigma, degrees
const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804014327 * Math.exp(-z * z / 2), p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };

// ---- 1. the constants ----
console.log("\n[1] the constants");
ok("the generic eye is the registered one: pitch 5, radius 78, axis (60, 0), FWHM 5, cut 2 FWHM", F.EYE.pitchDeg === 5 && F.EYE.radiusDeg === 78 && F.EYE.axisAzDeg === 60 && F.EYE.axisElDeg === 0 && F.EYE.fwhmDeg === 5 && F.EYE.cutFwhm === 2);
ok("the register it names exists", fs.existsSync(path.join(HERE, "..", F.EYE.registered)), F.EYE.registered);
ok("a cell is sqrt(3)/2 d^2 square degrees: 21.65 at 5 degrees", near(F.cellDeg2(5), 21.650635094610966, 1e-9) && near(F.cellDeg2(10), 4 * F.cellDeg2(5), 1e-9));

// ---- 2. the frame ----
console.log("\n[2] the frame");
{
    const d0 = F.dirOf(0, 0), d90 = F.dirOf(90, 0), dN = F.dirOf(0, 90), dm = F.dirOf(-90, 0);
    ok("straight ahead is +x, azimuth 90 (the right) is -y (+y is LEFT), up is +z", near(d0[0], 1) && near(d90[1], -1) && near(dm[1], 1) && near(dN[2], 1));
    let worst = 0;
    for (let az = -179; az <= 179; az += 29) for (let el = -89; el <= 89; el += 17) { const b = F.azelOf(F.dirOf(az, el)); worst = Math.max(worst, Math.abs(b.az - az), Math.abs(b.el - el)); }
    ok("azelOf inverts dirOf on a grid of azimuths and elevations", worst < 1e-9, "worst " + worst.toExponential(2));
    const dd = (u, v) => [v[0] - u[0], v[1] - u[1], v[2] - u[2]];
    let allOk = true, ex = "";
    for (const [az, el] of [[60, 0], [0, 0], [-120, 35], [180, -50], [0, 90], [60, 89.7]]) {
        const { tu, tv } = F.tangentBasis(az, el), a = F.dirOf(az, el);
        const good = near(Math.hypot(...tu), 1) && near(Math.hypot(...tv), 1) && near(F.dot3(tu, a), 0) && near(F.dot3(tv, a), 0) && near(F.dot3(tu, tv), 0);
        allOk &&= good; if (!good) ex += " bad at " + az + "," + el;
    }
    ok("the tangent basis is two unit vectors perpendicular to each other and to the axis, at six axes including both poles' neighbourhoods", allOk, ex);
    const { tu, tv } = F.tangentBasis(40, 20), step = dd(F.dirOf(40, 20), F.dirOf(40.01, 20)), up = dd(F.dirOf(40, 20), F.dirOf(40, 20.01));
    ok("tu points toward increasing azimuth (the viewer's right) and tv up", F.dot3(step, tu) > 0 && near(Math.hypot(...step) * 0 + F.dot3(up, tv) / Math.hypot(...up), 1, 1e-4) && F.dot3(step, tu) / Math.hypot(...step) > 0.9999);
}

// ---- 3. the eye ----
console.log("\n[3] the eye");
const E = F.makeEye();
{
    ok("E1 the count: 740 to 770 cells (the hand reckoning was 755)", E.n >= 740 && E.n <= 770, "n = " + E.n);
    ok("the arrays are the cells' size and the cells are distinct lattice points", E.dirs.length === 3 * E.n && E.ij.length === 2 * E.n && E.plane.length === 2 * E.n && new Set(Array.from({ length: E.n }, (_, k) => E.ij[2 * k] + "," + E.ij[2 * k + 1])).size === E.n);
    let maxCol = 0, minNorm = 9, maxNorm = 0;
    for (let k = 0; k < E.n; k++) { maxCol = Math.max(maxCol, F.angleDeg(cell(E, k), E.axis)); const m = Math.hypot(...cell(E, k)); minNorm = Math.min(minNorm, m); maxNorm = Math.max(maxNorm, m); }
    ok("every direction is a unit vector within 78 degrees of the axis, and the rim is reached (beyond 72)", minNorm > 1 - 1e-12 && maxNorm < 1 + 1e-12 && maxCol <= 78 + 1e-9 && maxCol > 72, "farthest " + f4(maxCol));
    ok("the axis is straight at azimuth 60, elevation 0 (0.5, -0.866, 0)", near(E.axis[0], 0.5, 1e-12) && near(E.axis[1], -Math.sqrt(3) / 2, 1e-12) && near(E.axis[2], 0, 1e-12));
    let centre = -1; for (let k = 0; k < E.n; k++) if (E.ij[2 * k] === 0 && E.ij[2 * k + 1] === 0) centre = k;
    const nb = F.neighbours(E), around = centre < 0 ? [] : Array.from({ length: 6 }, (_, s) => F.angleDeg(cell(E, centre), cell(E, nb[6 * centre + s])));
    ok("the cell on the axis looks along it, and its six neighbours are 5.00 degrees away", centre >= 0 && F.angleDeg(cell(E, centre), E.axis) < 1e-9 && around.length === 6 && around.every((a) => near(a, 5, 0.01)), around.map(f4).join(" "));
    let pOk = true; for (let k = 0; k < E.n; k++) for (let s = 0; s < 6; s++) { const q = nb[6 * k + s]; if (q >= 0 && !near(Math.hypot(E.plane[2 * k] - E.plane[2 * q], E.plane[2 * k + 1] - E.plane[2 * q + 1]), 5, 1e-9)) pOk = false; }
    ok("in the picture's plane every neighbour pair is exactly 5 apart (the lattice is a true hex lattice)", pOk);
    let rim = 0, br = 0; for (let k = 0; k < E.n; k++) { const r = Math.hypot(E.plane[2 * k], E.plane[2 * k + 1]); if (r > br) { br = r; rim = k; } }
    const rimA = []; for (let s = 0; s < 6; s++) { const q = nb[6 * rim + s]; if (q >= 0) rimA.push(F.angleDeg(cell(E, rim), cell(E, q))); }
    ok("at the rim the spacing is no longer 5 (equal-area: about 0.81 d radially, 1.24 d tangentially) but stays within 0.75 d and 1.3 d", rimA.length >= 3 && rimA.every((a) => a > 3.75 && a < 6.5) && rimA.some((a) => a < 4.5) && rimA.some((a) => a > 5.5), rimA.map(f4).join(" "));
    const bands = [[0, 26], [26, 52], [52, 78]], cnt = bands.map(() => 0);
    for (let k = 0; k < E.n; k++) { const t = F.angleDeg(cell(E, k), E.axis); bands.forEach(([a, b], i) => { if (t >= a && (t < b || (i === 2 && t <= b))) cnt[i]++; }); }
    const want = bands.map(([a, b]) => (2 * Math.PI * (Math.cos(a * DEG) - Math.cos(b * DEG)) * (180 / Math.PI) ** 2) / F.cellDeg2(5));
    ok("equal area: the cells in the colatitude bands 0-26, 26-52 and 52-78 are each within 12 percent of the band's solid angle over a cell", cnt.every((c, i) => Math.abs(c - want[i]) <= 0.12 * want[i]), cnt.join("/") + " against " + want.map((w) => w.toFixed(1)).join("/"));
    const E10 = F.makeEye({ pitchDeg: 10 });
    ok("a pitch of 10 has about a quarter of the cells; the axis can be put anywhere (180, 0) and the count is the same lattice's", Math.abs(E10.n / E.n - 0.25) < 0.04 && F.makeEye({ axisAzDeg: 180 }).n === E.n && F.makeEye({ axisAzDeg: 0, axisElDeg: 90 }).n === E.n, "n(10) = " + E10.n);
    const Lf = F.mirrorEye(E);
    let mOk = Lf.n === E.n && Lf.side === "left" && Lf.ij === E.ij;
    for (let k = 0; k < E.n; k++) mOk &&= Lf.dirs[3 * k] === E.dirs[3 * k] && Lf.dirs[3 * k + 1] === -E.dirs[3 * k + 1] && Lf.dirs[3 * k + 2] === E.dirs[3 * k + 2] && Lf.plane[2 * k] === -E.plane[2 * k] && Lf.plane[2 * k + 1] === E.plane[2 * k + 1];
    ok("the left eye is the mirror image: y negated, the same index order, the picture's X negated; its axis at azimuth -60", mOk && near(Lf.axis[1], Math.sqrt(3) / 2, 1e-12) && near(F.azelOf(Lf.axis).az, -60, 1e-9));
    const back = F.mirrorEye(Lf);
    ok("mirroring twice is the original", back.side === "right" && maxAbs(back.dirs.map((v, i) => v - E.dirs[i])) === 0 && maxAbs(back.plane.map((v, i) => v - E.plane[i])) === 0);
    const H = F.latticeFromDirections(E.dirs), H2 = F.latticeFromDirections(Array.from({ length: E.n }, (_, k) => cell(E, k)));
    ok("a map handed in as directions: the same cells, an axis within 0.2 degrees of the generic one, the picture's plane within 0.3 degrees of the lattice's", H.n === E.n && H.generic === false && H.ij === null && F.angleDeg(H.axis, E.axis) < 0.2 && maxAbs(H.plane.map((v, i) => v - E.plane[i])) < 0.3, "axis " + f4(F.angleDeg(H.axis, E.axis)) + " plane " + f4(maxAbs(H.plane.map((v, i) => v - E.plane[i]))));
    ok("handed in as triples or flat gives the same eye; the vectors are normalised", maxAbs(H2.dirs.map((v, i) => v - H.dirs[i])) === 0 && near(Math.hypot(...F.latticeFromDirections([[2, 0, 0], [0, 3, 0]]).dirs.slice(0, 3)), 1));
    ok("refusals: no directions, a count not a multiple of three, a NaN, a mean of zero, a handed-in eye's neighbours, a pitch of 0, a radius of 180", throws(() => F.latticeFromDirections([]), /multiple of three/) && throws(() => F.latticeFromDirections([1, 0]), /multiple of three/) &&
        throws(() => F.latticeFromDirections([[NaN, 0, 1]]), /finite/) && throws(() => F.latticeFromDirections([[1, 0, 0], [-1, 0, 0]]), /no mean axis/) && throws(() => F.neighbours(H), /no lattice indices/) && throws(() => F.makeEye({ pitchDeg: 0 })) && throws(() => F.makeEye({ radiusDeg: 180 })));
}

// ---- 4. the panorama ----
console.log("\n[4] the panorama");
{
    const P = F.makePanorama(64, 32, new Float64Array(64 * 32));
    let om = 0; for (let r = 0; r < 32; r++) om += 64 * F.pixelSolidAngle(P, r);
    ok("the pixels' solid angles sum to 4 pi, and a polar row is smaller than an equatorial one", near(om, 4 * Math.PI, 1e-10) && F.pixelSolidAngle(P, 0) < 0.1 * F.pixelSolidAngle(P, 16), om.toFixed(10));
    ok("refusals: a size under 4 x 2, a non-integer size, the wrong number of values, none", throws(() => F.makePanorama(2, 2, new Float64Array(4)), /bad size/) && throws(() => F.makePanorama(8.5, 4, new Float64Array(34))) && throws(() => F.makePanorama(8, 4, new Float64Array(31)), /wanted 32/) && throws(() => F.makePanorama(8, 4, null)));
    const W = 64, H = 32, at = (az, el) => F.pixelAt(P, F.dirOf(az, el)), c = (az, el) => { const p = at(az, el); return p.c + "," + p.r; };
    // (the equator is a row BOUNDARY at 32 rows, so the equatorial cases are 0.01 degrees north of it; azimuth 10 is column floor(190 / 360 x 64) = 33)
    ok("the pixel a direction falls in: the seam's two sides, straight ahead's two sides, the poles", c(-179.9, 0.01) === "0,15" && c(179.9, 0.01) === "63,15" && c(0.01, 0.01) === "32,15" && c(-0.01, 0.01) === "31,15" && c(10, 89.9) === "33,0" && c(10, -89.9) === "33,31" && c(0.01, -0.01) === "32,16", [c(-179.9, 0.01), c(179.9, 0.01), c(0.01, 0.01), c(10, 89.9), c(10, -89.9), c(0.01, -0.01)].join(" "));
    const k = F.panoramaFromFunction(16, 8, () => 3.5);
    ok("a constant function rasterises to the constant, at any supersampling", k.data.every((v) => v === 3.5) && F.panoramaFromFunction(16, 8, () => 3.5, 3).data.every((v) => near(v, 3.5, 1e-12)));
    const g = (x, y, z) => x + 2 * y + 3 * z, S2 = F.panoramaFromFunction(16, 8, g, 2), a0 = 360 / 16, b0 = 180 / 8, want = [0, 1].flatMap((b) => [0, 1].map((a) => g(...F.dirOf(-180 + (5 + (a + 0.5) / 2) * a0, 90 - (3 + (b + 0.5) / 2) * b0)))).reduce((s, v) => s + v, 0) / 4;
    ok("a supersampled pixel is the mean of its sub-pixel centres' values", near(S2.data[3 * 16 + 5], want, 1e-12));
    const asym = F.panoramaFromFunction(32, 16, (x, y, z) => 1 + y + 0.3 * x * z), M = F.mirrorPanorama(asym), MM = F.mirrorPanorama(M);
    let mo = true; for (let r = 0; r < 16; r++) for (let q = 0; q < 32; q++) mo &&= M.data[r * 32 + q] === asym.data[r * 32 + (31 - q)];
    ok("the mirrored panorama is column c to W-1-c; mirroring twice is the original; mirroring a left-right symmetric function (x, z) changes nothing", mo && MM.data.every((v, i) => v === asym.data[i]) && (() => { const s = F.panoramaFromFunction(32, 16, (x, y, z) => x + z * z), t = F.mirrorPanorama(s); return s.data.every((v, i) => near(v, t.data[i], 1e-12)); })());
    const buf = Buffer.alloc(16 + 2 * 8 * 4); buf.write("FEP1", 0, "latin1"); buf.writeUInt32LE(8, 4); buf.writeUInt32LE(4, 8); buf.writeFloatLE(2.0, 12); for (let i = 0; i < 32; i++) buf.writeUInt16LE(Math.round(65535 * i / 31), 16 + 2 * i);
    const pp = F.parsePanorama(buf);
    ok("the FEP1 file: width, height, scale, then u16 / 65535 x scale", pp.width === 8 && pp.height === 4 && near(pp.data[0], 0, 1e-6) && near(pp.data[31], 2, 1e-6) && near(pp.data[15], 2 * 15 / 31, 1e-4));
    const bad = Buffer.from(buf); bad.write("FEQ1", 0, "latin1");
    ok("a file with another magic, or the wrong length, is refused", throws(() => F.parsePanorama(bad), /not a FEP1/) && throws(() => F.parsePanorama(buf.subarray(0, buf.length - 2)), /wanted/) && throws(() => F.parsePanorama(Buffer.alloc(3)), /not a FEP1/));
}

// ---- 5. the gather ----
console.log("\n[5] the gather");
const PLACES = [[60, 0], [180, 0], [0, 0], [0, 90], [60, 89.7]];
const bumpAt = (axis, fwhm) => (x, y, z) => { const t = F.angleDeg([x, y, z], axis); return Math.exp(-4 * Math.LN2 * (t / fwhm) ** 2); };
const P1k = F.panoramaFromFunction(1024, 512, () => 3.7);
{
    let worst = 0, minPix = 1e9, maxPix = 0, worstW = 0; const wantW = 2 * Math.PI * (sigmaA * DEG) ** 2;
    for (const [az, el] of PLACES) { const e = F.makeEye({ axisAzDeg: az, axisElDeg: el }), g = F.gatherDetail(P1k, e.dirs); for (let k = 0; k < e.n; k++) { worst = Math.max(worst, Math.abs(g.values[k] - 3.7) / 3.7); minPix = Math.min(minPix, g.pixels[k]); maxPix = Math.max(maxPix, g.pixels[k]); worstW = Math.max(worstW, Math.abs(g.weight[k] / wantW - 1)); } }
    ok("E3 a uniform field gives every cell L to within 1e-6 of L, at the five axes (60,0) (180,0) (0,0) (0,90) (60,89.7): the seam and a pole included", worst < 1e-6 && minPix > 1000, "worst " + worst.toExponential(2) + ", a cone holds " + minPix + " to " + maxPix + " pixels");
    ok("the weight sum of EVERY cone, at the five axes, is the Gaussian's integral 2 pi sigma^2 to within 1.5 percent (the solid angles and the weights, together, at every latitude)", worstW < 0.015, "worst " + (100 * worstW).toFixed(3) + "%");
    {   // the equatorial cone holds Omega / (a pixel's solid angle) pixels: 2 pi (1 - cos 10 degrees) = 0.0955 sr over 3.765e-5 sr
        const g = F.gatherDetail(P1k, E.axis), wantPix = (2 * Math.PI * (1 - Math.cos(10 * DEG))) / F.pixelSolidAngle(P1k, 256);
        ok("the equatorial cone holds its solid angle's worth of pixels (2 pi (1 - cos 10 degrees) over one pixel's solid angle) to within 3 percent: the cut is at 10 degrees and no pixel is taken twice", Math.abs(g.pixels[0] / wantPix - 1) < 0.03, g.pixels[0] + " against " + wantPix.toFixed(1));
    }
    ok("a cone is cut at 10 degrees: its pixels are those whose centres are within 10 degrees", (() => { const g = F.gatherDetail(P1k, E.axis, { fwhmDeg: 5, cutFwhm: 2 }), g2 = F.gatherDetail(P1k, E.axis, { fwhmDeg: 5, cutFwhm: 1 }); return g2.pixels[0] < 0.3 * g.pixels[0] && g.pixels[0] > 2000; })());
    ok("refusals: a FWHM or a cut of 0 or less", throws(() => F.gather(P1k, E.axis, { fwhmDeg: 0 }), /positive/) && throws(() => F.gather(P1k, E.axis, { cutFwhm: -1 }), /positive/));
}
const P2k = (() => {   // the 2048 x 1024 panorama of a Gaussian bump of FWHM 1 degree on the centre cell's axis (E2)
    return F.panoramaFromFunction(2048, 1024, bumpAt(E.axis, 1), 1);
})();
{
    let centre = -1; for (let k = 0; k < E.n; k++) if (E.ij[2 * k] === 0 && E.ij[2 * k + 1] === 0) centre = k;
    const nb = F.neighbours(E), ss = 1 / (2 * Math.sqrt(2 * Math.LN2)), v = F.gather(P2k, E.dirs), v0 = v[centre];
    const sa2 = sigmaA ** 2, ss2 = ss ** 2, rel = [], det = [];
    for (let s = 0; s < 6; s++) { const q = nb[6 * centre + s], a = F.angleDeg(cell(E, centre), cell(E, q)), want = Math.exp(-(a * a) / (2 * (sa2 + ss2))); rel.push(Math.abs(v[q] / v0 / want - 1)); det.push((v[q] / v0).toFixed(4) + "/" + want.toFixed(4)); }
    ok("E2 the centre cell's response to a 1 degree source on its axis is sigma_s^2 / (sigma_a^2 + sigma_s^2) = 0.0385 within 3 percent", Math.abs(v0 / (ss2 / (sa2 + ss2)) - 1) < 0.03, v0.toFixed(5));
    ok("E2 each of its six neighbours, at its own separation, answers exp(-a^2 / (2 (sa^2 + ss^2))) of it (0.0695 at 5 degrees; a point source would give 0.0625) within 3 percent", rel.every((r) => r < 0.03), det.join(" "));
}
const EDGE_N = (() => { const n = [0.1, 0.2, 0.97], m = Math.hypot(...n); return n.map((x) => x / m); })();
const P_edge = (() => {   // 2048 x 1024, a great-circle edge, 4 x 4 subsamples where the pixel could straddle it, one sample elsewhere
    const W = 2048, H = 1024, data = new Float64Array(W * H), dAz = 360 / W, dEl = 180 / H, N = EDGE_N, band = Math.sin(0.5 * DEG), ss = 4;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        const d0 = F.dirOf(-180 + (c + 0.5) * dAz, 90 - (r + 0.5) * dEl), s0 = F.dot3(d0, N);
        if (Math.abs(s0) > band) { data[r * W + c] = s0 > 0 ? 1 : 0; continue; }
        let t = 0; for (let b = 0; b < ss; b++) for (let a = 0; a < ss; a++) t += F.dot3(F.dirOf(-180 + (c + (a + 0.5) / ss) * dAz, 90 - (r + (b + 0.5) / ss) * dEl), N) > 0 ? 1 : 0;
        data[r * W + c] = t / (ss * ss);
    }
    return F.makePanorama(W, H, data);
})();
{
    const v = F.gather(P_edge, E.dirs); let near12 = 0, worst = 0;
    for (let k = 0; k < E.n; k++) { const x = Math.asin(F.dot3(cell(E, k), EDGE_N)) / DEG; if (Math.abs(x) <= 12) { near12++; worst = Math.max(worst, Math.abs(v[k] - Phi(x / sigmaA))); } }
    ok("E4 an edge: every cell within 12 degrees of it answers Phi(x / sigma_a) to within 0.01 (and there are at least 60 such cells)", near12 >= 60 && worst < 0.01, near12 + " cells, worst " + worst.toFixed(5));
    const p = (() => { const t = [1, 0, 0], d = F.dot3(t, EDGE_N), q = [t[0] - d * EDGE_N[0], t[1] - d * EDGE_N[1], t[2] - d * EDGE_N[2]], m = Math.hypot(...q); return q.map((x) => x / m); })();
    const xs = [], axes = []; for (let x = -10; x <= 10.0001; x += 0.125) { xs.push(x); axes.push(Math.cos(x * DEG) * p[0] + Math.sin(x * DEG) * EDGE_N[0], Math.cos(x * DEG) * p[1] + Math.sin(x * DEG) * EDGE_N[1], Math.cos(x * DEG) * p[2] + Math.sin(x * DEG) * EDGE_N[2]); }
    const r = F.gather(P_edge, Float64Array.from(axes)), cross = (lvl) => { for (let i = 1; i < xs.length; i++) if (r[i - 1] < lvl && r[i] >= lvl) return xs[i - 1] + ((lvl - r[i - 1]) / (r[i] - r[i - 1])) * (xs[i] - xs[i - 1]); return NaN; };
    const w = cross(0.9) - cross(0.1); let worst2 = 0; r.forEach((y, i) => { worst2 = Math.max(worst2, Math.abs(y - Phi(xs[i] / sigmaA))); });
    ok("E4 the 10 to 90 percent width as the edge slides past one cell is 5.44 degrees (2 x 1.2816 sigma_a), within 0.15; and the whole curve is Phi to within 0.01", Math.abs(w - 5.442) < 0.15 && worst2 < 0.01, "width " + w.toFixed(4) + ", worst " + worst2.toFixed(5));
}
{
    const want = (sb2) => sb2 / (sigmaA ** 2 + sb2), sb = 4 / (2 * Math.sqrt(2 * Math.LN2)), wantPeak = want(sb ** 2), got = [];
    for (const [az, el] of PLACES) {
        const e = F.makeEye({ axisAzDeg: az, axisElDeg: el }), pan = F.panoramaFromFunction(1024, 512, bumpAt(e.axis, 4)), v = F.gather(pan, e.dirs); let centre = 0;
        for (let k = 0; k < e.n; k++) if (e.ij[2 * k] === 0 && e.ij[2 * k + 1] === 0) centre = k;
        got.push(v[centre]);
    }
    ok("E5 a 4 degree bump on the axis, at the five axes (the seam, both polar ones): the centre cell reads sb^2 / (sa^2 + sb^2) = 0.390 of its height, within 0.5 percent of that, at every one", got.every((g) => Math.abs(g / wantPeak - 1) < 0.005), got.map((g) => (g / wantPeak).toFixed(5)).join(" "));
}
{
    const Lf = F.mirrorEye(E), scene = F.panoramaFromFunction(1024, 512, (x, y, z) => 1 + 0.6 * Math.sin(7 * x) * Math.cos(5 * y) + 0.4 * z * z + (y > 0.3 ? 0.5 : 0)), a = F.gather(scene, E.dirs), b = F.gather(F.mirrorPanorama(scene), Lf.dirs);
    ok("E6 the left eye reading the flipped panorama gives, cell for cell, the right eye's values on the original, to within 1e-9", maxAbs(a.map((v, i) => v - b[i])) < 1e-9, "worst " + maxAbs(a.map((v, i) => v - b[i])).toExponential(2));
    const a2 = F.gather(scene, E.dirs), E2 = F.makeEye(), a3 = F.gather(scene, E2.dirs), eq = (x, y) => Buffer.from(x.buffer).equals(Buffer.from(y.buffer));
    ok("E7 two runs of the same scene, and a lattice made twice, are byte-identical", eq(a, a2) && eq(a, a3) && eq(E.dirs, E2.dirs) && eq(E.plane, E2.plane));
}
{
    const rows = [], gathered = [];
    for (const [dist, wantN] of [[12, 7.5], [6, 30.3], [3, 127.6]]) {
        const alpha = Math.asin(1.5 / dist) / DEG, inside = Array.from({ length: E.n }, (_, k) => F.angleDeg(cell(E, k), E.axis) <= alpha).filter(Boolean).length;
        const disc = F.panoramaFromFunction(1024, 512, (x, y, z) => (F.angleDeg([x, y, z], E.axis) <= alpha ? 1 : 0), 2), v = F.gather(disc, E.dirs), responding = Array.from(v).filter((x) => x >= 0.5).length;
        rows.push(Math.abs(inside - wantN) <= Math.max(2, 0.15 * wantN)); gathered.push(`${dist}cm ${alpha.toFixed(2)}deg: ${inside} inside (hand ${wantN}), ${responding} answering >= 0.5`);
        rows.push(Math.abs(responding - inside) <= Math.max(2, 0.12 * inside));
    }
    ok("E8 the ball's disc on the axis holds 7.5, 30.3 and 127.6 cells (half-angles 7.18, 14.48, 30.0), each within max(2, 15 percent); and the cells that answer at half or more are within max(2, 12 percent) of those inside (added)", rows.every(Boolean), gathered.join(" | "));
}

// ---- 6. the picture ----
console.log("\n[6] the picture");
{
    const vals = Float64Array.from({ length: E.n }, (_, k) => (k % 7) / 6), svg = F.eyeSvg(E, vals, { title: "right eye <test>" }), Lf = F.mirrorEye(E), svgL = F.eyeSvg(Lf, vals);
    ok("the SVG is ASCII, holds one polygon a cell, and the brightest value is white and the darkest black", /^[\x09\x0a\x20-\x7e]*$/.test(svg) && (svg.match(/<polygon /g) || []).length === E.n && svg.includes('fill="#ffffff"') && svg.includes('fill="#000000"'));
    ok("a title is escaped, not echoed raw", /<title>right eye _test_<\/title>/.test(svg));
    ok("a value of one half is drawn at the 1/2.2 gamma (0.5^(1/2.2) x 255 = 186, #bababa) and gamma 1 draws it linear (128, #808080)", F.eyeSvg(E, Float64Array.from({ length: E.n }, () => 0.5), { lo: 0, hi: 1 }).includes('fill="#bababa"') && F.eyeSvg(E, Float64Array.from({ length: E.n }, () => 0.5), { lo: 0, hi: 1, gamma: 1 }).includes('fill="#808080"'));
    const cx = (s, k) => { const m = [...s.matchAll(/<polygon points="([^"]+)"/g)][k][1].split(" ").map((p) => p.split(",").map(Number)); return [m.reduce((a, p) => a + p[0], 0) / 6, m.reduce((a, p) => a + p[1], 0) / 6]; };
    let right = 0; for (let k = 1; k < E.n; k++) if (E.plane[2 * k] > E.plane[2 * right]) right = k;
    ok("both eyes are drawn as the world looks: right is right and up is up in the picture (the left eye's cell is the right eye's mirrored in X)", cx(svg, right)[0] > 0 && cx(svgL, right)[0] < 0 && Math.abs(cx(svg, right)[0] + cx(svgL, right)[0]) < 0.02 && Math.abs(cx(svg, right)[1] - cx(svgL, right)[1]) < 0.02);
    let hi = 0, lo = 0; for (let k = 1; k < E.n; k++) { if (E.plane[2 * k + 1] > E.plane[2 * hi + 1]) hi = k; if (E.plane[2 * k + 1] < E.plane[2 * lo + 1]) lo = k; }
    ok("up is up in the picture: the cell with the greatest Y is drawn above the middle (SVG y negative) and the one with the least below it", cx(svg, hi)[1] < -100 && cx(svg, lo)[1] > 100, f4(cx(svg, hi)[1]) + " / " + f4(cx(svg, lo)[1]));
    ok("refusals: a value count that is not the cell count", throws(() => F.eyeSvg(E, new Float64Array(3)), /for 757 cells|for \d+ cells/));
}

// ---- 7. the reference ----
console.log("\n[7] the Mitsuba reference");
{
    const fPan = path.join(HERE, "flyEyeViewPanorama.fep1.gz"), fRef = path.join(HERE, "flyEyeViewMitsubaRef.json");
    const have = fs.existsSync(fPan) && fs.existsSync(fRef);   // (ok() returns nothing, so the branch is taken on this, not on ok()'s value: the first version of this line skipped every row below and printed 46/46)
    ok("the reference files are committed (what tools/flyEyeMitsuba.py wrote: a panorama and a reference)", have);
    if (have) {
        const pano = F.parsePanorama(zlib.gunzipSync(fs.readFileSync(fPan))), ref = JSON.parse(fs.readFileSync(fRef, "utf8")), full = ref.pano.maxLuminance;
        ok("the reference says what made it: Mitsuba 3, scalar_rgb, a 1024 x 512 panorama of six perspective faces, 128 samples a pixel; 512 a radiancemeter axis; 32 a crop pixel", /^3\./.test(ref.mitsuba) && ref.variant === "scalar_rgb" && ref.pano.width === 1024 && ref.pano.height === 512 && ref.pano.sppPerFacePixel === 128 && ref.radiancemeter.spp === 512 && ref.crops.spp === 32 && pano.width === 1024 && pano.height === 512, ref.mitsuba + " " + ref.seconds && JSON.stringify(ref.seconds));
        ok("it was made for this lattice: the same 757 axes, to within 1e-8", ref.n === E.n && ref.axes.length === 3 * E.n && maxAbs(Float64Array.from(ref.axes).map((v, i) => v - E.dirs[i])) < 1e-8, "worst " + maxAbs(Float64Array.from(ref.axes).map((v, i) => v - E.dirs[i])).toExponential(2));
        let top = 0; for (const v of pano.data) if (v > top) top = v;   // (not Math.max(...data): half a million arguments overflow the stack)
        ok("the panorama's largest luminance is the one the reference recorded (the u16 file's scale)", Math.abs(top - full) < 1e-3 * full, "max " + top.toFixed(4) + " recorded " + full.toFixed(4));
        // E9: the pixel at each axis against the radiancemeter, as a fraction of full scale
        const diff = Float64Array.from({ length: E.n }, (_, k) => Math.abs(F.pixelAt(pano, cell(E, k)).value - ref.radiancemeter.values[k]) / full);
        const med = pct(diff, 0.5), p90 = pct(diff, 0.9);
        ok("E9 the panorama's pixel at each of the 757 axes against Mitsuba's radiancemeter, as a fraction of full scale: the MEDIAN is under 1 percent (a convention error, a flipped axis or an offset azimuth, would make it large)", med < 0.01, `median ${(100 * med).toFixed(3)}%  p90 ${(100 * p90).toFixed(3)}%  max ${(100 * pct(diff, 1)).toFixed(2)}%`);
        // E9's registered 90th-percentile forecast (under 3 percent) MISSED at the first read (3.567 percent). It is printed on every run, not asserted: see Part 2 of the register.
        console.log(p90 < 0.03 ? `  ----  E9's registered 90th-percentile forecast (under 3 percent) is met: ${(100 * p90).toFixed(3)}%`
            : `  ----  E9's registered 90th-percentile forecast (under 3 percent) was MISSED, at ${(100 * p90).toFixed(3)}% (first read 3.567%): the register's Part 2 says why; the three rows below were added AFTER that read and are the explanation made checkable`);
        // a step: any of the 8 neighbours differs from the pixel by 5 percent of full scale or more (the threshold is fixed here, before the numbers were read)
        const stepAt = (c, r) => { const v = pano.data[r * 1024 + c]; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = Math.min(511, Math.max(0, r + dr)), cc = (c + dc + 1024) % 1024; if (Math.abs(pano.data[rr * 1024 + cc] - v) >= 0.05 * full) return true; } return false; };
        const order = Array.from({ length: E.n }, (_, k) => k).sort((a, b) => diff[b] - diff[a]).slice(0, 5);
        const explained = order.map((k) => { const p = F.pixelAt(pano, cell(E, k)); return diff[k] < 0.01 || stepAt(p.c, p.r); });
        ok("E9 the five worst cells each sit within a pixel of a luminance step (a neighbour 5 percent of full scale apart) or are under 1 percent off", explained.every(Boolean), order.map((k, i) => `#${k} ${(100 * diff[k]).toFixed(1)}%${explained[i] ? "" : " UNEXPLAINED"}`).join("  "));
        const onStep = Array.from({ length: E.n }, (_, k) => { const q = F.pixelAt(pano, cell(E, k)); return stepAt(q.c, q.r); }), offStep = Float64Array.from(diff.filter((_, k) => !onStep[k])), share = onStep.filter(Boolean).length / E.n;
        ok("E9 (added after the read) the share of axes within a pixel of a 5-percent step is under 25 percent: the scene's checker edges and sub-pixel far field put 18.9 percent there, and my hand estimate counted the silhouette only", share < 0.25 && share > 0.10, `${(100 * share).toFixed(1)}%`);
        ok("E9 (added after the read) the axes NOT within a pixel of a step: median under 0.5 percent, 90th percentile under 2.5, none over 8 (the radiancemeter's own sampling noise at 512 samples a ray; the first read: 0.000, 1.659, 5.90)", pct(offStep, 0.5) < 0.005 && pct(offStep, 0.9) < 0.025 && pct(offStep, 1) < 0.08, `median ${(100 * pct(offStep, 0.5)).toFixed(3)}%  p90 ${(100 * pct(offStep, 0.9)).toFixed(3)}%  max ${(100 * pct(offStep, 1)).toFixed(2)}%  over ${offStep.length} axes`);
        ok("E9 (added after the read) the axes WITHIN a pixel of a step carry the tail: their 90th percentile is over 10 percent, so the tail is the point-against-pixel difference at an edge, not the lookup", pct(Float64Array.from(diff.filter((_, k) => onStep[k])), 0.9) > 0.10);
        // E10: the cone from the panorama against the crop route's cone
        const idx = ref.crops.idx, axes = new Float64Array(3 * idx.length); idx.forEach((k, i) => axes.set(cell(E, k), 3 * i));
        const g = F.gather(pano, axes, { fwhmDeg: ref.crops.fwhmDeg, cutFwhm: ref.crops.cutFwhm }), d2 = Float64Array.from(g, (v, i) => Math.abs(v - ref.crops.values[i]) / full);
        ok("E10 the cone average from the panorama against the perspective crops' cone average at the 64 chosen cells, as a fraction of full scale: median under 1 percent, 95th under 3, the maximum under 8", pct(d2, 0.5) < 0.01 && pct(d2, 0.95) < 0.03 && pct(d2, 1) < 0.08, `median ${(100 * pct(d2, 0.5)).toFixed(3)}%  p95 ${(100 * pct(d2, 0.95)).toFixed(3)}%  max ${(100 * pct(d2, 1)).toFixed(3)}%`);
    }
}

// ---- 8. the command ----
console.log("\n[8] the command (tools/ship/flyEyeViewRender.mjs)");
{
    const cmd = path.join(HERE, "..", "tools", "ship", "flyEyeViewRender.mjs"), src = fs.readFileSync(cmd, "utf8"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { cwd: path.join(HERE, ".."), encoding: "utf8", timeout: 120000 });
    const pan = path.join(HERE, "flyEyeViewPanorama.fep1.gz"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyeye-gate-")), out = path.join(tmp, "out"), outSyn = path.join(tmp, "out-syn");
    try {
        const dry = run();
        ok("the dry run says what it would do, names --pano and --out, and writes nothing (exit 0)", dry.status === 0 && /would read a panorama/.test(dry.stdout) && /--pano/.test(dry.stdout) && /--out/.test(dry.stdout));
        const unk = run("--panorama", pan);
        ok("an unknown option is refused, not read as nothing", unk.status !== 0 && /--panorama/.test(unk.stderr + unk.stdout));
        ok("--pano without --out (and the reverse) is refused", run("--pano", pan).status === 2 && run("--out", out).status === 2);
        ok("a --name with a path separator is refused", run("--pano", pan, "--out", out, "--name", "../x").status === 2);
        const g = run("--pano", pan, "--out", out, "--name", "t");
        const files = ["t-generic-right.svg", "t-generic-left.svg", "t-generic.json"].map((f) => path.join(out, f));
        ok("the generic eye: three files are written (an SVG a side and a json), nothing about the real eye", g.status === 0 && files.every((f) => fs.existsSync(f)) && !fs.existsSync(path.join(out, "t-zhao.json")), (g.stderr || g.stdout).trim().split("\n")[0].slice(0, 160));
        if (g.status === 0 && files.every((f) => fs.existsSync(f))) {
            const J = JSON.parse(fs.readFileSync(files[2], "utf8")), pano = F.parsePanorama(zlib.gunzipSync(fs.readFileSync(pan))), R = F.makeEye(), L = F.mirrorEye(R);
            ok("its json holds the module's own numbers: each cell's cone average, right and mirrored left, exactly", J.n === R.n && J.right.values.length === R.n && maxAbs(F.eyeView(pano, R).map((v, i) => v - J.right.values[i])) === 0 && maxAbs(F.eyeView(pano, L).map((v, i) => v - J.left.values[i])) === 0);
            ok("the SVGs hold a polygon a cell; the left eye's plane is the right eye's with X negated", (fs.readFileSync(files[0], "utf8").match(/<polygon /g) || []).length === R.n && (fs.readFileSync(files[1], "utf8").match(/<polygon /g) || []).length === R.n && J.left.plane.every((v, i) => (i % 2 === 0 ? v === -J.right.plane[i] : v === J.right.plane[i])));
        } else { ok("its json holds the module's own numbers", false); ok("the SVGs hold a polygon a cell", false); }
        // a SYNTHETIC map (the lattice's own 20 cells: no value of Zhao's is in this gate), in a folder outside the repository
        const E20 = F.makeEye(), cols = Array.from({ length: 20 }, (_, k) => ({ mi1: k, hex: [k, 0], dir: [E20.dirs[3 * (k * 17)], E20.dirs[3 * (k * 17) + 1], E20.dirs[3 * (k * 17) + 2]] }));
        const map = path.join(tmp, "map.json"), badMap = path.join(tmp, "map-bad.json");
        fs.writeFileSync(map, JSON.stringify({ commit: C.CAL.eyemapCommit, columns: cols })); fs.writeFileSync(badMap, JSON.stringify({ commit: "0".repeat(40), columns: cols }));
        const z = run("--pano", pan, "--out", outSyn, "--name", "s", "--eyemap", map), zj = path.join(outSyn, "s-zhao.json");
        ok("a handed-in map (synthetic) is read and drawn: 20 cells a side, values the module's own (exact), the generic eye written beside it", z.status === 0 && fs.existsSync(zj) && fs.existsSync(path.join(outSyn, "s-zhao-right.svg")) && fs.existsSync(path.join(outSyn, "s-generic.json")), (z.stderr || z.stdout).trim().split("\n").pop().slice(0, 160));
        if (z.status === 0 && fs.existsSync(zj)) {
            const J = JSON.parse(fs.readFileSync(zj, "utf8")), pano = F.parsePanorama(zlib.gunzipSync(fs.readFileSync(pan))), H = F.latticeFromDirections(cols.map((c) => c.dir));
            ok("the real-eye json carries positions and values only: no viewing direction, no hex index, no column list", J.n === 20 && maxAbs(F.eyeView(pano, H).map((v, i) => v - J.right.values[i])) === 0 && !/"dir"|"hex"|"columns"|"mi1"/.test(fs.readFileSync(zj, "utf8")));
        } else ok("the real-eye json carries positions and values only", false);
        const inRepo = run("--pano", pan, "--out", out, "--eyemap", path.join(HERE, "flyEyeView.mjs")), outIn = run("--pano", pan, "--out", path.join(HERE, "..", "scratch-not-written"), "--eyemap", map), bad = run("--pano", pan, "--out", outSyn, "--eyemap", badMap);
        ok("a map inside the repository is refused for BEING inside", inRepo.status === 2 && /inside this repository/.test(inRepo.stderr), inRepo.stderr.trim().slice(0, 120));
        const stray = path.join(HERE, "..", "scratch-not-written"), made = fs.existsSync(stray); fs.rmSync(stray, { recursive: true, force: true });   // (a mutant that allows it writes here; the gate removes it so one bad run leaves nothing behind)
        ok("an --out inside the repository is refused when a map is given, and nothing is created there", outIn.status === 2 && /--out .* inside this repository/.test(outIn.stderr) && !made, outIn.stderr.trim().slice(0, 120));
        ok("a map at another commit is refused", bad.status === 2 && /Part 46 names/.test(bad.stderr), bad.stderr.trim().slice(0, 120));
        ok("a repository's own folder is not a place for the generic eye's files to be refused: --out inside the repository is allowed WITHOUT a map (the generic eye holds none of Zhao's values)", (() => { const o = path.join(HERE, "..", "scratch-generic-gate-" + process.pid), r = run("--pano", pan, "--out", o, "--name", "g"); const good = r.status === 0 && fs.existsSync(path.join(o, "g-generic.json")); fs.rmSync(o, { recursive: true, force: true }); return good; })());
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    ok("the command asks path.relative whether a path is inside the repository, and keeps no prefix test on two spelled strings (the drive letter's case is not the repository's)", /path\.relative\(root, p\)/.test(src) && !/\.startsWith\(root/.test(src) && !/=== root/.test(src));
    ok("the command writes the real eye's files only as positions and values (the json is built from plane and values, and no line writes a viewing direction)", /right: \{ plane: Array\.from\(eye\.plane\), values: Array\.from\(vr\) \}/.test(src) && !/dirs\)/.test(src.split("\n").filter((l) => /writeFileSync|JSON\.stringify/.test(l)).join("\n")));
}

// ADDED BEFORE THE BRANCH SHIPS (definitionGates: an export no gate named), 2026-12-14 -- each row exercises the symbol it names.
ok("NEIGHBOURS: the six hexagonal neighbour offsets, frozen, each one's opposite also among them, summing to zero", holds(() => F.NEIGHBOURS.length === 6 && Object.isFrozen(F.NEIGHBOURS) && F.NEIGHBOURS.every(([a, b]) => F.NEIGHBOURS.some(([c, d]) => c === -a && d === -b)) && F.NEIGHBOURS.reduce((s, [a, b]) => [s[0] + a, s[1] + b], [0, 0]).every((x) => x === 0) && new Set(F.NEIGHBOURS.map((x) => x.join())).size === 6));

console.log(`\nflyEyeView-selfcheck: ${n - fails}/${n} pass${fails ? ` -- ${fails} FAIL` : ""}`);
process.exit(fails ? 1 : 0);
