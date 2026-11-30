// WebGLEngine/brain/lplc2Subunits.mjs -- UNNUMBERED (the version is chosen at ship time; registered in brain/FLY_RETINOTOPY_RF_WIP.md Part 5 before this file; the gate is brain/lplc2Subunits-selfcheck.mjs)
//
// ONE LPLC2 CELL AS FOUR DISPLACED SUBUNITS, from Klapoetke et al. 2017 (Nature 551:237, PMC7457385): each lobula plate layer's dendritic arm is excited by motion OUTWARD along its own direction and inhibited
// by motion inward (radial motion opponency), and the arms are integrated nonlinearly. As registered (Part 5): a 90 x 90 frame at 1 degree a pixel, the cell centred, the frame's axes its cardinal axes;
// layer 1 is brain/flyEmdLplc2Gf.mjs's motion detectors unchanged; four disks of radius 15 degrees at 10 degrees from the centre along +x, -x, +y, -y; each disk's drive is the outward motion along its
// axis summed over the disk, less the inward; the cell is [sum of the four drives]+ squared; a stimulus's response is the largest 300 ms mean.
// The stimuli are Part 4's, read from the text, with the arms' reach (30 degrees from the centre) ASSUMED where only the figure gives it. Edges are drawn with fractional coverage (4 x 4 supersampling).
// 2026-11-26 -- PART 9 (registered first): `surround` subtracts w x the motion energy of the field outside the four disks before the rectification (SURROUND, surroundMask).
// 2026-11-29 -- PART 32 (its method written first): the speed check -- isoStimulus and edgeDirectionShare take a speed (default 20); SPEED_CHECK; readSpeed (the registered reading against the disc and the
//   20 degrees/s edge).
// 2026-11-29 -- PART 30 (its method written first): the radius check -- S7_RADIUS (the disc's radius at each of S7's frames), radiusProfile (the tangential sums over the whole field by the disc's radius) and
//   readRadius (the registered reading).
// 2026-11-29 -- PART 28 (its method written first): the straight-edge check -- directionSums (one frame's T = c_perp^2/|m| across a direction and E = |m| over a pixel set), edgeDirectionShare (Part 17's edge
//   at theta and a phase, scored within 15 degrees, through layer 1) and readStraightEdge (the registered reading against Part 27's disc profile).
// 2026-11-29 -- PART 26 (its method written first): the detector check -- tangentialBins (one frame's tangential energy T = c_t^2/|m| and energy E = |m| over the territories, by the pixel's angle folded into
//   0-90 degrees in 5 degree bins), tangentialProfile (over a stimulus's frames through layer 1) and readProfile (the registered reading).
// 2026-11-29 -- PART 24 (registered first): `tangential` { weight, territories } -- each arm inhibited by the TANGENTIAL part of the motion (perpendicular to the line from the cell's centre; |m| sin^2,
//   either sign) over its territory: Klapoetke's "off-axis" read as off the radial line; predictions24 adds P9 (S7 at least LOOMING_SHARE of the uninhibited cell's).
// 2026-11-29 -- PART 22 (registered first): `offAxis` { weight, territories } -- each arm also inhibited by the OFF-AXIS part of the motion (|m| sin^2 = c_perp^2 / |m|, either sign) over its territory
//   (Klapoetke's "off-axis motion cues at each dendritic field's periphery"); cellFromMaps returns it as offInhib; respond passes it and adds it to iTrace.
// 2026-11-29 -- PART 19 (registered first): LPI -- each arm inhibited by inward motion along its own axis (its signed cos^2 reading, negative part) over its own half of the 30 degree field beyond its
//   disk (lpiTerritories), weight 1; cellFromMaps / respond take `lpi`; predictions19 credits P8 only past layer 1's anisotropy (S11 > 1.2544 S10, Part 18's k = 1.12 squared).
// 2026-11-29 -- PART 17 (its method written first): ISOTROPY, isoStimulus, isoScore, isoRatio -- layer 1's energy for an edge and a square in eight directions (a reported check).
// 2026-11-29 -- PART 15 (registered first): BALANCE -- the inhibition over the WHOLE 30 degree field (fieldMask, the disks included), its weight set on the looming disc S7 so that the inhibition's
//   peak is r times the excitation's (weightFor), r in BALANCE.ratios; respond now also returns each frame's summed drive (dTrace); predictions15 reads the range.
// 2026-11-26 -- PART 7 (registered first): `tuning: "cos2"` reads each arm's motion through a signed squared cosine; S11 the 60 degree bar on a cardinal axis; predictions7 adds the clover (P8).
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as FE from "./flyEmdLplc2Gf.mjs";

export const FRAME = Object.freeze({ w: 90, h: 90, degPerPx: 1, step: 0.01 });
export const SUBUNITS = Object.freeze({ offset: 10, radius: 15 });
export const STIM = Object.freeze({ background: 0.5, dark: 0, holdS: 2, barWidth: 10, edgeSpeed: 20, centreSquare: 10, reach: 30, discFrom: 5, discTo: 60, discSpeed: 10, gratingPeriod: 20, wideBar: 60 });
export const PEAK_WINDOW_S = 0.3;
export const STIMULI = Object.freeze(["S1", "S2", "S3r", "S3l", "S4", "S5", "S6", "S7", "S8", "S9", "S10"]);
/** PART 7 (the oriented-arms round): Part 5's stimuli and S11, the 60 degree bar along the cell's +x axis (a cardinal axis). */
export const STIMULI7 = Object.freeze([...STIMULI, "S11"]);
/** Part 5's arm reads the plain component of the local motion along its axis; Part 7's reads it through a signed squared cosine (half the drive at 45 degrees). */
export const TUNINGS = Object.freeze(["component", "cos2"]);

const X0 = (FRAME.w - 1) / 2, Y0 = (FRAME.h - 1) / 2, SS = 4;

/** A frame drawn from an indicator `dark(x, y)` in degrees from the centre (+x right, +y down), with 4 x 4 coverage per pixel. */
export function draw(dark) {
    const { w, h } = FRAME, f = FE.blank(w, h, STIM.background);
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
        let n = 0;
        for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) if (dark(px - X0 - 0.5 + (sx + 0.5) / SS, py - Y0 - 0.5 + (sy + 0.5) / SS)) n++;
        if (n) f.data[py * w + px] = STIM.background + (STIM.dark - STIM.background) * (n / (SS * SS));
    }
    return f;
}

const half = STIM.centreSquare / 2, inSquare = (x, y) => Math.abs(x) <= half && Math.abs(y) <= half;
// an arm along +x/-x/+y/-y reaching `r` degrees from the centre (r >= half: the square's edge), 10 degrees wide
const arm = (dir, r) => (x, y) => { const a = dir === "+x" ? x : dir === "-x" ? -x : dir === "+y" ? y : -y, b = dir === "+x" || dir === "-x" ? y : x; return a >= 0 && a <= r && Math.abs(b) <= STIM.barWidth / 2; };

/** The motion as frames, with the 2 s holds: `shape(t)` gives the indicator at motion time t in [0, T]. */
function moving(shape, T) {
    const n = Math.round(T / FRAME.step), hold = Math.round(STIM.holdS / FRAME.step), frames = [];
    const first = draw(shape(0)), last = draw(shape(T));
    for (let k = 0; k < hold; k++) frames.push(first);
    for (let k = 1; k < n; k++) frames.push(draw(shape(k * FRAME.step)));
    for (let k = 0; k < hold; k++) frames.push(last);
    return frames;
}

