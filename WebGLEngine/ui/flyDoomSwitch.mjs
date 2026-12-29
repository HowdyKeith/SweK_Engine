// WebGLEngine/ui/flyDoomSwitch.mjs -- 2026-12-29 -- A SWITCH ON A WALL OF DOOM WAS PRESSED: whoever did it, you or the fly. For a real lamp (ui/flyLight.mjs).
//
// The game says nothing of it; it puts another picture on the wall, SW2... for SW1..., and that number is in its memory: side_t of Doom's source, five words (two offsets, three pictures of 16 bits, its room). Where the walls begin is found by their
// rooms: the level's file says which room each side belongs to, and mapNow (ui/flyBehind.mjs) where the rooms are. A switch that pops back is one press, and a door without a switch is none. Gate: tools/ship/flyLight-selfcheck.mjs.
"use strict";
import { DOORS, MAN, listOf } from "./flyDoomMap.mjs"; import { ROOMS } from "./flyBehind.mjs";
const SIDE = 5;
/** The sides of a level: each its room, and which have a switch's picture. */
export function sidesOf(wad, name) { const list = listOf(wad), i0 = list.findLastIndex(([n]) => n === name), l = i0 < 0 ? null : list.slice(i0 + 1, i0 + 11).find(([n]) => n === "SIDEDEFS"); if (!l) return null; const v = new DataView(wad.buffer, wad.byteOffset, wad.length), rooms = [], pushes = []; for (let k = 0; k < Math.floor(l[2] / 30); k++) { const at = l[1] + 30 * k; rooms.push(v.getInt16(at + 28, true)); if ([4, 12, 20].some((o) => /^SW[12]/i.test(String.fromCharCode(wad[at + o], wad[at + o + 1], wad[at + o + 2])))) pushes.push(k); } return { rooms, pushes }; }
/** map(): the level as it is now (mapNow), with .base, where its rooms begin. count(): presses since the beginning. */
export function createSwitches(doom, map) {
    let of = null, base = 0, S = null, at = -1, rest = [], out = [], n = 0, asked = -1e9;
    const is = (m, b) => { const step = Math.max(1, Math.floor(S.rooms.length / 60)); for (let k = 0; k < S.rooms.length; k += step) if (m[b + SIDE * k + 4] !== 4 * (base + ROOMS * S.rooms[k])) return false; return true; };
    function find(m) { const first = 4 * (base + ROOMS * S.rooms[0]); for (let w = m.indexOf(first); w >= 0; w = m.indexOf(first, w + 1)) if (w >= 4 && is(m, w - 4)) return w - 4; return -1; }
    let moving = [], tic = -1; const look = (m, k) => m[at + SIDE * k + 2] + ":" + (m[at + SIDE * k + 3] & 0xffff);
    return { /** Where the walls begin in the game's memory, in words, or -1. */ get at() { return at; }, get walls() { return S ? S.pushes : []; }, count() {
        const M = map(), m = doom.memory; if (!M) return n; if (M !== of || M.base !== base) { of = M; base = M.base; S = sidesOf(doom.wad, M.name); at = -1; asked = -1e9; } if (!S || !S.pushes.length) return n;
        if (at < 0 || !is(m, at)) { if (doom.tics - asked < 35 && doom.tics >= asked) return n; asked = doom.tics; at = find(m); if (at < 0) return n; rest = S.pushes.map((k) => look(m, k)); out = rest.map(() => false); return n; }
        S.pushes.forEach((k, i) => { const o = look(m, k) !== rest[i]; if (o && !out[i]) n++; out[i] = o; }); return n;
    },
    /** 2026-12-29 -- a switch in your house opens a door in here: the nearest that is shut, within 60 metres. The game is not asked: its ceiling goes up as fast as a door's does, to 4 under the lowest beside it, and stays there. Whether there was one. */
    open(me) {
        const M = map(); if (!M) return false; let best = null; for (const i of new Set(M.lines.filter((l) => DOORS.has(l.special) && !l.one).map((l) => l.back))) {
            const mine = M.lines.filter((l) => !l.one && (l.front === i) !== (l.back === i)), h = M.heights(i); if (h[1] - h[0] >= MAN || moving.some((q) => q.i === i) || !mine.length) continue; const to = Math.min(...mine.map((l) => M.heights(l.front === i ? l.back : l.front)[1])) - 4, far = Math.min(...mine.map((l) => Math.hypot((l.a[0] + l.b[0]) / 2 - me.x, (l.a[1] + l.b[1]) / 2 - me.y))); if (to > h[1] && far < 1920 && (!best || far < best.far)) best = { i, to, far, M, w: M.base + ROOMS * i + 1 };
        } if (best) moving.push(best); return !!best;
    },
    /** Once a tic of the game. */ move() { if (!moving.length || doom.tics === tic) return; tic = doom.tics; const M = map(), m = doom.memory; moving = moving.filter((q) => { if (q.M !== M) return false; m[q.w] = Math.min(q.to * 65536, m[q.w] + 2 * 65536); if (m[q.w] < q.to * 65536) return true; if (M.anew) M.anew(); return false; }); } };
}
