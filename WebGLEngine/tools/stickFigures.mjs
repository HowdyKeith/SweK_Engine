// WebGLEngine/tools/stickFigures.mjs -- 2026-12-23
//
//   node tools/stickFigures.mjs            writes GPU_Assets/StickMan.glb and GPU_Assets/StickWoman.glb
//
// THE STICK MAN AND STICK WOMAN, DRAWN FROM NOTHING, WITH FACES. The older pair (RobotMan.glb, RobotWoman.glb) are reshaped from a 14 KB stub
// RobotExpressive that this repository no longer holds: tools/robotGenerator.py stops with a TypeError on today's file, and
// tools/humanoidVariants.py starts from its output. Those names are left alone, so a box that has them keeps them. Nothing here is read from
// another model, so nothing here has somebody else's licence.
// Metres, Y up, facing +Z. Fifteen joints. The lower lip rides a joint named "jaw", which face/avatarStage.js already opens with a voice.
// The face's morphs carry the names ui/avatarExpression.js looks for. The output is the same bytes every run; the gate compares them.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const JOINTS = [   // name, parent, offset from the parent
    ["root", -1, [0, 0, 0]], ["hips", 0, [0, 0.9, 0]], ["spine", 1, [0, 0.06, 0]], ["head", 2, [0, 0.5, 0]], ["jaw", 3, [0, 0.2, 0]],
    ["upperArm.L", 2, [0.14, 0.4, 0]], ["foreArm.L", 5, [0, -0.27, 0]], ["hand.L", 6, [0, -0.26, 0]],
    ["upperArm.R", 2, [-0.14, 0.4, 0]], ["foreArm.R", 8, [0, -0.27, 0]], ["hand.R", 9, [0, -0.26, 0]],
    ["thigh.L", 1, [0.08, -0.02, 0]], ["shin.L", 11, [0, -0.42, 0]], ["thigh.R", 1, [-0.08, -0.02, 0]], ["shin.R", 13, [0, -0.42, 0]],
];
const J = Object.fromEntries(JOINTS.map(([n], i) => [n, i]));
const AT = JOINTS.map(() => [0, 0, 0]); JOINTS.forEach(([, p, o], i) => { AT[i] = o.map((v, k) => v + (p < 0 ? 0 : AT[p][k])); });
const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const part = () => ({ pos: [], nrm: [], joint: [], idx: [] });
/** Rings of points, stitched; each ring is n points and their normals. joint: an index, or [joint, share], the rest of the share being the head's. */
function stitch(m, rings, joint) {
    const n = rings[0].length, base = m.pos.length / 3;
    for (const r of rings) for (const [p, q] of r) { m.pos.push(...p); m.nrm.push(...unit(q)); m.joint.push(joint); }
    for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) { const a = base + i * n + k, b = base + i * n + (k + 1) % n; m.idx.push(a, a + n, b, b, a + n, b + n); }
}
/** A strip between two open rows, seen from either side. */
function stitchPair(m, a, b, ja, jb) {
    const n = a.length, base = m.pos.length / 3; [[a, ja], [b, jb]].forEach(([row, j]) => { for (const [p, q] of row) { m.pos.push(...p); m.nrm.push(...unit(q)); m.joint.push(j); } });
    for (let k = 0; k + 1 < n; k++) { const x = base + k, y = x + n; m.idx.push(x, y, x + 1, x + 1, y, y + 1, x, x + 1, y, x + 1, y + 1, y); }
}
/** A tube through points, with round ends. */
function tube(m, pts, r, joint, n = 10) {
    const rings = [], ring = (c, dir, rad, along) => {
        const s = unit(cross(Math.abs(dir[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], dir)), t = cross(dir, s);
        rings.push(Array.from({ length: n }, (_, k) => { const a = (2 * Math.PI * k) / n, q = s.map((v, i) => v * Math.cos(a) + t[i] * Math.sin(a)); return [c.map((v, i) => v + q[i] * rad + dir[i] * along), q.map((v, i) => v * rad + dir[i] * along)]; }));
    };
    const dir = pts.map((p, i) => unit(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])));
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI / 2; ring(pts[0], dir[0], Math.max(1e-5, r * Math.sin(a)), -r * Math.cos(a)); }
    pts.forEach((p, i) => ring(p, dir[i], r, 0));
    for (let i = 3; i >= 0; i--) { const a = (i / 4) * Math.PI / 2; ring(pts.at(-1), dir.at(-1), Math.max(1e-5, r * Math.sin(a)), r * Math.cos(a)); }
    stitch(m, rings, joint);
}
function ball(m, c, r, joint, n = 20) {   // r: a radius or one for each axis
    const R = Array.isArray(r) ? r : [r, r, r], rings = [];
    for (let i = 0; i <= n / 2; i++) { const a = (i / (n / 2)) * Math.PI, y = -Math.cos(a), s = Math.max(1e-4, Math.sin(a)); rings.push(Array.from({ length: n }, (_, k) => { const b = (-2 * Math.PI * k) / n, q = [s * Math.cos(b), y, s * Math.sin(b)]; return [add(c, q.map((v, j) => v * R[j])), q.map((v, j) => v / R[j])]; })); }
    stitch(m, rings, joint);
}

