// WebGLEngine/world/roomPaint.mjs -- 2026-12-28 -- THE REAL COLOURS OF A ROOM THAT WAS ONLY MEASURED: a photo of each wall, laid flat onto that wall. Keith: "1, 2, and 3, 5, and 6" (3: real colours for the quick rooms, from photos of your walls).
//
// A photo sees a wall askew. Four of its places are known, the wall's corners, and with them where every place of the wall is in the photo (a homography): so the wall is drawn anew, looked at straight on, and that picture goes on it.
//   surfacesOf(plan)          what can have a picture: { name ("wall 0", "floor", "ceiling"), wide, high, corners (in the room: bottom left, bottom right, top right, top left, as seen from inside) }
//   flatten(photo, four, o)   the wall out of a photo: four places in it, in that order, as shares of its width and height; they may lie outside it
//   glbOf(plan, pictures)     the room as a GLB file, with its pictures and with the plan in it (planOfGlb, picturesOfGlb)
// Pictures are JPEGs. A piece of furniture has surfaces of its own ("thing 0 front", world/roomThings.mjs), seen from outside it; what stood before a wall is on the wall's picture. Pure. Gate: tools/ship/roomPaint-selfcheck.mjs.
"use strict";
import { area, checkPlan, roomFaces } from "./roomCorners.mjs"; import { moved, seatOf } from "./roomJoin.mjs"; import { sidesOf } from "./roomThings.mjs";
export const FINE = 200, BIG = 1024;   // pixels a metre, and at most so many across
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function surfacesOf(plan) {
    const c = plan.corners, n = c.length, back = area(c) < 0, h = plan.height, x = c.map((p) => p[0]), z = c.map((p) => p[1]), [x0, x1, z0, z1] = [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)];
    return [...c.map((p, i) => { const [a, b] = back ? [c[(i + 1) % n], p] : [p, c[(i + 1) % n]]; return { name: "wall " + i, wide: len(a, b), high: h, corners: [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]]] }; }),
        { name: "floor", wide: x1 - x0, high: z1 - z0, corners: [[x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0]] }, { name: "ceiling", wide: x1 - x0, high: z1 - z0, corners: [[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]] }, ...plan.things.flatMap(sidesOf)];
}
/** How many pixels its picture has. */
export const sizeOf = ({ wide, high }, fine = FINE) => { const k = Math.min(fine, BIG / wide, BIG / high); return [Math.max(16, Math.round(wide * k)), Math.max(16, Math.round(high * k))]; };
/** The way from u, v in a square (0 0 bottom left) to where that is, given where its corners are (bottom left, bottom right, top right, top left): nine numbers, by rows. null when the four make no picture of a square. */
export function homography([p0, p1, p2, p3]) {
    const dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], sx = p0[0] - p1[0] + p2[0] - p3[0], dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], sy = p0[1] - p1[1] + p2[1] - p3[1], det = dx1 * dy2 - dx2 * dy1; if (Math.abs(det) < 1e-9) return null; const g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det;
    if (Math.min(1, 1 + g, 1 + h, 1 + g + h) < 0.02) return null; const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), s = [turn(p0, p1, p2), turn(p1, p2, p3), turn(p2, p3, p0), turn(p3, p0, p1)]; if (!(s.every((v) => v > 0) || s.every((v) => v < 0))) return null;
    return [p1[0] - p0[0] + g * p1[0], p3[0] - p0[0] + h * p3[0], p0[0], p1[1] - p0[1] + g * p1[1], p3[1] - p0[1] + h * p3[1], p0[1], g, h, 1];
}
/** photo: { data (RGBA), width, height }. four: places in it, x from the left and y from the top, 0 to 1. Gives { data, width, height, seen }, seen: how much of the wall the photo shows; the rest is the photo's middling colour there. null: these four are no wall. */
export function flatten(photo, four, [W, H]) {
    const M = homography(four.map(([x, y]) => [x * photo.width, y * photo.height])); if (!M) return null; const out = new Uint8ClampedArray(4 * W * H), P = photo.data, w = photo.width, h = photo.height, sum = [0, 0, 0], miss = []; let n = 0;
    const stretch = Math.max(1, Math.min(4, Math.round(Math.max(len(...[0, 1].map((i) => [four[i][0] * w, four[i][1] * h])) / W, len(...[0, 3].map((i) => [four[i][0] * w, four[i][1] * h])) / H))));   // a large photo: the middle of several places, or it glitters
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        let got = 0, r = 0, g = 0, b = 0; for (let q = 0; q < stretch * stretch; q++) {
            const u = (i + (q % stretch + 0.5) / stretch) / W, v = 1 - (j + (Math.floor(q / stretch) + 0.5) / stretch) / H, d = M[6] * u + M[7] * v + 1, x = (M[0] * u + M[1] * v + M[2]) / d - 0.5, y = (M[3] * u + M[4] * v + M[5]) / d - 0.5; if (x < -0.5 || y < -0.5 || x > w - 0.5 || y > h - 0.5) continue;
            const x0 = Math.max(0, Math.min(w - 1, Math.floor(x))), y0 = Math.max(0, Math.min(h - 1, Math.floor(y))), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1), a = Math.max(0, x - x0), c = Math.max(0, y - y0), k = [[x0, y0, (1 - a) * (1 - c)], [x1, y0, a * (1 - c)], [x0, y1, (1 - a) * c], [x1, y1, a * c]]; for (const [px, py, s] of k) { const at = 4 * (py * w + px); r += s * P[at]; g += s * P[at + 1]; b += s * P[at + 2]; } got++;
        }
        const at = 4 * (j * W + i); out[at + 3] = 255; if (!got) { miss.push(at); continue; } out[at] = r / got; out[at + 1] = g / got; out[at + 2] = b / got; n++; for (let c = 0; c < 3; c++) sum[c] += out[at + c];
    } for (const at of miss) for (let c = 0; c < 3; c++) out[at + c] = n ? sum[c] / n : 200; return { data: out, width: W, height: H, seen: n / (W * H) };
}

