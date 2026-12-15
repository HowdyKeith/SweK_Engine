// WebGLEngine/brain/crabMlg1.mjs -- UNNUMBERED (the version is chosen at ship time; the gate is brain/crabMlg1-selfcheck.mjs; the round note is brain/STEALTH_ROUNDS_WIP.md, Round 4)
//
// THE CRAB NEOHELICE'S LOOMING-LOCATION NEURONS AS A NETWORK, from Luan, Fu, Zhang, Hua, Chen and Yue 2022, "A Looming Spatial Localization Neural Network Inspired by MLG1 Neurons in the Crab Neohelice", Frontiers in Neuroscience 15:787256 (Section 3, equations 1 to 22, Table 1).
// The crab's 16 monostratified lobula giant type-1 neurons (MLG1) are spread along the lobula and map the 360 degrees of azimuth; each has a receptive field of about 118 degrees and so overlaps its neighbours. The model divides a PANORAMIC image into 16 equal segments (each a field of 37.5 degrees, 15 degrees shared with each neighbour, the central 7.5 degrees its own) and runs the SAME partial neural network (PNN) on each:
//   photoreceptor     P(t) = sum_i a_i P(t - i) + L(t) - L(t - 1)                     (eq. 1, 2: N_p = 1 persistence, a_i = 1/(1 + e^(mu i)))
//   excitation        E = P (eq. 3);   inhibition  I(t) = P(t - 1) convolved with the neighbour kernel W_i (eq. 4, 5);   summation  S = E + W_I I (eq. 6: the paper prints a plus; lateral inhibition is meant to SUBTRACT and is implemented so, see below)
//   grouping          Ce = the 3 x 3 mean of S (eq. 7, 8);  G~ = S Ce / omega with omega = dc + max|Ce| / C_w (eq. 9, 10);  G = G~ if G~ >= T_g else 0 (eq. 11): an extended edge (a cluster) passes and isolated noise does not
//   MLG1 cell         m(t) = sum |G| (eq. 12), M(t) = 1 / (1 + exp(-c(t) m(t) / n_cell)) (eq. 13), with c(t) an ADAPTIVE coefficient that grows while m is rising and decays otherwise (eq. 14 to 16: the spike-frequency-adaptation stage that favours approach over recession)
//   feed-forward inhibition   F(t) = sum_j a_j F(t - j) + (sum |P(t - 1)|) / n_cell (eq. 17: a GLOBAL scene-change signal) against the adaptive threshold T_FFI(t) = T_F0 + a_ffi T_FFI(t - 1) (eq. 18); a spike S = 1 when M >= T_s and F < T_FFI (eq. 19), so a whole-scene movement silences the cell
//   collision alarm   C_j = 1 when n_sp successive frames spike (eq. 20)
//   winner-take-all   the FIRST MLG1 to give an alarm names the location (a hidden unit h_j inhibits the others, eq. 21, 22); two neighbours alarming together name the point between them. LSL = the winning segment (the output).
// WHAT THE PAPER REPORTS (checked as properties): the segment nearest the approach direction wins and an approach 5 degrees off the course changes the answer by at most one segment; larger, faster and higher-contrast objects excite earlier; a receding object does not alarm; a changing background (a rotation) is suppressed by the FFI; spike-frequency adaptation favours approaching over receding.
// ASSUMPTIONS WHERE THE PAPER IS SILENT OR AMBIGUOUS, each changing behaviour (stated in the note): mu (eq. 2) is 0 (a_1 = 0.5); the FFI persistence a_1 is 0.5; n_cell is the number of pixels of the segment; luminance is 0 to 255 (T_g 30 and T_FF0 15 mean that); the sign of the lateral inhibition is NEGATIVE (the paper's eq. 6 prints +); m(t) sums |G| (thresholded) not |G~| as eq. 12 prints; the alarm needs n_sp successive spikes (n_sp = 4, Table 1 says 4 to 5); the winner-take-all weights alpha_i are not used (the first alarm wins; simultaneous alarms in adjacent segments give the point between them).
// NOT THE AUTHORS' CODE (not seen). The paper's experiments (a panoramic camera on a desk, a robot ball) are not reproduced: synthetic panoramic stimuli stand in. Pure: no DOM, no clock, no Math.random, no file.
"use strict";

