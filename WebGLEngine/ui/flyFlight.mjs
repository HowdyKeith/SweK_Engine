// WebGLEngine/ui/flyFlight.mjs -- 2026-12-28 -- A FLY THAT FLIES THROUGH A GAME'S ROOM: off when it is startled, straight for a while, a quick turn, straight again, and down on a wall, a ceiling or the floor. Keith: "lets do all 5" (the second: really flying).
//
// So a fruit fly goes about: straight stretches, and between them turns of about 90 degrees in a tenth of a second or so (saccades; Tammero and Dickinson 2002), away from the side that grows fastest, that is from the wall it comes near; and it leans
// into them. Here the wall is found by asking the game how far it is and not by the fly's eyes, the turns are slower, so that whoever watches can follow, and the numbers are chosen by eye: THE SHAPE OF IT IS A FLY'S, THE REST IS A RULE, NOT ITS BRAIN'S.
// Used by ui/flyQuake.js. Pure: no page, no clock, no Math.random. Gate: tools/ship/flyClimb-selfcheck.mjs.
//
//   trace(a, b)   how far the body gets from a to b, as in ui/flyClimb.mjs: { fraction, endpos, normal, startsolid, world }
//   good(o, n)    whether a fly would sit down there; wet(p): water, slime or lava, where it does not go
"use strict";
import { spin, FLOOR } from "./flyClimb.mjs";

export const SPEED = 300, TURN = 420, PITCH = 160, BANK = 40, AHEAD = 0.4, LONGEST = 9;   // units a second; degrees a second, round and up or down; how far it leans; how many seconds before a wall it turns; when it lets itself fall
const RAD = Math.PI / 180, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], go = (a, v, k) => [a[0] + k * v[0], a[1] + k * v[1], a[2] + k * v[2]], clamp = (x, m) => Math.max(-m, Math.min(m, x));
/** TOO HURT TO FLY (2026-12-29, Keith: "if a flys health gets low, can it only walk?" and "Build the hurt fly"): below LAME of a game's 100 health its wings are no good, and not before MENDED are they again, or one health would send it up and down.
 * Walking, on the walls and the ceiling too, and its jump, which is its legs', stay. A rule, and no fly's: a real one flies or does not by its wings. was: whether they were hurt before. */
export const LAME = 25, MENDED = 40;
export const lame = (was, health) => health > 0 && health < (was ? MENDED : LAME);
/** Heading and pitch, in degrees, of a direction; and back. */
const course = (f) => ({ yaw: Math.atan2(f[1], f[0]) / RAD, pitch: Math.asin(clamp(f[2], 1)) / RAD }), way = (yaw, pitch) => [Math.cos(yaw * RAD) * Math.cos(pitch * RAD), Math.sin(yaw * RAD) * Math.cos(pitch * RAD), Math.sin(pitch * RAD)];

/** Off, the way `f` points and up; from a wall or a ceiling (n: where that faces) away from it. least: seconds before it looks for somewhere to sit. */
export function off(f, n, random, least = 1 + 1.5 * random()) {
    const a = go(f, n, n[2] > FLOOR ? 0 : 1.2), { yaw } = course(Math.hypot(a[0], a[1]) > 0.05 ? a : f);
    return { yaw, pitch: n[2] > FLOOR ? 45 : n[2] < -FLOOR ? -35 : 5, level: 0, left: 0, t: 0, least, next: 0.35 + 0.4 * random(), speed: 0.5 * SPEED, bank: 0, sits: false };
}

/** dt seconds on from o. Gives { how: "on", o }, or "sat" with the place it sits and the way that faces (n), or "falls": it has found nowhere, or is somewhere it cannot be. s is changed.
 *  burns(o): lava or slime below. Over that it does not let itself fall when it is tired: it turns for where it set off, and falls when there is ground below, or after three times as long. (2026-12-28: under open sky it finds nothing to sit on, and so it died.) */
