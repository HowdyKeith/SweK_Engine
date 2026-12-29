// WebGLEngine/ui/flyDoomBody.mjs -- 2026-12-28 -- THE FLY'S BODY IN DOOM, for who else is in the game (ui/flyDoomTwo.mjs), where the marine's was. Keith: "1, 2, 4, and 5" (1: real flies in Doom matches).
//
// Doom has no shapes for its creatures but flat pictures, 5 of each pose from as many sides (3 of them turned about for the other side). embody() writes the real fly's (vendor/flybody/body-doom.png, tools/ship/flyDoomBodyBake.mjs)
// over the marine's in the game's memory, in Doom's own 256 colours: all of his lie in one stretch, and ours are laid into it anew, each as large as it needs. No file of yours is changed.
// WHICH POSE IT HAS IS NOT LEFT TO DOOM, whose marine walks and shoots and does not fly: poseOf() says it, and it is only there while a picture is drawn (`other` of a seat in ui/flyDoomTwo.mjs).
// Of the marine's 23 poses 9 were for bursting: O became the fly under a ceiling, and the rest of them show it dead. MADE UP: how large it is, that it lies on its back when dead, and that it holds a gun. Pure. Gate: tools/ship/flyDoomTwo-selfcheck.mjs.
"use strict";
import { lumpsOf } from "./flyDoomFace.mjs";
/** The sheet: a row for each pose, from the front, half from the front, the left, half from behind, behind; two of its dots for one of Doom's. foot: where in a cell the fly stands. */
export const CELL = Object.freeze({ w: 192, h: 160, across: 5, x: 100, foot: 134 }), POSES = Object.freeze(["stand", "step", "up", "down", "fire", "dead"]);
const FRAME = { stand: 0, step: 1, up: 2, down: 3, fire: 5, dead: 13, roof: 14 }, BRIGHT = 0x8000, SIDES = ["1", "2#8", "3#7", "4#6", "5"], GREEN = [112, 128], TALL = 56;
/** What stands in the frame of its body while it is drawn. n: the game's tics, for the wings and the legs. */
export function poseOf({ dead, flying, roof, moving, firing, n }) { return dead ? FRAME.dead : firing && !roof ? (n >> 1 & 1 ? FRAME.fire | BRIGHT : FRAME.stand) : roof ? FRAME.roof : flying ? (n & 1 ? FRAME.up : FRAME.down) : moving && n >> 2 & 1 ? FRAME.step : FRAME.stand; }

