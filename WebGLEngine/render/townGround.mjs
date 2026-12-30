// WebGLEngine/render/townGround.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townVisit-selfcheck.mjs.
//
// THE REAL GROUND UNDER YOUR TOWN (2026-12-30, the owner: "yes, start on walking through my own town"). The heights are the public Terrain Tiles (Mapzen's, on AWS; free, no key), a point about every 7 to 12 m
// near by and every 60 to 100 m for the hills on the horizon; ai-bridge/cityStore.js fetches and keeps them (GET /city/height). x east, z south, metres from the point, like render/townFromMap.mjs; y 0 is the
// ground at the point itself.
//
// at(x, z) is the ground AS IT IS DRAWN: the same triangles, so feet, wheels and doorsteps are on it and not near it. A tile is a square of a kilometre or two, so its server learns the part of town and not the house.
"use strict";
export const TILE = 256, NEAR = 1905, STEP = 15 /* NEAR is a whole number of steps: a point stands at 0, 0 and the painting fits */, FAR = 9000, WIDE = 200, CREDIT = 'Heights: <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Terrain Tiles</a> (Mapzen, USGS and others)';
const M_LAT = 111320, rad = Math.PI / 180;
/** Where a point is on the world's square map, in tiles of zoom z. */
export const onMap = (lat, lon, z) => { const n = 2 ** z, s = Math.sin(lat * rad); return [(lon + 180) / 360 * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n]; };
/** The zoom whose points are at least `metres` apart at that latitude. */
export const zoomFor = (lat, metres) => Math.max(9, Math.min(14, Math.floor(Math.log2(156543 * Math.cos(lat * rad) / metres))));
const place = (at, x, z) => [at[0] - z / M_LAT, at[1] + x / (M_LAT * Math.cos(at[0] * rad))];
/** The tiles that cover `reach` metres round a point: { z, x0, y0, wide, high, list: [[x, y]] }. */
export function tilesFor(at, reach, metres = 6) {
    const z = zoomFor(at[0], metres), a = onMap(...place(at, -reach, -reach), z).map((v) => v - 1 / TILE), b = onMap(...place(at, reach, reach), z).map((v) => v + 1 / TILE), x0 = Math.floor(a[0]), y0 = Math.floor(a[1]), wide = Math.floor(b[0]) - x0 + 1, high = Math.floor(b[1]) - y0 + 1, list = [];
    for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) list.push([x0 + x, y0 + y]); return { z, x0, y0, wide, high, list };
}
/** Metres above the sea from a tile's colours (Terrarium: red * 256 + green + blue / 256 - 32768). */
export function decode(rgba) { const h = new Float32Array(TILE * TILE); for (let i = 0; i < h.length; i++) h[i] = rgba[4 * i] * 256 + rgba[4 * i + 1] + rgba[4 * i + 2] / 256 - 32768; return h; }
/** height(x, z) from tiles: got[i] are the decoded heights of t.list[i]. Between four points it is their mix. */
export function heights(t, got, at) {
    const W = t.wide * TILE, H = t.high * TILE, all = new Float32Array(W * H); t.list.forEach(([x, y], i) => { const ox = (x - t.x0) * TILE, oy = (y - t.y0) * TILE; for (let r = 0; r < TILE; r++) all.set(got[i].subarray(r * TILE, (r + 1) * TILE), (oy + r) * W + ox); });
    return (x, z) => { const m = onMap(...place(at, x, z), t.z), u = Math.max(0, Math.min(W - 1.001, (m[0] - t.x0) * TILE - 0.5)), v = Math.max(0, Math.min(H - 1.001, (m[1] - t.y0) * TILE - 0.5)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = j * W + i; return (all[k] * (1 - f) + all[k + 1] * f) * (1 - g) + (all[k + W] * (1 - f) + all[k + W + 1] * f) * g; };
}
/** A square of ground of points `step` apart, `reach` to each side, and at(x, z) on its triangles. */
export function grid(height, reach, step) {
    const n = Math.round(2 * reach / step) + 1, h = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] = height(i * step - reach, j * step - reach);
    return { n, h, reach, step, at(x, z) { const u = Math.max(0, Math.min(n - 1.0001, (x + reach) / step)), v = Math.max(0, Math.min(n - 1.0001, (z + reach) / step)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = j * n + i, a = h[k], b = h[k + 1], c = h[k + n], d = h[k + n + 1]; return f + g <= 1 ? a + (b - a) * f + (c - a) * g : d + (c - d) * (1 - f) + (b - d) * (1 - g); } };
}
/** The ground of a town from its two sets of heights; far may be missing. */
export function groundFrom(near, far = null) { const zero = near(0, 0), g = grid((x, z) => near(x, z) - zero, NEAR, STEP); return { at: g.at, near: g, far: far && grid((x, z) => far(x, z) - zero, FAR, WIDE), zero }; }
/** Asks for both. load([z, x, y]) -> a tile's rgba. Without the near ones there is no ground (null); without the far ones, no hills on the horizon. */
export async function loadGround(at, load) {
    const get = async (reach, metres) => { const t = tilesFor(at, reach, metres); return heights(t, await Promise.all(t.list.map(async ([x, y]) => decode(await load([t.z, x, y])))), at); };
    const [near, far] = await Promise.allSettled([get(NEAR, 6), get(FAR, 50)]); return near.status === "fulfilled" ? groundFrom(near.value, far.status === "fulfilled" ? far.value : null) : null;
}
/** A tile through the bridge, as rgba. */
export async function tile([z, x, y], get = fetch) {
    const r = await get(`/city/height?z=${z}&x=${x}&y=${y}`); if (!r.ok) throw new Error(`the heights did not come (${r.status})`);
    const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }), c = new OffscreenCanvas(TILE, TILE).getContext("2d", { willReadFrequently: true }); c.drawImage(b, 0, 0); b.close(); return c.getImageData(0, 0, TILE, TILE).data;
}

