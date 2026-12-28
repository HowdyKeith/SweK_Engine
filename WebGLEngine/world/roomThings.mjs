// WebGLEngine/world/roomThings.mjs -- 2026-12-28 -- FURNITURE THAT LOOKS LIKE FURNITURE: a sofa with a seat and arms, a bed, a chair, shelves, in the measured room of Avatar Town. Keith: "Do all six" (1: furniture from photos).
//
// A phone's taps and a headset give a box round each piece (world/roomCorners.mjs's things: its middle, how wide, deep and high, how it is turned). What the piece IS is chosen in the town, or named by the headset; from that and the box comes its shape.
// Its front looks along its own +z, its back along -z. A photo goes on its front, its sides, its back or its top as on a wall (world/roomPaint.mjs): the picture of the box's side lies on whatever of the piece looks that way.
//   FORMS          what there is: { name, seat?, arms? } (which of its two measures it has)
//   blocksOf(t)    the piece as boxes in its own ways: [x0, x1, y0, y1, z0, z1]
//   sidesOf(t, i)  what of it can have a picture, as surfacesOf() of world/roomPaint.mjs gives walls
//   faced(t, corners)  the same piece with its back to the nearest wall
// The shapes are rules made up here, not taken from the photo: a photo gives colours only. Pure. Gate: tools/ship/roomThings-selfcheck.mjs.
"use strict";
export const FORMS = Object.freeze({ box: { name: "Box" }, table: { name: "Table" }, sofa: { name: "Sofa or armchair", short: "Sofa", seat: true, arms: true }, chair: { name: "Chair", seat: true }, bed: { name: "Bed", seat: true }, shelf: { name: "Shelves", short: "Shelves" }, screen: { name: "TV or screen", short: "Screen" }, lamp: { name: "Lamp" } });
export const SIDES = Object.freeze(["front", "left", "right", "back", "top"]);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const formOf = (t) => t.form || t.kind;
const legged = (t) => t.kind === "table" && !t.form && !t.low && t.high >= 0.25 && t.wide >= 0.3 && t.deep >= 0.3;
/** How high one sits on it, and how wide its arms are: as chosen, or a guess from its size. */
export const seatHigh = (t) => { const l = t.low || 0, h = t.high - l; return l + clamp(t.seat ?? Math.min(0.45, (t.form === "bed" ? 0.75 : 0.55) * h), 0.05, h); };
export const armsWide = (t) => clamp(t.arms ?? clamp(0.1 * t.wide, 0.1, 0.24), 0, t.wide / 3);

