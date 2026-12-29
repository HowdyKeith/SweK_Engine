// WebGLEngine/world/voxelFly.mjs -- 2026-12-29 -- A FLY THAT LIVES IN THE VOXEL WORLD, with eyes and wings. Keith: "Do we also have fly in swek voxel world?" and then "Let's do voxel world fly too."
//
// It flies about, sits down on whatever block it meets, the ground, a wall, the underside of an arch, walks there and round its edges, and is off when something grows fast in its eyes.
//   solidOf(world)                       the world's blocks, asked quickly: -> { at(x, y, z): the block's number, 0 for air, -1 where no land is loaded, tall }
//   tracer(solid, half)                  how far a box gets from here to there, as a game tells it (ui/flyClimb.mjs, ui/flyFlight.mjs): so the climbing and the flying are the ones the fly has in Quake
//   eyesOf(solid, colour, o, f, u, things, out)  WHAT IT SEES: five square views round it, a line of sight for every dot, stopped by the first block or creature. Not the picture on your screen: its own, from where its head is, and it sees behind you and
//                                        behind itself, which it cannot in a game's window
//   createVoxelFly({ solid, colour, random, at, things }) -> { step(dt), look(dt), at, pose(), ... }
// WHAT IS A FLY'S: how it sees, 750 lenses an eye (ui/flyTv.mjs), and what makes it jump: the published model of its motion cells and giant fibre (ui/flyReact.mjs), fed nine views of who is alive (aliveOf), eight round it and
// one up, for its own walking makes the whole land grow (as in Doom, ui/flyDoom.mjs). It is listened to while the fly sits or walks, and begins anew when it turns or goes round an edge; not while it flies. WHAT IS A RULE: how it flies, where it sits, how long, which way it flees. WHAT IT CANNOT SEE: creatures are balls to it, you too, as wide as they are; trees, clouds, rain and the sun are painted on your screen and are no
// blocks, so it knows nothing of them. The land that is not loaded is a wall to it, that it does not sit on.
// MEASURED on flat land, 2026-12-29: of 20 rushes at 8 blocks a second, from any side, it jumped from 20, at 3 to 5 blocks, standing or walking; of 20 that passed 5 blocks away, from none; with six animals wandering about, twice in three minutes. Whoever
// comes two blocks above its head passes over, and it stays.
// 2026-12-29 -- ITS HEALTH, 100 when it is well. Keith: "lets do 2 through 6" (4: health in the voxel world). Who touches it, water and a hard fall take some of it. Badly hurt (LAME in ui/flyFlight.mjs, as in Quake and Doom) it cannot fly: it runs from what comes, and
// drops when there is nothing under it, until it is mended. It mends while it sits still, and faster where there is something green under it to eat. Dead, it lies on its back for a while, and then there is another one. All of this is a rule written here.
// Lengths: U to a block, x and y level and z up, as in Quake. Pure: no page, no clock, no Math.random. Gate: tools/ship/voxelFly-selfcheck.mjs.
"use strict";
import { bend, creep, follow, spin, viewsOf } from "../ui/flyClimb.mjs"; import { flap, lame, off, pose as leaning } from "../ui/flyFlight.mjs"; import { STANDING, createReactor } from "../ui/flyReact.mjs";
export const U = 32, HALF = 13, FACE = 48, SEES = 60, PACE = 45, LOOKS = 1 / 15;   // half its box; dots a view is wide; how many blocks far it sees; walking, units a second; how often it looks
const RAD = Math.PI / 180, WET = new Set([10, 11, 12]), SKY = [0.62, 0.76, 0.93], EPS = 0.05, go = (a, v, k) => [a[0] + k * v[0], a[1] + k * v[1], a[2] + k * v[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** The world's places are x, up, z; the fly's x, y, up. */
export const toWorld = (p) => [p[0] / U, p[2] / U, -p[1] / U], toFly = (x, y, z) => [x * U, -z * U, y * U], turnOut = (v) => [v[0], v[2], -v[1]];

export function solidOf(world) {
    const size = world.chunkSize, tall = world.chunkHeight; let X = NaN, Z = NaN, c = null, t = 0;
    return { tall, get size() { return size; }, /** The blocks of the land at this corner, or null: for whoever asks many. */ land: (a, b) => { const l = world.chunks.get(a + "," + b); return l ? l.voxels : null; }, /** Land comes and goes: what was asked last is asked again. */ fresh() { X = NaN; }, at(x, y, z) { const a = Math.floor(x / size), b = Math.floor(z / size); if (a !== X || b !== Z || !(++t & 4095)) { X = a; Z = b; c = world.chunks.get(a + "," + b) || null; } if (!c) return -1; if (y < 0) return 1; if (y >= tall) return 0; return c.voxels[(x - a * size) + size * ((z - b * size) + size * y)]; } };
}
const hard = (id) => id !== 0 && !WET.has(id);

export function tracer(solid, half = HALF) {
    const roof = (solid.tall + 12) * U;
    /** Every block the box could touch between the two places, made larger by the box, and the first of them that the middle of the box runs into. */
    return function trace(a, b) {
        const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], lo = [0, 1, 2].map((i) => Math.floor((Math.min(a[i], b[i]) - half - 1) / U)), hi = [0, 1, 2].map((i) => Math.floor((Math.max(a[i], b[i]) + half + 1) / U)); let best = 1, normal = [0, 0, 0], world = false, inside = false;
        const meets = (x0, y0, z0, x1, y1, z1, real) => { let t0 = -1e9, t1 = 1e9, n = 0; const L = [x0 - half, y0 - half, z0 - half], H = [x1 + half, y1 + half, z1 + half]; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (a[i] <= L[i] || a[i] >= H[i]) return; continue; } const p = (L[i] - a[i]) / d[i], q = (H[i] - a[i]) / d[i], s = Math.min(p, q); if (s > t0) { t0 = s; n = i; } t1 = Math.min(t1, Math.max(p, q)); }
            if (t0 >= t1 || t1 <= 0) return; if ([0, 1, 2].every((i) => a[i] > L[i] + EPS / 2 && a[i] < H[i] - EPS / 2)) { inside = true; return; } if (t0 < -EPS || t0 > best) return; best = Math.max(0, t0 - EPS / Math.abs(d[n])); normal = [0, 0, 0]; normal[n] = -Math.sign(d[n]); world = real; };
        for (let z = lo[2]; z <= hi[2]; z++) for (let y = lo[1]; y <= hi[1]; y++) for (let x = lo[0]; x <= hi[0]; x++) { const id = solid.at(x, z, -y - 1); if (hard(id)) meets(x * U, y * U, z * U, (x + 1) * U, (y + 1) * U, (z + 1) * U, id > 0); }
        if (Math.max(a[2], b[2]) + half + 1 > roof) meets(-1e9, -1e9, roof, 1e9, 1e9, roof + 1e4, false);
        return inside ? { fraction: 0, endpos: [...a], normal: [0, 0, 1], startsolid: true, world: false } : { fraction: best, endpos: go(a, d, best), normal, startsolid: false, world };
    };
}

