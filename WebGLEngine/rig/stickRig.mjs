// WebGLEngine/rig/stickRig.mjs -- 2026-12-23
//
// THE FIFTEEN JOINTS AND THE EIGHT CLIPS of the stick figures, on their own so that a page can use them: tools/stickFigures.mjs draws the figures on
// them, and rig/glbRig.mjs puts them inside a model that has none. A clip is a function of u, 0 to 1, giving each joint's turn from standing with the arms
// straight down. Metres, Y up, facing +Z. Pure data and arithmetic.
"use strict";

export const JOINTS = [   // name, parent, offset from the parent
    ["root", -1, [0, 0, 0]], ["hips", 0, [0, 0.9, 0]], ["spine", 1, [0, 0.06, 0]], ["head", 2, [0, 0.5, 0]], ["jaw", 3, [0, 0.2, 0]],
    ["upperArm.L", 2, [0.14, 0.4, 0]], ["foreArm.L", 5, [0, -0.27, 0]], ["hand.L", 6, [0, -0.26, 0]],
    ["upperArm.R", 2, [-0.14, 0.4, 0]], ["foreArm.R", 8, [0, -0.27, 0]], ["hand.R", 9, [0, -0.26, 0]],
    ["thigh.L", 1, [0.08, -0.02, 0]], ["shin.L", 11, [0, -0.42, 0]], ["thigh.R", 1, [-0.08, -0.02, 0]], ["shin.R", 13, [0, -0.42, 0]],
];
export const J = Object.fromEntries(JOINTS.map(([n], i) => [n, i]));
export const AT = JOINTS.map(() => [0, 0, 0]); JOINTS.forEach(([, p, o], i) => { AT[i] = o.map((v, k) => v + (p < 0 ? 0 : AT[p][k])); });
export const quat = ([x, y, z]) => { const [a, b, c] = [x, y, z].map((v) => v / 2), [s1, s2, s3] = [a, b, c].map(Math.sin), [c1, c2, c3] = [a, b, c].map(Math.cos); return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3]; };
// A pose is { joint: [x, y, z] in radians, lift: metres }. +z raises the LEFT arm sideways and -z the right; -x swings a limb forward.
const T = 2 * Math.PI;
export const REST = { "upperArm.L": [0, 0, 0.22], "upperArm.R": [0, 0, -0.22], "foreArm.L": [-0.15, 0, 0], "foreArm.R": [-0.15, 0, 0] };
const over = (u) => Math.min(1, 5 * u, 5 * (1 - u));   // in and out of a gesture that starts and ends at rest
export const CLIPS = {
    Idle: [4, (u) => ({ spine: [0.02 * Math.sin(T * u), 0, 0.012 * Math.sin(T * u)], head: [0.02 * Math.sin(T * u + 1), 0.09 * Math.sin(T * u), 0], "upperArm.L": [0, 0, 0.22 + 0.03 * Math.sin(T * u)], "upperArm.R": [0, 0, -0.22 - 0.03 * Math.sin(T * u)], lift: 0.004 * Math.sin(T * u) })],
    Walking: [1, (u) => { const s = Math.sin(T * u), k = (v) => Math.max(0, v); return { "thigh.L": [-0.5 * s, 0, 0], "thigh.R": [0.5 * s, 0, 0], "shin.L": [0.8 * k(Math.cos(T * u)), 0, 0], "shin.R": [0.8 * k(-Math.cos(T * u)), 0, 0], "upperArm.L": [0.45 * s, 0, 0.12], "upperArm.R": [-0.45 * s, 0, -0.12], "foreArm.L": [-0.4, 0, 0], "foreArm.R": [-0.4, 0, 0], lift: 0.02 * Math.cos(2 * T * u) }; }],
    Wave: [2, (u) => { const o = over(u); return { "upperArm.R": [0, 0, -0.22 - 1.95 * o], "foreArm.R": [-0.15 * (1 - o), 0, o * (-0.55 + 0.45 * Math.sin(3 * T * u))], head: [0, 0, 0.12 * o] }; }],
    Yes: [1.4, (u) => ({ head: [over(u) * (0.16 + 0.26 * Math.sin(2 * T * u)), 0, 0] })],
    No: [1.4, (u) => ({ head: [0, over(u) * 0.55 * Math.sin(2 * T * u), 0] })],
    Cheer: [1.8, (u) => { const o = over(u), h = Math.abs(Math.sin(2 * T * u)); return { "upperArm.L": [0, 0, 0.22 + 2.45 * o], "upperArm.R": [0, 0, -0.22 - 2.45 * o], "foreArm.L": [-0.15, 0, 0.3 * o * h], "foreArm.R": [-0.15, 0, -0.3 * o * h], head: [-0.15 * o, 0, 0], lift: 0.14 * o * h }; }],
    Jump: [1, (u) => { const crouch = Math.max(0, Math.sin(T * 1.5 * Math.min(u, 1 / 3))) * (u < 1 / 3 ? 1 : 0), up = u > 1 / 3 ? Math.sin(Math.PI * (u - 1 / 3) * 1.5) : 0; return { "thigh.L": [-0.7 * crouch, 0, 0.25 * up], "thigh.R": [-0.7 * crouch, 0, -0.25 * up], "shin.L": [1.4 * crouch, 0, 0], "shin.R": [1.4 * crouch, 0, 0], "upperArm.L": [0, 0, 0.22 + 1.3 * up], "upperArm.R": [0, 0, -0.22 - 1.3 * up], lift: -0.2 * crouch + 0.3 * up }; }],
    Dance: [2, (u) => { const s = Math.sin(T * u), c = Math.sin(2 * T * u); return { hips: [0, 0.25 * s, 0.08 * s], spine: [0, -0.2 * s, -0.14 * s], head: [0.08 * c, 0, 0.12 * s], "upperArm.L": [-0.5, 0, 0.9 + 0.7 * s], "upperArm.R": [-0.5, 0, -0.9 + 0.7 * s], "foreArm.L": [-1.1, 0, 0], "foreArm.R": [-1.1, 0, 0], "thigh.L": [-0.18 + 0.18 * s, 0, 0], "thigh.R": [-0.18 - 0.18 * s, 0, 0], "shin.L": [0.36 - 0.36 * s, 0, 0], "shin.R": [0.36 + 0.36 * s, 0, 0], lift: -0.015 + 0.015 * c }; }],
};
