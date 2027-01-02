// WebGLEngine/world/plantModel.mjs -- 2026-12-31 -- A FORGED PLANT (world/plantForge.mjs) AS A .glb: its shape, its colours and its three skins, standing still. glTF has no light by the point, so of a plant's own
// glow only the average is kept, on the whole of a skin. No three.js: the file is small enough to write by hand. Gate: tools/ship/plantPage-selfcheck.mjs.
"use strict";
const SKINS = [{ name: "solid", roughness: 0.55 }, { name: "thin", roughness: 0.55, doubleSided: true }, { name: "glass", roughness: 0.15, doubleSided: true, alpha: 0.42 }];
/** How high it stands when the air is still. A forged plant's own max is the highest that the wind ever lifts it. */
export const topOf = (p) => { let y = 1e-3; for (let i = 1; i < p.position.length; i += 3) y = Math.max(y, p.position[i]); return y; };
/** An ArrayBuffer. tall: metres high, 0 leaves it as it grew. */
export function plantGlb(p, { tall = 0 } = {}) {
    const k = tall > 0 ? tall / topOf(p) : 1, n = p.position.length / 3, position = p.position.map((v) => v * k), normal = new Float32Array(3 * n), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++) { const [x, y, z] = [p.normal[3 * i], p.normal[3 * i + 1], p.normal[3 * i + 2]], l = Math.hypot(x, y, z); normal.set(l > 1e-6 ? [x / l, y / l, z / l] : [0, 1, 0], 3 * i); for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], position[3 * i + c]); hi[c] = Math.max(hi[c], position[3 * i + c]); } }
    const color = p.color.map((v) => Math.max(0, Math.min(1, v))), index = Uint32Array.from(p.index), parts = [position, normal, color, index], views = []; let at = 0; for (const a of parts) { views.push({ buffer: 0, byteOffset: at, byteLength: a.byteLength, target: a === index ? 34963 : 34962 }); at += a.byteLength; }
    const accessors = [{ bufferView: 0, componentType: 5126, count: n, type: "VEC3", min: lo, max: hi }, { bufferView: 1, componentType: 5126, count: n, type: "VEC3" }, { bufferView: 2, componentType: 5126, count: n, type: "VEC3" }], primitives = [], materials = []; let from = 0;
    p.groups.forEach((count, g) => { if (count) { const S = SKINS[g], glow = [0, 0, 0]; for (let i = from; i < from + count; i++) for (let c = 0; c < 3; c++) glow[c] += p.lit[3 * p.index[i] + c] / count;
        primitives.push({ attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, indices: accessors.length, material: materials.length }); accessors.push({ bufferView: 3, byteOffset: 4 * from, componentType: 5125, count, type: "SCALAR" });
        materials.push({ name: S.name, pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, S.alpha || 1], metallicFactor: 0, roughnessFactor: S.roughness }, emissiveFactor: glow.map((v) => Math.min(1, v)), ...(S.doubleSided ? { doubleSided: true } : {}), ...(S.alpha ? { alphaMode: "BLEND" } : {}) }); } from += count; });
    const json = { asset: { version: "2.0", generator: "SweK Engine, plants by AstrobotanyJS (MIT)", extras: { recipe: p.recipe } }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: p.name || "plant", mesh: 0 }], meshes: [{ name: p.name || "plant", primitives }], materials, accessors, bufferViews: views, buffers: [{ byteLength: at }] };
    let text = new TextEncoder().encode(JSON.stringify(json)); const J = Math.ceil(text.length / 4) * 4, out = new ArrayBuffer(12 + 8 + J + 8 + at), d = new DataView(out), b = new Uint8Array(out);
    d.setUint32(0, 0x46546c67, true); d.setUint32(4, 2, true); d.setUint32(8, out.byteLength, true); d.setUint32(12, J, true); d.setUint32(16, 0x4e4f534a, true); b.fill(0x20, 20, 20 + J); b.set(text, 20); d.setUint32(20 + J, at, true); d.setUint32(24 + J, 0x004e4942, true); let o = 28 + J; for (const a of parts) { b.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), o); o += a.byteLength; } return out;
}
