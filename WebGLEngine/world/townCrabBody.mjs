// WebGLEngine/world/townCrabBody.mjs -- 2026-12-24 -- THE CRAB OF AVATAR TOWN'S BEACH, DRAWN: a square shell, eyes on stalks, eight legs that walk it sideways, and two claws.
// It is made after the shore crab Neohelice granulata and is a metre from foot to foot so that it can be seen; the real one's shell is 3.5 cm across. Who decides what it does is world/townCrab.mjs,
// on whichever computer that runs; how the legs go is worked out here from how the body moves: a foot stays where it is put until its turn comes to step. The body's frame: eyes at +z, x its left.
"use strict";
import * as THREE from "three";
import { SLOPE } from "./townBeach.mjs";

export const WIDE = 0.24, LONG = 0.19, STANDS = 0.17;   // half its shell's width and length, and how high it carries the middle of it
const R = Math.hypot, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
/** The edge of the shell in the direction q (0 is +x): square with round corners, a little wider in front. */
export function rim(q) { const c = Math.cos(q), s = Math.sin(q), r = 1 / (Math.abs(c) ** 3.4 + Math.abs(s) ** 3.4) ** (1 / 3.4); return [WIDE * r * c * (1 + 0.1 * r * s), LONG * r * s]; }
/** The shell as numbers: back[i] is 1 on top and 0 underneath, groove marks the letter H that every such crab has pressed into its back. */
export function shellShape(round = 48, up = 11, down = 6) {
    const P = [], back = [], groove = [], idx = [], dent = (x, z) => { const X = Math.abs(x) / WIDE, Z = z / LONG; return Math.exp(-(((X - 0.33) / 0.07) ** 2)) * clamp(1.15 - Math.abs(Z)) + 0.9 * Math.exp(-(((Z + 0.08) / 0.09) ** 2)) * clamp((0.42 - X) * 6); }, put = (x, y, z, b, g) => { P.push(x, y, z); back.push(b); groove.push(g); };
    put(0, 0.085, 0, 1, dent(0, 0)); for (let i = 1; i <= up + down; i++) for (let j = 0; j < round; j++) { const top = i <= up, k = top ? i / up : 1 - (i - up) / (down + 0.6), [x, z] = rim(2 * Math.PI * j / round), g = top ? dent(x * k, z * k) : 0; put(x * k, top ? 0.085 * (1 - k ** 3.2) - 0.007 * g : -0.075 * (1 - k ** 2.4), z * k, top ? 1 : 0, g); }
    for (let j = 0; j < round; j++) idx.push(0, 1 + (j + 1) % round, 1 + j); for (let i = 1; i < up + down; i++) for (let j = 0; j < round; j++) { const a = 1 + (i - 1) * round + j, b = 1 + (i - 1) * round + (j + 1) % round; idx.push(a, b, a + round, b, b + round, a + round); }
    return { position: Float32Array.from(P), back: Float32Array.from(back), groove: Float32Array.from(groove), index: idx };
}
/** A tapering piece of leg along +y, from a round joint at 0 to a smaller one at 1. */
function limb() { const pts = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI / 10; pts.push(new THREE.Vector2(Math.cos(a), 0.05 * Math.sin(a))); } pts.push(new THREE.Vector2(0.96, 0.5)); for (let i = 0; i <= 5; i++) { const a = i * Math.PI / 10; pts.push(new THREE.Vector2(0.72 * Math.cos(a), 1 + 0.05 * Math.sin(a))); } return new THREE.LatheGeometry(pts, 9); }
/** A claw: the hand and its fixed finger (moves false), or the finger that opens and shuts (moves true), from the wrist at 0 along +z. */
function claw(moves) {
    const form = moves ? [[0, 0.018, 0.02, 0], [0.02, 0.024, 0.02, 0.006], [0.06, 0.019, 0.015, 0.012], [0.1, 0.011, 0.009, 0.006], [0.128, 0.002, 0.002, -0.006]] : [[0, 0.016, 0.018, 0], [0.02, 0.036, 0.032, 0.002], [0.06, 0.052, 0.04, 0.006], [0.1, 0.05, 0.036, 0.002], [0.122, 0.03, 0.026, -0.016], [0.16, 0.019, 0.017, -0.024], [0.2, 0.012, 0.011, -0.022], [0.235, 0.002, 0.002, -0.01]], P = [], C = [], idx = [], n = 12, col = new THREE.Color();
    form.forEach(([z, h, w, y], i) => { for (let j = 0; j < n; j++) { const a = 2 * Math.PI * j / n; P.push(w * Math.sin(a), y + h * Math.cos(a), z); const pale = moves ? 0.35 + 0.65 * z / 0.128 : clamp((z - 0.05) / 0.12); col.setHex(0x8d5a34).lerp(new THREE.Color(0xf3e6c8), pale); C.push(col.r, col.g, col.b); } if (i) for (let j = 0; j < n; j++) { const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); } });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const COATS = [[0x5d5136, 0x7a5a3c], [0x3f5a58, 0x54706a], [0x6e3f35, 0x8f5a44], [0x4b4a63, 0x6a6684]];   // so that two crabs on one beach are told apart
