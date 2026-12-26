// WebGLEngine/brain/bomberSharpPass.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A SHARPER TURN ON A TRAINER'S HEAD-ON PASS (2026-12-24, docs/BOMBER-SHARP-PASS.md; Keith: "Make all three"). The fruit fly trained to fight brings its guns round too gently for a pass that is over in some 3 s. The rule: while a trainer closes
// on the bomber faster than FAST m/s its guide leads the bomber's bearing by LEAD s, and while it is also further off than the guide's break it is asked for TURN times the turn the guidance asks for. At any other time all of it is the
// guidance's own, so the beam and the attack from behind are as they were, to the tick. Head-on against regular gunners three trainers bring down 48 of 128 bombers with it and 13 without; in bomber.html's opening fight 58 and 37.
// bomber.html flies the trainers of that pilot on wrapTrainers, after brain/bomberKeepApart.mjs's, whose turn away from a team-mate is added last and is not doubled; brain/bomberFight.mjs does not know it, so a fight built there is as it
// was. The gate is tools/ship/bomberSharpPass-selfcheck.mjs.
"use strict";
import { attitude } from "../physics/mechanics/flightModel6dof.mjs";
import { GUIDE } from "./dogfightTask.mjs";

export const FAST = 70, LEAD = 2, TURN = 2;

/** How fast a closes on b (states: pos, vel), m/s: dogfightTask.pursuit's closing speed. */
export const closing = (a, b) => { const d = b.pos.map((v, k) => v - a.pos[k]), r = Math.hypot(...d); return r > 1e-9 ? -d.reduce((n, v, k) => n + v * (b.vel[k] - a.vel[k]), 0) / r : 0; };
const wrapped = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** The target a trainer in `state` is asked for where the guidance asks for `target`: TURN times the turn while it closes on `bomber` (a craft) fast from outside the break, and the same object at any other time. */
export function askedOf(state, target, bomber) {
    if (bomber.status !== "airborne" || Math.hypot(...bomber.state.pos.map((v, k) => v - state.pos[k])) <= GUIDE.breakRange || closing(state, bomber.state) <= FAST) return target;
    const h = attitude(state).heading;
    return { ...target, heading: h + TURN * wrapped(target.heading - h) };
}
/** The rule round a trainer's pilot. */
export const sharpPilot = (pilot, bomber) => (state, target, wind) => pilot(state, askedOf(state, target, bomber), wind);
/**
 * Every trainer of a bomber fight's arena (crafts 1 on) on the rule. The guide depends on where the trainer is, so a trainer's `guide` is asked for each time it is read: its own, or that with the lead while it closes fast. The arena reads it from
 * the states a tick starts with, so nobody who steps the arena has to set it.
 */
export function wrapTrainers(arena) {
    const [bomber, ...trainers] = arena.crafts;
    for (const c of trainers) {
        const slow = c.guide, fast = Object.freeze({ ...slow, leadTime: LEAD });
        c.pilot = sharpPilot(c.pilot, bomber);
        Object.defineProperty(c, "guide", { get: () => (closing(c.state, bomber.state) > FAST ? fast : slow), enumerable: true, configurable: true });
    }
    return arena;
}
