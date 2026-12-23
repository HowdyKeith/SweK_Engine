// WebGLEngine/render/rainbow.mjs -- a rainbow from published optics: where it is, how bright, and in which colours
//
// REGISTERED in docs/rainbow.md section 1. Written from the papers; nothing is taken from diluuuu10/Rainbow3D, which has no licence. The exact answer it is graded against is in tools/ship/rainbow-selfcheck.mjs.
//
// WATER    IAPWS R9-97, equation 1 and Table 1 (Schiebener et al. 1990). The fourth wavelength term is a4 DIVIDED by the wavelength squared.
// ANGLES   Descartes: cos^2 i = (n^2 - 1) / (k(k + 2)), D = 2(i - r) + k(pi - 2r), for k inside reflections.
// LIGHT    for each k two rays leave at the same angle. Chester, Friedman and Ursell (1957) join them across the bow with one Airy function:
//              pi [ (a1 + a2)^2 z^(1/2) Ai(-z)^2 + (a1 - a2)^2 z^(-1/2) Ai'(-z)^2 ],   z = (3/4 phase difference)^(2/3)
//          with a1, a2 the rays' SIGNED amplitudes (Fresnel, each polarisation). Far from the bow it is the two rays interfering; at the bow it is finite. Past the bow (the dark side) z goes on in a straight line.
// DROPS    the size enters only as q = x^(2/3) in front of z, so a band of sizes is averaged EXACTLY by the antiderivatives of Ai^2 and Ai'^2: no sampling of sizes, so no false extra bows from too few of them.
// COLOUR   Wyman, Sloan and Shirley 2013, Listing 1, to linear sRGB; divided by the sun's own colour, so an even grey comes out grey.
// LEFT OUT k = 0, diffraction, k >= 3, light scattered twice, and the flattening of drops above about 1 mm.
//
// Angles are radians from the sun's forward direction unless a name says `Anti` (degrees from the point opposite the sun, where a rainbow is measured). Pure; one import, the sun's spectrum.
import { planckRadiance } from "./fireColour.mjs";

const RAD = Math.PI / 180;
export const SUN_RADIUS_DEG = 0.265, SUN_KELVIN = 5778, MP_N0 = 8000;
export const IAPWS = Object.freeze({ a: Object.freeze([0.244257733, 9.74634476e-3, -3.73234996e-3, 2.68678472e-4, 1.58920570e-3, 2.45934259e-3, 0.900704920, -1.66626219e-2]), uv: 0.2292020, ir: 5.432937, um: 0.589, rho: 1000, T: 273.15 });

/** Refractive index of water: wavelength in micrometres, degrees C, kg per m^3. */
export function waterIndex(um, tC = 20, rho = 998.2) {
    const { a, uv, ir } = IAPWS, d = rho / IAPWS.rho, T = (tC + 273.15) / IAPWS.T, l2 = (um / IAPWS.um) ** 2;
    const L = d * (a[0] + a[1] * d + a[2] * T + a[3] * l2 * T + a[4] / l2 + a[5] / (l2 - uv * uv) + a[6] / (l2 - ir * ir) + a[7] * d * d);
    return Math.sqrt((1 + 2 * L) / (1 - L));
}

/** The bow ray of k inside reflections: incidence, refraction, total turn D, and the bow's radius about the antisolar point in degrees. */
export function bowRay(n, k) {
    const i = Math.acos(Math.sqrt((n * n - 1) / (k * (k + 2)))), r = Math.asin(Math.sin(i) / n), D = 2 * (i - r) + k * (Math.PI - 2 * r);
    return { i, r, D, anti: Math.abs(D - Math.PI) / RAD };
}

