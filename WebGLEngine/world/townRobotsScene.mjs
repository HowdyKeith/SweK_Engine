// WebGLEngine/world/townRobotsScene.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- THE ROBOTS OF AVATAR TOWN, DRAWN: small ones on three balls, all of them in one draw, and a ring of light where they are going.
//
// Awake their eyes shine; asleep they are dark, and stand. Gate: tools/ship/townGround-selfcheck.mjs.
"use strict";
import * as THREE from "three";
const SEEN = 26;
function shape() {
    const parts = [], put = (g, c, x, y, z, lit = 0) => { const n = (g.index ? g.toNonIndexed() : g).translate(x, y, z), ink = new THREE.Color(c), m = n.attributes.position.count, col = new Float32Array(3 * m), eye = new Float32Array(m).fill(lit); for (let i = 0; i < m; i++) ink.toArray(col, 3 * i); n.setAttribute("color", new THREE.BufferAttribute(col, 3)); n.setAttribute("eye", new THREE.BufferAttribute(eye, 1)); parts.push(n); };
    for (let k = 0; k < 3; k++) { const a = k * 2 * Math.PI / 3; put(new THREE.SphereGeometry(0.075, 6, 4), 0x20262f, 0.15 * Math.sin(a), 0.075, 0.15 * Math.cos(a)); }
    put(new THREE.CylinderGeometry(0.2, 0.24, 0.34, 12, 1, true), 0xe9eef4, 0, 0.32, 0); put(new THREE.CylinderGeometry(0.245, 0.245, 0.05, 12, 1, true), 0x2f6fd6, 0, 0.2, 0); put(new THREE.CircleGeometry(0.2, 12).rotateX(-Math.PI / 2), 0xe9eef4, 0, 0.49, 0); put(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 8), 0x20262f, 0, 0.52, 0); put(new THREE.SphereGeometry(0.19, 12, 8), 0xe9eef4, 0, 0.68, 0); put(new THREE.BoxGeometry(0.25, 0.12, 0.06), 0x10151c, 0, 0.7, 0.155);
    for (const s of [-1, 1]) put(new THREE.SphereGeometry(0.03, 6, 4), 0x6ef0ff, 0.06 * s, 0.7, 0.187, 1); put(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 5), 0x20262f, 0, 0.93, 0); put(new THREE.SphereGeometry(0.028, 6, 4), 0x7dffa8, 0, 1.02, 0, 1);
    const out = new THREE.BufferGeometry(); for (const [k, size] of [["position", 3], ["normal", 3], ["color", 3], ["eye", 1]]) { const all = new Float32Array(parts.reduce((a, p) => a + p.attributes[k].array.length, 0)); let at = 0; for (const p of parts) { all.set(p.attributes[k].array, at); at += p.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(all, size)); } return out;
}
export function createRobotsScene(scene, robots, { high = () => 0.4, still = false } = {}) {
    const wake = { value: 0 }, m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = (s) => { s.uniforms.wake = wake; s.vertexShader = "attribute float eye;\nvarying float vEye;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvEye = eye;"); s.fragmentShader = "uniform float wake;\nvarying float vEye;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vEye * 1.4 * wake; diffuseColor.rgb *= 1.0 - 0.75 * vEye * (1.0 - wake);"); }; m.customProgramCacheKey = () => "town robots";
    const body = new THREE.InstancedMesh(shape(), m, robots.all.length), ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7dffa8, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false })), mat = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); body.name = "robots"; ring.name = "robots go here"; body.receiveShadow = true; body.frustumCulled = false; ring.visible = false; scene.add(body, ring); let t = 0;
    return {
        body, ring,
        /** eye: from where it is looked at. sent: whether somebody sent them there, which is when the ring shows. */
        step(dt, { eye, awake, sent }) {
            t += dt; wake.value += ((awake ? 1 : 0) - wake.value) * Math.min(1, 3 * dt); body.visible = robots.all.some((r) => Math.hypot(r.x - eye.x, r.z - eye.z) < SEEN); if (body.visible) { for (const r of robots.all) { const bob = still || !r.v ? 0 : 0.012 * Math.sin(9 * t + 2 * r.i); body.setMatrixAt(r.i, mat.compose(at.set(r.x, high(r.x, r.z) + Math.abs(bob), r.z), q.setFromAxisAngle(up, r.head), one)); } body.instanceMatrix.needsUpdate = true; }
            const g = robots.ground; ring.visible = !!(sent && awake && g); if (ring.visible) { ring.position.set(g.goal[0], high(...g.goal) + 0.09 /* over the paving stones */, g.goal[1]); const s = still ? 1 : 1 + 0.12 * Math.sin(4 * t); ring.scale.set(s, 1, s); }
        },
    };
}
