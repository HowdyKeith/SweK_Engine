// WebGLEngine/ui/flyDoom.mjs -- 2026-12-27 -- A FLY LIVES IN DOOM: it sees the level from where the player stands, walks, and runs from what grows. No page is needed for it: ui/flyDoomPage.js puts it on one.
//
// The game is doom.wasm (github.com/jacobenget/doom.wasm, GPL, NOT part of SweK: you put it in ~/.swek/doom, ai-bridge/doomHost.js), used as it comes, through what it exports and its memory.
// EYES: Doom draws one view, ahead. Its clock is ours, so it is held still while the player's angle is turned to the left and to the right and the game asked to draw again; then the angle is put back, and the game
// never knew. 90 degrees each and 74 high: nothing above, below or behind. The hand with the gun is left out, and so are the red of pain and the gold of things picked up.
// It sees by the light of Doom's own goggles, in which nothing is dark: rooms whose light flickers were what it jumped at most (17 of 17 times at nothing in 3 minutes of standing, one room of level 2).
// BRAIN: the looming model (flyReact.mjs), listened to only while it stands, as in Quake (flyQuake.js says why). Doom has no jumping: it turns away and runs.
// IT SHOOTS (2026-12-27, Keith: "Let the fly shoot"), AND THAT IS A RULE ADDED HERE, NOT ITS BRAIN'S: a fly has nothing to shoot with. It turns to what its brain jumps at, holds the trigger for two thirds of a second and
// then runs; and while it stands it does the same to whatever moves most in its three views. After five bursts in a row at what moves it goes on.
// MEASURED 2026-12-27 on the shareware's levels, a view counted as having something alive in it when it changes with the monsters and their shots left out: living free for 9 minutes on 6 levels, 14 of 14 jumps at something
// alive; none in 3 minutes on 2 levels with the monsters held still. It misses most: on 3 levels no setting was tried on, 8 of the 60 times something alive grew while it stood. Walking, it is blind to danger, and it died about
// twice a minute. The settings are Quake's: of 64 tried on Doom none did better.
// SHOOTING, measured the same day on 6 levels, 20 minutes of game with it and 20 without: it died 23 times and not 32, and 117 monsters fell and not 59 (without it they fall to each other). Of 74 bursts 62% had a monster
// within 5 degrees of the barrel, 86% within 12. Shooting only at what the brain jumps at gained nothing (16 deaths and 17, 10 minutes each). It gets about a little less.
// What moves is not always alive: with the monsters held still it fired 7 bursts in 40 s on each of two levels, at things that blink; with those held still too, 1 on level 2 and 6 on level 3, where it is likely the lights.
// THE BAR (2026-12-27): it takes the bottom sixth of Doom's picture, so the game draws without it whenever the fly looks and with it for who watches; what the fly sees is the same to the bit.
// ON THE CEILING (2026-12-28, Keith: "Doom ceilings next"): where it runs into a wall that is no door, it goes up to the ceiling, turns over and walks on there; ui/flyDoomRoof.mjs turns what is seen. The player really is up there,
// without weight. Not where the ceiling is sky, and not where there is no room. It steps up and down by 24, as on a floor, and for a lintel lower than that it turns. It lets go when it runs, when you take over, when it dies, when
// a teleporter takes it, and now and then by itself. Doom takes everything alive to be as tall as the room: what stands under it is in its way, and can bite it.
// Measured the same day, 15 minutes of game with it and 15 without, on 6 levels: up there 47% of the time, 141 places reached and 150, 7 deaths and 13 (too few to say it helps); with the monsters held still no jumps, either way.
// IT FLIES (2026-12-28, Keith: "lets do all 5"): off when it is startled, now and then for no reason; at half the height of the room, straight, and with a quick turn where something stops it, leaning into it; then to the ceiling, or down.
// Level all the way: Doom cannot show what is seen by somebody who looks up or down. In Doom a room is no less full for one who flies: it goes over steps and pits, not over monsters.
// Badly hurt it only walks, on the ceiling too: below 25 health no wings, until it has 40 again (2026-12-29, Keith: "Build the hurt fly"; the rule is ui/flyFlight.mjs's). limps = false keeps its wings whole.
// AND IT IS CAREFUL THEN (2026-12-29, Keith: "lets do 2 through 6", 6), not in a match: it does not shoot, runs to where who hunts it cannot see it, goes for what heals that it has seen, by the way that is open, and else hides for twenty seconds and
// looks about for ten. It knows the level's map for that, as in a match, but only the things and monsters that have been before its eyes. Kept by a rule set before, fewer deaths in ordinary play and no less ground: 37 deaths against 47 in 28 pairs of
// games of 90 seconds on 8 levels (fewer in 8 pairs, more in 2), 562 places against 397. Without the time limit on hiding: 53 against 68 in 39 pairs, more in none; and put down with 20 health before the same monsters 57% lived a minute or were
// mended, against 22%. Not shooting alone did little. In Quake going for health gained nothing in ordinary play (ui/flyQuake.js), so there it is not careful. wise = false leaves it out.
// Measured the same day, 20 minutes of game with it and 20 without, on 6 levels: 37 flights, 25 of them to the ceiling; 281 places reached and 235; it dies as often (20 and 18).
// TWO OF THEM (2026-12-28, Keith: "Do all six"): ui/flyDoomTwo.mjs. seatOf() is one player's place in the game, whoever the screen belongs to; the fly here is given one, and in a match (`duel`) a will to go for the other.
// NOT THE BRAIN'S: flying; the ceiling; shooting; walking and stopping; when it has not moved it tries the wall for a door and then turns; when it is dead it starts the level again. Gate: tools/ship/flyDoom-selfcheck.mjs.
"use strict";
import { createReactor, createMover, STANDING, ASKEW } from "./flyReact.mjs"; import { lame } from "./flyFlight.mjs";
import { lumpsOf, wadIn } from "./flyDoomFace.mjs"; import { PLAIN } from "./flyCup.mjs"; import { mapNow } from "./flyBehind.mjs"; import { skyOf, rolled, turned } from "./flyDoomRoof.mjs"; import { createSwitches } from "./flyDoomSwitch.mjs"; import { feel } from "./flyLight.mjs";