/** The registered stimuli by name (Part 5). Returns { name, frames, motionS }. */
export function stimulus(name, { reach = STIM.reach } = {}) {   // reach: 2026-11-26 (fly-lplc2-geometry-sensitivity) -- the arms' and bars' reach, Part 5's ASSUMED 30 by default; another value is a reported check, never a registered stimulus
    if (!(reach > half && reach <= 44)) throw new Error(`lplc2Subunits.stimulus: a reach is above ${half} and at most 44 degrees (the frame), got ${JSON.stringify(reach)}`);
    const v = STIM.edgeSpeed, reachT = (reach - half) / v;          // the arms' edges run from the square's edge (5) to the reach (30): 1.25 s at 20 degrees/s
    const grow = (t) => half + v * t, shrink = (t) => reach - v * t;
    const cross = (dirs, rOf, inDirs = [], rIn = null) => (t) => { const a = dirs.map((d) => arm(d, rOf(t))), b = inDirs.map((d) => arm(d, rIn(t))); return (x, y) => inSquare(x, y) || a.some((f) => f(x, y)) || b.some((f) => f(x, y)); };
    const all = ["+x", "-x", "+y", "-y"];
    switch (name) {
        case "S1": return { name, frames: moving(cross(all, grow), reachT), motionS: reachT };
        case "S2": return { name, frames: moving(cross(all, shrink), reachT), motionS: reachT };
        case "S3r": return { name, frames: moving(cross(["+x"], grow), reachT), motionS: reachT };
        case "S3l": return { name, frames: moving(cross(["-x"], grow), reachT), motionS: reachT };
        case "S4": return { name, frames: moving(cross(["+x", "-x"], grow), reachT), motionS: reachT };
        case "S5": return { name, frames: moving(cross(["+x", "-x"], grow, ["+y", "-y"], shrink), reachT), motionS: reachT };
        case "S6": { const T = reachT, P = STIM.gratingPeriod; return { name, frames: moving((t) => (x) => ((((x - v * t) % P) + P) % P) < STIM.barWidth, T), motionS: T }; }
        case "S7": case "S8": {
            const T = (STIM.discTo - STIM.discFrom) / 2 / STIM.discSpeed, r0 = STIM.discFrom / 2, r1 = STIM.discTo / 2;   // the edge (the radius) at 10 degrees/s: 2.75 s
            const r = name === "S7" ? (t) => r0 + STIM.discSpeed * t : (t) => r1 - STIM.discSpeed * t;
            return { name, frames: moving((t) => { const R = r(t); return (x, y) => x * x + y * y <= R * R; }, T), motionS: T };
        }
        case "S11": { const L0 = grow; return { name, frames: moving((t) => { const L = L0(t); return (x, y) => Math.abs(x) <= L && Math.abs(y) <= STIM.wideBar / 2; }, reachT), motionS: reachT }; }
        case "S9": case "S10": {
            const W = name === "S9" ? STIM.barWidth : STIM.wideBar, c = Math.SQRT1_2;
            return { name, frames: moving((t) => { const L = grow(t); return (x, y) => Math.abs(c * (x + y)) <= L && Math.abs(c * (y - x)) <= W / 2; }, reachT), motionS: reachT };
        }
        default: throw new Error(`lplc2Subunits.stimulus: no stimulus named ${JSON.stringify(name)} (${STIMULI7.join(", ")})`);
    }
}

/** PART 9: the surround -- every pixel within `field` degrees of the centre that lies in none of the four disks; its weight is registered as 1. */
export const SURROUND = Object.freeze({ field: 30, weight: 1 });
export function surroundMask(M = masks(), { field = SURROUND.field } = {}) {
    const inDisk = new Set([...M["+x"], ...M["-x"], ...M["+y"], ...M["-y"]]), idx = [], { w, h } = FRAME;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) { const x = px - X0, y = py - Y0, i = py * w + px; if (x * x + y * y <= field * field && !inDisk.has(i)) idx.push(i); }
    return { idx, weight: SURROUND.weight };
}

/** PART 15: Zhou et al. 2022's shape -- every pixel within `field` degrees of the centre, the four disks INCLUDED; r is the inhibition's peak over the excitation's on S7 (Zhou's three trained models). */
export const BALANCE = Object.freeze({ field: 30, ratios: Object.freeze([0, 1 / 16, 2 / 3]), calibration: "S7" });
export function fieldMask({ field = BALANCE.field } = {}) {
    const idx = [], { w, h } = FRAME;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) { const x = px - X0, y = py - Y0; if (x * x + y * y <= field * field) idx.push(py * w + px); }
    return { idx, weight: 0 };
}
/** PART 15: the weight that makes the inhibition's peak r times the excitation's on one stimulus: w = r x max [D]+ / max E, each maximum over the frames, each at its own time. */
export function weightFor(dTrace, eTrace, r) {
    if (!(r >= 0) || !Number.isFinite(r)) throw new Error(`lplc2Subunits.weightFor: r is a finite ratio >= 0, got ${JSON.stringify(r)}`);
    if (r === 0) return 0;
    let dMax = 0, eMax = 0; for (const d of dTrace) if (d > dMax) dMax = d; for (const e of eTrace) if (e > eMax) eMax = e;
    if (!(dMax > 0 && eMax > 0)) throw new Error("lplc2Subunits.weightFor: the calibration stimulus has no excitation or no energy");
    return (r * dMax) / eMax;
}

/** The four subunits' pixel masks: { "+x": [indices], ... } -- disks of SUBUNITS.radius at SUBUNITS.offset from the centre. */
export function masks({ offset = SUBUNITS.offset, radius = SUBUNITS.radius } = {}) {
    const out = {}, { w, h } = FRAME;
    for (const [d, cx, cy] of [["+x", offset, 0], ["-x", -offset, 0], ["+y", 0, offset], ["-y", 0, -offset]]) {
        const idx = [];
        for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) { const x = px - X0, y = py - Y0; if ((x - cx) ** 2 + (y - cy) ** 2 <= radius * radius) idx.push(py * w + px); }
        out[d] = idx;
    }
    return out;
}

/**
 * The cell from one frame's motion maps (dh: + is motion toward +x; dv: + is motion toward +y, as flyEmdLplc2Gf's maps): each subunit's drive is the outward motion along its axis summed over its disk
 * (the inward motion counts negative, one weight for both signs), and R = [the four drives summed]+ squared. Returns { drives, R }.
 */
