// WebGLEngine/ui/flyDoomTwo.mjs -- 2026-12-28 -- TWO FLIES IN ONE DOOM: a match of one against the other, and the flies' cup. Keith: "Do all six" (2: Doom catches up with Quake).
//
// The doom.wasm we use has no network, and so one player. But Doom can play a RECORDING, and a recording may be of a match with several: it says for every 35th of a second what each of them pressed. So here the game is given a recording of two
// that is written while it is played: its three (DEMO1 to 3, which it shows by turns when nobody plays) get a beginning of ours in the game's memory, and before each tic what the two flies do is put where it reads next. No file of yours is changed.
// Each looks out of its own eyes (ui/flyDoom.mjs's seatOf), and sees the other as a fly (ui/flyDoomBody.mjs), or as Doom's marine where a WAD's marine is not the usual one.
// RULES ADDED HERE, not a fly's brain's, as in Quake (ui/flyQuakeMatch.mjs, ui/flyCup.mjs): the game tells a fly where the other is when nothing stands between them, and it turns its gun there; and it goes to the other by the way there is
// (ui/flyDoomMap.mjs). There are no monsters, no way out of the level, and a pistol never runs empty.
//   createDoomPair({ wasm, wads, dress, arenas, map, random })   .seats [two places, for createDoomFly], .tick(), .begin(map), .score, .map, .level, .time
//   createDoomRing(pair, flies, { cup, match, arenas, line })     who plays, for how long, and what comes next: step() after each tic. line: flies that get better (ui/flyBreed.mjs), a cup for each generation and its champion against the plain fly
// Gate: tools/ship/flyDoomTwo-selfcheck.mjs.
"use strict";
import { createSwitches } from "./flyDoomSwitch.mjs"; import { createDoom } from "./flyDoom.mjs"; import { lumpsOf } from "./flyDoomFace.mjs"; import { poseOf } from "./flyDoomBody.mjs"; import { EXITS, listOf, mapsOf, readMap } from "./flyDoomMap.mjs"; import { NAMES, after } from "./flyQuakeMatch.mjs"; import { YARD } from "./flyBreed.mjs";
const TAPES = ["DEMO1", "DEMO2", "DEMO3"], HEAD = 13, END = 0x80, SHOTS = 50, SECTOR = 22;
/** What one of them presses in a tic, in the four bytes of a recording: ahead, to the right, turned (never: it is turned by hand), and fire 1, use 2, another gun 4 + 8 * its number. */
export const pressed = (h) => [Math.max(-50, Math.min(50, Math.round(h.ahead))) & 255, Math.max(-40, Math.min(40, Math.round(h.side))) & 255, 0, (h.fire ? 1 : 0) | (h.use ? 2 : 0) | (h.gun ? 4 | (h.gun - 1) << 3 : 0)];
/** Its three recordings get another beginning: a match of two in that level, without monsters. */
export function tape(wad, map) {
    const lumps = lumpsOf(wad), m = /^E(\d)M(\d)$/.exec(map), head = [109, 2, m ? +m[1] : 1, m ? +m[2] : +map.slice(3), 1, 0, 0, 1, 0, 1, 1, 0, 0]; let n = 0;
    for (const t of TAPES) { const l = lumps.get(t); if (!l || l.size < HEAD + 8) continue; wad.set(head, l.at); wad.fill(0, l.at + HEAD, l.at + l.size); n++; } return n;
}
/** A match has no way out of the level. */
export function shutExits(wad) { const v = new DataView(wad.buffer, wad.byteOffset, wad.length); let n = 0; for (const [name, at, size] of listOf(wad)) if (name === "LINEDEFS") for (let o = at + 6; o + 8 <= at + size; o += 14) if (EXITS.has(v.getInt16(o, true))) { v.setInt16(o, 0, true); n++; } return n; }