export const FACE = 128, TIC = 1 / 35, LOOK = 2, WALK = 42, STAND = 56, F8 = 0xc2;
export const ROOM = 72, RISE = 8, STEP = 24, PACE = 5, ROLL = 360 * TIC, WING = 9, BANK = 25, SCALE = 65536;   // on the ceiling: the least height of a room, units a tic up and along, a step, degrees a tic; in the air: units a tic, and how far it leans
const APART = 6, W = 640, H = 400, TALL = 96, TOP = (FACE - TALL) / 2, NAMES = ["ahead", "left", "right"], ASIDE = [0, 0x40000000, -0x40000000];
// where things stand in the game's memory, in words of 4 bytes: mobj_t and player_t of Doom's source, for a 32-bit machine
const MO = { next: 1, think: 2, x: 3, y: 4, z: 5, angle: 8, sub: 13, low: 14, top: 15, tall: 17, sprite: 9, frame: 10, momx: 18, momy: 19, momz: 20, type: 22, flags: 26, health: 27, player: 33 }, PL = { mo: 0, state: 1, viewz: 6, health: 10, frags: 26, ammo: 41, kills: 53, damage: 57, bonus: 58, light: 61, gun: 63, flash: 67 }, COUNTKILL = 0x400000, WEIGHTLESS = 0x200;

/** A copy of the WAD that is inside doom.wasm, without the game being started. */
export async function wadInside(wasm) {
    const no = () => 0, X = (await WebAssembly.instantiate(wasm, { loading: { onGameInit: no, wadSizes: no, readWads: no }, ui: { drawFrame: no }, runtimeControl: { timeInMilliseconds: () => 0n }, console: { onInfoMessage: no, onErrorMessage: no }, gameSaving: { sizeOfSaveGame: no, readSaveGame: no, writeSaveGame: no } })).exports, w = wadIn(X.memory.buffer); if (!w) return null; const v = new DataView(w.buffer, w.byteOffset), n = v.getInt32(4, true), dir = v.getInt32(8, true); let end = dir + 16 * n; for (let i = 0; i < n; i++) end = Math.max(end, v.getInt32(dir + 16 * i, true) + v.getInt32(dir + 16 * i + 4, true)); return w.slice(0, end);
}
/** The game itself. wasm: a compiled module. wads: byte arrays, the game's own first; none for the shareware that is inside doom.wasm. bar: whether onFrame's pictures have the status bar; what the fly sees never has it.
 * dress(bytes): is handed each WAD in the game's memory before the game reads it, to change its pictures (ui/flyDoomFace.mjs). */
