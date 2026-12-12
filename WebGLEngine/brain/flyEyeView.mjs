// WebGLEngine/brain/flyEyeView.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: brain/flyEyeView-selfcheck.mjs
//
// WHAT THE FLY'S EYE GATHERS (registered before this was written: brain/FLY_EYE_VIEW_WIP.md): a scene as an equirectangular PANORAMA of luminance in,
// one number per ommatidium out. No renderer is in this file. Mitsuba 3 makes the reference panorama and the reference numbers in a scratch environment
// (tools/flyEyeMitsuba.py); this module only reads what it wrote.
//
// FRAME (Zhao's stored frame, brain/flyLatticeCalibration.mjs): +x front, +y LEFT, +z up. A direction at azimuth az (positive to the RIGHT) and elevation el
// is (cos el cos az, -cos el sin az, sin el).
//
// THE EYE: a hexagonal lattice, pitch d degrees at the axis, laid on the sphere by Lambert's azimuthal EQUAL-AREA projection about the eye's axis, kept
// within a colatitude R. Equal area, so a cell is the same solid angle (0.866 d^2) at the rim as at the axis. It is a GENERIC stand-in: the pitch, the
// radius and the axis are from memory (only "about 750 ommatidia" was confirmed). A real map handed in from OUTSIDE the repository replaces it through
// latticeFromDirections; no value of Zhao's eye map is committed (GPL-3; Keith 2026-11-30).
//
// THE RESPONSE: a Gaussian acceptance function w(theta) = exp(-4 ln2 (theta / FWHM)^2) of the angle between a ray and the ommatidium's axis, cut at
// cutFwhm * FWHM, GATHERED OVER THE PANORAMA'S PIXELS (each at its exact solid angle) and divided by the same pixels' weight sum. So the panorama is read
// as the piecewise-constant function it is, nothing falls between samples, and a uniform field returns exactly its value, at the seam, at the poles and
// at the cut.
"use strict";

const DEG = Math.PI / 180, SQ3 = Math.sqrt(3), TWO_PI = 2 * Math.PI;

export const EYE = Object.freeze({
    registered: "brain/FLY_EYE_VIEW_WIP.md",
    pitchDeg: 5, radiusDeg: 78, axisAzDeg: 60, axisElDeg: 0,        // from memory; parameters, not findings
    fwhmDeg: 5, cutFwhm: 2,                                          // the acceptance function (FWHM from memory)
});
/** The solid angle of one cell at pitch d: the hexagon of the lattice, sqrt(3)/2 d^2 square degrees. */
export const cellDeg2 = (pitchDeg = EYE.pitchDeg) => (SQ3 / 2) * pitchDeg * pitchDeg;

const clamp1 = (x) => (x > 1 ? 1 : x < -1 ? -1 : x);
export const dirOf = (azDeg, elDeg) => { const a = azDeg * DEG, e = elDeg * DEG; return [Math.cos(e) * Math.cos(a), -Math.cos(e) * Math.sin(a), Math.sin(e)]; };
export const azelOf = ([x, y, z]) => ({ az: Math.atan2(-y, x) / DEG, el: Math.asin(clamp1(z)) / DEG });
export const dot3 = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
export const angleDeg = (u, v) => Math.acos(clamp1(dot3(u, v))) / DEG;
const norm3 = (v) => { const n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; };

/** The tangent basis at an axis: tu toward increasing azimuth (the viewer's right), tv up. Both unit, both perpendicular to the axis. */
export function tangentBasis(azDeg, elDeg) {
    const a = azDeg * DEG, e = elDeg * DEG;
    return { tu: [-Math.sin(a), -Math.cos(a), 0], tv: [-Math.sin(e) * Math.cos(a), Math.sin(e) * Math.sin(a), Math.cos(e)] };
}

// ---- the eye ----------------------------------------------------------------------------------------------------------------------------------

