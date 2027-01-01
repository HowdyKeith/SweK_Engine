// WebGLEngine/world/townFire.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townFire-selfcheck.mjs.
//
// WHEN IT RAINS FIRE ON AVATAR TOWN (2026-12-30, the owner: "can a weather option be to rain fire and catch the town on fire?"). This is the burning without a picture: what is alight, what is black, what catches from what. world/townFireScene.mjs draws it.
//   it falls      a roof or a treetop is hit now and then, and catches. While it falls nothing burns out: the town is on fire for as long as you leave it so
//   it spreads    from what burns well to what stands within SPREAD metres, and sooner down the wind
//   the street   what falls there burns for a while in one lane or the other (`pits`), never two close together, so that a car can always steer round it: world/townRace.mjs
//   it ends       rain and snow put it out in seconds; under a dry sky it burns down in half a minute or so. Then what was black is as it was within a minute: the town is put right by itself, and nobody is ever hurt
"use strict";
import { townLine, SCALE, LANE } from "./townStreets.mjs";
export const SPREAD = 13, KINDLE = 0.05;
export const HOSE = 0.45, SOAK = 40;   // 2026-12-30, the robots' water (world/townBrigade.mjs): how much heat one hose takes in a second, and how long what is out stays too wet to catch
export const PITS = 5, PIT = 0.7, APART = 15;   // how many fires in the street at most, how wide, half of it, and how far apart, in metres
export const burns = (piece) => (/^building/.test(piece.name) ? "house" : /trees/.test(piece.name) ? "trees" : null);
export function createBlaze(pieces, { rand = Math.random } = {}) {
    const all = pieces.map((p, i) => ({ i, kind: burns(p), x: p.x, z: p.z, heat: 0, burnt: 0, wet: 0 })).filter((o) => o.kind), near = all.map((o) => all.filter((p) => p !== o && Math.hypot(p.x - o.x, p.z - o.z) <= SPREAD)); let heat = 0; const line = townLine().map(([x, z]) => [x * SCALE, z * SCALE]), pits = Array.from({ length: PITS }, (_, i) => ({ i, x: 0, z: 0, heat: 0, left: 0, n: 0, wet: 0 })); let due = 0;
    const drop = (o, clear) => { const i = Math.floor(rand() * line.length), [x, z] = line[i], b = line[(i + 1) % line.length], l = Math.hypot(b[0] - x, b[1] - z) || 1, by = rand() < 0.5 ? 0 : 2 * LANE, X = x + by * (b[1] - z) / l, Z = z - by * (b[0] - x) / l; if (pits.some((p) => p !== o && p.heat > 0 && Math.hypot(p.x - X, p.z - Z) < APART) || !clear(X, Z)) return; Object.assign(o, { x: X, z: Z, heat: 0.02, left: 14 + 10 * rand(), n: o.n + 1, wet: 0 }); };
    return {
        all, pits, /** Where it burns in the street now. */ get street() { return pits.filter((p) => p.heat > 0.15).map((p) => ({ x: p.x, z: p.z, r: PIT })); }, get heat() { return heat; }, get alight() { return all.filter((o) => o.heat > 0).length; },
        light(o) { o.heat = Math.max(o.heat, KINDLE); },
        /** Water on one thing for dt seconds. True when that put it out. */
        hose(o, dt) { if (!(o.heat > 0)) return false; o.heat = Math.max(0, o.heat - HOSE * dt); if (o.heat > 0) { o.wet = Math.max(o.wet, 0.4); return false; } o.wet = SOAK; if (o.left !== undefined) o.left = 0; return true; },
        /** sky: { fire, rain, snow, wind }, each from 0, as townWeather has them. The wind blows to +x. clear(x, z): whether fire may land there in the street: not on a car, nor right before one. */
        step(dt, { fire = 0, rain = 0, snow = 0, wind = 0 } = {}, clear = () => true) {
            const wet = Math.max(rain, 0.8 * snow); heat = 0;
            if (fire > 0.05 && (due -= dt * fire) <= 0) { due = 1.5; const o = pits.find((p) => p.heat === 0); if (o) drop(o, clear); } for (const p of pits) if (p.heat > 0) { p.left -= dt * (fire > 0.05 ? 1 : 3); p.heat = wet > 0.05 || p.left <= 0 ? Math.max(0, p.heat - dt * (0.4 + wet)) : p.wet > 0 ? p.heat : Math.min(1, p.heat + dt * 0.8); if (p.wet > 0) p.wet -= dt; }
            all.forEach((o, i) => {
                const damp = o.wet > 0; if (damp) o.wet = Math.max(0, o.wet - dt);
                if (o.heat === 0) { let risk = 0.03 * fire * (o.kind === "trees" ? 1.6 : 1); if (wet < 0.05) for (const p of near[i]) if (p.heat > 0.5) risk += 0.02 * p.heat * (1 + Math.max(-0.8, Math.min(1.5, wind)) * (o.x - p.x) / SPREAD); if (risk > 0 && !damp && rand() < 1 - Math.exp(-risk * dt)) o.heat = KINDLE; else if (fire < 0.05) o.burnt = Math.max(0, o.burnt - dt / 60); return; }
                const fed = fire > 0.05 ? 1 : o.burnt < 0.6 ? 1 : 0, quick = o.kind === "trees" ? 1.7 : 1; o.heat = wet > 0.05 ? o.heat - dt * (0.05 + 0.2 * wet) : damp ? o.heat : fed ? Math.min(1, o.heat + dt * quick * 0.09) : o.heat - dt * 0.05; o.burnt = Math.min(1, o.burnt + dt * o.heat * quick / 45); if (o.heat <= 0) o.heat = 0; heat += o.heat;
            }); heat /= all.length || 1; return heat;
        },
    };
}
/** What the street is like in this page's weather, in a word, for the car a friend's computer sends: how icy, in hundredths, and where it burns, x and z in metres. "0" is a dry street. */
export const streetWord = (ice, fires) => [Math.round(100 * Math.max(0, Math.min(1, ice || 0))), ...fires.slice(0, 6).flatMap((f) => [+f.x.toFixed(1), +f.z.toFixed(1)])].join();
/** The street a car is on, from what the others tell: that of whoever has been in the town longest and tells of one. { ice, fires } as world/townRace.mjs has it. */
export function streetFrom(folk) { let w = "", n = Infinity; for (const p of folk) if (p.street && p.n < n) { n = p.n; w = p.street; } const v = w.split(",").map(Number); return { ice: (v[0] || 0) / 100, fires: Array.from({ length: Math.floor((v.length - 1) / 2) }, (_, i) => ({ x: v[1 + 2 * i], z: v[2 + 2 * i], r: PIT })) }; }
