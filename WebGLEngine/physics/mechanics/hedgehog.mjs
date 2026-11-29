// WebGLEngine/physics/mechanics/hedgehog.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE AHEAD-THROWN WEAPON (Keith, 2026-11-29: "a hunter that beats the knuckling sub"). A depth charge (physics/mechanics/depthCharge.mjs) is rolled off the stern: the ship
// must be OVER the boat, and a boat that hears the attack coming (brain/subChargeEvasion.mjs's knuckle: a ping heard, a ship overhead) has the run-in and the charges'
// sinking -- some 20 s -- to sprint out of the pattern (measured 2026-11-29: the knuckle starts a median 62 m off, and the charges fell a median 57 to 87 m from it). The
// wartime answer was the Hedgehog: a pattern of small bombs THROWN AHEAD, landing while the ship still holds the boat on its sonar, before it is overhead. Here:
//
//   THE SALVO   `bombs` bombs in two rings round a point `range` m ahead of the bow: half on a ring of `inner` m, half on `outer` m (a filled pattern, not the wartime ring:
//               the arena's boat is 8 m long, not 70). They enter the water together
//   THE BOMBS   sink at `sinkRate` m/s to the seabed; CONTACT-FUSED -- one goes off only if it passes within `contactRadius` m of the boat's centre (as the torpedo's fuse is
//               measured: subTorpedo's 8 m), and does `damage` then; a bomb that hits nothing goes off on the bottom and harms no one
//   THE SHIP    carries `salvos`, one each `reload` s
// Scaled like everything in this arena, said plainly: not a model of the real weapon's numbers.
// Pure: no DOM, no Math.random, no clock.
"use strict";
export const HEDGEHOG = Object.freeze({ range: 200, inner: 7, outer: 15, bombs: 24, sinkRate: 7, contactRadius: 4, damage: 100, salvos: 4, reload: 30 });

/** A salvo from a ship at `pos` [x, y] heading `heading` (the arena's convention: forward [cos, -sin]): its bombs, entering the water `range` ahead. */
export function salvo(pos, heading, { id = 0, owner = 0 } = {}, P = HEDGEHOG) {
    const f = [Math.cos(heading), -Math.sin(heading)], c = [pos[0] + f[0] * P.range, pos[1] + f[1] * P.range], n = P.bombs / 2, out = [];
    for (let k = 0; k < P.bombs; k++) { const ring = k < n ? P.inner : P.outer, a = (2 * Math.PI * (k % n)) / n + (k < n ? 0 : Math.PI / n);
        out.push(Object.freeze({ id: id * 100 + k, owner, salvo: id, pos: Object.freeze([c[0] + Math.cos(a) * ring, c[1] + Math.sin(a) * ring, 0]), status: "sinking" })); }
    return Object.freeze({ centre: Object.freeze(c), bombs: Object.freeze(out) });
}
/** One tick of one bomb against the boat's centre `target` [x, y, z] (null: no boat): { bomb, hit, damage }. Contact is the closest approach ALONG THE STEP (a fast bomb
 *  cannot step through the boat). */
export function stepBomb(b, target, { dt = 1 / 30, floor = 50 } = {}, P = HEDGEHOG) {
    if (b.status !== "sinking") return { bomb: b, hit: false, damage: 0 };
    const z0 = b.pos[2], z1 = Math.max(-floor, z0 - P.sinkRate * dt);
    if (target) {
        const zc = Math.min(z0, Math.max(z1, target[2])), d = Math.hypot(b.pos[0] - target[0], b.pos[1] - target[1], zc - target[2]);
        if (d <= P.contactRadius) return { bomb: Object.freeze({ ...b, pos: Object.freeze([b.pos[0], b.pos[1], zc]), status: "hit" }), hit: true, damage: P.damage };
    }
    if (z1 <= -floor) return { bomb: Object.freeze({ ...b, pos: Object.freeze([b.pos[0], b.pos[1], -floor]), status: "bottom" }), hit: false, damage: 0 };
    return { bomb: Object.freeze({ ...b, pos: Object.freeze([b.pos[0], b.pos[1], z1]) }), hit: false, damage: 0 };
}
export function reportLines() {
    const P = HEDGEHOG;
    return [`[hedgehog] ${P.bombs} bombs in rings of ${P.inner} and ${P.outer} m, ${P.range} m ahead; sinking ${P.sinkRate} m/s (30 m in ${(30 / P.sinkRate).toFixed(1)} s); contact within ${P.contactRadius} m: ${P.damage} hp; ${P.salvos} salvos, ${P.reload} s apart`];
}
