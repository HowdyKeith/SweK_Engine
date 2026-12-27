// WebGLEngine/ui/roomSplats.mjs -- 2026-12-27 -- GAUSSIAN SPLATS IN A three.js SCENE, for a scanned room in Avatar Town.
//
// engine/SplatRenderer.js draws splats on a WebGL context of its own; this draws them as one more thing in a three.js scene, so that walls, avatars, the film camera and a headset see them.
// Each splat is a quad stretched to its ellipse on the screen (Kerbl et al. 2023), its base colour only. They are sorted back to front on the processor (render/splatSort.mjs) when the view
// has turned enough. Gate: tools/ship/townRoom-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { radixSortIndices, makeSortScratch } from "../render/splatSort.mjs";

const WIDE = 2048, TEXELS = 4;
const VERT = `
uniform sampler2D data; uniform vec2 screen; uniform float cut; attribute float which; varying vec4 shade; varying vec2 at;
vec4 texel(int i) { return texelFetch(data, ivec2(i % ${WIDE}, i / ${WIDE}), 0); }
void main() {
    int i = int(which) * ${TEXELS}; vec4 a = texel(i), b = texel(i + 1), c = texel(i + 2); shade = texel(i + 3); at = position.xy * 2.0;
    vec4 world = modelMatrix * vec4(a.xyz, 1.0), view = viewMatrix * world, clip = projectionMatrix * view;
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0); if (world.y > cut || view.z > -0.05 || abs(clip.x) > 1.3 * clip.w || abs(clip.y) > 1.3 * clip.w) return;
    mat3 S = mat3(a.w, b.x, b.y, b.x, b.z, b.w, b.y, b.w, c.x), M = mat3(modelViewMatrix), V = M * S * transpose(M);
    vec2 f = vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * screen * 0.5; float z = -view.z;
    vec3 jx = vec3(f.x / z, 0.0, f.x * view.x / (z * z)), jy = vec3(0.0, f.y / z, f.y * view.y / (z * z));
    float p = dot(jx, V * jx) + 0.3, q = dot(jx, V * jy), r = dot(jy, V * jy) + 0.3, mid = 0.5 * (p + r), off = length(vec2(0.5 * (p - r), q));
    float l1 = mid + off, l2 = max(mid - off, 0.1); vec2 e1 = abs(q) > 1e-6 ? normalize(vec2(q, l1 - p)) : (p >= r ? vec2(1.0, 0.0) : vec2(0.0, 1.0)), e2 = vec2(-e1.y, e1.x);
    vec2 px = at.x * min(sqrt(2.0 * l1), 512.0) * e1 + at.y * min(sqrt(2.0 * l2), 512.0) * e2;
    gl_Position = vec4(clip.xy / clip.w + px * 2.0 / screen, clip.z / clip.w, 1.0);
}`;
const FRAG = `
varying vec4 shade; varying vec2 at;
void main() { float d = dot(at, at); if (d > 4.0) discard; float a = shade.a * exp(-d); if (a < 0.004) discard; gl_FragColor = vec4(shade.rgb, a); }`;

/** made: a levelled scan with splats (world/roomScan.mjs). keep: the numbers of the splats to draw, or null for all. Returns a Mesh; userData.cut is the height it is cut at. */
export function createSplats(made, keep = null) {
    const n = keep ? keep.length : made.positions.length / 3, data = new Float32Array(WIDE * Math.ceil((n * TEXELS) / WIDE) * 4), centres = new Float32Array(3 * n), { scales, quats, alphas } = made.splats, T = new THREE.Matrix3().set(...made.turned.flat());
    const R = new THREE.Matrix3(), D = new THREE.Matrix3(), S = new THREE.Matrix3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let k = 0; k < n; k++) {
        const i = keep ? keep[k] : k, p = made.positions.subarray(3 * i, 3 * i + 3); q.set(quats[4 * i + 1], quats[4 * i + 2], quats[4 * i + 3], quats[4 * i]).normalize();
        R.setFromMatrix4(m4.makeRotationFromQuaternion(q)).premultiply(T); D.set(scales[3 * i] ** 2, 0, 0, 0, scales[3 * i + 1] ** 2, 0, 0, 0, scales[3 * i + 2] ** 2); S.copy(R).multiply(D).multiply(R.transpose());
        const e = S.elements; centres.set(p, 3 * k); data.set([p[0], p[1], p[2], e[0], e[3], e[6], e[4], e[7], e[8], 0, 0, 0, made.colors[3 * i], made.colors[3 * i + 1], made.colors[3 * i + 2], alphas[i]], k * TEXELS * 4);
    }
    const tex = new THREE.DataTexture(data, WIDE, data.length / 4 / WIDE, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
    const geo = new THREE.InstancedBufferGeometry(), which = new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1); which.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.setAttribute("which", which); geo.instanceCount = n;
    const material = new THREE.ShaderMaterial({ uniforms: { data: { value: tex }, screen: { value: new THREE.Vector2(1, 1) }, cut: { value: 1e3 } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, material); mesh.frustumCulled = false; mesh.name = "splats";
    const keys = new Float32Array(n), order = new Uint32Array(n), scratch = makeSortScratch(n), was = new THREE.Vector3(), now = new THREE.Vector3(), mv = new THREE.Matrix4(), port = new THREE.Vector4(); let sorted = false;
    mesh.onBeforeRender = (renderer, scene, camera) => {
        renderer.getCurrentViewport(port); material.uniforms.screen.value.set(port.z, port.w); mv.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld); const e = mv.elements; now.set(e[2], e[6], e[10]).normalize();
        if (sorted && now.dot(was) > 0.995) return; sorted = true; was.copy(now);
        for (let i = 0; i < n; i++) keys[i] = now.x * centres[3 * i] + now.y * centres[3 * i + 1] + now.z * centres[3 * i + 2];
        radixSortIndices(keys, order, scratch); which.array.set(order); which.needsUpdate = true;
    };
    mesh.userData.dispose = () => { geo.dispose(); material.dispose(); tex.dispose(); };
    return mesh;
}