const HEAD_R = 0.17, HEAD = AT[J.jaw];
/** A point of the face, x across and y up from the head's centre, on the front of the head. */
const onFace = (x, y, lift = 0.004) => [HEAD[0] + x, HEAD[1] + y, HEAD[2] + Math.sqrt(Math.max(0, HEAD_R ** 2 - x * x - y * y)) + lift];
/** One face. curve: the mouth's corners up or down. gap: the lips apart. brow: raised; tilt: the inner ends up (worry) or down (anger). eye: how open. */
function face({ curve = 0.012, gap = 0, wide = 0.062, brow = 0, tilt = 0, eye = 1 } = {}) {
    const m = part(), u = [-1, -0.67, -0.33, 0, 0.33, 0.67, 1], lip = (s) => u.map((t) => onFace(t * wide, -0.066 + curve * (2 * t * t - 1) + s * gap * (1 - t * t)));
    for (const s of [1, -1]) { ball(m, onFace(s * 0.058, 0.03, -0.004), [0.017, 0.026 * eye, 0.012], J.head, 12); tube(m, [0.03, 0.058, 0.088].map((x, i) => onFace(s * x, 0.083 + brow + tilt * (1 - i))), 0.0065, J.head, 6); }
    // The lower lip goes 0.6 of the way with the jaw, whose whole swing would put it on the chin; the inside of the mouth is stretched between the
    // lips in five rows, so that it follows the round of the head. Shut, it has no height.
    tube(m, lip(1), 0.0075, J.head, 6); tube(m, lip(-1), 0.0075, [J.jaw, 0.6], 6);
    const rows = [0, 0.25, 0.5, 0.75, 1], top = lip(1), low = lip(-1);
    rows.slice(1).forEach((t, i) => { const row = (v) => top.map((p, k) => { const q = p.map((c, a) => c + (low[k][a] - c) * v), n = unit(sub(q, HEAD)); return [add(q, n.map((c) => c * 0.007 * 4 * v * (1 - v))), n]; }); stitchPair(m, row(rows[i]), row(t), [J.jaw, 0.6 * rows[i]], [J.jaw, 0.6 * t]); });
    return m;
}
const FACES = { Smile: { curve: 0.036, wide: 0.076, brow: 0.01, eye: 0.85 }, Sad: { curve: -0.03, wide: 0.05, tilt: 0.02, eye: 0.8 }, Angry: { curve: -0.018, wide: 0.055, brow: -0.016, tilt: -0.022, eye: 0.7 }, Surprised: { curve: 0, gap: 0.036, wide: 0.034, brow: 0.026, eye: 1.4 } };