/** Table 1 and the Methods, with the assumptions above. Times in seconds; frames at 30 per second. */
export const PARAMS = Object.freeze({
    segments: 16, segmentDeg: 37.5,
    Np: 1, mu: 0, Wi: 0.3, inhibitionSign: -1,
    Cw: 4, dc: 0.01, Tg: 30,
    ci1: 0.5, ci2: 0.3, ca: 0.3, tau: 0.04,
    Ts: 0.7, nsp: 4, Na: 1, aFfi1: 0.5, TF0: 15, aFfi: 0.02,
    mFromThresholded: true, polarity: "both", ffiPool: "segment", channels: "pooled", kappa: 0.5, driftGain: null, driftScope: "segment", driftMode: "down", textureGain: null, textureScale: null, textureMotion: null, contrastKnee: null, driveThreshold: null, thresholdStage: "after", onsetRamp: null,       // true: m = sum |G| over the pixels that pass T_g (eq. 11; the grouping layer exists to suppress noise); false: sum |G~| over all pixels (eq. 12 as printed)
});

// the lateral inhibition kernel (eq. 5): the 8 neighbours, 1/8 at the corners and 1/4 at the edge midpoints, 0 at the centre
const KI = [1 / 8, 1 / 4, 1 / 8, 1 / 4, 0, 1 / 4, 1 / 8, 1 / 4, 1 / 8];

/** A 3 x 3 convolution of a w x h plane with a kernel of 9 weights (row-major), edges clamped. Returns a new Float32Array. */
export function conv3(src, w, h, k) {
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let s = 0;
        for (let j = -1; j <= 1; j++) { const yy = Math.min(h - 1, Math.max(0, y + j)); for (let i = -1; i <= 1; i++) { const xx = Math.min(w - 1, Math.max(0, x + i)); s += k[(j + 1) * 3 + (i + 1)] * src[yy * w + xx]; } }
        out[y * w + x] = s;
    }
    return out;
}

/** The columns of the panorama (a strip of `W` pixels covering 360 degrees, azimuth increasing with x) that segment `j` of `n` sees: its centre j x 360/n degrees and its width `segmentDeg`, wrapping around: an array of column indices. */
export function segmentColumns(j, W, { segments = 16, segmentDeg = 37.5 } = {}) {
    const pxPerDeg = W / 360, centre = j * (360 / segments), start = Math.round((centre - segmentDeg / 2) * pxPerDeg), width = Math.max(1, Math.round(segmentDeg * pxPerDeg)), cols = [];
    for (let i = 0; i < width; i++) cols.push((((start + i) % W) + W) % W);
    return cols;
}

/** The azimuth (degrees, 0 to 360) of the centre of segment `j`. */
export const segmentCentre = (j, segments = 16) => (j * (360 / segments)) % 360;

/** Eq. 2: the persistence coefficient a_i = 1 / (1 + e^(mu i)). */
export const persistence = (mu, i) => 1 / (1 + Math.exp(mu * i));

/** Eq. 1 with N_p = 1: P(t) = a_1 P(t - 1) + L(t) - L(t - 1), elementwise (a new Float32Array). */
export function photoreceptor(Pprev, L, Lprev, a1) { const out = new Float32Array(L.length); for (let i = 0; i < out.length; i++) out[i] = a1 * Pprev[i] + L[i] - Lprev[i]; return out; }

/** Eq. 6: S = E + sign W_I I (E = P, eq. 3; I the neighbour-weighted previous P, eq. 4 and 5; `sign` -1 in this implementation, +1 as the paper prints it). */
export function summation(P, I, Wi, sign) { const out = new Float32Array(P.length); for (let i = 0; i < out.length; i++) out[i] = P[i] + sign * Wi * I[i]; return out; }

