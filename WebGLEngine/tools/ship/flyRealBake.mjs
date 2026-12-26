// WebGLEngine/tools/ship/flyRealBake.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyReal-selfcheck.mjs
//
//   node tools/ship/flyRealBake.mjs --from <a clone of github.com/TuragaLab/flybody>            says what it would write
//   node tools/ship/flyRealBake.mjs --from <clone> --check                                      re-bakes and compares with what is committed; exit 1 if they differ
//   node tools/ship/flyRealBake.mjs --from <clone> --write                                      writes vendor/flybody/fly.json and vendor/flybody/fly.bin
//
// TURNS THE PUBLISHED FRUIT FLY MODEL INTO TWO SMALL FILES (registered first: docs/fly-real.md). Upstream is 85 text meshes (151 MB) and one MuJoCo model file. This reads them from
// a clone OUTSIDE this tree and writes the skeleton (bodies, joints, ranges, the authors' collision shapes) as JSON and the skin as one packed binary. It never goes on the network.
//
// WHAT IT CHANGES, which vendor/flybody/PROVENANCE.txt repeats (Apache-2.0 section 4(b)): lengths become millimetres; each mesh is moved into its own body's frame; positions are
// rounded to 16 bits across each mesh (a few hundredths of a micrometre); normals to 2 x 16 bits; equal corners are welded; and one number is added per vertex, the share of an open sky that point sees
// while the fly stands, its wings left out. Nothing is simplified: every triangle is kept, in its order.
//
// THE FILE fly.bin: positions (3 x uint16 a vertex), normals (2 x int16, octahedral), sky (uint8), then the triangles: for each corner, in order, how far its vertex is behind the newest one so far (0 is a new
// vertex), as a little-endian base-128 number. render/flyRealMesh.mjs reads it back. The same clone gives the same bytes on every run.
"use strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import { makeRig, restAngles, placeBodies, qrot, qnorm, qmul } from "../../render/flyRealRig.mjs";

const HERE = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(HERE), "../..");
export const OUT_DIR = path.join(ENG, "vendor", "flybody");
export const UPSTREAM = Object.freeze({ repo: "https://github.com/TuragaLab/flybody", commit: "d015e9bfe441bd90ae431bac24c55cb74bdbce26", assets: "flybody/fruitfly/assets", xml: "fruitfly.xml", xmlSha256: "d14946fd0311025ecca70c8eeb5de80e1fe18700d3072be37ecbb18d33d80fd8" });
const MM = 10;   // the model file is in centimetres (its meshes in millimetres, scaled by 0.1)
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex"), tidy = (x) => { const v = Number(x.toPrecision(12)); return v === 0 ? 0 : v; };