export async function createDoomPair({ wasm, wads = [], dress = null, map = "" }) {
    /** What each is about, for how the other sees it: () => ({ flying, roof, firing }). */ const about = [null, null]; let bodies = 0;
    let base = 0, tapes = [], size = 0, first = ""; const layout = (b) => { const l = lumpsOf(b); if (!l || !l.has("DEMO1")) return; tapes = TAPES.filter((t) => l.has(t)).map((t) => l.get(t).at); size = Math.max(...[...l.values()].map((x) => x.at + x.size)); first = map || mapsOf(b)[0]; shutExits(b); if (!tape(b, first)) throw new Error("this WAD has no recordings"); };
    const doom = await createDoom({ wasm, wads, dress: (b) => { if (dress) bodies += +dress(b) || 0; layout(b); } }), M = () => doom.memory, { MO, PL } = doom; base = doom.wad.byteOffset; if (!tapes.length) throw new Error("this WAD has no recordings");
    const bytes = () => new Uint8Array(M().buffer), pad = base + tapes[0] + HEAD, copies = new Set(), wadNow = () => bytes().subarray(base, base + size + 16 * 5000);
    let at = 0, players = [], level = null, name = "", tics = 0; const hands = [0, 1].map(() => ({ ahead: 0, side: 0, fire: false, use: false, gun: 0 })), keys = [new Set(), new Set()], K = doom.X, own = [null, null];
    /** Two whose bodies point back at them. */
    function find() { const m = M(), out = [], end = m.length - 200; for (let a = 1; a < end && out.length < 2; a++) { const p = m[a]; if (p > 0 && !(p & 3) && p >> 2 < end && m[(p >> 2) + MO.player] === 4 * a && m[(p >> 2) + MO.type] === 0 && m[(p >> 2) + MO.health] === m[a + PL.health]) out.push(a); } return out; }
    /** The beginning of a recording of ours, there in the memory? The game reads each into a place of its own, and keeps it for the next time. */
    const ours = (b, a) => a > 0 && b[a] === 109 && b[a + 1] === 2 && b[a + 4] === 1 && b[a + 7] === 1 && b[a + 8] === 0 && b[a + 9] === 1 && b[a + 10] === 1 && b[a + 11] === 0;
    /** Where the game keeps its place in the recording: the one number that goes on by eight in a tic and has such a beginning not far behind it. */
    function reader() { const was = M().slice(); doom.tick(false); const m = M(), b = bytes(), out = []; for (let i = 1; i < was.length; i++) if (m[i] === was[i] + 8 && m[i] > 0 && m[i] < b.length) for (let k = 1; k < 40; k++) if (ours(b, m[i] - HEAD - 8 * k)) { out.push(i); copies.add(m[i] - HEAD - 8 * k); break; } return out.length === 1 ? out[0] : 0; }
    const press = () => {
        if (!at) return; M()[at] = pad; const m = M(), b = bytes(), start = pad;
        hands.forEach((h, i) => { const k = keys[i], on = (n) => k.has(K["KEY_" + n].value ?? K["KEY_" + n]), mine = own[i]; b.set(pressed(mine ? { ahead: 50 * mine.ahead, side: 40 * mine.side, fire: mine.fire, use: mine.jump, gun: mine.gun } : { ahead: (on("UPARROW") - on("DOWNARROW")) * (on("SHIFT") ? 50 : 25), side: 0, fire: on("FIRE"), use: on("USE"), gun: 0 }), start + 4 * i); if (mine) mine.gun = 0; });
        for (const p of players) if (m[p + PL.ammo] < 10) m[p + PL.ammo] = SHOTS;
    };
    /** Heights as they are now: doors open and lifts go down. */
    function alive() { const m = M(), me = seats[0].me, i = level.sectorAt(me.x, me.y), s0 = seats[0].room.sector - SECTOR * i, right = level.sectors.every((s, k) => m[s0 + SECTOR * k] === s[0] << 16 && m[s0 + SECTOR * k + 1] === s[1] << 16); level.live = right; level.base = s0; if (right) level.heights = (k) => { const q = M(); return [q[s0 + SECTOR * k] / 65536, q[s0 + SECTOR * k + 1] / 65536]; }; }
    /* the walls of the level are one for both: which switch was pressed (ui/flyDoomSwitch.mjs) */ const switches = createSwitches({ get wad() { return wadNow(); }, get memory() { return M(); }, get tics() { return tics; } }, () => (level && level.live ? level : null));
    const seats = [0, 1].map((i) => {
        const s = doom.seatOf(() => players[i], () => { const o = seats[1 - i], a = about[1 - i]; if (!bodies || !a || !o) return []; const m = o.me, w = M()[players[1 - i] + PL.mo] >> 2, h = own[1 - i]; return [[w + MO.frame, poseOf({ ...a(), dead: m.dead, moving: Math.hypot(m.vx, m.vy) > 30, ...(h ? { firing: h.fire } : {}), n: tics })]]; }); return Object.defineProperties({ switches, X: K, view: s.view, sight: s.sight, show() {}, hold: s.hold, drop: s.drop, turn: s.turn, tick() {}, start() {}, key: (k, on) => { k = Number(k); if (on) keys[i].add(k); else keys[i].delete(k); }, /** A friend's hands, or null. */ hands: (h) => { own[i] = h; }, get tics() { return tics; } }, { me: Object.getOwnPropertyDescriptor(s, "me"), room: Object.getOwnPropertyDescriptor(s, "room") });
    });
    doom.before = press;
    const pair = {
        doom, seats, about, /** Do they see each other as flies? */ get bodies() { return bodies > 0; }, get map() { return name; }, get level() { return level; }, /** Seconds of the game in this level. */ get time() { return tics / 35; },
        /** What Quake calls frags: shot the other, less one for each time it was itself. */ get score() { const m = M(); return [0, 1].map((i) => m[players[i] + PL.frags + 1 - i] - m[players[i] + PL.frags + i]); },
        tick() { doom.tick(false); tics++; },
        /** (2026-12-28: of a WAD that was given the game reads the recordings where they are, and the first of them again every third time: that one counts too.) */
        /** Another level, or the same anew: the recording ends, and the next that the game shows of its own is of that one. */
        begin(to = first) {
            tape(wadNow(), to); const b0 = bytes(), code = b0.slice(pad - HEAD, pad); for (const c of copies) if (ours(b0, c)) b0.set(code, c); else copies.delete(c); if (at) { M()[at] = pad; b0[pad] = END; doom.before = null; doom.tick(false); bytes()[pad] = 0; }
            for (const k of keys) k.clear(); for (let i = 0; ; i++) {
                if (i > 900) throw new Error("the game does not play what it is given"); doom.tick(false); if (at) { const v = M()[at] - HEAD - 8; if (ours(bytes(), v)) { copies.add(v); break; } } else if (i % 10 === 9) { players = find(); if (players.length === 2) { at = reader(); if (!at) throw new Error("this doom.wasm is not one the flies know"); doom.own(players[0]); break; } }
            }
            doom.before = press; name = to; level = readMap(wadNow(), to); tics = 0; doom.tick(false); alive();
        },
    }; pair.begin(first); return pair;
}

