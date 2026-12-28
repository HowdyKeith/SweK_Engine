// WebGLEngine/world/roomScan.mjs -- 2026-12-27 -- A SCANNED ROOM, FOR "MY HOME" IN AVATAR TOWN: reading the files, standing the room upright, and making it fit. No picture and no network in here.
//
// A scan of Gaussian splats also has splats: { scales (3n, in the file's units), quats (4n, w x y z), alphas (n, 0..1) }.
// A scan is { positions: Float32Array(3n), colors: Float32Array(3n) in 0..1 as the file says them (sRGB) or null, indices: Uint32Array or null (null: dots, not a surface) }.
// recon3d (github.com/jashshah999/recon3d, MIT) writes scene.obj, scene.ply and scene.splat in its first camera's frame: y DOWN, z ahead, and tilted as far as the phone was. level() turns that
// over, finds the floor, stands it flat at y = 0, squares the walls to the axes and puts the middle of the room at the middle. Gate: tools/ship/townRoom-selfcheck.mjs.
"use strict";

export const MOST = 3e6;   // vertices: more than this is more than a room, and more than the town should draw
const SH0 = 0.28209479177387814, clamp01 = (v) => (v > 1 ? 1 : v > 0 ? v : 0);   // and 0 for what is not a number
const fail = (why) => { throw new Error(why); };

function done(pos, col, idx) {
    const n = pos.length / 3; if (!n) fail("there are no points in this file"); if (n > MOST) fail(`this file has ${n} points; the most is ${MOST}`);
    for (let i = 0; i < pos.length; i++) if (!Number.isFinite(Math.fround(pos[i]))) fail("a point in this file is not a number");
    if (idx) for (let i = 0; i < idx.length; i++) if (!(idx[i] >= 0 && idx[i] < n)) fail("a face in this file names a point that is not there");
    return { positions: Float32Array.from(pos), colors: col && col.length === pos.length ? Float32Array.from(col) : null, indices: idx && idx.length ? Uint32Array.from(idx) : null };
}

/** Wavefront OBJ: v x y z [r g b] (Open3D writes the colours so), f with any number of corners. Textures and materials are not read. */
export function parseObj(text) {
    const pos = [], col = [], idx = []; let coloured = true;
    for (const line of text.split("\n")) {
        const p = line.trim().split(/\s+/);
        if (p[0] === "v") { pos.push(+p[1], +p[2], +p[3]); if (p.length >= 7) col.push(clamp01(+p[4]), clamp01(+p[5]), clamp01(+p[6])); else coloured = false; }
        else if (p[0] === "f") { const c = p.slice(1).map((s) => { const i = parseInt(s, 10); return i < 0 ? pos.length / 3 + i : i - 1; }); for (let k = 2; k < c.length; k++) idx.push(c[0], c[k - 1], c[k]); }
    }
    return done(pos, coloured ? col : null, idx);
}