// ---- the model file: a small reader for the XML it uses (tags and attributes; no text, no entities) ----
export function parseXml(text) {
    const root = { tag: "", at: {}, kids: [] }, stack = [root], re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<(\/?)([A-Za-z_][\w.-]*)((?:\s+[\w:.-]+\s*=\s*"[^"]*")*)\s*(\/?)>/g; let m;
    while ((m = re.exec(text))) {
        if (!m[2]) continue;
        if (m[1]) { const top = stack.pop(); if (top.tag !== m[2]) throw new Error(`flyRealBake.parseXml: </${m[2]}> closes <${top.tag}>`); continue; }
        const at = {}; for (const a of m[3].matchAll(/([\w:.-]+)\s*=\s*"([^"]*)"/g)) at[a[1]] = a[2];
        const node = { tag: m[2], at, kids: [] }; stack[stack.length - 1].kids.push(node); if (!m[4]) stack.push(node);
    }
    if (stack.length !== 1) throw new Error("flyRealBake.parseXml: a tag was left open");
    return root;
}
const nums = (s) => s.trim().split(/\s+/).map(Number);

/** The rig, the list of meshes and the authors' collision shapes, read out of the model file. Lengths in millimetres. */
export function readRig(text) {
    const top = parseXml(text).kids.find((k) => k.tag === "mujoco"), find = (t) => top.kids.filter((k) => k.tag === t);
    // <default>: each class inherits its parent's attributes for a tag
    const classes = {}; const walkDefault = (node, inherited) => {
        const own = JSON.parse(JSON.stringify(inherited)); for (const k of node.kids) if (k.tag !== "default") own[k.tag] = { ...(own[k.tag] || {}), ...k.at };
        classes[node.at.class || "main"] = own; for (const k of node.kids) if (k.tag === "default") walkDefault(k, own);
    };
    for (const d of find("default")) walkDefault(d, {});
    const meshFile = {}; for (const a of find("asset")) for (const k of a.kids) if (k.tag === "mesh") meshFile[k.at.name] = k.at.file;
    const scale = nums(classes.main.mesh.scale); if (scale.some((s) => s !== 0.1)) throw new Error("flyRealBake.readRig: the meshes are not scaled by 0.1");
    const bodies = [], meshes = [], shapes = [];
    const attrs = (node, childclass) => ({ ...((classes[node.at.class || childclass || "main"] || {})[node.tag] || {}), ...node.at });
    const visit = (node, parent, childclass) => {
        const cls = node.at.childclass || childclass, b = { name: node.at.name, parent, pos: nums(node.at.pos || "0 0 0").map((x) => tidy(x * MM)), quat: nums(node.at.quat || "1 0 0 0"), joints: [] }; bodies.push(b);
        for (const k of node.kids) {
            if (k.tag === "joint") { const a = attrs(k, cls); if (a.pos || (a.type && a.type !== "hinge")) throw new Error(`flyRealBake.readRig: joint ${a.name} is not a plain hinge`); b.joints.push({ name: a.name, axis: nums(a.axis), range: nums(a.range), spring: Number(a.springref || 0) }); }
            if (k.tag === "geom") {
                const a = attrs(k, cls), place = { pos: nums(a.pos || "0 0 0").map((x) => tidy(x * MM)), quat: a.quat ? nums(a.quat) : a.euler ? eulerTurn(nums(a.euler)) : [1, 0, 0, 0] };
                if (a.mesh) { if (!meshFile[a.mesh]) throw new Error(`flyRealBake.readRig: no file for the mesh ${a.mesh}`); meshes.push({ name: a.mesh, body: b.name, mat: a.material, file: meshFile[a.mesh], ...place }); }
                else if (/_collision/.test(a.name || "")) shapes.push(shapeOf(a, b.name, place));
            }
        }
        for (const k of node.kids) if (k.tag === "body") visit(k, b.name, cls);
    };
    for (const w of find("worldbody")) for (const k of w.kids) if (k.tag === "body") visit(k, null, null);
    return { bodies, meshes, shapes };
}
const eulerTurn = (e) => [[1, 0, 0], [0, 1, 0], [0, 0, 1]].reduce((q, u, i) => qmul(q, [Math.cos(e[i] / 2), u[0] * Math.sin(e[i] / 2), u[1] * Math.sin(e[i] / 2), u[2] * Math.sin(e[i] / 2)]), [1, 0, 0, 0]);
function shapeOf(a, body, place) {
    const size = nums(a.size).map((x) => tidy(x * MM)), s = { name: a.name, body, type: a.type };
    if (a.fromto) { const f = nums(a.fromto).map((x) => tidy(x * MM)), d = [0, 1, 2].map((i) => f[i + 3] - f[i]), len = Math.hypot(...d), z = d.map((x) => x / len), c = z[2], q = c < -0.999999 ? [0, 1, 0, 0] : qnorm([1 + c, -z[1], z[0], 0]); return { ...s, size: [size[0], tidy(len / 2)], pos: [0, 1, 2].map((i) => tidy((f[i] + f[i + 3]) / 2)), quat: q.map(tidy) }; }
    return { ...s, size, pos: place.pos, quat: place.quat };
}

// ---- the meshes: triangle lists, every corner with its own position and normal ----
export function readObj(text, name) {
    const v = [], n = [], c = [];
    for (let at = 0, end; at < text.length; at = end + 1) {
        end = text.indexOf("\n", at); if (end < 0) end = text.length; const ch = text.charCodeAt(at), ch2 = text.charCodeAt(at + 1);
        if (ch === 118 && ch2 === 32) { const p = text.slice(at + 2, end).split(" "); v.push(+p[0], +p[1], +p[2]); }
        else if (ch === 118 && ch2 === 110) { const p = text.slice(at + 3, end).split(" "); n.push(+p[0], +p[1], +p[2]); }
        else if (ch === 102 && ch2 === 32) { const p = text.slice(at + 2, end).trim().split(" "); if (p.length !== 3) throw new Error(`flyRealBake.readObj: ${name} has a face with ${p.length} corners`); for (const s of p) { const k = s.split("/"); c.push(k[0] - 1, k[2] - 1); } }
    }
    return { v, n, c, tris: c.length / 6 };
}

export const octEncode = (x, y, z) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let a = x / s, b = y / s; if (z < 0) { const t = (1 - Math.abs(b)) * (a < 0 ? -1 : 1); b = (1 - Math.abs(a)) * (b < 0 ? -1 : 1); a = t; } return [Math.round(a * 32767), Math.round(b * 32767)]; };

