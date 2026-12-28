// WebGLEngine/world/roomHeadset.mjs -- 2026-12-28 -- A ROOM FROM A HEADSET'S OWN SCAN (Meta Quest, "Space Setup"), for "My home" in Avatar Town: what its browser tells a page, made into a plan and a mesh. Keith: "Add Quest room scan".
//
// A Quest knows your room as flat things with names (WebXR plane detection: wall, floor, ceiling, door, window, desk, couch, other) and, on newer ones, as meshes: boxes round the furniture and one "global mesh" of all it saw.
// planOf() makes of the flat things the same plan as the taps do (world/roomCorners.mjs): the walls are followed round from end to end, so that a room of any shape comes out though each of them is told by itself.
// meshObj() makes of the global mesh a thing to draw: its shape is real, its colours are made up. pack() and unpack() carry both from the headset to the computer (ai-bridge/phoneDoor.js).
// flat: [{ label, up: whether it lies flat, points: [[x, y, z], ...] }], solid: [{ label, positions, indices }], all in one frame of metres with y up; eye: [x, y, z]. Pure. Gate: tools/ship/roomHeadset-selfcheck.mjs. NOT TRIED with a headset.
"use strict";
import { area, checkPlan, crossed, inside, roomFaces, squared } from "./roomCorners.mjs";
export const MOST = Object.freeze({ points: 500000, faces: 1000000, bytes: 24 * 1024 * 1024 }), JOIN = 0.6;   // metres between the ends of two walls that still meet
const fail = (why) => { throw new Error(why); }, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), word = (l) => String(l || "").toLowerCase().trim();
const TABLES = /^(desk|table)$/, NOT_THINGS = /^(wall|floor|ceiling|door|window|global mesh|invisible wall|inner wall.*|opening|wall art)$/;

/** The smallest upright box round points from above: { x, z, wide, deep, turn }. */
export function boxRound(pts) {
    const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 1e-12) h.pop(); h.push(p); } h.pop(); return h; }, hull = [...half(s), ...half([...s].reverse())]; let best = null;
    for (let i = 0; i < hull.length; i++) { const a = hull[i], b = hull[(i + 1) % hull.length], l = far(a, b); if (l < 1e-4) continue; const c = (b[0] - a[0]) / l, n = (b[1] - a[1]) / l, u = hull.map((p) => p[0] * c + p[1] * n), v = hull.map((p) => p[1] * c - p[0] * n), [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)], size = (u1 - u0) * (v1 - v0); if (!best || size < best.size - 1e-9) { const m = (u0 + u1) / 2, k = (v0 + v1) / 2; best = { size, x: m * c - k * n, z: m * n + k * c, wide: u1 - u0, deep: v1 - v0, turn: Math.atan2(n, c) }; } } return best;
}
/** Walls, each a line from above with two ends, followed from end to end. Gives the corners of every way round that closes. */
function rounds(walls) {
    const out = []; for (let first = 0; first < walls.length; first++) {
        const used = new Set([first]), path = [walls[first]]; for (;;) {
            const end = path.at(-1)[1]; let best = null; walls.forEach((w, i) => { if (used.has(i)) return; for (const [a, b] of [[w[0], w[1]], [w[1], w[0]]]) { const d = far(end, a); if (d < JOIN && (!best || d < best.d)) best = { d, i, w: [a, b] }; } });
            const home = path.length > 2 ? far(end, path[0][0]) : Infinity; if (home < JOIN && (!best || home <= best.d)) { out.push(path); break; } if (!best) break; used.add(best.i); path.push(best.w);
        }
    }
    return out.map((path) => path.flatMap((a, i) => {   // the corner is where the two walls would meet
        const b = path[(i + 1) % path.length], p = a[1], q = b[0], u = [a[1][0] - a[0][0], a[1][1] - a[0][1]], v = [b[1][0] - b[0][0], b[1][1] - b[0][1]], det = u[0] * v[1] - u[1] * v[0], l = Math.hypot(...u) * Math.hypot(...v); if (Math.abs(det) > 0.17 * l) { const t = ((b[0][0] - a[0][0]) * v[1] - (b[0][1] - a[0][1]) * v[0]) / det, c = [a[0][0] + t * u[0], a[0][1] + t * u[1]]; if (far(c, p) < JOIN && far(c, q) < JOIN) return [c]; } return far(p, q) < 0.08 ? [[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]] : [p, q];
    }));
}
/** Corners without the ones that say nothing: two in one place, or one on the way between two others. */
function plain(c) { let out = c.filter((p, i) => far(p, c[(i + 1) % c.length]) > 0.05); out = out.filter((p, i) => { const a = out[(i + out.length - 1) % out.length], b = out[(i + 1) % out.length]; return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 0.03 * far(a, b); }); return out; }

