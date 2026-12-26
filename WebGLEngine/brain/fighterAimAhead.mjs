// WebGLEngine/brain/fighterAimAhead.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE AUTOPILOT'S FIGHTERS AIM AHEAD (2026-12-24, docs/BATTLESHIP-AIM.md; Keith: "Put it on the page"). The PD autopilot (brain/autopilot6dof.mjs) has no term for a target whose bearing turns, so its nose trails one by kd/kp, 0.82 s of its
// turning: strafing past a battleship its fighters were off the ship and hardly fired, and never won. The rule: while a fighter strafes (brain/spaceArena.mjs: within 220 units and closing, its thrust cut) its nose is asked for where the ship
// will be seen AHEAD s later. Whether it fires is judged as before, against the ship as it is. Against regular gunners eight of them then win 200 of 512 fights and the ship 311, a fair fight from every start. The amount is sensitive: 108 at
// 0.55 s, 327 at 0.65. space-battleship.html flies its autopilot so; brain/spaceArena.mjs does not know it, so a fight built there is as it was. The gate is tools/ship/battleshipAim-selfcheck.mjs.
"use strict";
import * as AP from "./autopilot6dof.mjs";
import { STRAFE_RANGE } from "./spaceArena.mjs";

export const AHEAD = 0.6;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** What a strafing fighter's nose is asked for: the target moved by `ahead` seconds of the part of its velocity, against the fighter, that is across the line of sight. The same object when the fighter does not strafe: spaceArena.fighterAim says it
 * does by a standoff past the strafing range, which is what cuts its thrust. */
export function aheadOf(body, target, opts = {}, ahead = AHEAD) {
    if (!(opts.standoff > STRAFE_RANGE)) return target;
    const rel = target.pos.map((v, k) => v - body.pos[k]), vel = target.vel.map((v, k) => v - body.vel[k]), along = dot(vel, rel) / dot(rel, rel);
    return { ...target, pos: target.pos.map((v, k) => v + ahead * (vel[k] - along * rel[k])) };
}
/** The autopilot aiming `ahead` s ahead while it strafes, its trigger judged against the target as it is; at any other time the autopilot to the bit. A spaceArena craft's `pilot`. */
export const aimAhead = (ahead = AHEAD) => (body, target, opts = {}) => {
    const today = AP.decide(body, target, opts), at = aheadOf(body, target, opts, ahead);
    return at === target ? today : { ...AP.decide(body, at, opts), firing: today.firing };
};