/** Eq. 7 to 12: the grouping layer and the cell's potential on a w x h plane S: Ce = the 3 x 3 mean (eq. 7, 8); omega = dc + max|Ce| / Cw (eq. 10); G~ = S Ce / omega (eq. 9); G = G~ where G~ >= Tg (eq. 11); m = sum |G~| over all pixels (eq. 12 as printed) or, with `thresholded`, sum |G| over the pixels that pass. `polarity` (NOT in the paper as far as read; an addition, Round 4b): "both" (default) lets every pixel contribute, "off" only the pixels whose summation S is negative (a DARKENING; the expansion of a dark object), "on" only the positive. Returns { m, omega, Ce }. */
export function groupingM(S, w, h, { Cw, dc, Tg, thresholded = false, polarity = "both" }) {
    const Ce = conv3(S, w, h, [1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9]); let mx = 0; for (let i = 0; i < Ce.length; i++) mx = Math.max(mx, Math.abs(Ce[i]));
    const omega = dc + mx / Cw; let m = 0; for (let i = 0; i < S.length; i++) { if (polarity === "off" && !(S[i] < 0)) continue; if (polarity === "on" && !(S[i] > 0)) continue; const g = (S[i] * Ce[i]) / omega; if (thresholded) { if (g >= Tg) m += Math.abs(g); } else m += Math.abs(g); }
    return { m, omega, Ce };
}

/** Eq. 14 to 16: the adaptive coefficient. m' = (m - m1) / tau and m'' = (m + m2 - 2 m1) / tau^2 (m1, m2 the two previous potentials); c grows by c_i1 while m rises with m'' >= 0, by c_i2 while it rises with m'' < 0, and falls by c_a when m does not rise; a coefficient at or below 0 becomes dc. */
export function adaptC(c, m, m1, m2, { ci1, ci2, ca, tau, dc }) {
    const d1 = (m - m1) / tau, d2 = (m + m2 - 2 * m1) / (tau * tau); let n = c;
    if (d1 > 0 && d2 >= 0) n += ci1; else if (d1 > 0 && d2 < 0) n += ci2; else n -= ca;
    return n <= 0 ? dc : n;
}

/** Eq. 13: M = 1 / (1 + exp(-c m / n_cell)). */
export const sigmoidM = (c, m, ncell) => 1 / (1 + Math.exp(-(c * m) / ncell));

/**
 * Round 23: the COMBINED ON/OFF grouping channels. Each polarity has its own grouping potential m and its own adaptive coefficient c (eq. 14 to 16); the cell's output M is built from the two a = c_on m_on and b = c_off m_off, per `rule`:
 *   "sum"       M = sigmoid((a + b) / n_cell)
 *   "max"       M = max(sigmoid(a / n_cell), sigmoid(b / n_cell))
 *   "dominance" M = sigmoid((max(a, b) - kappa min(a, b)) / n_cell): the stronger channel excites, the weaker inhibits (mixed-polarity activity is suppressed)
 * Returns { M, m } with m the combined potential (a + b for sum; the larger of a and b for max; max - kappa min for dominance), as c m.
 */
export function combineChannels(rule, mOn, cOn, mOff, cOff, ncell, kappa = 0.5) {
    const a = cOn * mOn, b = cOff * mOff;
    if (rule === "sum") return { M: sigmoidM(1, a + b, ncell), m: a + b };
    if (rule === "max") return { M: Math.max(sigmoidM(1, a, ncell), sigmoidM(1, b, ncell)), m: Math.max(a, b) };
    if (rule === "dominance") { const v = Math.max(a, b) - kappa * Math.min(a, b); return { M: sigmoidM(1, v, ncell), m: v }; }
    throw new Error(`crabMlg1.combineChannels: rule is sum, max or dominance, got ${JSON.stringify(rule)}`);
}

/**
 * Round 24: the vertical drift of one segment's patch from two consecutive frames: the gradient-based motion flux s(x, y) = -(L_t - L_{t-1}) (L_{t-1}(y+1) - L_{t-1}(y-1)) / 2 over the interior rows (positive for a pattern moving DOWN: image rows increase downward), its mean over the interior pixels, and the spatial variance C2 of the patch's luminance (the contrast energy). Returns { s, c2 }. The drift D^ of the gain is max(0, s) / (C2 + 1e-9): independent of the luminance scale and of the contrast, as in brain/gfGain.mjs.
 */
