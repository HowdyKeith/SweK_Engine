// WebGLEngine/world/townRules.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townStreets-selfcheck.mjs.
//
// THE RULES OF YOUR TOWN'S STREETS (2026-12-31, the owner: "yes, start on the more realistic streets"), the sums, without a page: which way one may drive, where traffic lights stand and what they show, and where cars are parked. One-way streets and
// lights are the map's (OpenStreetMap); parked cars are made up, where the map allows them or, where it says nothing, a few along quiet streets and on drives. world/townLife.mjs drives by them. x east, z south, metres; head 0 is north.
"use strict";
import { lampsAlong } from "./townNight.mjs";
const hash = (x, z, k = 0) => { let h = Math.imul(Math.round(x * 10), 374761393) ^ Math.imul(Math.round(z * 10), 668265263) ^ Math.imul(k + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Metres from the middle of a street to a car's lane, and to a bicycle's. */
export const laneOf = (r) => (r.way ? 0 : Math.max(1.1, Math.min(2, r.width / 4 - 0.35)));
/** Whether there is room to park on the street itself; else cars stand on its edge. */
export const roomy = (r) => r.width / 2 - 1.88 >= laneOf(r) + 1.18;
export const bikeLaneOf = (r, S = 1) => (r.cycle ? 0.55 : roomy(r) && (r.way ? parks(r, S)[r.way * S > 0 ? 1 : 0] : parks(r, S).some(Boolean)) ? r.width / 2 - 2.4 : r.width / 2 - 0.35);
/** How much of its left and of its right side is parked on, 0 to 1: what the map says, or else a guess: on a one-way street only on the side away from the bicycles. S: 1 where one drives on the right, -1 on the left. */
export function parks(r, S = 1) { const guess = r.foot || r.width < 5 || r.width >= 14 ? 0 : { residential: 0.13, unclassified: 0.07, living_street: 0.13 }[r.kind] || 0; return [0, 1].map((i) => (r.foot || r.width < 5 ? 0 : r.park && r.park[i] !== null && r.park[i] !== undefined ? 0.65 * r.park[i] : r.way && (i === 1) === r.way * S > 0 ? 0 : guess)); }

/** Which ways of a net one may take and from there go on for ever: { out: [edges] by point, may(a, b), endless }. fit(road): whether one goes there at all. Where nothing goes on for ever, every way that is allowed. */
export function legal(g, fit = () => true) {
    const N = g.nodes.length, ok = (e) => fit(e[2]) && (!e[2].way || e[2].way === e[3]), all = g.join.map((l) => l.filter(ok)), into = g.nodes.map(() => []), key = (a, b) => a * N + b, live = new Map(), todo = []; all.forEach((l, a) => { for (const e of l) if (!live.has(key(a, e[0]))) { live.set(key(a, e[0]), 0); into[e[0]].push(a); } });
    for (const k of live.keys()) { const a = Math.floor(k / N), b = k % N, n = new Set(all[b].map((e) => e[0]).filter((c) => c !== a)).size; live.set(k, n); if (!n) todo.push(k); } const may = new Set(live.keys());
    while (todo.length) { const k = todo.pop(); if (!live.has(k)) continue; live.delete(k); const a = Math.floor(k / N), b = k % N; for (const x of into[a]) { if (x === b) continue; const q = key(x, a), n = live.get(q); if (n === undefined) continue; live.set(q, n - 1); if (n === 1) todo.push(q); } }
    const endless = live.size > 20, set = endless ? live : may; return { endless, may: (a, b) => may.has(key(a, b)), out: all.map((l, a) => l.filter((e) => set.has(key(a, e[0])))) };
}

const GREEN = [16, 12], AMBER = 3, RED = 2, ROUND = GREEN[0] + GREEN[1] + 2 * (AMBER + RED), aside = (a, b) => { const d = Math.abs((((a - b) % Math.PI) + Math.PI) % Math.PI); return Math.min(d, Math.PI - d); };
/** The traffic lights. g: the net; knot[i]: the crossing that point i belongs to, or -1; signals: [[x, z]] from the map. Crossings near each other change together. heads: [{ x, z, head, group, phase, line: { x, z, wide } }], head being the way one drives towards it. */
export function createLights(g, knot, signals, { left = false } = {}) {
    const S = left ? -1 : 1, by = new Map(), lit = new Set(), groups = [], of = new Map(), heads = []; knot.forEach((k, i) => { if (k < 0) return; if (!by.has(k)) by.set(k, []); by.get(k).push(i); });
    for (const [x, z] of signals || []) { let best = -1, d = 30; for (const [k, l] of by) for (const i of l) { const e = Math.hypot(g.nodes[i][0] - x, g.nodes[i][1] - z); if (e < d) { d = e; best = k; } } if (best >= 0) lit.add(best); }
    for (const k of lit) { if (of.has(k)) continue; const n = groups.push({ nodes: [] }) - 1, todo = [k]; of.set(k, n); while (todo.length) { const a = by.get(todo.pop()); groups[n].nodes.push(...a); for (const m of lit) if (!of.has(m) && by.get(m).some((i) => a.some((j) => Math.hypot(g.nodes[i][0] - g.nodes[j][0], g.nodes[i][1] - g.nodes[j][1]) < 40))) { of.set(m, n); todo.push(m); } } }
    groups.forEach((q, n) => {
        q.x = q.nodes.reduce((s, i) => s + g.nodes[i][0], 0) / q.nodes.length; q.z = q.nodes.reduce((s, i) => s + g.nodes[i][1], 0) / q.nodes.length; q.from = ROUND * hash(q.x, q.z); const come = [];
        for (const a of q.nodes) for (const [m] of g.join[a]) { if (knot[m] >= 0 && of.get(knot[m]) === n) continue; const e = g.join[m].find((o) => o[0] === a && !o[2].cycle && (!o[2].way || o[2].way === o[3])); if (e && !come.some((o) => o.a === a && o.m === m)) come.push({ a, m, r: e[2], head: Math.atan2(g.nodes[a][0] - g.nodes[m][0], g.nodes[m][1] - g.nodes[a][1]) }); }
        const main = come.reduce((b, o) => (!b || o.r.width > b.r.width ? o : b), null); q.axis = main ? main.head : 0;
        for (const { a, m, r, head } of come) { let far = 7.6, p = a, o = m, h = head, X, Z; for (;;) { const A = g.nodes[p], B = g.nodes[o], L = Math.hypot(B[0] - A[0], B[1] - A[1]); h = Math.atan2(A[0] - B[0], B[1] - A[1]); if (L >= far || g.join[o].length !== 2) { const f = Math.min(1, far / L); X = A[0] + (B[0] - A[0]) * f; Z = A[1] + (B[1] - A[1]) * f; break; } far -= L; const on = g.join[o].find((e) => e[0] !== p); if (!on) { [X, Z] = B; break; } p = o; o = on[0]; }
            const c = Math.cos(h), s = Math.sin(h), w = S * (r.width / 2 + 0.55), t = r.way ? 0 : S * r.width / 4; heads.push({ x: X + w * c, z: Z + w * s, head: h, group: n, phase: phaseOf(q, head), line: { x: X + t * c, z: Z + t * s, wide: (r.way ? r.width : r.width / 2) - 0.4 } }); }
    });
    function phaseOf(q, head) { return aside(head, q.axis) < Math.PI / 4 ? 0 : 1; }
    /** What group n shows to one of its two directions, and for how long yet: [0 red, 1 amber, 2 green; seconds]. */
    function show(n, phase, time) { let t = (time + groups[n].from) % ROUND; if (phase) t = (t + ROUND - GREEN[0] - AMBER - RED) % ROUND; const G = GREEN[phase]; return t < G ? [2, G - t] : t < G + AMBER ? [1, G + AMBER - t] : [0, ROUND - t]; }
    return { heads, groups, show, /** The group of crossing k, or -1. */ group: (k) => (of.has(k) ? of.get(k) : -1), /** What one sees who goes along `head` towards group n. */ sees: (n, head, time) => show(n, phaseOf(groups[n], head), time), /** The group whose crossing is round (x, z), or -1. */ round: (x, z, r = 17) => groups.findIndex((q) => q.nodes.some((i) => Math.hypot(g.nodes[i][0] - x, g.nodes[i][1] - z) < r)) };
}

/** Where cars are parked: [{ x, z, head, colour, drive }], colour 0 to 1, drive the road where it is one. None at a crossing, in a bend (where others cut the corner) or before a drive, in a house, on another street, or where a lamp or one of the map's trees stands. */
export function parkedAlong(plan, places, { left = false } = {}) {
    const S = left ? -1 : 1, out = [], C = 40, cells = new Map(), put = (x, z, r) => { const k = `${Math.floor(x / C)},${Math.floor(z / C)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push([x, z, r]); }, by = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of cells.get(`${Math.floor(x / C) + i},${Math.floor(z / C) + j}`) || []) if (Math.hypot(q[0] - x, q[1] - z) < q[2]) return true; return false; };
    const key = (q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`, many = new Map(); for (const r of plan.roads) for (const k of new Set(r.line.map(key))) many.set(k, (many.get(k) || 0) + 1); for (const r of plan.roads) for (const q of r.line) if (many.get(key(q)) > 1) put(q[0], q[1], r.foot ? 5 : 9); for (const q of plan.signals || []) put(q[0], q[1], 16); for (const q of [...lampsAlong(plan, places), ...(plan.trees || [])]) put(q[0], q[1], 3.1);
    const off = (l, x, z) => { let d = Infinity; for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], ux = l[i][0] - ax, uz = l[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(ax + t * ux - x, az + t * uz - z)); } return d; }, clear = (x, z, head, own) => { const s = Math.sin(head), k = Math.cos(head); return [-1.7, 0, 1.7].every((e) => { const X = x + e * s, Z = z - e * k; if (places.hit(X, Z, 1.25)) return false; const o = places.road(X, Z, Math.abs(e) > 1 ? 2.6 : 0.8, false, own); return !o; }) && Math.abs(x) < places.reach - 40 && Math.abs(z) < places.reach - 40; };
    for (const r of plan.roads) {
        const P = parks(r, S); if (P[0] || P[1]) { const o = roomy(r) ? r.width / 2 - 1 : r.width / 2 + 0.95; let left9 = 6; for (let i = 1; i < r.line.length; i++) { const [ax, az] = r.line[i - 1], [bx, bz] = r.line[i], L = Math.hypot(bx - ax, bz - az); if (L < 0.01) continue; const ux = (bx - ax) / L, uz = (bz - az) / L; let d = left9; for (; d < L; d += 6.4) for (const e of [-1, 1]) { const x = ax + ux * d - uz * o * e, z = az + uz * d + ux * o * e; if (hash(x, z) >= P[e < 0 ? 0 : 1] || by(x, z)) continue; const head = Math.atan2(ux, -uz) + (r.way ? (r.way < 0 ? Math.PI : 0) : e * S < 0 ? Math.PI : 0); if (clear(x, z, head, r) && [-5, -2.1, 2.1, 5].every((q) => off(r.line, x + q * ux, z + q * uz) > o - (Math.abs(q) > 3 ? 0.6 : 0.2))) out.push({ x, z, head, colour: hash(x, z, 3) }); } left9 = d - L; } }
        else if (r.kind === "service" && r.width < 5) for (const back of [false, true]) { const l = back ? r.line.slice().reverse() : r.line, a = l[l.length - 1], b = l[l.length - 2], L = Math.hypot(a[0] - b[0], a[1] - b[1]); if (many.get(key(a)) > 1 || L < 8 || !places.hit(a[0], a[1], 12) || hash(...a) > 0.6) continue; const f = 3.4 / L, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, head = Math.atan2(a[0] - b[0], b[1] - a[1]) + (hash(...a, 5) < 0.2 ? Math.PI : 0); if (!by(x, z) && clear(x, z, head, r)) out.push({ x, z, head, colour: hash(x, z, 3), drive: r }); }
    }
    return out;
}