const AI0 = 0.355028053887817239, AIP0 = -0.258819403792806798;
/** Ai(x) and Ai'(x): the Maclaurin series inside |x| < 6, the asymptotic forms outside (DLMF 9.4, 9.7). */
export function airy(x) {
    if (Math.abs(x) < 6) {
        const x3 = x * x * x; let f = 1, g = x, fp = 0, gp = 1, tf = 1, tg = x;
        for (let k = 1; k < 60; k++) {
            tf *= x3 / ((3 * k - 1) * (3 * k)); tg *= x3 / ((3 * k) * (3 * k + 1));
            f += tf; g += tg;
            if (x !== 0) { fp += 3 * k * tf / x; gp += (3 * k + 1) * tg / x; }
            if (Math.abs(tf) + Math.abs(tg) < 1e-18) break;
        }
        return { ai: AI0 * f + AIP0 * g, aip: AI0 * fp + AIP0 * gp };
    }
    const z = Math.abs(x), xi = 2 / 3 * z * Math.sqrt(z), q = Math.sqrt(Math.sqrt(z)), u = [1], v = [1];
    for (let k = 1; k < 14; k++) { u[k] = u[k - 1] * (6 * k - 5) * (6 * k - 3) * (6 * k - 1) / (216 * k * (2 * k - 1)); v[k] = -u[k] * (6 * k + 1) / (6 * k - 1); }
    if (x > 0) {
        let a = 0, b = 0, p = 1;
        for (let k = 0; k < 14; k++) { a += p * u[k]; b += p * v[k]; p *= -1 / xi; }
        const e = Math.exp(-xi) / (2 * Math.sqrt(Math.PI));
        return { ai: e * a / q, aip: -e * b * q };
    }
    let ue = 0, uo = 0, ve = 0, vo = 0, p = 1;
    for (let k = 0; k < 14; k += 2) { ue += p * u[k]; ve += p * v[k]; uo += p * u[k + 1] / xi; vo += p * v[k + 1] / xi; p *= -1 / (xi * xi); }
    const c = Math.cos(xi - Math.PI / 4), s = Math.sin(xi - Math.PI / 4), w = 1 / Math.sqrt(Math.PI);
    return { ai: w / q * (c * ue + s * uo), aip: w * q * (s * ve - c * vo) };
}

/** One ray of incidence i: its turn, its two signed amplitudes over r, and its phase over x (van de Hulst's, already at the outgoing direction). */
function ray(n, k, i) {
    const si = Math.sin(i), r = Math.asin(si / n), ci = Math.cos(i), cr = Math.cos(r), D = 2 * (i - r) + k * (Math.PI - 2 * r), dD = 2 - 2 * (k + 1) * ci / (n * cr);
    const rs = (n * cr - ci) / (n * cr + ci), rp = (cr - n * ci) / (cr + n * ci), geo = Math.sqrt(si * ci / Math.max(1e-300, Math.abs(Math.sin(D) * dD)));
    return { D, s: geo * (1 - rs * rs) * rs ** k, p: geo * (1 - rp * rp) * rp ** k, phase: 2 * (ci - (k + 1) * n * cr) };
}
/** The incidence between lo and hi whose turn is D (the turn is monotone there). */
function solve(n, k, D, lo, hi) {
    const up = ray(n, k, hi).D > ray(n, k, lo).D;
    for (let s = 0; s < 60; s++) { const m = (lo + hi) / 2; if ((ray(n, k, m).D < D) === up) lo = m; else hi = m; }
    return (lo + hi) / 2;
}

/**
 * Everything about k that does not depend on the drop's size, at each angle: Z (z without the size), P and M (what multiplies Ai^2 and Ai'^2, both polarisations averaged) and S (the light of a ray that
 * has no partner, past the grazing ray). `share` weighs the two polarisations (across and along the plane of the ray). For a drop of size x, with q = x^(2/3): light = pi (sqrt(q) P Ai(-qZ)^2 + M / sqrt(q) Ai'(-qZ)^2) + S.
 */
export function bowTerms(n, k, thetas, share = [0.5, 0.5]) {
    const bow = bowRay(n, k), Dof = (t) => k === 1 ? t : 2 * Math.PI - t, end = ray(n, k, Math.PI / 2 - 1e-9).D, N = thetas.length;
    const out = { Z: new Float64Array(N), P: new Float64Array(N), M: new Float64Array(N), S: new Float64Array(N) };
    const at = (D) => {
        const a = ray(n, k, solve(n, k, D, 1e-9, bow.i));
        if (D >= end) return { Z: 0, P: 0, M: 0, S: share[0] * a.s * a.s + share[1] * a.p * a.p };
        const b = ray(n, k, solve(n, k, D, bow.i, Math.PI / 2 - 1e-9)), Z = (0.75 * Math.abs(a.phase - b.phase)) ** (2 / 3), h = Math.sqrt(Z);
        return { Z, P: h * (share[0] * (a.s + b.s) ** 2 + share[1] * (a.p + b.p) ** 2), M: (share[0] * (a.s - b.s) ** 2 + share[1] * (a.p - b.p) ** 2) / h, S: 0 };
    };
    const EDGE = 2e-4, rim = at(bow.D + EDGE), slope = rim.Z / EDGE;                          // the bow itself: read a hair inside, where two rays are still told apart
    for (let j = 0; j < N; j++) {
        const over = Dof(thetas[j]) - bow.D, v = over > EDGE ? at(bow.D + over) : { Z: slope * over, P: rim.P, M: rim.M, S: 0 };
        out.Z[j] = v.Z; out.P[j] = v.P; out.M[j] = v.M; out.S[j] = v.S;
    }
    return out;
}
/** The light reflected off the outside of the drop. */
export function outsideTerm(n, theta) {
    const i = (Math.PI - theta) / 2, r = Math.asin(Math.sin(i) / n), ci = Math.cos(i), cr = Math.cos(r), rs = (n * cr - ci) / (n * cr + ci), rp = (cr - n * ci) / (cr + n * ci);
    return (rs * rs + rp * rp) / 8;
}