export function flap(trace, good, wet, s, o, dt, random, burns = () => false) {
    s.home = s.home || o; s.t += dt; s.speed = Math.min(SPEED, s.speed + 600 * dt); const tired = s.t > LONGEST; if (wet(o) || (tired && (s.t > 3 * LONGEST || !burns(o)))) return { how: "falls", o };
    const ripe = s.t >= s.least, f = way(s.yaw, s.pitch), far = trace(o, go(o, f, AHEAD * s.speed)); if (far.startsolid) return { how: "falls", o };
    const near = far.fraction < 1, water = wet(go(o, f, 0.8 * AHEAD * s.speed)), left = [-Math.sin(s.yaw * RAD), Math.cos(s.yaw * RAD), 0];
    s.sits = near && ripe && far.world && good(far.endpos, far.normal);   // and it goes straight for it
    if (water) s.level = 35; else if (near && !s.sits) {
        if (Math.abs(far.normal[2]) > FLOOR) s.level = far.normal[2] > 0 ? 25 : -25; else if (!s.left) { const side = dot(far.normal, left); s.left = (Math.abs(side) < 0.1 ? (random() < 0.5 ? -1 : 1) : Math.sign(side)) * (80 + 60 * random()); s.next = s.t + 0.6; }
    } else if (!near && !s.left && s.t > s.next) { s.left = (random() < 0.5 ? -1 : 1) * (45 + 75 * random()); s.level = ripe ? (random() < 0.7 ? 50 : -40) : -10 + 35 * random(); s.next = s.t + Math.abs(s.left) / TURN + 0.5 + 0.8 * random(); }   // when it has had enough it mostly goes for the ceiling
    if (tired && !near) { const h = s.home.map((v, i) => v - o[i]); s.left = ((Math.atan2(h[1], h[0]) / RAD - s.yaw) % 360 + 540) % 360 - 180; s.level = clamp(Math.atan2(h[2] + 60, Math.hypot(h[0], h[1])) / RAD, 35); }
    if (s.sits) s.left = 0; const by = clamp(s.left, TURN * dt); s.yaw += by; s.left -= by; if (!s.sits) s.pitch += clamp(s.level - s.pitch, PITCH * dt); const lean = s.left ? Math.sign(s.left) * BANK : 0; s.bank += clamp(lean - s.bank, 4 * BANK * dt);
    const v = way(s.yaw, s.pitch), m = trace(o, go(o, v, s.speed * dt)); if (m.startsolid) return { how: "falls", o };
    if (m.fraction < 1) { if (ripe && m.world && good(m.endpos, m.normal)) return { how: "sat", o: m.endpos, n: m.normal }; const k = dot(v, m.normal), c = course(go(v, m.normal, -1.5 * k)); s.yaw = c.yaw; s.pitch = clamp(c.pitch, 60); s.left = 0; s.speed *= 0.6; }   // against something it does not sit on: along it, and slower
    return { how: "on", o: m.endpos };
}

/** CALLED TO A PLACE (2026-12-29, Keith: "2 through 6"; from the headset, ui/flyRideDeck.mjs): goal { o, t: how long ago }. Straight there while nothing is between, else as it flies anyway; near is where it may sit down, and nowhere else. After a dozen
 *  seconds it has forgotten: false. Before flap(), and s is changed. */
export const NEAR = 80, near = (goal, o) => Math.hypot(...o.map((v, i) => v - goal.o[i])) < NEAR;
export function headFor(s, goal, o, trace, dt) {
    if ((goal.t += dt) > 12) return false; const d = goal.o.map((v, i) => v - o[i]), far = Math.hypot(...d), t = trace(o, goal.o), open = !t.startsolid && t.fraction * far > far - 20; s.t = Math.min(s.t, 6); s.least = near(goal, o) ? 0 : 99; if (!open) return true;
    s.left = ((Math.atan2(d[1], d[0]) / RAD - s.yaw) % 360 + 540) % 360 - 180; s.level = Math.asin(d[2] / (far || 1)) / RAD; s.next = s.t + 0.5; if (far < 160) { s.speed = Math.min(s.speed, 60 + 1.6 * far); if (Math.abs(s.left) < 25) s.pitch = s.level; } return true;
}

/** The way it points and what is up for it: it leans into its turns. */
export function pose(s) { const f = way(s.yaw, s.pitch), up = way(s.yaw, s.pitch + 90); return { f, u: spin(up, f, -s.bank * RAD) }; }
