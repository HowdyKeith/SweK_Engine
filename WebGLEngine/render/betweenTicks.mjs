// WebGLEngine/render/betweenTicks.mjs -- 2026-12-27 -- SMOOTH FLIGHT: the aircraft are worked out 30 times a second and were drawn where the last of those left them, so on a screen of 60 or 120 pictures a second they
// stood still for one picture and jumped on the next. Keith: "smoother flight". This draws them between the last two ticks, a tick late (33 ms), and nothing of the flight itself is changed.
//
// createBetween(dt)          .keep(crafts) before every tick; .show(crafts, rounds, u, draw) calls draw() with every craft's state u of the way (0 to 1) from the tick before to the last, and puts the states back
// ease(k, dt)                how far a camera goes towards its place in dt seconds, when it is to go k of the way in a sixtieth: the same on every screen
// Used by dogfight.html, bomber.html and es-flight6dof.html. Pure. Gate: tools/ship/betweenTicks-selfcheck.mjs.
"use strict";
const mix = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u), near = (a, b, u) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u;
/** Between two turns (four numbers, of length 1): the short way round. */
export function turnBetween(a, b, u) { const s = a.reduce((t, x, i) => t + x * b[i], 0) < 0 ? -1 : 1, q = a.map((x, i) => x + (s * b[i] - x) * u), n = Math.hypot(...q) || 1; return q.map((x) => x / n); }
/** Whether it flew from the one to the other, and was not put there. */
const near3 = (a, b, dt) => Math.hypot(...a.pos.map((x, i) => b.pos[i] - x)) < 2 + 4 * dt * Math.hypot(...b.vel);
export const stateBetween = (a, b, u) => ({ ...b, pos: mix(a.pos, b.pos, u), vel: mix(a.vel, b.vel, u), q: turnBetween(a.q, b.q, u) });
export const ease = (k, dt) => (dt > 0 ? 1 - (1 - k) ** (60 * dt) : k);

export function createBetween(dt) {
    const was = new WeakMap(), seat = new WeakMap();
    return {
        keep(crafts) { for (const c of crafts) { was.set(c, c.state); for (const s of c.seats || []) seat.set(s, s.state); } },
        show(crafts, rounds, u, draw) {
            if (!(u < 1)) return draw(); const back = [], put = (o, k, v) => { back.push([o, k, o[k]]); o[k] = v; };
            for (const c of crafts) { const a = was.get(c); if (a && a !== c.state && near3(a, c.state, dt)) put(c, "state", stateBetween(a, c.state, u)); for (const s of c.seats || []) { const p = seat.get(s); if (p && p !== s.state) put(s, "state", { ...s.state, yaw: near(p.yaw, s.state.yaw, u), pitch: near(p.pitch, s.state.pitch, u) }); } }
            for (const r of rounds) put(r, "pos", r.pos.map((x, i) => x - r.vel[i] * dt * (1 - u)));
            try { return draw(); } finally { for (const [o, k, v] of back) o[k] = v; }
        },
    };
}