/** One mesh: its corners in its body's frame (mm), rounded, welded and coded. */
export function packMesh(obj, place) {
    const q = qnorm(place.quat), nc = obj.c.length / 2, P = new Float64Array(nc * 3), N = new Float64Array(nc * 3), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < nc; i++) {
        const a = obj.c[i * 2] * 3, b = obj.c[i * 2 + 1] * 3, p = qrot(q, [obj.v[a], obj.v[a + 1], obj.v[a + 2]]), n = qrot(q, [obj.n[b], obj.n[b + 1], obj.n[b + 2]]);
        for (let k = 0; k < 3; k++) { const x = p[k] + place.pos[k]; P[i * 3 + k] = x; N[i * 3 + k] = n[k]; if (x < lo[k]) lo[k] = x; if (x > hi[k]) hi[k] = x; }
    }
    const from = lo.map((x) => tidy(x - 1e-9)), size = hi.map((x, k) => tidy(Math.max(x - from[k] + 1e-9, 1e-6))), pos = [], nrm = [], idx = [], seen = new Map(); let newest = -1;
    for (let i = 0; i < nc; i++) {
        const g = [0, 1, 2].map((k) => Math.min(65535, Math.max(0, Math.round((P[i * 3 + k] - from[k]) / size[k] * 65535)))), o = octEncode(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]), key = `${g[0]},${g[1]},${g[2]},${o[0]},${o[1]}`;
        let id = seen.get(key); if (id === undefined) { id = seen.size; seen.set(key, id); pos.push(g[0], g[1], g[2]); nrm.push(o[0], o[1]); newest = id; idx.push(0); } else idx.push(newest - id + 1);
    }
    return { lo: from, size, verts: seen.size, tris: obj.tris, pos, nrm, idx, P, N };
}
/** Whole numbers as little-endian base-128 bytes. */
export function varints(list) { const out = []; for (let v of list) { while (v > 127) { out.push((v & 127) | 128); v >>>= 7; } out.push(v); } return out; }