/** How high the highest block of a land is; looked up again after a while, for people build. */
const tops = new WeakMap(); function highest(l, N, tall) { const had = tops.get(l); if (had && had.n++ < 40) return had.top; let i = l.length - 1; while (i >= 0 && !l[i]) i--; const top = Math.floor(i / (N * N)); tops.set(l, { top, n: Math.floor(tops.has(l) ? 0 : (l.length + top) % 40) }); return top; }
/** The five views (ui/flyClimb.mjs's viewsOf: ahead, left, right, up, down) side by side, FACE dots each, into rgba `out`. things: [{ at: a place in its lengths, r: how large, colour }]. only: how many of the views. */
export function eyesOf(solid, colour, o, f, u, things = [], out = new Uint8ClampedArray(4 * 5 * FACE * FACE), only = 5) {
    const e = [o[0] / U, o[1] / U, o[2] / U], near = things.map((t) => ({ d: [t.at[0] / U - e[0], t.at[1] / U - e[1], t.at[2] / U - e[2]], r: t.r / U, c: t.colour || [0.12, 0.11, 0.1] })).filter((t) => { const l = Math.hypot(...t.d); return l > t.r && l < SEES + t.r; });
    /* the lands within sight, laid out: asked by number and not by name, a hundred thousand times a picture */ const N = solid.size, tall = solid.tall, wide = Math.ceil(SEES / N) * 2 + 1, a0 = Math.floor(e[0] / N) - (wide >> 1), b0 = Math.floor(-e[1] / N) - (wide >> 1), lands = []; let top = 0; for (let b = 0; b < wide; b++) for (let a = 0; a < wide; a++) { const l = solid.land(a0 + a, b0 + b); lands.push(l); if (l) top = Math.max(top, highest(l, N, tall)); }
    viewsOf(f, u).slice(0, only).forEach(([F, T], face) => {
        const R = cross(F, T); for (let py = 0; py < FACE; py++) for (let px = 0; px < FACE; px++) {
            const a = 2 * (px + 0.5) / FACE - 1, b = 1 - 2 * (py + 0.5) / FACE, l = 1 / Math.sqrt(1 + a * a + b * b), dx = (F[0] + a * R[0] + b * T[0]) * l, dy = (F[1] + a * R[1] + b * T[1]) * l, dz = (F[2] + a * R[2] + b * T[2]) * l; let end = SEES, col = null, light = 1;
            for (const t of near) { const k = t.d[0] * dx + t.d[1] * dy + t.d[2] * dz; if (k <= 0) continue; const m = t.d[0] * t.d[0] + t.d[1] * t.d[1] + t.d[2] * t.d[2] - k * k, r2 = t.r * t.r; if (m < r2) { const s = k - Math.sqrt(r2 - m); if (s > 0 && s < end) { end = s; col = t.c; } } }
            let x = Math.floor(e[0]), y = Math.floor(e[1]), z = Math.floor(e[2]); const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ax = Math.abs(1 / (dx || 1e-9)), ay = Math.abs(1 / (dy || 1e-9)), az = Math.abs(1 / (dz || 1e-9)); let tx = (dx > 0 ? x + 1 - e[0] : e[0] - x) * ax, ty = (dy > 0 ? y + 1 - e[1] : e[1] - y) * ay, tz = (dz > 0 ? z + 1 - e[2] : e[2] - z) * az;
            for (let s = 0, side = 0; ;) { if (tx < ty && tx < tz) { s = tx; tx += ax; x += sx; side = 0; } else if (ty < tz) { s = ty; ty += ay; y += sy; side = 1; } else { s = tz; tz += az; z += sz; side = 2; } if (s >= end || (z > top && dz > 0) || z < 0) break; if (z > top) continue; const X = x - a0 * N, Z = -y - 1 - b0 * N, land = lands[((Z / N) | 0) * wide + ((X / N) | 0)]; if (!land) break; const id = land[(X % N) + N * ((Z % N) + N * z)]; if (id) { end = s; col = colour(id) || [1, 1, 1]; light = side === 2 ? (dz < 0 ? 1 : 0.45) : side === 0 ? 0.8 : 0.66; break; } }
            const far = col ? Math.min(1, end / SEES) ** 2 : 1, i = 4 * (py * 5 * FACE + face * FACE + px); for (let k = 0; k < 3; k++) out[i + k] = 255 * ((col ? col[k] * light : 0) * (1 - far) + SKY[k] * far); out[i + 3] = 255;
        }
    }); return out;
}