const nbKey = (i, j) => i + "," + j;
/** The hex lattice's six neighbour offsets in (i, j), in the order (1,0) (0,1) (-1,1) (-1,0) (0,-1) (1,-1). */
export const NEIGHBOURS = Object.freeze([[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]);

/** The generic right eye. Cells in j-major, then i, order. plane: (X, Y) in degrees at the axis, X toward the world's right, Y up (the picture's coordinates). */
export function makeEye({ pitchDeg = EYE.pitchDeg, radiusDeg = EYE.radiusDeg, axisAzDeg = EYE.axisAzDeg, axisElDeg = EYE.axisElDeg } = {}) {
    if (!(pitchDeg > 0) || !(radiusDeg > 0 && radiusDeg < 180)) throw new Error("makeEye: pitch and radius must be positive, radius under 180");
    const axis = dirOf(axisAzDeg, axisElDeg), { tu, tv } = tangentBasis(axisAzDeg, axisElDeg);
    const rho = 2 * Math.sin((radiusDeg * DEG) / 2), planeMax = rho / DEG, M = Math.ceil(planeMax / pitchDeg) + 2, R = radiusDeg * DEG;
    const dirs = [], ij = [], plane = [];
    for (let j = -M; j <= M; j++) for (let i = -M; i <= M; i++) {
        const X = pitchDeg * (i + j / 2), Y = pitchDeg * (j * SQ3 / 2), r = Math.hypot(X, Y) * DEG;   // r: the plane distance in radians at the axis
        if (r > rho + 1e-12) continue;
        const th = 2 * Math.asin(Math.min(1, r / 2));
        if (th > R + 1e-12) continue;
        const cb = r > 0 ? (X * DEG) / r : 1, sb = r > 0 ? (Y * DEG) / r : 0, ct = Math.cos(th), st = Math.sin(th);
        dirs.push(ct * axis[0] + st * (cb * tu[0] + sb * tv[0]), ct * axis[1] + st * (cb * tu[1] + sb * tv[1]), ct * axis[2] + st * (cb * tu[2] + sb * tv[2]));
        ij.push(i, j); plane.push(X, Y);
    }
    return { side: "right", generic: true, n: ij.length / 2, pitchDeg, radiusDeg, axis, dirs: Float64Array.from(dirs), ij: Int32Array.from(ij), plane: Float64Array.from(plane) };
}

/** The mirror image: every direction with y negated, the same index order (so left cell k is right cell k's mirror image), the picture's X negated. */
export function mirrorEye(eye) {
    const dirs = Float64Array.from(eye.dirs), plane = Float64Array.from(eye.plane);
    for (let k = 0; k < eye.n; k++) { dirs[3 * k + 1] = -dirs[3 * k + 1]; plane[2 * k] = -plane[2 * k]; }
    return { ...eye, side: eye.side === "right" ? "left" : "right", axis: [eye.axis[0], -eye.axis[1], eye.axis[2]], dirs, plane };
}

/** An eye from directions handed in (unit vectors in the module's frame, flat [x, y, z, ...] or an array of triples): the axis is their normalised mean, and
 *  the picture's coordinates come from Lambert's projection about it. No lattice indices: neighbours() is refused. */
export function latticeFromDirections(list, { side = "right" } = {}) {
    const flat = Array.isArray(list) && Array.isArray(list[0]) ? list.flat() : Array.from(list);
    if (flat.length < 3 || flat.length % 3) throw new Error("latticeFromDirections: need a multiple of three numbers, got " + flat.length);
    const n = flat.length / 3, dirs = new Float64Array(3 * n);
    let m = [0, 0, 0];
    for (let k = 0; k < n; k++) {
        const v = norm3([flat[3 * k], flat[3 * k + 1], flat[3 * k + 2]]);
        if (!v.every(Number.isFinite)) throw new Error("latticeFromDirections: direction " + k + " is not finite");
        dirs.set(v, 3 * k); m = [m[0] + v[0], m[1] + v[1], m[2] + v[2]];
    }
    if (Math.hypot(m[0], m[1], m[2]) < 1e-9) throw new Error("latticeFromDirections: the directions have no mean axis");
    const axis = norm3(m), { az, el } = azelOf(axis), { tu, tv } = tangentBasis(az, el), plane = new Float64Array(2 * n);
    for (let k = 0; k < n; k++) {
        const v = [dirs[3 * k], dirs[3 * k + 1], dirs[3 * k + 2]], c = clamp1(dot3(v, axis)), th = Math.acos(c);
        const x = dot3(v, tu), y = dot3(v, tv), h = Math.hypot(x, y), r = 2 * Math.sin(th / 2);
        plane[2 * k] = h > 0 ? (x / h) * r / DEG : 0; plane[2 * k + 1] = h > 0 ? (y / h) * r / DEG : 0;
    }
    return { side, generic: false, n, pitchDeg: null, radiusDeg: null, axis, dirs, ij: null, plane };
}

/** For each cell, its neighbours' indices in NEIGHBOURS' order, -1 where there is none. Only for a lattice made by makeEye. */
export function neighbours(eye) {
    if (!eye.ij) throw new Error("neighbours: this eye has no lattice indices (it was handed in as directions)");
    const at = new Map(); for (let k = 0; k < eye.n; k++) at.set(nbKey(eye.ij[2 * k], eye.ij[2 * k + 1]), k);
    const out = new Int32Array(6 * eye.n);
    for (let k = 0; k < eye.n; k++) NEIGHBOURS.forEach(([di, dj], s) => { const q = at.get(nbKey(eye.ij[2 * k] + di, eye.ij[2 * k + 1] + dj)); out[6 * k + s] = q === undefined ? -1 : q; });
    return out;
}

// ---- the panorama -----------------------------------------------------------------------------------------------------------------------------
// Equirectangular, luminance. Column c (0 .. W-1) covers azimuth -180 + c 360/W to -180 + (c+1) 360/W (azimuth positive to the right, so the middle of the
// image is straight ahead and the pixel centres are symmetric about it). Row r covers elevation 90 - r 180/H down to 90 - (r+1) 180/H, row 0 at the top.

export function makePanorama(width, height, data) {
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 4 || height < 2) throw new Error("makePanorama: bad size " + width + " x " + height);
    if (!data || data.length !== width * height) throw new Error("makePanorama: data has " + (data ? data.length : "no") + " values, wanted " + width * height);
    return { width, height, data };
}
/** The panorama of f(x, y, z) (a unit direction in, a number out), each pixel the mean of ss x ss sub-pixel centres. */
export function panoramaFromFunction(width, height, f, ss = 1) {
    const data = new Float64Array(width * height), dAz = 360 / width, dEl = 180 / height;
    for (let r = 0; r < height; r++) for (let c = 0; c < width; c++) {
        let s = 0;
        for (let b = 0; b < ss; b++) for (let a = 0; a < ss; a++) {
            const d = dirOf(-180 + (c + (a + 0.5) / ss) * dAz, 90 - (r + (b + 0.5) / ss) * dEl);
            s += f(d[0], d[1], d[2]);
        }
        data[r * width + c] = s / (ss * ss);
    }
    return makePanorama(width, height, data);
}
/** The same scene seen in a mirror: column c to W-1-c (azimuth to its negative). Exact, because the pixel centres are symmetric. */
export function mirrorPanorama(p) {
    const out = new Float64Array(p.data.length);
    for (let r = 0; r < p.height; r++) for (let c = 0; c < p.width; c++) out[r * p.width + c] = p.data[r * p.width + (p.width - 1 - c)];
    return makePanorama(p.width, p.height, out);
}
/** The file tools/flyEyeMitsuba.py writes (after gunzip): "FEP1", width u32, height u32, scale f32, then width x height u16; value = u16 / 65535 x scale. */
export function parsePanorama(buf) {
    const b = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
    if (b.length < 16 || b.toString("latin1", 0, 4) !== "FEP1") throw new Error("parsePanorama: not a FEP1 file");
    const W = b.readUInt32LE(4), H = b.readUInt32LE(8), scale = b.readFloatLE(12);
    if (b.length !== 16 + 2 * W * H) throw new Error("parsePanorama: " + b.length + " bytes for " + W + " x " + H + " (wanted " + (16 + 2 * W * H) + ")");
    const data = new Float32Array(W * H);
    for (let k = 0; k < W * H; k++) data[k] = (b.readUInt16LE(16 + 2 * k) / 65535) * scale;
    return makePanorama(W, H, data);
}

