// FILE: render/spriteStackTightThree.js
// VERSION: v1 -- Round M, arms A and C (docs/sprite-stacking.md section 17, registered at 5ac9b2f74 before this file existed)
//
// THE ADAPTER FOR TIGHT QUADS AND INSTANCE ORDER, over the UNMODIFIED `tableScene` (render/spriteStackTableThree.js, md5 68dbf467c85ed1efb16ad33128647e54, not edited by this round, not even additively).
// It builds the default stack scene with `tableScene`, then changes the three things the register names and nothing else:
//   tight: true         read the atlas back from the scene's own material (the uploaded DataTexture, `uAtlas`, `uFoot`), compute each tile's bounding box of occupied texels
//                       (render/spriteStackTight.mjs), add the per-instance attribute `aRect`, and replace the material's VERTEX shader text by TIGHT_VERT (STACK_VERT with one line added and one
//                       changed). The fragment shader is untouched: it is the frozen STACK_FRAG.
//   order: "reversed"   reverse the list of instances, every instance's attributes together (aSlice, aTurn, and aRect when tight), so the nearest instances draw first.
// With the defaults ({ tight: false, order: "default" }) the scene is exactly what `tableScene(THREE, voxelizeObject, canvas, { n, path: "stack", ...cost })` returns. The mesh path is not touched: use `tableScene`.
//
// three and voxelizeObject are passed in, as everywhere in this family; this file imports no three.
"use strict";
import { tableScene } from "./spriteStackTableThree.js";
import { tileRects, instanceRects, reverseBlocks, TIGHT_VERT } from "./spriteStackTight.mjs";

/** The stack mesh of a tableScene's scene (the one mesh with an instanced geometry). */
const stackMeshOf = (scene) => {
    const m = scene.children.find((c) => c.isMesh && c.geometry && c.geometry.isInstancedBufferGeometry);
    if (!m) throw new Error("tight: the scene has no instanced stack mesh");
    return m;
};

/**
 * opts: { n = 60, tight = false, order = "default" | "reversed", ...cost } where cost is the Round L knobs that apply to the stack path (pixelRatio). Returns what `tableScene` returns plus
 * { tight, order, geometry, rects (the tight rects of the atlas's tiles, or null), rectTexels (their total occupied-rect area over the instances, or null) }.
 */
export function tightScene(THREE, voxelizeObject, canvas, { n = 60, tight = false, order = "default", ...cost } = {}) {
    if (order !== "default" && order !== "reversed") throw new Error("tight: order is default or reversed");
    if (typeof tight !== "boolean") throw new Error("tight: tight is true or false");
    const t = tableScene(THREE, voxelizeObject, canvas, { n, path: "stack", ...cost });
    const mesh = stackMeshOf(t.scene), geometry = mesh.geometry, material = t.material;
    let rects = null, rectTexels = null, aRect = null;
    if (tight) {
        const tex = material.uniforms.uTiles.value, at = material.uniforms.uAtlas.value, foot = material.uniforms.uFoot.value;
        const image = tex.image;
        rects = tileRects({ data: image.data, width: at.y, height: at.z, cols: at.x }, [foot.x, foot.y]);
        aRect = instanceRects(rects, geometry.attributes.aSlice.array);
        rectTexels = 0; for (let i = 0; i < aRect.length; i += 4) rectTexels += aRect[i + 2] * aRect[i + 3];
    }
    if (order === "reversed") {
        const aSlice = reverseBlocks(geometry.attributes.aSlice.array, 4), aTurn = reverseBlocks(geometry.attributes.aTurn.array, 2);
        geometry.setAttribute("aSlice", new THREE.InstancedBufferAttribute(aSlice, 4)); geometry.setAttribute("aTurn", new THREE.InstancedBufferAttribute(aTurn, 2));
        if (aRect) aRect = reverseBlocks(aRect, 4);
    }
    if (tight) {
        geometry.setAttribute("aRect", new THREE.InstancedBufferAttribute(aRect, 4));
        material.vertexShader = TIGHT_VERT; material.needsUpdate = true;
    }
    return { ...t, tight, order, geometry, rects, rectTexels, instanceCount: geometry.instanceCount };
}
