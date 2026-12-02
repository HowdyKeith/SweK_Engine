// WebGLEngine/render/shotOrigins.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHERE A SHOT IS DRAWN FROM (docs/SPACE-BATTLESHIP-GLB-MODEL-SWAP.md section 6.3). When a downloaded ship's turrets are not where the fight's are, its main rounds are DRAWN leaving the model's own barrels and merging
// into their true paths: the fight's rounds, hits and numbers are untouched; only the tracer is moved, and less each moment until it is on the true path.
//   - A round carries no seat id and is COPIED every tick (physics/mechanics/flightGuns.mjs stepRound: { ...round, pos, vel, age }), so it is known by what does not change in space: its owner, its birth time
//     (t - age) and its velocity (no gravity, so constant). `roundKey` is that.
//   - Its birth point is pos - vel x age. The first time a round is seen it is given the seat whose fight mount (in the world, now) is nearest its birth point, within MAX_MOUNT units, and the offset from its
//     birth point to that seat's MODEL muzzle (in the world, now). It is drawn at pos + offset x max(0, 1 - age / FADE).
//   - Keys of rounds no longer in flight are dropped.
// Pure: no clock, no random, no Three.js, no DOM.
"use strict";

export const FADE = 0.6, MAX_MOUNT = 12;

const fx = (v) => (Math.abs(v) < 5e-7 ? 0 : v).toFixed(6);
/** The round's key: owner | birth time | velocity, stable across the tick's copy. */
export const roundKey = (r, t) => `${r.owner}|${(t - (r.age || 0)).toFixed(6)}|${r.vel.map(fx).join(",")}`;
/** Where the round was fired: pos - vel x age (space: no gravity). */
export const birthOf = (r) => [0, 1, 2].map((i) => r.pos[i] - r.vel[i] * (r.age || 0));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * The seat a birth point belongs to: the entry of `muzzles` ([{ seat, mount (world), model (world) }]) whose mount is nearest, if within `max`, else null.
 */
export function nearestSeat(birth, muzzles, max = MAX_MOUNT) {
    let best = null, bd = Infinity;
    for (const m of muzzles) { const d = dist(birth, m.mount); if (d < bd) { bd = d; best = m; } }
    return best && bd <= max ? best : null;
}

/** Where a round with `offset` is drawn at its `age`: pos + offset x max(0, 1 - age / fade). */
export const drawnAt = (r, offset, fade = FADE) => { const k = Math.max(0, 1 - (r.age || 0) / fade); return [0, 1, 2].map((i) => r.pos[i] + offset[i] * k); };

/**
 * The page's keeper. place(rounds, t, muzzles, isMain) -> an array, one per round: the point to draw it at (a main round of a rigged ship, from its model muzzle) or null (draw it where it is). A round is given its
 * seat and offset the first time it is seen; later sights reuse them. Keys of rounds no longer in flight are dropped. size() is the number held.
 */
export function createShotOrigins({ fade = FADE, max = MAX_MOUNT } = {}) {
    const held = new Map();
    return {
        place(rounds, t, muzzles, isMain) {
            const out = new Array(rounds.length).fill(null), seen = new Set();
            if (!muzzles || !muzzles.length) { held.clear(); return out; }
            rounds.forEach((r, i) => {
                if (!isMain(r)) return;
                const key = roundKey(r, t); seen.add(key);
                let h = held.get(key);
                if (h === undefined) { const b = birthOf(r), s = nearestSeat(b, muzzles, max); h = s ? { seat: s.seat, offset: [0, 1, 2].map((k) => s.model[k] - b[k]) } : null; held.set(key, h); }
                if (h) out[i] = drawnAt(r, h.offset, fade);
            });
            for (const k of [...held.keys()]) if (!seen.has(k)) held.delete(k);
            return out;
        },
        seatOf(r, t) { const h = held.get(roundKey(r, t)); return h ? h.seat : null; },
        size: () => held.size,
    };
}

export function reportLines() {
    return [`[shotOrigins] a main round is drawn from its seat's MODEL muzzle and merges into its true path over ${FADE} s (the seat: the fight mount nearest its birth point, within ${MAX_MOUNT}); the fight is untouched`];
}