const TABLES = new WeakMap();
function tables(p) {
    let t = TABLES.get(p);
    if (t) return t;
    const { width: W, height: H } = p, cosAz = new Float64Array(W), sinAz = new Float64Array(W), cosEl = new Float64Array(H), sinEl = new Float64Array(H), dOm = new Float64Array(H);
    for (let c = 0; c < W; c++) { const a = (-180 + (c + 0.5) * 360 / W) * DEG; cosAz[c] = Math.cos(a); sinAz[c] = Math.sin(a); }
    for (let r = 0; r < H; r++) {
        const e = (90 - (r + 0.5) * 180 / H) * DEG; cosEl[r] = Math.cos(e); sinEl[r] = Math.sin(e);
        dOm[r] = (TWO_PI / W) * (Math.sin((90 - r * 180 / H) * DEG) - Math.sin((90 - (r + 1) * 180 / H) * DEG));   // one pixel's solid angle, exact
    }
    t = { cosAz, sinAz, cosEl, sinEl, dOm }; TABLES.set(p, t); return t;
}
/** One pixel's solid angle in row r, in steradians (exact: the rows sum, times the width, to 4 pi). */
export const pixelSolidAngle = (p, r) => tables(p).dOm[r];
/** The pixel containing a direction (nearest, no interpolation): the cone narrowed to nothing. */
export function pixelAt(p, d) {
    const { az, el } = azelOf(d);
    let c = Math.floor(((az + 180) / 360) * p.width), r = Math.floor(((90 - el) / 180) * p.height);
    c = ((c % p.width) + p.width) % p.width; r = Math.min(p.height - 1, Math.max(0, r));
    return { c, r, value: p.data[r * p.width + c] };
}

// ---- the gather -------------------------------------------------------------------------------------------------------------------------------

/** The cone average at every axis (a flat Float64Array of unit vectors). Returns { values, pixels, weight }: per axis, the cone average, how many pixels it
 *  took and the sum of their weights (w dOmega). A value is NaN if the cone holds no pixel centre. */