// ---- the sky each vertex sees: rays against every triangle of the standing fly but the wings' ----
const RAYS = 192, LIFT = 0.0025;
/** Directions over the upper half, more of them near the top (each counts the same for a flat floor), a fixed list. */
export function skyRays(n = RAYS) { const out = []; for (let i = 0; i < n; i++) { const z = Math.sqrt((i + 0.5) / n), r = Math.sqrt(1 - z * z), a = i * 2.399963229728653; out.push([r * Math.cos(a), r * Math.sin(a), z]); } return out; }
function buildTree(T) {   // a bounding-volume tree over the triangles in T (9 numbers each), split at the middle of the longest side's centres
    const n = T.length / 9, order = new Uint32Array(n), cen = new Float32Array(n * 3); for (let i = 0; i < n; i++) { order[i] = i; for (let k = 0; k < 3; k++) cen[i * 3 + k] = (T[i * 9 + k] + T[i * 9 + 3 + k] + T[i * 9 + 6 + k]) / 3; }
    const box = [], info = [], make = (a, b) => {
        const id = info.length / 2, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], cl = [Infinity, Infinity, Infinity], ch = [-Infinity, -Infinity, -Infinity]; info.push(0, 0); box.push(0, 0, 0, 0, 0, 0);
        for (let i = a; i < b; i++) { const t = order[i]; for (let c = 0; c < 9; c++) { const x = T[t * 9 + c], k = c % 3; if (x < lo[k]) lo[k] = x; if (x > hi[k]) hi[k] = x; } for (let k = 0; k < 3; k++) { const x = cen[t * 3 + k]; if (x < cl[k]) cl[k] = x; if (x > ch[k]) ch[k] = x; } }
        for (let k = 0; k < 3; k++) { box[id * 6 + k] = lo[k]; box[id * 6 + 3 + k] = hi[k]; }
        if (b - a <= 4) { info[id * 2] = a; info[id * 2 + 1] = b - a; return id; }
        const ext = [ch[0] - cl[0], ch[1] - cl[1], ch[2] - cl[2]], ax = ext[0] >= ext[1] && ext[0] >= ext[2] ? 0 : ext[1] >= ext[2] ? 1 : 2, mid = (cl[ax] + ch[ax]) / 2; let i = a, j = b - 1;
        while (i <= j) { if (cen[order[i] * 3 + ax] < mid) i++; else { const t = order[i]; order[i] = order[j]; order[j] = t; j--; } }
        if (i === a || i === b) { const s = Array.from(order.subarray(a, b)).sort((p, q) => cen[p * 3 + ax] - cen[q * 3 + ax] || p - q); order.set(s, a); i = (a + b) >> 1; }
        make(a, i); const right = make(i, b); info[id * 2] = right; info[id * 2 + 1] = 0; return id;
    };
    make(0, n); const S = new Float32Array(n * 9); for (let i = 0; i < n; i++) S.set(T.subarray(order[i] * 9, order[i] * 9 + 9), i * 9);
    return { box: new Float32Array(box), info: new Uint32Array(info), tri: S };
}
function blocked(tree, ox, oy, oz, dx, dy, dz) {
    const { box, info, tri } = tree, ix = 1 / dx, iy = 1 / dy, iz = 1 / dz, stack = blocked.stack; let sp = 0; stack[sp++] = 0;
    while (sp) {
        const id = stack[--sp], b = id * 6, x1 = (box[b] - ox) * ix, x2 = (box[b + 3] - ox) * ix, y1 = (box[b + 1] - oy) * iy, y2 = (box[b + 4] - oy) * iy, z1 = (box[b + 2] - oz) * iz, z2 = (box[b + 5] - oz) * iz;
        const near = Math.max(Math.min(x1, x2), Math.min(y1, y2), Math.min(z1, z2), 0), far = Math.min(Math.max(x1, x2), Math.max(y1, y2), Math.max(z1, z2)); if (!(near <= far)) continue;
        const count = info[id * 2 + 1]; if (!count) { stack[sp++] = info[id * 2]; stack[sp++] = id + 1; continue; }
        for (let t = info[id * 2], e = t + count; t < e; t++) {
            const o = t * 9, ax = tri[o], ay = tri[o + 1], az = tri[o + 2], e1x = tri[o + 3] - ax, e1y = tri[o + 4] - ay, e1z = tri[o + 5] - az, e2x = tri[o + 6] - ax, e2y = tri[o + 7] - ay, e2z = tri[o + 8] - az;
            const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det > -1e-14 && det < 1e-14) continue;
            const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
            const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue;
            if ((e2x * qx + e2y * qy + e2z * qz) * inv > 1e-5) return true;
        }
    }
    return false;
}
blocked.stack = new Uint32Array(256);
/** The share of the sky each point sees, weighted by how squarely it faces each direction: 0 to 255. `pts` and `nrm` are in the standing fly's frame. */
export function skySeen(tree, pts, nrm, from, to, rays = skyRays()) {
    const out = new Uint8Array(to - from);
    for (let i = from; i < to; i++) {
        const nx = nrm[i * 3], ny = nrm[i * 3 + 1], nz = nrm[i * 3 + 2], ox = pts[i * 3] + nx * LIFT, oy = pts[i * 3 + 1] + ny * LIFT, oz = pts[i * 3 + 2] + nz * LIFT; let all = 0, seen = 0;
        for (const [dx, dy, dz] of rays) { const c = nx * dx + ny * dy + nz * dz, w = (c > 0 ? c : 0) + 0.02; if (c <= 0 && w < 0.03) { all += w * 0.25; seen += w * 0.25 * (blocked(tree, pts[i * 3] - nx * LIFT, pts[i * 3 + 1] - ny * LIFT, pts[i * 3 + 2] - nz * LIFT, dx, dy, dz) ? 0 : 1); continue; } all += w; if (!blocked(tree, ox, oy, oz, dx, dy, dz)) seen += w; }
        out[i - from] = Math.round(255 * seen / all);
    }
    return out;
}

