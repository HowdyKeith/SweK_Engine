// WebGLEngine/rig/glbRig.mjs -- 2026-12-23
//
// A STANDING MODEL WITH NO SKELETON IN, THE SAME MODEL WITH ONE OUT: rig/humanoidFit.mjs finds the joints, rig/stickRig.mjs has the clips, and this writes
// both into a GLB that every avatar here (and any other glTF player) can use. Materials, textures, colours and texture coordinates are copied untouched.
//
// THE CLIPS WERE MADE FOR ARMS HANGING STRAIGHT DOWN and a model may arrive with them out to the side, so each arm bone first takes off the turn between the two
// (`G * inverse(A)` below). Without it a T-posed model waves with its arm pointing at the floor behind it.
// What is lost, on purpose: morph targets, tangents, and any animation it had. Compressed (Draco, meshopt) and sparse files are refused, not half read.
// Pure: Uint8Array in, Uint8Array out. Gate: tools/ship/humanoidRig-selfcheck.mjs
"use strict";

import { fitHumanoid, BONES as BODY, PARENT as BODY_PARENT } from "./humanoidFit.mjs";
import { CLIPS, REST, quat } from "./stickRig.mjs";

const TYPES = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, FULL = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };
const STICK_HEIGHT = 1.72, MAX_VERTS = 600000;
const mulQ = ([a, b, c, d], [x, y, z, w]) => [d * x + a * w + b * z - c * y, d * y - a * z + b * w + c * x, d * z + a * y - b * x + c * w, d * w - a * x - b * y - c * z], inv = ([x, y, z, w]) => [-x, -y, -z, w];
/** The shortest turn that takes straight down to the way a bone points. */
const fromDown = (d) => { const l = Math.hypot(...d) || 1, [x, y, z] = d.map((v) => v / l), w = 1 - y; if (w < 1e-6) return [0, 0, 1, 0]; const q = [-z, 0, x, w], m = Math.hypot(...q); return q.map((v) => v / m); };
export const mulM = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[4 * c + r] += a[4 * k + r] * b[4 * c + k]; return o; };
export const matrixOf = (n) => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [a, b, c] = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0]; return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, ...t, 1]; };