/** Which way round the faces of a mesh are: 1 when they look into the room, -1 when out of it, by its floor and its ceiling; and its lowest and highest, the specks left out. */
export function facing({ positions: P, indices }) {
    const ys = [], n = P.length / 3; for (let i = 0; i < n; i++) ys.push(P[3 * i + 1]); ys.sort((a, b) => a - b); const y0 = ys[Math.floor(0.01 * n)], y1 = ys[Math.floor(0.99 * n)], tall = Math.max(0.5, y1 - y0); let up = 0;
    for (let i = 0; i < indices.length; i += 3) { const [a, b, c] = [3 * indices[i], 3 * indices[i + 1], 3 * indices[i + 2]], m = (P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2]), y = (P[a + 1] + P[b + 1] + P[c + 1]) / 3; if (y < y0 + 0.15 * tall) up += m; if (y > y1 - 0.1 * tall) up -= m; } return { way: up < 0 ? -1 : 1, y0, y1 };
}
/** 2026-12-28 -- the room for the fly that lives on its real walls (ui/roomFlyHere.mjs): { soup, base (how high its floor is), height, plan or null, real: whether it is the headset's own mesh }. */
export function hereOf(flat, solid, eye) {
    const mesh = wholeOf(solid); let plan = null, base = 0; try { plan = planOf(flat, solid, eye); base = plan.base; } catch (e) { if (!mesh) throw e; } if (!mesh) return { ...roomSoup(plan), base, height: plan.height, plan, real: false };
    const f = facing(mesh), P = Float32Array.from(mesh.positions); if (!plan) base = f.y0; for (let i = 1; i < P.length; i += 3) P[i] -= base; const I = Uint32Array.from(mesh.indices); if (f.way < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; return { soup: { positions: P, indices: I }, base, height: plan ? plan.height : f.y1 - base, plan, real: true };
}
const roomSoup = (plan) => { const f = roomFaces(plan); return { soup: { positions: Float32Array.from(f.positions), indices: Uint32Array.from(f.indices) } }; };

/** The plan of the room that `eye` is in. base, which is not told to anybody else: how high its floor is. */
export function planOf(flat, solid, eye) {
    const from = (p) => p.points.map((q) => [q[0], q[2]]), high = (p) => p.points.reduce((s, q) => s + q[1], 0) / p.points.length, here = [eye[0], eye[2]], good = flat.filter((p) => p.points.length > 2 && p.points.every((q) => q.every(Number.isFinite))), lying = good.filter((p) => p.up);
    const floors = lying.filter((p) => word(p.label) === "floor"), around = floors.filter((p) => inside(from(p), ...here)), low = [...lying].filter((p) => !p.label).sort((a, b) => high(a) - high(b)), floor = around.sort((a, b) => Math.abs(eye[1] - 1.5 - high(a)) - Math.abs(eye[1] - 1.5 - high(b)))[0] || floors[0] || low[0] || null;
    const upright = good.filter((p) => !p.up && (word(p.label) === "wall" || (!p.label && Math.max(...p.points.map((q) => q[1])) - Math.min(...p.points.map((q) => q[1])) > 1.5))), base = floor ? high(floor) : upright.length ? Math.min(...upright.flatMap((p) => p.points.map((q) => q[1]))) : fail("the headset told of no room: go through Space Setup in its settings first");
    const seen = upright.map((p) => { const c = from(p); let best = [c[0], c[0]]; for (const a of c) for (const b of c) if (far(a, b) > far(...best)) best = [a, b]; return best; }).filter((w) => far(...w) > 0.1), ways = rounds(seen).map(plain).filter((c) => c.length > 2 && !crossed(c) && inside(c, ...here)).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));   // its tops and bottoms may differ a little: the longest way across it from above is its length
    const corners = ways[0] || (floor && plain(from(floor))); if (!corners || corners.length < 3 || crossed(corners) || Math.abs(area(corners)) < 0.5) fail("the walls the headset knows do not go round a room: go through Space Setup again"); const C = squared(corners, 0.12);   // a headset has measured them: less is made straight than after a hand
   
    const over = lying.filter((p) => word(p.label) === "ceiling" && high(p) > base + 1.2).sort((a, b) => Number(inside(from(b), ...here)) - Number(inside(from(a), ...here)))[0], tops = upright.map((p) => Math.max(...p.points.map((q) => q[1])) - base).filter((v) => v > 1.2).sort((a, b) => a - b), height = clamp(over ? high(over) - base : tops.length ? tops[tops.length >> 1] : 2.4, 1.2, 12);
    const openings = []; for (const p of good) { const kind = word(p.label); if (p.up || (kind !== "door" && kind !== "window")) continue; const c = from(p), m = c.reduce((s, q) => [s[0] + q[0] / c.length, s[1] + q[1] / c.length], [0, 0]); let best = null;
        C.forEach((a, i) => { const b = C[(i + 1) % C.length], l = far(a, b), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], at = (q) => (q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1], off = Math.abs((m[0] - a[0]) * u[1] - (m[1] - a[1]) * u[0]), v = c.map(at), long = Math.max(...v) - Math.min(...v), wide = Math.max(...c.flatMap((q) => c.map((r) => far(q, r)))); if (off < 0.4 && at(m) > -0.1 && at(m) < l + 0.1 && long > 0.8 * wide && (!best || off < best.off)) best = { off, wall: i, from: clamp(Math.min(...v), 0, l), to: clamp(Math.max(...v), 0, l) }; });
        const ys = p.points.map((q) => q[1] - base), y0 = clamp(Math.min(...ys), 0, height), y1 = clamp(Math.max(...ys), 0, height); if (best && best.to - best.from > 0.15 && y1 - y0 > 0.15) openings.push({ wall: best.wall, kind, from: best.from, to: best.to, low: kind === "door" && y0 < 0.3 ? 0 : y0, high: y1 }); }
    const things = [], put = (label, pts, y0, y1) => { if (NOT_THINGS.test(word(label)) || pts.length < 3) return; const b = boxRound(pts); if (!b || !inside(C, b.x, b.z) || y1 - y0 < 0.05 || things.some((t) => { const c = Math.cos(t.turn), s = Math.sin(t.turn), x = b.x - t.x, z = b.z - t.z; return Math.abs(x * c + z * s) < t.wide / 2 && Math.abs(z * c - x * s) < t.deep / 2 && Math.abs((t.low || 0) + t.high - y0 - y1) < 0.5; })) return; const low = y0 < 0.25 ? 0 : clamp(y0, 0, height - 0.05); things.push({ kind: TABLES.test(word(label)) ? "table" : "box", x: b.x, z: b.z, wide: clamp(b.wide, 0.05, 12), deep: clamp(b.deep, 0.05, 12), turn: b.turn, high: clamp(y1, low + 0.05, height), ...(low ? { low } : {}) }); };
    for (const m of solid) { const pts = [], ys = []; if (!m.label) continue; for (let i = 0; i + 2 < m.positions.length; i += 3) { pts.push([m.positions[i], m.positions[i + 2]]); ys.push(m.positions[i + 1] - base); } if (ys.length < 20000) put(m.label, pts, Math.min(...ys), Math.max(...ys)); }
    for (const p of lying) if (p !== floor && p.label) { const y = high(p) - base; if (y > 0.1 && y < height - 0.1) put(p.label, from(p), 0, y); }
    return Object.defineProperty(checkPlan({ corners: C, height, openings: openings.slice(0, 60), things: things.slice(0, 60) }), "base", { value: base });
}