/** Paints the parks, woods and water of a town (render/townFromMap.mjs's plan) on a canvas that lies over the near ground. */
export function paint(c, size, p) {
    const k = size / (2 * NEAR), way = (l) => { c.beginPath(); l.forEach(([x, z], i) => c[i ? "lineTo" : "moveTo"]((x + NEAR) * k, (z + NEAR) * k)); }; c.fillStyle = "#8fa06c"; c.fillRect(0, 0, size, size);
    for (const g of p.green) { c.fillStyle = g.wood ? "#566f40" : "#7c9a58"; way(g.ring); c.fill(); } c.fillStyle = c.strokeStyle = "#3f77a8"; c.lineJoin = c.lineCap = "round"; for (const w of p.water) { way(w); c.fill(); } for (const s of p.streams) { c.lineWidth = Math.max(1, s.width * k); way(s.line); c.stroke(); }
}
/** The ground to draw: { group, dispose }. canvas: painted by paint(), or none for one plain colour. */
export function drawGround(THREE, ground, canvas = null) {
    const group = new THREE.Group(), made = [];
    const mesh = (g, material, name, lower = () => 0, edge = 0) => {
        const n = g.n, pos = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), index = new Uint32Array((n - 1) * (n - 1) * 6); let q = 0;
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = i * g.step - g.reach, z = j * g.step - g.reach; pos.set([x, g.h[k] - lower(x, z), z], k * 3); uv.set([i / (n - 1), 1 - j / (n - 1)], k * 2); if (i < n - 1 && j < n - 1) { index.set([k, k + n, k + 1, k + 1, k + n, k + n + 1], q); q += 6; } }
        const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.BufferAttribute(pos, 3)); b.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); b.setIndex(new THREE.BufferAttribute(index, 1)); b.computeVertexNormals(); const m = new THREE.Mesh(b, material); m.name = name; m.receiveShadow = name === "ground"; group.add(m); made.push(m);
        if (edge) { const v = [], at = (i, j) => { const k = (j * n + i) * 3; return [pos[k], pos[k + 1], pos[k + 2]]; }, side = (a, c) => { const A = [a[0], a[1] - edge, a[2]], C = [c[0], c[1] - edge, c[2]]; v.push(...a, ...A, ...c, ...c, ...A, ...C); }; for (let i = 0; i < n - 1; i++) { side(at(i, 0), at(i + 1, 0)); side(at(i, n - 1), at(i + 1, n - 1)); side(at(0, i), at(0, i + 1)); side(at(n - 1, i), at(n - 1, i + 1)); } const s = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); s.computeVertexNormals(); const e = new THREE.Mesh(s, new THREE.MeshStandardMaterial({ color: 0x8fa06c, roughness: 1, side: THREE.DoubleSide })); e.name = "edge"; group.add(e); made.push(e); }
    };
    const map = canvas ? new THREE.CanvasTexture(canvas) : null; if (map) { map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; }
    mesh(ground.near, new THREE.MeshStandardMaterial({ color: map ? 0xffffff : 0x8fa06c, map, roughness: 1 }), "ground", undefined, 60);
    if (ground.far) mesh(ground.far, new THREE.MeshStandardMaterial({ color: 0x7f9366, roughness: 1 }), "hills", (x, z) => (Math.max(Math.abs(x), Math.abs(z)) < NEAR - 20 ? 80 : 4));   // under the near ground it lies well below it
    return { group, dispose() { for (const m of made) { m.geometry.dispose(); m.material.dispose(); } if (map) map.dispose(); group.removeFromParent(); } };
}

