// WebGLEngine/brain/flyLatticeCalibration.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: brain/flyLatticeCalibration-selfcheck.mjs
//
// THE LATTICE CALIBRATION OF PART 46 (brain/FLY_RETINOTOPY_RF_WIP.md, registered before this was written): the male-cns medulla column lattice of each side is
// laid onto Zhao et al. 2025's right-eye map (FAFB medulla columns with the viewing direction of the ommatidium each was matched to) by one of the hex lattice's
// 12 symmetries and an integer shift, CHOSEN BY THE DRA (R7d/R8d columns onto Zhao's DRA Mi1); the outline's own choice is the check. Every LC4 and LPLC2 cell
// then gets an azimuth and an elevation by interpolation on the map. This module holds no FAFB value: the map is handed in (tools/flyEyemapRead.py writes it
// OUTSIDE this repository; Zhao's repository is GPL-3 and none of its values are committed, Keith 2026-11-30).
//
// Conventions (Part 46):
//   Zhao's hex neighbours: (+-1, 0), (0, +-1), +-(1, 1). Male-cns's third neighbour is (1, -1) (measured), so male-cns (a, b) is read as (a, -b) first.
//   *** PART 47 (after the read): THAT STEP WAS WRONG. With male-cns indices as given, the outline covers all 778 of Zhao's columns (R0S); the medulla-distance measurement misled.
//   This file is kept as Part 46 registered it (its run is the record); the next round, registered first, takes the indices unconverted. ***
//   The plane: hex (a, b) at a (1, 0) + b (-1/2, sqrt(3)/2), every neighbour 1 apart.
//   Zhao's frame as stored: +z up (normal to the eye's equator), +x front, +y LEFT. Angles by Zhao's own conversion: y negated, elevation 90 - acos(z),
//   azimuth atan2(y, x), so azimuth is positive to the right. A left-side cell's azimuth is negated (the eyes taken as mirror images).
"use strict";

export const CAL = Object.freeze({
    registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 46",
    eyemapCommit: "99d2a43123db636cedb55af9ff31a59657e7d17e",
    neighbours: Object.freeze([[1, 0], [1, 1], [0, 1], [-1, 0], [-1, -1], [0, -1]]),
    degPerColUsed: 5,          // Parts 42-45's figure, from memory, which this round reports against
});
export const READING = Object.freeze({ shift: 2, draMean: 1.0, draNot: 2.0, cover: 0.9, inside: 0.8 });

const SQ3 = Math.sqrt(3), DEG = 180 / Math.PI;
export const key = (a, b) => a + "," + b;
export const fromMaleCns = ([a, b]) => [a, -b];
export const plane = ([a, b]) => [a - b / 2, (b * SQ3) / 2];
export const planeDist = (p, q) => { const u = plane(p), v = plane(q); return Math.hypot(u[0] - v[0], u[1] - v[1]); };

// ---- the 12 symmetries: R^k and R^k S, as integer matrices acting on the column (a, b) ----
const mul = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
const R = [[1, -1], [1, 0]], S = [[0, 1], [1, 0]], I = [[1, 0], [0, 1]];
export const SYMMETRIES = Object.freeze((() => {
    const out = []; let P = I;
    for (let k = 0; k < 6; k++) { out.push({ name: "R" + k, m: P }); P = mul(R, P); }
    P = I;
    for (let k = 0; k < 6; k++) { out.push({ name: "R" + k + "S", m: mul(P, S) }); P = mul(R, P); }
    return out;
})());
export const applyG = (g, [a, b]) => [g.m[0][0] * a + g.m[0][1] * b, g.m[1][0] * a + g.m[1][1] * b];
export const mapPoint = (T, p) => { const q = applyG(T.g, p); return [q[0] + T.t[0], q[1] + T.t[1]]; };
/** A side's reading of male-cns indices: Part 46's (a, -b), or, on a Part 48 side (asGiven), the indices as the server gives them. */
export const conv = (side, p) => (side.asGiven ? [p[0], p[1]] : fromMaleCns(p));