export function segmentDrift(L, Lprev, w, h) {
    let sum = 0, n = 0; for (let y = 1; y < h - 1; y++) for (let x = 0; x < w; x++) { const i = y * w + x; sum += -(L[i] - Lprev[i]) * (Lprev[i + w] - Lprev[i - w]) / 2; n++; }
    let a = 0, a2 = 0; for (let i = 0; i < L.length; i++) { a += L[i]; a2 += L[i] * L[i]; }
    return { s: n ? sum / n : 0, c2: Math.max(0, a2 / L.length - (a / L.length) * (a / L.length)) };
}

/** Round 95 (brain/STEALTH_ROUNDS_WIP.md, registered first): the HORIZONTAL counterpart of segmentDrift: the mean over the interior columns of -(L - Lprev) * (Lprev right - Lprev left) / 2, positive for a pattern shifting to larger x (right). */
export function segmentDriftX(L, Lprev, w, h) {
    let sum = 0, n = 0; for (let y = 0; y < h; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; sum += -(L[i] - Lprev[i]) * (Lprev[i + 1] - Lprev[i - 1]) / 2; n++; }
    return n ? sum / n : 0;
}

/** Round 51 (brain/STEALTH_ROUNDS_WIP.md, registered first): the patch's RMS luminance contrast rho = sqrt(variance) / 255 (a fraction of the full grey range; 0 for a flat patch). */
export function segmentContrast(L) {
    let a = 0, a2 = 0; for (let i = 0; i < L.length; i++) { a += L[i]; a2 += L[i] * L[i]; }
    return Math.sqrt(Math.max(0, a2 / L.length - (a / L.length) * (a / L.length))) / 255;
}

/** Round 33 (brain/STEALTH_ROUNDS_WIP.md, registered first): the patch's static texture S^ -- its mean squared VERTICAL luminance step over its luminance variance (dimensionless, contrast-free). 0 for a flat patch. */
export function segmentTexture(L, w, h) {
    let e = 0, n = 0; for (let y = 0; y < h - 1; y++) for (let x = 0; x < w; x++) { const d = L[(y + 1) * w + x] - L[y * w + x]; e += d * d; n++; }
    let a = 0, a2 = 0; for (let i = 0; i < L.length; i++) { a += L[i]; a2 += L[i] * L[i]; }
    const v = Math.max(0, a2 / L.length - (a / L.length) * (a / L.length));
    return v > 1e-9 && n ? (e / n) / v : 0;
}

/** Round 34 (brain/STEALTH_ROUNDS_WIP.md, registered first): the patch's ABSOLUTE texture energy T -- the mean squared VERTICAL luminance step (L(y+1) - L(y))^2 over the patch, in grey levels squared (scales as contrast squared; S^ = T / variance is its contrast-free form). 0 for a flat patch. */
export function segmentTextureEnergy(L, w, h) {
    let e = 0, n = 0; for (let y = 0; y < h - 1; y++) for (let x = 0; x < w; x++) { const d = L[(y + 1) * w + x] - L[y * w + x]; e += d * d; n++; }
    return n ? e / n : 0;
}

/** Eq. 17 and 18 with N_a = 1: F = a_1 F(t - 1) + (sum |P(t - 1)|) / n_cell and T_FFI = T_F0 + a_ffi T_FFI(t - 1). Returns { F, Tffi }. */
export function ffiStep(F, Tffi, absP, ncell, { aFfi1, TF0, aFfi }) { return { F: aFfi1 * F + absP / ncell, Tffi: TF0 + aFfi * Tffi }; }

/** Eq. 19: a spike (1) when M >= T_s and F < T_FFI, else 0. */
export const spikeOf = (M, F, Tffi, Ts) => (M >= Ts && F < Tffi ? 1 : 0);

/** Eq. 20: an alarm (1) when the last `nsp` frames all spiked (a history of 0/1 of at least nsp entries). */
export const alarmOf = (hist, nsp) => (hist.length >= nsp && hist.slice(hist.length - nsp).every((v) => v === 1) ? 1 : 0);

