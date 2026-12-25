// WebGLEngine/world/townThrift.mjs -- 2026-12-25 -- FEWER THINGS TO DRAW IN AVATAR TOWN. A headset draws everything twice, seventy-two times a second, and in a browser asking for a thing costs more than
// drawing it when it is a plank.
//
// weld() makes one thing of all that never moves and has nothing but a plain colour: the pier's 48 planks and posts, the floor and the walls of the room with the lamps. hug() tells the renderer where a
// body is, whatever it is doing, so that somebody behind you is not drawn. Neither changes a picture. Gate: tools/ship/townHeadset-selfcheck.mjs.
"use strict";
import * as THREE from "../vendor/three/three.module.js";

const plain = (o) => { const m = o.material; return o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.morphTargetInfluences && o.renderOrder === 0 && m && m.isMeshLambertMaterial && !m.map && !m.transparent && !m.vertexColors && !m.flatShading && m.side === THREE.FrontSide && m.emissive.getHex() === 0 && !Object.hasOwn(m, "onBeforeCompile"); };
/**
 * Everything plain under `root` as one mesh, or as few as its shadows need. `keep`: groups to leave as they are, with all that is in them. `marked`: only what says of itself that it never moves
 * (userData.still), for things whose other parts do. Whatever is not welded stays where it was. Answers the new meshes.
 */
export function weld(root, { keep = [], marked = false } = {}) {
    root.updateMatrixWorld(true); const back = root.matrixWorld.clone().invert(), found = []; (function look(o) { if (keep.includes(o)) return; if (o !== root && plain(o) && (!marked || o.userData.still)) found.push(o); for (const c of o.children) look(c); })(root);
    const sets = new Map(); for (const o of found) { const k = (o.castShadow ? 1 : 0) + (o.receiveShadow ? 2 : 0); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(o); }
    const out = [], v = new THREE.Vector3(), to = new THREE.Matrix4(), turn = new THREE.Matrix3(); for (const [k, all] of sets) {
        let n = 0, m = 0; for (const o of all) { n += o.geometry.attributes.position.count; m += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; } const at = new Float32Array(3 * n), up = new Float32Array(3 * n), ink = new Float32Array(3 * n), idx = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); let a = 0, i = 0;
        for (const o of all) { const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, c = o.material.color, count = P.count, many = g.index ? g.index.count : count; to.multiplyMatrices(back, o.matrixWorld); turn.getNormalMatrix(to); const mirrored = to.determinant() < 0;
            for (let j = 0; j < count; j++) { v.fromBufferAttribute(P, j).applyMatrix4(to).toArray(at, 3 * (a + j)); v.fromBufferAttribute(N, j).applyMatrix3(turn).normalize().toArray(up, 3 * (a + j)); c.toArray(ink, 3 * (a + j)); }
            for (let j = 0; j < many; j++) { const q = mirrored && j % 3 ? j + (j % 3 === 1 ? 1 : -1) : j; idx[i++] = a + (g.index ? g.index.getX(q) : q); } a += count; }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("normal", new THREE.BufferAttribute(up, 3)); g.setAttribute("color", new THREE.BufferAttribute(ink, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); const one = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); one.castShadow = !!(k & 1); one.receiveShadow = !!(k & 2); one.name = "welded"; out.push(one);
    }
    for (const o of found.reverse()) { o.geometry.dispose(); o.material.dispose(); if (o.children.length) { const g = new THREE.Group(); g.position.copy(o.position); g.quaternion.copy(o.quaternion); g.scale.copy(o.scale); g.add(...o.children); o.parent.add(g); } o.removeFromParent(); } if (out.length) root.add(...out); return out;
}

/** A body is drawn when it can be seen, and not else. A skinned mesh does not know how far its bones have carried it: this answers a function that tells it, once a frame. `spare`: metres past the outermost bone that the body may still reach. */
export function hug(root, spare = 0.45) {
    const skins = [], bones = new Set(), box = new THREE.Box3(), ball = new THREE.Sphere(), p = new THREE.Vector3(), back = new THREE.Matrix4(); root.traverse((o) => { if (!o.isMesh) return; o.frustumCulled = true; if (!o.isSkinnedMesh) return; o.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); skins.push(o); for (const b of o.skeleton.bones) bones.add(b); });
    return () => { if (!skins.length) return; box.makeEmpty(); for (const b of bones) box.expandByPoint(p.setFromMatrixPosition(b.matrixWorld)); box.getBoundingSphere(ball); ball.radius += spare; for (const o of skins) o.boundingSphere.copy(ball).applyMatrix4(back.copy(o.matrixWorld).invert()); };
}