// ---- the shift search ----
const tieBetter = (x, y) => {   // after the primary (and, for the DRA, secondary) scores: the smallest |t1| + |t2|, then t in lexical order
    const nx = Math.abs(x.t[0]) + Math.abs(x.t[1]), ny = Math.abs(y.t[0]) + Math.abs(y.t[1]);
    if (nx !== ny) return nx < ny;
    return x.t[0] !== y.t[0] ? x.t[0] < y.t[0] : x.t[1] < y.t[1];
};
const shiftsOf = (src, dst) => { const h = new Map(); for (const s of src) for (const d of dst) { const t = [d[0] - s[0], d[1] - s[1]], k = key(t[0], t[1]); const e = h.get(k); if (e) e.n++; else h.set(k, { t, n: 1 }); } return h; };
const overlap = (pts, t, set) => { let n = 0; for (const p of pts) if (set.has(key(p[0] + t[0], p[1] + t[1]))) n++; return n; };

/** For one symmetry g: the DRA's best shift and the outline's best shift. M, MD: male-cns columns ALREADY in Zhao's convention. F, FD: Zhao's columns. */
export function scoreSymmetry(g, M, MD, F, FD) {
    const gM = M.map((p) => applyG(g, p)), gMD = MD.map((p) => applyG(g, p)), Fset = new Set(F.map((p) => key(p[0], p[1])));
    let dra = null;
    for (const { t, n } of shiftsOf(gMD, FD).values()) {
        const c = { t, dra: n, outline: overlap(gM, t, Fset) };
        if (!dra || c.dra > dra.dra || (c.dra === dra.dra && (c.outline > dra.outline || (c.outline === dra.outline && tieBetter(c, dra))))) dra = c;
    }
    let outline = null;
    for (const { t, n } of shiftsOf(gM, F).values()) {
        const c = { t, outline: n };
        if (!outline || c.outline > outline.outline || (c.outline === outline.outline && tieBetter(c, outline))) outline = c;
    }
    return { g: g.name, dra, outline };
}

/** Part 46's alignment of one side. Returns the fit (the DRA's choice), the check (the outline's choice) and the 12 scores. */
export function alignSide(Mraw, MDraw, F, FD) {
    if (!Mraw.length || !MDraw.length || !F.length || !FD.length) throw new Error("alignSide: an empty set (" + [Mraw.length, MDraw.length, F.length, FD.length].join(", ") + ")");
    const M = Mraw.map(fromMaleCns), MD = MDraw.map(fromMaleCns);
    const scores = SYMMETRIES.map((g) => scoreSymmetry(g, M, MD, F, FD));
    let best = null, bestO = null;
    scores.forEach((s, i) => {
        const d = s.dra;
        if (d && (!best || d.dra > best.d.dra || (d.dra === best.d.dra && (d.outline > best.d.outline || (d.outline === best.d.outline && tieBetter(d, best.d)))))) best = { i, d };
        const o = s.outline;
        if (o && (!bestO || o.outline > bestO.o.outline || (o.outline === bestO.o.outline && tieBetter(o, bestO.o)))) bestO = { i, o };
    });
    const gStar = SYMMETRIES[best.i], tStar = best.d.t, gO = SYMMETRIES[bestO.i], tOgStar = scores[best.i].outline.t;
    return { T: { g: gStar, t: tStar }, gStar: gStar.name, tStar, gO: gO.name, tO: bestO.o.t, tOgStar, scores };
}

// ---- the map: interpolation on Zhao's lattice ----
/** cols: [{ hex: [a, b], dir: [x, y, z], dra }] (Zhao's, as tools/flyEyemapRead.py writes them). */
export function makeMap(cols) {
    const byKey = new Map();
    for (const c of cols) { const k = key(c.hex[0], c.hex[1]); if (byKey.has(k)) throw new Error("makeMap: the hex " + k + " twice"); byKey.set(k, c); }
    return { cols, byKey, F: cols.map((c) => c.hex), FD: cols.filter((c) => c.dra).map((c) => c.hex) };
}
const unit = (v) => { const n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; };
export const angleDeg = (u, v) => { const c = Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2])); return Math.acos(c) * DEG; };

/** The triangle and barycentric weights of a point (a, b) in Zhao's lattice. */
export function triangleOf([a, b]) {
    const a0 = Math.floor(a), b0 = Math.floor(b), fa = a - a0, fb = b - b0;
    if (fa >= fb) return { corners: [[a0, b0], [a0 + 1, b0], [a0 + 1, b0 + 1]], w: [1 - fa, fa - fb, fb] };
    return { corners: [[a0, b0], [a0, b0 + 1], [a0 + 1, b0 + 1]], w: [1 - fb, fb - fa, fa] };
}

