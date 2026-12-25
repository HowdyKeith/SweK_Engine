// WebGLEngine/brain/bomberKeepApart.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// KEEPING A BOMBER FIGHT'S TRAINERS APART (2026-12-22, docs/BOMBER-KEEP-APART.md; Keith: "Put it on the page"). Trainers on one pursuit drift together at about 1 m/s as they settle in behind the bomber and are
// lost in pairs: with bomber.html's own pilot, 100 of 768. The rule: while a flying team-mate is within NEAR_M, the heading asked of the pilot is turned away from the side the nearest one is on, the more the
// nearer, by up to TURN_RAD. Nothing else the guidance asks is changed, and with no team-mate near the pilot is handed the guidance's own target. 12 of 768 were lost with it.
// bomber.html flies its trainers on wrapTrainers; brain/bomberFight.mjs does not know it, so a fight built there is as it was. The gate is tools/ship/bomberKeepApart-selfcheck.mjs.
"use strict";

export const NEAR_M = 30, TURN_RAD = 0.15, ABREAST_M = 0.5;

/** How far to turn the heading asked (rad, right positive) for a craft (id, pos, vel) with these team-mates ([{ id, pos }], flying): away from the nearest within NEAR_M, the more the nearer; 0 with none. */
export function turnAway(me, mates) {
    let n = null, nd = NEAR_M;
    for (const q of mates) { const d = Math.hypot(...q.pos.map((v, k) => v - me.pos[k])); if (d < nd) { nd = d; n = q; } }
    if (!n) return 0;
    const h = Math.atan2(-me.vel[1], me.vel[0]), right = -(n.pos[0] - me.pos[0]) * Math.sin(h) - (n.pos[1] - me.pos[1]) * Math.cos(h);   // the mate's distance to the right: the heading's right-hand side is (-sin h, -cos h)
    const away = Math.abs(right) > ABREAST_M ? -Math.sign(right) : me.id > n.id ? 1 : -1;
    return away * TURN_RAD * (1 - nd / NEAR_M);
}
/** The target a craft's pilot is handed for the guidance's `target`, among these trainers (the craft may be one of them), on `state` (its own by default): the same object when no flying team-mate is near. */
export function askedOf(craft, trainers, target, state = craft.state) {
    const turn = turnAway({ id: craft.id, pos: state.pos, vel: state.vel }, trainers.filter((q) => q !== craft && q.status === "airborne").map((q) => ({ id: q.id, pos: q.state.pos })));
    return turn ? { ...target, heading: target.heading + turn } : target;
}
/** The rule round a craft's pilot. */
export const apartPilot = (inner, craft, trainers) => (state, target, wind) => inner(state, askedOf(craft, trainers, target, state), wind);
/** Every trainer of a bomber fight's arena (crafts 1 on) on the rule. */
export function wrapTrainers(arena) { const trainers = arena.crafts.slice(1); for (const c of trainers) c.pilot = apartPilot(c.pilot, c, trainers); return arena; }
