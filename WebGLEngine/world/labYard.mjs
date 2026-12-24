// WebGLEngine/world/labYard.mjs -- 2026-12-24 -- THE PHYSICS LAB'S YARD IN AVATAR TOWN: an experiment of physics-lab.html, as large as life, to walk round and to push.
//
// Keith: "If we were in avatar town and the physics lab was enabled and active, could we see that represented live?", then "Then the fly could interact with the live physics lab?"
// The experiments are the lab's own (physics/labBench.mjs, imported by both pages and changed by neither). This file is what the yard adds, without a picture: how big each one stands and
// which way up, what is drawn of it, what somebody who walks into it does to it, what a fly would see of it, and how it is told to friends. ui/labWorker.mjs runs it, world/labYardScene.mjs
// draws it, ui/townLab.mjs shares it. Pure: no picture, no clock, no Math.random.
//
// WHAT THE YARD ADDS TO THE PHYSICS, SAID PLAINLY, because the lab's own page has none of it:
//   touch      a point inside a person or a fly is put back on their surface and keeps the speed that gave it. Only the experiments marked `touch` below can feel it: the others keep
//              their real state in a formula or a solver of their own and hand out copies, so pushing a copy would change nothing.
//   the string the balloon rises and is tied to the ground (the lab's floats where it is); the muscle is held at its middle; the swirl is in a jar (the lab's lets its grains fly off, 40 metres
//              out); the pile has a rim round it.
//   again      an experiment that is over (the asteroid has hit, the sheet has slid off) starts again after a few seconds.
// The lab's AI tests run on copies of their own (ai-bridge/labRun.js), so nobody in the town can touch those. Gate: tools/ship/townLab-selfcheck.mjs.
"use strict";

export const YARD = Object.freeze({ x: -12, z: -8, r: 3.9, pad: 4.2, step: 0.09, ground: 0.49, reach: 7.4, wake: 27, rest: 40, edge: 5.4 });   // metres: where; how wide the yard and its pad are; how far the pad is above the pavement, and so where its ground is; near enough to turn its knobs, near enough to start it, far enough to stop it; and what is not drawn past
export const MOST = 3200, UNIT = 4000, THINGS = 16;   // points an experiment may have; steps to the metre on the wire; things a fly is told of
const RAD = Math.PI / 180, DT = 0.016, HARD = 6;      // the lab's own step for everything that can be touched, and the fastest a touch can throw a point, metres a second