/** Eq. 21 and 22 (the winner-take-all as implemented): given the segments that alarm at the first alarming frame (a list of indices) and the number of segments n, the location in segment units: one segment is itself; several are the circular mean rounded to half a segment (two neighbours name the point between them); none is null. Returns { lsl, winner }. */
export function winnerTakeAll(active, n) {
    if (!active.length) return { lsl: null, winner: null };
    if (active.length === 1) return { lsl: active[0], winner: active[0] };
    let sx = 0, sy = 0; for (const j of active) { sx += Math.cos(2 * Math.PI * j / n); sy += Math.sin(2 * Math.PI * j / n); }
    const mean = ((Math.atan2(sy, sx) / (2 * Math.PI) * n) + n) % n, lsl = Math.round(mean * 2) / 2;
    return { lsl, winner: Math.round(lsl) % n };
}

/**
 * The network. `opts`: { W (the panorama's width in pixels = 360 degrees), H (its height), params (overrides of PARAMS) }. step(frame) takes a frame { w: W, h: H, data: Float32Array } of luminance 0..255 and returns
 * { M (16 sigmoid outputs), spike (16 of 0/1), alarm (16 of 0/1), m (16), F (16), lsl (the winning location in SEGMENT units, possibly x.5 for two neighbours, or null), winner (an integer segment or null), t (frame index) }. reset() restores the rest state.
 */