function body(woman) {
    const line = part(), head = part(), cloth = part(), a = (n) => AT[J[n]], r = 0.027;
    tube(line, [a("hips"), a("spine")], r, J.hips); tube(line, [a("spine"), add(a("spine"), [0, 0.4, 0])], r, J.spine);
    tube(line, [add(a("spine"), [0, 0.4, 0]), a("jaw")], r * 0.85, J.head); tube(line, [a("upperArm.R"), a("upperArm.L")], r, J.spine); tube(line, [a("thigh.R"), a("thigh.L")], r, J.hips);
    for (const s of ["L", "R"]) {
        tube(line, [a("upperArm." + s), a("foreArm." + s)], r, J["upperArm." + s]); tube(line, [a("foreArm." + s), a("hand." + s)], r * 0.9, J["foreArm." + s]); ball(line, a("hand." + s), 0.045, J["hand." + s], 12);
        const foot = add(a("shin." + s), [0, -0.42, 0]); tube(line, [a("thigh." + s), a("shin." + s)], r, J["thigh." + s]); tube(line, [a("shin." + s), foot], r * 0.95, J["shin." + s]); tube(line, [foot, add(foot, [0, -0.005, 0.1])], r * 1.15, J["shin." + s]);
    }
    ball(head, HEAD, HEAD_R, J.head, 28);
    if (woman) {
        const rings = [[0.96, 0.06], [0.9, 0.085], [0.72, 0.17], [0.56, 0.235], [0.54, 0.235], [0.56, 0.2], [0.9, 0.05]].map(([y, w]) => Array.from({ length: 20 }, (_, k) => { const b = (-2 * Math.PI * k) / 20; return [[w * Math.cos(b), y, w * 0.8 * Math.sin(b)], [Math.cos(b), 0.4, Math.sin(b)]]; }));
        stitch(cloth, rings.reverse(), J.hips);
        ball(cloth, add(HEAD, [0, 0.03, -0.022]), [0.178, 0.165, 0.17], J.head, 24); ball(cloth, add(HEAD, [0, 0.16, -0.13]), 0.07, J.head, 14);
    }
    return { line, head, cloth };
}

