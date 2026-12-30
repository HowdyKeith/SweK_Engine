// WebGLEngine/world/flyRide.mjs -- 2026-12-29 -- RIDE WITH THE FLY, IN A HEADSET: where the voxel world is put round whoever wears one, so that they sit behind the fly or look out through its eyes. Keith: "On the meta quest, it could also see spectator fly
// flight? Through fly eyes view?" and then "Both".
//   createRide({ eyes, calm }) -> { step(fly, head, dt, { clear, ground, stick }), swap(), carry(camera), eyes, dim, rim, at, F }
//     fly   { mid, eye, f, u }: its middle, its eyes, its ahead and its up, in the world's own axes (x, up, z), a block to a metre
//     head  { position, orientation } of the headset, in its own room. Where the head is at the first step is the seat; from there it leans and looks about as it likes
//     carry(camera): one eye's camera (engine/xrSession.mjs), with the room's place in the world put under it
// COMFORT. Your own head turns the picture at once, always. What the ride adds is what makes people ill, so the calm ride never tips and never turns gently: the horizon stays level however the fly sits, when it has gone quite another way for a second the picture goes dark for a
// moment and you face that way, by steps of 30 degrees, and the edge of the picture closes in the faster it goes. Not calm: you turn and roll with it, upside down too. These are the usual rules for headsets, NOT TRIED ON ANYBODY HERE.
// createPace(hz) tells whether the headset keeps up, and has less land drawn when it does not.
// A new fly somewhere else, or the other view, is behind the same moment of dark. Pure. Gate: tools/ship/flyRide-selfcheck.mjs.
"use strict";
import { mat4Multiply } from "../engine/xrSession.mjs";
export const BACK = 6.5, OVER = 2.2, STEP = Math.PI / 6, FADE = 0.12, FAR = 8, ASTRAY = 1.1, WAIT = 1;   // how far behind it and over it; one turn; seconds to go dark; blocks it may be off before that is a jump; how far off its way may be from yours, and how long, before the calm ride turns
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], go = (a, v, k) => [a[0] + k * v[0], a[1] + k * v[1], a[2] + k * v[2]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const flat = (yaw) => [Math.sin(yaw), 0, -Math.cos(yaw)], wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), yawOf = (v) => Math.atan2(v[0], -v[2]);
/** Which way a head looks, level. Straight up or down, by the top of it. */
export function headYaw({ x, y, z, w }) { const f = [-2 * (x * z + w * y), -2 * (y * z - w * x), -(1 - 2 * (x * x + y * y))], u = [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)]; return Math.abs(f[1]) > 0.9 ? yawOf(f[1] > 0 ? u.map((v) => -v) : u) : yawOf(f); }

/** WHETHER THE HEADSET KEEPS UP, and how much of the land to draw. hz: the pictures a second it asks for. -> { feed(ms since the last picture) -> level, level, hz, fps, late }
 * Level 0 is all of it, 1 without the far land, 2 only what is near. One picture in five late, over a second's worth of them, is a level less. It never goes back up in a ride: that would be a land that comes and goes. The first two seconds are not counted, for then everything is new. */