async function skyFor(scene, workers) {
    const n = scene.pts.length / 3, k = Math.max(1, Math.min(workers, 16)), out = new Uint8Array(n), chunk = Math.ceil(n / (k * 8)); let next = 0;
    const share = (a) => { const b = new Float32Array(new SharedArrayBuffer(a.byteLength)); b.set(a); return b; }, data = { sky: true, tris: share(scene.tris), pts: share(scene.pts), nrm: share(scene.nrm) };
    await Promise.all(Array.from({ length: k }, () => new Promise((done, fail) => {
        const w = new Worker(HERE, { workerData: data }), feed = () => { if (next >= n) { w.terminate().then(() => done(), fail); return; } const from = next, to = Math.min(n, next + chunk); next = to; w.postMessage({ from, to }); };
        w.on("message", (m) => { if (m.ready) return feed(); out.set(m.part, m.from); feed(); }); w.on("error", fail);
    })));
    return out;
}
if (!isMainThread && workerData && workerData.sky) {
    const tree = buildTree(workerData.tris); parentPort.postMessage({ ready: true });
    parentPort.on("message", ({ from, to }) => parentPort.postMessage({ from, part: skySeen(tree, workerData.pts, workerData.nrm, from, to) }));
}

/** Where each foot touches the ground when the fly stands at the model's zero pose: the lowest vertex of its claw. */
function feetOf(rigJson, packed) {
    const rig = makeRig(rigJson), at = placeBodies(rig, restAngles(rig)), feet = {};
    for (const [leg, side] of [["L", "left"], ["R", "right"]]) for (const t of [1, 2, 3]) {
        const body = `claw_T${t}_${side}`, i = rig.index[body], q = [0, 1, 2, 3].map((k) => at.q[i * 4 + k]); let best = null;
        for (const m of packed) if (m.body === body) for (let v = 0; v < m.verts; v++) { const p = [0, 1, 2].map((k) => m.lo[k] + m.pos[v * 3 + k] / 65535 * m.size[k]), z = qrot(q, p)[2] + at.p[i * 3 + 2]; if (!best || z < best.z) best = { z, p }; }
        feet[leg + t] = { body, point: best.p.map((x) => Number(x.toFixed(5))) };
    }
    return feet;
}