/** { json, bin }, or throws with a reason a person can read. */
export function openGlb(bytes) {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); if (bytes.length < 20 || v.getUint32(0, true) !== 0x46546c67) throw new Error("this is not a .glb file");
    let at = 12, json = null, bin = new Uint8Array(0); while (at + 8 <= bytes.length) { const n = v.getUint32(at, true), kind = v.getUint32(at + 4, true), part = bytes.subarray(at + 8, at + 8 + n); if (kind === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(part)); else if (kind === 0x004e4942) bin = part; at += 8 + n; }
    if (!json) throw new Error("this .glb has nothing in it"); return { json, bin };
}
export function closeGlb(json, bin) {
    let text = new TextEncoder().encode(JSON.stringify(json)); const jl = Math.ceil(text.length / 4) * 4, bl = Math.ceil(bin.length / 4) * 4, out = new Uint8Array(28 + jl + bl), v = new DataView(out.buffer);
    v.setUint32(0, 0x46546c67, true); v.setUint32(4, 2, true); v.setUint32(8, out.length, true); v.setUint32(12, jl, true); v.setUint32(16, 0x4e4f534a, true); out.fill(32, 20, 20 + jl); out.set(text, 20); v.setUint32(20 + jl, bl, true); v.setUint32(24 + jl, 0x004e4942, true); out.set(bin, 28 + jl); return out;
}
export function numbers({ json, bin }, i) {
    const a = json.accessors[i], K = TYPES[a.componentType], n = SIZE[a.type]; if (a.sparse) throw new Error("it uses sparse data, which this cannot read"); if (!K || !n) throw new Error("it holds data of a kind this cannot read");
    const out = new Float64Array(a.count * n); if (a.bufferView === undefined) return out; const b = json.bufferViews[a.bufferView], w = K.BYTES_PER_ELEMENT, step = b.byteStride || w * n, from = (b.byteOffset || 0) + (a.byteOffset || 0);
    if (b.buffer || from + (a.count - 1) * step + w * n > bin.length) throw new Error("its data is in another file or is cut short"); const v = new DataView(bin.buffer, bin.byteOffset, bin.byteLength), read = { 5120: "getInt8", 5121: "getUint8", 5122: "getInt16", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[a.componentType], f = a.normalized ? 1 / FULL[a.componentType] : 1;
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = v[read](from + k * step + c * w, true) * f; return out;
}

/** The same file with its skeleton and animations taken off, standing as it was modelled. */
export function stripRig(bytes) {
    const { json, bin } = openGlb(bytes); delete json.skins; delete json.animations;
    for (const n of json.nodes || []) if (n.skin !== undefined) { delete n.skin; }
    for (const m of json.meshes || []) for (const p of m.primitives) for (const k of Object.keys(p.attributes)) if (/^(JOINTS|WEIGHTS)_/.test(k)) delete p.attributes[k];
    return closeGlb(json, bin);
}

/**
 * A mouth for a face that has none to move: a dark slit laid on the front of the head, its lower lip on a "jaw" bone, which is what face/avatarStage.js
 * turns with the voice. `height` is where, 0 at the neck and 1 at the crown. null where the front of the head has a hole or an edge there.
 */
function mouthOn(fit, idx, height) {
    const P = fit.positions, H = fit.height, [cx, neck] = fit.joints.head, y = neck + (H - neck) * height; let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i + 1] - y) < 0.02 * H && Math.abs(P[i] - cx) < 0.3 * H && P[i + 1] > neck) { lo = Math.min(lo, P[i]); hi = Math.max(hi, P[i]); } const half = Math.min(hi - lo, 0.4 * H) * 0.17; if (!(half > 0.004 * H)) return null;
    const front = (x) => { let z = -Infinity; for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [3 * idx[t], 3 * idx[t + 1], 3 * idx[t + 2]], d = (P[b + 1] - P[c + 1]) * (P[a] - P[c]) + (P[c] - P[b]) * (P[a + 1] - P[c + 1]); if (Math.abs(d) < 1e-14) continue; const u = ((P[b + 1] - P[c + 1]) * (x - P[c]) + (P[c] - P[b]) * (y - P[c + 1])) / d, v = ((P[c + 1] - P[a + 1]) * (x - P[c]) + (P[a] - P[c]) * (y - P[c + 1])) / d; if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) z = Math.max(z, u * P[a + 2] + v * P[b + 2] + (1 - u - v) * P[c + 2]); } return z; };
    const N = 12, pos = [], ix = [], drop = []; let last = null; for (let i = 0; i <= N; i++) { const k = (2 * i) / N - 1, z = front(cx + k * half); if (!Number.isFinite(z) || (last !== null && Math.abs(z - last) > 0.03 * H)) return null; last = z; const lens = Math.sqrt(Math.max(0, 1 - k * k)), curve = 0.012 * H * k * k; pos.push(cx + k * half, y + 0.0025 * H * lens + curve, z + 0.006 * H, cx + k * half, y - 0.0025 * H * lens + curve, z + 0.006 * H); drop.push(0, 0.5 * lens); if (i) { const b = 2 * i; ix.push(b - 2, b - 1, b, b, b - 1, b + 1); } }
    return { pos: Float32Array.from(pos), idx: Uint16Array.from(ix), drop, jaw: [cx, y + 0.02 * H, fit.joints.head[2]] };
}

