#!/usr/bin/env node
// WebGLEngine/tools/ship/rainbow-selfcheck.mjs -- Round RB, the optics: render/rainbow.mjs graded by exact Mie scattering (the judge below)
//
// REGISTERED in docs/rainbow.md section 1.2 (RB1 to RB9; the drawing is rainbowRun-selfcheck.mjs). The registered rows print HELD or MISSED against bounds that are not moved; what is asserted is that each still
// reads as it was read on 2026-12-23. The judge is itself checked against an outside implementation (miepython 3.4.0, its numbers written below) and against its own integral.
//
// SABOTAGES (2026-12-23, 28, each in a copy, restored and compared by checksum; all red):
//   P1 a4 times the wavelength squared: RB1      P2 the wrong bow ray: RB2      P4 the phase without the path in the water: RB3      P6 the dark side flat: the mixture rows      P7 Airy's slope beyond -6: the Airy row
//   P8 bands read at their edges: RB7, false extra bows      P9 drops without their area, P13 extinction once: the closed form      P10 a small sun: the blur row      P11 red and blue exchanged: the order row
//   P12 no outside reflection: its own row      P14 a bow after sunset: the brightness row      P15 the switch ignored: the switch row      P16 the judge started too near its turning point, P17 its series
//   exchanged: the outside implementation's numbers      P19 colours not over the sun's: the tint row      P20 the sky's share: the atmosphere row      P21 the camera mirrored: the camera row
//   P22 window.weather replaced again: the last row
//   (P23 to P28 with the default changed to on, the same day:) P23 off by default: the default row      P24 the whole table in one frame, P25 an unfinished table shown, P26 one pause a wavelength, P27 the wrong rain,
//   P28 the slice fixed at 2 ms: the two rows on the first table
//   P3 amplitudes without signs, P5 the slope term dropped, P18 the lone ray dropped: 0 RED at first; section 3b was written for them, and they are red on it
//
// Run: node tools/ship/rainbow-selfcheck.mjs
"use strict";
import fs from "node:fs";
import { waterIndex, bowRay, airy, bowTerms, oneDrop, sunBlur, bowTable, bowTableSteps, readBow, dropBands, rainShare, outsideTerm, eyeXYZ, bowGain, withBow, bowTexels, edgeFade, SKY_OVER_SUN } from "../../render/rainbow.mjs";
import { singleScattering, buildTransmittanceLUT, transmittance, EARTH } from "../../render/atmosphere.mjs";
import { gameRainbow, viewProj, pixelRay, sunBehind } from "../../render/rainbowScene.js";

// ---- THE JUDGE: exact scattering of a plane wave by one clear sphere (Mie 1908; the recurrences of Bohren and Huffman 1983, chapter 4). Written apart from render/rainbow.mjs: it knows nothing of rays, bows
// or Airy functions. The index is real (no absorption). The work is terms x angles; a drop 0.5 mm across needs about 3,500 terms.
/** The series coefficients for size x = 2 pi r / wavelength and index m. a and b start at order 1. */
function mieCoefficients(x, m) {
    const N = Math.ceil(x + 4.05 * Math.cbrt(x) + 2), mx = m * x, start = Math.ceil(Math.max(N, mx) + 8 * Math.cbrt(mx)) + 16;   // the textbook's + 15 is too close to the turning point for a clear drop of this size: Q was 0.003 off at x = 1000
    const D = new Float64Array(start + 1);                                                   // log-derivative of psi at mx, downwards (stable that way only)
    for (let n = start; n > 0; n--) D[n - 1] = n / mx - 1 / (D[n] + n / mx);
    const ar = new Float64Array(N + 1), ai = new Float64Array(N + 1), br = new Float64Array(N + 1), bi = new Float64Array(N + 1);
    let psi0 = Math.cos(x), psi1 = Math.sin(x), chi0 = -Math.sin(x), chi1 = Math.cos(x);
    for (let n = 1; n <= N; n++) {
        const psi = (2 * n - 1) * psi1 / x - psi0, chi = (2 * n - 1) * chi1 / x - chi0;
        // xi = psi - i chi, so a = P / (P - i Q) = P (P + i Q) / (P^2 + Q^2)
        const one = (c, re, im) => { const P = c * psi - psi1, Q = c * chi - chi1, d = P * P + Q * Q; re[n] = P * P / d; im[n] = P * Q / d; };
        one(D[n] / m + n / x, ar, ai); one(D[n] * m + n / x, br, bi);
        psi0 = psi1; psi1 = psi; chi0 = chi1; chi1 = chi;
    }
    return { N, x, m, ar, ai, br, bi };
}

