// WebGLEngine/brain/pinball/pinballPlayers.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE HAND-WRITTEN PLAYERS OF THE PINBALL ROUND (brain/PINBALL_WIP.md): SCRIPTED (the bar), NONE and RANDOM (the floors). Plain ES module, no
// Node imports, so the page (pinball-brain.html) plays the very rule the round recorded. Each is (obs, sim) -> [left held, right held].
"use strict";
import { TABLE, FLIP_LEN, R } from "./pinballSim.mjs";

export const SCRIPT_STRENGTH = 0.5, REACH_MARGIN = 0.6, REACH_ABOVE = 3, FALLING = -1, RANDOM_SEED = 20261215;

/** SCRIPTED: each flipper held while the ball is inside its reach (its length plus the ball's radius and REACH_MARGIN, from the pivot), no more
 *  than REACH_ABOVE above the pivot, and falling faster than 1 unit/s. The plunger at SCRIPT_STRENGTH. */
export function scripted(obs, s) { return TABLE.flippers.map((f) => Math.hypot(s.x - f.x, s.y - f.y) < FLIP_LEN + R + REACH_MARGIN && s.y < f.y + REACH_ABOVE && s.vy < FALLING); }
/** NONE: never flips. */
export const none = () => [false, false];
/** RANDOM: each flipper held or not at random each sixtieth of a second, from RANDOM_SEED and the ball's seed. */
export function randomPlayer(seed) { let a = (RANDOM_SEED ^ seed) >>> 0; const rng = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return () => [rng() < 0.5, rng() < 0.5]; }
