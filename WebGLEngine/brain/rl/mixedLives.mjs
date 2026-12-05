// WebGLEngine/brain/rl/mixedLives.mjs -- UNNUMBERED (the version is chosen at ship time; the gate is tools/ship/mixedLives-selfcheck.mjs; the note is brain/FLY_LIFE_SEEDS_MIXED_WIP.md)
//
// A ROUND'S LIVES FROM A MIXED STREAM. brain/rl/compassEnv.mjs seeds xorshift32 with a life's seed as it is, so an arithmetic run of seeds (base + 7919 k, every compass round before 2026-12-05)
// gives patterned first draws -- the landmarks' azimuths (brain/FLY_GATE_WHICH_LIVES_WIP.md section 3). mixedLives(base, n) gives n lives whose seeds are murmur3's 32-bit finaliser of base + k + 1:
// a bijection of the 32-bit numbers (so distinct), 0 only at 0 (so never 0), every output bit hanging on every input bit. New compass-scene rounds draw their lives with it; earlier rounds are untouched.
// Pure: no I/O, no clock, no Math.random.
"use strict";

/** murmur3's 32-bit finaliser: a bijection of the unsigned 32-bit numbers. */
export function fmix32(h) { h >>>= 0; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16; return h >>> 0; }

/** n lives (seeds, unsigned 32-bit, never 0, distinct) for a round whose base is `base` (a whole number from 0 to 2^32 - n - 2). */
export function mixedLives(base, n) {
    if (!(Number.isInteger(base) && base >= 0 && Number.isInteger(n) && n >= 1 && base + n + 1 <= 0xffffffff)) throw new Error(`mixedLives.mixedLives: a base from 0 and a count from 1 within 2^32 (got ${base}, ${n})`);
    return Object.freeze(Array.from({ length: n }, (_, k) => fmix32(base + k + 1)));
}