export function cellFromMaps(dh, dv, M = masks(), { tuning = "component", surround = null, lpi = null, offAxis = null, tangential = null } = {}) {
    if (!TUNINGS.includes(tuning)) throw new Error(`lplc2Subunits.cellFromMaps: a tuning is ${TUNINGS.join(" or ")}, got ${JSON.stringify(tuning)}`);
    // component: the arm takes |m| cos(theta) = the component itself. cos2 (Part 7): |m| cos(theta) |cos(theta)| = c |c| / |m| for the component c -- the same sign, half the drive at 45 degrees, none at 90.
    const along = tuning === "component" ? (a) => a : null;
    const sum = (a, b, idx) => { let s = 0; for (const i of idx) { const c = a[i]; if (along) s += c; else { const m = Math.hypot(a[i], b[i]); if (m > 0) s += (c * Math.abs(c)) / m; } } return s; };
    const drives = { "+x": sum(dh, dv, M["+x"]), "-x": -sum(dh, dv, M["-x"]), "+y": sum(dv, dh, M["+y"]), "-y": -sum(dv, dh, M["-y"]) };
    // PART 9: the surround's motion energy (|m| over its pixels, any direction), times its weight, subtracted before the rectification
    let E = 0; if (surround) { for (const i of surround.idx) E += Math.hypot(dh[i], dv[i]); }
    // PART 19: each arm's inhibition, the inward part of its own signed cos^2 reading over its territory, times the weight
    const inhib = { "+x": 0, "-x": 0, "+y": 0, "-y": 0 };
    if (lpi) for (const [a, c0, sgn] of [["+x", dh, -1], ["-x", dh, 1], ["+y", dv, -1], ["-y", dv, 1]]) {
        const other = c0 === dh ? dv : dh; let t = 0;
        for (const i of lpi.territories[a]) { const c = c0[i], m = Math.hypot(c, other[i]); if (m > 0) { const r = (sgn * c * Math.abs(c)) / m; if (r > 0) t += r; } }
        inhib[a] = lpi.weight * t;
    }
    // PART 22: each arm's off-axis inhibition, the part of the motion across its axis (either sign, |m| sin^2), over its territory, times the weight
    const offInhib = { "+x": 0, "-x": 0, "+y": 0, "-y": 0 };
    if (offAxis) for (const [a, along, across] of [["+x", dh, dv], ["-x", dh, dv], ["+y", dv, dh], ["-y", dv, dh]]) {
        let t = 0;
        for (const i of offAxis.territories[a]) { const c = across[i], m = Math.hypot(along[i], c); if (m > 0) t += (c * c) / m; }
        offInhib[a] = offAxis.weight * t;
    }
    // PART 24: each arm's tangential inhibition, the part of the motion across the radial line from the cell's centre (either sign, |m| sin^2), over its territory, times the weight
    const tanInhib = { "+x": 0, "-x": 0, "+y": 0, "-y": 0 };
    // PART 40: `pairing` "centre" reads this term's c_t and |m| from the centre-paired maps (Part 38's centreMaps); "index" (the default, Part 24's) from dh[i] and dv[i]. Nothing else in the cell changes.
    const tp = tangential ? tangential.pairing || "index" : null;
    if (tangential && tp !== "index" && tp !== "centre") throw new Error(`lplc2Subunits.cellFromMaps: the tangential term's pairing is index or centre, got ${JSON.stringify(tangential.pairing)}`);
    const TM = tp === "centre" ? centreMaps(dh, dv) : { dh, dv };
    if (tangential) for (const a of ["+x", "-x", "+y", "-y"]) {
        let t = 0;
        for (const i of tangential.territories[a]) { const x = (i % FRAME.w) - X0, y = Math.floor(i / FRAME.w) - Y0, r = Math.hypot(x, y), m = Math.hypot(TM.dh[i], TM.dv[i]); if (m > 0 && r > 0) { const ct = (TM.dv[i] * x - TM.dh[i] * y) / r; t += (ct * ct) / m; } }
        tanInhib[a] = tangential.weight * t;
    }
    const s = drives["+x"] + drives["-x"] + drives["+y"] + drives["-y"] - (surround ? surround.weight * E : 0) - (inhib["+x"] + inhib["-x"] + inhib["+y"] + inhib["-y"]) - (offInhib["+x"] + offInhib["-x"] + offInhib["+y"] + offInhib["-y"])
        - (tanInhib["+x"] + tanInhib["-x"] + tanInhib["+y"] + tanInhib["-y"]);
    return { drives, E, inhib, offInhib, tanInhib, D: drives["+x"] + drives["-x"] + drives["+y"] + drives["-y"], R: s > 0 ? s * s : 0 };
}

/** The largest mean of `trace` over a window of `n` samples. */
export function peakWindow(trace, n = Math.round(PEAK_WINDOW_S / FRAME.step)) {
    if (trace.length < n) return trace.length ? trace.reduce((a, b) => a + b, 0) / trace.length : 0;
    let s = 0, best = -Infinity;
    for (let i = 0; i < trace.length; i++) { s += trace[i]; if (i >= n) s -= trace[i - n]; if (i >= n - 1) best = Math.max(best, s / n); }
    return best;
}

/** One stimulus through layer 1 and the subunit cell: { name, peak, trace }. */
export function respond(frames, M = masks(), { tuning = "component", surround = null, lpi = null, offAxis = null, tangential = null } = {}) {
    const m = FE.createModel({ w: FRAME.w, h: FRAME.h, units: [{ x: Math.round(X0), y: Math.round(Y0) }], keepMaps: true }), trace = [], eTrace = [], dTrace = [], iTrace = [];
    for (const f of frames) { const r = m.step(f); const c = r.maps ? cellFromMaps(r.maps.dh, r.maps.dv, M, { tuning, surround, lpi, offAxis, tangential }) : { R: 0, E: 0, D: 0, inhib: null, offInhib: null, tanInhib: null }; trace.push(c.R); eTrace.push(c.E); dTrace.push(c.D);
        iTrace.push((c.inhib ? c.inhib["+x"] + c.inhib["-x"] + c.inhib["+y"] + c.inhib["-y"] : 0) + (c.offInhib ? c.offInhib["+x"] + c.offInhib["-x"] + c.offInhib["+y"] + c.offInhib["-y"] : 0) + (c.tanInhib ? c.tanInhib["+x"] + c.tanInhib["-x"] + c.tanInhib["+y"] + c.tanInhib["-y"] : 0)); }
    return { peak: peakWindow(trace), trace, eTrace, dTrace, iTrace };
}

/** The comparison, reported only: Zhao et al.'s multiplicative cross unit (flyEmdLplc2Gf, its own rule) on the same frames, its receptive field the paper's 60 degree bound: the frames it is active on. */
export function respondZhao(frames) {
    const m = FE.createModel({ w: FRAME.w, h: FRAME.h, units: [{ x: Math.round(X0), y: Math.round(Y0) }], params: { rfSide: 60 } });
    let active = 0; for (const f of frames) active += m.step(f).nAct;
    return { activeFrames: active };
}

/** THE REGISTERED PREDICTIONS (Part 5) over { S1: peak, ... }: each { id, holds, detail }, and the verdict. */
export function predictions(p) {
    for (const k of STIMULI) if (!Number.isFinite(p[k])) throw new Error(`lplc2Subunits.predictions: no finite response for ${k}`);
    const P = [
        { id: "P1", holds: p.S1 > 0 && p.S2 < 0.1 * p.S1, detail: "S1 > 0 and S2 < 10 % of S1" },
        { id: "P2", holds: p.S3r > 0 && p.S3l > 0 && p.S3r < p.S4 && p.S3l < p.S4, detail: "S3r, S3l > 0, each below S4" },
        { id: "P3", holds: p.S4 > p.S3r + p.S3l, detail: "S4 > S3r + S3l" },
        { id: "P4", holds: p.S5 < p.S4, detail: "S5 < S4" },
        { id: "P5", holds: p.S6 < 0.1 * p.S1, detail: "S6 < 10 % of S1" },
        { id: "P6", holds: p.S7 > 0 && p.S8 < 0.1 * p.S7, detail: "S7 > 0 and S8 < 10 % of S7" },
        { id: "P7", holds: p.S10 < p.S9, detail: "S10 < S9" },
    ];
    const failed = P.filter((x) => !x.holds).map((x) => x.id);
    return { predictions: P, verdict: failed.length ? `NOT SUPPORTED (${failed.join(", ")})` : "SUPPORTED" };
}

