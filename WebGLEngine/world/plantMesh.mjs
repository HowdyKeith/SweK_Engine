// WebGLEngine/world/plantMesh.mjs -- 2026-12-31 -- A FORGED PLANT (world/plantForge.mjs) AS A MESH OF THREE.JS, with whichever copy of three.js the page has: Avatar Town, My Town and the submarines' tank share it.
//
// A plant is one mesh with up to three kinds of skin: solid, thin (both sides) and glass (see-through). plantMesher(THREE) -> { skins(U), meshOf(plant, skins) }. Gates: tools/ship/townGarden-selfcheck.mjs, plantsElsewhere-selfcheck.mjs.
"use strict";
import { AGES } from "./plantForge.mjs";
export const plantMesher = (THREE) => {
/** Three skins that share one light and one wind. */
function skins(U) {
    const make = (more) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, ...more });
        m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
            s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 lit, swayA, swayB; varying vec3 vLit; uniform float gBeat, gWind;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLit = lit; float gAt = gBeat + modelMatrix[3].x * 0.7 + modelMatrix[3].z * 0.4; transformed += gWind * (swayA * cos(gAt) + swayB * sin(gAt));");
            s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vLit; uniform float gShine;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vLit * gShine;"); }; m.customProgramCacheKey = () => "swek-garden"; return m; };
    return [make({}), make({ side: THREE.DoubleSide }), make({ side: THREE.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false, roughness: 0.15 })];
}
/** A mesh of a forged plant, and what makes it grow. */
function meshOf(plant, materials) {
    const g = new THREE.BufferGeometry(), a = (n, v) => g.setAttribute(n, new THREE.BufferAttribute(v, 3)), at = plant.position.slice(), pos = new THREE.BufferAttribute(at, 3); g.setAttribute("position", pos); for (const n of ["normal", "color", "lit", "swayA", "swayB"]) a(n, plant[n]); g.setIndex(new THREE.BufferAttribute(plant.index, 1));
    let from = 0; plant.groups.forEach((n, i) => { if (n) g.addGroup(from, n, i); from += n; }); g.boundingBox = new THREE.Box3(new THREE.Vector3(...plant.min), new THREE.Vector3(...plant.max)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    const mesh = new THREE.Mesh(g, materials); mesh.castShadow = mesh.receiveShadow = true; const looks = [...plant.ages, plant.position], marks = [...AGES, 1]; let shown = 1;
    return { mesh, get age() { return shown; }, /** 0.03 a sprout, 1 grown. */ grow(age) { age = Math.max(marks[0], Math.min(1, age)); if (age === shown) return; shown = age; if (age === 1) at.set(plant.position); else { let k = 0; while (age > marks[k + 1]) k++; const A = looks[k], B = looks[k + 1], t = (age - marks[k]) / (marks[k + 1] - marks[k]); for (let i = 0; i < at.length; i++) at[i] = A[i] + (B[i] - A[i]) * t; } pos.needsUpdate = true; }, dispose() { g.dispose(); } };
}
return { skins, meshOf };
};