const TYPES = { char: ["getInt8", 1], int8: ["getInt8", 1], uchar: ["getUint8", 1], uint8: ["getUint8", 1], short: ["getInt16", 2], int16: ["getInt16", 2], ushort: ["getUint16", 2], uint16: ["getUint16", 2], int: ["getInt32", 4], int32: ["getInt32", 4], uint: ["getUint32", 4], uint32: ["getUint32", 4], float: ["getFloat32", 4], float32: ["getFloat32", 4], double: ["getFloat64", 8], float64: ["getFloat64", 8] };
/** PLY, ascii or binary little-endian: a mesh, a cloud of points, or Gaussian splats (their base colour is kept, and they are shown as dots). */
export function parsePly(buffer) {
    const bytes = new Uint8Array(buffer), head = new TextDecoder("latin1").decode(bytes.subarray(0, 65536)), end = head.indexOf("end_header"); if (!head.startsWith("ply") || end < 0) fail("this is not a PLY file");
    const format = (head.match(/format\s+(\S+)/) || [])[1]; if (format !== "ascii" && format !== "binary_little_endian") fail("this PLY is " + format + "; only ascii and binary_little_endian are read");
    const elements = []; for (const line of head.slice(0, end).split("\n")) {
        const p = line.trim().split(/\s+/);
        if (p[0] === "element") elements.push({ name: p[1], count: +p[2], props: [] });
        else if (p[0] === "property" && elements.length) { const list = p[1] === "list", pr = list ? { list: true, count: p[2], type: p[3], name: p[4] } : { type: p[1], name: p[2] }; if (!TYPES[pr.type] || (list && !TYPES[pr.count])) fail("this PLY has a kind of number that is not known"); elements[elements.length - 1].props.push(pr); }
    }
    let at = head.indexOf("\n", end) + 1, read;
    if (format === "ascii") { const words = new TextDecoder().decode(bytes.subarray(at)).split(/\s+/).filter(Boolean); let w = 0; read = () => (w < words.length ? +words[w++] : fail("this PLY stops too soon")); }
    else { const view = new DataView(buffer); read = (type) => { const [get, size] = TYPES[type]; if (at + size > view.byteLength) fail("this PLY stops too soon"); const v = view[get](at, true); at += size; return v; }; }
    const pos = [], col = [], idx = [], scales = [], quats = [], alphas = []; let coloured = false;
    for (const el of elements) {
        if (el.count > 4 * MOST) fail("this PLY says it has more than a room's worth of " + el.name);
        const names = el.props.map((p) => p.name), splat = names.includes("f_dc_0"), rgb = names.includes("red");
        for (let i = 0; i < el.count; i++) {
            const row = {}; for (const p of el.props) { if (!p.list) { row[p.name] = read(p.type); continue; } const n = read(p.count), a = []; for (let k = 0; k < n; k++) a.push(read(p.type)); row[p.name] = a; }
            if (el.name === "vertex") {
                pos.push(row.x, row.y, row.z);
                if (splat) { coloured = true; col.push(clamp01(0.5 + SH0 * row.f_dc_0), clamp01(0.5 + SH0 * row.f_dc_1), clamp01(0.5 + SH0 * row.f_dc_2)); if (names.includes("scale_0") && names.includes("rot_0")) { scales.push(Math.exp(row.scale_0), Math.exp(row.scale_1), Math.exp(row.scale_2)); quats.push(row.rot_0, row.rot_1, row.rot_2, row.rot_3); alphas.push(1 / (1 + Math.exp(-(row.opacity ?? 9)))); } }
                else if (rgb) { coloured = true; const k = /float|double/.test(el.props[names.indexOf("red")].type) ? 1 : 255; col.push(clamp01(row.red / k), clamp01(row.green / k), clamp01(row.blue / k)); }
            } else if (el.name === "face") { const c = row.vertex_indices || row.vertex_index || []; for (let k = 2; k < c.length; k++) idx.push(c[0], c[k - 1], c[k]); }
        }
    }
    return withSplats(done(pos, coloured ? col : null, idx), scales, quats, alphas);
}
/** A dot whose size, turn or strength is not a number is left there without one: no size, not turned, not to be seen. One bad dot among a million is no reason to refuse a scan, and must not spoil the sorting of the rest. */
function withSplats(scan, scales, quats, alphas) {
    if (!alphas.length || alphas.length !== scan.positions.length / 3) return scan; const s = { scales: Float32Array.from(scales), quats: Float32Array.from(quats), alphas: Float32Array.from(alphas) };
    for (let i = 0; i < s.scales.length; i++) if (!Number.isFinite(s.scales[i])) s.scales[i] = 0; for (let i = 0; i < s.alphas.length; i++) { if (!Number.isFinite(s.alphas[i])) s.alphas[i] = 0; if (![0, 1, 2, 3].every((k) => Number.isFinite(s.quats[4 * i + k]))) s.quats.set([1, 0, 0, 0], 4 * i); } scan.splats = s; return scan;
}

/** The .splat of the web viewers: 32 bytes each, position (3 floats), size (3 floats), colour (4 bytes), turn (4 bytes). Shown as dots; the nearly clear ones are left out. */
export function parseSplat(buffer) {
    if (!buffer.byteLength || buffer.byteLength % 32) fail("this is not a .splat file"); const view = new DataView(buffer), pos = [], col = [], scales = [], quats = [], alphas = [];
    for (let at = 0; at < buffer.byteLength; at += 32) { if (view.getUint8(at + 27) < 40) continue; for (let k = 0; k < 3; k++) { pos.push(view.getFloat32(at + 4 * k, true)); col.push(view.getUint8(at + 24 + k) / 255); scales.push(view.getFloat32(at + 12 + 4 * k, true)); } for (let k = 0; k < 4; k++) quats.push((view.getUint8(at + 28 + k) - 128) / 128); alphas.push(view.getUint8(at + 27) / 255); }
    return withSplats(done(pos, col, null), scales, quats, alphas);
}

