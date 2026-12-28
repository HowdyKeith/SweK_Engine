// WebGLEngine/ui/flyQuakeBody.mjs -- 2026-12-28 -- THE FLY'S BODY IN QUAKE, for who else is in the game (ui/flyQuakeSeat.js): the fly of Avatar Town's pedestal (world/townFlyStand.mjs), as the triangles Quake draws its creatures from.
//
// Quake's players see each other as soldiers. Where two flies live, each sees a fly: it stands on its feet, on a wall as well, its wings beat while it flies, and dead it lies on its back. The game's own model stays as it is, and is not drawn.
// Pure: what it is given is standing()'s fly; ui/flyQuake.js puts it on the graphics card. Gate: tools/ship/flyQuakeTwo-selfcheck.mjs.
"use strict";
/** Quake's units for one of the pedestal's metres: 53 long and 22 high, in a player's box of 32 by 32 by 56. Which of the wings' strokes there are pictures of; and how many colours each way. */
export const SIZE = 7, STROKES = 4, SHADES = 16;
const dark = (x) => Math.pow(x, 1 / 1.4);   // Quake is a dark game, and lights what is near its lamps twice as bright as painted
/** -> { data, tris, frames, tint }: for each corner where in `tint` its colour is (2 numbers), and then for each picture, first at rest and then STROKES of the wings, where the corners are and which way they face (6 numbers), x ahead, y left, z up; frames: where each picture starts, in bytes. tint: SHADES * SHADES by SHADES dots, RGBA. */
export function bodyOf({ thin, few, wings, flap, eyeRed = [0.352, 0.0116, 0.0024] }) {
    const parts = [thin, { ...few, color: few.color.map((_, i) => eyeRed[i % 3]) }, wings[0].few, wings[1].few], tris = parts.reduce((n, p) => n + p.index.length / 3, 0), corners = 3 * tris, data = new Float32Array(corners * (2 + 6 * (1 + STROKES))), frames = Array.from({ length: 1 + STROKES }, (_, f) => 4 * corners * (2 + 6 * f)), step = (x) => Math.round(Math.max(0, Math.min(1, dark(x))) * (SHADES - 1));
    let c = 0; parts.forEach((p, w) => { for (let t = 0; t < p.index.length; t += 3) {
        const tri = [p.index[t], p.index[t + 1], p.index[t + 2]], [r, g, b] = [0, 1, 2].map((k) => step((p.color[3 * tri[0] + k] + p.color[3 * tri[1] + k] + p.color[3 * tri[2] + k]) / 3));
        for (const v of tri) {
            data[2 * c] = (b * SHADES + r + 0.5) / (SHADES * SHADES); data[2 * c + 1] = (g + 0.5) / SHADES; const at = p.position.subarray(3 * v, 3 * v + 3), up = p.normal.subarray(3 * v, 3 * v + 3);
            for (let f = 0; f <= STROKES; f++) { const m = f && w > 1 ? flap.ways[w - 2][flap.open + Math.floor((f - 1) * flap.beats / STROKES)] : null, o = 2 * corners + 6 * (f * corners + c), on = (q, k, one) => (m ? m[k] * q[0] + m[4 + k] * q[1] + m[8 + k] * q[2] + one * m[12 + k] : q[k]); [2, 0, 1].forEach((k, i) => { data[o + i] = SIZE * on(at, k, 1); data[o + 3 + i] = on(up, k, 0); }); }
            c++;
        }
    } });
    const tint = new Uint8Array(4 * SHADES ** 3), full = 255 / (SHADES - 1); for (let g = 0; g < SHADES; g++) for (let x = 0; x < SHADES * SHADES; x++) tint.set([(x % SHADES) * full, g * full, Math.floor(x / SHADES) * full, 255], 4 * (g * SHADES * SHADES + x));
    return { data, tris, frames, tint };
}
