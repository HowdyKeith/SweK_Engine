// WebGLEngine/ui/flyDoom.mjs -- 2026-12-27 -- A FLY LIVES IN DOOM: it sees the level from where the player stands, walks, and runs from what grows. No page is needed for it: ui/flyDoomPage.js puts it on one.
//
// The game is doom.wasm (github.com/jacobenget/doom.wasm, GPL, NOT part of SweK: you put it in ~/.swek/doom, ai-bridge/doomHost.js), used as it comes, through what it exports and its memory.
// EYES: Doom draws one view, ahead. Its clock is ours, so it is held still while the player's angle is turned to the left and to the right and the game asked to draw again; then the angle is put back, and the game
// never knew. 90 degrees each and 74 high: nothing above, below or behind. The hand with the gun is left out, and so are the red of pain and the gold of things picked up.
// It sees by the light of Doom's own goggles, in which nothing is dark: rooms whose light flickers were what it jumped at most (17 of 17 times at nothing in 3 minutes of standing, one room of level 2).
// BRAIN: the looming model (flyReact.mjs), listened to only while it stands, as in Quake (flyQuake.js says why). Doom has no jumping: it turns away and runs. It does not shoot.
// MEASURED 2026-12-27 on the shareware's levels, a view counted as having something alive in it when it changes with the monsters and their shots left out: living free for 9 minutes on 6 levels, 14 of 14 jumps at something
// alive; none in 3 minutes on 2 levels with the monsters held still. It misses most: on 3 levels no setting was tried on, 8 of the 60 times something alive grew while it stood. Walking, it is blind to danger, and it dies about
// twice a minute. The settings are Quake's: of 64 tried on Doom none did better.
// NOT THE BRAIN'S: walking and stopping; when it has not moved it tries the wall for a door and then turns; when it is dead it starts the level again. Gate: tools/ship/flyDoom-selfcheck.mjs.
"use strict";
import { createReactor, STANDING } from "./flyReact.mjs";

export const FACE = 128, TIC = 1 / 35, LOOK = 2, WALK = 42, STAND = 56, F8 = 0xc2;
const W = 640, H = 400, TALL = 96, TOP = (FACE - TALL) / 2, NAMES = ["ahead", "left", "right"], ASIDE = [0, 0x40000000, -0x40000000];
// where things stand in the game's memory, in words of 4 bytes: mobj_t and player_t of Doom's source, for a 32-bit machine
const MO = { next: 1, think: 2, x: 3, y: 4, z: 5, angle: 8, momx: 18, momy: 19, momz: 20, type: 22, flags: 26, health: 27, player: 33 }, PL = { mo: 0, state: 1, viewz: 6, health: 10, damage: 57, bonus: 58, light: 61, gun: 63, flash: 67 }, COUNTKILL = 0x400000;