export function createNetwork({ W, H, params = {} }) {
    const P = { ...PARAMS, ...params }, n = P.segments;
    if (!["segment", "global"].includes(P.ffiPool)) throw new Error(`crabMlg1.createNetwork: ffiPool is segment or global, got ${JSON.stringify(P.ffiPool)}`);
    if (P.driftGain !== null && !(P.driftGain >= 0)) throw new Error(`crabMlg1.createNetwork: driftGain is null or a number at least 0, got ${P.driftGain}`);
    if (P.contrastKnee !== null && !(Array.isArray(P.contrastKnee) && P.contrastKnee.length === 2 && P.contrastKnee[0] > 0 && P.contrastKnee[1] > 0)) throw new Error(`crabMlg1.createNetwork: contrastKnee is null or [c50, n] with both above 0, got ${JSON.stringify(P.contrastKnee)}`);
    if (P.driveThreshold !== null && !(P.driveThreshold >= 0)) throw new Error(`crabMlg1.createNetwork: driveThreshold is null or a number at least 0, got ${P.driveThreshold}`);
    if (P.onsetRamp !== null && !(P.onsetRamp > 0)) throw new Error(`crabMlg1.createNetwork: onsetRamp is null or a number of frames above 0, got ${P.onsetRamp}`);
    if (!["after", "before"].includes(P.thresholdStage)) throw new Error(`crabMlg1.createNetwork: thresholdStage is after or before, got ${JSON.stringify(P.thresholdStage)}`);
    if (P.textureMotion !== null && !(P.textureMotion >= 0)) throw new Error(`crabMlg1.createNetwork: textureMotion is null or a number at least 0, got ${P.textureMotion}`);
    if (P.textureScale !== null && !(P.textureScale > 0)) throw new Error(`crabMlg1.createNetwork: textureScale is null or a number above 0, got ${P.textureScale}`);
    if (P.textureGain !== null && !(P.textureGain >= 0)) throw new Error(`crabMlg1.createNetwork: textureGain is null or a number at least 0, got ${P.textureGain}`);
    if (!["down", "vertical", "any"].includes(P.driftMode)) throw new Error(`crabMlg1.createNetwork: driftMode is down (the net DOWNWARD drift: the default of every earlier round), vertical (its size, either direction) or any (the size of the net drift vector, vertical and horizontal: Round 95), got ${JSON.stringify(P.driftMode)}`);
    if (!["segment", "global"].includes(P.driftScope)) throw new Error(`crabMlg1.createNetwork: driftScope is segment or global, got ${JSON.stringify(P.driftScope)}`);
    if (!["pooled", "sum", "max", "dominance"].includes(P.channels)) throw new Error(`crabMlg1.createNetwork: channels is pooled, sum, max or dominance, got ${JSON.stringify(P.channels)}`);
    if (!["both", "off", "on"].includes(P.polarity)) throw new Error(`crabMlg1.createNetwork: polarity is both, off or on, got ${JSON.stringify(P.polarity)}`);
    if (!(W >= n && H >= 3)) throw new Error(`crabMlg1.createNetwork: a panorama at least ${n} x 3 pixels, got ${W} x ${H}`);
    const cols = Array.from({ length: n }, (_, j) => segmentColumns(j, W, P)), sw = cols[0].length, ncell = sw * H;
    const a1 = 1 / (1 + Math.exp(P.mu * 1)), fresh = () => ({ Lprev: null, Pprev: new Float32Array(sw * H), c: P.dc, m1: 0, m2: 0, cOff: P.dc, m1Off: 0, m2Off: 0, F: 0, Tffi: P.TF0, hist: [], started: false });
    let st = Array.from({ length: n }, fresh), t = -1, won = false, winnerIdx = null, lslVal = null;
    const step = (frame) => {
        if (frame.w !== W || frame.h !== H) throw new Error(`crabMlg1.step: the frame is ${frame.w} x ${frame.h}, the network ${W} x ${H}`);
        t++;
        const out = { M: new Array(n).fill(0), spike: new Array(n).fill(0), alarm: new Array(n).fill(0), m: new Array(n).fill(0), F: new Array(n).fill(0), c: new Array(n).fill(0), D: new Array(n).fill(0), cOff: new Array(n).fill(0), mOn: new Array(n).fill(0), mOff: new Array(n).fill(0), lsl: lslVal, winner: winnerIdx, t };
        let globalAbs = 0; if (P.ffiPool === "global") { for (let j = 0; j < n; j++) for (let i = 0; i < st[j].Pprev.length; i++) globalAbs += Math.abs(st[j].Pprev[i]); globalAbs /= n; }   // Round 10: the previous-frame |P| over all segments, per segment
        const Ls = new Array(n), Dhat = new Array(n).fill(0);
        for (let j = 0; j < n; j++) { const L = new Float32Array(sw * H); for (let y = 0; y < H; y++) for (let i = 0; i < sw; i++) L[y * sw + i] = frame.data[y * W + cols[j][i]]; Ls[j] = L; }
        if (P.driftGain !== null) {                                                                        // Round 24: the contrast-normalised net downward drift of the patch (segment) or of the whole panorama (global)
            const dr = []; for (let j = 0; j < n; j++) dr.push(st[j].started ? { ...segmentDrift(Ls[j], st[j].Lprev, sw, H), sx: P.driftMode === "any" ? segmentDriftX(Ls[j], st[j].Lprev, sw, H) : 0 } : { s: 0, c2: 0, sx: 0 });
            const drv = (sy, sx) => P.driftMode === "down" ? Math.max(0, sy) : P.driftMode === "vertical" ? Math.abs(sy) : Math.hypot(sy, sx);   // Round 95: "down" is the rounds' default; "vertical" and "any" make the term blind to the direction
            if (P.driftScope === "segment") for (let j = 0; j < n; j++) Dhat[j] = drv(dr[j].s, dr[j].sx) / (dr[j].c2 + 1e-9);
            else { const gs = dr.reduce((a, d) => a + d.s, 0) / n, gx = dr.reduce((a, d) => a + d.sx, 0) / n, gc = dr.reduce((a, d) => a + d.c2, 0) / n, d = drv(gs, gx) / (gc + 1e-9); for (let j = 0; j < n; j++) Dhat[j] = d; }
        }
        for (let j = 0; j < n; j++) {
            const s = st[j], L = Ls[j];
            if (!s.started) { s.Lprev = L; s.started = true; continue; }
            const Pn = photoreceptor(s.Pprev, L, s.Lprev, a1);                                            // eq. 1, 2
            const Iin = conv3(s.Pprev, sw, H, KI), Sg = summation(Pn, Iin, P.Wi, P.inhibitionSign);       // eq. 3 to 6
            let m, M, mOn = 0, mOff = 0;
            if (P.channels === "pooled") {
                m = groupingM(Sg, sw, H, { Cw: P.Cw, dc: P.dc, Tg: P.Tg, thresholded: P.mFromThresholded, polarity: P.polarity }).m;   // eq. 7 to 12
                s.c = adaptC(s.c, m, s.m1, s.m2, P);                                                      // eq. 14 to 16
                const tex = P.textureGain === null ? 0 : P.textureGain * segmentTexture(L, sw, H) * (P.textureMotion === null ? 1 : 1 + P.textureMotion * Dhat[j]) / (P.textureScale === null ? 1 : 1 + segmentTextureEnergy(L, sw, H) / P.textureScale);       // Round 33: + h S^, the static texture; Round 34: divided by 1 + T / kappa (masking that falls with contrast); Round 39: times (1 + q D^), moving texture masks more
                const wK = P.contrastKnee === null ? 1 : 1 / (1 + Math.pow(segmentContrast(L) / P.contrastKnee[0], P.contrastKnee[1]));   // Round 51: the divisive terms are released as the patch's contrast rises past the knee c50, steeply (power n)
                const den = 1 + wK * ((P.driftGain === null ? 0 : P.driftGain) * Dhat[j] + tex), xs = P.thresholdStage === "before" && P.driveThreshold !== null ? Math.max(0, m - P.driveThreshold * ncell) / den : m / den;   // Round 55: thresholdStage "before" subtracts theta n_cell from the RAW drive and then divides; "after" (Round 53, the default) divides first      // Round 53: the drive after the divisive terms; a threshold subtracts theta n_cell from it (floored at 0), so a drive that scales with contrast loses a larger share at low contrast
                const wR = P.onsetRamp === null ? 1 : Math.min(1, t / P.onsetRamp);                         // Round 62: the drive after every term is scaled by a settling ramp min(1, t / T) of the frame index t (t = 1 at the first processed frame)
                M = sigmoidM(s.c, wR * (P.driveThreshold === null || P.thresholdStage === "before" ? xs : Math.max(0, xs - P.driveThreshold * ncell)), ncell);   // eq. 13 (Round 24: the drive divided by 1 + g D^; Round 33: + h S^)
            } else {                                                                                      // Round 23: two channels, two adaptive coefficients
                const gp = { Cw: P.Cw, dc: P.dc, Tg: P.Tg, thresholded: P.mFromThresholded };
                mOn = groupingM(Sg, sw, H, { ...gp, polarity: "on" }).m; mOff = groupingM(Sg, sw, H, { ...gp, polarity: "off" }).m;
                s.c = adaptC(s.c, mOn, s.m1, s.m2, P); s.cOff = adaptC(s.cOff, mOff, s.m1Off, s.m2Off, P);
                const cc = combineChannels(P.channels, mOn, s.c, mOff, s.cOff, ncell, P.kappa); M = cc.M; m = cc.m;   // (the drift gain acts on the pooled network only)
            }
            let absP = 0; for (let i = 0; i < s.Pprev.length; i++) absP += Math.abs(s.Pprev[i]);
            const ff = ffiStep(s.F, s.Tffi, P.ffiPool === "global" ? globalAbs : absP, ncell, P); s.F = ff.F; s.Tffi = ff.Tffi;                // eq. 17, 18
            const spike = spikeOf(M, s.F, s.Tffi, P.Ts); s.hist.push(spike); if (s.hist.length > P.nsp) s.hist.shift();   // eq. 19
            const alarm = alarmOf(s.hist, P.nsp);                                                         // eq. 20
            out.M[j] = M; out.spike[j] = spike; out.alarm[j] = alarm; out.m[j] = m; out.F[j] = s.F; out.c[j] = s.c; out.cOff[j] = P.channels === "pooled" ? 0 : s.cOff; out.mOn[j] = mOn; out.mOff[j] = mOff; out.D[j] = Dhat[j];
            if (P.channels === "pooled") { s.m2 = s.m1; s.m1 = m; } else { s.m2 = s.m1; s.m1 = mOn; s.m2Off = s.m1Off; s.m1Off = mOff; } s.Pprev = Pn; s.Lprev = L;
        }
        // eq. 21, 22: the first frame with an alarm names the location
        if (!won) {
            const act = []; for (let j = 0; j < n; j++) if (out.alarm[j]) act.push(j);
            if (act.length) { won = true; const r = winnerTakeAll(act, n); lslVal = r.lsl; winnerIdx = r.winner; out.lsl = lslVal; out.winner = winnerIdx; }
        }
        return out;
    };
    return { params: P, segments: n, step, reset() { st = Array.from({ length: n }, fresh); t = -1; won = false; winnerIdx = null; lslVal = null; } };
}