/** WHO IS THERE AND NOTHING ELSE, on an even ground, looking along F with T up, 90 degrees wide: for the reflex, which must not take its own walking for something that comes. clear(a, b): nothing between. Whoever is behind a block is not there. */
export function aliveOf(o, F, T, things, clear, out = new Uint8ClampedArray(4 * FACE * FACE)) {
    for (let i = 0; i < out.length; i++) out[i] = i % 4 < 3 ? 255 * SKY[i % 4] : 255; const R = cross(F, T);
    for (const t of things.map((t) => ({ d: go(t.at, o, -1), r: t.r, c: t.colour || [0.12, 0.11, 0.1] })).map((t) => ({ ...t, l: Math.hypot(...t.d) })).filter((t) => t.l > t.r && t.l < SEES * U && dot(t.d, F) > -t.r).sort((a, b) => b.l - a.l)) {
        const far = Math.min(1, t.l / U / SEES) ** 2; for (let py = 0; py < FACE; py++) for (let px = 0; px < FACE; px++) { const a = 2 * (px + 0.5) / FACE - 1, b = 1 - 2 * (py + 0.5) / FACE, l = 1 / Math.sqrt(1 + a * a + b * b), k = (dot(t.d, F) + a * dot(t.d, R) + b * dot(t.d, T)) * l; if (k <= 0) continue; const m = t.l * t.l - k * k; if (m >= t.r * t.r) continue; const s = k - Math.sqrt(t.r * t.r - m), to = [0, 1, 2].map((i) => o[i] + s * l * (F[i] + a * R[i] + b * T[i])); if (!clear(o, to)) continue; const i = 4 * (py * FACE + px); for (let c = 0; c < 3; c++) out[i + c] = 255 * (t.c[c] * (1 - far) + SKY[c] * far); }
    } return out;
}