/** The game itself. wasm: a compiled module. wads: byte arrays, the game's own first; none for the shareware that is inside doom.wasm. */
export async function createDoom({ wasm, wads = [], onFrame = null, log = () => {} }) {
    let X = null, n = 0, asked = 0, held = false, at = 0, player = 0, M = new Int32Array(0);
    // after the time a tic takes, the game does one tic; asked again within the same tic it only draws. While it wipes from one screen to the next it waits for time to pass, so then it does
    const now = () => { asked++; if (asked > 60) n++; return BigInt(1 + Math.ceil((n + (held && asked === 4 ? 1 : 0)) * 1000 / 35)); };
    const mem = () => (M.buffer === X.memory.buffer ? M : (M = new Int32Array(X.memory.buffer))), text = (p, k) => new TextDecoder().decode(new Uint8Array(X.memory.buffer, p, k).slice());
    const made = await WebAssembly.instantiate(wasm, {
        loading: { onGameInit(w, h) { if (w !== W || h !== H) throw new Error(`this doom.wasm draws ${w} x ${h}, not ${W} x ${H}`); }, wadSizes(count, total) { if (!wads.length) return; mem()[count >> 2] = wads.length; mem()[total >> 2] = wads.reduce((a, b) => a + b.length, 0); }, readWads(to, sizes) { const b = new Uint8Array(X.memory.buffer); wads.forEach((d, i) => { b.set(d, to); to += d.length; mem()[(sizes >> 2) + i] = d.length; }); } },
        ui: { drawFrame(p) { at = p; } }, runtimeControl: { timeInMilliseconds: now }, console: { onInfoMessage: (p, k) => log(text(p, k)), onErrorMessage: (p, k) => log(text(p, k)) }, gameSaving: { sizeOfSaveGame: () => 0, readSaveGame: () => 0, writeSaveGame: () => 0 },
    }); X = made.exports; X.initGame();
    const pixels = () => new Uint8Array(X.memory.buffer, at, 4 * W * H);   // blue, green, red, nothing
    function tick() { n++; asked = 0; X.tickGame(); if (onFrame) onFrame(pixels()); }
    const down = new Set(), key = (k, on) => { k = Number(typeof k === "string" ? k.charCodeAt(0) : k); if (on === down.has(k)) return; if (on) { down.add(k); X.reportKeyDown(k); } else { down.delete(k); X.reportKeyUp(k); } };
    const press = (k) => { key(k, true); tick(); tick(); key(k, false); tick(); tick(); };
    /** The player is the one place that points to a player's body that points back. */
    function find() { const m = mem(), end = m.length - 200; for (let a = 1; a < end; a++) { const p = m[a]; if (p > 0 && !(p & 3) && p >> 2 < end && m[(p >> 2) + MO.player] === 4 * a && m[(p >> 2) + MO.type] === 0 && m[(p >> 2) + MO.health] === m[a + PL.health] && m[a + PL.health] > 0) return a; } return 0; }
    /** A new game, by its menu. map: a level to go to, such as "13" (episode 1, map 3) or in Doom 2 "03". */
    function start(map = "") {
        for (const k of [...down]) key(k, false); for (let i = 0; i < 10; i++) tick(); for (const k of [X.KEY_ESCAPE, X.KEY_ENTER, X.KEY_ENTER, X.KEY_ENTER]) press(k); for (let i = 0; i < 10; i++) tick();
        if (!player) { player = find(); if (!player) throw new Error("this doom.wasm is not one the fly knows"); press("="); press(F8); }   // and the view as large as it goes, and no words over it
        if (map) { for (const c of "idclev" + map) press(c); for (let i = 0; i < 10; i++) tick(); }
    }
    const body = () => mem()[player + PL.mo] >> 2, f = (w) => mem()[w] / 65536;
    /** What the player would see looking 0, 90 to the left or 90 to the right, without the game going on. The pixels hold until the next call. */
    function view(aside) {
        const m = mem(), b = body(), keep = [b + MO.angle, player + PL.gun, player + PL.flash, player + PL.damage, player + PL.bonus, player + PL.light].map((w) => [w, m[w]]); keep.slice(1).forEach(([w]) => { m[w] = 0; }); m[player + PL.light] = 1; m[b + MO.angle] = keep[0][1] + aside;
        held = true; asked = 0; try { X.tickGame(); } finally { held = false; const again = mem(); for (const [w, v] of keep) again[w] = v; } return pixels();
    }
    return {
        X, tick, key, press, start, view, get tics() { return n; }, get ready() { return player > 0; },
        /** Where the player is, in Doom's units and units a second; angle in degrees, left is positive. */
        get me() { const b = body(); return { x: f(b + MO.x), y: f(b + MO.y), z: f(b + MO.z), angle: (mem()[b + MO.angle] >>> 0) / 2 ** 32 * 360, vx: 35 * f(b + MO.momx), vy: 35 * f(b + MO.momy), vz: 35 * f(b + MO.momz), health: mem()[player + PL.health], eye: f(player + PL.viewz), dead: mem()[player + PL.state] !== 0 }; },
        turn(deg) { const w = body() + MO.angle; mem()[w] = mem()[w] + Math.round(deg / 360 * 2 ** 32); },
        /** Each living monster's place in memory. For measuring, not for the fly. */
        monsters() { const m = mem(), b = body(), out = []; let q = m[b + MO.next] >> 2; for (let k = 0; k < 5000 && q !== b && q > 0; k++) { if (m[q + MO.think] === m[b + MO.think] && (m[q + MO.flags] & COUNTKILL) && m[q + MO.health] > 0) out.push(q); q = m[q + MO.next] >> 2; } return out; },
        get memory() { return mem(); }, MO,
    };
}

/** One view of 640 x 400 into square `face` of the picture of three. Doom's 200 lines are taller than they are wide apart: 90 degrees across is 74 high. */
export function put(bgra, atlas, face, gain) {
    const sum = put.sum, count = put.count; sum.fill(0); count.fill(0);
    for (let y = 0; y < 200; y++) { const to = Math.floor(y * TALL / 200) * FACE; for (let x = 0; x < 320; x++) { const k = to + Math.floor(x * FACE / 320), i = 4 * (2 * y * W + 2 * x); sum[3 * k] += bgra[i + 2]; sum[3 * k + 1] += bgra[i + 1]; sum[3 * k + 2] += bgra[i]; count[k]++; } }
    let all = 0; for (let y = 0; y < TALL; y++) for (let x = 0; x < FACE; x++) { const k = y * FACE + x, o = 4 * ((y + TOP) * 5 * FACE + face * FACE + x); for (let c = 0; c < 3; c++) { const v = sum[3 * k + c] / count[k]; all += v; atlas[o + c] = v * gain; } }
    return all / (3 * TALL * FACE);
}
put.sum = new Float32Array(3 * TALL * FACE); put.count = new Float32Array(TALL * FACE);