/** A point's direction on the map: inside (all three corners on the map) by interpolation; outside, the nearest column's, flagged with its plane distance. */
export function directionAt(map, p) {
    const tri = triangleOf(p), cs = tri.corners.map((c) => map.byKey.get(key(c[0], c[1])));
    if (cs.every(Boolean)) {
        const v = [0, 0, 0]; cs.forEach((c, i) => { for (let j = 0; j < 3; j++) v[j] += tri.w[i] * c.dir[j]; });
        const degPerCol = (angleDeg(cs[0].dir, cs[1].dir) + angleDeg(cs[1].dir, cs[2].dir) + angleDeg(cs[0].dir, cs[2].dir)) / 3;
        return { inside: true, dir: unit(v), degPerCol };
    }
    let near = null, nd = Infinity;
    for (const c of map.cols) { const d = planeDist(p, c.hex); if (d < nd || (d === nd && (c.hex[0] < near.hex[0] || (c.hex[0] === near.hex[0] && c.hex[1] < near.hex[1])))) { nd = d; near = c; } }
    return { inside: false, dir: near.dir.slice(), nearest: near.hex.slice(), dist: nd };
}

/** Zhao's conversion: y negated, elevation 90 - acos(z), azimuth atan2(y, x) in (-180, 180]; mirrored (a left-side cell) negates the azimuth. */
export function toAngles(dir, mirrored = false) {
    const [x, y, z] = unit(dir), yr = -y;
    const el = 90 - Math.acos(Math.max(-1, Math.min(1, z))) * DEG;
    let az = Math.atan2(yr, x) * DEG;
    if (mirrored) az = -az;
    if (az <= -180) az += 360;
    return { az, el };
}

// ---- the fit's error, per side ----
export function fitError(map, side, Mraw, MDraw) {
    const T = side.T, Fset = map.byKey, FD = map.FD;
    const tMD = MDraw.map((p) => mapPoint(T, conv(side, p))), tM = Mraw.map((p) => mapPoint(T, conv(side, p)));
    const FDset = new Set(FD.map((p) => key(p[0], p[1]))), FDdirs = FD.map((h) => Fset.get(key(h[0], h[1])).dir);
    const draOn = tMD.filter((p) => FDset.has(key(p[0], p[1]))).length;
    const draMeanDist = tMD.reduce((s, p) => s + Math.min(...FD.map((q) => planeDist(p, q))), 0) / tMD.length;
    const degs = tMD.filter((p) => Fset.has(key(p[0], p[1]))).map((p) => Math.min(...FDdirs.map((d) => angleDeg(Fset.get(key(p[0], p[1])).dir, d))));
    const received = new Set(tM.map((p) => key(p[0], p[1])).filter((k) => Fset.has(k)));
    const maleOff = tM.filter((p) => !Fset.has(key(p[0], p[1]))).length;
    const gap = [side.tStar[0] - side.tOgStar[0], side.tStar[1] - side.tOgStar[1]];
    return { draOn, draMale: MDraw.length, draFafb: FD.length, draMeanDist, draMeanDeg: degs.length ? degs.reduce((s, x) => s + x, 0) / degs.length : null, draDegN: degs.length,
        cover: received.size / map.cols.length, maleOff, shiftGap: Math.hypot(...plane(gap)), agree: side.gStar === side.gO };
}

/** A cell's lattice centroid (male-cns indices, side s) to angles. */
export function cellAngles(map, side, xy, mirrored) {
    const p = mapPoint(side.T, conv(side, xy)), d = directionAt(map, p), a = toAngles(d.dir, mirrored);
    const o = { az: a.az, el: a.el, inside: d.inside };
    if (d.inside) o.degPerCol = d.degPerCol; else { o.nearest = d.nearest; o.dist = d.dist; }
    return o;
}

/** The angle from the horizontal, and the size in degrees, of a lattice step d (male-cns indices) at the point xy, on the right side. */
export function stepAt(map, side, xy, d) {
    const f = (s) => directionAt(map, mapPoint(side.T, conv(side, [xy[0] + s * d[0], xy[1] + s * d[1]])));
    const p0 = f(0), pa = f(-0.5), pb = f(0.5);
    if (!p0.inside || !pa.inside || !pb.inside) return null;
    const w = (v) => [v[0], -v[1], v[2]], c = w(p0.dir), u = [w(pb.dir)[0] - w(pa.dir)[0], w(pb.dir)[1] - w(pa.dir)[1], w(pb.dir)[2] - w(pa.dir)[2]];
    const az = Math.atan2(c[1], c[0]), el = Math.asin(Math.max(-1, Math.min(1, c[2])));
    const east = [-Math.sin(az), Math.cos(az), 0], north = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)];
    const e = u[0] * east[0] + u[1] * east[1] + u[2] * east[2], n = u[0] * north[0] + u[1] * north[1] + u[2] * north[2];
    return { fromHorizontal: Math.atan2(n, e) * DEG, deg: Math.hypot(e, n) * DEG };
}