/** Scattered over geometric area (equal to extinction over area here, since nothing is absorbed). */
function mieQ(c) {
    let s = 0;
    for (let n = 1; n <= c.N; n++) s += (2 * n + 1) * (c.ar[n] + c.br[n]);
    return 2 * s / (c.x * c.x);
}

/** Light, unpolarised unless `share` weighs the two polarisations otherwise, per steradian over r^2, (|S1|^2 + |S2|^2) / (2 x^2), at each angle from the forward direction (radians). */
function mieIntensity(c, thetas, share = [0.5, 0.5]) {
    const out = new Float64Array(thetas.length), { N, ar, ai, br, bi, x } = c;
    for (let j = 0; j < thetas.length; j++) {
        const mu = Math.cos(thetas[j]);
        let p0 = 0, p1 = 1, s1r = 0, s1i = 0, s2r = 0, s2i = 0;
        for (let n = 1; n <= N; n++) {
            const t = n * mu * p1 - (n + 1) * p0, f = (2 * n + 1) / (n * (n + 1));
            s1r += f * (ar[n] * p1 + br[n] * t); s1i += f * (ai[n] * p1 + bi[n] * t);
            s2r += f * (ar[n] * t + br[n] * p1); s2i += f * (ai[n] * t + bi[n] * p1);
            const p2 = ((2 * n + 1) * mu * p1 - (n + 1) * p0) / n; p0 = p1; p1 = p2;
        }
        out[j] = (share[0] * (s1r * s1r + s1i * s1i) + share[1] * (s2r * s2r + s2i * s2i)) / (x * x);
    }
    return out;
}
// ---- end of the judge

let n = 0, fails = 0;
const RAD = Math.PI / 180, ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const row = (id, held, was, detail) => ok(`${id} reads as registered-and-read (${was ? "HELD" : "MISSED"})`, held === was, `${held ? "HELD" : "MISSED"}: ${detail}`);
const near = (a, b, e) => Math.abs(a - b) <= e, pct = (v) => (100 * v).toFixed(1) + " %";

console.log("\n1. the judge: exact scattering by one sphere");
const REF = [[5.213, 1.55, 3.1049959150801865, [70.91692892152237, 2.455486183229068, 0.13342181461333041, 0.7070883293361291, 0.8340568931975952, 2.1890643892463615]], [100, 1.33, 2.1010895537302336, [86.00888340641728, 0.32667406521782266, 0.037301166837032454, 0.3300273263393351, 0.5225786699690862, 0.2096875878566991]],
    [1000, 1.333, 2.0228114332203835, [33.06009329164719, 0.7086105101784449, 0.14813717849532096, 0.9938310211301211, 1.1597534395296845, 0.2790330189253054]], [3490.7, 1.3435, 2.010321130703603, [18.020605960914793, 0.4749477845357042, 0.022087398021969313, 0.018803762409258802, 1.3956939793919318, 0.06874770855757038]]];
for (const [x, m, q, i] of REF) {
    const c = mieCoefficients(x, m), v = mieIntensity(c, [5, 60, 128.7, 138.2, 139.5, 170].map((d) => d * RAD)), worst = Math.max(...i.map((w, j) => Math.abs(4 * v[j] / w - 1)));   // the outside code counts amplitudes twice as large
    ok(`size ${x}: total and six angles as the outside implementation has them`, near(mieQ(c), q, 1e-9) && worst < 1e-8, `total ${mieQ(c).toFixed(6)}, worst angle ${worst.toExponential(1)}`);
}
{ const c = mieCoefficients(100, 1.33), N = 20000; let s = 0; const th = Float64Array.from({ length: N }, (_, i) => (i + 0.5) * Math.PI / N), v = mieIntensity(c, th); for (let i = 0; i < N; i++) s += v[i] * 2 * Math.sin(th[i]) * Math.PI / N; ok("the light over all angles adds up to the total", near(s, mieQ(c), 1e-4), `${s.toFixed(5)} against ${mieQ(c).toFixed(5)}`); }