/** All that the headset saw, as one mesh, or null: the global mesh, or what has no name. */
export function wholeOf(solid) {
    const parts = solid.filter((m) => /^(global mesh)?$/.test(word(m.label)) && m.indices.length >= 300); let n = 0, k = 0; for (const m of parts) { n += m.positions.length; k += m.indices.length; } if (!k || n / 3 > MOST.points || k / 3 > MOST.faces) return null; const positions = new Float32Array(n), indices = new Uint32Array(k); let a = 0, b = 0; for (const m of parts) { positions.set(m.positions, a); for (const i of m.indices) indices[b++] = i + a / 3; a += m.positions.length; } return { positions, indices };
}
/** One lump of bytes: four that say how long the words are, the plan as words, then the points and the faces. */
export function pack(plan, mesh) { const t = new TextEncoder().encode(JSON.stringify({ plan, points: mesh ? mesh.positions.length / 3 : 0, faces: mesh ? mesh.indices.length / 3 : 0 })), pad = (4 - t.length % 4) % 4, out = new Uint8Array(4 + t.length + pad + (mesh ? mesh.positions.byteLength + mesh.indices.byteLength : 0)); new DataView(out.buffer).setUint32(0, t.length + pad, true); out.set(t, 4); out.fill(32, 4 + t.length, 4 + t.length + pad); if (mesh) { let at = 4 + t.length + pad; for (const a of [mesh.positions, mesh.indices]) { out.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), at); at += a.byteLength; } } return out; }
/** What came of it, checked, or an error: { plan, mesh }. bytes: a Uint8Array from anywhere. */
export function unpack(bytes) {
    const b = Uint8Array.from(bytes), n = b.length >= 4 ? new DataView(b.buffer).getUint32(0, true) : 0; if (!n || n % 4 || n > 65536 || 4 + n > b.length) fail("that is not a room"); let head; try { head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))); } catch (e) { fail("that is not a room"); } const plan = checkPlan(head && head.plan), { points, faces } = head; if (!points && !faces) return { plan, mesh: null };
    if (!Number.isInteger(points) || !Number.isInteger(faces) || points < 3 || faces < 1 || points > MOST.points || faces > MOST.faces || b.length !== 4 + n + 12 * points + 12 * faces) fail("the mesh did not all arrive"); const positions = new Float32Array(b.buffer, 4 + n, 3 * points), indices = new Uint32Array(b.buffer, 4 + n + 12 * points, 3 * faces); for (const v of positions) if (!(Math.abs(v) < 100)) fail("a point of the mesh is not right"); for (const i of indices) if (i >= points) fail("a face of the mesh is not right"); return { plan, mesh: { positions, indices } };
}