/** A plan turned and shifted, furniture and all. m: as world/roomJoin.mjs has it. */
export const movedPlan = (plan, m) => ({ ...plan, corners: plan.corners.map((c) => moved(c, m)), things: plan.things.map((t) => { const [x, z] = moved([t.x, t.z], m), a = t.turn - m.turn * Math.PI / 180; return { ...t, x, z, turn: Math.atan2(Math.sin(a), Math.cos(a)) }; }) });
const up4 = (n) => (n + 3) & ~3, linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
/** pictures: { surface: a JPEG, looked at straight on }. Its light is in its colours, so it is drawn without any (KHR_materials_unlit). */
export function glbOf(plan, pictures = {}) {
    const f = roomFaces(plan), S = Object.fromEntries(surfacesOf(plan).map((s) => [s.name, s])), json = { asset: { version: "2.0", generator: "SweK Avatar Town" }, extensionsUsed: ["KHR_materials_unlit"], extras: { swekPlan: plan, swekPictures: {} }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: "room" }], meshes: [{ primitives: [] }], materials: [], accessors: [], bufferViews: [] }, chunks = []; let size = 0;
    const view = (a, target) => { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); json.bufferViews.push({ buffer: 0, byteOffset: size, byteLength: b.length, ...(target ? { target } : {}) }); chunks.push([size, b]); size = up4(size + b.length); return json.bufferViews.length - 1; }, accessor = (a, type, more = {}) => { json.accessors.push({ bufferView: view(a, type === "SCALAR" ? 34963 : 34962), componentType: type === "SCALAR" ? 5125 : 5126, count: a.length / { SCALAR: 1, VEC2: 2, VEC3: 3 }[type], type, ...more }); return json.accessors.length - 1; };
    const material = (more) => { json.materials.push({ pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 1, ...more }, extensions: { KHR_materials_unlit: {} } }); return json.materials.length - 1; }, put = (list, name) => {   // only the corners that these faces have
        const to = new Map(), I = Uint32Array.from(list, (v) => { if (!to.has(v)) to.set(v, to.size); return to.get(v); }), P = new Float32Array(3 * to.size), C = new Float32Array(3 * to.size), L = new Float32Array(3 * to.size), U = new Float32Array(2 * to.size), s = S[name]; const [o, a, , b] = s ? s.corners : []; for (const [v, i] of to) { const p = f.positions.slice(3 * v, 3 * v + 3); P.set(p, 3 * i); for (let k = 0; k < 3; k++) { C[3 * i + k] = linear(f.colors[3 * v + k]); L[3 * i + k] = linear(Math.min(1, 0.12 + 0.88 * f.lights[v])); } if (s) [a, b].forEach((e, k) => { const d = e.map((q, m) => q - o[m]), u = d.reduce((t, q, m) => t + q * (p[m] - o[m]), 0) / d.reduce((t, q) => t + q * q, 0); U[2 * i + k] = k ? 1 - u : u; }); }
        const lo = [0, 1, 2].map((k) => { let m = Infinity; for (let i = k; i < P.length; i += 3) m = Math.min(m, P[i]); return m; }), hi = [0, 1, 2].map((k) => { let m = -Infinity; for (let i = k; i < P.length; i += 3) m = Math.max(m, P[i]); return m; }), shown = s && pictures[name]; const attributes = { POSITION: accessor(P, "VEC3", { min: lo, max: hi }) }; let m = 0; if (shown) { attributes.TEXCOORD_0 = accessor(U, "VEC2"); (json.images ||= []).push({ bufferView: view(shown), mimeType: "image/jpeg", name }); (json.samplers ||= [{ wrapS: 33071, wrapT: 33071, magFilter: 9729, minFilter: 9987 }]); (json.textures ||= []).push({ source: json.images.length - 1, sampler: 0 }); m = material({ baseColorTexture: { index: json.textures.length - 1 } }); json.extras.swekPictures[name] = json.images.length - 1; if (s.side) attributes.COLOR_0 = accessor(L, "VEC3"); } else attributes.COLOR_0 = accessor(C, "VEC3"); json.meshes[0].primitives.push({ attributes, indices: accessor(I, "SCALAR"), material: m });
    }; material({}); const bare = []; for (const p of f.parts) { const list = f.indices.slice(p.from, p.to); if (!list.length) continue; if (pictures[p.name] && S[p.name]) put(list, p.name); else for (const v of list) bare.push(v); } if (bare.length) put(bare, "");
    json.buffers = [{ byteLength: size }]; const words = new TextEncoder().encode(JSON.stringify(json)), n = up4(words.length), out = new Uint8Array(12 + 8 + n + 8 + size), d = new DataView(out.buffer); d.setUint32(0, 0x46546c67, true); d.setUint32(4, 2, true); d.setUint32(8, out.length, true); d.setUint32(12, n, true); d.setUint32(16, 0x4e4f534a, true); out.fill(32, 20, 20 + n); out.set(words, 20); d.setUint32(20 + n, size, true); d.setUint32(24 + n, 0x004e4942, true); for (const [at, b] of chunks) out.set(b, 28 + n + at); return out;
}
function open(buffer) { const b = new Uint8Array(buffer), d = new DataView(b.buffer, b.byteOffset, b.byteLength); if (b.length < 28 || d.getUint32(0, true) !== 0x46546c67 || d.getUint32(16, true) !== 0x4e4f534a) return null; const n = d.getUint32(12, true); try { return { json: JSON.parse(new TextDecoder().decode(b.subarray(20, 20 + n))), bin: b.subarray(28 + n) }; } catch (e) { return null; } }
/** What glbOf put in, or null when it is some other GLB. */
export function planOfGlb(buffer) { const g = open(buffer), p = g && g.json.extras && g.json.extras.swekPlan; if (!p) return null; try { return checkPlan(p); } catch (e) { return null; } }
export function picturesOfGlb(buffer) { const g = open(buffer), list = (g && g.json.extras && g.json.extras.swekPictures) || {}, out = {}; for (const [name, i] of Object.entries(list)) { const v = g.json.bufferViews[(g.json.images[i] || {}).bufferView]; if (v) out[name] = g.bin.slice(v.byteOffset, v.byteOffset + v.byteLength); } return out; }

/** 2026-12-28 -- for the camera of a phone that knows where it is (ui/roomCamera.mjs): where p of the room is on a picture, 0 to 1 from its bottom left, and how far off; null: behind it, or not on it. view, projection: 4 x 4 by columns, as WebXR gives them. */
export function seenAt(p, view, projection) { const t = (m, v) => [0, 1, 2, 3].map((r) => m[r] * v[0] + m[4 + r] * v[1] + m[8 + r] * v[2] + m[12 + r] * v[3]), e = t(view, [...p, 1]), c = t(projection, e); if (c[3] <= 0.05) return null; const u = c[0] / c[3] / 2 + 0.5, v = c[1] / c[3] / 2 + 0.5; return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? [u, v, c[3]] : null; }
/** 2026-12-28 -- the plan as its room stands in the town: straight, and about its middle. */
export const straightened = (plan, seat = seatOf(plan)) => movedPlan(plan, { turn: seat.turn, x: -seat.x, z: -seat.z });