/** PART 7'S REGISTERED PREDICTIONS: Part 5's P1 to P7 and P8 (the clover, S11 > S10), and the verdict. */
export function predictions7(p) {
    if (!Number.isFinite(p.S11)) throw new Error("lplc2Subunits.predictions7: no finite response for S11");
    const base = predictions(p).predictions, P = [...base, { id: "P8", holds: p.S11 > p.S10, detail: "S11 > S10 (the clover)" }];
    const failed = P.filter((x) => !x.holds).map((x) => x.id);
    return { predictions: P, verdict: failed.length ? `NOT SUPPORTED (${failed.join(", ")})` : "SUPPORTED" };
}


/** PART 15'S READING over { [r]: { S1: peak, ... } } for the registered ratios: each r's Part 7 verdict, each prediction across the range, and the bottom line. */
export function predictions15(byR, ratios = BALANCE.ratios) {
    const per = ratios.map((r) => { if (!byR[r]) throw new Error(`lplc2Subunits.predictions15: no responses for r = ${r}`); return { r, ...predictions7(byR[r]) }; });
    const ids = per[0].predictions.map((x) => x.id), name = (r) => (r === 0 ? "0" : r === 1 / 16 ? "1/16" : r === 2 / 3 ? "2/3" : String(r));
    const across = ids.map((id) => { const at = per.filter((p) => p.predictions.find((x) => x.id === id).holds).map((p) => p.r);
        return { id, holdsAt: at, reading: at.length === per.length ? "HOLDS ACROSS THE RANGE" : at.length === 0 ? "FAILS ACROSS THE RANGE" : `DEPENDS ON THE STRENGTH (holds at r = ${at.map(name).join(", ")})` }; });
    const sup = per.filter((p) => p.verdict === "SUPPORTED").map((p) => name(p.r));
    return { per, across, bottom: sup.length ? `WHOLE-FIELD INHIBITION IN ZHOU'S RANGE: SUPPORTED AT r = ${sup.join(", ")}` : "WHOLE-FIELD INHIBITION IN ZHOU'S RANGE: SUPPORTED NOWHERE IN THE RANGE" };
}

/** PART 17 (the layer 1 isotropy check, its method written first): a straight edge and a small square at 20 degrees/s in eight directions, four grid phases; layer 1's field energy per degree of edge / per frame. */
export const ISOTROPY = Object.freeze({ speed: 20, directions: Object.freeze([0, 45, 90, 135, 180, 225, 270, 315]), edgeFrom: -25, edgeTo: 25, scoreWithin: 15, square: 6, squareRun: 20, phases: Object.freeze([0, 0.25, 0.5, 0.75]) });
/** The check's stimulus: { frames, d } -- d[k] is the edge's signed distance (or the square's position) along its direction at frame k, null in the hold. theta in degrees, +y down; phase shifts x by that many pixels. */
export function isoStimulus(kind, theta, phase = 0, { speed = ISOTROPY.speed } = {}) {   // speed: PART 32 (default 20, Parts 17 and 28 unchanged)
    if (kind !== "edge" && kind !== "square") throw new Error(`lplc2Subunits.isoStimulus: kind is edge or square, got ${JSON.stringify(kind)}`);
    if (!(speed > 0)) throw new Error(`lplc2Subunits.isoStimulus: a speed is a positive number of degrees/s, got ${JSON.stringify(speed)}`);
    const a = (theta * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), v = speed, hs = ISOTROPY.square / 2;
    const from = kind === "edge" ? ISOTROPY.edgeFrom : -ISOTROPY.squareRun, to = kind === "edge" ? ISOTROPY.edgeTo : ISOTROPY.squareRun, T = (to - from) / v;
    const shape = (s) => (kind === "edge" ? (x, y) => (x - phase) * ux + y * uy <= s : (x, y) => Math.abs(x - phase - s * ux) <= hs && Math.abs(y - s * uy) <= hs);
    const n = Math.round(T / FRAME.step), hold = Math.round(STIM.holdS / FRAME.step), frames = [], d = [], first = draw(shape(from));
    for (let k = 0; k < hold; k++) { frames.push(first); d.push(null); }
    for (let k = 1; k <= n; k++) { const s = from + v * k * FRAME.step; frames.push(draw(shape(s))); d.push(s); }
    return { frames, d };
}
/** One frame's score, or null if the frame is not scored (the hold, or an edge farther than scoreWithin from the centre): { e, h, v } -- the field's summed hypot(dh, dv), |dh| and |dv|, per degree of the
 *  edge's chord inside the field (2 sqrt(field^2 - s^2)) for an edge, as they are for the square. */
export function isoFrame(kind, s, dh, dv, field = fieldMask().idx) {
    if (s === null || (kind === "edge" && Math.abs(s) > ISOTROPY.scoreWithin)) return null;
    let E = 0, H = 0, V = 0; for (const i of field) { E += Math.hypot(dh[i], dv[i]); H += Math.abs(dh[i]); V += Math.abs(dv[i]); }
    const F = BALANCE.field, norm = kind === "edge" ? 2 * Math.sqrt(F * F - s * s) : 1;
    return { e: E / norm, h: H / norm, v: V / norm };
}
/** The check's score for one stimulus: { score, dh, dv, frames } -- the edge's mean field energy per degree of chord over the frames within scoreWithin of the centre, or the square's mean field energy per motion frame; dh and dv the mean summed |dh| and |dv| over the same frames. */
export function isoScore(kind, theta, phase = 0) {
    const { frames, d } = isoStimulus(kind, theta, phase), field = fieldMask().idx;
    const m = FE.createModel({ w: FRAME.w, h: FRAME.h, units: [{ x: Math.round(X0), y: Math.round(Y0) }], keepMaps: true });
    let sum = 0, sh = 0, sv = 0, cnt = 0;
    for (let k = 0; k < frames.length; k++) {
        const r = m.step(frames[k]), f = r.maps ? isoFrame(kind, d[k], r.maps.dh, r.maps.dv, field) : null;
        if (!f) continue;
        sum += f.e; sh += f.h; sv += f.v; cnt++;
    }
    if (!cnt) throw new Error("lplc2Subunits.isoScore: no frame scored");
    return { score: sum / cnt, dh: sh / cnt, dv: sv / cnt, frames: cnt };
}
/** k from the eight directions' scores { [theta]: score }: the diagonal mean over the cardinal mean. */
export function isoRatio(byTheta) {
    const mean = (ts) => ts.reduce((a, t) => { if (!Number.isFinite(byTheta[t])) throw new Error(`lplc2Subunits.isoRatio: no score for ${t}`); return a + byTheta[t]; }, 0) / ts.length;
    return mean([45, 135, 225, 315]) / mean([0, 90, 180, 270]);
}