console.log("\n2. the parts");
{
    const T3 = [[0.2265, 1.394527], [0.589, 1.334344], [1.01398, 1.326135]].map(([l, v]) => waterIndex(l, 0, 999.843) - v), hot = waterIndex(0.589, 100, 958.77) - 1.318725;
    row("RB1", T3.every((d) => Math.abs(d) <= 2e-6), true, `the release's Table 3 at 0 C, 0.1 MPa: off by ${T3.map((d) => d.toExponential(1)).join(", ")}`);
    ok("and at 100 C, 1 MPa (its density from general tables, so a wider line)", near(hot, 0, 1e-5), hot.toExponential(1));
    const g = [[1.3428, 1, 40.67], [1.3312, 1, 42.34], [1.3312, 2, 50.42], [1.3428, 2, 53.43]].map(([m, k, a]) => bowRay(m, k).anti - a);
    row("RB2", g.every((d) => Math.abs(d) <= 0.02), true, `against the review's hand values: ${g.map((d) => d.toFixed(3)).join(", ")} degrees`);
    let least = 9, at = 0; for (let i = 0.6; i < 1.5; i += 1e-5) { const D = 2 * (i - Math.asin(Math.sin(i) / 1.333)) + Math.PI - 2 * Math.asin(Math.sin(i) / 1.333); if (D < least) { least = D; at = i; } }
    ok("the bow ray is where the turn is least (searched, not derived)", near(at, bowRay(1.333, 1).i, 1e-4) && near(least, bowRay(1.333, 1).D, 1e-9));
    const A = [[0, 0.3550280538878172, -0.2588194037928068], [1, 0.1352924163128814, -0.1591474412967932], [-1, 0.5355608832923521, -0.0101605671166452], [5.9, 1.2747094509184485e-5, -3.148129711711276e-5], [6.1, 7.747731032448435e-6, -1.9440985375102972e-5], [-5.9, -0.2851227795551801, 0.5296285725630016], [-6.1, -0.3535116761209648, 0.1383639372527168], [-30, -0.08796818845684005, 1.2286206026374895]];
    const e = A.map(([x, a, b]) => { const v = airy(x); return Math.max(Math.abs(v.ai - a) / Math.max(1e-3, Math.abs(a)), Math.abs(v.aip - b) / Math.max(1e-3, Math.abs(b))); });
    ok("Airy's function and its slope at eight points, both sides of the join at 6 (DLMF, SciPy)", Math.max(...e) < 1e-7, `worst ${Math.max(...e).toExponential(1)}`);
    let k = 0, w = 0; for (let i = 0; i < 2000; i++) { const t = (i + 0.5) / 2000 * Math.PI; w += outsideTerm(1.333, t) * 2 * Math.PI * Math.sin(t) * Math.PI / 2000; } for (let i = 0; i < 4000; i++) { const b = (i + 0.5) / 4000, a = Math.asin(b), r = Math.asin(b / 1.333), rs = Math.sin(a - r) / Math.sin(a + r), rp = Math.tan(a - r) / Math.tan(a + r); k += (rs * rs + rp * rp) / 2 * 2 * Math.PI * b / 4000; }
    ok("the light off the outside adds up to what Fresnel reflects over the drop's face", near(w / k, 1, 2e-3), `${w.toFixed(4)} against ${k.toFixed(4)}`);
    const d = dropBands({ rate: 5, bands: 200 }), lam = 4.1 * 5 ** -0.21, want = 2 * 8000 * Math.PI / 4 * 2 / lam ** 3 * 1e-6;
    ok("the rain's extinction is the closed form, 2 x 8000 x (pi/4) x 2 / lambda^3", near(d.perMetre / want, 1, 0.01), `${(d.perMetre * 1000).toFixed(3)} against ${(want * 1000).toFixed(3)} per km`);
    ok("no rain takes nothing, deep rain takes everything", rainShare(5, 0) === 0 && rainShare(50, 1e6) > 0.999 && rainShare(5, 1000) > rainShare(1, 1000));
    let Y = 0; for (let l = 380; l < 720; l++) Y += eyeXYZ(l)[1]; ok("the eye's brightness curve peaks near 555 nm and has the standard area", near(Y, 106.9, 1.5) && eyeXYZ(555)[1] > 0.97 && eyeXYZ(555)[1] < 1.03, Y.toFixed(1));
    const flat = sunBlur(new Float64Array(400).fill(3), 0.02), spike = new Float64Array(401); spike[200] = 1; const sp = sunBlur(spike, 0.02); let sum = 0, wide = 0; for (let i = 0; i < 401; i++) { sum += sp[i]; if (sp[i] > 0) wide += 0.02; }
    ok("the sun's blur keeps a flat field and a spike's light, and is as wide as the sun", flat.every((v) => near(v, 3, 1e-9)) && near(sum, 1, 1e-9) && near(wide, 0.53, 0.05), `${wide.toFixed(2)} degrees`);
}