// ---- the reading ----
/** fits: { R: fitError(...) plus insideFrac, L: ... }. Part 46's three readings. */
export function readCalibration(fits, r = READING) {
    const sides = ["R", "L"].map((s) => fits[s]);
    if (sides.some((f) => !f)) throw new Error("readCalibration: both sides are needed");
    if (sides.some((f) => !f.agree || f.draMeanDist > r.draNot)) return "NOT CALIBRATED";
    if (sides.every((f) => f.agree && f.shiftGap <= r.shift && f.draMeanDist <= r.draMean && f.cover >= r.cover && f.insideFrac >= r.inside)) return "CALIBRATED";
    return "IN PART";
}

const median = (xs) => { const s = xs.slice().sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };

/** The whole run: the map (Zhao's columns), the landmarks (male-cns), the retinotopy file (the cells), and Part 42's counted cells (bodyIds). Writes no FAFB value. */
export function calibrate(eyemap, landmarks, retinotopy, part42Counted) {
    const map = makeMap(eyemap.columns), sides = {}, fits = {};
    for (const s of ["R", "L"]) {
        const M = landmarks.mi1Columns[s], MD = landmarks.draColumns[s];
        sides[s] = alignSide(M, MD, map.F, map.FD);
        fits[s] = fitError(map, sides[s], M, MD);
    }
    const cells = [], dropped = [];
    for (const c of retinotopy.cells) {
        const at = c.type === "LPLC2" ? "lop" : "lo", xy = c[at];
        if (!xy || !(c.side === "R" || c.side === "L")) { dropped.push({ bodyId: c.bodyId, type: c.type, side: c.side, why: !xy ? "no " + at + " centroid" : "no side" }); continue; }
        const o = { bodyId: c.bodyId, type: c.type, side: c.side, at, ...cellAngles(map, sides[c.side], [xy.x, xy.y], c.side === "L") };
        if (c.type === "LPLC2" && c.lo) o.lo = cellAngles(map, sides[c.side], [c.lo.x, c.lo.y], c.side === "L");
        cells.push(o);
    }
    for (const s of ["R", "L"]) { const mine = cells.filter((c) => c.side === s); fits[s].cells = mine.length; fits[s].insideFrac = mine.length ? mine.filter((c) => c.inside).length / mine.length : 0; }
    const R2 = retinotopy.cells.filter((c) => c.type === "LPLC2" && c.side === "R" && c.lop), cx = R2.reduce((a, c) => a + c.lop.x, 0) / R2.length, cy = R2.reduce((a, c) => a + c.lop.y, 0) / R2.length;
    const counted = new Set(part42Counted), pc = cells.filter((c) => counted.has(c.bodyId) && c.type === "LPLC2" && c.side === "R");
    const centre = cellAngles(map, sides.R, [cx, cy], false);
    const population = { lattice: [cx, cy], centre, counted: pc.length, countedInside: pc.filter((c) => c.inside).length, medianDegPerCol: median(pc.filter((c) => c.inside).map((c) => c.degPerCol)),
        diagonals: { "+1+1": stepAt(map, sides.R, [cx, cy], [1, 1]), "-1+1": stepAt(map, sides.R, [cx, cy], [-1, 1]) }, degPerColUsed: CAL.degPerColUsed };
    const sideOut = {}; for (const s of ["R", "L"]) sideOut[s] = { gStar: sides[s].gStar, tStar: sides[s].tStar, gO: sides[s].gO, tO: sides[s].tO, tOgStar: sides[s].tOgStar, scores: sides[s].scores, fit: fits[s] };
    return { sides: sideOut, cells, dropped, population };
}

