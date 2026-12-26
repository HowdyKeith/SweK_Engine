// WebGLEngine/world/townPond.mjs -- 2026-12-24 -- THE POND OF AVATAR TOWN, WITHOUT A PICTURE.
//
// Keith: "Can a peer swim their fish brain in the avatar town lake?" There was no lake, so this is one: where its bank runs, how deep it is, and how its water goes round. The fish
// (world/townFish.mjs) swims in it, the walkers (world/avatarTown.mjs) stop at it, and world/townPondScene.mjs draws it. The same functions make the ponds the fish practises in, which are
// not this one. Pure. Gate: tools/ship/townFish-selfcheck.mjs.
"use strict";
/** a and b: half its length and half its width, metres. wave: how the bank wanders off an ellipse, [times round, how much, from where]. deep: in the middle. whirl: how fast the water goes along the bank, metres a second: a trickle at one end keeps it moving. */
export const POND = Object.freeze({ x: -12, z: 24, a: 6.8, b: 2.85, wave: Object.freeze([[2, 0.05, 0.7], [3, 0.055, 2.1]]), deep: 1.35, whirl: 0.13 });
export const WATER = 0.26, GRASS = 0.4, SLOPE = 0.55;   // heights in the town, and how far the bank takes to come down to the water
/** The two tiles of world/avatarTown.mjs's map it has, 'w' there. */
export const LOT = Object.freeze({ x0: -20, x1: -4, z0: 20, z1: 28 });
/** A few planks out over it, from the pavement to the north, to look down from. */
export const DECK = Object.freeze({ x: -12, half: 0.9, from: 20, to: 22.7, top: 0.5 });
export const onDeck = (x, z, r = 0) => Math.abs(x - DECK.x) <= DECK.half - r && z >= DECK.from && z <= DECK.to - r;

/** How far the water reaches from the middle, in the direction q (0 along x, a quarter turn along z). */
export function rim(P, q) { let w = 1; for (const [n, much, at] of P.wave) w += much * Math.sin(n * q + at); return w / Math.hypot(Math.cos(q) / P.a, Math.sin(q) / P.b); }
/** 0 in the middle, 1 at the water's edge, more on land. */
export function share(P, x, z) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); return d < 1e-9 ? 0 : d / rim(P, Math.atan2(dz, dx)); }
export const depth = (P, x, z) => { const s = share(P, x, z); return s >= 1 ? 0 : P.deep * (1 - s * s * s * s); };
/** Metres from the water's edge along the line to the middle: more than 0 on land. */
export const inland = (P, x, z) => { const d = Math.hypot(x - P.x, z - P.z); return d - rim(P, Math.atan2(z - P.z, x - P.x)); };
/** Where in the water is nearest somebody at x, z: `at` of the way out. */
export const beside = (P, x, z, at = 0.8) => { const q = Math.atan2(z - P.z, x - P.x), d = Math.min(at * rim(P, q), Math.hypot(x - P.x, z - P.z)); return { x: P.x + d * Math.cos(q), z: P.z + d * Math.sin(q) }; };
/** How the water moves, metres a second: slowly round and round, still in the middle and against the bank. */
export function flow(P, x, z) { const s = share(P, x, z); if (s >= 1) return [0, 0]; const k = P.whirl * P.b * (1 - s ** 8); return [-k * (z - P.z) / (P.b * P.b), k * (x - P.x) / (P.a * P.a)]; }
/** How far it is from here to the bank, looking along `head` (0 is +z, a quarter turn is +x), but no further than `most`. A fish needs water under it, so its bank is at `at` of the way. */
export function sight(P, x, z, head, most = 2.4, at = 0.93) { const s = Math.sin(head), c = Math.cos(head); let d = 0; while (d < most) { if (share(P, x + s * d, z + c * d) >= at) return d; d += 0.12; } return most; }
/** The ground of the pond's lot: grass, coming down to the water, and the bed under it. */
export const bed = (x, z) => { const o = inland(POND, x, z); if (o <= 0) return WATER - depth(POND, x, z); const k = Math.min(1, o / SLOPE); return WATER + (GRASS - WATER) * k * k * (3 - 2 * k); };
export const onLot = (x, z) => x > LOT.x0 && x < LOT.x1 && z > LOT.z0 && z < LOT.z1;
/** What is under a foot there: the planks, the bank, or the water's face. */
export const footing = (x, z) => (onDeck(x, z) ? DECK.top : Math.max(WATER, bed(x, z)));
/** Too deep to walk in, for somebody of radius r: a foot may be in the reeds, and no more. */
export const tooDeep = (x, z, r = 0.35) => onLot(x, z) && !onDeck(x, z, Math.min(r, 0.3)) && inland(POND, x, z) < r - 0.15;
/** A pond to practise in: its own size, its own bank, and its own whirl, either way round and up to three times as strong as the town's, because in still water a fish learns nothing about being carried. r: a source of numbers from 0 to 1. */
export const practicePond = (r) => ({ x: 0, z: 0, a: 4.5 + 3.5 * r(), b: 2.4 + 1.6 * r(), wave: [[2, 0.09 * r(), 6.3 * r()], [3, 0.08 * r(), 6.3 * r()], [5, 0.03 * r(), 6.3 * r()]], deep: 1 + 0.6 * r(), whirl: (0.15 + 0.25 * r()) * (r() < 0.5 ? -1 : 1) });