// ---- standing it upright
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function sample(positions, most) { const n = positions.length / 3, step = Math.max(1, n / most), out = []; for (let f = 0; f < n; f += step) { const i = 3 * Math.floor(f); out.push([positions[i], positions[i + 1], positions[i + 2]]); } return out; }
const quantile = (sorted, q) => sorted[Math.max(0, Math.min(sorted.length - 1, Math.round(q * (sorted.length - 1))))];
/** The box of what is there, with the far-off specks of a scan left out of it. */
export function box(positions, q = 0.005) {
    const s = sample(positions, 20000), min = [], max = []; for (let k = 0; k < 3; k++) { const v = s.map((p) => p[k]).sort((a, b) => a - b); min.push(quantile(v, q)); max.push(quantile(v, 1 - q)); }
    return { min, max, size: max.map((v, k) => v - min[k]) };
}
/** The floor: the flat, nearly level thing with much on it and little under it. Returns { up, d } (dot(up, p) = d on the floor) or null. Takes the same samples every time. */
export function findFloor(positions, tilt = 50) {
    const s = sample(positions, 3000); if (s.length < 3) return null; const size = box(positions).size, near = Math.max(0.01, 0.012 * Math.hypot(...size)), least = Math.cos(tilt * Math.PI / 180); let seed = 1, best = null;
    const rand = () => { seed = (seed * 48271) % 2147483647; return seed % s.length; };
    for (let t = 0; t < 700; t++) {
        const a = s[rand()], up = unit(cross(sub(s[rand()], a), sub(s[rand()], a))); if (up[1] < 0) { up[0] = -up[0]; up[1] = -up[1]; up[2] = -up[2]; } if (up[1] < least) continue;
        const d = dot(up, a); let on = 0, under = 0; for (const p of s) { const h = dot(up, p) - d; if (Math.abs(h) < near) on++; else if (h < 0) under++; }
        const score = on - 2 * under; if (!best || score > best.score) best = { up, d, score, on, share: on / s.length };
    }
    if (!best || best.share < 0.04) return null;
    for (let pass = 0; pass < 2; pass++) {   // the plane through all that lies on it: y = a x + b z + c, least squares
        const m = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; for (const p of s) { if (Math.abs(dot(best.up, p) - best.d) >= near) continue; const r = [p[0], p[2], 1]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) m[i][j] += r[i] * r[j]; m[i][3] += r[i] * p[1]; } }
        for (let i = 0; i < 3; i++) { if (Math.abs(m[i][i]) < 1e-9) return best; for (let k = 0; k < 3; k++) { if (k === i) continue; const f = m[k][i] / m[i][i]; for (let j = i; j < 4; j++) m[k][j] -= f * m[i][j]; } }
        const [a, b, c] = m.map((row, i) => row[3] / row[i]), l = Math.hypot(a, 1, b); best.up = [-a / l, 1 / l, -b / l]; best.d = c / l;
    }
    return best;
}
function mapPoints(positions, f) { const out = new Float32Array(positions.length); for (let i = 0; i < positions.length; i += 3) { const p = f(positions[i], positions[i + 1], positions[i + 2]); out[i] = p[0]; out[i + 1] = p[1]; out[i + 2] = p[2]; } return out; }
/** The turn that carries `from` (a unit vector) on to +y, applied to a point. */
function upright(from) {
    const axis = [-from[2], 0, from[0]], s = Math.hypot(axis[0], axis[2]), c = from[1]; if (s < 1e-6) return (x, y, z) => [x, y, z]; const k = [axis[0] / s, 0, axis[2] / s];
    return (x, y, z) => { const v = [x, y, z], kv = cross(k, v), kk = dot(k, v) * (1 - c); return [x * c + kv[0] * s + k[0] * kk, y * c + kv[1] * s, z * c + kv[2] * s + k[2] * kk]; };
}
/** How far, in radians, the walls are from square with the axes, from the way the upright faces look. 0 when there are no faces to ask. */
export function wallTurn(positions, indices) {
    if (!indices) return 0; let cx = 0, sx = 0, all = 0; const step = 3 * Math.max(1, Math.floor(indices.length / 3 / 40000));
    for (let i = 0; i + 2 < indices.length; i += step) {
        const [a, b, c] = [0, 1, 2].map((k) => { const j = 3 * indices[i + k]; return [positions[j], positions[j + 1], positions[j + 2]]; }), n = cross(sub(b, a), sub(c, a)), area = Math.hypot(...n); if (!area || Math.abs(n[1]) > 0.3 * area) continue;
        const four = 4 * Math.atan2(n[2], n[0]); cx += area * Math.cos(four); sx += area * Math.sin(four); all += area;
    }
    return all && Math.hypot(cx, sx) > 0.1 * all ? Math.atan2(sx, cx) / 4 : 0;
}
/** A new scan, standing: y up, floor at 0, walls along x and z, middle at 0 0. flip: the file is y-down (recon3d's are). found says whether a floor was found; size is wide, tall and deep.
 *  seat: the same said shortly, for a scan that stood upright: turned by so many degrees about y, then shifted by -x -z (world/roomJoin.mjs).
 *  turned is the turn that was made, a 3 x 3 matrix by rows: splats need it, for they have a way they face. */