console.log("\n3. one drop size at a time, against the judge (after the sun's disc)");
const step = 0.01, anti = Float64Array.from({ length: 3000 }, (_, j) => 33 + (j + 0.5) * step), th = anti.map((a) => Math.PI - a * RAD);
const peak = (v, lo, hi, a = anti) => { let w = -1; for (let j = 0; j < v.length; j++) if (a[j] >= lo && a[j] <= hi && (w < 0 || v[j] > v[w])) w = j; return [a[w], v[w]]; };
{
    const at = {}; for (const r of [0.1, 0.25, 0.01]) for (const nm of [450, 650]) {
        const m = waterIndex(nm / 1000, 10, 999.7), x = 2 * Math.PI * r / (nm * 1e-6), f = sunBlur(oneDrop([1, 2].map((k) => bowTerms(m, k, th)), m, th, x), step), e = sunBlur(mieIntensity(mieCoefficients(x, m), th), step);
        const [a, b, c, d] = [peak(f, 34, 45), peak(e, 34, 45), peak(f, 48, 62), peak(e, 48, 62)];
        at[`${r}/${nm}`] = { off: a[0] - b[0], first: a[1] / b[1] - 1, second: c[1] / d[1] - 1 };
    }
    const big = Object.entries(at).filter(([k]) => !k.startsWith("0.01")), say = (f, g) => big.map(([k, v]) => `${k} ${g(v[f])}`).join(", ");
    row("RB3", big.every(([, v]) => Math.abs(v.off) <= 0.05), true, "main bow's place, degrees: " + say("off", (v) => v.toFixed(2)));
    row("RB4", big.every(([, v]) => Math.abs(v.first) <= 0.05), false, "main bow's height: " + say("first", pct));
    row("RB5", big.every(([, v]) => Math.abs(v.second) <= 0.10), false, "outer bow's height: " + say("second", pct));
    row("RB6", ["0.01/450", "0.01/650"].every((k) => Math.abs(at[k].first) > 0.10), true, `fog drops: ${pct(at["0.01/450"].first)}, ${pct(at["0.01/650"].first)}`);
    ok("GUARD: no worse than it was read: main bow within 7 %, outer within 23 %", big.every(([, v]) => Math.abs(v.first) < 0.07 && Math.abs(v.second) < 0.23));
}

console.log("\n3b. one polarisation at a time, inside the bow and near its centre (radius 0.25 mm; written after three sabotages went unseen)");
for (const nm of [450, 650]) {
    const m = waterIndex(nm / 1000, 10, 999.7), x = 2 * Math.PI * 0.25 / (nm * 1e-6), c = mieCoefficients(x, m), cmp = (lo, hi, share) => {
        const t = Float64Array.from({ length: Math.round((hi - lo) / step) }, (_, j) => Math.PI - (lo + (j + 0.5) * step) * RAD), one = [2 * share[0], 2 * share[1]], f = oneDrop([1, 2].map((k) => bowTerms(m, k, t, one)), m, t, x), e = mieIntensity(c, t, one);
        const F = sunBlur(f, step), G = sunBlur(e, step); let d = 0, q = 0, a = 0, b = 0; F.forEach((v, j) => { d += (v - G[j]) ** 2; q += G[j] ** 2; a += v; b += G[j]; }); return { rms: Math.sqrt(d / q), mean: a / b };
    };
    const across = cmp(30, 40.5, [0.5, 0]), along = cmp(30, 40.5, [0, 0.5]), centre = cmp(3, 13, [0.25, 0.25]);
    ok(`${nm} nm: the ripples inside the bow are the judge's, across (6 %) and along (10 %) the plane`, across.rms < 0.06 && along.rms < 0.10, `${pct(across.rms)}, ${pct(along.rms)}`);
    ok(`${nm} nm: the light near the centre, where only one ray is left, is the judge's within 10 %`, near(centre.mean, 1, 0.10), centre.mean.toFixed(3));
}

