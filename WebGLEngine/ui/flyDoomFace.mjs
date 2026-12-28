// WebGLEngine/ui/flyDoomFace.mjs -- 2026-12-27 -- THE FLY'S FACE IN DOOM'S STATUS BAR, where the marine's was. Keith: "lets do fly head in Doom".
//
// Doom keeps its pictures in a WAD: 42 of them are the marine's face. wear() writes the real fly's head (vendor/flybody/heads-doom.png, tools/ship/flyHeadBake.mjs) over them in the game's memory, in Doom's own 256 colours
// and in no more room than each had. No file of yours is changed.
// AND ITS LEGS ROUND THE PISTOL (Keith: "can we make the fly hold a little fly gun?"): arm() does the same with the five pictures of the marine's hand and pistol (gun-doom.png). The fist, the saw and the shotgun keep his hands. Pure. Gate: tools/ship/flyDoom-selfcheck.mjs.
"use strict";

/** What Doom calls its faces, in the order of heads-doom.png: a line for each state of health, the healthiest first, then unhurt and dead. */
export const FACES = Object.freeze([0, 1, 2, 3, 4].flatMap((p) => [`STFST${p}0`, `STFST${p}1`, `STFST${p}2`, `STFTL${p}0`, `STFTR${p}0`, `STFOUCH${p}`, `STFEVL${p}`, `STFKILL${p}`]).concat("STFGOD0", "STFDEAD0"));
export const CELL = Object.freeze({ w: 48, h: 70, across: 8 }), TALL = 29;   // a cell is 24 x 29 of Doom's pixels

/** The pistol's pictures, in the order of gun-doom.png: at ease, three of the shot, and raised. A cell is the part of Doom's 320 x 200 screen from x, y on, two dots for one of its. top: where the gun begins. */
export const PISTOL = Object.freeze(["PISGA0", "PISGB0", "PISGC0", "PISGD0", "PISGE0"]), PART = Object.freeze({ x: 74, y: 56, w: 168, h: 112, middle: 158, tops: Object.freeze([84, 74, 78, 82, 66]) });
const nearest = (r, g, b, pal) => { let best = 0, least = 1e9; for (let c = 0; c < 256; c++) { const d = 3 * (pal[3 * c] - r) ** 2 + 4 * (pal[3 * c + 1] - g) ** 2 + 2 * (pal[3 * c + 2] - b) ** 2; if (d < least) { least = d; best = c; } } return best; };

/** What is in a WAD: a map from name to { at, size }, the last of a name; null when these bytes are none. */
export function lumpsOf(b) {
    if (b.length < 12 || (b[0] !== 73 && b[0] !== 80) || b[1] !== 87 || b[2] !== 65 || b[3] !== 68) return null; const v = new DataView(b.buffer, b.byteOffset, b.length), n = v.getInt32(4, true), dir = v.getInt32(8, true); if (n < 1 || dir < 12 || dir + 16 * n > b.length) return null;
    const out = new Map(); for (let i = 0; i < n; i++) { const e = dir + 16 * i, at = v.getInt32(e, true), size = v.getInt32(e + 4, true); let name = ""; for (let k = 8; k < 16 && b[e + k]; k++) name += String.fromCharCode(b[e + k]); if (size > 0 && at >= 0 && at + size <= b.length) out.set(name.toUpperCase(), { at, size }); } return out;
}
/** Where a WAD lies in the game's memory, for the one that is inside doom.wasm: its bytes, or null. */
export function wadIn(memory) { const b = new Uint8Array(memory); for (let i = b.indexOf(73); i >= 0; i = b.indexOf(73, i + 1)) if (b[i + 1] === 87 && b[i + 2] === 65 && b[i + 3] === 68) { const w = b.subarray(i), l = lumpsOf(w); if (l && l.has("PLAYPAL")) return w; } return null; }

