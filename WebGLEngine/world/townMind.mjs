// WebGLEngine/world/townMind.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- THE GPU BRAIN ON ITS PEDESTAL IN AVATAR TOWN: where it stands, and its map made small enough to stand inside a brain of glass.
//
// Keith: "like the fly model statue in the avatar plaza, can we also make one for a gpu brain, that shows activity and what the gpu brain is mapping out?"
// IT IS THE BRAIN'S OWN MAP, the one it publishes for its game (brain/brain.js, POST /ai/brain/flowfield): for each square of the ground how far it is to the nearest goal, which way to go, and how near a danger is. smaller() makes of that at
// most GRID by GRID squares: far 0..250 (0: at a goal), WALL where nobody gets through; way 0..35, tens of degrees, or NONE; risk 0..250. Nothing else goes along: no names, no weights, no places in the world.
// A wave runs out from the goals at each new map. That is the order in which the brain itself works it out, near before far, shown some hundred times slower.
// Pure. ai-bridge/townMind.js asks it, world/townMindScene.mjs draws it. Gate: tools/ship/townMind-selfcheck.mjs.
"use strict";
/** x, z: the middle, west of the fountain, with the fly east of it; face: the way its plaque looks; r: the pedestal; high: its top; near: from where you are told what it is; wake: farther than this nothing in it moves. */
export const MIND = Object.freeze({ x: -12.4, z: 4.2, face: 1.25, r: 2.9, high: 0.6, near: 6.4, wake: 30 });
export const mindWall = (x, z, r = 0) => Math.hypot(x - MIND.x, z - MIND.z) < MIND.r + r;
export const byMind = (p) => Math.hypot(p.x - MIND.x, p.z - MIND.z) < MIND.near;
export const GRID = 40, WALL = 255, NONE = 255, DANGER = 30, LIVE = 15000, STATES = Object.freeze(["live", "rest", "idle", "off"]);
const num = (v, a, b, or) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : or), whole = (v) => Number.isInteger(v) && v >= 2 && v <= 1024, list = (a, n) => (Array.isArray(a) && a.length === n ? a : null);

// ---- the town itself as the brain maps it (world/townGround.mjs): SIDE by SIDE squares of a metre from FROM, and the ways for the robots as one letter for each. Here, because world/avatarTown.mjs needs this file.
export const SIDE = 73, FROM = -36, CELLS = SIDE * SIDE, NOWHERE = 255, cellOf = (x, z) => { const i = Math.round(x - FROM), j = Math.round(z - FROM); return i < 0 || j < 0 || i >= SIDE || j >= SIDE ? -1 : j * SIDE + i; };
export const place = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && cellOf(p[0], p[1]) >= 0;
export const pack = (g) => g && { goal: g.goal, way: g.way.map((v) => (v === NOWHERE ? "." : v.toString(36))).join("") };
export function unpack(o) { return !o || typeof o !== "object" || typeof o.way !== "string" || o.way.length !== CELLS || !/^[0-9a-z.]+$/.test(o.way) || !place(o.goal) ? null : { goal: [...o.goal], way: Array.from(o.way, (v) => (v === "." ? NOWHERE : parseInt(v, 36))) }; }