/** Ai^2 and Ai'^2 at -z, averaged for z from z1 to z2 (their antiderivatives are elementary: x Ai^2 - Ai'^2, and (2 Ai Ai' + x Ai'^2 - x^2 Ai^2) / 3). */
function airyMean(z1, z2, A1, A2) {
    if (Math.abs(z2 - z1) < 0.02) return [(A1.ai * A1.ai + A2.ai * A2.ai) / 2, (A1.aip * A1.aip + A2.aip * A2.aip) / 2];
    const F = (x, A) => x * A.ai * A.ai - A.aip * A.aip, G = (x, A) => (2 * A.ai * A.aip + x * A.aip * A.aip - x * x * A.ai * A.ai) / 3, d = z2 - z1;
    return [(F(-z1, A1) - F(-z2, A2)) / d, (G(-z1, A1) - G(-z2, A2)) / d];
}
/** Light per steradian over r^2 at each angle, for one drop of size x (`terms` from bowTerms for k = 1 and 2). */
export function oneDrop(terms, n, thetas, x) {
    const q = x ** (2 / 3), h = Math.sqrt(q), out = new Float64Array(thetas.length);
    for (let j = 0; j < out.length; j++) {
        let s = outsideTerm(n, thetas[j]);
        for (const t of terms) { s += t.S[j]; if (t.P[j] || t.M[j]) { const A = airy(-q * t.Z[j]); s += Math.PI * (h * t.P[j] * A.ai * A.ai + t.M[j] / h * A.aip * A.aip); } }
        out[j] = s;
    }
    return out;
}

/** Marshall-Palmer drops at `rate` mm per hour, or a narrow bump ({ mean: radius mm, spread }): bands of radius (mm) with the drops' area in each, and the light lost per metre. */
export function dropBands({ rate = 5, mean = 0, spread = 0.05, bands = 48 } = {}) {
    const lam = 4.1 * rate ** -0.21, edges = new Float64Array(bands + 1), area = new Float64Array(bands), lo = mean ? mean * (1 - 4 * spread) : 0.02, hi = mean ? mean * (1 + 4 * spread) : 12 / lam / 2;
    for (let b = 0; b <= bands; b++) edges[b] = mean ? lo + (hi - lo) * b / bands : lo * (hi / lo) ** (b / bands);
    const count = (r) => mean ? Math.exp(-0.5 * ((r - mean) / (spread * mean)) ** 2) : MP_N0 * Math.exp(-lam * 2 * r) * 2;   // per m^3 per mm of RADIUS
    let sum = 0;
    for (let b = 0; b < bands; b++) {
        let s = 0; const w = (edges[b + 1] - edges[b]) / 8;
        for (let u = 0; u < 8; u++) { const r = edges[b] + (u + 0.5) * w; s += count(r) * Math.PI * r * r * w; }
        area[b] = s; sum += s;
    }
    return { edges, area, sum, perMetre: mean ? null : 2 * sum * 1e-6 };                      // mm^2 per m^3 -> per metre, twice the area (large drops)
}

const XYZ_RGB = [[3.2404542, -1.5371385, -0.4985314], [-0.9692660, 1.8760108, 0.0415560], [0.0556434, -0.2040259, 1.0572252]];
/** The eye's three curves at a wavelength in nm (Wyman, Sloan and Shirley 2013, Listing 1). */
export function eyeXYZ(nm) {
    const g = (c, a, b) => { const t = (nm - c) * (nm < c ? a : b); return Math.exp(-0.5 * t * t); };
    return [0.362 * g(442, 0.0624, 0.0374) + 1.056 * g(599.8, 0.0264, 0.0323) - 0.065 * g(501.1, 0.0490, 0.0382), 0.821 * g(568.8, 0.0213, 0.0247) + 0.286 * g(530.9, 0.0613, 0.0322), 1.217 * g(437, 0.0845, 0.0278) + 0.681 * g(459, 0.0385, 0.0725)];
}