const quat = ([x, y, z]) => { const [a, b, c] = [x, y, z].map((v) => v / 2), [s1, s2, s3] = [a, b, c].map(Math.sin), [c1, c2, c3] = [a, b, c].map(Math.cos); return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3]; };
// A pose is { joint: [x, y, z] in radians, lift: metres }. +z raises the LEFT arm sideways and -z the right; -x swings a limb forward.
const T = 2 * Math.PI, REST = { "upperArm.L": [0, 0, 0.22], "upperArm.R": [0, 0, -0.22], "foreArm.L": [-0.15, 0, 0], "foreArm.R": [-0.15, 0, 0] };
const over = (u) => Math.min(1, 5 * u, 5 * (1 - u));   // in and out of a gesture that starts and ends at rest
const CLIPS = {
    Idle: [4, (u) => ({ spine: [0.02 * Math.sin(T * u), 0, 0.012 * Math.sin(T * u)], head: [0.02 * Math.sin(T * u + 1), 0.09 * Math.sin(T * u), 0], "upperArm.L": [0, 0, 0.22 + 0.03 * Math.sin(T * u)], "upperArm.R": [0, 0, -0.22 - 0.03 * Math.sin(T * u)], lift: 0.004 * Math.sin(T * u) })],
    Walking: [1, (u) => { const s = Math.sin(T * u), k = (v) => Math.max(0, v); return { "thigh.L": [-0.5 * s, 0, 0], "thigh.R": [0.5 * s, 0, 0], "shin.L": [0.8 * k(Math.cos(T * u)), 0, 0], "shin.R": [0.8 * k(-Math.cos(T * u)), 0, 0], "upperArm.L": [0.45 * s, 0, 0.12], "upperArm.R": [-0.45 * s, 0, -0.12], "foreArm.L": [-0.4, 0, 0], "foreArm.R": [-0.4, 0, 0], lift: 0.02 * Math.cos(2 * T * u) }; }],
    Wave: [2, (u) => { const o = over(u); return { "upperArm.R": [0, 0, -0.22 - 1.95 * o], "foreArm.R": [-0.15 * (1 - o), 0, o * (-0.55 + 0.45 * Math.sin(3 * T * u))], head: [0, 0, 0.12 * o] }; }],
    Yes: [1.4, (u) => ({ head: [over(u) * (0.16 + 0.26 * Math.sin(2 * T * u)), 0, 0] })],
    No: [1.4, (u) => ({ head: [0, over(u) * 0.55 * Math.sin(2 * T * u), 0] })],
    Cheer: [1.8, (u) => { const o = over(u), h = Math.abs(Math.sin(2 * T * u)); return { "upperArm.L": [0, 0, 0.22 + 2.45 * o], "upperArm.R": [0, 0, -0.22 - 2.45 * o], "foreArm.L": [-0.15, 0, 0.3 * o * h], "foreArm.R": [-0.15, 0, -0.3 * o * h], head: [-0.15 * o, 0, 0], lift: 0.14 * o * h }; }],
    Jump: [1, (u) => { const crouch = Math.max(0, Math.sin(T * 1.5 * Math.min(u, 1 / 3))) * (u < 1 / 3 ? 1 : 0), up = u > 1 / 3 ? Math.sin(Math.PI * (u - 1 / 3) * 1.5) : 0; return { "thigh.L": [-0.7 * crouch, 0, 0.25 * up], "thigh.R": [-0.7 * crouch, 0, -0.25 * up], "shin.L": [1.4 * crouch, 0, 0], "shin.R": [1.4 * crouch, 0, 0], "upperArm.L": [0, 0, 0.22 + 1.3 * up], "upperArm.R": [0, 0, -0.22 - 1.3 * up], lift: -0.2 * crouch + 0.3 * up }; }],
    Dance: [2, (u) => { const s = Math.sin(T * u), c = Math.sin(2 * T * u); return { hips: [0, 0.25 * s, 0.08 * s], spine: [0, -0.2 * s, -0.14 * s], head: [0.08 * c, 0, 0.12 * s], "upperArm.L": [-0.5, 0, 0.9 + 0.7 * s], "upperArm.R": [-0.5, 0, -0.9 + 0.7 * s], "foreArm.L": [-1.1, 0, 0], "foreArm.R": [-1.1, 0, 0], "thigh.L": [-0.18 + 0.18 * s, 0, 0], "thigh.R": [-0.18 - 0.18 * s, 0, 0], "shin.L": [0.36 - 0.36 * s, 0, 0], "shin.R": [0.36 + 0.36 * s, 0, 0], lift: -0.015 + 0.015 * c }; }],
};