console.log("\n4. a real rain's mixture of drops, against the judge (650 nm, 5 mm/h, 110 sizes; written after the read)");
{
    const S = 0.05, a = [], windows = [[39.5, 43.5], [44.5, 46.5], [50, 54]]; for (const [lo, hi] of windows) for (let v = lo; v < hi; v += S) a.push(v);
    const t = Float64Array.from(a, (v) => Math.PI - v * RAD), m = waterIndex(0.65, 10, 999.7), terms = [1, 2].map((k) => bowTerms(m, k, t)), lam = 4.1 * 5 ** -0.21, E = new Float64Array(a.length), F = new Float64Array(a.length); let W = 0;
    for (let i = 0; i < 110; i++) { const r = 0.03 * (1.6 / 0.03) ** ((i + 0.5) / 110), w = Math.exp(-2 * lam * r) * r ** 3, x = 2 * Math.PI * r / 0.65e-3, e = mieIntensity(mieCoefficients(x, m), t), f = oneDrop(terms, m, t, x); for (let j = 0; j < t.length; j++) { E[j] += w * e[j]; F[j] += w * f[j]; } W += w; }
    const cut = windows.map(([lo, hi]) => { const id = a.map((v, j) => j).filter((j) => a[j] >= lo - 1e-9 && a[j] < hi - 1e-9), g = (V) => sunBlur(Float64Array.from(id, (j) => V[j] / W), S); return [g(E), g(F)]; }), top = (v) => Math.max(...v), low = (v) => v.reduce((x, y) => x + y) / v.length;
    const main = top(cut[0][1]) / top(cut[0][0]) - 1, outer = top(cut[2][1]) / top(cut[2][0]) - 1, dark = low(cut[1][1]) / low(cut[1][0]) - 1, ratio = (top(cut[2][0]) - low(cut[1][0])) / (top(cut[0][0]) - low(cut[1][0]));
    ok("the main bow is within 2 %", Math.abs(main) < 0.02, pct(main)); ok("the outer bow is within 8 %, on the low side", outer < 0 && outer > -0.08, pct(outer)); ok("the dark band is within 16 %, on the low side", dark < 0 && dark > -0.16, pct(dark));
    ok("the judge too puts the outer bow at about a seventh of the main one", ratio > 0.12 && ratio < 0.17, ratio.toFixed(3));
}