export function gatherDetail(p, axes, { fwhmDeg = EYE.fwhmDeg, cutFwhm = EYE.cutFwhm } = {}) {
    if (!(fwhmDeg > 0) || !(cutFwhm > 0)) throw new Error("gather: fwhm and cut must be positive");
    const n = axes.length / 3, { width: W, height: H, data } = p, T = tables(p), K = (4 * Math.LN2) / ((fwhmDeg * DEG) ** 2);
    const thMax = cutFwhm * fwhmDeg * DEG, cosMax = Math.cos(thMax), dEl = 180 / H, dAz = 360 / W;
    const values = new Float64Array(n), pixels = new Int32Array(n), weight = new Float64Array(n);
    for (let k = 0; k < n; k++) {
        const ax = axes[3 * k], ay = axes[3 * k + 1], az = axes[3 * k + 2], el = Math.asin(clamp1(az));
        const polar = Math.abs(el) + thMax >= Math.PI / 2;
        const rTop = Math.max(0, Math.floor((90 - (el + thMax) / DEG) / dEl)), rBot = Math.min(H - 1, Math.ceil((90 - (el - thMax) / DEG) / dEl));
        let c0 = 0, nc = W;
        if (!polar) {
            const lam = Math.atan2(-ay, ax) / DEG, half = Math.asin(Math.sin(thMax) / Math.cos(el)) / DEG;
            c0 = Math.floor((lam - half + 180) / dAz) - 1; nc = Math.min(W, Math.ceil((2 * half) / dAz) + 3);
        }
        let sw = 0, sl = 0, np = 0;
        for (let r = rTop; r <= rBot; r++) {
            const ce = T.cosEl[r], se = T.sinEl[r], dO = T.dOm[r], base = r * W;
            for (let q = 0; q < nc; q++) {
                const c = (((c0 + q) % W) + W) % W, dt = ce * (ax * T.cosAz[c] - ay * T.sinAz[c]) + az * se;
                if (dt < cosMax) continue;
                const th = Math.acos(dt > 1 ? 1 : dt), w = Math.exp(-K * th * th) * dO;
                sw += w; sl += w * data[base + c]; np++;
            }
        }
        values[k] = sw > 0 ? sl / sw : NaN; pixels[k] = np; weight[k] = sw;
    }
    return { values, pixels, weight };
}
export const gather = (p, axes, opts) => gatherDetail(p, axes, opts).values;
/** The response of every cell of an eye. */
export const eyeView = (p, eye, opts) => gather(p, eye.dirs, opts);

// ---- the picture -------------------------------------------------------------------------------------------------------------------------------

const hex2 = (v) => { const s = Math.max(0, Math.min(255, Math.round(v))).toString(16); return s.length < 2 ? "0" + s : s; };
/** An SVG (ASCII) of an eye: one hexagon per cell at its picture position, shaded by value (linear radiance lo..hi, shown with a 1/2.2 gamma so dark cells
 *  stay visible). The picture is the world as seen from the fly: right is right, up is up, for both eyes. */
export function eyeSvg(eye, values, { scale = 5, lo = 0, hi = null, pitchDeg = null, title = "", gamma = 2.2, stroke = "none" } = {}) {
    if (values.length !== eye.n) throw new Error("eyeSvg: " + values.length + " values for " + eye.n + " cells");
    const d = pitchDeg || eye.pitchDeg || 5, rc = (d / SQ3) * scale, top = hi === null ? Math.max(...values) : hi;
    let R = 0; for (let k = 0; k < eye.n; k++) R = Math.max(R, Math.hypot(eye.plane[2 * k], eye.plane[2 * k + 1]));
    const half = Math.ceil((R + d) * scale), size = 2 * half, out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="' + -half + " " + -half + " " + size + " " + size + '">');
    if (title) out.push("<title>" + String(title).replace(/[^\x20-\x7e]/g, "?").replace(/[<>&]/g, "_") + "</title>");
    out.push('<rect x="' + -half + '" y="' + -half + '" width="' + size + '" height="' + size + '" fill="#101010"/>');
    for (let k = 0; k < eye.n; k++) {
        const t = top > lo ? Math.max(0, Math.min(1, (values[k] - lo) / (top - lo))) : 0, g = hex2(255 * Math.pow(t, 1 / gamma));
        const cx = eye.plane[2 * k] * scale, cy = -eye.plane[2 * k + 1] * scale, pts = [];
        for (let s = 0; s < 6; s++) { const a = (30 + 60 * s) * DEG; pts.push((cx + rc * Math.cos(a)).toFixed(2) + "," + (cy - rc * Math.sin(a)).toFixed(2)); }
        out.push('<polygon points="' + pts.join(" ") + '" fill="#' + g + g + g + '" stroke="' + stroke + '"/>');
    }
    out.push("</svg>");
    return out.join("\n");
}