// ==== PART 48: THE CORRECTED CALIBRATION (brain/FLY_RETINOTOPY_RF_WIP.md Part 48, registered before this was written) ====
// Male-cns indices AS GIVEN. The outline's set (every (g, t) covering at least 99 % of Zhao's columns) narrows; the DRA's mean distance chooses within it.
export const READING48 = Object.freeze({ coverMin: 0.99, draMean: 1.0, draNot: 2.0, margin: 0.5, inside: 0.8 });
export const SCALE42 = Object.freeze({ step: 5 * Math.SQRT2, band: Object.freeze([5.3, 8.8]) });

const EPS = 1e-9;
/** Part 48's order: the smaller DRA mean distance, then more DRA columns on, then more of Zhao's covered, then the smaller |t1| + |t2|, then t lexically, then g in Part 46's order. */
export function order48(a, b) {
    if (Math.abs(a.draMeanDist - b.draMeanDist) > EPS) return a.draMeanDist - b.draMeanDist;
    if (a.draOn !== b.draOn) return b.draOn - a.draOn;
    if (a.cover !== b.cover) return b.cover - a.cover;
    const na = Math.abs(a.t[0]) + Math.abs(a.t[1]), nb = Math.abs(b.t[0]) + Math.abs(b.t[1]);
    if (na !== nb) return na - nb;
    if (a.t[0] !== b.t[0]) return a.t[0] - b.t[0];
    if (a.t[1] !== b.t[1]) return a.t[1] - b.t[1];
    return a.gi - b.gi;
}

/** Part 48's alignment of one side. M, MD: male-cns columns AS GIVEN. Returns the outline's set (ordered), the fit, the runner-up, the slide and each g's best cover. */
export function alignSide48(M, MD, map, { coverMin = READING48.coverMin } = {}) {
    if (!M.length || !MD.length || !map.F.length || !map.FD.length) throw new Error("alignSide48: an empty set (" + [M.length, MD.length, map.F.length, map.FD.length].join(", ") + ")");
    const need = Math.ceil(coverMin * map.F.length - EPS), FDset = new Set(map.FD.map((p) => key(p[0], p[1]))), set = [], coverByG = [];
    SYMMETRIES.forEach((g, gi) => {
        const gM = M.map((p) => applyG(g, p)), gMD = MD.map((p) => applyG(g, p)), h = shiftsOf(gM, map.F);
        let best = 0;
        for (const { t, n } of h.values()) {
            if (n > best) best = n;
            if (n < need) continue;
            const tMD = gMD.map((p) => [p[0] + t[0], p[1] + t[1]]);
            const draMeanDist = tMD.reduce((s, p) => s + Math.min(...map.FD.map((q) => planeDist(p, q))), 0) / tMD.length;
            set.push({ g: g.name, gi, t, cover: n, draMeanDist, draOn: tMD.filter((p) => FDset.has(key(p[0], p[1]))).length });
        }
        coverByG.push({ g: g.name, cover: best });
    });
    set.sort(order48);
    const fit = set[0] || null, runnerUp = fit ? set.find((c) => c.g !== fit.g) || null : null;
    const mine = fit ? set.filter((c) => c.g === fit.g) : [];
    return { asGiven: true, T: fit ? { g: SYMMETRIES[fit.gi], t: fit.t } : null, need, set, fit, runnerUp, setSize: set.length, gShifts: mine.length,
        slide: fit ? Math.max(...mine.map((c) => planeDist(c.t, fit.t))) : null, coverByG };
}

/** Part 48's reading of the calibration. sides: { R, L }, each { setSize, g, draMeanDist, runnerUpDist (null: none), insideFrac }. */
export function readCalibration48(sides, r = READING48) {
    const S = ["R", "L"].map((s) => sides[s]);
    if (S.some((x) => !x)) throw new Error("readCalibration48: both sides are needed");
    if (S.some((x) => !x.setSize || x.draMeanDist > r.draNot) || S[0].g !== S[1].g) return "NOT CALIBRATED";
    if (S.every((x) => x.draMeanDist <= r.draMean && (x.runnerUpDist === null || x.runnerUpDist - x.draMeanDist >= r.margin - EPS) && x.insideFrac >= r.inside)) return "CALIBRATED";
    return "IN PART";
}

/** Part 48's reading of Part 42's scale: both diagonal steps within the band. A step off the map is not read. */
export function readScale42(steps, sc = SCALE42) {
    const a = steps["+1+1"], b = steps["-1+1"];
    if (!a || !b) return "NOT READ (a step leaves the map)";
    const inBand = (x) => x.deg >= sc.band[0] && x.deg <= sc.band[1];
    return inBand(a) && inBand(b) ? "PART 42'S SCALE HOLDS" : "PART 42'S SCALE DOES NOT HOLD";
}

