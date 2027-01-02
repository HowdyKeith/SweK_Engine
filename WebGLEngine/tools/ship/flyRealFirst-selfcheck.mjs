#!/usr/bin/env node
// WebGLEngine/tools/ship/flyRealFirst-selfcheck.mjs -- 2027-01-01 -- the lifelike fly's first picture (registered first: docs/fly-real-first-picture.md, rows FP1 to FP4; FP5 to FP7 are read by flyRealCost-selfcheck.mjs on the rig).
//   1  the model's build, written out for speed, against the older spelling, which is kept here as it stood: hers and his, byte for byte
//   2  render/flyRealRoom.mjs: the file, half of it, another in its place, none
//   3  the fly lit by the file and by the room drawn on the spot, on the real card where there is one; and the page's own start
// Run: node tools/ship/flyRealFirst-selfcheck.mjs (about 20 s). SWEK_FIRST_PART=1..3: that part alone, for the planted faults.
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as N from "../../render/flyRealMesh.mjs";
import { maleOf } from "../../render/flyRealMale.mjs";
import { ROOM, loadRoom } from "../../render/flyRealRoom.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { hardwareLadder, climb, probeRenderer, SOFT } from "./hardwareLadder.mjs";
import { exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), t0 = performance.now(), only = process.env.SWEK_FIRST_PART || ""; let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}   [${((performance.now() - t0) / 1000).toFixed(1)} s]`), wanted = (n) => !only || only === n;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });

// ---- the older spelling, as it stood on 2026-12-31 (only the names of what it borrows from the module are changed)
const older = (() => {
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function octDecode(a, b) {
    let x = a / 32767, y = b / 32767; const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) { const t = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = t; }
    const n = Math.hypot(x, y, z) || 1; return [x / n, y / n, z / n];
}

/** Reads the packed fly. `buffer` is the ArrayBuffer of fly.bin; every length is checked against what fly.json says. */
function decodeFly(json, buffer) {
    const B = json.bin, S = B.sections; if (buffer.byteLength !== B.bytes) throw new Error(`flyRealMesh.decodeFly: fly.bin has ${buffer.byteLength} bytes and fly.json says ${B.bytes}`);
    const names = Object.fromEntries(json.bodies.map((b, i) => [b.name, i])), raw = new Uint16Array(buffer.slice(S.pos[0], S.pos[0] + S.pos[1])), oct = new Int16Array(buffer.slice(S.nrm[0], S.nrm[0] + S.nrm[1])), sky = new Uint8Array(buffer.slice(S.sky[0], S.sky[0] + S.sky[1])), code = new Uint8Array(buffer, S.idx[0], S.idx[1]);
    const pos = new Float32Array(B.verts * 3), nrm = new Float32Array(B.verts * 3), bone = new Uint8Array(B.verts), index = new Uint32Array(B.tris * 3), meshes = []; let c = 0, at = 0;
    for (const m of json.meshes) {
        const b = names[m.body]; if (b === undefined) throw new Error(`flyRealMesh.decodeFly: ${m.name} hangs on ${m.body}, which is not a body`);
        for (let v = m.v0; v < m.v0 + m.verts; v++) { bone[v] = b; const n = octDecode(oct[v * 2], oct[v * 2 + 1]); for (let k = 0; k < 3; k++) { pos[v * 3 + k] = m.lo[k] + raw[v * 3 + k] / 65535 * m.size[k]; nrm[v * 3 + k] = n[k]; } }
        const first = at, end = c + m.bytes; let newest = -1;
        for (let i = 0; i < m.tris * 3; i++) { let v = 0, s = 0, x; do { x = code[c++]; v |= (x & 127) << s; s += 7; } while (x & 128); const id = v === 0 ? ++newest : newest - v + 1; if (id < 0 || id >= m.verts) throw new Error(`flyRealMesh.decodeFly: ${m.name} points at vertex ${id} of ${m.verts}`); index[at++] = m.v0 + id; }
        if (c !== end || newest !== m.verts - 1) throw new Error(`flyRealMesh.decodeFly: ${m.name} ends at byte ${c}, not ${end}, with ${newest + 1} of ${m.verts} vertices`);
        meshes.push({ ...m, bone: b, i0: first });
    }
    return { verts: B.verts, tris: B.tris, pos, raw, nrm, sky, bone, index, meshes };
}
const u16 = (x) => Math.round(clamp01(x) * 65535), u8 = (x) => Math.round(clamp01(x) * 255), i8 = (x) => Math.round(Math.max(-1, Math.min(1, x)) * 127), i16 = (x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767);
const blank = (n) => ({ n, position: new Float32Array(n * 3), normal: new Int16Array(n * 4), paint: new Uint16Array(n * 4), shine: new Uint8Array(n * 4), meta: new Uint8Array(n * 4), round: new Int8Array(n * 4) });
/** The solid skin: every mesh but the wings', as one set of arrays and one list of triangles. */
function buildSkin(json, fly, { surface = N.surfaceOf } = {}) {
    const list = fly.meshes.filter((m) => !/^wing/.test(m.body)), n = list.reduce((s, m) => s + m.verts, 0), t = list.reduce((s, m) => s + m.tris, 0), o = blank(n), index = new Uint32Array(t * 3); let v0 = 0, i0 = 0;
    for (const m of list) {
        const eyes = m.mat === "red" ? eyeBalls(fly, m) : null;
        for (let v = 0; v < m.verts; v++) {
            const s = m.v0 + v, d = v0 + v, u = [0, 1, 2].map((k) => fly.raw[s * 3 + k] / 65535), f = surface(m.name, m.mat, u);
            for (let k = 0; k < 3; k++) { o.position[d * 3 + k] = fly.pos[s * 3 + k]; o.normal[d * 4 + k] = i16(fly.nrm[s * 3 + k]); o.paint[d * 4 + k] = u16(f.rgb[k]); }
            o.paint[d * 4 + 3] = u16(f.thin); o.shine.set([u8(f.rough), u8(f.coat), u8(f.coatRough), u8(f.sheen)], d * 4); o.meta.set([m.bone, fly.sky[s], u8(f.bump), u8(f.eye)], d * 4);
            if (eyes) { const r = eyes(fly.pos[s * 3], fly.pos[s * 3 + 1], fly.pos[s * 3 + 2]); o.round.set([i8(r[0]), i8(r[1]), i8(r[2]), 0], d * 4); }
        }
        for (let i = 0; i < m.tris * 3; i++) index[i0 + i] = fly.index[m.i0 + i] - m.v0 + v0;
        v0 += m.verts; i0 += m.tris * 3;
    }
    return { ...o, index, tris: t };
}
/** The outward direction of each eye as a smooth egg shape, which is what the dark spot in a fly's eye follows; the facets' own normals are far too rough for it. */
function eyeBalls(fly, m) {
    // the two eyes lie on either side of the head's own middle plane: x in the head's frame
    const box = { 1: [[9, 9, 9], [-9, -9, -9]], "-1": [[9, 9, 9], [-9, -9, -9]] };
    for (let v = m.v0; v < m.v0 + m.verts; v++) { const [lo, hi] = box[fly.pos[v * 3] < 0 ? -1 : 1]; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], fly.pos[v * 3 + k]); hi[k] = Math.max(hi[k], fly.pos[v * 3 + k]); } }
    return (x, y, z) => { const [lo, hi] = box[x < 0 ? -1 : 1], p = [x, y, z], g = [0, 1, 2].map((k) => (p[k] - (lo[k] + hi[k]) / 2) / ((hi[k] - lo[k]) / 2) ** 2), l = Math.hypot(...g) || 1; return g.map((c) => c / l); };
}
function buildWings(json, fly) {
    const kind = (m) => (m.mat === "membrane" ? 0 : 1), list = fly.meshes.filter((m) => /^wing/.test(m.body)).sort((a, b) => kind(a) - kind(b) || (a.body < b.body ? -1 : 1)), split = list.filter((m) => !kind(m)).reduce((s, m) => s + m.tris, 0);
    const n = list.reduce((s, m) => s + m.verts, 0), t = list.reduce((s, m) => s + m.tris, 0), o = blank(n), index = new Uint32Array(t * 3); let v0 = 0, i0 = 0;
    for (const m of list) {
        const clear = m.mat === "membrane", f = clear ? { rgb: N.COLOURS.wing, rough: 0.20, bump: 1 } : N.surfaceOf(m.name, m.mat, [0, 0, 0]);
        for (let v = 0; v < m.verts; v++) {
            const s = m.v0 + v, d = v0 + v; for (let k = 0; k < 3; k++) { o.position[d * 3 + k] = fly.pos[s * 3 + k]; o.normal[d * 4 + k] = i16(fly.nrm[s * 3 + k]); o.paint[d * 4 + k] = u16(f.rgb[k]); o.round[d * 4 + k] = i8(fly.raw[s * 3 + k] / 65535); }
            o.shine.set([u8(f.rough), 0, 0, 0], d * 4); o.meta.set([m.bone, 255, u8(f.bump), clear ? 255 : 0], d * 4);
        }
        for (let i = 0; i < m.tris * 3; i++) index[i0 + i] = fly.index[m.i0 + i] - m.v0 + v0;
        v0 += m.verts; i0 += m.tris * 3;
    }
    return { ...o, index, tris: t, split };
}
const GROW = Object.freeze([
    [/^coxa/, 46, 0.050, 0.0016, 0.42, 0, null, 0.12], [/^femur/, 300, 0.040, 0.0015, 0.36, 11, null, 0.12], [/^tibia/, 330, 0.042, 0.0015, 0.34, 11, null, 0.12],
    [/^tarsus_T\d_1/, 90, 0.028, 0.0013, 0.36, 9, null, 0.12], [/^tarsus_T\d_[234]/, 42, 0.028, 0.0013, 0.36, 9, null, 0.12],
    [/^abdomen_\d$/, 210, 0.052, 0.0018, 0.26, 0, null, 0.08], [/^abdomen_\d$/, 60, 0.095, 0.0026, 0.24, 0, (u) => u[1] > 0.80, 0.06], [/^abdomen_\d_lower/, 46, 0.050, 0.0016, 0.30, 0, null, 0.12],
    [/^antenna_(left|right)$/, 420, 0.011, 0.0006, 1, 0, null, 0.35], [/^haltere/, 60, 0.011, 0.0006, 1, 0, null, 0.30], [/^head$/, 420, 0.016, 0.0008, 1, 0, null, 0.50], [/^head_red/, 1500, 0.012, 0.0006, 1, 0, null, 0.10],
]);
function growBristles(json, fly, { seed = 7, segments = 4, sides = 4, share = 1, extra = [] } = {}) {
    const next = N.counter(seed), hairs = [], unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, bell = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(6.283185307179586 * next());
    for (const [which, count, length, width, lean, rows, only, untidy] of GROW) for (const m of fly.meshes) {
        if (!which.test(m.name)) continue;
        // where along the running total of areas a throw lands picks the triangle, so big triangles get more
        const total = new Float64Array(m.tris), P = fly.pos, I = fly.index; let sum = 0, mid = [0, 0, 0];
        for (let t = 0; t < m.tris; t++) { const [a, b, c] = [0, 1, 2].map((k) => I[m.i0 + t * 3 + k] * 3), e = [0, 1, 2].map((k) => P[b + k] - P[a + k]), f = [0, 1, 2].map((k) => P[c + k] - P[a + k]); sum += Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]); total[t] = sum; for (let k = 0; k < 3; k++) mid[k] += (P[a + k] + P[b + k] + P[c + k]) / 3 / m.tris; }
        const along = (m.lo[1] + m.lo[1] + m.size[1]) >= 0 ? 1 : -1; let grown = 0;
        for (let tries = 0; grown < count && tries < count * 14; tries++) {
            const at = next() * sum; let lo = 0, hi = m.tris - 1; while (lo < hi) { const k = (lo + hi) >> 1; if (total[k] < at) lo = k + 1; else hi = k; }
            let a = next(), b = next(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const w = [1 - a - b, a, b], v = [0, 1, 2].map((k) => I[m.i0 + lo * 3 + k]), blend = (A, s) => [0, 1, 2].map((k) => w[0] * A[v[0] * 3 + k] * s + w[1] * A[v[1] * 3 + k] * s + w[2] * A[v[2] * 3 + k] * s);
            const root = blend(P, 1), n = unit(blend(fly.nrm, 1)), u = blend(fly.raw, 1 / 65535), wild = [bell(), bell(), bell()], stretch = 0.75 + 0.5 * next(), side = [bell(), bell(), bell()], luck = next();
            if (rows) { const turn = Math.atan2(root[2] - mid[2], root[0] - mid[0]) / 6.283185307179586 * rows; if (Math.abs(turn - Math.round(turn)) >= 0.13) continue; }
            if (only && !only(u)) continue;
            grown++; if (luck >= share) continue;
            const lie = lean === 1 ? n : unit([lean * n[0], lean * n[1] + (1 - lean) * along, lean * n[2]]), d = unit([0, 1, 2].map((k) => lie[k] + untidy * wild[k]));
            hairs.push({ bone: m.bone, sky: (fly.sky[v[0]] + fly.sky[v[1]] + fly.sky[v[2]]) / 3, root: root.map((x, k) => x - n[k] * width * 0.5), d, n, len: length * stretch, width, side });
        }
    }
    hairs.push(...extra); const ring = segments + 1, per = ring * sides, o = blank(hairs.length * per), index = new Uint32Array(hairs.length * segments * sides * 6); let i = 0;
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    hairs.forEach((h, k) => {
        const s1 = unit(cross(h.d, h.n.map((x, j) => x + 1e-3 * h.side[j]))), s2 = cross(h.d, s1); let bend = unit(cross(s1, h.d)); if (bend[0] * h.n[0] + bend[1] * h.n[1] + bend[2] * h.n[2] > 0) bend = bend.map((x) => -x);   // a hair curves back down toward the skin
        const v0 = k * per;
        for (let r = 0; r < ring; r++) {
            const t = h.blunt ? 1 - (1 - r / segments) ** 2.2 : r / segments, c = [0, 1, 2].map((j) => h.root[j] + h.d[j] * h.len * t + bend[j] * 0.20 * h.len * t * t), rad = h.width * (h.blunt ? Math.sqrt(Math.max(0, 1 - t ** 10)) : 1 - 0.93 * t), rgb = h.rgb || N.COLOURS.hair;
            for (let q = 0; q < sides; q++) {
                const a = q / sides * 6.283185307179586, n = [0, 1, 2].map((j) => Math.cos(a) * s1[j] + Math.sin(a) * s2[j]), v = v0 + r * sides + q;
                for (let j = 0; j < 3; j++) { o.position[v * 3 + j] = c[j] + rad * n[j]; o.normal[v * 4 + j] = i16(n[j]); o.paint[v * 4 + j] = u16(rgb[j]); }
                o.shine.set([u8(0.38), 0, 0, 0], v * 4); o.meta.set([h.bone, h.sky, 0, 0], v * 4);
                if (r < segments) { const e = (q + 1) % sides, A = v, B = v + sides, D = v0 + (r + 1) * sides + e, E = v0 + r * sides + e; index.set([A, B, D, A, D, E], i); i += 6; }
            }
        }
    });
    return { ...o, index, tris: index.length / 3, hairs: hairs.length };
}
return { decodeFly, buildSkin, buildWings, growBristles };
})();

if (wanted("1")) {
    sec("1. THE MODEL'S BUILD, WRITTEN OUT"); const json = JSON.parse(fs.readFileSync(path.join(ENG, "vendor/flybody/fly.json"), "utf8")), raw = fs.readFileSync(path.join(ENG, "vendor/flybody/fly.bin")), buffer = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
    const differ = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => (ArrayBuffer.isView(a[k]) && ArrayBuffer.isView(b[k]) ? a[k].constructor !== b[k].constructor || Buffer.compare(Buffer.from(a[k].buffer, a[k].byteOffset, a[k].byteLength), Buffer.from(b[k].buffer, b[k].byteOffset, b[k].byteLength)) !== 0 : JSON.stringify(a[k]) !== JSON.stringify(b[k])));
    const all = (M, male) => { const s = performance.now(), fly = M.decodeFly(json, buffer), w = male ? maleOf(json, fly) : { json, fly }, skin = M.buildSkin(w.json, w.fly, { surface: w.surface }), wings = M.buildWings(w.json, w.fly), hair = M.growBristles(w.json, w.fly, { extra: w.extra }); return { fly, skin, wings, hair, ms: performance.now() - s, w }; };
    for (const male of [false, true]) { const a = all(N, male), b = all(older, male), off = ["fly", "skin", "wings", "hair"].map((k) => [k, differ(a[k], b[k])]).filter(([, l]) => l.length); ok(`!! FP1: ${male ? "his" : "her"} points, skin, wings and hairs are byte for byte what they were`, !off.length && a.hair.hairs > 10000 && a.skin.n > 130000, off.length ? JSON.stringify(off) : `${a.hair.hairs} hairs, ${a.skin.n} points, ${a.ms.toFixed(0)} ms against ${b.ms.toFixed(0)}`); }
    const fly = N.decodeFly(json, buffer), ways = [{ seed: 3 }, { share: 0.4 }, { segments: 6, sides: 3 }, { segments: 1, sides: 5, share: 0.7, seed: 12 }]; ok("and the hairs grown another way too: another seed, fewer, more and fewer steps and sides", ways.every((o) => !differ(N.growBristles(json, fly, o), older.growBristles(json, fly, o)).length));
    const line = { ...fly, raw: fly.raw.slice() }, legs = fly.meshes.filter((m) => /^(femur|abdomen)/.test(m.name)); for (const m of legs) for (let v = 0; v < m.verts; v++) { const i = (m.v0 + v) * 3; line.raw[i + (v >> 8) % 3] = (v * 977) % 65536; for (let k = 0; k < 3; k++) if (k !== (v >> 8) % 3) line.raw[i + k] = 30000; } ok("and points that differ from their neighbour in one direction alone are still painted each by its own place", !differ(N.buildSkin(json, line), older.buildSkin(json, line)).length);
    const next = N.counter(5), some = () => (next() * 2 - 1) * 10 ** (next() * 30 - 20); let bad = 0; for (let i = 0; i < 300000; i++) { const x = some(), y = i % 7 ? some() : 0, z = i % 5 ? some() : x; if (!Object.is(N.length3(x, y, z), Math.hypot(x, y, z))) bad++; }
    const odd = [[0, 0, 0], [NaN, 1, 1], [1, NaN, 2], [1, 2, NaN], [NaN, NaN, 1], [Infinity, 1, 2], [1, -Infinity, 0], [-0, 0, -0]]; ok("length3 is Math.hypot, bit for bit: 300,000 threes, and none, no number and no end", bad === 0 && odd.every((v) => Object.is(N.length3(...v), Math.hypot(...v))), `${bad} differ`);
    const names = new Map(json.meshes.map((m) => [m.name + "|" + m.mat, m])), U = [[0, 0, 0], [1, 1, 1], [0.5, 0.9, 0.2], [0.1, 0.45, 0.8]], him = maleOf(json, fly).surface, moves = [N.surfaceOf, him].flatMap((f) => [...names.values()].filter((m) => f(m.name, m.mat, U[0]).same && U.some((u) => JSON.stringify(f(m.name, m.mat, u)) !== JSON.stringify(f(m.name, m.mat, U[0])))).map((m) => m.name)); ok("a surface that says it is the same all over a mesh is", !moves.length && [...names.values()].some((m) => N.surfaceOf(m.name, m.mat, U[0]).same), moves.slice(0, 5).join());
}

const file = fs.readFileSync(path.join(ENG, ROOM.url)), KINDS = { ".mjs": "text/javascript", ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".css": "text/css" };
// what is served in the file's place: x-room, or ?as= from node
const ROOMS = { half: () => file.subarray(0, file.length >> 1), other: () => fs.readFileSync(path.join(ENG, "render/flyRealThin.bin")), small: () => zlib.deflateSync(Buffer.alloc(4096)), none: () => null, slow: () => file };
const srv = http.createServer((q, s) => {
    const u = new URL(q.url, "http://x"), p = decodeURIComponent(u.pathname), as = q.headers["x-room"] || u.searchParams.get("as") || ""; if (p === "/lab.html") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>lab</title><body>"); }
    if (p === ROOM.url && ROOMS[as]) { const b = ROOMS[as](); if (!b) { s.writeHead(404); return s.end("no"); } s.writeHead(200, { "Content-Type": "application/octet-stream" }); return as === "slow" ? setTimeout(() => s.end(b), 1500) : s.end(b); }
    const f = path.join(ENG, p); if (!f.startsWith(ENG + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); } s.writeHead(200, { "Content-Type": KINDS[path.extname(f)] || "application/octet-stream" }); s.end(fs.readFileSync(f));
}); await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const origin = `http://127.0.0.1:${srv.address().port}`;