const mean = (s, n = s.n) => { let x = 0, y = 0, z = 0; const p = s.state.pos; for (let i = 0; i < n; i++) { x += p[3 * i]; y += p[3 * i + 1]; z += p[3 * i + 2]; } return [x / n, y / n, z / n]; };
const pull = (s, a) => { const v = s.state.vel; for (let i = 0; i < s.n; i++) for (let c = 0; c < 3; c++) v[3 * i + c] += a[c] * DT; };
const slow = (s, k) => { const v = s.state.vel, m = Math.exp(-k * DT); for (let i = 0; i < 3 * s.n; i++) v[i] *= m; };
const speed = (s) => { let x = 0, y = 0, z = 0; const v = s.state.vel; for (let i = 0; i < s.n; i++) { x += v[3 * i]; y += v[3 * i + 1]; z += v[3 * i + 2]; } return [x / s.n, y / s.n, z / s.n]; };
/** Tied by a string to (0, -up, 0): it rises, and past the string's length it is held. */
const tied = (up, long) => (s) => {
    let low = 0; const p = s.state.pos; for (let i = 1; i < s.n; i++) if (p[3 * i + 1] < p[3 * low + 1]) low = i; s.low = low;
    const m = mean(s), v = speed(s), d = [m[0], m[1] + up, m[2]], far = Math.hypot(...d) || 1, over = far - long, out = (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / far, hold = over > 0 ? 60 * over + Math.max(0, 7 * out) : 0;
    pull(s, [-hold * d[0] / far, 1.4 - hold * d[1] / far, -hold * d[2] / far]); slow(s, 0.7);
};
/** Held at its middle, softly, as if by a hand. */
const held = (s) => { const m = mean(s), v = speed(s); pull(s, m.map((q, c) => -9 * q - 2.5 * v[c])); slow(s, 0.8); };
/** Kept inside a round jar of this radius, in the experiment's own units. */
const jarred = (R) => (s) => { const p = s.state.pos, v = s.state.vel; for (let i = 0; i < s.n; i++) { const x = p[3 * i], y = p[3 * i + 1], z = p[3 * i + 2], d = Math.hypot(x, y, z); if (d <= R) continue; const out = (v[3 * i] * x + v[3 * i + 1] * y + v[3 * i + 2] * z) / d; for (let c = 0; c < 3; c++) { const u = p[3 * i + c] / d; p[3 * i + c] = u * R; v[3 * i + c] -= Math.max(0, out) * u; } } };
/** Nothing rolls past a rim of this radius. */
const rimmed = (R) => (s) => { const p = s.state.pos, v = s.state.vel; for (let i = 0; i < s.n; i++) { const d = Math.hypot(p[3 * i], p[3 * i + 2]); if (d <= R) continue; for (const c of [0, 2]) { p[3 * i + c] *= R / d; v[3 * i + c] *= -0.2; } } };

const post = (x, z, top, r = 0.05) => ["post", x, z, top, r], rod = (x1, y1, z1, x2, y2, z2, r = 0.04) => ["rod", x1, y1, z1, x2, y2, z2, r], gate = (w, h, z = 0) => [post(-w, z, h), post(w, z, h), rod(-w, h, z, w, h, z)];
const ROSE = 0xd8433b, SEA = 0x3aa6a0, CLOTH = 0xe8e3d3, JELLY = 0x6fc36b, WOOD = 0xc99a5b, SAND = 0xd9b36c, WARM = [0xff9a4a, 0xffc25c, 0xff7a5a], GREY = 0x8fa3bd;
/**
 * How each experiment stands in the yard. k: metres to one of its units. up: how high its middle is. tilt: how far its north side is lifted, in degrees. dx, dz: a shift, in metres.
 * ball: each point's radius in metres, the last one for all the rest, 0 for not drawn (or a function of the run). bar: the thickness of its links, if they are drawn. faces: what makes a
 * skin of it. see: which of its points a fly would see as things, the first so many or a list (none said: the whole as one). per: steps in a sixtieth of a second, the lab page's two unless said.
 */
export const FITS = Object.freeze({
    balloon: { k: 1, up: 2.6, faces: "tris", paint: ROSE, touch: true, per: 1, hold: tied(2.6, 2.45), more: (s) => { const i = 3 * (s.low || 0), p = s.state.pos; return [[p[i], p[i + 1], p[i + 2]], [0, -2.58, 0]]; }, bar: 0.012 },
    muscle: { k: 0.75, up: 2.1, faces: "tris", paint: 0xc4575a, touch: true, per: 1, hold: held, bar: 0.014 },
    flag: { k: 1.15, up: 2.25, faces: "grid:14:9", paint: 0x2f7fd0, touch: true, per: 1, props: () => [post(-1.38, 0, 3.4, 0.055), ["ball", -1.38, 3.44, 0, 0.09, 0xe8c65a]] },
    pile: { k: 1.7, up: 0.15, ball: [0.153], paint: [SAND, 0xc99f58, 0xe3c384], touch: true, per: 1, hold: rimmed(3.4 / 1.7), props: () => [["rim", 3.55]] },
    stretch: { k: 1.05, up: 3.35, tilt: 90, faces: "grid:12:12", paint: SEA, touch: true, per: 1, props: () => gate(1.25, 3.36) },
    cloth: { k: 1.3, up: 3.2, faces: "grid:21:21", paint: CLOTH, over: (s) => Math.max(...[0, 20, 220, 420, 440].map((i) => s.state.pos[3 * i + 1])) < -2.5, wait: 1, props: (s) => (s.cloth.scene === "HANG" ? pinPosts(s, 1.3, 3.2) : s.cloth.sphere ? [["ball", ...s.cloth.sphere.centre.map((v, c) => 4 * 1.3 * v + (c === 1 ? 3.2 : 0)), 4 * 1.3 * s.cloth.sphere.radius, 0xb9804e]] : []) },
    soft: { k: 1.6, up: 0.02, faces: "links", paint: JELLY, flat: true },
    rigid: { k: 1.3, up: (s) => (s.ground ? 0.02 : 1.85), faces: "boxes", paint: WOOD, flat: true },
    swirl: { k: 2, up: 2.2, ball: [0.05], paint: [0x7fd4ff, 0xffffff, 0x4aa3e8], touch: true, hold: jarred(0.82), props: () => [["jar", 1.72, 2.2]] },
    diffusion: { k: 1.2, up: 2.0, ball: [0.26], paint: WARM, touch: true, see: 7, props: () => [["tank", 1.98, 1.98, 1.98, 2.0]] },
    aquarium: { k: 1.7, up: 0.9, ball: [0.272], paint: WARM, see: 7, props: () => [["tank", 2.7, 0.55, 2.7, 0.9]] },
    centrifuge: { k: 2.4, up: 1.75, tilt: 35, ball: (s) => s.parts.map((p) => 0.035 + 0.045 * p.a), props: () => [["dish", 2.55, 1.75, 35]] },
    gyroscope: { k: 2, up: 0.12, ball: [0.09, 0.07, 0.035], bar: 0.035, faces: "wheel", paint: 0xd9a441, see: 2 },
    "pendulum-wave": { k: 2, up: 1.7, ball: (s) => Array.from({ length: s.n }, (_, i) => (i % 2 ? 0.095 : 0.02)), paint: [GREY, 0xe85d5d, GREY, 0xf0a04b, GREY, 0xf2d15c, GREY, 0x74c476, GREY, 0x4fa3e0], bar: 0.008, props: () => gate(2.5, 3.42) },
    orbit: { k: 1.8, up: 2.3, tilt: -30, ball: [0.28, 0.12, 0], bar: 0.014, see: 2 },
    vibrations: { k: 2.9, up: 2.1, ball: [0.05, ...Array(12).fill(0.11), 0.05], paint: 0x9fb7ff, bar: 0.02, see: 14, props: () => [post(-2.61, 0, 2.1), post(2.61, 0, 2.1)] },
    "figure-eight": { k: 2.7, up: 2.3, ball: [0.17, 0.17, 0.17, 0], bar: 0.012, see: 3 },
    "black-hole": { k: 0.21, up: 2.5, tilt: 28, ball: (s) => [0.21 * s.rs, 0.12, 0], paint: 0x0a0c10, bar: 0.014, see: 2, over: (s) => s.p.captured || Math.hypot(...s.p.r) > 45 },
    "solar-system": { k: (s) => (s.np > 6 ? 0.8 : 2), up: 2.3, tilt: 32, ball: (s) => [0.13, 0.034, 0.05, 0.055, 0.045, 0.19, 0.16, 0.13, 0.13].slice(0, s.np + 1).map((r) => r * (s.np > 6 ? 0.7 : 1)).concat(0), bar: 0.014, see: 9 },
    "neutron-star": { k: 0.25, up: 2.5, tilt: 28, ball: (s) => [0.25 * s.surf, 0.12, 0], bar: 0.014, see: 2, over: (s) => s.p.impacted },
    "white-dwarf": { k: 3.4, up: 2.3, tilt: 40, ball: (s) => { const b = Array(s.n).fill(0); b[s.n - 1] = s.boom ? 0.1 : 3.4 * Math.hypot(s.state.pos[0], s.state.pos[2]); return b; }, bar: 0.03, over: (s) => s.boom > 240 },
    plasma: { k: 0.55, up: 2.0, ball: (s) => { const b = Array(s.n).fill(0); b[0] = b[1] = 0.1; b[s.n - 1] = 0.13; return b; }, bar: 0.012, see: (s) => [s.n - 1], props: () => [["ring", -2.75, 2.0, 0.9], ["ring", 2.75, 2.0, 0.9]] },
    impact: { k: 0.29, up: 2.4, tilt: 28, dx: 2.5, ball: (s) => { const b = Array(s.n).fill(0); b[s.n - 1] = 0.13; return b; }, bar: 0.02, see: (s) => [s.n - 1], props: () => [["ball", 2.5, 2.4, 0, 0.29, 0x4a90d9]], over: (s) => s.p.hit || s.p.missed },
    "star-catalog": { k: 0.25, up: 2.9, ball: [0.085] },
    "distributed-render": { k: 0.42, up: 2.2, tilt: 90, ball: [0.055], shape: "cube", props: () => gate(2.75, 4.2, -0.12) },
    "render-cluster": { k: 0.42, up: 2.2, tilt: 90, ball: [0.055], shape: "cube", props: () => gate(2.75, 4.2, -0.12) },
    hologram: { k: 0.36, up: 1.5, ball: [0.1, 0.1, 0], bar: 0.022, see: 2 },
    race: { k: 0.06, up: 1.0, tilt: 14, ball: (s) => { const b = Array(s.n).fill(0); for (let i = 0; i < s.n; i++) b[i] = i === s.carIdx ? 0.14 : i >= s.line.length && i < s.carIdx ? 0.05 : i > s.carIdx ? 0.022 : 0; return b; }, bar: 0.02 },
});
function pinPosts(s, k, up) { const out = [], p = s.state.pos; for (let i = 0; i < s.n; i++) if (s.state.invMass[i] === 0 && out.length < 3) out.push(post(k * p[3 * i], k * p[3 * i + 2], up + k * p[3 * i + 1])); return out.length === 2 ? [...out, rod(out[0][1], out[0][3], out[0][2], out[1][1], out[1][3], out[1][2], 0.03)] : out; }

const num = (v, s) => (typeof v === "function" ? v(s) : v || 0), cut = (v, a, b) => Math.max(a, Math.min(b, v));
/** From an experiment's own units to metres from the middle of the yard, y from its ground; and back. */
export function placing(fit, s) {
    const k = num(fit.k, s), up = num(fit.up, s), c = Math.cos((fit.tilt || 0) * RAD), n = Math.sin((fit.tilt || 0) * RAD), dx = fit.dx || 0, dz = fit.dz || 0;
    return { k, to: (x, y, z) => [k * x + dx, k * (y * c - z * n) + up, k * (y * n + z * c) + dz], from: (x, y, z) => [(x - dx) / k, ((y - up) * c + (z - dz) * n) / k, (-(y - up) * n + (z - dz) * c) / k] };
}
/** The settings an experiment runs at: its own names only, inside its own bounds and on its own steps; its default for whatever is not said. */
export function settingsOf(def, set = {}) { const out = {}; for (const p of def.params) { const v = set && Number.isFinite(set[p.name]) ? set[p.name] : p.default, on = p.min + Math.round((v - p.min) / p.step) * p.step; out[p.name] = +cut(on, p.min, p.max).toFixed(6); } return out; }

/** Where a point of radius `ball` at p is put by the people and flies about, or null when nobody is in its way. Somebody is a post with round ends: { x, y, z, r, h }, y at the feet. */
export function touched(p, ball, bodies) {
    let q = null; for (const b of bodies) { const [x, y, z] = q || p, on = cut(y, b.y + b.r, b.y + Math.max(b.r, b.h - b.r)), dx = x - b.x, dy = y - on, dz = z - b.z, d = Math.hypot(dx, dy, dz), want = b.r + ball; if (d >= want) continue; if (d < 1e-6) q = [b.x + want, y, b.z]; else q = [b.x + dx * want / d, on + dy * want / d, b.z + dz * want / d]; }
    return q;
}

const hex = (c) => { if (typeof c === "number") return c; const t = String(c).replace("#", ""); return parseInt(t.length === 3 ? [...t].map((q) => q + q).join("") : t, 16) || 0; };
/** A list as [how many, what, how many, what, ...]. A trail of 400 dots of one colour is two numbers. */
export const runsOf = (list) => { const out = []; for (const v of list) if (out.length && out.at(-1) === v) out[out.length - 2]++; else out.push(1, v); return out; };
export const listOf = (runs) => { const out = []; for (let i = 0; i < runs.length; i += 2) for (let k = 0; k < runs[i]; k++) out.push(runs[i + 1]); return out; };
/** Links as chains [first, how many links] where each point is joined to the next, and pairs for the rest. */
export function linksOf(edges) { const chains = [], pairs = []; for (const e of edges) { const a = e[0] ?? e.i, b = e[1] ?? e.j, last = chains.at(-1); if (b !== a + 1) pairs.push([a, b]); else if (last && last[0] + last[1] === a) last[1]++; else chains.push([a, 1]); } return { chains, pairs }; }
export const edgesOf = (look) => { const out = []; for (const [a, n] of look.chains) for (let i = 0; i < n; i++) out.push(a + i, a + i + 1); for (const [a, b] of look.pairs) out.push(a, b); return out; };
/** The triangles of a skin, as a flat list: given, a sheet of rows, six sides to every eight corners, a wheel's spokes, or every three points that are joined to each other. */
export function facesOf(kind, s) {
    if (!kind) return []; if (kind === "tris") return s.tris.flat(); const out = [], quad = (a, b, c, d) => out.push(a, b, c, a, c, d);
    if (kind.startsWith("grid:")) { const [, W, H] = kind.split(":").map(Number); if (W * H !== s.n) return facesOf("links", s); for (let y = 0; y + 1 < H; y++) for (let x = 0; x + 1 < W; x++) quad(y * W + x, y * W + x + 1, (y + 1) * W + x + 1, (y + 1) * W + x); return out; }
    if (kind === "boxes") { for (let b = 0; b + 7 < s.n; b += 8) for (const q of [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]) quad(...q.map((i) => b + i)); return out; }
    if (kind === "wheel") { for (let i = 2; i < s.n; i++) out.push(1, i, i + 1 < s.n ? i + 1 : 2); return out; }
    const by = Array.from({ length: s.n }, () => new Set()); for (const e of s.edges) { const a = e[0] ?? e.i, b = e[1] ?? e.j; by[a].add(b); by[b].add(a); } for (let a = 0; a < s.n; a++) for (const b of by[a]) if (b > a) for (const c of by[b]) if (c > b && by[a].has(c)) out.push(a, b, c); return out;
}

/** One run of one experiment. bodies are { x, y, z, r, h } in metres from the middle of the yard. Nothing here knows who is watching. */
export function createRun(SCENES, id, set = {}) {
    const def = Object.hasOwn(SCENES, id) ? SCENES[id] : null, fit = Object.hasOwn(FITS, id) ? FITS[id] : null; if (!def || !fit) return null;
    const params = settingsOf(def, set), per = fit.per || 2; let s = def.build(), owed = 0, look = null, key = "", serial = 0, faces = [], facesFor = null, done = 0, hits = 0, broke = "", steps = 0;
    const balls = () => { const b = typeof fit.ball === "function" ? fit.ball(s) : fit.ball || [0], out = new Array(s.n); for (let i = 0; i < s.n; i++) out[i] = b[Math.min(i, b.length - 1)]; return out; };
    const extra = () => (fit.more ? fit.more(s) : []);
    function push(bodies) {
        const P = placing(fit, s), pos = s.state.pos, vel = s.state.vel, w = s.state.invMass, ball = balls()[0]; for (let i = 0; i < s.n; i++) {
            if (w[i] === 0) continue; const o = 3 * i, at = P.to(pos[o], pos[o + 1], pos[o + 2]); let to = touched(at, ball, bodies); if ((to || at)[1] < ball && id !== "pile") to = [(to || at)[0], ball, (to || at)[2]]; if (!to) continue;
            const q = P.from(...to), d = Math.hypot(to[0] - at[0], to[1] - at[1], to[2] - at[2]), most = Math.min(1, HARD * DT / Math.max(1e-9, d)); hits++; for (let c = 0; c < 3; c++) { vel[o + c] += most * (q[c] - pos[o + c]) / DT; pos[o + c] = q[c]; } if (s.centres) Object.assign(s.centres[i], { x: q[0], y: q[1], z: q[2] });
        }
    }
    return {
        id, def, fit, params, get s() { return s; }, get hits() { return hits; }, get steps() { return steps; }, get broke() { return broke; },
        set(name, v) { const next = settingsOf(def, { ...params, [name]: v }); Object.assign(params, next); },
        /** Moves it on by dt seconds of the world's time. What a slow machine cannot keep up with is let go, so it runs slow and never falls behind. */
        step(dt, bodies = [], budget = Infinity, clock = () => 0) {
            owed = Math.min(owed + dt * 60 * per, 8 * per); const from = clock(); while (owed >= 1) {
                owed--; try { if (fit.hold) fit.hold(s); def.step(s, params); steps++; if (fit.touch) push(bodies); } catch (e) { if (!broke) broke = String((e && e.message) || e); s = def.build(); look = null; facesFor = null; owed = 0; break; }
                if (clock() - from > budget) { owed = 0; break; }
            }
            if (fit.over && fit.over(s)) { done += dt; if (done > (fit.wait || 3.5)) this.again(); } else done = 0;
        },
        again() { s = def.build(); done = 0; facesFor = null; },
        count: () => Math.min(MOST, s.n) + extra().length,
        /** Every point's place, in metres from the middle of the yard. */
        points(out = new Float32Array(3 * this.count())) { const P = placing(fit, s), p = s.state.pos, n = Math.min(MOST, s.n); for (let i = 0; i < n; i++) { const q = P.to(p[3 * i], p[3 * i + 1], p[3 * i + 2]); for (let c = 0; c < 3; c++) out[3 * i + c] = Number.isFinite(q[c]) ? q[c] : 99; } extra().forEach((e, i) => out.set(P.to(...e), 3 * (n + i))); return out; },
        /** What it looks like, all but where its points are; the same object until something about it changes. */
        look() {
            if (facesFor !== s.edges || !look) { faces = facesOf(fit.faces, s); facesFor = s.edges; }
            const n = Math.min(MOST, s.n), cols = s.colors, paint = Array.isArray(fit.paint) ? fit.paint : [fit.paint ?? 0xffcc66], links = fit.bar ? linksOf((id === "muscle" ? s.edges.filter((e) => e.muscle) : id === "balloon" ? [] : s.edges).filter((e) => (e[0] ?? e.i) < n && (e[1] ?? e.j) < n)) : { chains: [], pairs: [] }, more = extra(); if (more.length === 2) links.pairs.push([n, n + 1]);
            const next = { n: n + more.length, ball: runsOf([...balls().slice(0, n).map((r) => +r.toFixed(3)), ...more.map(() => 0)]), cols: runsOf([...Array.from({ length: n }, (_, i) => (cols && cols[i] ? hex(cols[i]) : paint[i % paint.length])), ...more.map(() => 0xf4f1e6)]), ...links, bar: fit.bar || 0, faces, skin: faces.length ? hex(paint[0]) : 0, flat: !!fit.flat, cube: fit.shape === "cube", props: fit.props ? fit.props(s).map((p) => p.map((v) => (typeof v === "number" ? +v.toFixed(3) : v))) : [] }, k = JSON.stringify(next);
            if (k !== key) { key = k; look = { key: ++serial, ...next }; } return look;
        },
        /** What a fly would see here: the balls it is made of, or the whole of it as one. [x, y, z, half its height] */
        things() {
            const at = this.points(), out = [], n = Math.min(MOST, s.n), b = balls(); if (fit.see) { for (const i of typeof fit.see === "function" ? fit.see(s) : Array.from({ length: Math.min(n, fit.see, THINGS) }, (_, q) => q)) if (b[i] > 0) out.push([at[3 * i], at[3 * i + 1], at[3 * i + 2], b[i]]); } else if (n) {
                let x = 0, y = 0, z = 0, m = 0; const on = []; for (let i = 0; i < n; i++) if (Math.hypot(at[3 * i], at[3 * i + 2]) < YARD.edge && Math.abs(at[3 * i + 1]) < 8) { on.push(i); x += at[3 * i]; y += at[3 * i + 1]; z += at[3 * i + 2]; } if (on.length > n / 2) { x /= on.length; y /= on.length; z /= on.length; for (const i of on) m += (at[3 * i] - x) ** 2 + (at[3 * i + 1] - y) ** 2 + (at[3 * i + 2] - z) ** 2; out.push([x, y, z, Math.max(...b, Math.sqrt(m / on.length))]); } }
            return out.filter((q) => q.every(Number.isFinite) && Math.hypot(q[0], q[2]) < YARD.edge).map((q) => q.map((v) => +v.toFixed(3)));
        },
        status() { try { return broke || String(def.status(s)); } catch (e) { return String((e && e.message) || e); } },
    };
}

// ---- on the wire: points as whole numbers of quarter millimetres, 8.19 m each way, in base64
const TABLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
export function pack(points) {
    const n = points.length, b = new Uint8Array(2 * n); for (let i = 0; i < n; i++) { const v = cut(Math.round(points[i] * UNIT), -32768, 32767) & 0xffff; b[2 * i] = v & 255; b[2 * i + 1] = v >> 8; }
    let t = ""; for (let i = 0; i < b.length; i += 3) { const v = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0); t += TABLE[v >> 18] + TABLE[(v >> 12) & 63] + (i + 1 < b.length ? TABLE[(v >> 6) & 63] : "=") + (i + 2 < b.length ? TABLE[v & 63] : "="); } return t;
}
const BACK = new Int16Array(128).fill(-1); [...TABLE].forEach((c, i) => { BACK[c.charCodeAt(0)] = i; });
/** The points again, or null for what pack() did not write. */
export function unpack(t) {
    if (typeof t !== "string" || t.length % 4 || /[^A-Za-z0-9+/=]/.test(t)) return null; const bytes = t.length / 4 * 3 - (t.endsWith("==") ? 2 : t.endsWith("=") ? 1 : 0), b = new Uint8Array(bytes); if (bytes % 6) return null;
    for (let i = 0, o = 0; i < t.length; i += 4) { const v = (BACK[t.charCodeAt(i)] << 18) | (BACK[t.charCodeAt(i + 1)] << 12) | (Math.max(0, BACK[t.charCodeAt(i + 2)]) << 6) | Math.max(0, BACK[t.charCodeAt(i + 3)]); for (const w of [16, 8, 0]) if (o < bytes) b[o++] = (v >> w) & 255; }
    const out = new Float32Array(bytes / 2); for (let i = 0; i < out.length; i++) out[i] = (((b[2 * i] | (b[2 * i + 1] << 8)) << 16) >> 16) / UNIT; return out;
}
/** Everybody in the town as the yard's bodies: { x, y, z } in the town's metres, a fly by its size. Those far from it are left out. */
export const bodiesOf = (folk) => folk.filter((p) => Math.hypot(p.x - YARD.x, p.z - YARD.z) < YARD.edge + 1).map((p) => ({ x: +(p.x - YARD.x).toFixed(3), y: +((p.y || 0)).toFixed(3), z: +(p.z - YARD.z).toFixed(3), r: p.kind === "fly" ? 0.3 : 0.35, h: p.kind === "fly" ? 0.6 : 1.75 }));
/** Those things as a guest's brain wants them, in the town's metres (world/townFly.mjs). run: which experiment they are of, so that another one's are not taken for these grown. */
export const seenFrom = (things, run = "") => (Array.isArray(things) ? things : []).slice(0, THINGS).filter((q) => Array.isArray(q) && q.length === 4 && q.every(Number.isFinite)).map(([x, y, z, r], i) => ({ n: "lab" + run + i, x: YARD.x + x, y, z: YARD.z + z, half: r, wide: r, thing: true }));