export function blocksOf(t) {
    const w = t.wide / 2, d = t.deep / 2, l = t.low || 0, h = t.high, s = seatHigh(t), form = formOf(t), legs = (thick, to) => [-w, w - thick].flatMap((x) => [-d, d - thick].map((z) => [x, x + thick, l, to, z, z + thick]));
    if (legged(t)) return [[-w, w, h - 0.05, h, -d, d], ...legs(0.07, h - 0.05)];
    if (form === "sofa") { const a = armsWide(t), b = clamp(0.28 * t.deep, 0.08, 0.32), top = s + 0.45 * (h - s); return [[-w, w, l, h, -d, -d + b], [-w + a, w - a, l, s, -d + b, d], ...(a > 0.02 ? [[-w, -w + a, l, top, -d + b, d], [w - a, w, l, top, -d + b, d]] : [])]; }
    if (form === "chair") { const k = Math.min(0.045, w / 2, d / 2), under = Math.max(l + 0.02, s - 0.05); return [[-w, w, under, s, -d, d], ...(h > s + 1e-6 ? [[-w, w, s, h, -d, -d + k]] : []), ...legs(k, under)]; }
    if (form === "bed") { const b = Math.min(0.07, d / 3), out = [[-w, w, l, s, -d + b, d], [-w, w, l, h, -d, -d + b]], n = t.wide > 1.2 ? 2 : 1, p = t.wide / n; if (h > s + 0.12 && t.deep > 1.2) for (let i = 0; i < n; i++) out.push([-w + i * p + 0.08, -w + (i + 1) * p - 0.08, s, s + 0.1, -d + b + 0.05, -d + b + 0.45]); return out; }
    if (form === "shelf") { const k = Math.min(0.03, w / 3), n = Math.max(1, Math.round((h - l) / 0.36)), out = [[-w, -w + k, l, h, -d, d], [w - k, w, l, h, -d, d], [-w + k, w - k, l, h, -d, -d + Math.min(0.02, d / 2)]]; for (let i = 0; i <= n; i++) { const y = l + (h - l - k) * i / n; out.push([-w + k, w - k, y, y + k, -d + Math.min(0.02, d / 2), d]); } return out; }
    if (form === "screen") { const k = Math.min(0.03, d), foot = l ? l : Math.min(0.12, 0.2 * h); return [[-w, w, foot, h, -k, k], ...(foot > l ? [[-0.35 * w, 0.35 * w, l, Math.min(l + 0.02, foot), -d, d], [-0.06, 0.06, Math.min(l + 0.02, foot), foot, -k, k]] : [])]; }
    if (form === "lamp") { const top = h - 0.28 * (h - l), r = Math.min(0.02, w / 3, d / 3); return [[-0.6 * w, 0.6 * w, l, l + 0.03, -0.6 * d, 0.6 * d], [-r, r, l + 0.03, top, -r, r], [-w, w, top, h, -d, d]]; }
    return [[-w, w, l, h, -d, d]];
}
/** Where x z of a piece's own ways is in the room. */
export const placeOf = (t, x, z) => { const C = Math.cos(t.turn), S = Math.sin(t.turn); return [t.x + x * C - z * S, t.z + x * S + z * C]; };
export function sidesOf(t, i) {
    const w = t.wide / 2, d = t.deep / 2, l = t.low || 0, at = (x, y, z) => { const p = placeOf(t, x, z); return [p[0], y, p[1]]; }, up = (side, wide, a, b) => ({ name: `thing ${i} ${side}`, thing: i, side, wide, high: t.high - l, corners: [at(a[0], l, a[1]), at(b[0], l, b[1]), at(b[0], t.high, b[1]), at(a[0], t.high, a[1])] });
    const top = { name: `thing ${i} top`, thing: i, side: "top", wide: t.wide, high: t.deep, corners: [at(-w, t.high, d), at(w, t.high, d), at(w, t.high, -d), at(-w, t.high, -d)] };
    return legged(t) ? [top] : [up("front", t.wide, [-w, d], [w, d]), up("left", t.deep, [-w, -d], [-w, d]), up("right", t.deep, [w, d], [w, -d]), up("back", t.wide, [w, -d], [-w, -d]), top];
}
/** A quarter turn, standing where it stood. */
export const quarter = (t) => { const a = t.turn + Math.PI / 2; return { ...t, wide: t.deep, deep: t.wide, turn: Math.atan2(Math.sin(a), Math.cos(a)) }; };
const toWalls = (c, x, z) => Math.min(...c.map((a, i) => { const b = c[(i + 1) % c.length], X = b[0] - a[0], Z = b[1] - a[1], u = clamp(((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z), 0, 1); return Math.hypot(a[0] + u * X - x, a[1] + u * Z - z); }));
/** Furniture stands with its back to the wall, a sofa along it and a bed out from it: the quarter turn that has most of that. */
export function faced(t, corners) {
    let best = t, least = Infinity, q = t; const long = { sofa: 1, shelf: 1, screen: 1, bed: -1 }[formOf(t)] || 0;
    for (let i = 0; i < 4; i++, q = quarter(q)) { const [x, z] = placeOf(q, 0, -q.deep / 2), off = toWalls(corners, x, z) + (long * (q.wide - q.deep) < -0.05 ? 1 : 0) + 1e-6 * i; if (off < least) { least = off; best = q; } } return best;
}
/** What a headset calls it. */
export const NAMED = Object.freeze({ couch: "sofa", bed: "bed", shelf: "shelf", screen: "screen", lamp: "lamp" });
