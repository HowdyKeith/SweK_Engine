// WebGLEngine/render/townFromMap.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townFromMap-selfcheck.mjs.
//
// YOUR OWN TOWN FROM THE OPEN MAP (2026-12-30, the owner: "could we choose the local town by default? ... can i see my house?"). What OpenStreetMap has around a point (ai-bridge/cityStore.js,
// GET /city/town) as a small 3D town: every house at its place, in its outline and with its address, roads, water, parks and woods. It has the shape of OpenCities' own answer (vendor/opencities):
// { group, buildings, credit }, x east, y up, z south, metres from the point; so render/bomberCity.mjs puts either under the fight.
//
// WHAT IS KNOWN AND WHAT IS GUESSED: outline, place and address are the map's. Few houses have a height there, so most are guessed from what they are (heightOf); a wall's colour is guessed unless the map
// says it; a plain four-cornered house is given a pitched roof, any other small one a hipped one, and from the street (when the ground is given) windows and a door towards the road, all guessed. A house nobody has drawn on the map is not there. The ground is flat unless it is given (render/townGround.mjs, my-town.html): then streets lie on
// it, a house stands with its floor half way between the lowest and the highest ground at its walls, and parks and water are left to townGround's paint().
"use strict";
const M_LAT = 111320, num = (s) => { const m = /^\s*(\d+(?:\.\d+)?)\s*(m|ft|')?/.exec(String(s ?? "")); return m ? Number(m[1]) * (m[2] && m[2] !== "m" ? 0.3048 : 1) : NaN; };
export const CREDIT = Object.freeze({ html: 'Map: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, data under the <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>', text: "Map: © OpenStreetMap contributors (openstreetmap.org/copyright), data under the ODbL" });
const HOMES = /^(yes|house|detached|residential|semidetached_house|terrace|bungalow|farm|cabin|hut|semi)$/, SMALL = /^(garage|garages|shed|carport|kiosk|greenhouse|roof|service|boathouse)$/;
const TALL = Object.freeze({ apartments: 12, dormitory: 12, hotel: 14, office: 12, commercial: 8, retail: 6, supermarket: 7, warehouse: 8, industrial: 8, school: 9, university: 12, college: 12, hospital: 16, church: 13, cathedral: 25, chapel: 9, civic: 9, public: 9, barn: 8, stadium: 16, train_station: 9 });
const ROADS = Object.freeze({ motorway: 14, trunk: 12, primary: 11, secondary: 9, tertiary: 8, residential: 7, unclassified: 6.5, living_street: 6, service: 4, pedestrian: 5, track: 3, cycleway: 2.5, footway: 1.6, path: 1.4, steps: 1.6 });
export const WALLS = Object.freeze([0xe8e2d4, 0xcfd6d8, 0xb9a48a, 0xa85f4a, 0xd9c9a3, 0x8fa3ad, 0xf0eee8, 0xc7b8a8]), DOORS = Object.freeze([0x7a2f28, 0x2f4a3a, 0x2b3f5c, 0xe9e6df, 0x5a4030]), ROOFS = Object.freeze([0x4a4d52, 0x5b4a42, 0x6b3f36, 0x3f4650]);

/** Twice the signed area of a ring of [x, z], and what a point is to it. */
export const area = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a / 2; };
export function inside(r, x, z) { let t = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) t = !t; return t; }
/** How high a building is, metres, and whether the map said so. */
export function heightOf(tags, m2) {
    const h = num(tags.height); if (h >= 1) return { h: Math.min(h, 900), said: true }; const l = num(tags["building:levels"]); if (l >= 1) return { h: Math.min(l * 3.1 + 1, 900), said: true };
    const b = tags.building; return { h: SMALL.test(b) || (b === "yes" && m2 < 45) ? 3 : TALL[b] || (HOMES.test(b) ? (m2 > 900 ? 8 : 6.5) : 7), said: false };
}
export function addressOf(t) { const a = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" "); return a ? [a, t["addr:city"]].filter(Boolean).join(", ") : ""; }
/** Ways that share their ends, joined into rings (a relation's outer line comes in pieces). */
export function rings(ways) {
    const left = ways.map((w) => w.slice()).filter((w) => w.length > 1), out = [], same = (a, b) => a[0] === b[0] && a[1] === b[1];
    while (left.length) { const r = left.pop(); for (let more = true; more && !same(r[0], r[r.length - 1]);) { more = false; for (let i = 0; i < left.length; i++) { const w = left[i], e = r[r.length - 1]; if (same(w[0], e) || same(w[w.length - 1], e)) { if (!same(w[0], e)) w.reverse(); r.push(...w.slice(1)); left.splice(i, 1); more = true; break; } } } if (r.length > 3 && same(r[0], r[r.length - 1])) out.push(r); }
    return out;
}
/** The outline moved in by d all round, corner by corner; null when it does not fit. */
export function inset(r, d) {
    const n = r.length, out = r.map((q, i) => { const a = r[(i + n - 1) % n], b = r[(i + 1) % n], L = Math.hypot(q[0] - a[0], q[1] - a[1]), K = Math.hypot(b[0] - q[0], b[1] - q[1]), u = [(q[0] - a[0]) / L, (q[1] - a[1]) / L], v = [(b[0] - q[0]) / K, (b[1] - q[1]) / K], m = 1 + u[0] * v[0] + u[1] * v[1]; return m < 0.15 ? null : [q[0] - d * (u[1] + v[1]) / m, q[1] + d * (u[0] + v[0]) / m]; });
    if (out.some((q) => !q || !Number.isFinite(q[0] + q[1]) || !inside(r, ...q))) return null; for (let i = 0; i < n; i++) { const j = (i + 1) % n; if ((out[j][0] - out[i][0]) * (r[j][0] - r[i][0]) + (out[j][1] - out[i][1]) * (r[j][1] - r[i][1]) <= 0) return null; for (let k = i + 2; k < n; k++) if ((k + 1) % n !== i && cross(out[i], out[j], out[k], out[(k + 1) % n])) return null; } return out;
}
const cross = (a, b, c, d) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
const hipOf = (r) => { for (const d of [2.6, 1.8, 1.1]) { const q = inset(r, d); if (q) return q; } return null; };
/** Which way a street may be driven: 1 along its line, -1 against it, 0 both. And whether one may park on its left and right: 1, 0, or null where the map does not say. */
export const wayOf = (t) => (/^(yes|true|1)$/.test(t.oneway || "") ? 1 : /^(-1|reverse)$/.test(t.oneway || "") ? -1 : t.oneway === "no" ? 0 : /^(roundabout|circular)$/.test(t.junction || "") || t.highway === "motorway" ? 1 : 0);
export const parkOf = (t) => ["left", "right"].map((s) => { const v = t["parking:" + s] || t["parking:both"] || t["parking:lane:" + s] || t["parking:lane:both"]; return !v ? null : /^(no|none|no_parking|no_stopping|no_standing|separate|fire_lane)$/.test(v) ? 0 : 1; });
/** The town as numbers. data: { elements } from /city/town; at: [lat, lon], the point that becomes 0, 0 (the owner's own, not the rounded one that was asked for). */
export function plan(data, at) {
    const k = M_LAT * Math.cos(at[0] * Math.PI / 180), xz = (g) => [(g.lon - at[1]) * k, -(g.lat - at[0]) * M_LAT], line = (g) => (g || []).filter(Boolean).map(xz), out = { at: [...at], houses: [], roads: [], water: [], green: [], streams: [], trees: [], signals: [] };
    const seen = new Set(), ring = (r) => { const s = r.slice(); if (s.length > 1 && s[0][0] === s[s.length - 1][0] && s[0][1] === s[s.length - 1][1]) s.pop(); return s; };
    for (const e of data.elements || []) {
        const t = e.tags || {}, id = `${e.type}/${e.id}`; if (seen.has(id)) continue; seen.add(id); if (e.type === "node") { if (t.natural === "tree" && Number.isFinite(e.lat) && Number.isFinite(e.lon)) out.trees.push(xz(e)); if (t.highway === "traffic_signals" && Number.isFinite(e.lat) && Number.isFinite(e.lon)) out.signals.push(xz(e)); continue; }
        const outer = e.type === "relation" ? rings((e.members || []).filter((m) => m.role !== "inner").map((m) => line(m.geometry))) : [line(e.geometry)], closed = (o) => o.length > 3 && o[0][0] === o[o.length - 1][0] && o[0][1] === o[o.length - 1][1];
        if (t.building && t.building !== "no") { for (const o of outer) { const r = ring(o); if (!closed(o) || r.length < 3) continue; const m2 = Math.abs(area(r)); if (m2 < 4) continue; if (area(r) < 0) r.reverse(); const { h, said } = heightOf(t, m2), c = r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);
            out.houses.push({ id, outline: r, height: h, said, area: m2, name: t.name || "", address: addressOf(t), kind: t.building, colour: /^#[0-9a-f]{6}$/i.test(t["building:colour"] || "") ? parseInt(t["building:colour"].slice(1), 16) : null, centre: c, pitched: r.length === 4 && HOMES.test(t.building) && t["roof:shape"] !== "flat" && m2 < 400 && h < 12, hip: r.length !== 4 && HOMES.test(t.building) && t["roof:shape"] !== "flat" && m2 < 600 && h < 12 ? hipOf(r) : null }); } }
        else if (t.highway) { const w = ROADS[String(t.highway).replace(/_link$/, "")]; if (w && outer[0].length > 1 && !/^(yes|building_passage)$/.test(t.tunnel || "")) out.roads.push({ width: num(t.width) >= 1 ? num(t.width) : w, line: outer[0], name: t.name || "", foot: w < 3, kind: String(t.highway).replace(/_link$/, ""), way: wayOf(t), park: parkOf(t) }); }
        else if (t.natural === "water") for (const o of outer) { if (closed(o)) out.water.push(ring(o)); } else if (t.waterway) { if (outer[0].length > 1) out.streams.push({ width: t.waterway === "river" ? 18 : t.waterway === "canal" ? 10 : 3, line: outer[0] }); }
        else if (t.natural === "wood" || t.landuse || t.leisure) for (const o of outer) if (closed(o)) out.green.push({ ring: ring(o), wood: t.natural === "wood" || t.landuse === "forest" });
    }
    return out;
}
/** The house a point is in, or else the nearest within reach metres (to its wall); null. A garage or shed that it is not in counts as 15 m further off. */
export function houseAt(houses, x, z, reach = 40) {
    let best = null, d = Infinity; for (const h of houses) { let m = inside(h.outline, x, z) ? 0 : Infinity; for (let i = 0, r = h.outline, j = r.length - 1; m && i < r.length; j = i++) { const ax = r[j][0], az = r[j][1], dx = r[i][0] - ax, dz = r[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(ax + dx * t - x, az + dz * t - z)); } if (m && SMALL.test(h.kind)) m += 15; if (m < d) { d = m; best = h; } }
    return d <= reach ? best : null;
}
/** The houses whose address or name has every word that was typed. */
export function housesNamed(houses, typed) { const w = String(typed).toLowerCase().split(/[\s,]+/).filter(Boolean); if (!w.length) return []; return houses.filter((h) => { const has = ` ${h.address} ${h.name} `.toLowerCase().split(/[\s,]+/); return w.every((x) => (/^\d/.test(x) ? has.includes(x) : has.some((y) => y.startsWith(x)))); }); }

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
/** Puts the houses of a plan on the ground: floor, and low, where the walls end below. */
export function settle(p, ground) { for (const h of p.houses) { const y = h.outline.map((q) => ground.at(q[0], q[1])), lo = Math.min(...y), hi = Math.max(...y); h.floor = (lo + hi) / 2; h.low = lo - 0.6; } return p; }
/** Triangles of the town, by layer: { name: { pos, col } }, Float32Arrays. earcut(outline as [x, z]) -> triangles of indices, given so that this needs no three. */
export function layers(p, earcut, ground = null) {
    const out = {}, put = (n, c, ...pts) => { const l = (out[n] ||= { pos: [], col: [] }); for (const q of pts) { l.pos.push(q[0], q[1], q[2]); l.col.push(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255); } };
    const flat = (n, c, r, y) => { for (const [a, b, d] of earcut(r)) { const A = r[a], B = r[b], D = r[d], up = (B[1] - A[1]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[1] - A[1]) > 0; const q = [A, B, D].map((v) => [v[0], y, v[1]]); if (!up) q.reverse(); put(n, c, ...q); } };
    const ribbon = (n, c, l, w, y) => { for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], [bx, bz] = l[i], L = Math.hypot(bx - ax, bz - az); if (L < 0.01) continue; const e = Math.min(w / 4, L / 2), ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz * w / 2, nz = ux * w / 2, A = [ax - ux * e, az - uz * e], B = [bx + ux * e, bz + uz * e]; const a = [A[0] + nx, y, A[1] + nz], b = [A[0] - nx, y, A[1] - nz], d = [B[0] - nx, y, B[1] - nz], f = [B[0] + nx, y, B[1] + nz]; put(n, c, a, d, b, a, f, d); } };
    const strip = (n, c, l, w, y) => { const many = w > 3 ? 2 : 1; for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], [bx, bz] = l[i], L = Math.hypot(bx - ax, bz - az); if (L < 0.01) continue; const e = Math.min(w / 4, L / 2), ux = (bx - ax) / L, uz = (bz - az) / L, M = Math.ceil((L + 2 * e) / 5), at = (k, j) => { const d = (L + 2 * e) * k / M - e, o = w * (0.5 - j / many), x = ax + ux * d - uz * o, z = az + uz * d + ux * o; return [x, ground.at(x, z) + y, z]; }; for (let k = 0; k < M; k++) for (let j = 0; j < many; j++) { const a = at(k, j), b = at(k, j + 1), d = at(k + 1, j + 1), f = at(k + 1, j); put(n, c, a, d, b, a, f, d); } } };   // a street on the ground, in pieces
    const lay = ground ? strip : ribbon;
    /** Windows on every wall that has room, and a door in the wall nearest to a street, a hand's breadth out from the wall. */
    const front = (h, floor, eaves) => {
        const r = h.outline, N = r.length, home = HOMES.test(h.kind) && h.area < 600, shed = SMALL.test(h.kind), rows = shed ? 0 : Math.min(30, Math.max(1, Math.floor((eaves - floor + 0.4) / 3))); let door = -1, near = 60;
        for (let i = 0; i < N; i++) { const a = r[i], b = r[(i + 1) % N]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 2.2) continue; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]), o = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; for (const s of drives) { const dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((m[0] - s[0]) * dx + (m[1] - s[1]) * dz) / (dx * dx + dz * dz || 1))), X = s[0] + dx * t - m[0], Z = s[1] + dz * t - m[1], d = Math.hypot(X, Z); if (d < near && X * o[0] + Z * o[1] > 0.5 * d) { near = d; door = i; } } }
        for (let i = 0; i < N; i++) {
            const a = r[i], b = r[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1.8) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, ox = uz * 0.06, oz = -ux * 0.06;
            const pane = (c, d, w, y0, y1) => { const A = [a[0] + ux * (d - w / 2) + ox, a[1] + uz * (d - w / 2) + oz], B = [a[0] + ux * (d + w / 2) + ox, a[1] + uz * (d + w / 2) + oz]; put("windows", c, [A[0], y0, A[1]], [A[0], y1, A[1]], [B[0], y0, B[1]], [B[0], y0, B[1]], [A[0], y1, A[1]], [B[0], y1, B[1]]); };
            const n = Math.min(40, Math.max(1, Math.round(L / (home ? 3 : 3.4)))), w = Math.min(home ? 1.1 : 1.7, L / n - 0.6), mid = Math.floor(n / 2), y0 = i === door ? Math.max(ground.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), floor - 1) + 0.05 : 0; if (i === door) { const s = L * (mid + 0.5) / n, wide = shed ? Math.min(2.6, L - 0.6) : home ? 1.05 : Math.min(2.2, L - 0.5); h.door = { x: a[0] + ux * s, z: a[1] + uz * s, out: [uz, -ux], wide, floor: y0, colour: shed ? 0xdadada : DOORS[hash(h.id + "d") % DOORS.length] }; pane(h.door.colour, s, wide, y0, Math.min(y0 + 2.1, eaves - 0.1)); }
            for (let k = 0; k < rows; k++) for (let j = 0; j < n; j++) { const s = floor + 3 * k + 0.95; if ((k === 0 && i === door && j === mid) || s + 1 > eaves) continue; pane(0x33475a, L * (j + 0.5) / n, w, s, Math.min(s + 1.35, eaves - 0.15)); }
        }
    }, drives = []; if (ground) for (const q of p.roads) if (!q.foot) for (let i = 1; i < q.line.length; i++) drives.push([...q.line[i - 1], ...q.line[i]]);
    if (!ground) for (const g of p.green) flat("land", g.wood ? 0x4d6b3a : 0x7c9a58, g.ring, 0.05); if (!ground) for (const w of p.water) flat("water", 0x3f77a8, w, 0.12); if (!ground) for (const s of p.streams) ribbon("water", 0x3f77a8, s.line, s.width, 0.12);
    for (const r of p.roads) lay("roads", r.foot ? 0xb7ad9a : 0x55585e, r.line, r.width, r.foot ? 0.2 : 0.28);
    for (const h of p.houses) {
        const n = hash(h.id), wall = h.colour ?? WALLS[n % WALLS.length], roof = ROOFS[(n >>> 8) % ROOFS.length], r = h.outline, floor = h.floor || 0, low = h.low ?? 0, top = floor + h.height, eaves = floor + (h.pitched ? h.height * 0.62 : h.hip ? h.height * 0.7 : h.height), N = r.length;
        for (let i = 0; i < N; i++) { const a = r[i], b = r[(i + 1) % N]; put("buildings", wall, [a[0], low, a[1]], [a[0], eaves, a[1]], [b[0], low, b[1]], [b[0], low, b[1]], [a[0], eaves, a[1]], [b[0], eaves, b[1]]); }
        if (ground) front(h, floor, eaves);
        if (h.hip) { const q = h.hip; for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = [r[i][0], eaves, r[i][1]], b = [r[j][0], eaves, r[j][1]], c = [q[i][0], top, q[i][1]], d = [q[j][0], top, q[j][1]]; put("buildings", roof, a, c, b, b, c, d); } flat("buildings", roof, q, top); continue; }
        if (!h.pitched) { flat("buildings", h.area > 400 ? 0x8d8f92 : roof, r, eaves); continue; }
        const len = (i) => Math.hypot(r[(i + 1) % 4][0] - r[i][0], r[(i + 1) % 4][1] - r[i][1]), s = len(0) + len(2) >= len(1) + len(3) ? 0 : 1, c = [0, 1, 2, 3].map((i) => r[(i + s) % 4]), at = (v, y) => [v[0], y, v[1]], mid = (a, b) => [(a[0] + b[0]) / 2, top, (a[1] + b[1]) / 2];   // the ridge runs along the longer sides, c0-c1 and c2-c3
        const e = mid(c[0], c[3]), f = mid(c[1], c[2]), C = c.map((v) => at(v, eaves)); put("buildings", roof, C[0], e, C[1], C[1], e, f, C[2], f, C[3], C[3], f, e); put("buildings", wall, C[1], f, C[2], C[3], e, C[0]);
    }
    for (const k of Object.keys(out)) out[k] = { pos: new Float32Array(out[k].pos), col: new Float32Array(out[k].col) }; return out;
}
/** The doorway of a house: the door that is drawn, or, where none is, the middle of its longest wall. */
export function doorwayOf(h) { if (h.door) return h.door; let best = null, long = 0; h.outline.forEach((a, i) => { const b = h.outline[(i + 1) % h.outline.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > long) { long = L; best = { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, out: [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], wide: 1.05, floor: h.floor || 0 }; } }); return best; }
/** The town as OpenCities would give it. */
export function townFromMap(THREE, data, at, { ground = null } = {}) {
    const p = plan(data, at); if (ground) settle(p, ground); const group = new THREE.Group(), made = {}, L = layers(p, (r) => THREE.ShapeUtils.triangulateShape(r.map((q) => new THREE.Vector2(q[0], q[1])), []), ground);
    for (const [n, l] of Object.entries(L)) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(l.pos, 3)); const c = new THREE.Color(); for (let i = 0; i < l.col.length; i += 3) { c.setRGB(l.col[i], l.col[i + 1], l.col[i + 2], THREE.SRGBColorSpace); l.col[i] = c.r; l.col[i + 1] = c.g; l.col[i + 2] = c.b; } g.setAttribute("color", new THREE.BufferAttribute(l.col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: n === "water" ? 0.25 : 0.95 })); m.name = n; made[n] = m; group.add(m); }
    return { group, layers: made, plan: p, buildings: p.houses, credit: CREDIT, dispose() { for (const m of Object.values(made)) { m.geometry.dispose(); m.material.dispose(); } group.removeFromParent(); } };
}