/** One face, w x h, as a list of columns { top, pixels }: a column is one run without a gap, for that is what takes least room. sheet: { data (rgba), width }. */
export function columnsOf(sheet, face, w, h, pal) {
    const x0 = (face % CELL.across) * CELL.w, y0 = Math.floor(face / CELL.across) * CELL.h, sx = CELL.w / 24, sy = CELL.h / TALL, cols = [];
    for (let x = 0; x < w; x++) {
        const col = []; for (let y = 0; y < h; y++) {
            const u = (x - (w - 24) / 2) * sx, v = y * sy; let r = 0, g = 0, b = 0, a = 0, n = 0; for (let j = Math.floor(v); j < Math.ceil(v + sy - 1e-6); j++) for (let i = Math.floor(u); i < Math.ceil(u + sx - 1e-6); i++) { n++; if (i < 0 || i >= CELL.w || j < 0 || j >= CELL.h) continue; const k = 4 * ((y0 + j) * sheet.width + x0 + i), q = sheet.data[k + 3]; r += sheet.data[k] * q; g += sheet.data[k + 1] * q; b += sheet.data[k + 2] * q; a += q; }
            if (a < 127 * n) { col.push(-1); continue; } r /= a; g /= a; b /= a; const grey = (r + g + b) / 3; [r, g, b] = [r, g, b].map((c) => Math.max(0, Math.min(255, grey + 1.45 * (c - grey)))); col.push(nearest(r, g, b, pal));
        }
        const top = col.findIndex((c) => c >= 0); if (top < 0) { cols.push({ top: 0, pixels: [] }); continue; } let end = h; while (col[end - 1] < 0) end--; const pixels = col.slice(top, end); for (let i = 1; i < pixels.length; i++) if (pixels[i] < 0) pixels[i] = pixels[i - 1]; cols.push({ top, pixels });
    } return cols;
}
/** Puts the fly's head over every face there is in these bytes of a WAD. pal: Doom's colours, where the WAD has none of its own. How many it changed. */
export function wear(wad, sheet, pal = null) {
    const lumps = lumpsOf(wad); if (!lumps) return 0; const own = lumps.get("PLAYPAL"), P = own ? wad.slice(own.at, own.at + 768) : pal; if (!P) return 0; let done = 0;
    FACES.forEach((name, i) => {
        const l = lumps.get(name); if (!l || l.size < 16) return; const v = new DataView(wad.buffer, wad.byteOffset + l.at, l.size), w = v.getInt16(0, true), h = v.getInt16(2, true); if (w < 8 || w > 64 || h < 8 || h > 64 || 8 + 4 * w + 6 * w > l.size) return;
        const cols = columnsOf(sheet, i, w, h, P), end = (c) => (c.pixels.length ? c.top + c.pixels.length : -1), room = () => 8 + 4 * w + cols.reduce((a, c) => a + (c.pixels.length ? c.pixels.length + 5 : 1), 0); while (room() > l.size) cols.reduce((a, c) => (end(c) > end(a) ? c : a)).pixels.pop();   // too much for it: the mouth is a little shorter. Of a column that has something left: one emptied from the top down was once asked for more for ever (2026-12-28, a face of 88 bytes)
        let at = 8 + 4 * w; cols.forEach((c, x) => { v.setInt32(8 + 4 * x, at, true); if (c.pixels.length) { const o = l.at + at; wad[o] = c.top; wad[o + 1] = c.pixels.length; wad[o + 2] = c.pixels[0]; wad.set(c.pixels, o + 3); wad[o + 3 + c.pixels.length] = c.pixels[c.pixels.length - 1]; at += c.pixels.length + 4; } wad[l.at + at++] = 255; }); done++;
    }); return done;
}
/** Puts the fly's legs and gun over the marine's hand and pistol: as wear(), but each picture gets a size and a place of its own, and has gaps in it. sheet: gun-doom.png, a cell for each of PISTOL side by side. How many it changed. */
export function arm(wad, sheet, pal = null) {
    const lumps = lumpsOf(wad); if (!lumps) return 0; const own = lumps.get("PLAYPAL"), P = own ? wad.slice(own.at, own.at + 768) : pal; if (!P) return 0; let done = 0;
    PISTOL.forEach((name, i) => {
        const l = lumps.get(name); if (!l || l.size < 600) return;
        const seen = (x, y) => { let r = 0, g = 0, b = 0, q = 0; for (let j = 0; j < 4; j++) { const k = 4 * ((2 * y + (j >> 1)) * sheet.width + 2 * PART.w * i + 2 * x + (j & 1)), o = sheet.data[k + 3]; r += o * sheet.data[k]; g += o * sheet.data[k + 1]; b += o * sheet.data[k + 2]; q += o; } return q < 508 ? -1 : nearest(r / q, g / q, b / q, P); };
        const all = Array.from({ length: PART.w }, (_, x) => Array.from({ length: PART.h }, (_, y) => seen(x, y))), top = Math.min(...all.map((c) => c.findIndex((v) => v >= 0)).filter((y) => y >= 0)); if (!(top < PART.h)) return;
        const pack = (from, to) => all.slice(from, to).map((c) => { const o = []; for (let y = top; y < PART.h; y++) { if (c[y] < 0) continue; let e = y; while (e < PART.h && c[e] >= 0) e++; o.push(y - top, e - y, c[y], ...c.slice(y, e), c[e - 1]); y = e; } o.push(255); return o; }), room = (o) => 8 + 4 * o.length + o.reduce((a, c) => a + c.length, 0);
        let from = all.findIndex((c) => c.some((v) => v >= 0)), to = PART.w; while (all[to - 1].every((v) => v < 0)) to--; let out = pack(from, to); while (room(out) > l.size) out = PART.middle - PART.x - from > to - (PART.middle - PART.x) ? pack(++from, to) : pack(from, --to);   // too much for it: the legs begin a little further in
        const v = new DataView(wad.buffer, wad.byteOffset + l.at, l.size); [out.length, PART.h - top, -(PART.x + from), -(PART.y + top)].forEach((n, k) => v.setInt16(2 * k, n, true)); let at = 8 + 4 * out.length; out.forEach((c, x) => { v.setInt32(8 + 4 * x, at, true); wad.set(c, l.at + at); at += c.length; }); done++;
    }); return done;
}