/** What one of them knows of the other, for createDoomFly's `duel`: rival() where it is, { left, far, seen } or null; toward() which way to go to it. */
export function rivalOf(pair, i) {
    const me = () => pair.seats[i].me, it = () => pair.seats[1 - i].me, wrap = (d) => (d % 360 + 540) % 360 - 180, to = (a, x, y) => wrap(Math.atan2(y - a.y, x - a.x) * 180 / Math.PI - a.angle);
    return {
        rival() { const a = me(), b = it(); if (a.dead || b.dead) return null; return { left: to(a, b.x, b.y), far: Math.hypot(b.x - a.x, b.y - a.y), seen: pair.level.sight([a.x, a.y, a.eye], [b.x, b.y, b.z + 28]) }; },
        toward() { const a = me(), b = it(); if (b.dead) return null; const w = pair.level.way([a.x, a.y], [b.x, b.y]); return w ? { left: to(a, ...w.p), far: w.far, p: w.p } : null; },
    };
}

/** The match, and the cup if there is one (ui/flyCup.mjs), over both flies. step() after each tic; next(map) is told when there is another level to begin. */
export function createDoomRing(pair, flies, { match, cup = null, arenas = [], onLevel = () => {}, keep = () => {}, line = null, onLine = () => {}, random = Math.random }) {
    flies.forEach((f, i) => { pair.about[i] = () => ({ flying: !!f.flight, roof: !!f.climb && f.roll > 90, firing: !!f.firing }); }); const enter = () => { const two = match.yard >= 0 ? [cup.flies[match.yard], YARD] : cup.pair.map((i) => cup.flies[i]); two.forEach((t, k) => { flies[k].temper = t; }); match.names = two.map((t) => t.name); }; match.cup = cup; match.line = line; match.yard = -1; if (cup) enter(); match.arenas = arenas; const names = () => { const n = match.names || NAMES; return [flies[0].driving ? n[0] : "You", flies[1].driving ? n[1] : "A friend"]; }; match.who = names();
    /** As in ui/flyQuake.js: true when that was it for this match. */
    const generations = (go) => {
        if (!line) return false; if (match.yard >= 0) { if (!match.told) { match.told = true; line.measured(match.yard, ...match.score); onLine(); } else if (go) { line.next([match.yard, ...cup.table().map((r) => r.i).filter((i) => i !== match.yard)], random); onLine(); cup.renew(line.tempers); match.yard = -1; match.told = false; enter(); } return true; }
        if (go && cup.champion >= 0) { match.yard = cup.champion; enter(); return true; } return false;
    };
    return {
        /** From the first four again. */ anew() { line.reset(); onLine(); cup.renew(line.tempers); match.yard = -1; match.told = false; match.over = true; match.ended = pair.time - match.rest; match.skip = true; },
        newCup() { cup.renew(match.four ? match.four() : cup.flies); match.over = true; match.ended = pair.time - match.rest; match.skip = true; },
        step() {
            match.who = names(); const go = match.step(pair.score, pair.time); if (match.skip && go) { match.skip = false; enter(); } else if (cup && match.over && !match.skip && !generations(go)) { if (!cup.last) { cup.done(match.score); if (cup.champion >= 0 && !line) keep(cup.cups); } else if (go) { const done = cup.champion >= 0; cup.next(); if (done && match.four) cup.renew(match.four()); enter(); } }
            if (go) { for (const f of flies) f.release(); pair.begin(arenas.length ? after(arenas, pair.map) : pair.map); for (const f of flies) f.anew(); onLevel(pair.map); }
        },
        /** For the best moments (ui/flyMoments.mjs). */
        tally: () => { const s = pair.score; return { t: pair.time, map: pair.map, duel: true, final: !!(cup && cup.final), over: match.over, winner: match.winner, flies: [0, 1].map((i) => ({ name: (match.names || NAMES)[i], health: pair.seats[i].me.health, kills: s[i] })) }; },
    };
}