/** PART 19: the radially opposing inhibition -- its field, the registered weight (Part 5's one weight for both signs), the reported weights, and P8's credit factor (Part 18's k = 1.12, squared). */
export const LPI = Object.freeze({ field: 30, weight: 1, reported: Object.freeze([1 / 16, 2 / 3]), creditFactor: 1.2544 });
/** Each arm's territory: the pixels within LPI.field of the centre on the arm's side (x > 0 for +x, x < 0 for -x, y > 0 for +y, y < 0 for -y), not in the arm's own disk. */
export function lpiTerritories(M = masks(), { field = LPI.field } = {}) {
    const out = {}, { w, h } = FRAME;
    for (const [a, side] of [["+x", (x) => x > 0], ["-x", (x) => x < 0], ["+y", (x, y) => y > 0], ["-y", (x, y) => y < 0]]) {
        const own = new Set(M[a]), idx = [];
        for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) { const x = px - X0, y = py - Y0, i = py * w + px; if (x * x + y * y <= field * field && side(x, y) && !own.has(i)) idx.push(i); }
        out[a] = idx;
    }
    return out;
}
/** PART 19'S VERDICT over { S1: peak, ... }: Part 7's P1 to P8, P8 counted only if credited (S11 > creditFactor x S10). */
export function predictions19(p) {
    const base = predictions7(p).predictions, p8 = base.find((x) => x.id === "P8"), credited = p8.holds && p.S11 > LPI.creditFactor * p.S10;
    const failed = base.filter((x) => x.id !== "P8" && !x.holds).map((x) => x.id);
    if (!p8.holds) failed.push("P8"); else if (!credited) failed.push("P8 (not credited)");
    return { predictions: base, p8: !p8.holds ? "P8 FAILS" : credited ? "P8 HOLDS, CREDITED" : "P8 HOLDS, NOT CREDITED", verdict: failed.length ? `NOT SUPPORTED (${failed.join(", ")})` : "SUPPORTED" };
}

/** PART 22: the off-axis periphery term -- the registered weight (Part 5's one weight), the reported weights; the periphery is Part 19's territory and LPI's weight 1 is kept. */
export const OFF_AXIS = Object.freeze({ weight: 1, reported: Object.freeze([1 / 16, 2 / 3]), lpiWeight: 1 });

/** PART 24: the tangential periphery term (weight 1, 1/16 and 2/3 reported, Part 19's weight 1 kept) and P9's share: the looming disc keeps at least LOOMING_SHARE of the uninhibited cell's S7 (a stated choice). */
export const TANGENTIAL = Object.freeze({ weight: 1, reported: Object.freeze([1 / 16, 2 / 3]), lpiWeight: 1 });
export const LOOMING_SHARE = 0.9;
/** PART 24'S VERDICT over { S1: peak, ... } and the uninhibited cell's S7: Part 19's (P1 to P8, P8 credited) and P9. */
export function predictions24(p, uninhibitedS7) {
    if (!(uninhibitedS7 > 0)) throw new Error("lplc2Subunits.predictions24: the uninhibited cell's S7 must be a positive number");
    const v = predictions19(p), p9 = { id: "P9", holds: p.S7 >= LOOMING_SHARE * uninhibitedS7, detail: `S7 at least ${LOOMING_SHARE} of the uninhibited cell's (looming spared)` };
    const failed = []; for (const x of v.predictions) if (x.id !== "P8" && !x.holds) failed.push(x.id);
    if (v.p8 === "P8 FAILS") failed.push("P8"); else if (v.p8 === "P8 HOLDS, NOT CREDITED") failed.push("P8 (not credited)");
    if (!p9.holds) failed.push("P9");
    return { predictions: [...v.predictions, p9], p8: v.p8, share: p.S7 / uninhibitedS7, verdict: failed.length ? `NOT SUPPORTED (${failed.join(", ")})` : "SUPPORTED" };
}

/** PART 26: the angle bin (5 degrees, 18 bins) of a pixel at (x, y) from the cell's centre, the angle folded into 0-90 degrees. */
export const PROFILE_BIN_DEG = 5, PROFILE_BINS = 18;
export function angleBin(x, y) { const a = Math.abs(Math.atan2(y, x)) * 180 / Math.PI, f = a > 90 ? 180 - a : a; return Math.min(PROFILE_BINS - 1, Math.floor(f / PROFILE_BIN_DEG)); }
/** One frame's motion maps into the bins: T (tangential energy, c_t^2 / |m|) and E (|m|), every pixel of every territory counted once per territory, as Part 24's term counts it. Adds into `acc` { T, E }. */
export function tangentialBins(dh, dv, territories, acc = { T: new Array(PROFILE_BINS).fill(0), E: new Array(PROFILE_BINS).fill(0) }) {
    for (const a of ["+x", "-x", "+y", "-y"]) for (const i of territories[a]) {
        const x = (i % FRAME.w) - X0, y = Math.floor(i / FRAME.w) - Y0, r = Math.hypot(x, y), m = Math.hypot(dh[i], dv[i]);
        if (!(m > 0 && r > 0)) continue;
        const ct = (dv[i] * x - dh[i] * y) / r, b = angleBin(x, y); acc.T[b] += (ct * ct) / m; acc.E[b] += m;
    }
    return acc;
}
/** A stimulus's frames through layer 1, every frame's maps into the bins: { T, E } summed. */
export function tangentialProfile(frames, territories = lpiTerritories()) {
    const m = FE.createModel({ w: FRAME.w, h: FRAME.h, units: [{ x: Math.round(X0), y: Math.round(Y0) }], keepMaps: true }), acc = { T: new Array(PROFILE_BINS).fill(0), E: new Array(PROFILE_BINS).fill(0) };
    for (const f of frames) { const r = m.step(f); if (r.maps) tangentialBins(r.maps.dh, r.maps.dv, territories, acc); }
    return acc;
}
/** PART 26'S READING from S7's and S1's profiles: the shares, the between / at ratio (bins centred 15-30 and 60-75 degrees against 0-5, 40-50 and 85-90), and the reading. */
export function readProfile(p7, p1) {
    const share = (p, bins) => { let t = 0, e = 0; for (const b of bins) { t += p.T[b]; e += p.E[b]; } return e > 0 ? t / e : 0; };
    const all = [...Array(PROFILE_BINS).keys()], perBin = all.map((b) => (p7.E[b] > 0 ? p7.T[b] / p7.E[b] : 0));
    const mean = (bins) => bins.reduce((x, b) => x + perBin[b], 0) / bins.length;
    const between = mean([3, 4, 5, 12, 13, 14]), at = mean([0, 8, 9, 17]), share7 = share(p7, all), share1 = share(p1, all);
    const ratio = at > 0 ? between / at : Infinity, detector = ratio >= 2 && share1 <= share7 / 2;
    return { share7, share1, perBin, between, at, ratio, reading: detector ? "THE MISS IS THE DETECTOR'S" : "NOT SHOWN" };
}

