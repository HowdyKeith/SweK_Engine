// WebGLEngine/brain/escortNear.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// AN ESCORT THAT STAYS BY ITS BATTLESHIP (2026-12-28, registered in docs/BATTLESHIP-NEAR-ESCORT.md). battleshipFight's escorts are flown by the arena's autopilot at the nearest enemy fighter, wherever that leads: the last attackers and the
// escort drift off together, out of the ship's guns, and seldom end it. This pilot does as that one does, but turns, brakes and comes back when its drift would carry it further than LEASH from the ship: outward at o units a second it needs
// o^2 / (2 BRAKE) to stop. A fight has it by battleshipFight.build's `escortPilot`; the module does not use it by default; space-battleship.html does for one escort or two beside one ship, and for one by each of two. One pilot flies one escort (it remembers whether it is on its way back). The gate is tools/ship/battleshipNearEscort-selfcheck.mjs.
"use strict";
import * as AP from "./autopilot6dof.mjs";

/** How far from the ship, in units; the slowing it counts on, units a second squared (the autopilot's thrust over a fighter's mass); and when it fights again: within this share of LEASH, coming in faster than this. */
export const LEASH = 100, BRAKE = 5, INSIDE = 0.9, INWARD = 3;
/** The way back: the nose along -HOME x place - SLOW x velocity, both from the ship. */
export const HOME = 0.12, SLOW = 0.9;

/** The pilot of one escort. `ship` gives the craft it stays by, asked every tick (the arena is built after its pilots); with none, or the ship lost, it is the autopilot to the bit. */
export function nearShip(ship, leash = LEASH) {
    let back = false;
    return (body, target, opts = {}) => {
        const fight = AP.decide(body, target, opts), s = ship();
        if (!s || s.dead) return fight;
        const r = body.pos.map((v, k) => v - s.body.pos[k]), v = body.vel.map((q, k) => q - s.body.vel[k]), d = Math.hypot(...r), out = r.reduce((q, x, k) => q + x * v[k], 0) / Math.max(d, 1e-9);
        if (!back && out > 0 && d + out * out / (2 * BRAKE) > leash) back = true;
        if (back && out < -INWARD && d < leash * INSIDE) back = false;
        if (!back) return fight;
        const a = r.map((x, k) => -HOME * x - SLOW * v[k]), n = Math.hypot(...a) || 1;
        return { ...AP.decide(body, { pos: body.pos.map((p, k) => p + 1000 * a[k] / n), vel: body.vel }, { ...opts, weaponSpeed: undefined, standoff: 0 }), firing: fight.firing };
    };
}