console.log("\n5. the table the picture is made from");
const T5 = bowTable({ rate: 5 }), B5 = readBow(T5);
{
    const rates = [0.1, 0.5, 2, 10, 50].map((rate) => readBow(bowTable({ rate, cells: 512, waves: 18 })).extras.length).concat(B5.extras.length), narrow = readBow(bowTable({ mean: 0.25, spread: 0.05 })), ratio = (B5.second.Y - B5.dark.Y) / (B5.first.Y - B5.dark.Y);
    row("RB7", rates.every((v) => v === 0), true, `extra inner bows with real rain, 0.1 to 50 mm/h: ${rates.join(", ")}`);
    row("RB8", narrow.extras.length >= 1, true, `drops all one size: ${narrow.extras.length} extra bows, the first at ${narrow.extras[0]?.toFixed(1)} degrees`);
    row("RB9", ratio >= 0.30 && ratio <= 0.55, false, `the outer bow's peak over the main one's: ${ratio.toFixed(3)}`);
    const where = (c, lo, hi) => peak(c, lo, hi, T5.anti)[0], main = ["R", "G", "B"].map((c) => where(T5[c], 38, 44)), outer = ["R", "G", "B"].map((c) => where(T5[c], 48, 58));
    ok("red is outside in the main bow and inside in the outer one", main[0] > main[1] && main[1] > main[2] && outer[0] < outer[1] && outer[1] < outer[2], `${main.map((v) => v.toFixed(1)).join(" > ")}; ${outer.map((v) => v.toFixed(1)).join(" < ")}`);
    const lum = (lo, hi) => { let s = 0, k = 0; T5.anti.forEach((a, j) => { if (a > lo && a < hi) { s += T5.Y[j]; k++; } }); return s / k; };
    ok("inside the main bow is brighter than beyond the outer one, and both than the dark band", lum(25, 38) > lum(56, 64) && lum(56, 64) > lum(44.5, 47), `${lum(25, 38).toFixed(4)}, ${lum(56, 64).toFixed(4)}, ${lum(44.5, 47).toFixed(4)}`);
    const tint = (deg) => { const j = Math.round(deg / T5.step); return T5.B[j] / T5.R[j]; }; ok("the light inside is a little blue and whitens only near the centre, as the judge has it (blue over red 1.14, 1.13, 1.14 and 1.03; two guesses of mine were wrong first)", [36, 30, 20].every((d) => tint(d) > 1.08 && tint(d) < 1.24) && tint(8) < 1.10 && tint(8) > 0.95, [36, 30, 20, 8].map((d) => `${d}: ${tint(d).toFixed(3)}`).join(", "));
    const again = bowTable({ rate: 5 }); ok("the same rain gives the same table", again.R.every((v, j) => v === T5.R[j]));
    const fine = bowTable({ rate: 5, waves: 70, bands: 96 }); let w = 0; for (let j = 0; j < T5.cells; j++) for (const k of ["R", "G", "B"]) w = Math.max(w, Math.abs(fine[k][j] - T5[k][j])); ok("twice the wavelengths and sizes change no value by more than 3 % of the peak", w < 0.03 * B5.first.Y, pct(w / B5.first.Y));
}