/** One cell as Doom's picture: columns of runs with gaps. turned: hanging from the ceiling, TALL over its feet. */
export function pictureOf(sheet, row, side, pal, turned = false) {
    const W = CELL.w / 2, H = CELL.h / 2, x0 = side * CELL.w, y0 = row * CELL.h, near = pictureOf.near.get(pal) || pictureOf.near.set(pal, new Map()).get(pal), all = [];
    for (let x = 0; x < W; x++) { const col = []; for (let y = 0; y < H; y++) {
        let r = 0, g = 0, b = 0, q = 0; for (let j = 0; j < 4; j++) { const k = 4 * ((y0 + 2 * y + (j >> 1)) * sheet.width + x0 + 2 * x + (j & 1)), o = sheet.data[k + 3]; r += o * sheet.data[k]; g += o * sheet.data[k + 1]; b += o * sheet.data[k + 2]; q += o; }
        if (q < 380) { col.push(-1); continue; } const c = [r / q, g / q, b / q].map((v) => Math.min(255, Math.round(v))), key = c[0] >> 2 << 12 | c[1] >> 2 << 6 | c[2] >> 2; let best = near.get(key); if (best === undefined) { let least = 1e9; for (let i = 0; i < 256; i++) { if (i >= GREEN[0] && i < GREEN[1]) continue; const d = 3 * (pal[3 * i] - c[0]) ** 2 + 4 * (pal[3 * i + 1] - c[1]) ** 2 + 2 * (pal[3 * i + 2] - c[2]) ** 2; if (d < least) { least = d; best = i; } } near.set(key, best); } col.push(best);   // not Doom's sixteen greens: the game paints those over for the second player
    } all.push(turned ? col.reverse() : col); }
    const some = (c) => c.some((v) => v >= 0); let from = all.findIndex(some), to = W; if (from < 0) return null; while (!some(all[to - 1])) to--; let top = H, end = 0; for (const c of all) c.forEach((v, y) => { if (v >= 0) { top = Math.min(top, y); end = Math.max(end, y + 1); } });
    const cols = all.slice(from, to).map((c) => { const o = []; for (let y = top; y < end; y++) { if (c[y] < 0) continue; let e = y; while (e < end && c[e] >= 0) e++; o.push(y - top, e - y, c[y], ...c.slice(y, e), c[e - 1]); y = e; } o.push(255); return o; });
    const out = new Uint8Array(8 + 4 * cols.length + cols.reduce((a, c) => a + c.length, 0)), v = new DataView(out.buffer), high = turned ? TALL - (H - CELL.foot / 2) - top : CELL.foot / 2 - top; [cols.length, end - top, CELL.x / 2 - from, high].forEach((n, k) => v.setInt16(2 * k, n, true)); let at = 8 + 4 * cols.length; cols.forEach((c, x) => { v.setInt32(8 + 4 * x, at, true); out.set(c, at); at += c.length; }); return out;
}
pictureOf.near = new WeakMap();
/** Puts the fly over the marine in these bytes of a WAD, before the game has read what is in it. How many poses it has now; 0 when this WAD has no whole marine of its own, and then nothing is changed. */
export function embody(wad, sheet, pal = null) {
    const lumps = lumpsOf(wad); if (!lumps) return 0; const own = lumps.get("PLAYPAL"), P = own ? wad.slice(own.at, own.at + 768) : pal; if (!P) return 0; const v = new DataView(wad.buffer, wad.byteOffset, wad.length), n = v.getInt32(4, true), dir = v.getInt32(8, true), his = [];
    for (let i = 0; i < n; i++) { const e = dir + 16 * i; let name = ""; for (let k = 8; k < 16 && wad[e + k]; k++) name += String.fromCharCode(wad[e + k]); if (/^PLAY[A-W][0-8]/i.test(name)) his.push({ e, name: name.toUpperCase(), at: v.getInt32(e, true), size: v.getInt32(e + 4, true) }); }
    const A = "ABCDEFGHIJKLMNOPQRSTUVW", whole = [..."ABCDEFG"].every((f) => ["1", "2", "3", "4", "5"].every((s) => his.some((h) => h.name.startsWith("PLAY" + f + s)))) && [...A.slice(7)].every((f) => his.some((h) => h.name.startsWith(`PLAY${f}0`))); if (!whole || his.length !== 51) return 0;
    const row = (p) => POSES.indexOf(p), made = new Map(), pic = (r, s, turned = false) => { const k = `${r},${s},${turned}`; if (!made.has(k)) made.set(k, pictureOf(sheet, r, s, P, turned)); return k; }, wish = new Map(), spare = his.filter((h) => /^PLAY[O-W]0/.test(h.name));
    for (const h of his) { const f = h.name[4], s = +h.name[5]; if (f <= "G") wish.set(h, { name: h.name, pic: pic({ B: 1, C: 2, D: 3, F: 4 }[f] || 0, s - 1) }); else if (f <= "N") wish.set(h, { name: h.name, pic: pic(row("dead"), 2) }); }
    SIDES.forEach((s, i) => wish.set(spare[i], { name: "PLAYO" + s.replace("#", "O"), pic: pic(0, i, true) })); ["P0Q0", "R0S0", "T0U0", "V0W0"].forEach((s, i) => wish.set(spare[5 + i], { name: "PLAY" + s, pic: pic(row("dead"), 2) }));
    // his room: what lies next to each other is one stretch
    const room = []; for (const h of [...his].sort((a, b) => a.at - b.at)) { const l = room.at(-1); if (l && h.at <= l.end) l.end = Math.max(l.end, h.at + h.size); else room.push({ at: h.at, end: h.at + h.size }); } const place = new Map();
    for (const [k, p] of [...made].sort((a, b) => (b[1] ? b[1].length : 0) - (a[1] ? a[1].length : 0))) { if (!p) return 0; const r = room.find((q) => q.end - q.at >= p.length + 4); if (!r) return 0; place.set(k, r.at); r.at += p.length + 3 & ~3; }
    for (const [k, at] of place) wad.set(made.get(k), at); for (const [h, w] of wish) { v.setInt32(h.e, place.get(w.pic), true); v.setInt32(h.e + 4, made.get(w.pic).length, true); for (let k = 0; k < 8; k++) wad[h.e + 8 + k] = k < w.name.length ? w.name.charCodeAt(k) : 0; } return POSES.length + 1;
}