export async function createDoom({ wasm, wads = [], onFrame = null, bar = false, dress = null, log = () => {} }) {
    let size = 0, where = 0, before = null, X = null, n = 0, asked = 0, held = false, at = 0, player = 0, M = new Int32Array(0);
    // after the time a tic takes, the game does one tic; asked again within the same tic it only draws. While it wipes from one screen to the next it waits for time to pass, so then it does
    const now = () => { asked++; if (asked > 60) n++; return BigInt(1 + Math.ceil((n + (held && asked === 4 ? 1 : 0)) * 1000 / 35)); };
    const mem = () => (M.buffer === X.memory.buffer ? M : (M = new Int32Array(X.memory.buffer))), text = (p, k) => new TextDecoder().decode(new Uint8Array(X.memory.buffer, p, k).slice());
    const made = await WebAssembly.instantiate(wasm, {
        loading: { onGameInit(w, h) { if (w !== W || h !== H) throw new Error(`this doom.wasm draws ${w} x ${h}, not ${W} x ${H}`); }, wadSizes(count, total) { if (!wads.length) return; mem()[count >> 2] = wads.length; mem()[total >> 2] = wads.reduce((a, b) => a + b.length, 0); }, readWads(to, sizes) { const b = new Uint8Array(X.memory.buffer); where = to; wads.forEach((d, i) => { b.set(d, to); if (dress) dress(b.subarray(to, to + d.length)); to += d.length; mem()[(sizes >> 2) + i] = d.length; }); } },
        ui: { drawFrame(p) { at = p; } }, runtimeControl: { timeInMilliseconds: now }, console: { onInfoMessage: (p, k) => log(text(p, k)), onErrorMessage: (p, k) => log(text(p, k)) }, gameSaving: { sizeOfSaveGame: () => 0, readSaveGame: () => 0, writeSaveGame: () => 0 },
    }); X = made.exports; if (!wads.length) { const w = wadIn(X.memory.buffer); if (w) { where = w.byteOffset; if (dress) dress(w); } } X.initGame(); const sky = skyOf(wads.length ? wads : [wadIn(X.memory.buffer)].filter(Boolean));
    /** The view as large as it goes, or with the bar under it: two numbers of the game's own, the size it was asked for and, before it, whether that is news. */
    const wide = (on) => { if (!size) return; const m = mem(), n = on ? 11 : 10; if (m[size] !== n) { m[size] = n; m[size - 1] = 1; } };
    /** Finds those two: the one number that goes to 10 and back with the keys that change the size, whose neighbour the game itself clears. */
    function findSize() { const a = mem().slice(); press("-"); const b = mem().slice(); press("="); const m = mem(), l = []; for (let i = 1; i < a.length; i++) if (a[i] === 11 && b[i] === 10 && m[i] === 11 && a[i - 1] === 0 && m[i - 1] === 0) l.push(i); for (const i of l) { const q = mem(); q[i] = 10; q[i - 1] = 1; tick(); const took = mem()[i - 1] === 0; mem()[i] = 11; mem()[i - 1] = took ? 1 : 0; tick(); if (took) return i; } return 0; }
    const pixels = () => new Uint8Array(X.memory.buffer, at, 4 * W * H);   // blue, green, red, nothing
    function tick(seen = true) { n++; asked = 0; wide(false); if (before) before(); X.tickGame(); if (onFrame && seen) onFrame(pixels()); }
    const down = new Set(), key = (k, on) => { k = Number(typeof k === "string" ? k.charCodeAt(0) : k); if (on === down.has(k)) return; if (on) { down.add(k); X.reportKeyDown(k); } else { down.delete(k); X.reportKeyUp(k); } };
    const press = (k) => { key(k, true); tick(); tick(); key(k, false); tick(); tick(); };
    /** The player is the one place that points to a player's body that points back. */
    function find() { const m = mem(), end = m.length - 200; for (let a = 1; a < end; a++) { const p = m[a]; if (p > 0 && !(p & 3) && p >> 2 < end && m[(p >> 2) + MO.player] === 4 * a && m[(p >> 2) + MO.type] === 0 && m[(p >> 2) + MO.health] === m[a + PL.health] && m[a + PL.health] > 0) return a; } return 0; }
    /** A new game, by its menu. map: a level to go to, such as "13" (episode 1, map 3) or in Doom 2 "03". */
    function start(map = "") {
        for (const k of [...down]) key(k, false); for (let i = 0; i < 10; i++) tick(); for (const k of [X.KEY_ESCAPE, X.KEY_ENTER, X.KEY_ENTER, X.KEY_ENTER]) press(k); for (let i = 0; i < 10; i++) tick();
        if (!player) { player = find(); if (!player) throw new Error("this doom.wasm is not one the fly knows"); press("="); press(F8); if (bar) size = findSize(); }   // and the view as large as it goes, and no words over it
        if (map) { for (const c of "idclev" + map) press(c); for (let i = 0; i < 10; i++) tick(); }
    }
    /** The game draws once more, with these words of its memory changed for as long as that takes; then they are as they were. */
    function again(words) { const m = mem(), keep = words.map(([w]) => [w, m[w]]); for (const [w, v] of words) m[w] = v; held = true; asked = 0; try { X.tickGame(); } finally { held = false; const now = mem(); for (const [w, v] of keep) now[w] = v; } return pixels(); }
    const over = new Uint32Array(W * H), bare = new Uint32Array(W * H), dots = (b) => new Uint32Array(b.buffer, b.byteOffset, W * H);
    /** One player's place in the game. who(): where in memory that player is. The screen belongs to the first: to look out of another's eyes the game is told, for one picture, that the first one's body is the other's. */
    function seatOf(who, also = () => []) {
        const body = () => mem()[who() + PL.mo] >> 2, f = (w) => mem()[w] / 65536;
        const lent = (gun) => { const p = who(), m = mem(); return p === player ? [] : [PL.mo, PL.viewz, ...(gun ? Array.from({ length: 8 }, (_, i) => PL.gun + i) : []), PL.light, PL.damage, PL.bonus].map((w) => [player + w, m[p + w]]); };
        return {
            /** also: words of the game's memory that are another thing while a picture is drawn (the pose of the other fly, ui/flyDoomBody.mjs). What the player would see looking 0, 90 to the left or 90 to the right, without the game going on. The pixels hold until the next call. */
            view(aside, eye = null) { wide(true); const b = body(); return again([[b + MO.angle, mem()[b + MO.angle] + aside], ...lent(false), ...also(), ...[PL.gun, PL.flash, PL.damage, PL.bonus].map((w) => [player + w, 0]), [player + PL.light, 1], ...(eye === null ? [] : [[player + PL.viewz, Math.round(eye * SCALE)]])]); },
            /** A picture for somebody who has rolled by `roll` degrees and whose eye is as high as `eye`, with the gun: 640 x 400 dots, until the next call. */
            sight(eye, roll, from = null) { wide(false); if (from) { /* a camera elsewhere, at from = [x, y]: there one sees no hands and no gun */ const b = body(), dark = dots(again([...lent(false), ...also(), [player + PL.viewz, Math.round(eye * SCALE)], [b + MO.x, Math.round(from[0] * SCALE)], [b + MO.y, Math.round(from[1] * SCALE)], [player + PL.gun, 0], [player + PL.flash, 0]])); if (!roll) return dark; bare.set(dark); turned(over, bare, bare, W, size ? 336 : H, roll); return over; } const at = [player + PL.viewz, Math.round(eye * SCALE)], l = [...lent(true), ...also()]; if (roll) bare.set(dots(again([...l, at, [player + PL.gun, 0], [player + PL.flash, 0]]))); const all = dots(again([...l, at])); if (!roll) return all; turned(over, bare, all, W, size ? 336 : H, roll); return over; },
            show(eye, roll) { if (onFrame) onFrame(new Uint8Array(this.sight(eye, roll || 1e-9).buffer)); },
            /** Where the player is, in Doom's units and units a second; angle in degrees, left is positive. */
            get me() { const b = body(), p = who(); return { x: f(b + MO.x), y: f(b + MO.y), z: f(b + MO.z), angle: (mem()[b + MO.angle] >>> 0) / 2 ** 32 * 360, vx: 35 * f(b + MO.momx), vy: 35 * f(b + MO.momy), vz: 35 * f(b + MO.momz), health: mem()[p + PL.health], kills: mem()[p + PL.kills], eye: f(p + PL.viewz), dead: mem()[p + PL.state] !== 0 }; },
            /** The room it is in: the floor under all of it, the ceiling over all of it, how tall it is, whether the ceiling over its middle is open sky (or nobody can say), and whether it has no weight. */
            get room() { const m = mem(), b = body(), sector = m[m[b + MO.sub] >> 2] >> 2; return { low: f(b + MO.low), top: f(b + MO.top), tall: f(b + MO.tall), open: sky < 0 || m[sector + 2] >> 16 === sky, hangs: (m[b + MO.flags] & WEIGHTLESS) !== 0, sector }; },
            /** Holds the player there: without weight at z, going vx and vy units a tic. drop() gives the weight back. */
            hold(z, vx = 0, vy = 0) { const m = mem(), b = body(); m[b + MO.flags] |= WEIGHTLESS; m[b + MO.z] = Math.round(z * SCALE); m[b + MO.momx] = Math.round(vx * SCALE); m[b + MO.momy] = Math.round(vy * SCALE); m[b + MO.momz] = 0; },
            drop() { mem()[body() + MO.flags] &= ~WEIGHTLESS; },
            turn(deg) { const w = body() + MO.angle; mem()[w] = mem()[w] + Math.round(deg / 360 * 2 ** 32); },
        };
    }
    const first = seatOf(() => player), body = () => mem()[player + PL.mo] >> 2;
    return Object.defineProperties({
        X, tick, key, press, start, seatOf, view: first.view, sight: first.sight, show: first.show, hold: first.hold, drop: first.drop, turn: first.turn, get tics() { return n; }, get ready() { return player > 0; }, get bar() { return size > 0; },
        /** The game's WADs as they lie in its memory, the first of them: what is written there it reads at the next level. */ get wad() { return new Uint8Array(X.memory.buffer, where); },
        /** For two (ui/flyDoomTwo.mjs): what is done before each tic, and which player the screen belongs to. */ set before(f) { before = f; }, own(p) { player = p; press("="); press(F8); if (bar) size = findSize(); },
        /** Each living monster's place in memory. For measuring, not for the fly. */
        monsters() { const m = mem(), b = body(), out = []; let q = m[b + MO.next] >> 2; for (let k = 0; k < 5000 && q !== b && q > 0; k++) { if (m[q + MO.think] === m[b + MO.think] && (m[q + MO.flags] & COUNTKILL) && m[q + MO.health] > 0) out.push(q); q = m[q + MO.next] >> 2; } return out; },
        /** Where everything lies that is no monster and no player, as "x,y". */
        lying() { const m = mem(), b = body(), out = []; let q = m[b + MO.next] >> 2; for (let k = 0; k < 5000 && q !== b && q > 0; k++) { if (m[q + MO.think] === m[b + MO.think] && !(m[q + MO.flags] & COUNTKILL)) out.push(m[q + MO.x] / 65536 + "," + m[q + MO.y] / 65536); q = m[q + MO.next] >> 2; } return out; },
        get memory() { return mem(); }, MO, PL,
    }, { me: Object.getOwnPropertyDescriptor(first, "me"), room: Object.getOwnPropertyDescriptor(first, "room") });
}