/** Blur a list sampled every `stepDeg` by the sun's disc (its width at each distance from the centre is a chord). Ends are mirrored. */
export function sunBlur(v, stepDeg, radius = SUN_RADIUS_DEG) {
    const w = [], m = Math.ceil(radius / stepDeg), N = v.length, out = new Float64Array(N); let sum = 0;
    for (let c = -m; c <= m; c++) { let s = 0; for (let u = 0; u < 16; u++) { const d = (c - 0.5 + (u + 0.5) / 16) * stepDeg / radius; if (d * d < 1) s += Math.sqrt(1 - d * d); } w.push(s); sum += s; }
    for (let j = 0; j < N; j++) { let s = 0; for (let c = -m; c <= m; c++) { let i = j + c; if (i < 0) i = -1 - i; if (i >= N) i = 2 * N - 1 - i; s += w[c + m] * v[i]; } out[j] = s / sum; }
    return out;
}

/**
 * THE TABLE: for angles from the antisolar point (cell centres, 0 to `toAnti` degrees), the share of the light a metre-deep thin layer takes out of the sunbeam that goes to the eye, per steradian, in
 * linear red, green and blue against white sunlight; `Y` is its brightness. Multiply by 1 - exp(-depth x perMetre). Same input, same table.
 */
export function bowTable(o) { const w = bowTableSteps(o); let r = w.next(); while (!r.done) r = w.next(); return r.value; }
/** The same work in small pieces (a generator that pauses every 64 cells and returns the table), for a caller that has only a moment in each frame. */
export function* bowTableSteps({ rate = 5, mean = 0, spread = 0.05, tC = 10, toAnti = 80, cells = 1024, waves = 35, bands = 48 } = {}) {
    const step = toAnti / cells, thetas = Float64Array.from({ length: cells }, (_, j) => Math.PI - (j + 0.5) * step * RAD), d = dropBands({ rate, mean, spread, bands }), B = d.area.length;
    const rgb = [0, 1, 2].map(() => new Float64Array(cells)), Y = new Float64Array(cells), white = [0, 0, 0]; let whiteY = 0;
    const Aold = Array.from({ length: B + 1 }), dl = 340 / waves;
    for (let l = 0; l < waves; l++) {
        const nm = 380 + (l + 0.5) * dl, n = waterIndex(nm / 1000, tC, 999.7), sun = planckRadiance(nm * 1e-9, SUN_KELVIN), e = eyeXYZ(nm).map((v) => v * sun), c = XYZ_RGB.map((m) => m[0] * e[0] + m[1] * e[1] + m[2] * e[2]);
        for (let i = 0; i < 3; i++) white[i] += c[i]; whiteY += e[1];
        const terms = [1, 2].map((k) => bowTerms(n, k, thetas)), q = Array.from(d.edges, (r) => (2 * Math.PI * r / (nm * 1e-6)) ** (2 / 3));
        for (let j = 0; j < cells; j++) {
            if (j % 64 === 0) yield;
            let s = d.sum * outsideTerm(n, thetas[j]);
            for (const t of terms) {
                s += d.sum * t.S[j];
                if (!t.P[j] && !t.M[j]) continue;
                for (let b = 0; b <= B; b++) Aold[b] = airy(-q[b] * t.Z[j]);
                for (let b = 0; b < B; b++) {
                    const h = Math.sqrt((q[b] + q[b + 1]) / 2), [a, p] = airyMean(q[b] * t.Z[j], q[b + 1] * t.Z[j], Aold[b], Aold[b + 1]);
                    s += d.area[b] * Math.PI * (h * t.P[j] * a + t.M[j] / h * p);
                }
            }
            s /= d.sum * 2 * Math.PI;                                                         // light over r^2, over the drop's extinction 2 pi r^2
            for (let i = 0; i < 3; i++) rgb[i][j] += c[i] * s; Y[j] += e[1] * s;
        }
    }
    const [R, G, Bl] = rgb.map((v, i) => sunBlur(v.map((x) => x / white[i]), step));
    return { rate, mean, spread, toAnti, cells, step, perMetre: d.perMetre, R, G, B: Bl, Y: sunBlur(Y.map((x) => x / whiteY), step), anti: Float64Array.from({ length: cells }, (_, j) => (j + 0.5) * step) };
}

/** How much of the sunbeam a stretch of rain takes out: `metres` of Marshall-Palmer rain at `rate`. */
export const rainShare = (rate, metres) => 1 - Math.exp(-dropBands({ rate }).perMetre * metres);