/** The brain's field made small: { w, h, far, way, risk (plain arrays, w * h), goals: [[x, y] in 0..1], from: [w, h], ms, gpu } or null when it is none. */
export function smaller(f) {
    if (!f || typeof f !== "object" || !whole(f.w) || !whole(f.h)) return null; const n = f.w * f.h, dist = list(f.dist, n), fx = list(f.fx, n), fz = list(f.fz, n), threat = list(f.threat, n); if (!dist && !(fx && fz)) return null;
    const k = Math.max(1, Math.max(f.w, f.h) / GRID), w = Math.max(2, Math.round(f.w / k)), h = Math.max(2, Math.round(f.h / k)), far = [], way = [], risk = []; let most = 0; if (dist) for (const d of dist) if (d < 1e7 && d > most) most = d;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const x0 = Math.floor(x * f.w / w), x1 = Math.max(x0 + 1, Math.floor((x + 1) * f.w / w)), y0 = Math.floor(y * f.h / h), y1 = Math.max(y0 + 1, Math.floor((y + 1) * f.h / h)); let best = Infinity, sx = 0, sz = 0, close = Infinity, shut = 0, all = 0;
        for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const c = j * f.w + i; all++; if (dist) { const d = dist[c]; if (!(d >= 0 && d < 1e7)) shut++; else if (d < best) best = d; } if (fx && fz && Number.isFinite(fx[c]) && Number.isFinite(fz[c])) { sx += fx[c]; sz += fz[c]; } if (threat && threat[c] >= 0 && threat[c] < close) close = threat[c]; }
        const wall = dist && 2 * shut >= all; far.push(wall ? WALL : dist && most ? Math.round(250 * best / most) : 0);   // half of it wall is wall: a wall one square thick stays one
        way.push(wall || Math.hypot(sx, sz) < 0.05 ? NONE : ((Math.round(Math.atan2(sz, sx) * 18 / Math.PI) % 36) + 36) % 36); risk.push(close < DANGER && !wall ? Math.round(250 * (1 - close / DANGER)) : 0);
    }
    const cell = num(f.cell, 1e-6, 1e6, 1), goals = (Array.isArray(f.goals) ? f.goals : []).slice(0, 12).map((g) => g && [((g.x - f.ox) / cell + 0.5) / f.w, ((g.z - f.oz) / cell + 0.5) / f.h]).filter((g) => g && g.every((v) => v >= 0 && v <= 1)).map((g) => g.map((v) => Math.round(v * 1000) / 1000));
    return { w, h, far, way, risk, goals, from: [f.w, f.h], ms: num(f.solveMs, 0, 1e6, null), gpu: /^\s*(auto\s*[:(]\s*)?(gpu|webgpu)/i.test(String((f.solver && f.solver.backend) || "")) };
}
/** at: when it last made a map, or 0; map: whether there is one; alive: whether a brain has been heard at all in the last minute. */
export const stateOf = ({ at = 0, now, map, alive }) => (map && at > 0 && now - at <= LIVE ? "live" : map ? "rest" : alive ? "idle" : "off");
const bytes = (a, n, most) => Array.isArray(a) && a.length === n && a.every((v) => Number.isInteger(v) && v >= 0 && v <= most);
/** What a bridge says of its brain, a friend's too, looked at field by field: { ok, state, rev, map or null, same }. */
export function heardMind(j) {
    if (!j || j.ok !== true || !STATES.includes(j.state)) return { ok: false }; const o = { ok: true, state: j.state, rev: num(j.rev, 0, 1e15, 0), same: j.same === true, map: null }, m = j.map; const g = unpack(j.ground); if (g) o.ground = g; if (!m || typeof m !== "object") return o;
    if (!(Number.isInteger(m.w) && Number.isInteger(m.h) && m.w >= 2 && m.h >= 2 && m.w <= GRID && m.h <= GRID)) return o; const n = m.w * m.h; if (!bytes(m.far, n, 255) || !bytes(m.way, n, 255) || !bytes(m.risk, n, 255)) return o;
    const pair = (a, lo, hi) => Array.isArray(a) && a.length === 2 && a.every((v) => Number.isFinite(v) && v >= lo && v <= hi); o.map = { w: m.w, h: m.h, far: [...m.far], way: m.way.map((v) => (v < 36 ? v : NONE)), risk: [...m.risk], goals: (Array.isArray(m.goals) ? m.goals : []).slice(0, 12).filter((g) => pair(g, 0, 1)).map((g) => [...g]), from: pair(m.from, 2, 1024) ? [...m.from] : [m.w, m.h], ms: num(m.ms, 0, 1e6, null), gpu: m.gpu === true }; return o;
}
/** What its plaque says. */
export function plaqueOf(state, map, town = false) {
    const size = map ? `${map.from[0]} by ${map.from[1]} squares` : "", took = map && map.ms !== null ? ` in ${map.ms < 10 ? Math.round(10 * map.ms) / 10 : Math.round(map.ms)} ms` : "", on = map && map.gpu ? "on the graphics card" : "on the processor";
    return { title: "The GPU brain", small: state === "live" ? [town ? "At work: it maps this town," : `At work: ${size}`, `${town && map ? size + ", " : ""}solved${took}, ${on}`] : state === "rest" ? ["At rest. This was its last map:", size] : state === "idle" ? ["It is on, and has nothing", "to map just now"] : ["Asleep. Start the GPU brain", "and its map appears here"] };
}
export const hintOf = (state, town = false) => "The GPU brain. " + (town && state === "live" ? "It maps this town, and the robots go the way it says. Press Enter to call them to you, or click where they should go." : ({ live: "Green is close to a goal, red is danger, and the sparks go the way it sends everybody.", rest: "It is resting; you see the last map it made.", idle: "It is on, and waits for a game to map.", off: "It is asleep. Start it from the engine's start page, and its map lights up here." })[state]);

