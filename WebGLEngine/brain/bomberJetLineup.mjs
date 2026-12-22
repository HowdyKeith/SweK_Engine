// WebGLEngine/brain/bomberJetLineup.mjs -- the jet's LINE-UP-150 re-attack and head-on SLIDE, for pages (2026-12-22, Keith: "Add line-up for jets")
//
// The rounds behind the jet default (docs/BOMBER-JET-DEFAULT.md) flew the LINE-UP-150 arena: tools/ship/bomberJetSlide.mjs's slide (inside 350 m and closing faster than 40 m/s, the heading turned
// to pass 40 m to the side the jet is on) under tools/ship/bomberReattackLineup.mjs's line-up wrapper at 150 m/s (once in within 600 m and out again: EXTEND at 190 m/s to 10 km ahead and 1.5 km
// aside, LINE-UP from 9 km ahead along a carrot 1.5 km nearer than the jet on the bomber's track, hand back to the pursuit within 3.1 km). Those modules read node:fs, so a page cannot load them.
// This module is the same arithmetic with no Node import; tools/ship/bomberJetLineup-selfcheck.mjs holds it equal to the tools' wrappers fight for fight. docs/BOMBER-DEFAULT-COLLISIONS.md found
// that on the plain fight at scale 2, without these, the default jet brings down 16 of 64 and loses 134 of 192 jets.
"use strict";
import * as AF from "./autopilotFlight.mjs";

export const SLIDE = Object.freeze({ range: 350, offset: 40, closing: 40 });
export const REACH_M = 600;
export const LINEUP150 = Object.freeze({ ahead: 10000, side: 1500, startAhead: 9000, extendSpeed: 190, speed: 150, carrot: 1500, handBack: 3100 });
const bearing = (from, to) => Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
const trackOf = (b) => { const v = b.vel, h = Math.atan2(-v[1], v[0]); return { f: [Math.cos(h), -Math.sin(h)], r: [-Math.sin(h), -Math.cos(h)] }; };
const aheadOf = (pos, b) => { const { f } = trackOf(b), q = b.pos; return (pos[0] - q[0]) * f[0] + (pos[1] - q[1]) * f[1]; };
const extendPoint = (pos, b, L) => { const { f, r } = trackOf(b), q = b.pos, lat = (pos[0] - q[0]) * r[0] + (pos[1] - q[1]) * r[1], side = lat < 0 ? -1 : 1; return [q[0] + f[0] * L.ahead + r[0] * side * L.side, q[1] + f[1] * L.ahead + r[1] * side * L.side]; };
const carrotPoint = (pos, b, L) => { const { f } = trackOf(b), q = b.pos, a = aheadOf(pos, b) - L.carrot; return [q[0] + f[0] * a, q[1] + f[1] * a]; };

/** The slide's heading, or null outside it. */
export function slideHeading(pos, vel, q, qv, S = SLIDE) {
    const d = [q[0] - pos[0], q[1] - pos[1], q[2] - pos[2]], r = Math.hypot(...d);
    if (!(r > 1e-9)) return null;
    const closing = -((qv[0] - vel[0]) * d[0] + (qv[1] - vel[1]) * d[1] + (qv[2] - vel[2]) * d[2]) / r;
    if (r >= S.range || closing <= S.closing) return null;
    const los = Math.atan2(-d[1], d[0]), h = Math.atan2(-vel[1], vel[0]), f = [Math.cos(h), -Math.sin(h)], cr = f[0] * d[1] - f[1] * d[0];
    return AF.wrapAngle(los + (cr > 0 ? 1 : cr < 0 ? -1 : 1) * Math.atan(S.offset / r));
}
export function slidePilot(pilot, bomber, S = SLIDE) {
    return (state, target, wind) => { const h = slideHeading(state.pos, state.vel, bomber.state.pos, bomber.state.vel, S); return h === null ? pilot(state, target, wind) : pilot(state, { ...target, heading: h }, wind); };
}
/** The line-up wrapper over `inner`; `craft.reattackMode()` says which leg it flies. */
export function lineupPilot(inner, bomber, craft, L = LINEUP150) {
    let mode = "attack", reach = "never";
    craft.reattackMode = () => mode;
    return (state, target, wind) => {
        const q = bomber.state.pos, p = state.pos, r = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
        if (mode === "attack") { if (reach === "never" && r < REACH_M) reach = "in"; else if (reach === "in" && r >= REACH_M) mode = "extend"; }
        else if (mode === "extend") { if (aheadOf(p, bomber.state) >= L.startAhead) mode = "lineup"; }
        else if (r <= L.handBack) { mode = "attack"; reach = "never"; }
        if (mode === "attack") return inner(state, target, wind);
        if (mode === "extend") return inner(state, { heading: bearing(p, extendPoint(p, bomber.state, L)), altitude: q[2], airspeed: L.extendSpeed }, wind);
        return inner(state, { heading: bearing(p, carrotPoint(p, bomber.state, L)), altitude: q[2], airspeed: L.speed }, wind);
    };
}
/** 2026-12-22, Keith's page default ("lets do the 3 decisions"; docs/BOMBER-PAGE-BEAMFIX.md, -LINEUP-NOSLIDE.md): the page's jets fly the line-up WITHOUT the slide, and a jet whose own start
 *  (`kinds[i]`, BF.build's scenario.fighters[i].kind) is the beam flies the plain fight, with no line-up. wrapJets, below, is the line-up as it was and stays for the rounds flown on it. */
export function wrapPage(arena, kinds) {
    const b = arena.crafts[0];
    arena.crafts.slice(1).forEach((c, i) => { if (kinds[i] !== "beam") c.pilot = lineupPilot(c.pilot, b, c); });
    return arena;
}
/** Put the slide and the line-up on every fighter of a bomber-fight arena (crafts[0] the bomber), as the LINE-UP-150 arena does. */
export function wrapJets(arena) {
    const b = arena.crafts[0];
    for (const c of arena.crafts.slice(1)) c.pilot = lineupPilot(slidePilot(c.pilot, b), b, c);
    return arena;
}
