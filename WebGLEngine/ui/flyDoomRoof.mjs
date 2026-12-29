// WebGLEngine/ui/flyDoomRoof.mjs -- 2026-12-28 -- THE FLY ON DOOM'S CEILINGS: what is sky up there, and the view turned over. Keith: "Doom ceilings next".
//
// Doom cannot tilt what it draws, but somebody who rolls about the line they look along sees the same picture turned about its middle, to the dot. So the game draws as ever, and the picture is turned here: turned() for who
// watches, with the gun and the bar left the right way up, for the fly holds the one and you read the other; and rolled() for the fly's five squares. Upside down is 180 degrees.
// NOT THE WALLS: there the fly would look along the wall, up or down, and Doom has no such view. Pure. Gate: tools/ship/flyDoomRoof-selfcheck.mjs.
"use strict";
const RAD = Math.PI / 180;

/** The number Doom gives the ceiling that is open sky, or -1: its flats are numbered from F_START on, over all the WADs one after the other, and of two with one name the last counts. */
export function skyOf(wads) {
    let n = 0, start = -1, sky = -1;
    for (const b of wads) { const v = new DataView(b.buffer, b.byteOffset, b.length); if (b.length < 12) continue; const count = v.getInt32(4, true), dir = v.getInt32(8, true); if (count < 1 || dir < 12 || dir + 16 * count > b.length) continue;
        for (let i = 0; i < count; i++, n++) { let name = ""; for (let k = 8; k < 16 && b[dir + 16 * i + k]; k++) name += String.fromCharCode(b[dir + 16 * i + k]); name = name.toUpperCase(); if (name === "F_START") start = n; if (name === "F_SKY1") sky = n; } }
    return start >= 0 && sky > start ? sky - start - 1 : -1;
}

/** The fly's five squares (ahead, left, right, up, down; `size` dots each way, rgba) as they are when it has rolled by `roll` degrees: from `from`, which is upright, to `to`. */
export function rolled(from, to, size, roll) {
    let map = MAPS.get(size + ":" + roll); if (!map) { map = mapOf(size, roll); if (MAPS.size > 60) MAPS.clear(); MAPS.set(size + ":" + roll, map); }
    const a = new Uint32Array(from.buffer, from.byteOffset, map.length), b = new Uint32Array(to.buffer, to.byteOffset, map.length); for (let i = 0; i < map.length; i++) b[i] = a[map[i]];
}
const MAPS = new Map();
function mapOf(size, roll) {
    const map = new Uint32Array(5 * size * size), c = roll === 180 ? -1 : Math.cos(roll * RAD), s = roll === 180 ? 0 : Math.sin(roll * RAD);
    for (let face = 0; face < 5; face++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const p = 2 * (x + 0.5) / size - 1, q = 1 - 2 * (y + 0.5) / size, [f, l, u] = [[1, -p, q], [p, 1, q], [-p, -1, q], [-q, -p, 1], [q, -p, -1]][face], L = l * c + u * s, U = u * c - l * s;   // where that dot looks: forth, left, up
        const far = Math.max(Math.abs(f), Math.abs(L), Math.abs(U)), [to, right, up] = U === far ? [3, -L, -f] : -U === far ? [4, -L, f] : L === far ? [1, f, U] : -L === far ? [2, -f, U] : [0, -L, U], at = (v) => Math.max(0, Math.min(size - 1, Math.floor((1 + v / far) / 2 * size)));
        map[(y * 5 + face) * size + x] = f < -far + 1e-9 ? (3 * size) : (at(-up) * 5 + to) * size + at(right);   // behind it: nothing, and up is dark in Doom
    }
    return map;
}

const GAP = 9;
/** The game's picture (`wide` across, a word a dot, `rows` of it the view and the rest the bar) for somebody who has rolled by `roll` degrees. bare: without the gun; full: with it. The dots are 1.2 times as tall as they are wide.
 * On the way over the picture is drawn a little nearer, so that no corner is empty. */
/** How much nearer everything looks in a picture that is turned, so that it has no empty corners. */
export function nearOf(roll, wide, rows) { const c = Math.abs(Math.cos(roll * RAD)), s = roll === 180 ? 0 : Math.abs(Math.sin(roll * RAD)), h = rows * 1.2; return Math.max(c + s * h / wide, c + s * wide / h); }
export function turned(out, bare, full, wide, rows, roll) {
    const c = roll === 180 ? -1 : Math.cos(roll * RAD), s = roll === 180 ? 0 : Math.sin(roll * RAD), T = 1.2, near = nearOf(roll, wide, rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < wide; x++) {
        const l = -(x + 0.5 - wide / 2) / near, u = -(y + 0.5 - rows / 2) * T / near, sx = Math.floor(wide / 2 - (l * c + u * s)), sy = Math.floor(rows / 2 - (u * c - l * s) / T);
        out[y * wide + x] = bare[Math.max(0, Math.min(rows - 1, sy)) * wide + Math.max(0, Math.min(wide - 1, sx))];
    }
    for (let y = 0; y < rows; y++) for (let x = 0, last = -99; x < wide; x++) { const i = y * wide + x; if (full[i] === bare[i]) continue; for (let k = x - last <= GAP ? last + 1 : x; k <= x; k++) out[y * wide + k] = full[y * wide + k]; last = x; }   // the gun, and the dots of it that happen to be as what is behind them: a short gap in a line of it
    for (let i = rows * wide; i < full.length; i++) out[i] = full[i];
}
