// WebGLEngine/world/roomCorners.mjs -- 2026-12-28 -- A ROOM FROM ITS CORNERS: what a phone's taps say (ui/roomTaps.mjs, room-corners.html), made into walls, floor, ceiling, doorways, windows and furniture for "My home" in Avatar Town.
//
// Keith: "Add phone corner taps". It needs no video, no recon3d and no graphics card, and gives a clean room at its true size; what it does not give is the room's own look: the colours are made up here.
// A plan is { corners: [[x, z], ...] in order round the room, height, openings: [{ wall, kind: "door" | "window", from, to (metres along the wall from its first corner), low, high }], things: [{ kind: "table" | "box", x, z (its middle), wide, deep, turn (radians), high, low (where it hangs or stands on something; else it stands on the floor), form, seat, arms (what it is, world/roomThings.mjs; or nothing) }] }.
// Metres, y up, the floor at 0. Wall i goes from corner i to corner i + 1. Pure: the bridge checks what the phone sends with checkPlan() (ai-bridge/phoneDoor.js), the town builds with roomObj(). Gate: tools/ship/roomCorners-selfcheck.mjs.
"use strict";
import { FORMS, SIDES, blocksOf, formOf } from "./roomThings.mjs";
export const CELL = 0.12, MOST = 60;   // metres of a face at most (a doorway is cut face by face, and a walker's footprint is taken from them); corners, openings and things at most
const fail = (why) => { throw new Error(why); }, len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Twice the area is what goes round it; positive when the corners go from x towards z. */
export function area(c) { let s = 0; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
/** Whether two of its walls cross, so that it is no room. */
export function crossed(c) {
    const n = c.length, on = (a, b, p) => Math.abs(side(a, b, p)) < 1e-9 && Math.min(a[0], b[0]) - 1e-9 <= p[0] && p[0] <= Math.max(a[0], b[0]) + 1e-9 && Math.min(a[1], b[1]) - 1e-9 <= p[1] && p[1] <= Math.max(a[1], b[1]) + 1e-9;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = c[i], b = c[(i + 1) % n], p = c[j], q = c[(j + 1) % n]; if (j === i + 1 || (i === 0 && j === n - 1)) { const [far, near] = j === i + 1 ? [q, a] : [p, b]; if (n > 3 && (on(a, b, far) || on(p, q, near))) return true; continue; }
        const s = side(a, b, p), t = side(a, b, q), u = side(p, q, a), v = side(p, q, b); if ((s > 0) !== (t > 0) && (u > 0) !== (v > 0)) return true; if (on(a, b, p) || on(a, b, q) || on(p, q, a) || on(p, q, b)) return true;
    } return false;
}
export function inside(c, x, z) { let on = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) { const a = c[i], b = c[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; }

/** Rooms are square and hands are not: walls that are nearly along the room's own two ways are put along them, and those that slant stay. Nothing moves farther than `most` metres, else all stays as tapped. */
export function squared(corners, most = 0.3) {
    const n = corners.length; let t = null; for (let pass = 0; pass < 3; pass++) { let c = 0, s = 0; for (let i = 0; i < n; i++) { const a = corners[i], b = corners[(i + 1) % n], q = 4 * Math.atan2(b[1] - a[1], b[0] - a[0]); if (t !== null && Math.cos(q - 4 * t) < Math.cos(40 * Math.PI / 180)) continue; c += len(a, b) * Math.cos(q); s += len(a, b) * Math.sin(q); } t = Math.atan2(s, c) / 4; }   // the second time round, a slanting wall has no say
    const C = Math.cos(t), S = Math.sin(t), p = corners.map(([x, z]) => [x * C + z * S, z * C - x * S]), out = p.map((q) => [...q]);
    for (const k of [0, 1]) {   // corners joined by walls along the other way have this number in common: their middle
        const same = p.map((_, i) => i), top = (i) => (same[i] === i ? i : (same[i] = top(same[i]))); for (let i = 0; i < n; i++) { const j = (i + 1) % n, off = Math.abs(p[i][k] - p[j][k]), long = Math.abs(p[i][1 - k] - p[j][1 - k]); if (long > off && off < Math.min(0.1 + 0.05 * long, long * Math.tan(10 * Math.PI / 180))) same[top(i)] = top(j); }
        const sum = {}; p.forEach((q, i) => { const g = sum[top(i)] ||= [0, 0]; g[0] += q[k]; g[1]++; }); out.forEach((q, i) => { q[k] = sum[top(i)][0] / sum[top(i)][1]; });
    }
    const back = out.map(([x, z]) => [x * C - z * S, z * C + x * S]); return back.every((q, i) => len(q, corners[i]) <= most && len(q, back[(i + 1) % n]) > 0.05) && !crossed(back) ? back : corners.map((q) => [...q]);
}

/** The plan as it may be used, or an error that says what is wrong. It comes from a phone: nothing of it is taken on trust, and nothing else of it is passed on. */
export function checkPlan(p) {
    if (!p || typeof p !== "object" || !Array.isArray(p.corners)) fail("that is not a room"); const num = (v, lo, hi, what) => (typeof v === "number" && v >= lo && v <= hi ? v : fail(`${what} is not right`)), list = (l, what) => (l === undefined ? [] : Array.isArray(l) && l.length <= MOST ? l : fail(`too many ${what}`));
    if (p.corners.length < 3 || p.corners.length > MOST) fail("a room has 3 corners or more, and not hundreds"); const corners = p.corners.map((c) => (Array.isArray(c) && c.length === 2 ? [num(c[0], -60, 60, "a corner"), num(c[1], -60, 60, "a corner")] : fail("a corner is not right"))), n = corners.length;
    if (corners.some((c, i) => len(c, corners[(i + 1) % n]) < 0.05)) fail("two corners are in one place"); if (crossed(corners)) fail("two walls cross"); if (Math.abs(area(corners)) < 0.5) fail("the room is smaller than a cupboard");
    const height = num(p.height, 1.2, 12, "the height"), openings = [], things = [];
    for (const o of list(p.openings, "doors and windows")) { const w = o && o.wall; if (!Number.isInteger(w) || w < 0 || w >= n || !["door", "window"].includes(o.kind)) fail("a door or window is not right"); const l = len(corners[w], corners[(w + 1) % n]), q = { wall: w, kind: o.kind, from: clamp(num(o.from, -60, 60, "a door or window"), 0, l), to: clamp(num(o.to, -60, 60, "a door or window"), 0, l), low: clamp(num(o.low, -12, 12, "a door or window"), 0, height), high: clamp(num(o.high, -12, 12, "a door or window"), 0, height) }; if (q.to - q.from >= 0.15 && q.high - q.low >= 0.15) openings.push(q); }
    for (const t of list(p.things, "things")) { if (!t || !["table", "box"].includes(t.kind)) fail("a piece of furniture is not right"); const high = Math.min(height, num(t.high, 0.05, 12, "a piece of furniture")), low = t.low === undefined ? 0 : num(t.low, 0, 12, "a piece of furniture"); if (low && low > high - 0.04) fail("a piece of furniture is not right"); things.push({ kind: t.kind, x: num(t.x, -60, 60, "a piece of furniture"), z: num(t.z, -60, 60, "a piece of furniture"), wide: num(t.wide, 0.05, 12, "a piece of furniture"), deep: num(t.deep, 0.05, 12, "a piece of furniture"), turn: num(t.turn, -7, 7, "a piece of furniture"), high, ...(low ? { low } : {}), ...(t.form === undefined ? {} : ["box", "table"].includes(t.form) || !Object.hasOwn(FORMS, t.form) ? fail("a piece of furniture is not right") : { form: t.form }), ...(t.seat === undefined ? {} : { seat: num(t.seat, 0.05, 3, "a piece of furniture") }), ...(t.arms === undefined ? {} : { arms: num(t.arms, 0, 2, "a piece of furniture") }) }); }
    return { corners, height, openings, things };
}

/** The floor in triangles, for a room of any shape: ears are cut off it one by one. corners as in the plan, going round the way that area() calls positive. */
export function ears(c) {
    const left = c.map((_, i) => i), out = []; while (left.length > 3) {
        let cut = -1, best = -1; for (let i = 0; i < left.length; i++) { const [a, b, d] = [left[(i + left.length - 1) % left.length], left[i], left[(i + 1) % left.length]].map((k) => c[k]), s = side(a, b, d); if (s < -1e-12) continue; if (left.some((k) => { const p = c[k]; return p !== a && p !== b && p !== d && side(a, b, p) >= -1e-12 && side(b, d, p) >= -1e-12 && side(d, a, p) >= -1e-12; })) continue; const fat = s / Math.max(len(a, b), len(b, d), len(d, a)) ** 2; if (fat > best) { best = fat; cut = i; } }
        if (cut < 0) fail("the floor could not be made"); out.push([left[(cut + left.length - 1) % left.length], left[cut], left[(cut + 1) % left.length]]); left.splice(cut, 1);
    } out.push([...left]); return out;
}

const WOOD = [0.63, 0.48, 0.34], WALL = [0.88, 0.86, 0.81], TOP = [0.95, 0.95, 0.93], GLASS = [0.64, 0.8, 0.92], THING = { table: [0.55, 0.38, 0.24], box: [0.5, 0.56, 0.62], sofa: [0.45, 0.52, 0.6], chair: [0.6, 0.43, 0.28], bed: [0.86, 0.85, 0.88], shelf: [0.62, 0.47, 0.32], screen: [0.12, 0.13, 0.15], lamp: [0.93, 0.86, 0.7] };
/** The faces: { positions, colors (sRGB, 0..1), lights (how light each point is, 1: as its colour), indices, parts }. The walls, the floor and the ceiling look inwards, the things outwards; a door is a hole. Darker towards the corners, for they are drawn as they are coloured. */
export function roomFaces(plan) {
    const { height, openings, things } = plan, turned = area(plan.corners) < 0, n = plan.corners.length, c = turned ? [...plan.corners].reverse() : plan.corners, positions = [], colors = [], lights = [], indices = [], parts = [], above = [];   // parts: which of the indices are which surface
    const part = (name, f) => { const from = indices.length; f(); parts.push({ name, from, to: indices.length }); };
    const point = (p, k, m) => { positions.push(...p); lights.push(m); for (const v of k) colors.push(clamp(v * m, 0, 1)); return positions.length / 3 - 1; }, near = (d) => 1 - 0.22 * Math.exp(-Math.max(0, d) / 0.22);
    const toWall = (x, z) => { let m = 1e9; for (let i = 0; i < n; i++) { const a = c[i], b = c[(i + 1) % n], l = len(a, b), t = clamp(((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l, 0, 1); m = Math.min(m, Math.hypot(a[0] + t * (b[0] - a[0]) - x, a[1] + t * (b[1] - a[1]) - z)); } return m; };
    /** A flat thing from o along a and b (unit ways; the face looks along a x b), cut at these places. what(u, v) -> colour or null for a hole; dark(u, v) -> how light. */
    const sheet = (o, a, b, us, vs, what, dark, to = indices) => { for (let i = 0; i + 1 < us.length; i++) for (let j = 0; j + 1 < vs.length; j++) { const k = what((us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2); if (!k) continue; const q = [[us[i], vs[j]], [us[i + 1], vs[j]], [us[i + 1], vs[j + 1]], [us[i], vs[j + 1]]].map(([u, v]) => point([0, 1, 2].map((m) => o[m] + u * a[m] + v * b[m]), k, dark(u, v))); to.push(q[0], q[1], q[2], q[0], q[2], q[3]); } };
    const steps = (to, more = []) => { const at = [0, to, ...more.filter((v) => v > 1e-6 && v < to - 1e-6)].sort((p, q) => p - q).filter((v, i, l) => !i || v - l[i - 1] > 1e-6), out = [0]; for (let i = 0; i + 1 < at.length; i++) { const k = Math.max(1, Math.ceil((at[i + 1] - at[i]) / CELL)); for (let j = 1; j <= k; j++) out.push(at[i] + (at[i + 1] - at[i]) * j / k); } return out; };
    for (const [a, b, d] of ears(c)) {   // floor and ceiling
        const P = [c[a], c[b], c[d]], k = Math.max(1, Math.ceil(Math.max(len(P[0], P[1]), len(P[1], P[2]), len(P[2], P[0])) / CELL)), at = (i, j) => [0, 1].map((m) => P[0][m] + (P[1][m] - P[0][m]) * i / k + (P[2][m] - P[0][m]) * j / k), F = [], T = [];
        for (let i = 0; i <= k; i++) { F.push([]); T.push([]); for (let j = 0; j <= k - i; j++) { const [x, z] = at(i, j), m = near(toWall(x, z)), grain = 1 + 0.05 * Math.sin(41 * Math.floor(x / 0.18)); F[i].push(point([x, 0, z], WOOD, m * grain)); T[i].push(point([x, height, z], TOP, m)); } }
        for (let i = 0; i < k; i++) for (let j = 0; j < k - i; j++) { indices.push(F[i][j], F[i][j + 1], F[i + 1][j]); above.push(T[i][j], T[i + 1][j], T[i][j + 1]); if (j < k - i - 1) { indices.push(F[i + 1][j], F[i][j + 1], F[i + 1][j + 1]); above.push(T[i + 1][j], T[i + 1][j + 1], T[i][j + 1]); } }
    } parts.push({ name: "floor", from: 0, to: indices.length }); part("ceiling", () => { for (const v of above) indices.push(v); });
    for (let i = 0; i < n; i++) {
        const a = c[i], b = c[(i + 1) % n], l = len(a, b), way = [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l], w = turned ? (2 * n - 2 - i) % n : i, mine = openings.filter((o) => o.wall === w).map((o) => (turned ? { ...o, from: l - o.to, to: l - o.from } : o)), lit = 0.9 + 0.1 * Math.abs(way[0]);
        part("wall " + w, () => sheet([a[0], 0, a[1]], way, [0, 1, 0], steps(l, mine.flatMap((o) => [o.from, o.to])), steps(height, mine.flatMap((o) => [o.low, o.high])), (u, y) => { const o = mine.filter((q) => u > q.from && u < q.to && y > q.low && y < q.high); return o.some((q) => q.kind === "door") ? null : o.length ? GLASS : WALL; }, (u, y) => lit * near(Math.min(y, height - y, u, l - u))));
    }
    const block = (t, [x0, x1, y0, y1, z0, z1], k, bin) => {   // in the thing's own ways, its middle at 0 0
        const C = Math.cos(t.turn), S = Math.sin(t.turn), X = [C, 0, S], Z = [-S, 0, C], Y = [0, 1, 0], no = (v) => v.map((q) => -q), at = (x, y, z) => [t.x + x * C - z * S, y, t.z + x * S + z * C], dx = steps(x1 - x0), dy = steps(y1 - y0), dz = steps(z1 - z0), all = () => k;
        sheet(at(x0, y1, z0), Z, X, dz, dx, all, () => 1.08, bin.top); if (y0 > 0.01) sheet(at(x0, y0, z0), X, Z, dx, dz, all, () => 0.6, bin.under);
        const low = (u, v) => 0.86 * near(y0 + v); sheet(at(x0, y0, z1), X, Y, dx, dy, all, low, bin.front); sheet(at(x1, y0, z0), no(X), Y, dx, dy, all, low, bin.back); sheet(at(x1, y0, z1), no(Z), Y, dz, dy, all, (u, v) => 0.92 * low(u, v), bin.right); sheet(at(x0, y0, z0), Z, Y, dz, dy, all, (u, v) => 0.92 * low(u, v), bin.left);
    };
    const rest = []; things.forEach((t, i) => { const bin = { under: rest }; for (const s of SIDES) bin[s] = []; for (const b of blocksOf(t)) block(t, b, THING[formOf(t)], bin); for (const s of SIDES) if (bin[s].length) part(`thing ${i} ${s}`, () => { for (const v of bin[s]) indices.push(v); }); });
    part("things", () => { for (const v of rest) indices.push(v); });   // what nobody sees: their undersides
    return { positions, colors, lights, indices, parts };
}
/** The same as a Wavefront OBJ with its colours, as world/roomScan.mjs reads it: so it is kept, shared, downloaded and flown in like any scan. */
export function roomObj(plan) {
    const f = roomFaces(plan), out = ["# a room from its corners, SweK Avatar Town", planWords(plan)], v = (x) => String(Math.round(x * 1e4) / 1e4); for (let i = 0; i < f.positions.length; i += 3) out.push(`v ${v(f.positions[i])} ${v(f.positions[i + 1])} ${v(f.positions[i + 2])} ${v(f.colors[i])} ${v(f.colors[i + 1])} ${v(f.colors[i + 2])}`);
    for (let i = 0; i < f.indices.length; i += 3) out.push(`f ${f.indices[i] + 1} ${f.indices[i + 1] + 1} ${f.indices[i + 2] + 1}`); return out.join("\n") + "\n";
}
/** 2026-12-28 -- the plan goes along in the file, as a remark that no other reader of OBJ minds: so a kept room still knows its doors (world/roomJoin.mjs) and its walls (world/roomPaint.mjs). And out again, or null. */
export const planWords = (plan) => "# plan " + JSON.stringify(plan);
export function planOfObj(text) { const m = /^# plan (\{.*\})\r?$/m.exec(text.slice(0, 200000)); if (!m) return null; try { return checkPlan(JSON.parse(m[1])); } catch (e) { return null; } }
