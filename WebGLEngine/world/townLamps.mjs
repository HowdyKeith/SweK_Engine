// WebGLEngine/world/townLamps.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- THE TOWN'S STREET LAMPS FOLLOW THE OWNER'S REAL LAMPS: which lamp in the street stands for which at home, and how it shines.
//
// Keith chose it of four rounds: "items 1, 2, 3, and 4", the fourth "Town lights that follow your real lamps".
// Up to MOST of the lights in "my home" (never a plug, a fan or a blind) get a street lamp each, the nearest to the room first, and keep it as long as the list stays the same. That lamp then does what the real one says it does, day and night: on, off,
// its colour, how bright. A lamp nobody can ask, or one that is away, stands for nothing, and its street lamp keeps the town's hours like all the others.
// A LAMP THAT IS LIT TELLS WHO IS AT HOME, so nobody sees this but the owner and the friends who may use the lamps anyway (the list they get from the bridge is empty otherwise), and it stops while the page is live on the air. Pure. Gate: tools/ship/townLamps-selfcheck.mjs.
"use strict";
export const MOST = 8, LIKE = "swek.town.lamps", WARM = Object.freeze([1, 0.82, 0.52]);
/** A white of so many kelvin, as red, green and blue from 0 to 1 (Tanner Helland's fit), a little stronger than it is, or a street would not show it. */
export function whiteOf(k) { const t = Math.max(1500, Math.min(9000, k)) / 100, c = (v) => Math.max(0, Math.min(1, v / 255)), g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755, b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04, r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332; return [c(r), c(g) ** 1.3, c(b) ** 1.3]; }
export const toneOf = (l) => (Array.isArray(l.rgb) && l.rgb.length === 3 && l.rgb.every((v) => v >= 0 && v <= 255) ? ((m) => l.rgb.map((v) => (v / m) ** 1.6))(Math.max(1, ...l.rgb)) : Number.isFinite(l.kelvin) ? whiteOf(l.kelvin) : [...WARM]);
/** lamps: as world/townHome.mjs holds them; about: its about; spots: where the lamp heads are, [x, z]; from: where the nearest is counted from. Gives [{ i (which spot), id, on, tone, much }]. */
export function follow(lamps, about, spots, from) {
    if (!about || about.pretend || !(about.yours || about.shared)) return []; const mine = lamps.filter((l) => l && l.kind === "light" && l.here && (l.seen !== false || l.on)).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).slice(0, MOST), near = spots.map(([x, z], i) => ({ i, d: Math.hypot(x - from.x, z - from.z) })).sort((a, b) => a.d - b.d || a.i - b.i);
    return mine.slice(0, near.length).map((l, k) => ({ i: near[k].i, id: l.id, on: !!l.on, tone: toneOf(l), much: l.on ? (Number.isFinite(l.level) ? 0.35 + 0.65 * Math.max(0, Math.min(100, l.level)) / 100 : 1) : 0 }));
}