/** One view of 640 x 400 into square `face` of the picture of three. Doom's 200 lines are taller than they are wide apart: 90 degrees across is 74 high. */
export function put(bgra, atlas, face, gain) {
    const sum = put.sum, count = put.count; sum.fill(0); count.fill(0);
    for (let y = 0; y < 200; y++) { const to = Math.floor(y * TALL / 200) * FACE; for (let x = 0; x < 320; x++) { const k = to + Math.floor(x * FACE / 320), i = 4 * (2 * y * W + 2 * x); sum[3 * k] += bgra[i + 2]; sum[3 * k + 1] += bgra[i + 1]; sum[3 * k + 2] += bgra[i]; count[k]++; } }
    let all = 0; for (let y = 0; y < TALL; y++) for (let x = 0; x < FACE; x++) { const k = y * FACE + x, o = 4 * ((y + TOP) * 5 * FACE + face * FACE + x); for (let c = 0; c < 3; c++) { const v = sum[3 * k + c] / count[k]; all += v; atlas[o + c] = v * gain; } }
    return all / (3 * TALL * FACE);
}
put.sum = new Float32Array(3 * TALL * FACE); put.count = new Float32Array(TALL * FACE);

/** duel: what a fly in a match knows of the other (rivalOf in ui/flyDoomTwo.mjs); then fly.temper says how it goes about it (ui/flyCup.mjs).
 * The fly in that game. step() is a tic; onLook(atlas) gets five squares side by side, the last two (up, down) dark; onJump(side). */