/** How high a square of the map stands, 0..1: the goals lie lowest, walls stick out. */
export const heightOf = (far, wall = 1) => (far === WALL ? wall : 0.75 * far / 250);
/** The colour of a square: green at a goal, over teal to deep blue; red where danger is near; walls grey. glow: 0..1, how bright the wave is on it. */
export function shadeOf(far, risk, glow = 0) { if (far === WALL) return [0.12 + 0.1 * glow, 0.14 + 0.1 * glow, 0.2 + 0.12 * glow]; const t = far / 250, d = risk / 250, base = [0.02 + 0.03 * t, 0.62 * (1 - t) ** 1.4 + 0.05, 0.2 + 0.34 * t], red = [0.95, 0.12, 0.04]; return base.map((c, i) => Math.min(1.6, (c * (1 - d) + red[i] * d) * (1 + 1.6 * glow) + 0.16 * glow)); }
/** How bright the wave is on a square, `u` 0..1 through its run. */
export const waveAt = (far, u) => (u < 0 || u > 1 || far === WALL ? 0 : Math.max(0, 1 - Math.abs(far / 250 - 1.15 * u) / 0.09) * (1 - 0.5 * u));

/** Sparks on the map, n of them, going the way the brain sends everybody: x, y in 0..1. random: 0..1. */
export function createSparks(n, random = Math.random) {
    const at = new Float32Array(2 * n), left = new Float32Array(n).fill(0); let map = null;
    const born = (i) => { for (let k = 0; k < 12; k++) { const x = random(), y = random(), c = Math.floor(y * map.h) * map.w + Math.floor(x * map.w); if (map.far[c] !== WALL && map.way[c] !== NONE) { at[2 * i] = x; at[2 * i + 1] = y; left[i] = 2 + 4 * random(); return; } } left[i] = 0; at[2 * i] = at[2 * i + 1] = -1; };
    return {
        at, set map(m) { map = m; }, get map() { return map; },
        step(dt, speed = 0.12) {
            if (!map) { at.fill(-1); return; }
            for (let i = 0; i < n; i++) { left[i] -= dt; const x = at[2 * i], y = at[2 * i + 1], c = Math.floor(y * map.h) * map.w + Math.floor(x * map.w); if (left[i] <= 0 || x < 0 || map.way[c] === NONE || map.way[c] === undefined || map.far[c] === WALL || map.far[c] < 3) { born(i); continue; } const a = map.way[c] * Math.PI / 18, nx = x + speed * dt * Math.cos(a), ny = y + speed * dt * Math.sin(a); if (nx < 0 || ny < 0 || nx >= 1 || ny >= 1 || map.far[Math.floor(ny * map.h) * map.w + Math.floor(nx * map.w)] === WALL) { born(i); continue; } at[2 * i] = nx; at[2 * i + 1] = ny; }
        },
    };
}

/** Waves of one length, from all sides: where their sum is nothing, winding lines run, and those are the grooves. */
const WAVES = Array.from({ length: 11 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 11, r = Math.sqrt(1 - y * y), a = 2.399963 * i; return [r * Math.cos(a), y, r * Math.sin(a), (i * i * 1.7) % 6.283]; });
/** The skin of a brain: two halves with folds, as triangles. half: its half width, height and length in metres. Gives { position, fold (0 on a ridge, 1 in a groove), index }. */
export function skin(half = [2.2, 1.5, 2.6], across = 176, down = 96) {
    const position = [], fold = [], index = [], [A, B, C] = half;
    for (let j = 0; j <= down; j++) for (let i = 0; i <= across; i++) {
        const v = Math.PI * j / down, u = 2 * Math.PI * i / across, x = Math.sin(v) * Math.cos(u), y = Math.cos(v), z = Math.sin(v) * Math.sin(u), s = Math.abs(x);   // both halves alike: mirrored
        const m = WAVES.reduce((a, [p, q9, r9, o]) => a + Math.sin(15 * (p * s + q9 * y + r9 * z) + o), 0) / 2.2, g = Math.exp(-((m / 0.3) ** 2)), split = Math.exp(-((s / 0.07) ** 2)) * (y > -0.55 ? 1 : 0), low = y < 0 ? 1 - 0.32 * y * y : 1, r = (1 - 0.045 * g) * low * (1 - 0.24 * split);
        position.push(A * x * r, B * y * r * (y < 0 ? 0.72 : 1), C * z * r * (1 + 0.05 * y)); fold.push(Math.max(g, split));
    }
    const row = across + 1; for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) { const a = j * row + i, b = a + 1, c = a + row, d = c + 1; if (j) index.push(a, b, c); if (j < down - 1) index.push(b, d, c); } return { position, fold, index };
}