/** Run a panoramic frame sequence through the network: { alarmFrame (per segment: the first frame with an alarm, or null), spikeFrame (the first spike frame), lsl, winner, M (per frame, per segment), spikes (per frame), firstAlarm (the earliest alarm frame over segments or null) }. */
export function runPanorama(frames, { params = {} } = {}) {
    const net = createNetwork({ W: frames[0].w, H: frames[0].h, params }), n = net.segments, alarmFrame = new Array(n).fill(null), spikeFrame = new Array(n).fill(null), Ms = [], spikes = [];
    let lsl = null, winner = null;
    frames.forEach((f, k) => { const r = net.step(f); for (let j = 0; j < n; j++) { if (r.alarm[j] && alarmFrame[j] === null) alarmFrame[j] = k; if (r.spike[j] && spikeFrame[j] === null) spikeFrame[j] = k; } Ms.push(r.M); spikes.push(r.spike); if (r.lsl !== null) { lsl = r.lsl; winner = r.winner; } });
    const fa = alarmFrame.filter((v) => v !== null);
    return { alarmFrame, spikeFrame, lsl, winner, M: Ms, spikes, firstAlarm: fa.length ? Math.min(...fa) : null };
}

/**
 * A synthetic panorama of a dark ball APPROACHING from azimuth `az0` degrees (elevation `el0`): an equirectangular strip of W x H pixels covering 360 x `elDeg` degrees, luminance 0..255 with a mid-grey background `bg` and a ball of `fg`, 30 frames per second.
 * The object has half-size `halfSize` (cm) and approaches at constant `speed` (cm/s), so its angular diameter is theta = 2 atan(halfSize / (speed |t|)) (t < 0 before contact; r/v = halfSize / speed), from `th0` to `th1` degrees. `receding` plays it backwards; `drift` (degrees/second) rotates the whole panorama (a moving background);
 * `texture` adds a fixed random luminance texture (grey levels) to the whole scene.
 * Returns { frames, theta (degrees), t (seconds to contact), dist (cm), fps }.
 */
