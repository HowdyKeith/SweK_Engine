// WebGLEngine/ui/flyClimb.mjs -- 2026-12-28 -- A FLY ON THE WALLS AND THE CEILING OF A GAME, and the way it then sees. Keith: "can doom or quake allow our fly to either walk on walls or ceiling and rotate the view?"
//
// A game such as Quake knows for the player's box where it can be and where not, and tells how far it gets from here to there. The places where the box touches something are a surface of their own, and that is what is walked on here:
// so the fly is always somewhere the game allows, and everything in the game finds it where it is. Up a wall where the floor ends at one, over an edge where it ends at none, and back where there is no way.
// THAT IT CLIMBS IS A FLY'S; how it does it is geometry, not its brain's. Used by ui/flyQuake.js. Pure: no page, no clock, no Math.random. Gate: tools/ship/flyClimb-selfcheck.mjs.
//
//   trace(a, b)   how far the box gets from a to b: { fraction, endpos, normal, startsolid, world (whether what it met is part of the level, and not a door) }
//   good(o, n)    whether the box at o, against a surface that faces n, has something under it that a fly would stand on (no sky, no lava)
//   a place       { o: where the box is, n: which way the surface faces, f: which way the fly does }; n and f are of length 1 and square to each other
"use strict";

export const FLOOR = 0.7, STEP = 18, RATE = 360, GLIDE = 220;   // steeper than FLOOR and it is a wall, as Quake has it; STEP: what the player walks up without climbing; degrees and units a second for the view to follow
const RAD = Math.PI / 180, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], go = (a, v, k) => [a[0] + k * v[0], a[1] + k * v[1], a[2] + k * v[2]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return l > 1e-9 ? [v[0] / l, v[1] / l, v[2] / l] : null; };
/** v turned round k (of length 1) by so many radians, to the left when k points at you. */
export function spin(v, k, by) { const c = Math.cos(by), s = Math.sin(by), x = cross(k, v), d = dot(k, v) * (1 - c); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; }
/** f, made square to n. */
const along = (f, n) => unit(go(f, n, -dot(f, n))) || unit(cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
/** The way it goes on, when the surface that faced n goes over into one that faces m: what was ahead is bent with it. */
export function bend(f, n, m) { const k = unit(cross(n, m)); return along(k ? spin(f, k, Math.acos(Math.max(-1, Math.min(1, dot(n, m))))) : f, m); }

/** The box goes `far` on from `at`. Gives the new place and how: "on", "corner" (up what was before it), "edge" (over the end of the surface), "back" (no way on: it stays) or "lost" (there is no surface under it any more). */
export function crawl(trace, good, at, far) {
    const { o, n, f } = at, reach = far + 2, under = trace(o, go(o, n, -4)); if (under.startsolid || !(under.fraction < 1) || dot(under.normal, n) < 0.5) return { ...at, how: "lost" };
    const stay = { ...at, how: "back" }, to = (p, m, how) => (p.world && good(p.endpos, m) ? { o: p.endpos, n: m, f: bend(f, n, m), how } : stay), ahead = trace(o, go(o, f, far));
    if (ahead.startsolid) return { ...at, how: "lost" }; if (ahead.fraction < 1) return to(ahead, ahead.normal, "corner");
    const p = ahead.endpos, down = trace(p, go(p, n, -reach)); if (down.fraction < 1) return to(down, down.normal, "on");
    const q = down.endpos, round = trace(q, go(q, f, -2 * reach)); return round.fraction < 1 && !round.startsolid ? to(round, round.normal, "edge") : stay;
}

/** The same, for a body that is small in the middle of its box: at an edge the box still has hold by a corner when the fly has long nothing under it (at first it hung so in half of all pictures), so there it goes on at once, round the edge, until its
 * middle is on something again: firm(o, n). Not found within ROUND: no way. how is "edge" when it went so. */
const ROUND = 96;
export function creep(trace, good, firm, at, far) {
    let c = crawl(trace, good, at, far); if (c.how === "back" || c.how === "lost" || firm(c.o, c.n)) return c;
    for (let gone = 0; gone < ROUND; gone += 4) { c = crawl(trace, good, c, 4); if (c.how === "back" || c.how === "lost") break; if (firm(c.o, c.n)) return { ...c, how: "edge" }; } return { ...at, how: "back" };
}

/** Whether somebody who walks on the floor towards `f` has come to a wall that can be climbed: the place on it, or null. What it could step up is no wall. */
export function meet(trace, good, o, f, near = 6) {
    const up = trace(o, [o[0], o[1], o[2] + STEP + 2]); if (up.startsolid || up.fraction < 1) return null; const p = trace(up.endpos, go(up.endpos, f, near));
    return p.fraction < 1 && !p.startsolid && p.world && Math.abs(p.normal[2]) <= FLOOR && good(p.endpos, p.normal) ? { o: p.endpos, n: p.normal, f: bend(f, [0, 0, 1], p.normal) } : null;
}

/** Quake's three angles (pitch, down is positive; yaw, left is; roll) for eyes that look along f with u above them. */
export function anglesOf(f, u) {
    const r = cross(f, u), flat = Math.hypot(f[0], f[1]); if (flat < 1e-5) return [f[2] > 0 ? -90 : 90, Math.atan2(r[0], -r[1]) / RAD, 0];   // straight up or down: which way the top points is all in the yaw
    return [Math.atan2(-f[2], flat) / RAD, Math.atan2(f[1], f[0]) / RAD, Math.atan2(-r[2], u[2]) / RAD];
}
/** The five views of the fly, in the order of ui/flyTv.mjs: ahead, left, right, up, down. Each [f, u]. */
export function viewsOf(f, u) { const l = cross(u, f), no = (v) => [-v[0], -v[1], -v[2]]; return [[f, u], [l, u], [no(l), u], [u, no(f)], [no(u), f]]; }
/** Somebody upright who faces `yaw` degrees. */
export const upright = (yaw) => ({ f: [Math.cos(yaw * RAD), Math.sin(yaw * RAD), 0], u: [0, 0, 1] });

/** The view follows the body, no faster than RATE and GLIDE: from now ({ f, u, eye: from the box's middle to the eye }) towards `to`, for dt seconds. there: whether it has come up with it. */
export function follow(now, to, dt) {
    let { f, u } = now; const l = cross(u, f), L = cross(to.u, to.f), turn = Math.acos(Math.max(-1, Math.min(1, (dot(f, to.f) + dot(u, to.u) + dot(l, L) - 1) / 2))), most = RATE * RAD * dt;
    let k = null; if (turn > 1e-4) { k = go(go(cross(f, to.f), cross(u, to.u), 1), cross(l, L), 1); k = Math.hypot(...k) > 1e-3 ? unit(k) : unit(go(f, to.f, 1)) || unit(go(u, to.u, 1)) || unit(go(l, L, 1)); }   // the other way up exactly: it rolls over
    const done = !k || turn <= most; if (done) ({ f, u } = to); else { f = unit(spin(f, k, most)); u = along(spin(u, k, most), f); }
    const d = go(to.eye, now.eye, -1), len = Math.hypot(...d), close = len <= GLIDE * dt; return { f, u, eye: close ? to.eye : go(now.eye, d, GLIDE * dt / len), there: done && close };
}
/** How far the middle of a box is from a plane that faces n and that it touches. */
export const depth = (mins, maxs, n) => -[0, 1, 2].reduce((a, i) => a + n[i] * (n[i] > 0 ? mins[i] : maxs[i]), 0);
/** Points just inside what the box stands against: its middle and eight about it, square to n. */
export function feet(o, n, deep, wide = 12) { const a = along([0, 0, 1], n), b = cross(n, a), p = go(o, n, -deep), out = []; for (const i of [0, -wide, wide]) for (const j of [0, -wide, wide]) out.push(go(go(p, a, i), b, j)); return out; }
/** Whether sky is painted at p, on a surface that faces n or away from it. Of a level as WebQuake has it: a builder may paint the sky on solid stone, and then nothing but the paint says so (LibreQuake's first level is such: the fly walked among the stars). */
export function skyAt({ faces, texinfo }, p, n) {
    const known = SKIES.get(faces) || faces.filter((f) => f.sky === true); if (!SKIES.has(faces)) SKIES.set(faces, known);
    return known.some((f) => { const m = f.plane.normal; if (Math.abs(dot(p, m) - f.plane.dist) > 4 || Math.abs(dot(m, n)) < 0.9) return false; return texinfo[f.texinfo].vecs.every((v, i) => { const s = dot(p, v) + v[3] - f.texturemins[i]; return s >= 0 && s <= f.extents[i]; }); });
}
const SKIES = new WeakMap();