const hash = (a, b = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Where trees stand: [{ x, z, high, pine, known }]. Those the map has, and guesses: woods are full of them, parks have some, and most houses one or two. None in a house, on a road or in water (free says so). */
export function trees(p, free, { most = 7000 } = {}) {
    const out = [], put = (x, z, s, known = false) => { if (out.length < most && Math.abs(x) < NEAR - 30 && Math.abs(z) < NEAR - 30 && (known || free(x, z))) out.push({ x, z, high: (s.wood ? 9 : 6) + 6 * hash(x * 10, z * 10), pine: hash(z * 10, x * 10) < (s.wood ? 0.45 : 0.2), known }); };
    for (const t of p.trees || []) put(t[0], t[1], {}, true);
    p.houses.forEach((h, i) => { if (!h.pitched && !h.hip) return; for (let k = 0; k < 3; k++) { if (hash(i, k + 7) < 0.3) continue; const a = 6.2832 * hash(i, k), d = Math.sqrt(h.area) * 0.75 + 3 + 5 * hash(i, k + 3); put(h.centre[0] + d * Math.cos(a), h.centre[1] + d * Math.sin(a), {}); } });
    const size = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return Math.abs(a / 2); }, within = (r, x, z) => { let t = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) t = !t; return t; };
    const area = p.green.reduce((s, g) => s + size(g.ring) / (g.wood ? 1 : 9), 0), wide = Math.max(8.5, Math.sqrt(area / Math.max(1, most - out.length)) * 1.05);
    for (const g of p.green) { const s = g.wood ? wide : wide * 3, xs = g.ring.map((q) => q[0]), zs = g.ring.map((q) => q[1]), lo = (l) => Math.max(-NEAR, Math.min(...l)), hi = (l) => Math.min(NEAR, Math.max(...l)); for (let z = Math.floor(lo(zs) / s); z * s < hi(zs); z++) for (let x = Math.floor(lo(xs) / s); x * s < hi(xs); x++) { const X = (x + 0.15 + 0.7 * hash(x, z)) * s, Z = (z + 0.15 + 0.7 * hash(z, x + 9)) * s; if (within(g.ring, X, Z)) put(X, Z, g); } }
    return out;
}
/** The trees to draw, standing on the ground. */
export function drawTrees(THREE, list, at) {
    const group = new THREE.Group(), made = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
    const kind = (l, g, color, name, vary) => { if (!l.length) return; const i = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), l.length); l.forEach((t, k) => { const w = t.high * (t.pine ? 0.42 : 0.55); i.setMatrixAt(k, m.compose(v.set(t.x, at(t.x, t.z) - 0.2, t.z), q.setFromAxisAngle(up, 6.28 * hash(k, 5)), s.set(w, t.high, w))); c.set(color); if (vary) c.offsetHSL(0.03 * (hash(k, 1) - 0.5), 0, 0.07 * (hash(k, 2) - 0.5)); i.setColorAt(k, c); }); i.name = name; i.castShadow = true; i.receiveShadow = true; i.computeBoundingSphere(); group.add(i); made.push(i); };
    const pine = list.filter((t) => t.pine), leaf = list.filter((t) => !t.pine), trunk = () => new THREE.CylinderGeometry(0.045, 0.07, 0.5, 5, 1, true).translate(0, 0.25, 0);
    kind(pine, new THREE.ConeGeometry(0.5, 0.82, 7).translate(0, 0.59, 0), 0x3d5a35, "pines", true); kind(leaf, new THREE.IcosahedronGeometry(0.5, 1).scale(1, 0.66, 1).translate(0, 0.67, 0), 0x5f8240, "leaves", true); kind(list, trunk(), 0x6a5239, "trunks", false);
    return { group, dispose() { for (const i of made) { i.geometry.dispose(); i.material.dispose(); i.dispose(); } group.removeFromParent(); } };
}