export const LEVELS = Object.freeze(["all of the land", "without the far land", "only the near land"]);
export function createPace(hz = 72) {
    let n = 0, late = 0, all = 0, time = 0, wait = 2 * hz; const pace = { level: 0, hz, fps: 0, late: 0, feed(ms) {
        if (!(ms > 0)) return pace.level; if (wait > 0) { wait--; return pace.level; } n++; all++; time += ms; if (ms > 1350 / hz) late++; if (n < hz) return pace.level; pace.fps = Math.round(1000 * all / time); pace.late = late / n;
        if (pace.late > 0.2 && pace.level < 2) { pace.level++; wait = hz >> 1; } n = late = all = time = 0; return pace.level; } }; return pace;
}
export function createRide({ eyes = false, calm = true, back: sit = BACK /* how far behind it, where a game has it smaller */ } = {}) {
    let yaw = null, mine = 0, off = 0, home = null, spot = null, F = [0, 0, -1], T = [0, 1, 0], far = sit, dim = 0, rim = 0, then = null, held = false, at = [0, 0, 0], M = null, back = null, speed = 0;
    const dark = (f) => { const was = then; then = was ? () => { was(); f(); } : f; };   // 2026-12-30: a button pressed while it was already going dark was lost; now both happen, in their order
    const ride = {
        get eyes() { return eyes; }, get calm() { return calm; }, get dim() { return dim; }, get rim() { return rim; }, get at() { return at; }, get F() { return F; }, get U() { return T; },
        /** The other view, behind a moment of dark. */ swap() { dark(() => { eyes = !eyes; far = sit; }); },
        /** Calm or not, behind the same dark. */ soothe(yes) { dark(() => { calm = yes; if (calm) { yaw = wrap(yawOf(Math.hypot(F[0], F[2]) > 0.2 ? F : T) - mine); off = 0; } }); }, get speed() { return speed; },
        /** The seat, in the headset's own room: where the eyes were at first, the way ahead and to the right. */ get seat() { return home && { p: home.p, F: flat(home.yaw), R: [Math.cos(home.yaw), 0, Math.sin(home.yaw)] }; },
        /** The headset found its room anew: where the head is now is the seat. */ again() { home = null; },
        step(fly, head, dt, { clear = () => 1, ground = () => -1e9, stick = 0 } = {}) {
            dt = Math.min(0.1, Math.max(0, dt)); if (!home) home = { p: [head.position.x, head.position.y, head.position.z], yaw: headYaw(head.orientation) };
            const level = Math.hypot(fly.f[0], fly.f[2]) > 0.35, to = eyes ? fly.eye : fly.mid; if (yaw === null) { yaw = level ? yawOf(fly.f) : 0; spot = [...to]; F = flat(yaw); }
            /* the stick, one step for one push */ if (Math.abs(stick) < 0.4) held = false; else if (Math.abs(stick) > 0.7 && !held) { held = true; const way = Math.sign(stick) * STEP; dark(() => { mine = wrap(mine + way); }); }
            /* dark, and light again: what changes, changes where nothing is seen */ if (then) { dim = Math.min(1, dim + dt / FADE); if (dim >= 1) { then(); then = null; } } else dim = Math.max(0, dim - dt / (2 * FADE));
            /* somewhere else at once: another fly */ if (Math.hypot(...to.map((v, i) => v - spot[i])) > FAR) { if (!then) dark(() => { spot = null; }); } else { const k = 1 - Math.exp(-dt / (eyes ? 0.1 : 0.2)), was = spot; spot = spot.map((v, i) => v + (to[i] - v) * k); if (dt > 0) speed += (Math.hypot(...spot.map((v, i) => v - was[i])) / dt - speed) * (1 - Math.exp(-dt / 0.3)); }
            if (!spot) { spot = [...to]; speed = 0; }
            if (calm) { const d = level ? wrap(yawOf(fly.f) - yaw) : 0; off = Math.abs(d) > ASTRAY ? off + dt : 0; if (off > WAIT && !then) { off = 0; dark(() => { yaw = wrap(yaw + STEP * Math.round(wrap(yawOf(fly.f) - yaw) / STEP)); }); } F = flat(yaw + mine); T = [0, 1, 0]; }
            else { const k = 1 - Math.exp(-dt / 0.22), c = Math.cos(mine), s = Math.sin(mine), R0 = cross(fly.f, fly.u), f = go(fly.f.map((v) => c * v), R0, s), mix = (a, b) => { const v = a.map((x, i) => x + (b[i] - x) * k); return dot(a, b) < -0.98 ? go(v, R0, 0.2 * k) : v; }; F = unit(mix(F, f)); const u = mix(T, fly.u); T = unit(go(u, F, -dot(u, F))); }
            rim = calm ? Math.min(1, Math.max(0, (speed - 3) / 7)) : 0;
            if (eyes) at = [...spot]; else { const seat = (d) => go(go(spot, F, -d), T, OVER * d / BACK), free = clear(spot, seat(sit + 0.6)) * (sit + 0.6) - 0.6, want = Math.max(Math.min(2, 0.5 * sit), Math.min(sit, free)); far += (want - far) * (1 - Math.exp(-dt / (want < far ? 0.4 : 1.2))); at = seat(far); }
            const g = ground(at[0], at[2]) + (eyes ? 0.35 : 1.1); if (calm || T[1] > 0) at[1] = Math.max(at[1], g);
            /* the room's axes, turned so that the way the head looked at first is the fly's ahead */ const R = cross(F, T), Z = F.map((v) => -v), c = Math.cos(home.yaw), s = Math.sin(home.yaw), X9 = go(R.map((v) => c * v), Z, -s), Z9 = go(R.map((v) => s * v), Z, c), o = go(go(go(at, X9, -home.p[0]), T, -home.p[1]), Z9, -home.p[2]);
            M = [...X9, 0, ...T, 0, ...Z9, 0, ...o, 1]; back = [X9[0], T[0], Z9[0], 0, X9[1], T[1], Z9[1], 0, X9[2], T[2], Z9[2], 0, -dot(X9, o), -dot(T, o), -dot(Z9, o), 1]; return ride;
        },
        /** Where a place in the headset's room is in the world. */
        place(p) { return [0, 1, 2].map((i) => M[i] * p[0] + M[4 + i] * p[1] + M[8 + i] * p[2] + M[12 + i]); },
        /** And a place in the world, in the headset's room. */ room(p) { return [0, 1, 2].map((i) => back[i] * p[0] + back[4 + i] * p[1] + back[8 + i] * p[2] + back[12 + i]); },
        carry(camera, depthFunc) { const p = ride.place([camera.position.x, camera.position.y, camera.position.z]), vp = mat4Multiply(camera.getViewProjMatrix(), back), own = { position: { x: p[0], y: p[1], z: p[2] }, viewProj: vp, getViewProjMatrix: () => vp, getMatrix: () => vp, depthFunc }; return Object.create(camera, Object.fromEntries(Object.entries(own).map(([k, value]) => [k, { value, enumerable: true }]))); },
    };
    return ride;
}