console.log("\n6. how bright, and the pieces the drawing uses");
{
    const p = EARTH, r = p.Rg + 0.01, lut = buildTransmittanceLUT(p, { w: 64, h: 32, steps: 64 }), v = [];
    for (const s of [10, 20, 30]) for (const e of [10, 25]) { const ms = Math.sin(s * RAD), mu = Math.sin(e * RAD), nu = -Math.cos(s * RAD) * Math.cos(e * RAD) + ms * mu; v.push(singleScattering(r, mu, ms, nu, p, { lut, steps: 48 })[1] / transmittance(r, ms, p)[1]); }
    ok("the sky's share of the sunlight lies in the range the engine's own atmosphere gives", SKY_OVER_SUN > Math.min(...v) && SKY_OVER_SUN < Math.max(...v), `${SKY_OVER_SUN} in ${Math.min(...v).toFixed(3)} to ${Math.max(...v).toFixed(3)}`);
    const g = (e, x = {}) => bowGain({ rate: 5, metres: 1000, sunDir: sunBehind(e), horizon: [0.5, 0.5, 0.5], zenith: [0.5, 0.5, 0.5], ...x });
    ok("the bow goes out with the sun, and grows with the depth of the rain and the light of the sky", g(-2) === 0 && g(15) > 0 && g(15, { metres: 3000 }) > g(15) && g(15, { horizon: [0.9, 0.9, 0.9] }) > g(15));
    ok("no light added leaves a colour alone, some makes it brighter, and none is below black", withBow([0.2, 0.5, 0.9], [0, 0, 0], 5).every((c, i) => near(c, [0.2, 0.5, 0.9][i], 1e-12)) && withBow([0.2, 0.2, 0.2], [0.1, 0.1, 0.1], 1)[0] > 0.2 && withBow([0, 0, 0], [-1, 0, 0], 1)[0] === 0);
    const tx = bowTexels(T5); ok("the texture is the table: red, green, blue, one", tx.length === 4 * T5.cells && tx[4 * 500] === Math.fround(T5.R[500]) && tx[4 * 500 + 1] === Math.fround(T5.G[500]) && tx[4 * 500 + 2] === Math.fround(T5.B[500]) && tx[3] === 1);
    ok("the edge fade is 1 where there are bows and 0 at the end", edgeFade(60, 80) === 1 && edgeFade(80, 80) === 0);
    const M = viewProj(0.4, 0.3, 1, 1.5), px = pixelRay(70, 20, 300, 200, 0.4, 0.3, 1), c = [0, 1, 2, 3].map((q) => M[q] * px[0] + M[4 + q] * px[1] + M[8 + q] * px[2] + M[12 + q] * 1);
    ok("the camera's matrix and the pixel's direction are one camera", near(c[0] / c[3], 2 * 70.5 / 300 - 1, 1e-6) && near(c[1] / c[3], 2 * 20.5 / 200 - 1, 1e-6), `${(c[0] / c[3]).toFixed(4)}, ${(c[1] / c[3]).toFixed(4)}`);
    const seen = [], sky = { bowGain: 0, setBow(t, g2 = 0) { this.bowGain = t ? g2 : 0; seen.push(t); } }, w = { state: "rain", sunDir: sunBehind(15), horizonColor: [0.5, 0.5, 0.5], zenithColor: [0.4, 0.4, 0.4] };
    const byDefault = gameRainbow.on; gameRainbow.set(false); const off = gameRainbow.frame(sky, w), untouched = seen.length === 0; gameRainbow.set(true);
    let clock = 0, reads = 0, frames = 0, most = 0; const tick = () => { reads++; return clock++; };   // a clock that moves 1 ms each time it is read: a frame of 2 ms is then at most two pieces
    while (!gameRainbow.tables[5] && frames < 9999) { reads = 0; gameRainbow.frame(sky, w, tick); most = Math.max(most, reads); frames++; }
    const early = seen.slice(0, -1).filter(Boolean).length; let pieces = 0; const whole = bowTable({ rate: 5, cells: 512, waves: 24, bands: 24 }); for (const _ of bowTableSteps({ rate: 5, cells: 512, waves: 24, bands: 24 })) pieces++;
    ok("the game has the rainbow on unless it is turned off", byDefault === true);
    ok("the first table is worked out over many frames, 2 ms in each, no bow is shown before it is whole, and it is the same table", pieces === 24 * 8 && frames >= pieces / 2 && most <= 3 && early === 0 && ["R", "G", "B"].every((k) => gameRainbow.tables[5][k].every((v, i) => v === whole[k][i])), `${pieces} pieces over ${frames} frames`);
    let slow = 0; const crawl = { ...w, state: "storm" }; while (!gameRainbow.tables[25] && slow < 9999) { clock += 150; gameRainbow.frame(sky, crawl, tick); slow++; }
    ok("at 6 frames a second the slices grow with the frame, so the wait stays about two seconds; they never pass 20 ms", slow >= 192 / 20 && slow <= 16, `${slow} frames of 0.15 s`);
    const on = gameRainbow.frame(sky, w), dry = gameRainbow.frame(sky, { ...w, state: "clear" }), after = sky.bowGain, night = gameRainbow.frame(sky, { ...w, sunDir: sunBehind(-5) }); gameRainbow.frame(sky, w); gameRainbow.set(false); gameRainbow.frame(sky, w);
    ok("the game's switch: off touches nothing; on, a bow in rain by day only; off again clears it", off === 0 && untouched && on > 0 && dry === 0 && after === 0 && night === 0 && sky.bowGain === 0 && seen[0] === seen.filter(Boolean).at(-1));
}
{
    const src = fs.readFileSync(new URL("../../main.js", import.meta.url), "utf8"), sets = src.split("\n").filter((l) => /^\s*window\.weather\s*=/.test(l));
    ok("main.js builds window.weather once and adds to it (a second whole replacement took rain(), pin() and this switch away)", sets.length === 1 && /=\s*window\.weather\s*\|\|/.test(sets[0]) && /rainbow\(on = true\)/.test(src) && /gameRainbow\.frame\(skyRenderer, weatherSystem\)/.test(src), `${sets.length} assignment`);
}
console.log(fails ? `\n[rainbow-selfcheck] ${fails} of ${n} FAILED` : `\n[rainbow-selfcheck] all ${n} passed`);
process.exit(fails ? 1 : 0);