/** PART 28: the straight-edge directions (0 to 90 by 5 degrees). */
export const EDGE_THETAS = Object.freeze(Array.from({ length: 19 }, (_, k) => 5 * k));
/** One frame's sums across a direction theta (degrees): T = c_perp^2 / |m|, c_perp the component of (dh, dv) perpendicular to theta; E = |m|; over the pixel indices `idx`. Adds into `acc` { T, E }. */
export function directionSums(dh, dv, idx, theta, acc = { T: 0, E: 0 }) {
    const a = (theta * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a);
    for (const i of idx) { const m = Math.hypot(dh[i], dv[i]); if (!(m > 0)) continue; const c = dv[i] * ux - dh[i] * uy; acc.T += (c * c) / m; acc.E += m; }
    return acc;
}
/** Part 17's straight edge at theta and a phase through layer 1, the frames with the edge within ISOTROPY.scoreWithin of the centre, summed over the 30 degree field: { T, E }. */
export function edgeDirectionShare(theta, phase = 0, { speed = ISOTROPY.speed, model = null } = {}) {   // `model` (step(frame) -> { maps }) only for the gate: the check runs layer 1
    const { frames, d } = isoStimulus("edge", theta, phase, { speed }), field = fieldMask().idx, acc = { T: 0, E: 0 };
    const m = model || FE.createModel({ w: FRAME.w, h: FRAME.h, units: [{ x: Math.round(X0), y: Math.round(Y0) }], keepMaps: true });
    for (let k = 0; k < frames.length; k++) { const r = m.step(frames[k]); if (r.maps && d[k] !== null && Math.abs(d[k]) <= ISOTROPY.scoreWithin) directionSums(r.maps.dh, r.maps.dv, field, theta, acc); }
    return acc;
}
/** PART 28'S READING: the straight edge's shares by theta ({ [theta]: { T, E } } summed over phases) against Part 27's disc profile ({ T, E } by 5 degree bin): the 25-65 means, the 45 degree comparison, the reading. */
export function readStraightEdge(byTheta, disc) {
    const share = (x) => (x.E > 0 ? x.T / x.E : 0), edge = EDGE_THETAS.map((t) => share(byTheta[t])), discBin = disc.T.map((t, b) => (disc.E[b] > 0 ? t / disc.E[b] : 0));
    const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const edgeMid = mean([25, 30, 35, 40, 45, 50, 55, 60, 65].map((t) => edge[t / 5])), discMid = mean([5, 6, 7, 8, 9, 10, 11, 12].map((b) => discBin[b])), edge45 = edge[9], disc45 = mean([discBin[8], discBin[9]]);
    const reading = edgeMid <= discMid / 2 && edge45 <= disc45 / 2 ? "THE CURVATURE" : edgeMid >= 0.75 * discMid ? "EVERY OBLIQUE EDGE" : "IN BETWEEN";
    return { edge, discBin, edgeMid, discMid, edge45, disc45, reading };
}

/** PART 30: the radius bins (5-10, ..., 25-30 degrees) and the disc's radius at each of S7's frames (2.5 through the first hold, 2.5 + 10 t while it moves, 30 through the last hold). */
export const RADIUS_BINS = Object.freeze([[5, 10], [10, 15], [15, 20], [20, 25], [25, 30]]);
export function S7_RADIUS(k) {
    const hold = Math.round(STIM.holdS / FRAME.step), T = (STIM.discTo - STIM.discFrom) / 2 / STIM.discSpeed, n = Math.round(T / FRAME.step), r0 = STIM.discFrom / 2, r1 = STIM.discTo / 2;
    if (k < hold) return r0; if (k < hold + n - 1) return r0 + STIM.discSpeed * (k - hold + 1) * FRAME.step; return r1;
}
/** The bin index of a radius (null under 5 or over 30; 30 itself in the last bin). */
export const radiusBin = (r) => { for (let b = 0; b < RADIUS_BINS.length; b++) { const [lo, hi] = RADIUS_BINS[b]; if (r >= lo && (r < hi || (b === RADIUS_BINS.length - 1 && r <= hi))) return b; } return null; };
/** Frames through layer 1, each frame's tangential sums over `idx` (every pixel once) added to its radius bin: { T, E } by bin. */
export function radiusProfile(frames, radiusOf, idx = fieldMask().idx, model = null) {   // `model` (an object with step(frame) -> { maps }) only for the gate: the check runs layer 1
    const m = model || FE.createModel({ w: FRAME.w, h: FRAME.h, units: [{ x: Math.round(X0), y: Math.round(Y0) }], keepMaps: true }), acc = { T: RADIUS_BINS.map(() => 0), E: RADIUS_BINS.map(() => 0) };
    for (let k = 0; k < frames.length; k++) {
        const r = m.step(frames[k]), b = radiusBin(radiusOf(k)); if (!r.maps || b === null) continue;
        for (const i of idx) { const x = (i % FRAME.w) - X0, y = Math.floor(i / FRAME.w) - Y0, rr = Math.hypot(x, y), mm = Math.hypot(r.maps.dh[i], r.maps.dv[i]); if (!(mm > 0 && rr > 0)) continue; const ct = (r.maps.dv[i] * x - r.maps.dh[i] * y) / rr; acc.T[b] += (ct * ct) / mm; acc.E[b] += mm; }
    }
    return acc;
}
/** PART 30'S READING: the share by bin, and THE GRID'S CURVATURE iff the last bin is at most half the first AND no bin rises more than 10 % over the one before. */
export function readRadius(p) {
    const share = p.T.map((t, b) => (p.E[b] > 0 ? t / p.E[b] : 0)), overall = p.E.reduce((a, b) => a + b, 0) > 0 ? p.T.reduce((a, b) => a + b, 0) / p.E.reduce((a, b) => a + b, 0) : 0;
    const halves = share[share.length - 1] <= share[0] / 2, monotone = share.every((x, b) => b === 0 || x <= 1.1 * share[b - 1]);
    return { share, overall, halves, monotone, reading: halves && monotone ? "THE GRID'S CURVATURE" : "NOT THE GRID'S CURVATURE" };
}

/** PART 32: the slow edge's speed (the disc's edge speed) and the reading's lines. */
export const SPEED_CHECK = Object.freeze({ speed: 10, likeDisc: 0.75, at45: 0.5, notSpeed: 1.5 });
/** PART 32'S READING: the 10 degrees/s edge ({ [theta]: { T, E } }) against Part 27's disc profile and Part 28's 20 degrees/s edge. */
export function readSpeed(slowByTheta, disc, fastByTheta) {
    const slow = readStraightEdge(slowByTheta, disc), fast = readStraightEdge(fastByTheta, disc);
    const likeDisc = slow.edgeMid >= SPEED_CHECK.likeDisc * slow.discMid && slow.edge45 >= SPEED_CHECK.at45 * slow.disc45, notSpeed = slow.edgeMid <= SPEED_CHECK.notSpeed * fast.edgeMid;
    return { slow: slow.edge, slowMid: slow.edgeMid, slow45: slow.edge45, fastMid: fast.edgeMid, discMid: slow.discMid, disc45: slow.disc45, reading: likeDisc ? "THE SPEED" : notSpeed ? "NOT THE SPEED" : "IN PART" };
}

