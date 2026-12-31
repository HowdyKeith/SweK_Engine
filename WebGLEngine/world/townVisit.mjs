// WebGLEngine/world/townVisit.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townVisit-selfcheck.mjs.
//
// GOING THROUGH YOUR OWN TOWN (2026-12-30, the owner: "yes, start on walking through my own town, can that be auto toured?"). The sums, without a page: what is in the way, how one walks and drives, which streets
// join, and a tour that drives itself: from your house past the places worth seeing, and home again. render/townFromMap.mjs's plan goes in; x east, z south, metres.
"use strict";
const CELL = 24, key = (i, j) => i * 100003 + j, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const turnTo = (a, b) => { const d = (b - a) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; };
const within = (r, x, z) => { let t = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) t = !t; return t; };
const nearest = (ax, az, bx, bz, x, z) => { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return [ax + dx * t, az + dz * t]; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Where things are: hit(x, z, r) is the way out of a house, road(x, z) the street there (more: also so many metres beside it; any false: none that is only walked on; but: a street that does not count), free(x, z) whether a tree could stand. reach: the edge of the town. */
export function createPlaces(p, reach = 1480) {
    const walls = new Map(), streets = new Map(), put = (m, a, b, w, v) => { for (let i = Math.floor((Math.min(a[0], b[0]) - w) / CELL); i <= Math.floor((Math.max(a[0], b[0]) + w) / CELL); i++) for (let j = Math.floor((Math.min(a[1], b[1]) - w) / CELL); j <= Math.floor((Math.max(a[1], b[1]) + w) / CELL); j++) { const k = key(i, j), l = m.get(k); if (l) { if (l[l.length - 1] !== v) l.push(v); } else m.set(k, [v]); } };
    for (const h of p.houses) { if (h.kind === "roof" || h.kind === "carport") continue; const xs = h.outline.map((q) => q[0]), zs = h.outline.map((q) => q[1]); put(walls, [Math.min(...xs), Math.min(...zs)], [Math.max(...xs), Math.max(...zs)], 3, h); }
    for (const r of p.roads) for (let i = 1; i < r.line.length; i++) put(streets, r.line[i - 1], r.line[i], r.width / 2 + 4, { a: r.line[i - 1], b: r.line[i], road: r });
    const cell = (m, x, z) => m.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || [];
    const hit = (x, z, r) => { for (const h of cell(walls, x, z)) { const o = h.outline, on = within(o, x, z); let d = Infinity, q = null; for (let i = 0, j = o.length - 1; i < o.length; j = i++) { const n = nearest(...o[j], ...o[i], x, z), e = Math.hypot(n[0] - x, n[1] - z); if (e < d) { d = e; q = n; } } if (!on && d >= r) continue; const s = on ? -1 : 1, l = d || 1e-6; return { house: h, deep: on ? r + d : r - d, nx: s * (x - q[0]) / l, nz: s * (z - q[1]) / l }; } return null; };
    const road = (x, z, more = 0, any = true, but = null) => { let best = null, d = Infinity; for (const s of cell(streets, x, z)) { if ((!any && s.road.foot) || s.road === but) continue; const n = nearest(...s.a, ...s.b, x, z), e = Math.hypot(n[0] - x, n[1] - z) - s.road.width / 2; if (e < d) { d = e; best = s.road; } } return d <= more ? best : null; };
    return { reach, hit, road, free: (x, z) => !hit(x, z, 2.2) && !road(x, z, 1.5) && !p.water.some((w) => within(w, x, z)) };
}
/** Moves something round of radius r by (dx, dz); a house pushes it back out, so it slides along the wall. Returns how much of the way was lost to walls, 0 to 1. */
export function move(b, dx, dz, r, places) {
    const L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / (places.fine || 0.3))); let lost = 0; for (let i = 0; i < n; i++) { const X = b.x, Z = b.z; b.x += dx / n; b.z += dz / n; for (let k = 0; k < 4; k++) { const h = places.hit(b.x, b.z, r); if (!h) break; b.x += h.nx * (h.deep + 1e-4); b.z += h.nz * (h.deep + 1e-4); if (L) lost = Math.max(lost, -(h.nx * dx + h.nz * dz) / L); } if (places.fine && places.hit(b.x, b.z, r)) { b.x = X; b.z = Z; } }
    const e = places.reach; b.x = clamp(b.x, -e, e); b.z = clamp(b.z, -e, e); return Math.max(0, lost);
}
export const EYE = 1.68, STROLL = 1.7, RUN = 6, FAST = 16;
/** One step on foot. head: 0 looks north (-z), turning right is up; go and side: -1 to 1. */
export function walk(b, { go = 0, side = 0, run = false } = {}, dt, places) { const l = Math.hypot(go, side), v = l ? (run ? RUN : STROLL) * Math.min(1, l) / l * dt : 0, s = Math.sin(b.head), c = Math.cos(b.head); if (v) move(b, (s * go + c * side) * v, (-c * go + s * side) * v, 0.35, places); return b; }
/** One step in the car. Off the street it is slow; a wall stops it. */
export function drive(b, { go = 0, side = 0 } = {}, dt, places) {
    const most = places.road(b.x, b.z, 1, false) ? FAST : 5, v = b.speed || 0, want = go > 0 ? most * go : go < 0 ? 4 * go : 0, rate = go && Math.sign(want) === Math.sign(v || want) && Math.abs(want) > Math.abs(v) ? 4 : 9; b.speed = v + clamp(want - v, -rate * dt, rate * dt);
    b.steer = (b.steer || 0) + clamp(side - (b.steer || 0), -3 * dt, 3 * dt); b.head += b.speed * Math.tan(0.55 * b.steer / (1 + Math.abs(b.speed) / 7)) / 2.6 * dt; const lost = move(b, Math.sin(b.head) * b.speed * dt, -Math.cos(b.head) * b.speed * dt, 1.1, places); if (lost > 0.5) b.speed = 0; else if (lost) b.speed *= 1 - lost * Math.min(1, 4 * dt); return b;
}