/** The whole model as GLB bytes. */
export function stickFigure({ woman = false } = {}) {
    const views = [], accessors = [], chunks = []; let at = 0;
    const acc = (arr, type, comp, minmax) => {
        const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), w = { SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16 }[type], a = { bufferView: views.length, componentType: comp, count: arr.length / w, type };
        if (minmax) { a.min = Array(w).fill(Infinity); a.max = Array(w).fill(-Infinity); arr.forEach((v, i) => { a.min[i % w] = Math.min(a.min[i % w], v); a.max[i % w] = Math.max(a.max[i % w], v); }); }
        views.push({ buffer: 0, byteOffset: at, byteLength: b.length }); chunks.push(b, Buffer.alloc((4 - (b.length % 4)) % 4)); at += b.length + ((4 - (b.length % 4)) % 4); accessors.push(a); return accessors.length - 1;
    };
    const f32 = (a) => new Float32Array(a), prim = (m, material, targets) => {
        const n = m.joint.length, j = new Uint8Array(4 * n), w = new Float32Array(4 * n); m.joint.forEach((v, i) => { const [a, s] = Array.isArray(v) ? v : [v, 1]; j[4 * i] = a; w[4 * i] = s; if (s < 1) { j[4 * i + 1] = J.head; w[4 * i + 1] = 1 - s; } });
        return { attributes: { POSITION: acc(f32(m.pos), "VEC3", 5126, true), NORMAL: acc(f32(m.nrm), "VEC3", 5126), JOINTS_0: acc(j, "VEC4", 5121), WEIGHTS_0: acc(w, "VEC4", 5126) }, indices: acc(new Uint16Array(m.idx), "SCALAR", 5123), material, ...(targets ? { targets } : {}) };
    };
    const b = body(woman), plain = face(), morph = Object.values(FACES).map((f) => { const m = face(f); return { POSITION: acc(f32(m.pos.map((v, i) => v - plain.pos[i])), "VEC3", 5126, true) }; });
    const meshes = [{ name: "Body", primitives: [prim(b.line, 0), prim(b.head, 1), ...(woman ? [prim(b.cloth, 3)] : [])] }, { name: "Face", primitives: [prim(plain, 2, morph)], weights: morph.map(() => 0), extras: { targetNames: Object.keys(FACES) } }];
    const inverse = acc(f32(AT.flatMap(([x, y, z]) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1])), "MAT4", 5126);
    const animations = Object.entries(CLIPS).map(([name, [dur, pose]]) => {
        const n = Math.round(dur * 20) + 1, time = acc(f32(Array.from({ length: n }, (_, i) => (dur * i) / (n - 1))), "SCALAR", 5126, true), poses = Array.from({ length: n }, (_, i) => ({ ...REST, ...pose(i / (n - 1)) })), samplers = [], channels = [];
        const track = (node, p, values, type) => { samplers.push({ input: time, output: acc(f32(values), type, 5126), interpolation: "LINEAR" }); channels.push({ sampler: samplers.length - 1, target: { node, path: p } }); };
        for (const j of Object.keys(J)) if (poses.some((p) => p[j])) track(J[j], "rotation", poses.flatMap((p) => quat(p[j] || [0, 0, 0])), "VEC4");
        if (poses.some((p) => p.lift)) track(J.hips, "translation", poses.flatMap((p) => add(JOINTS[J.hips][2], [0, p.lift || 0, 0])), "VEC3");
        return { name, samplers, channels };
    });
    const paint = (name, c) => ({ name, pbrMetallicRoughness: { baseColorFactor: [...c, 1], metallicFactor: 0, roughnessFactor: 0.7 } });
    const nodes = JOINTS.map(([name, , translation], i) => { const children = JOINTS.flatMap(([, p], k) => (p === i ? [k] : [])); return { name, translation, ...(children.length ? { children } : {}) }; });
    const json = { asset: { version: "2.0", generator: "WebGLEngine/tools/stickFigures.mjs" }, scene: 0, scenes: [{ nodes: [0, JOINTS.length, JOINTS.length + 1] }], nodes: [...nodes, ...meshes.map((m, i) => ({ name: m.name, mesh: i, skin: 0 }))], meshes, skins: [{ joints: JOINTS.map((_, i) => i), inverseBindMatrices: inverse, skeleton: 0 }], animations,
        materials: [paint("line", woman ? [0.95, 0.72, 0.5] : [0.22, 0.6, 1]), paint("head", [0.98, 0.9, 0.78]), paint("ink", [0.03, 0.03, 0.05]), paint("cloth", [0.85, 0.16, 0.42])], accessors, bufferViews: views, buffers: [{ byteLength: at }] };
    let t = Buffer.from(JSON.stringify(json)); t = Buffer.concat([t, Buffer.alloc((4 - (t.length % 4)) % 4, 0x20)]);
    const bin = Buffer.concat(chunks), head = Buffer.alloc(20), mid = Buffer.alloc(8);
    head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + t.length + bin.length, 8); head.writeUInt32LE(t.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
    mid.writeUInt32LE(bin.length, 0); mid.writeUInt32LE(0x004e4942, 4);
    return Buffer.concat([head, t, mid, bin]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "GPU_Assets");
    for (const [name, woman] of [["StickMan.glb", false], ["StickWoman.glb", true]]) { const b = stickFigure({ woman }); fs.writeFileSync(path.join(out, name), b); console.log(`${name}: ${b.length} bytes`); }
}
