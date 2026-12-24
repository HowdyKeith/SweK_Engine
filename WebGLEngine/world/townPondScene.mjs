// WebGLEngine/world/townPondScene.mjs -- 2026-12-24 -- THE POND OF AVATAR TOWN, DRAWN: its bank and bed, its water, the reeds, the lilies and the planks to look down from.
// world/townPond.mjs says where all of it is; the fish are world/townFishBody.mjs's. Everything here is made from plain shapes, so there is no model to load.
"use strict";
import * as THREE from "three";
import { swayWith } from "./townScene.mjs";
import { POND, WATER, GRASS, DECK, LOT, rim, bed, inland, onDeck } from "./townPond.mjs";
import { mulberry } from "../brain/townFishBrain.mjs";

const clock = { uT: { value: 0 } }, box = (w, h, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
/** Whatever stands under the water is bluer the deeper it is, and lines of light from the ripples move over it. more: a further change to the same shader. */
export function underwater(material, more = null) {
    material.onBeforeCompile = (s) => {
        s.uniforms.uT = clock.uT; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt = (modelMatrix * vec4(transformed, 1.0)).xyz;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vAt; uniform float uT;
float lines(vec2 p, float t) { p += 0.35 * vec2(sin(p.y * 1.7 + t), cos(p.x * 1.9 - 0.8 * t)); float a = sin(p.x * 3.1 + 0.9 * t) + sin(dot(p, vec2(-1.9, 2.7)) - 1.1 * t) + sin(dot(p, vec2(-1.4, -2.9)) + 0.7 * t); return pow(1.0 - min(1.0, abs(a) * 0.55), 5.0); }`)
            .replace("#include <opaque_fragment>", `float down = max(0.0, ${WATER.toFixed(3)} - vAt.y); if (down > 0.0) { outgoingLight *= 1.0 + 1.1 * smoothstep(0.02, 0.2, down) * exp(-0.7 * down) * lines(vAt.xz * 1.35, uT); outgoingLight = mix(outgoingLight, vec3(0.012, 0.10, 0.095), 1.0 - exp(-0.95 * down)); }
#include <opaque_fragment>`); if (more) more(s);
    }; material.customProgramCacheKey = () => "townUnder" + (more ? more.name : ""); return material;
}
/** Rings of vertices round the pond: out(q) says how far from the middle ring k of them is, in the direction q. */
function rings(angles, far, height, paint = null) {
    const at = [0, height(POND.x, POND.z), 0], ink = paint ? [...paint(POND.x, POND.z)] : [], idx = [], n = angles.length, edge = [0]; for (let k = 0; k < far.length; k++) for (let i = 0; i < n; i++) { const d = far[k](angles[i]), x = d * Math.cos(angles[i]), z = d * Math.sin(angles[i]); at.push(x, height(POND.x + x, POND.z + z), z); if (paint) ink.push(...paint(POND.x + x, POND.z + z)); edge.push((k + 1) / far.length); }
    for (let i = 0; i < n; i++) idx.push(0, 1 + (i + 1) % n, 1 + i); for (let k = 0; k + 1 < far.length; k++) for (let i = 0; i < n; i++) { const a = 1 + k * n + i, b = 1 + k * n + (i + 1) % n, c = a + n, d = b + n; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("edge", new THREE.Float32BufferAttribute(edge, 1)); if (paint) g.setAttribute("color", new THREE.Float32BufferAttribute(ink, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** The pond. wind: the weather's, which the reeds bend to. */
export function createPond(scene, wind) {
    const all = new THREE.Group(); scene.add(all); const r = mulberry(5), corner = [[LOT.x1, LOT.z1], [LOT.x0, LOT.z1], [LOT.x0, LOT.z0], [LOT.x1, LOT.z0]].map(([x, z]) => Math.atan2(z - POND.z, x - POND.x)), angles = [...Array.from({ length: 120 }, (_, i) => -Math.PI + (i + 0.5) * Math.PI / 60), ...corner].sort((a, b) => a - b);
    const border = (q) => { const c = Math.cos(q), s = Math.sin(q); return Math.min(((c > 0 ? LOT.x1 : LOT.x0) - POND.x) / (Math.abs(c) < 1e-6 ? 1e-6 : c), ((s > 0 ? LOT.z1 : LOT.z0) - POND.z) / (Math.abs(s) < 1e-6 ? 1e-6 : s)); }, share = [0.2, 0.4, 0.55, 0.68, 0.79, 0.88, 0.95, 1], bank = [0.08, 0.2, 0.36, 0.56], C = (h) => new THREE.Color(h), grass = C(0x5ac487), mud = C(0x777250), deepMud = C(0x5d6a4a), pale = C(0xb9ab7c), k = new THREE.Color();
    const ground = rings(angles, [...share.map((u) => (q) => u * rim(POND, q)), ...bank.map((d) => (q) => Math.min(border(q), rim(POND, q) + d)), border], bed, (x, z) => { const o = inland(POND, x, z), h = bed(x, z); if (o < 0) k.copy(pale).lerp(deepMud, Math.min(1, (WATER - h) / 0.8)); else k.copy(mud).lerp(grass, Math.min(1, Math.max(0, (o - 0.03) / 0.3))); return [k.r, k.g, k.b]; });
    const land = new THREE.Mesh(ground, underwater(new THREE.MeshLambertMaterial({ vertexColors: true }))); land.position.set(POND.x, 0, POND.z); land.receiveShadow = true; all.add(land);
    // the water: you see into it from above, and the sky in it from the side; up to six rings run out over it at a time
    const ring = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0)), U = { uT: clock.uT, sky: { value: C(0x9cc7e6) }, sun: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() }, rough: { value: 0 }, ring: { value: ring } }; let turn = 0;
    const water = new THREE.Mesh(rings(angles, [...share.slice(0, 7).map((u) => (q) => u * rim(POND, q)), (q) => rim(POND, q) + 0.05], () => WATER), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...U },
        vertexShader: "varying vec3 at; varying float vEdge; attribute float edge;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.0); at = w.xyz; vEdge = edge; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}",
        fragmentShader: `varying vec3 at; varying float vEdge; uniform float uT, rough; uniform vec3 sky, sun; uniform vec4 ring[6];
#include <fog_pars_fragment>
void main(){ vec2 p = at.xz, g = vec2(0.0); float a = 0.028 + 0.05 * rough;
  g += a * vec2(1.0, 0.4) * cos(dot(p, vec2(3.1, 1.2)) + 1.3 * uT) + a * vec2(-0.5, 0.9) * cos(dot(p, vec2(-1.7, 3.3)) + 1.6 * uT) + 0.6 * a * vec2(0.7, -0.8) * cos(dot(p, vec2(5.9, -6.7)) + 2.6 * uT) + 0.5 * a * vec2(-0.9, -0.5) * cos(dot(p, vec2(-9.7, -5.1)) + 3.3 * uT);
  float crest = 0.0; for (int i = 0; i < 6; i++) { vec2 d = p - ring[i].xy; float s = length(d) + 1e-4, old = uT - ring[i].z, front = s - 0.75 * old, f = ring[i].w * exp(-1.1 * old) * exp(-front * front * 14.0) * step(0.0, old); g += (d / s) * f * cos(front * 20.0) * 0.5; crest += f * max(0.0, cos(front * 20.0)) * 0.16; }
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y)), V = normalize(cameraPosition - at), R = reflect(-V, N); float f = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 4.0), glint = 0.4 * pow(max(dot(normalize(R + 0.10 * vec3(sin(dot(p, vec2(23.0, 9.0)) + 2.1 * uT), 0.0, sin(dot(p, vec2(-11.0, 27.0)) + 2.7 * uT))), sun), 0.0), 420.0);
  vec3 c = mix(vec3(0.03, 0.17, 0.16), mix(sky, vec3(1.0), 0.25), f) + glint + crest; gl_FragColor = vec4(c, clamp(mix(0.13, 0.95, f) + glint + crest, 0.0, 1.0) * smoothstep(1.0, 0.93, vEdge));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` })); water.position.set(POND.x, 0, POND.z); water.renderOrder = 1; all.add(water);
    // planks out over it
    for (let z = DECK.from + 0.16; z < DECK.to; z += 0.3) all.add(box(DECK.half * 2, 0.07, 0.27, Math.round(z * 10) % 3 ? 0x9a7650 : 0x8a6844, DECK.x, DECK.top - 0.035, z)); for (const z of [DECK.to - 1.1, DECK.to - 0.1]) for (const s of [-1, 1]) { const x = DECK.x + s * (DECK.half - 0.08), foot = bed(x, z) - 0.1; all.add(box(0.13, DECK.top + 0.3 - foot, 0.13, 0x6d5238, x, (DECK.top + 0.3 + foot) / 2, z)); }
    // reeds in clumps along the bank, but not where the planks are; a third of them have a brown head
    const spots = [], put = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(); for (let c = 0; c < 15; c++) { const a = -Math.PI / 2 + 0.55 + (c + 0.6 * r()) * (2 * Math.PI - 1.1) / 15; for (let i = 0, m = 5 + Math.floor(9 * r()); i < m; i++) { const b = a + 0.16 * (r() - 0.5), d = rim(POND, b) - 0.28 + 0.4 * r(), x = POND.x + d * Math.cos(b), z = POND.z + d * Math.sin(b); if (!onDeck(x, z, -0.5)) spots.push([x, z, 0.75 + 0.6 * r(), 7 * r()]); } }
    const blade = new THREE.PlaneGeometry(0.045, 1, 1, 4); blade.translate(0, 0.5, 0); { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) { const h = p.getY(i); p.setX(i, p.getX(i) * (1 - 0.9 * h * h)); p.setZ(i, 0.1 * h * h); } blade.computeVertexNormals(); } const heads = spots.filter((_, i) => i % 3 === 0), stem = new THREE.CapsuleGeometry(0.018, 0.13, 3, 6); stem.translate(0, 0.9, 0.08);
    const many = (geo, mat, list, place) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((o, i) => m.setMatrixAt(i, place(o, i))); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; all.add(m); return m; }, stand = ([x, z, h, a]) => put.compose(v.set(x, bed(x, z) - 0.03, z), q.setFromAxisAngle(up, a), s.set(h, h, h));
    many(blade, swayWith(new THREE.MeshLambertMaterial({ color: 0x6d9a4c, side: THREE.DoubleSide }), wind), spots, stand); many(stem, swayWith(new THREE.MeshLambertMaterial({ color: 0x6b4527 }), wind), heads, stand);
    // stones along the edge, half in the water
    many(new THREE.IcosahedronGeometry(1, 1), underwater(new THREE.MeshLambertMaterial({ color: 0x9a9a92, flatShading: true })), Array.from({ length: 17 }, () => { let a = 0; do a = 2 * Math.PI * r(); while (Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2))) < 0.45); const d = rim(POND, a) + 0.24 * (r() - 0.62), k = 0.09 + 0.17 * r() * r(); return [POND.x + d * Math.cos(a), POND.z + d * Math.sin(a), k, 6 * r()]; }), ([x, z, k, a]) => put.compose(v.set(x, bed(x, z) + 0.2 * k, z), q.setFromAxisAngle(up, a), s.set(k * 1.2, k * 0.75, k)));
    // water lilies, which ride the ripples; every third is in flower
    const pads = [[2.75, 0.62], [2.98, 0.74], [2.6, 0.78], [3.25, 0.6], [0.5, 0.72], [0.28, 0.62], [0.72, 0.8], [1.62, 0.74], [1.86, 0.8], [-0.35, 0.7], [-2.72, 0.76]].map(([a, u], i) => ({ x: POND.x + u * rim(POND, a) * Math.cos(a), z: POND.z + u * rim(POND, a) * Math.sin(a), size: 0.2 + 0.13 * r(), turn: 6 * r(), bloom: i % 3 === 0 })), leaf = new THREE.CircleGeometry(1, 22, 0.22, 2 * Math.PI - 0.44); leaf.rotateX(-Math.PI / 2);
    const leaves = many(leaf, new THREE.MeshLambertMaterial({ color: 0x4f8f4a, side: THREE.DoubleSide }), pads, () => put.identity()), petal = new THREE.SphereGeometry(1, 7, 5); petal.scale(0.3, 0.13, 0.8); petal.translate(0, 0, 0.75); const petals = pads.filter((p) => p.bloom).flatMap((p) => Array.from({ length: 13 }, (_, i) => ({ p, i }))), flower = many(petal, new THREE.MeshLambertMaterial({ color: 0xffffff }), petals, () => put.identity()), tip = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1); petals.forEach((o, i) => flower.setColorAt(i, k.setHex(o.i < 8 ? 0xf6c6d8 : 0xfbe7ef))); const base = new THREE.Matrix4(), rel = new THREE.Matrix4();
    return {
        all, water, pads,
        /** Something has broken the surface at x, z. */
        ring(x, z, much = 1) { ring[turn = (turn + 1) % 6].set(x, z, clock.uT.value, much); },
        step(t, { sky = null, rain = 0, sun = null } = {}) {
            clock.uT.value = t; if (sky) U.sky.value.copy(sky); if (sun) U.sun.value.copy(sun).normalize(); U.rough.value = rain; if (rain > 0.05 && Math.random() < 0.5 * rain) { const a = 2 * Math.PI * Math.random(), u = 0.95 * Math.sqrt(Math.random()) * rim(POND, a); this.ring(POND.x + u * Math.cos(a), POND.z + u * Math.sin(a), 0.35); }
            const lie = (p) => base.compose(v.set(p.x + 0.05 * Math.sin(0.23 * t + p.turn), WATER + 0.012 + 0.006 * Math.sin(1.4 * t + 5 * p.turn), p.z + 0.05 * Math.cos(0.19 * t + 2 * p.turn)), q.setFromEuler(tip.set(0.02 * Math.sin(1.3 * t + p.turn), p.turn + 0.1 * Math.sin(0.11 * t + p.turn), 0.02 * Math.cos(1.1 * t + p.turn))), s.setScalar(p.size)); pads.forEach((p, i) => leaves.setMatrixAt(i, lie(p))); leaves.instanceMatrix.needsUpdate = true;
            petals.forEach((o, i) => { lie(o.p); const inner = o.i >= 8, a = inner ? (o.i - 8) * 1.257 + 0.4 : o.i * Math.PI / 4; rel.compose(v.set(0, 0.12, 0), q.setFromEuler(tip.set(inner ? -1.0 : -0.42, a, 0, "YXZ")), one).scale(s.setScalar(inner ? 0.3 : 0.4)); flower.setMatrixAt(i, base.multiply(rel)); }); flower.instanceMatrix.needsUpdate = true;
        },
    };
}