/** The fly in that game. step() is a tic; onLook(atlas) gets five squares side by side, the last two (up, down) dark; onJump(side). */
export function createDoomFly(doom, { onLook = () => {}, onJump = () => {}, random = Math.random, settings = {} } = {}) {
    const atlas = new Uint8ClampedArray(4 * 5 * FACE * FACE), squares = NAMES.map(() => new Uint8ClampedArray(4 * FACE * FACE)), eye = () => createReactor({ ...STANDING, step: LOOK * TIC, ...settings }), reactors = NAMES.map(eye), K = doom.X;
    for (let i = 3; i < atlas.length; i += 4) atlas[i] = 255;
    const fly = { atlas, driving: true, jumps: 0, bumps: 0, deaths: 0, looks: 0, stood: 0, still: 0, last: "", gain: 3, walking: true, until: 0, left: 0, run: 0 }; let t = 0, moved = null, tried = false, use = 0, dead = 0, faced = null, eyes = 0, idle = { t: 0, x: 0, y: 0 };
    const turn = (deg) => { fly.left = deg; }, side = () => (random() < 0.5 ? -1 : 1);
    function look(me) {
        const mean = ASIDE.map((a, i) => put(doom.view(a), atlas, i, fly.gain))[0]; fly.looks++;
        const turned = faced !== me.angle || eyes !== me.eye; faced = me.angle; eyes = me.eye; fly.still = me.vx || me.vy || me.vz || turned || me.dead || (fly.driving && (fly.left || fly.walking)) ? 0 : fly.still + 1;
        if (!fly.still) { for (const r of reactors) r.reset(); fly.gain = Math.max(1, Math.min(8, fly.gain * Math.pow(70 / Math.max(2, mean * fly.gain), 0.05))); }   // the eye gets used to the light, but not while it listens
        else { fly.stood++; for (const [i, name] of NAMES.entries()) {
            const s = squares[i]; for (let y = 0; y < FACE; y++) { const o = 4 * (y * 5 * FACE + i * FACE); s.set(atlas.subarray(o, o + 4 * FACE), 4 * y * FACE); }
            const j = reactors[i].push(s, FACE, FACE, LOOK * TIC); if (!j || !fly.still) continue;
            const from = name === "ahead" ? j.side : name; fly.jumps++; fly.last = from; onJump(from, name);
            if (fly.driving) { turn(from === "left" ? -100 : from === "right" ? 100 : side() * 150); fly.walking = true; fly.until = t + 70; fly.run = t + 70; fly.still = 0; moved = null; }   // and away, without stopping to look
        } }
        onLook(atlas);
    }
    function steer(me) {
        const walk = (forth, back, fast) => { doom.key(K.KEY_UPARROW, forth); doom.key(K.KEY_DOWNARROW, back); doom.key(K.KEY_SHIFT, fast); };
        doom.key(K.KEY_USE, use > 0 && use % 6 > 2); if (use > 0) use--;
        if (me.dead) { if (!dead++) fly.deaths++; walk(false, false, false); moved = null; fly.left = 0; if (dead > 70 && !use) use = 6; return; } dead = 0;
        if (t >= fly.until) { fly.walking = !fly.walking; fly.until = t + (fly.walking ? WALK : STAND); moved = null; }
        if (fly.left) { const d = Math.sign(fly.left) * Math.min(Math.abs(fly.left), 300 * TIC); doom.turn(d); fly.left -= d; if (Math.abs(fly.left) < 0.5) fly.left = 0; }
        const a = me.angle * Math.PI / 180, on = me.vx * Math.cos(a) + me.vy * Math.sin(a); walk(fly.walking, !fly.walking && on > 14, t < fly.run && fly.walking);   // Doom's floor is ice: it brakes, and listens when the last of the sliding is over, for beside a wall that is enough to make it grow
        if (!fly.walking) moved = null; else if (!moved) moved = { t, x: me.x, y: me.y }; else if (t - moved.t > (tried ? 32 : 17) && !fly.left) {
            if (Math.hypot(me.x - moved.x, me.y - moved.y) >= 24) tried = false; else if (!tried) { tried = true; use = 6; fly.until = Math.max(fly.until, t + 36); } else { tried = false; fly.bumps++; turn(side() * (90 + 90 * random())); }
            moved = { t, x: me.x, y: me.y };
        }
        if (Math.hypot(me.x - idle.x, me.y - idle.y) > 64) idle = { t, x: me.x, y: me.y }; else if (t - idle.t > 35 * 90) { idle.t = t; doom.start(); }   // the end of an episode, or a corner without a way out
    }
    return Object.assign(fly, { step() { const me = doom.me; if (fly.driving) steer(me); doom.tick(); t++; if (t % LOOK === 0) look(doom.me); }, release() { fly.left = 0; for (const k of ["UPARROW", "DOWNARROW", "SHIFT", "USE"]) doom.key(K["KEY_" + k], false); } });
}