/** The peaks and the dark band of a table's brightness: { first, second, dark, extras } -- extras are further maxima INSIDE the primary that stand `rise` above the dip before them. */
export function readBow(t, rise = 0.01) {
    const at = (lo, hi, best) => { let w = -1; for (let j = 0; j < t.cells; j++) if (t.anti[j] >= lo && t.anti[j] <= hi && (w < 0 || best(t.Y[j], t.Y[w]))) w = j; return w; };
    const up = (a, b) => a > b, first = at(38, 44, up), second = at(48, 60, up), dark = at(t.anti[first], t.anti[second], (a, b) => a < b), extras = [];
    let dip = t.Y[first], top = -Infinity, topAt = -1;
    for (let j = first - 1; j >= 0 && t.anti[j] > 25; j--) {
        if (topAt < 0) { if (t.Y[j] < dip) dip = t.Y[j]; else if (t.Y[j] > dip * (1 + rise)) { top = t.Y[j]; topAt = j; } }
        else if (t.Y[j] > top) { top = t.Y[j]; topAt = j; }
        else if (t.Y[j] < top / (1 + rise)) { extras.push(t.anti[topAt]); dip = t.Y[j]; topAt = -1; }
    }
    return { first: { anti: t.anti[first], Y: t.Y[first] }, second: { anti: t.anti[second], Y: t.Y[second] }, dark: { anti: t.anti[dark], Y: t.Y[dark] }, extras };
}

/** Clear sky opposite a low sun, over the sunlight on the ground (green): 0.02 to 0.06 from render/atmosphere.mjs with the sun 10 to 30 degrees up; the gate works the range out again. */
export const SKY_OVER_SUN = 0.04;
const bright = (c) => 0.2126 * Math.max(0, c[0]) ** 2.2 + 0.7152 * Math.max(0, c[1]) ** 2.2 + 0.0722 * Math.max(0, c[2]) ** 2.2;
/** What the table is multiplied by to sit beside a sky of these screen colours: the sunlight that goes with such a sky, times the share the rain takes out of it. 0 once the sun is down. */
export function bowGain({ rate = 5, metres = 1000, sunDir, horizon, zenith, share = rainShare(rate, metres) }) {
    const up = Math.max(0, Math.min(1, (sunDir[1] + 0.01) / 0.06)), mid = [0, 1, 2].map((i) => (horizon[i] + zenith[i]) / 2);
    return bright(mid) / SKY_OVER_SUN * share * up * up * (3 - 2 * up);
}
/** The table fades to nothing over its last 15 degrees, where there is no bow: a tidy edge, not physics. */
export const edgeFade = (anti, toAnti) => { const u = Math.max(0, Math.min(1, (toAnti - anti) / 15)); return u * u * (3 - 2 * u); };
/** A screen colour with the bow's light added, in linear light: the shader's sum, for the gate. */
export const withBow = (col, add, gain, sun = [1, 1, 1]) => col.map((c, i) => Math.max(0, Math.max(0, c) ** 2.2 + gain * sun[i] * add[i]) ** (1 / 2.2));
/** RGBA floats for a one-row texture. */
export const bowTexels = (t) => Float32Array.from({ length: t.cells * 4 }, (_, i) => i % 4 === 3 ? 1 : [t.R, t.G, t.B][i % 4][i >> 2]);

// NO BACKTICKS in here. sky_bow: the light to add, by the angle from the point opposite the sun (2 asin of half the chord keeps its digits near that point, where acos loses them).
export const BOW_GLSL = `
uniform sampler2D uBow;
uniform float uBowGain;         // 0 = no rainbow: nothing below runs
uniform float uBowTo;           // degrees the table covers
vec3 sky_bow(vec3 ray, vec3 sunDir) {
    float anti = degrees(2.0 * asin(clamp(length(ray + sunDir) * 0.5, 0.0, 1.0)));
    if (anti >= uBowTo) return vec3(0.0);
    return texture(uBow, vec2(anti / uBowTo, 0.5)).rgb * smoothstep(0.0, 15.0, uBowTo - anti);
}
vec3 sky_with_bow(vec3 col, vec3 ray, vec3 sunDir, vec3 sunColor) {
    vec3 lin = pow(max(col, vec3(0.0)), vec3(2.2)) + uBowGain * sunColor * sky_bow(ray, sunDir);
    return pow(max(lin, vec3(0.0)), vec3(1.0 / 2.2));
}
`;