// its legs, from the front: where each leaves the shell, where its foot stands, and how long its two long pieces are
const LEGS = [[0.085, 0.2], [0.03, 0.075], [-0.035, -0.07], [-0.095, -0.215]].flatMap(([hip, foot], i) => [1, -1].map((s) => ({ s, hip: [s * 0.2, -0.015, hip], foot: [s * (0.47 - 0.035 * Math.abs(i - 1.4)), foot], phase: ((i + (s < 0 ? 1 : 0)) % 2) * 0.5 + 0.04 * i })));
export const L1 = 0.21, L2 = 0.27;
/** The knee of a leg from hip a to foot b, bent upward. */
export function knee(a, b, out = [0, 0, 0]) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], d = Math.min(L1 + L2 - 1e-4, Math.max(0.09, R(dx, dy, dz))), flat = R(dx, dz) || 1e-6, c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), up = Math.atan2(dy, flat) + Math.acos(clamp(c, -1, 1)); out[0] = a[0] + dx / flat * L1 * Math.cos(up); out[1] = a[1] + L1 * Math.sin(up); out[2] = a[2] + dz / flat * L1 * Math.cos(up); return out; }

/** n picks the colours. */
export function createCrabBody(scene, { n = 0 } = {}) {
    const [coat, legs] = COATS[n % COATS.length], s = shellShape(), g = new THREE.BufferGeometry(), dark = new THREE.Color(coat), pale = new THREE.Color(0xe9dcb6), col = new THREE.Color(), C = []; for (let i = 0; i < s.back.length; i++) { const x = s.position[3 * i], z = s.position[3 * i + 2], spots = 0.5 + 0.5 * Math.sin(61 * x + 9 * Math.sin(37 * z)) * Math.sin(53 * z + 8 * Math.sin(41 * x)), edge = clamp((R(x / WIDE, z / LONG) - 0.8) * 3); col.copy(dark).multiplyScalar(0.78 + 0.5 * spots * (1 - 0.6 * s.groove[i])).lerp(pale, s.back[i] ? 0.28 * edge : 0.85); if (s.groove[i] > 0.4) col.multiplyScalar(0.72); C.push(col.r, col.g, col.b); }
    g.setAttribute("position", new THREE.BufferAttribute(s.position, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(s.index); g.computeVertexNormals(); const wet = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 46, specular: 0x4a4a42 }), shell = new THREE.Mesh(g, wet);
    const N = LEGS.length * 3 + 4 + 2, bars = new THREE.InstancedMesh(limb(), new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 40, specular: 0x3a3a34 }), N), hands = [1, -1].map((side) => { const h = new THREE.Group(), jaw = new THREE.Mesh(claw(true), wet); jaw.position.set(0, 0.022, 0.108); h.add(new THREE.Mesh(claw(false), wet), jaw); h.scale.setScalar(1.12); return { side, h, jaw }; }), balls = [1, -1].map(() => new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 9), new THREE.MeshPhongMaterial({ color: 0x15120e, shininess: 120, specular: 0xbbbbbb })));
    const body = new THREE.Group(), pivot = new THREE.Group(), lean = new THREE.Group(); body.add(shell, bars, ...hands.map((q) => q.h), ...balls); lean.add(body); pivot.add(lean); scene.add(pivot); lean.rotation.x = 0; bars.frustumCulled = false; for (const m of [shell, bars, ...balls, ...hands.flatMap((q) => q.h.children)]) { m.castShadow = true; m.receiveShadow = true; }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), v = new THREE.Vector3(), size = new THREE.Vector3(), leg = new THREE.Color(legs), tip = new THREE.Color(0xc9b48a), K = [0, 0, 0]; let at = 0;
    const bar = (p, r, thick) => { a.fromArray(p); b.fromArray(r); v.subVectors(b, a); const l = v.length() || 1e-4; q.setFromUnitVectors(Y, v.divideScalar(l)); bars.setMatrixAt(at++, m4.compose(a, q, size.set(thick, l, thick))); };
    for (let i = 0; i < N; i++) { const k = i < LEGS.length * 3 ? i % 3 : 0; bars.setColorAt(i, col.copy(leg).lerp(tip, [0.05, 0.3, 0.75][k]).multiplyScalar(i < 24 ? 0.85 + 0.2 * ((i * 7) % 5) / 5 : 1)); }
    let was = null, stride = 0, go = [0, 0], spin = 0, tuck = 0, show = 0, bite = 0, clock = Math.random() * 9, sink = 0;
    const pose = (dt) => {
        const speed = R(go[0], go[1]), pace = Math.max(speed, 0.42 * Math.abs(spin)), long = 0.2 + 0.1 * Math.min(3.4, pace); stride = (stride + pace * dt / long) % 1; at = 0; const bob = 0.006 * Math.min(1, pace) * Math.sin(4 * Math.PI * stride); shell.position.y = STANDS + bob - 0.05 * tuck; const Y0 = shell.position.y; shell.rotation.x = -0.25 * show;
        for (const l of LEGS) {   // *** a foot is still on the sand for three fifths of its turn, and in the air for the rest: it goes back under the body exactly as fast as the body goes on ***
            const vx = go[0] + spin * l.foot[1], vz = go[1] - spin * l.foot[0], sp = R(vx, vz), p = (stride + l.phase) % 1, reach = 0.3 * long * (pace > 0.02 ? Math.min(1, sp / pace) : 0), k = p < 0.6 ? 1 - 2 * p / 0.6 : -1 + 2 * (p - 0.6) / 0.4, up = p < 0.6 ? 0 : 0.07 * Math.sin(Math.PI * (p - 0.6) / 0.4) * Math.min(1, 3 * pace), ux = sp > 1e-3 ? vx / sp : 0, uz = sp > 1e-3 ? vz / sp : 0;
            const foot = [mix(l.foot[0], l.s * 0.2, tuck) + ux * reach * k, up + 0.01 - 0.26 * tuck, mix(l.foot[1], l.foot[1] * 0.7, tuck) + uz * reach * k], hip = [l.hip[0], Y0 + l.hip[1], l.hip[2]]; knee(hip, foot, K); const d = [mix(K[0], foot[0], 0.56) + l.s * 0.022, mix(K[1], foot[1], 0.56) + 0.02, mix(K[2], foot[2], 0.56)]; bar(hip, K, 0.024); bar(K, d, 0.02); bar(d, foot, 0.012);
        }
        for (const { side, h, jaw } of hands) {   // folded before its mouth; picking at the sand and up to the mouth in turn; or held up and open
            const t = 1.7 * clock + (side > 0 ? 0 : Math.PI), dip = bite * Math.max(0, Math.sin(t)), root = [side * 0.17, Y0 - 0.01, 0.13], elbow = [side * mix(0.26, 0.31, show), Y0 + mix(0.015, 0.12, show) - 0.03 * dip, mix(0.22, 0.19, show)], wrist = [side * mix(mix(0.185, 0.14, dip), 0.36, show), Y0 + mix(mix(-0.02, -0.07, dip), 0.24, show), mix(mix(0.265, 0.3, dip), 0.27, show)];
            bar(root, elbow, 0.032); bar(elbow, wrist, 0.026); h.position.fromArray(wrist); const inward = mix(-side * (1.15 - 0.45 * dip), side * 0.35, show), down = mix(0.12 + 0.75 * dip, -1.05, show); h.rotation.set(down, inward, side * mix(0.25, -0.2, show), "YXZ"); jaw.rotation.x = -(0.12 + 0.55 * show + 0.28 * bite * Math.max(0, Math.sin(2 * t)) + 0.05 * Math.sin(0.7 * clock + side));
        }
        balls.forEach((e, i) => { const side = i ? -1 : 1, up = 0.105 * (1 - 0.8 * tuck * (1 - sink)), foot = [side * 0.1, Y0 + 0.045, 0.165], top = [side * (0.112 + 0.006 * Math.sin(1.3 * clock + side)), foot[1] + up, 0.175 + 0.006 * Math.sin(0.9 * clock)]; bar(foot, top, 0.0125); e.position.fromArray(top); }); bars.instanceMatrix.needsUpdate = true;
    };
    pose(0); return {
        pivot, bars, hands, x: 0, z: 0, y: 0, head: 0, want: null, doing: "", tall: 0.45, kind: "crab", look() {}, get show() { return show; },
        step(dt) {
            if (this.want !== null) this.head = this.want; clock += dt; const now = this.doing.split("/")[1] || "feed", ease = (from, to, k) => from + (to - from) * (1 - Math.exp(-k * dt)); if (was && dt > 0) { const X = (this.x - was.x) / dt, Z = (this.z - was.z) / dt, s = Math.sin(this.head), c = Math.cos(this.head), far = R(X, Z) > 9; go[0] = ease(go[0], far ? 0 : X * c - Z * s, 14); go[1] = ease(go[1], far ? 0 : X * s + Z * c, 14); spin = ease(spin, clamp(Math.atan2(Math.sin(this.head - was.head), Math.cos(this.head - was.head)) / dt, -9, 9), 14); }
            was = { x: this.x, z: this.z, head: this.head }; const down = now === "hide" || now === "peep"; tuck = ease(tuck, down ? 1 : 0, 7); sink = ease(sink, now === "peep" ? 1 : 0, 6); show = ease(show, now === "dare" ? 1 : 0, 9); bite = ease(bite, now === "feed" && R(go[0], go[1]) < 0.1 ? 1 : 0, 3);
            pose(dt); pivot.position.set(this.x, this.y, this.z); pivot.rotation.x = Math.atan(SLOPE); lean.rotation.y = this.head;   // its feet are on a slope: the sand goes down toward the sea
        },
        leave() { scene.remove(pivot); for (const o of [shell, bars, ...balls, ...hands.flatMap((h) => h.h.children)]) { o.geometry.dispose(); o.material.dispose(); } },
    };
}