export function approachingBall({ halfSize = 4, speed = 10, az0 = 0, el0 = 0, W = 180, H = 60, elDeg = 120, th0 = 4, th1 = 40, fps = 30, bg = 150, fg = 10, receding = false, drift = 0, texture = 0 } = {}) {
    if (!(halfSize > 0) || !(speed > 0)) throw new Error(`crabMlg1.approachingBall: halfSize and speed are positive, got ${halfSize}, ${speed}`);
    const rv = halfSize / speed, pxPerDegX = W / 360, pxPerDegY = H / elDeg, tStart = -rv / Math.tan(th0 * Math.PI / 360), tEnd = -rv / Math.tan(th1 * Math.PI / 360), frames = [], th = [], tt = [], dd = [];
    const tex = new Float32Array(W * H); for (let i = 0; i < tex.length; i++) tex[i] = (((i * 7919 + 13) % 997) / 997 - 0.5) * 2 * texture;
    for (let k = 0, t = tStart; t <= tEnd + 1e-12; k++, t = tStart + k * (1 / fps)) {
        const theta = 2 * Math.atan(rv / -t) * 180 / Math.PI, f = { w: W, h: H, data: new Float32Array(W * H) }, r = theta / 2 * pxPerDegX, ry = theta / 2 * pxPerDegY, cx = az0 * pxPerDegX, cy = H / 2 - el0 * pxPerDegY, off = Math.round(drift * (t - tStart) * pxPerDegX);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            let dx = x - cx; dx = ((dx + W / 2) % W + W) % W - W / 2;
            const dy = y - cy, rr = Math.sqrt((dx * dx) / (r * r) + (dy * dy) / (ry * ry)), soft = 1 / Math.max(1, Math.min(r, ry)), cover = Math.min(1, Math.max(0, (1 - rr) / soft + 0.5)), xs = (((x - off) % W) + W) % W;   // a one-pixel anti-aliased edge: a real image has no pixel-flip noise
            f.data[y * W + x] = bg * (1 - cover) + fg * cover + tex[y * W + xs];
        }
        frames.push(f); th.push(theta); tt.push(t); dd.push(speed * -t);
    }
    if (receding) { frames.reverse(); th.reverse(); tt.reverse(); dd.reverse(); }
    return { frames, theta: th, t: tt, dist: dd, fps };
}