const azelVec = (o) => { const az = (o.az * Math.PI) / 180, el = (o.el * Math.PI) / 180; return [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)]; };
export const azelAngle = (a, b) => angleDeg(azelVec(a), azelVec(b));
/** The angle between two directions in the plane (degrees from the horizontal), folded to [0, 180]. */
export const betweenDeg = (h1, h2) => { const d = Math.abs(h1 - h2) % 360; return d > 180 ? 360 - d : d; };

/** Part 48's whole run. Writes no FAFB value. */
export function calibrate48(eyemap, landmarks, retinotopy, part42Counted) {
    const map = makeMap(eyemap.columns), sides = {}, out = {};
    for (const s of ["R", "L"]) {
        const M = landmarks.mi1Columns[s], MD = landmarks.draColumns[s], A = alignSide48(M, MD, map);
        sides[s] = A;
        const rec = { need: A.need, setSize: A.setSize, gShifts: A.gShifts, slide: A.slide, coverByG: A.coverByG, fit: A.fit, runnerUp: A.runnerUp,
            g: A.fit ? A.fit.g : null, draMeanDist: A.fit ? A.fit.draMeanDist : null, runnerUpDist: A.runnerUp ? A.runnerUp.draMeanDist : null };
        if (A.fit) {
            const e = fitError(map, { T: A.T, asGiven: true, tStar: A.fit.t, tOgStar: A.fit.t, gStar: A.fit.g, gO: A.fit.g }, M, MD);
            Object.assign(rec, { draOn: e.draOn, draMale: e.draMale, draFafb: e.draFafb, draMeanDeg: e.draMeanDeg, draDegN: e.draDegN, cover: e.cover, maleOff: e.maleOff });
        }
        out[s] = rec;
    }
    const cells = [], dropped = [];
    for (const c of retinotopy.cells) {
        const at = c.type === "LPLC2" ? "lop" : "lo", xy = c[at];
        if (!xy || !(c.side === "R" || c.side === "L")) { dropped.push({ bodyId: c.bodyId, type: c.type, side: c.side, why: !xy ? "no " + at + " centroid" : "no side" }); continue; }
        if (!sides[c.side].fit) { dropped.push({ bodyId: c.bodyId, type: c.type, side: c.side, why: "no fit on its side" }); continue; }
        const o = { bodyId: c.bodyId, type: c.type, side: c.side, at, ...cellAngles(map, sides[c.side], [xy.x, xy.y], c.side === "L") };
        if (c.type === "LPLC2" && c.lo) o.lo = cellAngles(map, sides[c.side], [c.lo.x, c.lo.y], c.side === "L");
        cells.push(o);
    }
    for (const s of ["R", "L"]) { const mine = cells.filter((c) => c.side === s); out[s].cells = mine.length; out[s].insideFrac = mine.length ? mine.filter((c) => c.inside).length / mine.length : 0; }
    let population = null;
    if (sides.R.fit) {
        const R2 = retinotopy.cells.filter((c) => c.type === "LPLC2" && c.side === "R" && c.lop), cx = R2.reduce((a, c) => a + c.lop.x, 0) / R2.length, cy = R2.reduce((a, c) => a + c.lop.y, 0) / R2.length;
        const counted = new Set(part42Counted), pc = cells.filter((c) => counted.has(c.bodyId) && c.type === "LPLC2" && c.side === "R"), inn = pc.filter((c) => c.inside);
        const centre = cellAngles(map, sides.R, [cx, cy], false);
        const steps = { "+1+1": stepAt(map, sides.R, [cx, cy], [1, 1]), "-1+1": stepAt(map, sides.R, [cx, cy], [-1, 1]) };
        const between = steps["+1+1"] && steps["-1+1"] ? betweenDeg(steps["+1+1"].fromHorizontal, steps["-1+1"].fromHorizontal) : null;
        population = { lattice: [cx, cy], centre, counted: pc.length, countedInside: inn.length, medianDegPerCol: median(inn.map((c) => c.degPerCol)), steps, between,
            maxFromCentre: inn.length ? Math.max(...inn.map((c) => azelAngle(c, centre))) : null, part42: { stepDeg: SCALE42.step, reach: 75, degPerCol: CAL.degPerColUsed } };
    }
    return { sides: out, cells, dropped, population };
}