/** The whole bake. `assets` is the folder with fruitfly.xml and the meshes. Returns the two files and what was measured on the way. */
export async function bake(assets, { workers = os.cpus().length, sky = true } = {}) {
    const xml = fs.readFileSync(path.join(assets, UPSTREAM.xml)); if (sha(xml) !== UPSTREAM.xmlSha256) throw new Error(`flyRealBake: ${UPSTREAM.xml} is not the one at commit ${UPSTREAM.commit.slice(0, 9)}`);
    const { bodies, meshes, shapes } = readRig(xml.toString("utf8")), packed = meshes.map((m) => ({ ...packMesh(readObj(fs.readFileSync(path.join(assets, m.file), "latin1"), m.file), m), name: m.name, body: m.body, mat: m.mat }));
    const rigJson = { bodies }, rig = makeRig(rigJson), at = placeBodies(rig, restAngles(rig)), feet = feetOf(rigJson, packed);
    const verts = packed.reduce((s, m) => s + m.verts, 0), tris = packed.reduce((s, m) => s + m.tris, 0), pos = new Uint16Array(verts * 3), nrm = new Int16Array(verts * 2), pts = new Float32Array(verts * 3), dirs = new Float32Array(verts * 3), solid = [], codes = []; let v0 = 0;
    const list = packed.map((m) => {
        const b = rig.index[m.body], q = [0, 1, 2, 3].map((k) => at.q[b * 4 + k]), o = [0, 1, 2].map((k) => at.p[b * 3 + k]), stand = (p) => { const r = qrot(q, p); return [r[0] + o[0], r[1] + o[1], r[2] + o[2]]; };
        pos.set(m.pos, v0 * 3); nrm.set(m.nrm, v0 * 2);
        let newest = -1, corner = 0; const first = new Int32Array(m.verts);
        for (const c of m.idx) { const id = c === 0 ? ++newest : newest - c + 1; if (c === 0) first[id] = corner; corner++; }
        for (let v = 0; v < m.verts; v++) { const c = first[v], w = stand([m.P[c * 3], m.P[c * 3 + 1], m.P[c * 3 + 2]]), d = qrot(q, [m.N[c * 3], m.N[c * 3 + 1], m.N[c * 3 + 2]]); pts.set(w, (v0 + v) * 3); dirs.set(d, (v0 + v) * 3); }
        if (!/^wing/.test(m.body)) for (let c = 0; c < m.idx.length; c++) solid.push(...stand([m.P[c * 3], m.P[c * 3 + 1], m.P[c * 3 + 2]]));
        const code = varints(m.idx); codes.push(code); const row = { name: m.name, body: m.body, mat: m.mat, lo: m.lo, size: m.size, v0, verts: m.verts, tris: m.tris, bytes: code.length }; v0 += m.verts; return row;
    });
    const seen = sky ? await skyFor({ tris: Float32Array.from(solid), pts, nrm: dirs }, workers) : new Uint8Array(verts), idx = Buffer.from(codes.flat()), buf = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
    const parts = { pos: buf(pos), nrm: buf(nrm), sky: buf(seen), idx }, bin = Buffer.concat(Object.values(parts)), sections = {}; let off = 0; for (const [k, b] of Object.entries(parts)) { sections[k] = [off, b.length]; off += b.length; }
    const head = {
        what: "the fruit fly body model of TuragaLab/flybody, packed for a browser page by tools/ship/flyRealBake.mjs", licence: "Apache-2.0 (LICENSE beside this file)", upstream: { repo: UPSTREAM.repo, commit: UPSTREAM.commit, file: `${UPSTREAM.assets}/${UPSTREAM.xml}`, sha256: UPSTREAM.xmlSha256 },
        changed: "millimetres; meshes moved into their bodies' frames, positions rounded to 16 bits a mesh, normals to 2 x 16 bits, equal corners welded; `sky` and `feet` added. Every triangle is kept.",
        frame: "+x forward (the head), +y left, +z up; turns are w, x, y, z", bin: { file: "fly.bin", bytes: bin.length, sha256: sha(bin), verts, tris, sections },
    };
    const one = (o) => JSON.stringify(o), json = `{\n${Object.entries(head).map(([k, v]) => `${one(k)}: ${one(v)},`).join("\n")}\n"feet": ${one(feet)},\n"bodies": [\n${bodies.map(one).join(",\n")}\n],\n"meshes": [\n${list.map(one).join(",\n")}\n],\n"shapes": [\n${shapes.map(one).join(",\n")}\n]\n}\n`;
    return { bin, json, sections, verts, tris, packed, scene: { solid, pts, dirs }, xml };
}

export const findClone = (from) => { for (const d of [from, path.join(from || "", UPSTREAM.assets)]) if (d && fs.existsSync(path.join(d, UPSTREAM.xml))) return d; return null; };

if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === HERE) {
    const arg = process.argv.slice(2), at = arg.indexOf("--from"), from = at >= 0 ? arg[at + 1] : null, assets = findClone(from), known = new Set(["--from", "--write", "--check"]);
    const odd = arg.filter((a, i) => !known.has(a) && !(at >= 0 && i === at + 1)); if (odd.length) { console.error(`flyRealBake: unknown option ${odd.join(" ")}`); process.exit(2); }
    if (!assets) { console.error("flyRealBake: --from <a clone of github.com/TuragaLab/flybody> is needed; this tool does not go on the network"); process.exit(2); }
    const t0 = performance.now(), r = await bake(assets), files = { "fly.json": Buffer.from(r.json), "fly.bin": r.bin };
    console.log(`[flyreal] ${r.tris} triangles, ${r.verts} vertices, ${(performance.now() - t0).toFixed(0)} ms; ${Object.entries(r.sections).map(([k, s]) => `${k} ${s[1]}`).join(", ")} bytes`);
    let differ = 0;
    for (const [name, b] of Object.entries(files)) {
        const f = path.join(OUT_DIR, name), old = fs.existsSync(f) ? fs.readFileSync(f) : null, same = !!old && old.equals(b); if (!same) differ++;
        if (arg.includes("--write") && !same) { fs.mkdirSync(OUT_DIR, { recursive: true }); fs.writeFileSync(f, b); }
        console.log(`[flyreal] ${name}  ${b.length} bytes  sha256 ${sha(b)}  ${same ? "same as committed" : arg.includes("--write") ? "written" : old ? "DIFFERS from the file on disk" : "not on disk yet"}`);
    }
    if (arg.includes("--check") && differ) process.exit(1);
}