if (wanted("2")) {
    sec("2. THE FILE"); const url = origin + ROOM.url, a = await loadRoom({ url }); ok("the file unpacks to the picture's size, every number of it a light: none below 0, none without end", a && a.length === ROOM.width * ROOM.height * 4 && a.every((v) => v < 0x7c00), a ? `${file.length} bytes for ${a.length} numbers` : "null");
    for (const [as, words] of [["half", "half of it"], ["other", "another file in its place"], ["small", "a smaller picture"], ["none", "no file"]]) ok(`${words}: nothing, and no error thrown`, (await loadRoom({ url: url + "?as=" + as })) === null);
    ok("an address nobody answers: nothing", (await loadRoom({ url: "http://127.0.0.1:9/x" })) === null); const D = globalThis.DecompressionStream; globalThis.DecompressionStream = undefined; const without = await loadRoom({ url }); globalThis.DecompressionStream = D; ok("a browser that cannot unpack: nothing", without === null);
}

/** In the page: the fly lit by the file and the fly lit by the room drawn here, as the page makes them both, and how far the pictures are apart. */
const LAB = async ({ W, H, shots }) => {
    const [{ loadParts }, { createLook }, { loadRoom, ROOM }, { makeRig }, { makePoser }, { VIEWS, cameraOf, finenessOf }] = await Promise.all(["/ui/flyRealStage.mjs", "/render/flyRealLook.mjs", "/render/flyRealRoom.mjs", "/render/flyRealRig.mjs", "/render/flyRealPose.mjs", "/ui/flyRealPace.mjs"].map((x) => import(x)));
    const parts = await loadParts(), rig = makeRig(parts.rig), poser = makePoser(rig), wings = { left: rig.index.wing_left, right: rig.index.wing_right }, viewOf = (state, t) => { const p = poser.partsOf(poser.poseOf(state, t)); return { ...p, ...cameraOf(VIEWS.whole, W / H, p.lift, rig.size), turn: 0, ground: [p.slide, 0], spread: 3.4, sharp: 0 }; };
    const make = async (room) => { const canvas = document.createElement("canvas"), l = createLook({ canvas, room, bodies: rig.n, wingBodies: wings }); l.resize(W, H, finenessOf(W, H, 0).scale); await l.rehearse(viewOf("rest", 0)); l.fill(parts); return l; }, numbers = await loadRoom(), A = await make(Promise.resolve(numbers)), B = await make(null), C = await make(Promise.resolve(new Uint16Array(ROOM.width * ROOM.height * 4).fill(0x3800)));
    const shot = (l, v, n) => { const g = l.renderer.getContext(), a = new Uint8Array(W * H * 4); l.restart(); l.live(v); for (let i = 0; i < n; i++) l.settle(v); l.show(n ? 1 : 0); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, a); return a; }, out = [];
    for (const [state, t, n] of shots) { const v = viewOf(state, t), a = shot(A, v, n), b = shot(B, v, n), c = shot(C, v, n), on = A.cover(v); let dots = 0, most = 0, sum = 0, by = 0, grey = 0, away = 0; for (let i = 0; i < W * H; i++) for (let k = 0; k < 3; k++) { const d = Math.abs(a[4 * i + k] - b[4 * i + k]); if (on[i]) { dots++; sum += d; if (d > most) most = d; if (d > 2) by++; grey += Math.abs(c[4 * i + k] - b[4 * i + k]); } else if (d > away) away = d; } out.push({ state, n, dots: dots / 3, most, mean: sum / dots, by, away, grey: grey / dots }); }
    // the two rooms themselves: where the file and the one drawn here are furthest apart, as a share of the light there
    const here = A.roomHere(), half = (x) => { const e = (x >> 10) & 31, m = x & 1023; return (e ? 2 ** (e - 15) * (1 + m / 1024) : 2 ** -14 * (m / 1024)); }; let far = 0; for (let i = 0; i < here.length; i++) if (i % 4 < 3) far = Math.max(far, Math.abs(half(here[i]) - half(numbers[i])) / Math.max(0.05, half(here[i]))); return { out, from: [A.roomFrom, B.roomFrom], errors: [A, B].map((l) => l.renderer.getContext().getError()), far, renderer: (() => { const g = A.renderer.getContext(), e = g.getExtension("WEBGL_debug_renderer_info"); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ""; })() };
};
if (wanted("3")) {
    sec("3. THE PICTURES, AND THE PAGE'S START"); const { chromium, how } = resolvePlaywright(createRequire(import.meta.url)), why = browserSkipReason({ chromium, how });
    if (why) console.log(`  SKIP  ${why}`); else {
        const { won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args)), card = !!won && !SOFT.test(won.renderer), args = card ? rung.args : webglLaunchArgs().args, CARD = () => { const P = WebGL2RenderingContext.prototype, g = P.getParameter; P.getParameter = function (x) { return x === 37446 ? "ANGLE (a card, for a gate)" : g.call(this, x); }; };
        const visit = async (url, f, { a, as = "", w = 420, h = 230, page = false } = {}) => { const b = await chromium.launch({ headless: true, executablePath: HEADLESS_SHELL, args }), wrong = []; try { const c = await b.newContext({ viewport: { width: w, height: h }, extraHTTPHeaders: as ? { "x-room": as } : {} }), p = await c.newPage(); p.setDefaultTimeout(120000); p.on("pageerror", (e) => wrong.push(String(e.message).slice(0, 200))); if (page && !card) await p.addInitScript(CARD); await p.goto(origin + url); return { ...(await f(p, a)), wrong }; } finally { await b.close(); } };
        const open = (as) => visit("/fly-real.html?embed=1", async (p) => { await p.waitForFunction(() => window.__flyRealReady === true, null, { polling: 30 }); return p.evaluate(() => ({ ready: __flyReal.ready, from: __flyReal.stage.look.roomFrom, lit: __flyReal.stage.look.lit, at: Object.fromEntries(performance.getEntriesByType("mark").filter((m) => m.name.startsWith("fly:")).map((m) => [m.name.slice(4), m.startTime])) })); }, { as, page: true });
        const jobs = [() => visit("/lab.html", (p) => p.evaluate(LAB, { W: 420, H: 230, shots: [["rest", 0.5, 0], ["walk", 1.1, 0], ["flight", 1.3, 0], ["rest", 0.5, 4]] })), () => visit("/lab.html", (p) => p.evaluate(LAB, { W: 1280, H: 720, shots: [["rest", 0.5, 0], ["flight", 1.3, 0]] })), () => open(""), () => open("half"), () => open("none"), () => open("slow")], got = [], run = async () => { while (jobs.length) { const i = 6 - jobs.length, f = jobs.shift(); got[i] = await f(); } }; await Promise.all([run(), run(), run()]);
        const [small, large, good, half, none, slow] = got, rows = [...small.out, ...large.out], say = (f) => rows.map(f).join(", "); console.log(`  ----  ${small.renderer}; the two rooms are at most ${(100 * small.far).toFixed(2)} percent of the light apart`);
        ok("!! FP3: lit by the file, no dot of the fly differs by more than 2 of 255 from the one lit on the spot: at rest, walking, in the air, settled, small and large", rows.every((r) => r.dots > 3000 && r.by === 0), say((r) => `${r.state}${r.n ? " settled" : ""} ${r.most}`)); ok("and the rest of the picture neither", rows.every((r) => r.away <= 2), say((r) => r.away));
        ok("the one was lit by the file and the other on the card, with no error of WebGL", [small, large].every((x) => x.from.join() === "file,card" && x.errors.every((e) => e === 0) && !x.wrong.length), JSON.stringify([small.from, small.errors, small.wrong, large.wrong])); ok("and a room of one even grey would have been seen", rows.every((r) => r.grey > 20 * Math.max(r.mean, 0.02)), say((r) => `${r.grey.toFixed(1)} against ${r.mean.toFixed(3)}`));
        ok("the page lights its fly by the file", good.ready && good.lit && good.from === "file" && !good.wrong.length, JSON.stringify([good.from, good.wrong])); ok("!! FP4: with half the file, and with none, the fly is there and lit on the card", [half, none].every((x) => x.ready && x.lit && x.from === "card" && !x.wrong.length), JSON.stringify([half, none].map((x) => [x.from, x.wrong]))); ok("a file that comes late is waited for", slow.ready && slow.from === "file" && slow.at.room - slow.at.script >= 1400, `${(slow.at.room - slow.at.script).toFixed(0)} ms`);
        ok("the model's worker has begun before the page asks which card there is, and the card's side is made after that", [good, half, none].every((x) => x.at.script <= x.at.begun && x.at.begun <= x.at.card && x.at.card <= x.at.context && x.at.context <= x.at.asked), JSON.stringify(Object.fromEntries(Object.entries(good.at).map(([k, v]) => [k, Math.round(v)]))));
    }
}
srv.close(); console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${((performance.now() - t0) / 1000).toFixed(1)} s)`);
await exitCleanly(fails ? 1 : 0);

// Faults put in one at a time, 2027-01-01, 22 of them, each in a copy of the tree. RED, 20. The build: a throw's counter off by one or not taken back, wider rows, length3 without what its sum lost, a wrong fold in the decoding, a surface that says it is the same all over and is not, hairs that curve up, the eyes
// swapped, always four sides, and a point's surface kept when only y moved (unseen at first; the row with the points in lines is for it). The file: any size taken, an error let out. The look: never lit by the file, no light without it, the file's picture not smoothed or a tenth stronger, a late file not waited for. The
// page and the stage: the file not asked for, or not passed on; the worker not waited for. NOT red, 2, both without effect: the mesh's middle divided in the other order (not one number changes), and an answer of 404 unpacked like any other (its words are no deflate, so nothing comes of it).
