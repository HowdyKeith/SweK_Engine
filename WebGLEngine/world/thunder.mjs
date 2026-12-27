// WebGLEngine/world/thunder.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/thunder-selfcheck.mjs.
//
// WHAT AN EAR HEARS OF ONE FLASH OF world/stormLight.mjs: worked out from its own channel, piece by piece, and from nothing recorded. Published physics; no code of anybody's was read for it.
//   * A stroke heats the whole channel at once, and every point of it sends out one N-shaped wave of pressure: a jump up, a straight fall through nothing, a jump back. All leave together and arrive one after the other, by their
//     distance: thunder is that N spread out by the shape of the channel (Ribner & Roy 1982, J. Acoust. Soc. Am. 72, 1911). So a piece seen broadside cracks, and one that points at the ear gives a push and, later, a pull.
//   * How long the N lasts goes with the root of the energy in a metre of channel: thunder is loudest at 0.63 c (P0 / E)^1/2 (Few 1969, J. Geophys. Res. 74, 6926; so given in Geophys. J. Int. 233, 107, 2023). Flashes to the ground
//     were measured to be loudest about 50 hertz (Holmes et al. 1971, so given by Farges & Blanc 2010, 10.1029/2009JA014700), which is 1.9 million joules a metre. That is taken here for a first stroke.
//   * A later stroke runs down the bare channel, with the share of the charge that it carries in the light as well; a branch, drawn half as wide, has an N half as long. Both are this file's choice, and so is one constant for how fast
//     the air wears the edges of the N away: 1.4 decibels in a kilometre, times the square of the kilohertz.
// LEFT OUT: what comes back from the ground and the hills, what rumbles on inside the cloud, and how a strong wave is drawn out on its way. Pure: no node import, no DOM.
"use strict";
import { CHARGE } from "./stormLight.mjs";

export const AIR = Object.freeze({ sound: 340, pressure: 101325, wear: 1.4 });                 // metres a second; pascals; decibels in a kilometre at one kilohertz
export const THUNDER = Object.freeze({ peak: 50, rate: 22050, few: 0.63, ofN: 0.6626 });        // hertz; samples a second; Few's number; an N of length T is loudest at 0.6626 / T
const BENT = 1e-4;                                                                                 // seconds: how much sooner a part's middle may be heard than its ends say
/** Joules in a metre of a channel whose thunder is loudest at `hz`; and how long its N lasts (s) for so many joules a metre. */
export const energyFor = (hz) => AIR.pressure * ((THUNDER.few * AIR.sound) / hz) ** 2;
export const lengthOfN = (joules) => (THUNDER.ofN / (THUNDER.few * AIR.sound)) * Math.sqrt(joules / AIR.pressure);
/** The N of length T, from 1 at -T/2 to -1 at T/2, summed up twice from the left: its first sum is a hill of height T/4, its second a slope that ends at T²/6. */
const twice = (t, T) => (t <= -T / 2 ? 0 : t >= T / 2 ? (T * T) / 6 : (T * t) / 4 - (t * t * t) / (3 * T) + (T * T) / 12);
/** How long the edges are after so many metres (s): the wear of the air, as a box of the same spread that is slid along the N. */
export const edge = (metres) => Math.sqrt((12 * 2 * AIR.wear * Math.log(10) * metres) / 20e9) / (2 * Math.PI);
/** The pressure `t` seconds after the middle of a piece's sound arrives. T: its N; w: how much later one of its ends is heard than the other; e: its edges. The N's mean over w and over e, in one formula: its second sum, four times. */
export function pieceAt(t, T, w, e) {
    const a = Math.max(w, 1e-7), b = Math.max(e, 1e-7); return (twice(t + (a + b) / 2, T) - twice(t + (a - b) / 2, T) - twice(t - (a - b) / 2, T) + twice(t - (a + b) / 2, T)) / (a * b);
}
/**
 * The thunder of a flash for an ear at [x, y, z] (cm): { after: seconds from the first stroke to the first sound, rate, samples (Float32Array), loudest }. A sample of 1 is what one metre of channel does a metre away.
 * segs: the pieces to go by, stormLight's 8 numbers each (`finer(flash)` has more kinks, and it is kinks that rumble). 10 to 25 ms of work. A long piece near by is cut: its middle is nearer than its two ends say, and is heard sooner.
 */
export function makeThunder(flash, ear = [0, 0, 0], { segs = flash.segs, rate = THUNDER.rate } = {}) {
    const n = segs.length / 8, far = (o) => Math.hypot(segs[o] - ear[0], segs[o + 1] - ear[1], segs[o + 2] - ear[2]) / 100, first = lengthOfN(energyFor(THUNDER.peak)), later = first * Math.sqrt(CHARGE.subsequent / CHARGE.first), t0 = flash.strokes[0].t;
    let near = Infinity, most = 0; for (let i = 0; i < 8 * n; i += 4) { const d = far(i); near = Math.min(near, d); most = Math.max(most, d); }
    if (!(near > 5)) throw new Error("makeThunder: the channel is less than five metres from the ear"); const rim = (first + edge(most)) / 2, after = near / AIR.sound - rim, last = flash.strokes[flash.strokes.length - 1].t - t0;
    const samples = new Float32Array(Math.ceil((last + most / AIR.sound + rim - after) * rate) + 1);
    for (let o = 0; o < 8 * n; o += 8) {
        const main = segs[o + 7] > 0.5, long = Math.hypot(segs[o + 4] - segs[o], segs[o + 5] - segs[o + 1], segs[o + 6] - segs[o + 2]) / 100, parts = Math.ceil(long / Math.sqrt(8 * BENT * AIR.sound * Math.min(far(o), far(o + 4)))); let a = far(o);
        for (let q = 1; q <= parts; q++) {
            const u = q / parts, b = Math.hypot(...[0, 1, 2].map((i) => segs[o + i] + u * (segs[o + 4 + i] - segs[o + i]) - ear[i])) / 100, d = (a + b) / 2, w = Math.abs(a - b) / AIR.sound, e = Math.max(edge(d), 1 / rate), much = long / parts / d; a = b;
            flash.strokes.forEach((s, k) => {
                if (k && !main) return; const T = k ? later : main ? first : first / 2, mid = s.t - t0 + d / AIR.sound - after, half = (T + w + e) / 2, to = Math.min(samples.length - 1, Math.floor((mid + half) * rate));
                for (let j = Math.max(0, Math.ceil((mid - half) * rate)); j <= to; j++) samples[j] += much * pieceAt(j / rate - mid, T, w, e);
            });
        }
    }
    let loudest = 0; for (const x of samples) loudest = Math.max(loudest, Math.abs(x)); return { after, rate, samples, loudest };
}