/** PART 34 (the zone check, registered first): the band either side of the moving edge (degrees), the straight edge's directions and speed, and the reading's lines. */
export const ZONE = Object.freeze({ band: 1.5, thetas: Object.freeze([25, 30, 35, 40, 45, 50, 55, 60, 65]), speed: 10, behindPart: 0.5, behindRatio: 2, atPart: 0.5, atShare: 0.75 });
export const ZONES = Object.freeze(["at", "behind", "ahead"]);
/** A pixel's zone from its signed distance to the edge (negative: behind, on the dark side): 0 AT (|d| at most the band), 1 BEHIND, 2 AHEAD. */
export const zoneOf = (d, band = ZONE.band) => (Math.abs(d) <= band ? 0 : d < 0 ? 1 : 2);
/** S7's frames through layer 1 on Part 31's frames (radius 5 to 30), every pixel of `idx` once, its tangential sums (as radiusProfile reads them) into its zone by rr - R; the AT zone also by Part 27's angle bins.
 *  Returns { T [3], E [3], atBins { T [18], E [18] } }. */
export function discZones(frames, radiusOf, idx = fieldMask().idx, model = null) {   // `model` (an object with step(frame) -> { maps }) only for the gate: the check runs layer 1
    const m = model || FE.createModel({ w: FRAME.w, h: FRAME.h, units: [{ x: Math.round(X0), y: Math.round(Y0) }], keepMaps: true });
    const acc = { T: [0, 0, 0], E: [0, 0, 0], atBins: { T: new Array(PROFILE_BINS).fill(0), E: new Array(PROFILE_BINS).fill(0) } };
    for (let k = 0; k < frames.length; k++) {
        const r = m.step(frames[k]), R = radiusOf(k); if (!r.maps || radiusBin(R) === null) continue;
        for (const i of idx) {
            const x = (i % FRAME.w) - X0, y = Math.floor(i / FRAME.w) - Y0, rr = Math.hypot(x, y), mm = Math.hypot(r.maps.dh[i], r.maps.dv[i]); if (!(mm > 0 && rr > 0)) continue;
            const ct = (r.maps.dv[i] * x - r.maps.dh[i] * y) / rr, t = (ct * ct) / mm, z = zoneOf(rr - R);
            acc.T[z] += t; acc.E[z] += mm;
            if (z === 0) { const b = angleBin(x, y); acc.atBins.T[b] += t; acc.atBins.E[b] += mm; }
        }
    }
    return acc;
}
/** Part 32's straight edge at theta and a phase, scored as edgeDirectionShare (frames within ISOTROPY.scoreWithin, the field, T across theta), each pixel into its zone by its signed distance from the edge's
 *  line ((x - phase) cos theta + y sin theta - s; the dark side negative). Returns { T [3], E [3] }. */
export function edgeZones(theta, phase = 0, { speed = ZONE.speed, model = null } = {}) {   // `model` only for the gate
    const { frames, d } = isoStimulus("edge", theta, phase, { speed }), field = fieldMask().idx, acc = { T: [0, 0, 0], E: [0, 0, 0] }, a = (theta * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a);
    const m = model || FE.createModel({ w: FRAME.w, h: FRAME.h, units: [{ x: Math.round(X0), y: Math.round(Y0) }], keepMaps: true });
    for (let k = 0; k < frames.length; k++) {
        const r = m.step(frames[k]); if (!r.maps || d[k] === null || Math.abs(d[k]) > ISOTROPY.scoreWithin) continue;
        for (const i of field) {
            const mm = Math.hypot(r.maps.dh[i], r.maps.dv[i]); if (!(mm > 0)) continue;
            const x = (i % FRAME.w) - X0, y = Math.floor(i / FRAME.w) - Y0, c = r.maps.dv[i] * ux - r.maps.dh[i] * uy, z = zoneOf((x - phase) * ux + y * uy - d[k]);
            acc.T[z] += (c * c) / mm; acc.E[z] += mm;
        }
    }
    return acc;
}
/** PART 34'S READING on the disc's zones (and the straight edge's, { T [3], E [3] } summed, reported): each zone's share, its part of T and of E, the overall share, the AT zone's 25-65 mean by angle bin, and the reading. */
export function readZones(disc, edge = null) {
    const sum = (a) => a.reduce((x, y) => x + y, 0), split = (z) => { const T = sum(z.T), E = sum(z.E); return { share: z.T.map((t, k) => (z.E[k] > 0 ? t / z.E[k] : 0)), partT: z.T.map((t) => (T > 0 ? t / T : 0)), partE: z.E.map((e) => (E > 0 ? e / E : 0)), overall: E > 0 ? T / E : 0, T, E }; };
    const d = split(disc), atBin = disc.atBins ? disc.atBins.T.map((t, b) => (disc.atBins.E[b] > 0 ? t / disc.atBins.E[b] : 0)) : null, atMid = atBin ? [5, 6, 7, 8, 9, 10, 11, 12].reduce((x, b) => x + atBin[b], 0) / 8 : null;
    const behind = d.partT[1] >= ZONE.behindPart && d.share[1] >= ZONE.behindRatio * d.share[0], at = d.partT[0] >= ZONE.atPart && d.share[0] >= ZONE.atShare * d.overall;
    return { disc: d, edge: edge ? split(edge) : null, atBin, atMid, reading: behind ? "BEHIND THE EDGE" : at ? "AT THE EDGE" : "SPREAD" };
}

/** PART 36 (the diamond check, registered first): an expanding dark square turned 45 degrees, |x| + |y| at most sqrt 2 h, h the perpendicular distance to each edge following S7's radius (2.5 held, 2.5 + 10 t to 30, 30 held;
 *  tagged by S7_RADIUS). A check stimulus, never a registered one. Returns { frames, motionS }. */
export function diamondStimulus() {
    const T = (STIM.discTo - STIM.discFrom) / 2 / STIM.discSpeed, r0 = STIM.discFrom / 2, h = (t) => r0 + STIM.discSpeed * t;
    return { frames: moving((t) => { const rho = Math.SQRT2 * h(t); return (x, y) => Math.abs(x) + Math.abs(y) <= rho; }, T), motionS: T };
}
/** The diamond's frames through layer 1 on Part 31's frames (h 5 to 30), every pixel of `idx` once, in its zone by (|x| + |y|) / sqrt 2 - h; T across the edge's normal (sign x, sign y) / sqrt 2. The AT zone also by
 *  Part 27's angle bins, and read radially (across the line from the centre, as the disc was) for the report. Returns { T [3], E [3], atBins { T, E }, atRadial { T, E } }. */
