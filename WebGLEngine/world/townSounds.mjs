// WebGLEngine/world/townSounds.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townSounds-selfcheck.mjs.
//
// WHAT YOUR OWN TOWN SOUNDS LIKE (2026-12-31, the owner: "yes, start on sound in my own town"), the sums, without a page: what is out there to be heard at this hour and in this weather, the notes of a bird, a cricket's chirp, how loud tyres are, and when a foot comes down.
// Nothing of it is a recording and nothing is fetched for it but the engine (vendor/firing-order). The birds and crickets are made up, and are of no kind that lives there. ui/myTownSound.mjs plays it.
"use strict";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** The same numbers for the same seed. */
export const dice = (seed) => { let r = seed >>> 0 || 1; return () => { r = (r + 0x6d2b79f5) >>> 0; let t = r; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/**
 * How much there is to hear, 0 to 1 each. sky: { hour, day: { rise, set }, rain, snow, wind, white: lying snow, tempF: where it is known, bolts }; high: metres from the ear to the ground.
 * Birds sing by day, most of all after sunrise, and less in the wet; crickets when it is dark, warm and dry: where it is known to be colder than 50 F there are none, nor on snow.
 */
export function heard({ hour = 12, day = { rise: 6, set: 18 }, rain = 0, snow = 0, wind = 0.2, white = 0, tempF = null, bolts = 0 } = {}, high = 1.7) {
    const near = clamp(1.15 - high / 130, 0, 1), h = ((hour % 24) + 24) % 24, up = ease(day.rise - 0.8, day.rise + 0.2, h) * (1 - ease(day.set - 0.2, day.set + 0.6, h)), dawn = Math.exp(-(((h - day.rise - 0.6) / 1.3) ** 2)), dark = 1 - ease(day.rise - 1.2, day.rise - 0.2, h) * (1 - ease(day.set + 0.2, day.set + 1.2, h)), wet = 1 - 0.85 * clamp(rain * 1.6, 0, 1), cold = snow > 0.05 || white > 0.2, warm = cold ? 0 : tempF === null || tempF === undefined ? 1 : ease(48, 58, tempF);
    return { birds: near * up * (0.45 + 0.55 * dawn) * wet * (bolts > 0 ? 0.15 : 1) * (cold ? 0.35 : 1), crickets: near * dark * warm * (1 - clamp(rain * 2.5, 0, 1)) * (bolts > 0 ? 0.3 : 1), rain: clamp(rain, 0, 1), wind: clamp((wind - 0.12) / 1.3, 0, 1) * (0.6 + 0.4 * (1 - near)), near };
}
/** One bird's song: [{ at, long: s, from, to: Hz, loud }]. Each bird has a tune of its own and keeps to it. */
export function songOf(seed, turn = 0) {
    const own = dice(seed), kind = Math.floor(own() * 4), base = 2100 + 2300 * own(), slip = own(), r = dice(seed * 31 + turn + 1), out = []; let t = 0; const put = (long, from, to, loud = 1, gap = 0.05) => { out.push({ at: t, long, from: clamp(from, 900, 9000), to: clamp(to, 900, 9000), loud }); t += long + gap; };
    if (kind === 0) for (let i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) { put(0.16, base * 1.25, base, 1, 0.04); put(0.2, base * 0.94, base * 0.9, 0.8, 0.16); }   // two notes, falling, again and again
    else if (kind === 1) for (let i = 0, n = 6 + Math.floor(r() * 9); i < n; i++) put(0.045, base * (1.1 + 0.4 * slip), base * 0.95, 0.5 + 0.5 * Math.sin(Math.PI * (i + 0.5) / n), 0.035);   // a trill
    else if (kind === 2) for (let i = 0, n = 3 + Math.floor(r() * 4); i < n; i++) { const f = base * (0.8 + 0.5 * r()); put(0.09 + 0.14 * r(), f, f * (0.8 + 0.45 * r()), 0.6 + 0.4 * r(), 0.03 + 0.09 * r()); }   // it warbles
    else { put(0.3, base * 0.8, base * 1.15, 0.9, 0.06); put(0.12, base * 1.3, base * 1.05, 1, 0.05); put(0.12, base * 1.3, base * 1.05, 1, 0.2); }
    return out;
}
/** A cricket, `secs` long and without a seam: three or four beats of a wing, and a rest. Samples, -1 to 1. */
export function cricket(seed, rate = 24000, secs = 2) {
    const r = dice(seed), hz = Math.round((4100 + 700 * r()) * secs) / secs, chirps = Math.round((2 + 1.2 * r()) * secs), beats = 3 + Math.floor(r() * 2), n = Math.round(rate * secs), d = new Float32Array(n), long = secs / chirps, beat = 0.017, gap = 0.012; for (let c = 0; c < chirps; c++) for (let b = 0; b < beats; b++) { const at = Math.round((c * long + b * (beat + gap)) * rate), m = Math.round(beat * rate); for (let i = 0; i < m && at + i < n; i++) { const e = Math.sin(Math.PI * i / m) ** 2, p = 2 * Math.PI * hz * (at + i) / rate; d[at + i] = e * (0.85 * Math.sin(p) + 0.15 * Math.sin(2 * p)) * (0.7 + 0.3 * b / beats); } } return d;
}
/** How loud the tyres of something are that goes v m/s, by itself 1 at 50 km/h; louder on a wet street, quiet on snow. */
export const tyres = (v, { rain = 0, white = 0 } = {}, kind = 1) => kind * clamp(v / 13.9, 0, 1.6) ** 1.7 * (1 + 0.8 * clamp(rain, 0, 1)) * (1 - 0.7 * clamp(white, 0, 1));
/** How much of a sound is left so many metres off; 1 within two metres, and nothing at `far`. */
export const left = (d, far = 70) => (d >= far ? 0 : (1 - (d / far) ** 2) / (1 + (Math.max(0, d - 2) / 6) ** 1.5));
/** The nearest few of what moves, the nearest first: [{ body, d }]. y: how high the ear is above the street. */
export const nearest = (all, ear, most, far = 70, y = 0) => all.map((body) => ({ body, d: Math.hypot(body.x - ear.x, body.z - ear.z, y) })).filter((q) => q.d < far).sort((a, b) => a.d - b.d).slice(0, most);
/** When a foot comes down: step(metres walked, speed in m/s, on) returns 0, or 1 or 2 for the left and the right foot. on: what one walks on. */
export function createFeet() { let far = 0, foot = 1; return { step(d, v) { if (!(v > 0.25) || d > 2) { far = Math.min(far, 0.4); return 0; } far += d; if (far < (v > 3.5 ? 1.15 : 0.74)) return 0; far = 0; foot = 3 - foot; return foot; } }; }
/** What a step sounds like: { hz, q, long, loud }. ground: "street", "path", "grass"; white: lying snow; wet: rain. */
export function footfall(ground, { white = 0, rain = 0, fast = false } = {}) { const s = white > 0.35 ? { hz: 1500, q: 0.6, long: 0.17, loud: 0.5 } : ground === "street" ? { hz: 950, q: 0.9, long: 0.055, loud: 0.62 } : ground === "path" ? { hz: 1900, q: 0.5, long: 0.09, loud: 0.5 } : { hz: 620, q: 0.5, long: 0.11, loud: 0.32 }; if (rain > 0.2 && white <= 0.35) { s.hz *= 1.5; s.long += 0.04; } if (fast) s.loud *= 1.5; return s; }
