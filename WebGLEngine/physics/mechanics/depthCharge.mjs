// WebGLEngine/physics/mechanics/depthCharge.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE DEPTH CHARGE: THE SURFACE SHIP'S WEAPON (Keith, 2026-11-28: "Depth charges for the ship, which turns it from target into opponent"). Rolled off the stern of a ship
// (physics/mechanics/surfaceShip.mjs) set to a depth, it sinks straight down at SINK_RATE and goes off at that depth -- or at the seabed if that comes first. Its blast falls off
// with distance: FULL damage within `fullRadius`, falling linearly to nothing at `damageRadius`.
//
//   THE NUMBERS  sinking 2.5 m/s (a wartime charge sank at 2 to 3 m/s); full damage 70 hit points within 5 m, nothing past 25 m: a boat of 100 hit points (brain/subDuel.mjs) is
//                sunk by two close ones, and a pattern of three over a well-placed datum kills it. Scaled like everything in this arena -- said plainly: not a model of any
//                real charge's lethal radius, which depended on the hull
//   NOT HERE     no drift with the sea, no throwers (a K-gun's sideways throw), no shock wave through the water's layers, no damage to the ship that drops it
// Pure: no DOM, no Math.random, no clock.
"use strict";
export const DEPTH_CHARGE = Object.freeze({ sinkRate: 2.5, fullRadius: 5, damageRadius: 25, fullDamage: 70, minDepth: 5, maxDepth: 120 });

/** Damage (hit points) at `distance` metres from a detonation. */
export function damageAt(distance, P = DEPTH_CHARGE) {
    if (!(distance >= 0) || distance >= P.damageRadius) return 0;
    if (distance <= P.fullRadius) return P.fullDamage;
    return P.fullDamage * (P.damageRadius - distance) / (P.damageRadius - P.fullRadius);
}
/** A charge rolled off at `pos` [x, y] (the stern, on the surface), set to `depth` m (clamped to minDepth .. maxDepth). */
export function drop(pos, depth, { id = 0, owner = 0 } = {}, P = DEPTH_CHARGE) {
    return Object.freeze({ id, owner, pos: Object.freeze([pos[0], pos[1], 0]), set: Math.min(P.maxDepth, Math.max(P.minDepth, depth)), status: "sinking" });
}
/** One tick: it sinks; at its set depth (or the floor, `floor` m) it detonates. Returns { charge, detonation } -- detonation null or { pos [x, y, z] }. */
export function stepCharge(c, { dt = 1 / 30, floor = 50 } = {}, P = DEPTH_CHARGE) {
    if (c.status !== "sinking") return { charge: c, detonation: null };
    const z = c.pos[2] - P.sinkRate * dt, at = Math.min(c.set, floor);
    if (-z >= at) { const pos = Object.freeze([c.pos[0], c.pos[1], -at]); return { charge: Object.freeze({ ...c, pos, status: "detonated" }), detonation: { pos } }; }
    return { charge: Object.freeze({ ...c, pos: Object.freeze([c.pos[0], c.pos[1], z]) }), detonation: null };
}
export function reportLines() {
    const P = DEPTH_CHARGE;
    return [`[depthCharge] sinks ${P.sinkRate} m/s (30 m in ${(30 / P.sinkRate).toFixed(0)} s); ${P.fullDamage} hp within ${P.fullRadius} m, falling to nothing at ${P.damageRadius} m; set ${P.minDepth} to ${P.maxDepth} m`];
}