/** at: a place in its lengths, in the air. things(): whom it could see, as eyesOf has them. */
export function createVoxelFly({ solid, colour, random, at, things = () => [] }) {
    const trace = tracer(solid), good = () => true, wet = (p) => WET.has(solid.at(Math.floor(p[0] / U), Math.floor(p[2] / U), -Math.floor(p[1] / U) - 1)), firm = (p, n) => { const q = go(p, n, -(HALF + 4)); return hard(solid.at(Math.floor(q[0] / U), Math.floor(q[2] / U), -Math.floor(q[1] / U) - 1)); };
    /* blocks have hard edges and even colours: less to misread than in a game, and a view is FACE dots here, not 128: as many lenses wide, and what a lens counts for goes with its dots */ const n9 = FACE / (128 / STANDING.block), more = { ...STANDING.more, w: STANDING.more.w * (STANDING.block / n9) ** 4 }, ROUND = [0, 45, 90, 135, 180, -135, -90, -45, null], squares = ROUND.map(() => new Uint8ClampedArray(4 * FACE * FACE)), ray = tracer(solid, 0.5), clear = (a, b) => ray(a, b).fraction === 1, reactors = ROUND.map(() => createReactor({ ...STANDING, block: n9, more }));
    const fly = { o: [...at], state: "falls", jumps: 0, sat: 0, flights: 0, walks: false, health: 100, lame: false, eats: false, runs: 0, deaths: 0, by: "", hurtAt: -99, picture: new Uint8ClampedArray(4 * 5 * FACE * FACE), last: null, clock: 0 }; let place = null, air = null, fall = 0, left = 0, owed = 0, was = null, eyes = { f: [1, 0, 0], u: [0, 0, 1], eye: [0, 0, 0] };
    const soak9 = () => wet(fly.o), settle = () => { for (const r of reactors) r.reset(); }, still = () => fly.state === "sits";
    /** by: what did it. */
    function hurt(n, by) { if (fly.health <= 0) return; fly.health = Math.max(0, fly.health - n); fly.by = by; fly.hurtAt = fly.clock; fly.eats = false; fly.lame = lame(fly.lame, fly.health); if (!fly.health) { fly.deaths++; fly.state = "dead"; fly.walks = false; air = place = null; fall = 0; fly.dead = 0; settle(); } else if (fly.lame && fly.state === "flies") { fly.state = "falls"; air = null; fall = 0; } }
    const under = (o, n) => { const q = go(o, n, -(HALF + 4)), id = solid.at(Math.floor(q[0] / U), Math.floor(q[2] / U), -Math.floor(q[1] / U) - 1), c = hard(id) && id > 0 && colour(id); return !!c && c[1] > 1.15 * c[0] && c[1] > 1.15 * c[2]; };
    /** Off, or, with hurt wings, on foot; and down where there is nothing to walk on. */
    function away(f, n, least) { if (!fly.lame) return up(f, n, least); if (!place) { fly.state = "falls"; return; } place.f = bend(f, n, place.n); fly.walks = true; fly.eats = false; left = fly.runs = 2.5; settle(); }
    function drop() { fly.state = "falls"; fly.walks = fly.eats = false; place = null; fall = 0; settle(); }
    function up(f, n, least) { air = off(f, n, random, least); place = null; fly.state = "flies"; fly.walks = false; fly.flights++; fly.eats = false; settle(); }
    function sit(o, n, f) { place = { o, n, f: bend(f, [0, 0, 1], n) }; fly.o = o; air = null; fly.state = "sits"; fly.walks = false; fly.sat++; fall = 0; left = 1.5 + 2.5 * random(); fly.rest = 6 + 10 * random(); settle(); }
    const body = () => (fly.state === "sits" ? { f: place.f, u: place.n } : fly.state === "flies" ? leaning(air) : fly.state === "dead" ? { f: bend(eyes.f, eyes.u, [0, 0, 1]), u: [0, 0, 1] } : { f: eyes.f, u: eyes.u });
    /** Out of a block that was built where it is, or that fell on it: up, to the first free place. */
    function free() { for (let k = 1; k < 4 * solid.tall; k++) { const p = go(fly.o, [0, 0, 1], k * U / 4); if (!trace(p, p).startsolid) { fly.o = p; return true; } } return false; }
    function on(dt) {
        fly.clock += dt; fly.lame = lame(fly.lame, fly.health); const soaked = fly.state !== "dead" && wet(fly.o);
        if (fly.state === "dead") { fly.dead += dt; const m = trace(fly.o, go(fly.o, [0, 0, -1], (fall = Math.min(500, fall + 500 * dt)) * dt)); if (!m.startsolid) fly.o = m.endpos; if (m.fraction < 1 || m.startsolid) fall = 0; if (fly.dead > 8) { fly.o = [...at]; fly.health = 100; fly.lame = false; fly.sat = 0; fly.by = ""; fly.hurtAt = -99; fly.state = "falls"; fall = 0; eyes = { f: [1, 0, 0], u: [0, 0, 1], eye: [0, 0, 0] }; } return; }
        if (fly.clock - fly.hurtAt > 1.2) { const t = things().find((x) => Math.hypot(...x.at.map((v, i) => v - fly.o[i])) < x.r + 0.4 * HALF); if (t) { const d = go(fly.o, t.at, -1), l = Math.hypot(d[0], d[1]) || 1; hurt(25, "touched"); if (fly.state === "sits") away([d[0] / l, d[1] / l, 0], [0, 0, 1], 1.5); if (fly.state === "dead") return; } }
        if (soaked) { hurt(4 * dt, "water"); if (fly.state === "dead") return; }
        if (fly.state === "sits") {
            const under9 = trace(fly.o, go(fly.o, place.n, -4)); if (under9.startsolid) { free(); if (fly.lame) return drop(); return up(place.f, [0, 0, 1]); } if (under9.fraction === 1 || !firm(fly.o, place.n)) return fly.lame ? drop() : up(place.f, place.n);   // the block it sat on is gone
            if (soaked && !fly.lame) return up(place.f, [0, 0, 1]); if (soaked) { fly.walks = true; left = 1; } left -= dt; fly.runs = Math.max(0, fly.runs - dt); fly.rest -= dt;
            /* it mends: slowly while it is still, fast while it eats; and hurt, it stays until it is well */ const food = fly.health < 90 && !fly.walks && !soaked && fly.clock - fly.hurtAt > 2 && under(fly.o, place.n); if (food) fly.eats = true; else if (fly.walks || fly.health >= 100) fly.eats = false; if (!fly.walks && !soaked) fly.health = Math.min(100, fly.health + (fly.eats ? 5 : 1.5) * dt); if (fly.eats && fly.health < 100) { left = Math.max(left, 0.5); fly.rest = Math.max(fly.rest, 1); } if (fly.lame) fly.rest = Math.max(fly.rest, 1);
            if (fly.rest <= 0) return up(spin(place.f, place.n, (random() - 0.5) * 120 * RAD), place.n);
            if (left <= 0) { fly.walks = !fly.walks; left = fly.walks ? 0.6 + 1.6 * random() : 1.4 + 2 * random(); if (fly.walks) place.f = spin(place.f, place.n, (random() - 0.5) * 140 * RAD); }
            if (fly.walks) { const c = creep(trace, good, firm, { ...place, o: fly.o }, PACE * (fly.runs ? 2.5 : 1) * dt); if (c.how === "back") place.f = spin(place.f, place.n, (90 + 90 * random()) * RAD); else if (c.how === "lost") return fly.lame ? drop() : up(place.f, place.n); else { place = { o: c.o, n: c.n, f: c.f }; fly.o = c.o; } } return;
        }
        if (fly.state === "flies") {
            if (wet(fly.o)) { fly.o = trace(fly.o, go(fly.o, [0, 0, 1], 160 * dt)).endpos; air.pitch = 45; return; }
            const f = leaning(air).f, r = flap(trace, good, wet, air, fly.o, dt, random); if (r.how === "sat") return sit(r.o, r.n, f); if (r.how === "on") { fly.o = r.o; return; } if (trace(fly.o, fly.o).startsolid && !free()) return; fly.state = "falls"; fall = 0; return;
        }
        fall = Math.min(500, fall + 500 * dt); fly.fell = (fly.fell || 0) + dt; if (soaked) { fly.fell = fall = 0; if (!fly.lame) return up(eyes.f, [0, 0, 1]);
            /* it cannot get off the water: it drifts on, on top of it, until it comes to something it can climb */ const l = Math.hypot(eyes.f[0], eyes.f[1]) || 1, m9 = trace(fly.o, go(go(fly.o, [eyes.f[0] / l, eyes.f[1] / l, 0], 45 * dt), [0, 0, 1], wet(go(fly.o, [0, 0, 1], 3)) ? 40 * dt : 0)); if (m9.startsolid) { free(); return; } fly.o = m9.endpos; if (m9.fraction < 1 && m9.world) sit(m9.endpos, m9.normal, [eyes.f[0] / l, eyes.f[1] / l, 0]); return; } const m = trace(fly.o, go(fly.o, [0, 0, -1], fall * dt)); if (m.startsolid) { free(); return; } fly.o = m.endpos; if (m.fraction < 1) { fly.fell = 0; const hard9 = fly.sat ? Math.max(0, fall - 330) / 8 : 0; if (m.world) sit(m.endpos, m.normal, eyes.f); else if (!fly.lame) up(eyes.f, [0, 0, 1]); if (hard9) hurt(hard9, "fall"); } else if (fly.fell > 3 && !fly.lame) { fly.fell = 0; up(eyes.f, [0, 0, 1]); }
    }
    return Object.assign(fly, {
        still, body, trace, hurt, /** Off, away from `deg` degrees to its left. */ flee(deg = 0) { if (fly.state !== "sits") return false; away(spin(place.f, place.n, (deg + 180) * RAD), place.n, 1.5); return true; },
        /** Its life, `dt` seconds on. */ step(dt) { solid.fresh(); dt = Math.min(0.25, dt); for (let t = dt; t > 1e-6; t -= 1 / 40) on(Math.min(t, 1 / 40)); eyes = follow(eyes, { ...body(), eye: [0, 0, 0] }, dt); return fly.state; },
        /** Its eyes, when it is time: draws `picture` and hears what they say. Gives { side, left } when it jumps, "seen" when there is a new picture, or null. */
        look(dt) {
            if (fly.state === "dead") { owed = 0; return null; } owed += dt; if (owed < LOOKS) return null; const passed = owed; owed = 0; solid.fresh(); const { f, u } = still() ? body() : eyes; eyesOf(solid, colour, go(fly.o, u, 4), f, u, things(), fly.picture); if (!still()) { was = null; return "seen"; } if (was && (dot(was.f, f) < 0.96 || dot(was.u, u) < 0.96)) settle(); was = { f, u };
            /* all round it, each way overlapping the next, for who comes between two views is in neither; the last one looks up */ const e = go(fly.o, u, 4), who = things(); let best = null; ROUND.forEach((deg, i) => { const j = reactors[i].push(deg === null ? aliveOf(e, u, f.map((v) => -v), who, clear, squares[i]) : aliveOf(e, spin(f, u, deg * RAD), u, who, clear, squares[i]), FACE, FACE, Math.min(0.4, passed)); if (j && (!best || Math.abs(j.az) < best.off)) best = { off: Math.abs(j.az), deg: deg === null ? 180 : deg - j.az, up: deg === null }; });
            if (!best) return "seen"; const from = ((best.deg + 540) % 360) - 180; fly.jumps++; fly.last = { side: best.up ? "above" : Math.abs(from) <= 45 ? "ahead" : Math.abs(from) >= 135 ? "behind" : from > 0 ? "left" : "right", left: from, t: fly.clock }; fly.flee(from); return fly.last;
        },
        /** Where it is drawn: the middle of its box, the way it faces and what is up for it, gliding from one to the next; wings: whether they beat. */ pose: () => ({ o: fly.o, f: eyes.f, u: eyes.u, wings: fly.state !== "sits" && fly.state !== "dead" && !(fly.lame && soak9()), dead: fly.state === "dead", eats: fly.eats }),
    });
}