export function level(scan, { flip = false, seat = null } = {}) {
    let p = Float32Array.from(scan.positions), axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const turnAll = (f) => { p = mapPoints(p, f); axes = axes.map((a) => f(...a)); };
    if (flip) turnAll((x, y, z) => [x, -y, -z]);
    if (seat) {   // 2026-12-28 -- a room whose plan is known (world/roomJoin.mjs's seatOf): nothing about it is guessed
        const c = Math.cos(seat.turn * Math.PI / 180), s = Math.sin(seat.turn * Math.PI / 180); turnAll((x, y, z) => [x * c + z * s, y, z * c - x * s]); p = mapPoints(p, (x, y, z) => [x - seat.x, y, z - seat.z]); const b = box(p); return { positions: p, colors: scan.colors, indices: scan.indices, splats: scan.splats, turned: [0, 1, 2].map((r) => axes.map((a) => a[r])), found: true, seat, size: [b.size[0], Math.max(0, b.max[1]), b.size[2]] };
    }
    const floor = findFloor(p); if (floor) turnAll(upright(floor.up));
    const t = wallTurn(p, scan.indices); if (t) { const c = Math.cos(t), s = Math.sin(t); turnAll((x, y, z) => [x * c + z * s, y, z * c - x * s]); }
    let b = box(p); const base = floor ? findFloorHeight(p, b) : b.min[1], mx = (b.min[0] + b.max[0]) / 2, mz = (b.min[2] + b.max[2]) / 2;
    p = mapPoints(p, (x, y, z) => [x - mx, y - base, z - mz]); b = box(p);
    return { positions: p, colors: scan.colors, indices: scan.indices, splats: scan.splats, turned: [0, 1, 2].map((r) => axes.map((a) => a[r])), found: !!floor, seat: { turn: Math.atan2(axes[2][0], axes[0][0]) * 180 / Math.PI, x: mx, z: mz }, size: [b.size[0], Math.max(0, b.max[1]), b.size[2]] };
}
/** The height of the floor once it is level: where most of the lowest points are. */
function findFloorHeight(p, b) {
    const s = sample(p, 20000), bin = Math.max(0.005, b.size[1] / 200), count = new Map(); for (const q of s) { if (q[1] > b.min[1] + 0.35 * b.size[1]) continue; const k = Math.round(q[1] / bin); count.set(k, (count.get(k) || 0) + 1); }
    let best = null; for (const [k, n] of count) if (!best || n > best[1]) best = [k, n]; return best ? best[0] * bin : b.min[1];
}

/** Where a room of `size` metres stands in a house whose floor is wide x deep: never made larger than it is, made smaller until it fits. turn in degrees. */
export function fit(size, room, turn = 0) {
    const a = turn * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), x = size[0] * c + size[2] * s, z = size[0] * s + size[2] * c;
    return Math.min(1, room.x / Math.max(x, 1e-6), room.z / Math.max(z, 1e-6));
}