/** The mesh as an OBJ with colours: made up, from which way it looks and where it is, so that its shape can be seen. It is turned inside out first if it looks out of the room, for nobody says which way round its faces are. */
export function meshObj({ positions: P, indices }) {
    const n = P.length / 3, N = new Float32Array(P.length), { way: s, y0, y1 } = facing({ positions: P, indices }), tall = Math.max(0.5, y1 - y0);
    for (let i = 0; i < indices.length; i += 3) { const [a, b, c] = [3 * indices[i], 3 * indices[i + 1], 3 * indices[i + 2]], u = [0, 1, 2].map((k) => P[b + k] - P[a + k]), v = [0, 1, 2].map((k) => P[c + k] - P[a + k]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [a, b, c]) for (let k = 0; k < 3; k++) N[q + k] += m[k]; }
    const out = ["# a room as a headset saw it, SweK Avatar Town"], r = (v) => String(Math.round(v * 1e4) / 1e4); for (let i = 0; i < n; i++) { const l = Math.hypot(N[3 * i], N[3 * i + 1], N[3 * i + 2]) || 1, [x, y, z] = [0, 1, 2].map((k) => s * N[3 * i + k] / l), h = (P[3 * i + 1] - y0) / tall, base = y > 0.7 && h < 0.06 ? [0.63, 0.48, 0.34] : y > 0.7 ? [0.55, 0.62, 0.68] : y < -0.7 && h > 0.85 ? [0.95, 0.95, 0.93] : [0.88, 0.86, 0.81], light = clamp(0.8 + 0.14 * y + 0.09 * x + 0.05 * z, 0.5, 1.05); out.push(`v ${r(P[3 * i])} ${r(P[3 * i + 1])} ${r(P[3 * i + 2])} ${base.map((c) => r(clamp(c * light, 0, 1))).join(" ")}`); }
    for (let i = 0; i < indices.length; i += 3) out.push(s > 0 ? `f ${indices[i] + 1} ${indices[i + 1] + 1} ${indices[i + 2] + 1}` : `f ${indices[i] + 1} ${indices[i + 2] + 1} ${indices[i + 1] + 1}`); return out.join("\n") + "\n";
}