/** The streets as points that are joined, at most `step` apart; join: [[point, metres, road, 1 along the road's line or -1 against it]]. Ways of the open map that meet have the very same point. */
export function streets(p, reach = 1450, step = 15) {
    const nodes = [], by = new Map(), join = [], node = (q) => { const k = `${q[0].toFixed(1)},${q[1].toFixed(1)}`; let i = by.get(k); if (i === undefined) { by.set(k, i = nodes.length); nodes.push(q); join.push([]); } return i; }, ok = (q) => Math.abs(q[0]) < reach && Math.abs(q[1]) < reach;
    for (const r of p.roads) { if (r.foot || r.width >= 14) continue; for (let i = 1; i < r.line.length; i++) { const a = r.line[i - 1], b = r.line[i]; if (!ok(a) || !ok(b)) continue; const n = Math.max(1, Math.ceil(dist(a, b) / step)); let last = node(a); for (let k = 1; k <= n; k++) { const q = k === n ? b : [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], m = node(q), l = dist(nodes[last], nodes[m]); if (m !== last) { join[last].push([m, l, r, 1]); join[m].push([last, l, r, -1]); } last = m; } } }
    const part = new Int32Array(nodes.length).fill(-1), sizes = []; for (let i = 0; i < nodes.length; i++) { if (part[i] >= 0) continue; const id = sizes.length, todo = [i]; part[i] = id; let n = 0; while (todo.length) { n++; for (const [m] of join[todo.pop()]) if (part[m] < 0) { part[m] = id; todo.push(m); } } sizes.push(n); }
    return { nodes, join, part, main: sizes.indexOf(Math.max(...sizes, 0)) };
}
/** The point of the joined streets nearest to a place; -1 when there is none. */
export function nodeBy(g, x, z) { let best = -1, d = Infinity; g.nodes.forEach((q, i) => { if (g.part[i] !== g.main) return; const e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; best = i; } }); return best; }
/** The shortest ways from one point to all: { far, from }. A driveway counts double, so that streets are preferred, and the wrong way up a one-way street sixtyfold: only where there is no other. */
export function ways(g, start) {
    const far = new Float64Array(g.nodes.length).fill(Infinity), from = new Int32Array(g.nodes.length).fill(-1), heap = [[0, start]]; far[start] = 0;
    while (heap.length) { const [d, i] = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; for (let k = 0; ;) { let m = k, a = 2 * k + 1; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (++a < heap.length && heap[a][0] < heap[m][0]) m = a; if (m === k) break; [heap[k], heap[m]] = [heap[m], heap[k]]; k = m; } } if (d > far[i]) continue;
        for (const [m, l, r, to] of g.join[i]) { const e = d + l * (r.width < 5 ? 2 : 1) * (r.way && r.way !== to ? 60 : 1); if (e < far[m]) { far[m] = e; from[m] = i; let k = heap.push([e, m]) - 1; while (k) { const u = (k - 1) >> 1; if (heap[u][0] <= heap[k][0]) break; [heap[k], heap[u]] = [heap[u], heap[k]]; k = u; } } } }
    return { far, from };
}
const GOOD = Object.freeze({ church: 4, cathedral: 6, chapel: 3, university: 2, college: 2, school: 3, hospital: 2, train_station: 5, civic: 4, public: 4, stadium: 5, hotel: 2, barn: 1 });
/** The places worth seeing: buildings with a name, the best first, no two close together. */
export function sights(p, home, { most = 6, reach = 1000, apart = 220 } = {}) {
    const l = p.houses.filter((h) => h.name && dist(h.centre, home) < reach && dist(h.centre, home) > 90).map((h) => ({ h, good: 3 + (GOOD[h.kind] || 0) + Math.min(3, h.area / 800) - dist(h.centre, home) / 500 })).sort((a, b) => b.good - a.good), out = [];
    for (const { h } of l) if (out.length < most && out.every((o) => dist(o.centre, h.centre) >= apart && o.name !== h.name)) out.push(h); return out;
}
/** The tour: { line, length, stops: [{ s, house, name }], names: [[s, street]] }, from home past the sights and home again; null where there are no streets. With no sights it goes to the far ends of the town. */
export function planTour(p, home = [0, 0], { longest = 6000, house = null } = {}) {
    const g = streets(p), start = nodeBy(g, ...home); if (start < 0) return null; let list = sights(p, home).map((h) => ({ house: h, name: h.name, node: nodeBy(g, ...h.centre) }));
    if (!list.length) list = [0, 1, 2].map((k) => { const a = 2.1 * k + 0.5; return { house: null, name: "", node: nodeBy(g, home[0] + 420 * Math.sin(a), home[1] - 420 * Math.cos(a)) }; }).filter((s, i, l) => s.node !== start && l.findIndex((o) => o.node === s.node) === i);
    const from = new Map([[start, ways(g, start)]]); for (const s of list) if (!from.has(s.node)) from.set(s.node, ways(g, s.node));
    let best = null; for (; list.length; list.pop()) { best = null; const go = (left, at, d, order) => { if (best && d >= best.d) return; if (!left.length) { const e = d + from.get(at).far[start]; if (!best || e < best.d) best = { d: e, order }; return; } for (const s of left) go(left.filter((o) => o !== s), s.node, d + from.get(at).far[s.node], [...order, s]); }; go(list, start, 0, []); if (best && best.d <= longest) break; best = null; }
    const order = best ? best.order : [], line = [g.nodes[start]], one = [false], stops = [], names = [], path = (a, b) => { const w = from.get(a), r = []; for (let i = b; i !== a && i >= 0; i = w.from[i]) r.push(i); return r.reverse(); }; let s = 0, at = start;
    for (const o of [...order, { house, name: "home", node: start, last: true }]) { for (const n of path(at, o.node)) { const q = g.nodes[n], r = g.join[at].find(([m]) => m === n)[2]; s += dist(line[line.length - 1], q); if (r.name && (!names.length || names[names.length - 1][1] !== r.name)) names.push([s - dist(line[line.length - 1], q), r.name]); line.push(q); one.push(!!r.way); at = n; } stops.push({ s, house: o.house, name: o.name, last: !!o.last }); }
    return line.length < 2 ? null : { line, length: s, stops, names, one /* whether the way to each point is a one-way street */ };
}
export const PACE = 14, REST = 5.5;
/** Drives the tour. step(dt) -> { x, z, head, look, speed, street, stop, resting, done }; head is where it goes, look where you look. Corners are rounded, and it slows for them. lane: metres to the right of the middle. */
export function createTour(t, lane = 0) {
    const far = [0]; for (let i = 1; i < t.line.length; i++) far.push(far[i - 1] + dist(t.line[i], t.line[i - 1])); let s = 0, speed = 0, next = 0, rest = 0, head = null, look = null, done = false, k = 0, side = lane;
    const point = (d) => { d = clamp(d, 0, t.length); while (k > 0 && far[k] > d) k--; while (k < far.length - 2 && far[k + 1] < d) k++; const f = (d - far[k]) / (far[k + 1] - far[k] || 1), a = t.line[k], b = t.line[k + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
    const soft = (d) => { const w = 7, q = [-1, -0.5, 0, 0.5, 1].map((e) => point(d + e * Math.min(w, d, t.length - d))); return [0, 1].map((i) => (q[0][i] + 2 * q[1][i] + 2 * q[2][i] + 2 * q[3][i] + q[4][i]) / 8); }, way = (d) => { const a = soft(d), b = soft(Math.min(t.length, d + 2)), c = dist(a, b) < 1e-6 ? point(Math.max(0, d - 2)) : null; return c ? Math.atan2(a[0] - c[0], -(a[1] - c[1])) : Math.atan2(b[0] - a[0], -(b[1] - a[1])); };
    const place = () => { const [x, z] = soft(s), h = head ?? way(0); return [x + side * Math.cos(h), z + side * Math.sin(h)]; };
    const now = () => { const [x, z] = place(), o = t.stops[next], n = t.names.filter((q) => q[0] <= s + 0.01).pop(); return { x, z, head, look, speed, s, street: n ? n[1] : "", stop: o && o.s - s < 45 ? o : null, resting: rest > 0, done }; };
    return { now, get part() { return t.length ? s / t.length : 1; }, /** room: metres that are free before you; it waits for who is in the way. */ step(dt, room = Infinity) {
        const single = (d) => { point(d); return t.one && t.one[k + 1]; }, goal = single(s) || single(Math.min(t.length, s + 5)) ? 0 : lane; if (head === null) { head = look = way(0); side = goal; } side += clamp(goal - side, -0.6 * dt, 0.6 * dt); if (done) return now(); const o = t.stops[next], left = o.s - s;
        if (rest > 0) { rest -= dt; if (rest <= 0) { rest = 0; if (o.last) done = true; next = Math.min(next + 1, t.stops.length - 1); } }
        else { const bend = Math.max(Math.abs(turnTo(way(s), way(s + 8))), Math.abs(turnTo(way(s), way(s + 16)))), want = Math.max(1.2, Math.min(PACE / (1 + 2.2 * bend), Math.sqrt(2 * 2.2 * Math.max(0, left)) + 0.3)), go = Math.min(want, room > 1e6 ? want : Math.sqrt(2 * 3 * Math.max(0, room - 2.5))); speed += clamp(go - speed, -(go < want ? 9 : 5) * dt, 2.5 * dt); s = Math.min(o.s, s + speed * dt); if (o.s - s < 0.05) { s = o.s; speed = 0; rest = REST; } }
        head += clamp(turnTo(head, way(s)), -1.6 * dt, 1.6 * dt); const [x, z] = place(), c = o.house && (rest > 0 || o.s - s < 45) ? o.house.centre : null, aim = c ? Math.atan2(c[0] - x, -(c[1] - z)) : head; look += clamp(turnTo(look, aim) * Math.min(1, 3 * dt), -1.4 * dt, 1.4 * dt); return now();
    } };
}