export function diamondZones(frames, hOf, idx = fieldMask().idx, model = null) {   // `model` only for the gate
    const m = model || FE.createModel({ w: FRAME.w, h: FRAME.h, units: [{ x: Math.round(X0), y: Math.round(Y0) }], keepMaps: true });
    const acc = { T: [0, 0, 0], E: [0, 0, 0], atBins: { T: new Array(PROFILE_BINS).fill(0), E: new Array(PROFILE_BINS).fill(0) }, atRadial: { T: new Array(PROFILE_BINS).fill(0), E: new Array(PROFILE_BINS).fill(0) } };
    for (let k = 0; k < frames.length; k++) {
        const r = m.step(frames[k]), h = hOf(k); if (!r.maps || radiusBin(h) === null) continue;
        for (const i of idx) {
            const x = (i % FRAME.w) - X0, y = Math.floor(i / FRAME.w) - Y0, dh = r.maps.dh[i], dv = r.maps.dv[i], mm = Math.hypot(dh, dv); if (!(mm > 0) || x === 0 || y === 0) continue;
            const nx = Math.sign(x) / Math.SQRT2, ny = Math.sign(y) / Math.SQRT2, c = dv * nx - dh * ny, t = (c * c) / mm, z = zoneOf((Math.abs(x) + Math.abs(y)) / Math.SQRT2 - h);
            acc.T[z] += t; acc.E[z] += mm;
            if (z === 0) { const b = angleBin(x, y), rr = Math.hypot(x, y), ct = (dv * x - dh * y) / rr; acc.atBins.T[b] += t; acc.atBins.E[b] += mm; acc.atRadial.T[b] += (ct * ct) / mm; acc.atRadial.E[b] += mm; }
        }
    }
    return acc;
}
/** PART 36'S READING: the diamond's AT shares by angle against the disc's AT bins (Part 35's file): the 25-65 means (bins 5 to 12), the 40-50 means (bins 8 and 9), and the reading. */
export const DIAMOND = Object.freeze({ shape: 0.5, closed: 0.75 });
export function readDiamond(dia, discAtBins) {
    const per = (b) => b.T.map((t, k) => (b.E[k] > 0 ? t / b.E[k] : 0)), mid = (s) => [5, 6, 7, 8, 9, 10, 11, 12].reduce((x, k) => x + s[k], 0) / 8, at45 = (s) => (s[8] + s[9]) / 2;
    const d = per(dia.atBins), dr = per(dia.atRadial), c = per(discAtBins), dMid = mid(d), cMid = mid(c), d45 = at45(d), c45 = at45(c);
    const reading = dMid <= DIAMOND.shape * cMid && d45 <= DIAMOND.shape * c45 ? "THE CIRCLE'S SHAPE" : dMid >= DIAMOND.closed * cMid ? "ANY CLOSED GROWING EDGE" : "IN BETWEEN";
    return { diamond: d, radial: dr, disc: c, dMid, cMid, d45, c45, zones: readZones(dia), reading };
}

/** PART 38 (the pairing check, registered first): dh and dv moved to the pixel's centre. dh[i] correlates i with i + 1 (half a pixel right), dv[i] i with i + w (half a pixel down); the centre pairing averages the two
 *  either side: dh_c[i] = (dh[i - 1] + dh[i]) / 2, dv_c[i] = (dv[i - w] + dv[i]) / 2, a neighbour outside the frame 0. Returns { dh, dv } (new arrays). */
export function centreMaps(dh, dv, w = FRAME.w, h = FRAME.h) {
    const n = w * h, ch = new Float64Array(n), cv = new Float64Array(n);
    for (let i = 0; i < n; i++) { const x = i % w; ch[i] = ((x > 0 ? dh[i - 1] : 0) + dh[i]) / 2; cv[i] = ((i >= w ? dv[i - w] : 0) + dv[i]) / 2; }
    return { dh: ch, dv: cv };
}
/** The quadrant of a pixel (image +y down): 0 (+x, +y), 1 (-x, +y), 2 (-x, -y), 3 (+x, -y). */
export const quadrantOf = (x, y) => (x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2);
/** The two stimuli's geometry: the distance that is compared with the frame's radius tag, and the normal the tangential part is taken across. */
export const PAIRING_KINDS = Object.freeze({
    disc: Object.freeze({ dist: (x, y) => Math.hypot(x, y), normal: (x, y) => { const r = Math.hypot(x, y); return [x / r, y / r]; } }),
    diamond: Object.freeze({ dist: (x, y) => (Math.abs(x) + Math.abs(y)) / Math.SQRT2, normal: (x, y) => [Math.sign(x) / Math.SQRT2, Math.sign(y) / Math.SQRT2] }),
});
/** A stimulus's frames through layer 1 on Part 31's frames (tag 5 to 30), every pixel of `idx` once, T = c^2 / |m| across the kind's normal and E = |m|, by quadrant, in the AT zone and over the whole field, for
 *  BOTH pairings from the same maps. Returns { index: { at { T [4], E [4] }, all { T, E } }, centre: { ... } }. */
export function pairingZones(frames, kind, radiusOf = S7_RADIUS, idx = fieldMask().idx, model = null) {   // `model` only for the gate
    const K = PAIRING_KINDS[kind]; if (!K) throw new Error(`lplc2Subunits.pairingZones: kind is disc or diamond, got ${JSON.stringify(kind)}`);
    const m = model || FE.createModel({ w: FRAME.w, h: FRAME.h, units: [{ x: Math.round(X0), y: Math.round(Y0) }], keepMaps: true }), blank = () => ({ at: { T: [0, 0, 0, 0], E: [0, 0, 0, 0] }, all: { T: [0, 0, 0, 0], E: [0, 0, 0, 0] } });
    const acc = { index: blank(), centre: blank() };
    for (let k = 0; k < frames.length; k++) {
        const r = m.step(frames[k]), R = radiusOf(k); if (!r.maps || radiusBin(R) === null) continue;
        const C = centreMaps(r.maps.dh, r.maps.dv);
        for (const i of idx) {
            const x = (i % FRAME.w) - X0, y = Math.floor(i / FRAME.w) - Y0; if (x === 0 || y === 0) continue;
            const [nx, ny] = K.normal(x, y), q = quadrantOf(x, y), at = zoneOf(K.dist(x, y) - R) === 0;
            for (const [name, dh, dv] of [["index", r.maps.dh, r.maps.dv], ["centre", C.dh, C.dv]]) {
                const mm = Math.hypot(dh[i], dv[i]); if (!(mm > 0)) continue;
                const c = dv[i] * nx - dh[i] * ny, t = (c * c) / mm, a = acc[name];
                a.all.T[q] += t; a.all.E[q] += mm; if (at) { a.at.T[q] += t; a.at.E[q] += mm; }
            }
        }
    }
    return acc;
}
/** PART 38'S READING on the CENTRE pairing: { disc, diamond } each pairingZones' result. The shares by quadrant and overall, both pairings, and the reading. */
export const PAIRING = Object.freeze({ diamondAt: 0.02, spread: 1.5, part35: 0.1377, half: 0.5, notPairing: 0.75 });
export function readPairing({ disc, diamond }) {
    const sh = (z) => ({ q: z.T.map((t, k) => (z.E[k] > 0 ? t / z.E[k] : 0)), overall: z.E.reduce((a, b) => a + b, 0) > 0 ? z.T.reduce((a, b) => a + b, 0) / z.E.reduce((a, b) => a + b, 0) : 0 });
    const out = {}; for (const [k, v] of [["disc", disc], ["diamond", diamond]]) out[k] = { index: { at: sh(v.index.at), all: sh(v.index.all) }, centre: { at: sh(v.centre.at), all: sh(v.centre.all) } };
    const dq = out.diamond.centre.at.q, cq = out.disc.centre.at.q, cAll = out.disc.centre.at.overall, lo = Math.min(...cq), hi = Math.max(...cq);
    const even = hi <= PAIRING.diamondAt || (lo > 0 && hi / lo <= PAIRING.spread);
    const pairing = dq.every((x) => x <= PAIRING.diamondAt) && even && cAll <= PAIRING.half * PAIRING.part35, notPairing = cAll >= PAIRING.notPairing * PAIRING.part35;
    return { ...out, even, reading: pairing ? "THE PAIRING" : notPairing ? "NOT THE PAIRING" : "IN PART" };
}