export function createDoomFly(doom, { onLook = () => {}, onJump = () => {}, random = Math.random, settings = {}, shoot = "moving", duel = null } = {}) {
    const atlas = new Uint8ClampedArray(4 * 5 * FACE * FACE), flat = atlas.slice(), squares = NAMES.map(() => new Uint8ClampedArray(4 * FACE * FACE)), eye = () => createReactor({ ...STANDING, step: LOOK * TIC, ...settings }), reactors = NAMES.map(eye), K = doom.X;
    for (let i = 3; i < atlas.length; i += 4) atlas[i] = flat[i] = 255;
    const fly = { atlas, driving: true, jumps: 0, bumps: 0, deaths: 0, looks: 0, stood: 0, still: 0, last: "", gain: 3, shots: 0, walking: true, until: 0, left: 0, run: 0, climbs: true, climb: null, climbed: 0, roll: 0, flies: true, flight: null, flights: 0, limps: true, lame: false }; let t = 0, was = 0, moved = null, tried = false, use = 0, dead = 0, faced = null, eyes = 0, idle = { t: 0, x: 0, y: 0 }, shot = null, row = 0, rest = 0;
    fly.temper = PLAIN; let again = 0, hurt = 0, seen = 0; const turn = (deg) => { fly.left = deg; }, side = () => (random() < 0.5 ? -1 : 1);
    const flee = (from) => { const by = from === "left" ? -100 : from === "right" ? 100 : side() * 150; if (takeOff(by)) return; letGo(); turn(by); fly.walking = true; fly.until = t + 70; fly.run = t + 70; fly.still = 0; moved = null; };   // and away, without stopping to look
    /** On the ceiling its left is the room's right. */
    const swing = (deg) => doom.turn(fly.roll > 90 ? -deg : deg);
    function letGo() { if (!fly.climb) return; fly.climb = shot = moved = null; doom.drop(); }
    /** Whether its wings are too hurt (ui/flyFlight.mjs): then it only walks, and in the air it is ripe to come down. */
    function wings() { const was = fly.lame; fly.lame = fly.limps && lame(was, doom.me.health); if (fly.lame && !was && onJump) onJump(""); if (fly.lame && fly.flight) fly.flight.least = 0; return !fly.lame; }
    /** Off it goes, turning by so many degrees. */
    function takeOff(by = 0) { const r = doom.room; if (!fly.flies || fly.flight || r.top - r.low < ROOM || !wings()) return false; if (fly.climb) letGo(); shot = moved = null; fly.left = by; fly.flight = { t: 0, least: 35 + 50 * random(), next: 20, hit: 0 }; fly.flights++; doom.hold(doom.me.z); return true; }
    function land(up) { if (!fly.flight) return; fly.flight = moved = null; fly.left = 0; fly.walking = false; fly.until = t + STAND; if (up && fly.climbs && !(duel && random() < fly.temper.hunts) && roof(doom.room)) { fly.climb = { back: 0, out: 0, v: [0, 0] }; fly.climbed++; } else doom.drop(); }
    /** Before a tic in the air: its height, half way up but not above the height of two men, and on. */
    function soar(me) {
        const s = fly.flight, r = doom.room, want = r.low + Math.min(0.5 * (r.top - r.low - r.tall), 100); if (++s.t > s.next && !fly.left) { fly.left = side() * (45 + 75 * random()); s.next = s.t + 25 + 30 * random(); }
        const by = Math.sign(fly.left) * Math.min(Math.abs(fly.left), 400 * TIC); doom.turn(by); fly.left -= by; const lean = fly.left ? -Math.sign(fly.left) * BANK : 0, from = fly.roll > 90 ? 0 : fly.roll; fly.roll = fly.roll > BANK ? Math.max(BANK, fly.roll - ROLL) : from + Math.max(-4, Math.min(4, lean - from));
        const a = doom.me.angle * Math.PI / 180; doom.hold(me.z + Math.max(-RISE, Math.min(RISE, want - me.z)), WING * Math.cos(a), WING * Math.sin(a));
    }
    /** After it: something is in its way, or a teleporter took it, or it has had enough. */
    function glide(me) {
        const s = fly.flight, now = doom.me, went = Math.hypot(now.x - me.x, now.y - me.y); if (now.dead || !doom.room.hangs || went > 40) { land(false); return; }
        const hit = went < 0.6 * WING, ripe = s.t > s.least; if (ripe && (hit || random() < 0.04 || s.t > 200)) land(random() < 0.7); else if (hit && !fly.left) { fly.left = side() * (80 + 60 * random()); s.next = s.t + 30; }
    }
    const roof = (r) => !r.open && r.top - r.low >= ROOM;
    /** Before a tic: it hangs a step lower than it does, so that the game lets it under what is a step lower. */
    function hang(me) { const c = fly.climb, r = doom.room, a = me.angle * Math.PI / 180, go = fly.roll === 180 && fly.walking && !shot ? PACE : 0; if (c.back) c.back--; else c.v = [go * Math.cos(a), go * Math.sin(a)]; const back = c.back ? -1 : 1; doom.hold(Math.max(Math.min(me.z, r.low + 1), me.z - STEP), back * c.v[0], back * c.v[1]); }
    /** After it: up to the ceiling again. A teleporter has put it somewhere else, or on the floor; and what is all sky it cannot hold on to. */
    function settle(me) {
        const c = fly.climb, r = doom.room, now = doom.me; if (now.dead || !r.hangs || Math.hypot(now.x - me.x, now.y - me.y) > 40 || r.top - r.low < ROOM) { if (r.hangs) doom.hold(Math.max(r.low, Math.min(r.top - r.tall, now.z))); letGo(); return; }
        const top = r.top - r.tall; doom.hold(Math.min(top, me.z + RISE), now.vx * TIC, now.vy * TIC);
        if (!r.open) c.out = 0; else if (++c.out > 4) letGo(); else if (c.out === 1) { c.back = 3; fly.left = side() * (110 + 60 * random()); }
    }
    const height = (me) => (fly.climb || fly.roll || fly.flight ? me.z + 28 + 13 * Math.cos(fly.roll * Math.PI / 180) : null);
    const aim = (bearing, from) => { shot = { left: bearing, hold: 24, from }; fly.shots++; fly.still = 0; };
    // ---- in a match: rules, not its brain's
    /** Which way it sets off: to the other, as often as it has the habit, and always when they have not seen each other for APART seconds; or no way in particular. */
    const hunt = () => { if (!duel || (random() >= fly.temper.hunts && t - seen < 35 * APART)) return null; const w = duel.toward(); if (!w) return null; fly.guided = (fly.guided || 0) + 1; fly.stretch = w.far; fly.goal = w.p; fly.guide = true; if (fly.climb) letGo(); return w.left; };   // from the ceiling it comes down for it: no doorway lets it through up there
    /** (On the ceiling its left is the room's right.) Its gun goes to the other when it is seen, and stays on it; hurt below what it can bear, it runs. */
    function fight(me) {
        if (!duel || me.dead) { hurt = me.health; return; } const T = fly.temper, less = me.health < hurt; hurt = me.health; if (less && me.health < T.shy && !fly.flight) { const r = duel.rival(); flee(r && Math.abs(r.left) < 45 ? "ahead" : r && r.left > 0 ? "left" : "right"); return; }
        if (shot && shot.hunts) { const r = duel.rival(); if (r && r.seen) { const by = (r.left + shot.off) * (fly.roll > 90 ? -1 : 1); shot.left = Math.abs(by) < 1 ? 0 : by; } } else if (!shot && t % 3 === 0) { const r = duel.rival(); if (r && r.seen) seen = t; if (r && r.seen && r.far < 1600 && !fly.flight && !(fly.roll && fly.roll !== 180) && t >= again && t >= fly.run) { aim(fly.roll > 90 ? -r.left : r.left, ""); Object.assign(shot, { hunts: true, hold: Math.round(35 * T.hold), off: T.off * (2 * random() - 1) }); fly.left = 0; again = t + 35 * (T.hold + T.again + random()); fly.met = (fly.met || 0) + 1; } }
    }
    // ---- 2026-12-29 -- badly hurt it is careful, but not in a match: rules, not its brain's. wise = false leaves them out
    fly.wise = true; const SNACKS = new Set([2011, 2012, 2014]); let map9 = null, foods = [], known = new Set(), last9 = 0; const careful = () => fly.wise && fly.lame && !duel;
    /** What heals, that it has seen in this level and that is still there. */
    function larder(me) {
        const M = (map9 = map9 || mapNow(doom))(); if (!M) return null; if (foods.map !== M) { foods = M.things.filter((x) => SNACKS.has(x.type)); foods.map = M; known = new Set(); } const lies = new Set(doom.lying()); foods.forEach((x, i) => { if (!lies.has(x.x + "," + x.y)) { known.delete(i); return; } const off = ((Math.atan2(x.y - me.y, x.x - me.x) * 180 / Math.PI - me.angle) % 360 + 540) % 360 - 180; if (Math.abs(off) < 135 && Math.hypot(x.x - me.x, x.y - me.y) < 1500 && M.sight([me.x, me.y, me.z + 41], [x.x, x.y, M.heights(M.sectorAt(x.x, x.y))[0] + 8], 8)) known.add(i); }); return M;
    }
    /** Who hunts it, as far as it can see them: the nearest, or null. */
    function enemy(me) { const M = (map9 = map9 || mapNow(doom))(); if (!M) return null; let best = null; const m = doom.memory, O = doom.MO; for (const q of doom.monsters()) { const x = m[q + O.x] / 65536, y = m[q + O.y] / 65536, far = Math.hypot(x - me.x, y - me.y); if (far > 1600 || (best && far > best.far)) continue; const left = ((Math.atan2(y - me.y, x - me.x) * 180 / Math.PI - me.angle) % 360 + 540) % 360 - 180; if ((far < 300 || Math.abs(left) < 135) && M.sight([me.x, me.y, me.z + 41], [x, y, m[q + O.z] / 65536 + 28])) best = { far, left }; } return best; }
    /** Away from who hunts it, the way that is open longest; out of everybody's sight it goes to what heals, if it has seen any; else it stays where it is, for twenty seconds, and then looks about for ten. */
    let look9 = 0, hid = 0; function sneak(me) { if (t < look9) return; look9 = t + 12; const e = enemy(me); if (e) { if (t >= fly.run) { const a0 = me.angle * Math.PI / 180, M = map9(); let best = null; for (let k = 0; k < 12; k++) { const a = a0 + k * Math.PI / 6; let d = 0; while (d < 480 && M.reach([me.x + d * Math.cos(a), me.y + d * Math.sin(a)], [me.x + (d + 40) * Math.cos(a), me.y + (d + 40) * Math.sin(a)])) d += 40; const x = me.x + d * Math.cos(a), y = me.y + d * Math.sin(a), ea = a0 + e.left * Math.PI / 180, ex = me.x + e.far * Math.cos(ea), ey = me.y + e.far * Math.sin(ea), out = !M.sight([x, y, me.z + 41], [ex, ey, me.z + 41]), v = (out ? 900 : 0) + Math.hypot(x - ex, y - ey) - 0.3 * d; if (d >= 40 && (!best || v > best.v)) best = { v, k, d }; } if (best) { if (fly.climb) letGo(); shot = null; fly.guide = false; const by = ((30 * best.k + 180) % 360) - 180; turn(by); fly.walking = true; fly.run = fly.until = t + Math.round(Math.abs(by) / 9 + best.d / 12); moved = null; } } } else if (t >= fly.run && !fly.guide) { const h = hungry(me); if (h !== null) { turn(h); fly.walking = true; fly.until = t + Math.min(3 * WALK, 20 + Math.abs(h) / 9 + fly.stretch / 7); moved = null; } else if ((hid += 12) < 35 * 20) { fly.walking = false; fly.until = t + 35; } else if (hid > 35 * 30) hid = 0; } }
    /** The way to the nearest of it. */
    function hungry(me) { const M = larder(me); if (!M) return null; let best = null; for (const i of known) { const w = M.way([me.x, me.y], [foods[i].x, foods[i].y]); if (w && (!best || w.all < best.all)) best = w; } if (!best) return null; fly.stretch = best.far; fly.goal = best.p; fly.guide = true; if (fly.climb) letGo(); return ((Math.atan2(best.p[1] - me.y, best.p[0] - me.x) * 180 / Math.PI - me.angle) % 360 + 540) % 360 - 180; }
    const mover = createMover({ side: FACE, top: TOP, tall: TALL });
    // 2026-12-29 -- for your real lamps (ui/flyLight.mjs): how much danger it is in, 0..1, and how often a switch was pressed in this game, by whomever
    let switches = null, hurt8 = 100, jumps8 = 0; fly.danger = fly.presses = 0; fly.side = null; fly.well = 100; /** A switch in your house opens the nearest door. */ fly.open = () => !!switches && switches.open(doom.me); function sense9(me) { const e = duel ? duel.rival() : enemy(me), near = !me.dead && e && (!duel || e.seen) ? Math.max(0, 1 - e.far / 1600) : 0; fly.danger = feel({ was: fly.danger, dt: 6 * TIC, near, health: me.dead ? 0 : me.health, jolt: me.health < hurt8 || fly.jumps > jumps8 }); if (e && near) fly.side = e.left; else if (fly.jumps > jumps8) fly.side = { left: 90, right: -90 }[fly.last] || 0; else if (!fly.danger) fly.side = null; fly.wet = false; fly.well = me.health; hurt8 = me.health; jumps8 = fly.jumps; switches = switches || doom.switches || createSwitches(doom, map9 = map9 || mapNow(doom)); fly.presses = switches.count(); }
    function look(me) {
        const up = height(me), mean = ASIDE.map((a, i) => put(doom.view(a, up), up === null ? atlas : flat, i, fly.gain))[0]; fly.looks++; if (up !== null) rolled(flat, atlas, FACE, Math.round(fly.roll)); else if (was) for (let y = 0; y < FACE; y++) atlas.fill(0, 4 * (y * 5 + 3) * FACE, 4 * (y * 5 + 5) * FACE);
        const turned = faced !== me.angle || eyes !== me.eye || was !== fly.roll; faced = me.angle; eyes = me.eye; was = fly.roll; fly.still = me.vx || me.vy || me.vz || turned || me.dead || (fly.driving && (fly.left || fly.walking || shot || fly.flight)) ? 0 : fly.still + 1;
        if (!fly.still) { for (const r of reactors) r.reset(); fly.gain = Math.max(1, Math.min(8, fly.gain * Math.pow(70 / Math.max(2, mean * fly.gain), 0.05))); }   // the eye gets used to the light, but not while it listens
        else { fly.stood++; for (const [i, name] of NAMES.entries()) {
            const s = squares[i]; for (let y = 0; y < FACE; y++) { const o = 4 * (y * 5 * FACE + i * FACE); s.set(atlas.subarray(o, o + 4 * FACE), 4 * y * FACE); }
            const j = reactors[i].push(s, FACE, FACE, LOOK * TIC); if (!j || !fly.still) continue;
            const from = name === "ahead" ? j.side : name; fly.jumps++; fly.last = from; onJump(from, name);
            if (fly.driving) { if (shoot && !careful()) aim(ASKEW[i] - j.az, from); else flee(from); }
        }
            if (shoot === "moving" && !duel && fly.driving && fly.still && t >= rest && !careful()) { if (fly.still === 1) mover.reset(); const b = mover.push(atlas); if (b) { aim(b.left, ""); if (++row > 5) { row = 0; rest = t + 140; } } } }
        onLook(atlas);
    }
    function steer(me) {
        const walk = (forth, back, fast) => { doom.key(K.KEY_UPARROW, forth); doom.key(K.KEY_DOWNARROW, back); doom.key(K.KEY_SHIFT, fast); };
        doom.key(K.KEY_FIRE, fly.firing && !me.dead); doom.key(K.KEY_USE, use > 0 && use % 6 > 2); if (use > 0) use--;
        if (me.dead) { if (!dead++) fly.deaths++; walk(false, false, false); moved = shot = null; fly.left = 0; if (dead > 70 && !use) use = 6; return; } dead = 0; fight(me); if (fly.wise && !duel && t % 9 === 0) larder(me); if (careful() && me.health < last9 && t >= fly.run) { shot = null; flee(""); } last9 = me.health; if (careful() && !fly.flight && !fly.roll) sneak(me); if (fly.flight) { walk(false, false, false); return; }
        if (fly.roll && !(fly.climb && fly.roll === 180)) { walk(false, false, false); if (fly.climb) fly.until = t + WALK; moved = null; return; }   // it turns over, and does nothing else
        if (shot) {   // it turns to it, fires, and then: from what was coming it runs, for the rest it looks again when the smoke is gone
            walk(false, false, false); if (shot.left) { const d = Math.sign(shot.left) * Math.min(Math.abs(shot.left), 400 * TIC); swing(d); shot.left -= d; if (Math.abs(shot.left) < 0.5) shot.left = 0; }
            else if (shot.hold-- <= -16) { const from = shot.from; shot = null; fly.until = t + 24; if (from) flee("ahead"); } return;
        }
        if (t >= fly.until) { if (!fly.walking) row = 0; const on9 = fly.guide && random() < 0.85; fly.guide = false; fly.walking = on9 || !fly.walking; if (fly.walking && random() < (duel ? fly.temper.wings : 0.15) && takeOff(hunt() ?? 0)) return; const h = fly.walking ? (careful() ? hungry(me) : hunt()) : null; if (h !== null) turn(fly.roll > 90 ? -h : h); if (fly.climb && fly.walking && random() < 0.2) letGo(); fly.until = t + (fly.walking ? (h === null ? WALK : Math.min(3 * WALK, 20 + Math.abs(h) / 9 + fly.stretch / 7)) : duel ? STAND / 3 : STAND); moved = null; }
        if (fly.left) { const d = Math.sign(fly.left) * Math.min(Math.abs(fly.left), 300 * TIC); swing(d); fly.left -= d; if (Math.abs(fly.left) < 0.5) fly.left = 0; }
        const a = me.angle * Math.PI / 180, on = me.vx * Math.cos(a) + me.vy * Math.sin(a); if (fly.guide && fly.walking && !fly.climb) {   // to a corner of its way: Doom's floor is ice, and it slides on for ten tics of its speed, so it lets go before it is there
            const gx = fly.goal[0] - me.x, gy = fly.goal[1] - me.y, d = Math.hypot(gx, gy), slide = 0.28 * Math.max(0, on), ahead = gx * Math.cos(a) + gy * Math.sin(a), by = ((Math.atan2(gy, gx) * 180 / Math.PI - me.angle) % 360 + 540) % 360 - 180; if (d < 20 || (ahead < 0 && !fly.left)) { fly.until = t; walk(false, on > 60, false); } else { if (d > 48 && !fly.left && Math.abs(by) > 2) turn(by); walk(ahead > slide && Math.abs(fly.left) < 60, false, ahead > slide + 60); }
        } else if (fly.climb) walk(false, false, false); else walk(fly.walking, !fly.walking && on > 14, t < fly.run && fly.walking);   // Doom's floor is ice: it brakes, and listens when the last of the sliding is over, for beside a wall that is enough to make it grow
        if (!fly.walking) moved = null; else if (!moved) moved = { t, x: me.x, y: me.y }; else if (t - moved.t > (tried ? 32 : 17) && !fly.left) {
            if (Math.hypot(me.x - moved.x, me.y - moved.y) >= 24) tried = false; else if (!tried && !fly.climb) { tried = true; use = 6; fly.until = Math.max(fly.until, t + 36); } else { tried = false; fly.bumps++; if (fly.climbs && !fly.climb && !fly.guide && roof(doom.room)) { fly.climb = { back: 0, out: 0, v: [0, 0] }; fly.climbed++; walk(false, false, false); } turn(side() * (90 + 90 * random())); }
            moved = { t, x: me.x, y: me.y };
        }
        if (Math.hypot(me.x - idle.x, me.y - idle.y) > 64) idle = { t, x: me.x, y: me.y }; else if (t - idle.t > 35 * 90) { idle.t = t; doom.start(); }   // the end of an episode, or a corner without a way out
    }
    Object.defineProperty(fly, "firing", { configurable: true, get: () => !!shot && !shot.left && shot.hold > 0 });
    /** Whether it is in the air. */
    Object.defineProperty(fly, "aloft", { configurable: true, get: () => !!fly.flight });
    /** How much of "up" is ahead of it, to its left and over its back: [0, 0, 1] on the floor. For the big fly of Avatar Town. */
    Object.defineProperty(fly, "tilt", { configurable: true, get: () => [0, -Math.sin(fly.roll * Math.PI / 180), Math.cos(fly.roll * Math.PI / 180)] });
    return Object.assign(fly, { /** Another level: what it was about is over. */ anew() { shot = moved = faced = null; fly.climb = fly.flight = null; fly.roll = fly.left = 0; fly.walking = false; fly.until = t + STAND; again = seen = t; dead = 0; idle = { t, x: 0, y: 0 }; for (const r of reactors) r.reset(); }, step() {
        let me = doom.me; wings(); if (!fly.driving && shot) { shot = null; doom.key(K.KEY_FIRE, false); } /* taken over in the middle of a shot: the trigger is not yours */ if (fly.climb && (!fly.driving || !fly.climbs || me.dead)) letGo(); if (fly.flight && (!fly.driving || !fly.flies || me.dead)) land(false); if (fly.driving) steer(me);
        const hung = fly.climb, air = fly.flight, tilted = !!hung || !!air || fly.roll !== 0; if (hung) hang(me); else if (air) soar(me); doom.tick(!tilted); if (hung) settle(me); else if (air) glide(me);
        if (!air) fly.roll = fly.climb ? Math.min(180, fly.roll + ROLL) : fly.roll > 0 ? Math.max(0, fly.roll - ROLL) : Math.min(0, fly.roll + ROLL); if (tilted) { me = doom.me; doom.show(height(me) ?? me.eye, fly.roll); } t++; if (t % LOOK === 0) look(doom.me); if (switches) switches.move(); if (t % 6 === 0) sense9(doom.me); }, takeOff, release() { letGo(); land(false); fly.left = 0; shot = null; for (const k of ["FIRE", "UPARROW", "DOWNARROW", "SHIFT", "USE"]) doom.key(K["KEY_" + k], false); } });
}