/** Rigs a GLB. { ok: true, bytes, fit, clips, mouth } or { ok: false, why }. facing as in fitHumanoid; mouth: null for none, or its height on the head, 0 to 1. */
export function rigGlb(bytes, { facing = null, mouth = null } = {}) {
    try {
        const src = openGlb(bytes), { json, bin } = src, used = json.extensionsRequired || [], packed = used.find((e) => /draco|meshopt/i.test(e));
        if (packed) return { ok: false, why: "it is compressed (" + packed + "); export it again without compression" }; if ((json.skins || []).length) return { ok: false, why: "it already has a skeleton" };
        // every triangle of every mesh, where the scene puts it
        const parts = [], visit = (i, up) => { const n = json.nodes[i], m = mulM(up, matrixOf(n)); if (n.mesh !== undefined) for (const p of json.meshes[n.mesh].primitives) if ((p.mode ?? 4) === 4 && p.attributes.POSITION !== undefined) parts.push({ p, m }); (n.children || []).forEach((c) => visit(c, m)); };
        (json.scenes?.[json.scene || 0]?.nodes || []).forEach((i) => visit(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])); if (!parts.length) return { ok: false, why: "it has no triangles" };
        if (parts.reduce((s, { p }) => s + json.accessors[p.attributes.POSITION].count, 0) > MAX_VERTS) return { ok: false, why: "it has more than " + MAX_VERTS.toLocaleString("en-US") + " points; make a lighter copy first" };
        const pos = [], idx = [];
        for (const part of parts) {
            const { p, m } = part, P = numbers(src, p.attributes.POSITION), N = p.attributes.NORMAL === undefined ? null : numbers(src, p.attributes.NORMAL), I = p.indices === undefined ? null : numbers(src, p.indices), count = P.length / 3;
            const c = (a, b) => m[4 * ((a + 1) % 3) + (b + 1) % 3] * m[4 * ((a + 2) % 3) + (b + 2) % 3] - m[4 * ((a + 1) % 3) + (b + 2) % 3] * m[4 * ((a + 2) % 3) + (b + 1) % 3], cof = [0, 1, 2].map((a) => [0, 1, 2].map((b) => c(a, b))), det = [0, 1, 2].reduce((s, b) => s + m[b] * cof[0][b], 0), flip = det < 0;
            part.first = pos.length / 3; part.count = count; part.nrm = N && new Float32Array(N.length);
            for (let k = 0; k < count; k++) {
                const [x, y, z] = [P[3 * k], P[3 * k + 1], P[3 * k + 2]]; for (let r = 0; r < 3; r++) pos.push(m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]);
                if (N) { const v = [0, 1, 2].map((r) => (flip ? -1 : 1) * (cof[0][r] * N[3 * k] + cof[1][r] * N[3 * k + 1] + cof[2][r] * N[3 * k + 2])), l = Math.hypot(...v) || 1; part.nrm.set(v.map((q) => q / l), 3 * k); }
            }
            part.idx = I ? Uint32Array.from(I) : Uint32Array.from({ length: count - (count % 3) }, (_, k) => k); if (flip) for (let k = 0; k + 2 < part.idx.length; k += 3) { const t = part.idx[k + 1]; part.idx[k + 1] = part.idx[k + 2]; part.idx[k + 2] = t; }
            for (const k of part.idx) idx.push(part.first + k);
        }
        const fit = fitHumanoid(pos, idx, { facing }); if (!fit.ok) return fit;

        // write it: what is copied, then what is new
        const chunks = [], views = [], accessors = []; let size = 0; const put = (data, more = {}) => { const b = data instanceof Uint8Array ? data : new Uint8Array(data.buffer, data.byteOffset, data.byteLength); views.push({ buffer: 0, byteOffset: size, byteLength: b.length, ...more }); chunks.push([size, b]); size += Math.ceil(b.length / 4) * 4; return views.length - 1; };
        const acc = (data, type, more = {}) => { const n = SIZE[type] || 16, componentType = +Object.keys(TYPES).find((k) => data instanceof TYPES[k]); accessors.push({ bufferView: put(data), componentType, count: data.length / n, type, ...more }); return accessors.length - 1; };
        const seenV = new Map(), view = (i) => { if (!seenV.has(i)) { const { buffer, byteOffset = 0, byteLength, ...more } = json.bufferViews[i]; seenV.set(i, put(bin.subarray(byteOffset, byteOffset + byteLength), more)); } return seenV.get(i); };
        const seenA = new Map(), copy = (i) => { if (!seenA.has(i)) { const a = json.accessors[i]; if (a.sparse) throw new Error("it uses sparse data, which this cannot read"); accessors.push({ ...a, ...(a.bufferView === undefined ? {} : { bufferView: view(a.bufferView) }) }); seenA.set(i, accessors.length - 1); } return seenA.get(i); };
        const images = json.images?.map((im) => (im.bufferView === undefined ? im : { ...im, bufferView: view(im.bufferView) }));
        const spin = (n) => { const o = new Float32Array(n.length); for (let k = 0; k < n.length; k += 3) { const [x, z] = [n[k], n[k + 2]], [X, Z] = [[x, z], [-z, x], [-x, -z], [z, -x]][fit.turn]; o[k] = X; o[k + 1] = n[k + 1]; o[k + 2] = Z; } return o; };
        const primitives = parts.map(({ p, first, count, nrm, idx: ix }) => {
            const P = fit.positions.slice(3 * first, 3 * (first + count)), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]; P.forEach((v, k) => { min[k % 3] = Math.min(min[k % 3], v); max[k % 3] = Math.max(max[k % 3], v); });
            const attributes = { POSITION: acc(P, "VEC3", { min, max }), ...(nrm ? { NORMAL: acc(spin(nrm), "VEC3") } : {}) }; for (const [k, i] of Object.entries(p.attributes)) if (/^(TEXCOORD|COLOR)_/.test(k)) attributes[k] = copy(i);
            attributes.JOINTS_0 = acc(fit.joint.slice(4 * first, 4 * (first + count)), "VEC4"); attributes.WEIGHTS_0 = acc(fit.weight.slice(4 * first, 4 * (first + count)), "VEC4");
            return { attributes, indices: acc(count < 65536 ? Uint16Array.from(ix) : ix, "SCALAR"), ...(p.material === undefined ? {} : { material: p.material }) };
        });
        const lips = mouth === null ? null : mouthOn(fit, idx, Math.max(0.05, Math.min(0.9, mouth))), BONES = lips ? [...BODY, "jaw"] : BODY, PARENT = { ...BODY_PARENT, jaw: "head" }, mats = json.materials ? [...json.materials] : [];
        if (lips) { const n = lips.pos.length / 3, min = [0, 1, 2].map((a) => Math.min(...lips.pos.filter((_, i) => i % 3 === a))), max = [0, 1, 2].map((a) => Math.max(...lips.pos.filter((_, i) => i % 3 === a))); mats.push({ name: "mouth", doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [0.02, 0.004, 0.006, 1], metallicFactor: 0, roughnessFactor: 1 } });
            primitives.push({ attributes: { POSITION: acc(lips.pos, "VEC3", { min, max }), NORMAL: acc(Float32Array.from({ length: 3 * n }, (_, i) => +(i % 3 === 2)), "VEC3"), JOINTS_0: acc(Uint8Array.from({ length: 4 * n }, (_, i) => (i % 4 === 0 ? BODY.indexOf("head") : i % 4 === 1 ? BODY.length : 0)), "VEC4"), WEIGHTS_0: acc(Float32Array.from({ length: 4 * n }, (_, i) => (i % 4 === 0 ? 1 - lips.drop[i >> 2] : i % 4 === 1 ? lips.drop[i >> 2] : 0)), "VEC4") }, indices: acc(lips.idx, "SCALAR"), material: mats.length - 1 }); }
        const at = (n) => (n === "jaw" ? lips.jaw : fit.joints[n]), up = (n) => PARENT[n], off = (n) => at(n).map((v, k) => v - (up(n) ? at(up(n))[k] : 0)), index = (n) => BONES.indexOf(n);
        const nodes = BONES.map((n) => { const children = BONES.filter((c) => up(c) === n).map(index); return { name: n, translation: off(n), ...(children.length ? { children } : {}) }; });
        const inverse = acc(Float32Array.from(BONES.flatMap((n) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...at(n).map((v) => -v), 1])), "MAT4");
        const lean = {}; for (const s of ["L", "R"]) { const chain = ["upperArm." + s, "foreArm." + s, "hand." + s], ends = [at(chain[1]), at(chain[2]), fit.ends["hand." + s]]; chain.forEach((n, i) => { lean[n] = fromDown(ends[i].map((v, k) => v - at(n)[k])); }); }
        const animations = Object.entries(CLIPS).map(([name, [dur, pose]]) => {
            const n = Math.round(dur * 20) + 1, time = acc(Float32Array.from({ length: n }, (_, i) => (dur * i) / (n - 1)), "SCALAR", { min: [0], max: [dur] }), turns = Object.fromEntries(BONES.map((b) => [b, []])), lift = [], samplers = [], channels = [];
            for (let i = 0; i < n; i++) { const p = { ...REST, ...pose(i / (n - 1)) }, G = {}, W = {}; for (const b of BONES) { const u = up(b), g = quat(p[b] || [0, 0, 0]); G[b] = u ? mulQ(G[u], g) : g; W[b] = lean[b] ? mulQ(G[b], inv(lean[b])) : G[b]; const q = u ? mulQ(inv(W[u]), W[b]) : W[b], last = turns[b].slice(-4); turns[b].push(...(last.length && last.reduce((s, v, k) => s + v * q[k], 0) < 0 ? q.map((v) => -v) : q)); } lift.push(...off("hips").map((v, k) => v + (k === 1 ? ((p.lift || 0) * fit.height) / STICK_HEIGHT : 0))); }
            const track = (b, path, v, type) => { samplers.push({ input: time, output: acc(Float32Array.from(v), type), interpolation: "LINEAR" }); channels.push({ sampler: samplers.length - 1, target: { node: index(b), path } }); };
            for (const b of BONES) if (b !== "root" && b !== "jaw") track(b, "rotation", turns[b], "VEC4"); track("hips", "translation", lift, "VEC3"); return { name, samplers, channels };
        });
        const materials = mats.length ? mats : undefined, { extensionsUsed, extensionsRequired, textures, samplers, extensions } = json, keep = Object.fromEntries(Object.entries({ extensionsUsed, extensionsRequired, materials, textures, samplers, extensions, images }).filter(([, v]) => v !== undefined));
        const out = { asset: { ...json.asset, version: "2.0", generator: "WebGLEngine/rig/glbRig.mjs" }, scene: 0, scenes: [{ nodes: [0, BONES.length] }], nodes: [...nodes, { name: "Body", mesh: 0, skin: 0 }], meshes: [{ name: "Body", primitives }], skins: [{ joints: BONES.map((_, i) => i), inverseBindMatrices: inverse, skeleton: 0 }], animations, ...keep, accessors, bufferViews: views, buffers: [{ byteLength: size }] };
        const data = new Uint8Array(size); for (const [o, b] of chunks) data.set(b, o); return { ok: true, bytes: closeGlb(out, data), fit, clips: Object.keys(CLIPS), mouth: !!lips };
    } catch (e) { return { ok: false, why: (e && e.message) || String(e) }; }
}

/** The same model turned to look toward +Z, as every page that shows an avatar expects. A node is put over the scene's roots, so skeleton, clips and points are untouched. */
export function faceForward(bytes, facing) {
    const y = { "-z": Math.PI, "+x": -Math.PI / 2, "-x": Math.PI / 2 }[facing]; if (!y) return bytes; const { json, bin } = openGlb(bytes), j = JSON.parse(JSON.stringify(json)), s = j.scenes[j.scene || 0];
    j.nodes.push({ name: "facing", rotation: [0, Math.sin(y / 2), 0, Math.cos(y / 2)], children: s.nodes }); s.nodes = [j.nodes.length - 1]; return closeGlb(j, bin);
}
