// FILE: render/spriteStackWorldThree.js
// VERSION: v1 -- Round P, arm C (docs/sprite-stacking.md sections 19.2 and 19.3, registered at db069770b before this file existed)
//
// THE WORLD SCENE'S THREE ADAPTER: a region of the engine's world (render/spriteStackWorld.mjs) drawn in one of three ways from the SAME objects, so the three can be compared:
//
//   "stack"   the default stack path: the eight kinds' stacks merged into one atlas, every object's slices through ONE instanced geometry, the frozen `stackMaterial` of render/spriteStackThree.js.
//   "tight"   Round M's cheapest setting on the same atlas: tight quads (a per-instance rect, the vertex shader of render/spriteStackTight.mjs) AND the instance list reversed (front to back), from the
//             PURE functions of Round M (tileRects, instanceRects, reverseBlocks, TIGHT_VERT), which are not edited. This is the cell the register calls "the tight and reversed stack".
//   "mesh"    the groups' own meshes as one InstancedMesh per primitive, MeshLambertMaterial, one directional and one ambient light, under the oblique view as a projection matrix
//             (obliqueMatrix), positions as the stack path's (meshMatrices of render/spriteStackTableThree.js).
//
// The canvas is transparent (alpha, cleared to 0,0,0,0) so the page can paint a ground on a canvas UNDER it: the ground costs nothing in any timed cell and is in no gated frame.
// three and voxelizeObject are PASSED IN. Returns what the table's scene returns where the Run gate reads it: { renderer, scene, camera, path, region, objects, render, info, buffer, frame(), time() }.
"use strict";
import { VIEWS, quarterTurn } from "./spriteStack.mjs";
import { stackTexture, stackMaterial, stackRenderer, readFrame } from "./spriteStackThree.js";
import { obliqueMatrix } from "./spriteStackTable.mjs";
import { meshMatrices } from "./spriteStackTableThree.js";
import { tileRects, instanceRects, reverseBlocks, TIGHT_VERT } from "./spriteStackTight.mjs";
import { REGIONS, WORLD, WORLD_FRAME, WORLD_KINDS, enginePlan, worldObjects, buildWorldModels, mergeStacks, worldRange, worldGeometry, medianOf } from "./spriteStackWorld.mjs";

export const PATHS = Object.freeze(["stack", "tight", "mesh"]);

/** opts: { region = "A" | "B", path = "stack" | "tight" | "mesh", objects (a precomputed object list, else the engine's plan over the region) }. */
export function worldScene(THREE, voxelizeObject, canvas, { region = "A", path = "stack", objects = null } = {}) {
    if (!PATHS.includes(path)) throw new Error("world: path is stack, tight or mesh");
    const reg = REGIONS[region];
    if (!reg) throw new Error("world: region is A or B");
    const models = buildWorldModels(THREE, voxelizeObject), stacks = models.map((m) => m.stack), list = objects || worldObjects(enginePlan(reg), reg), view = VIEWS[WORLD.view], frame = WORLD_FRAME;
    const { renderer, scene, camera } = stackRenderer(THREE, canvas, frame), owned = [], range = worldRange(stacks, list, view, frame);
    let instances = null, expectedInstances = null, material = null, rects = null, rectTexels = null;
    if (path === "stack" || path === "tight") {
        const merged = mergeStacks(stacks), texture = stackTexture(THREE, merged), geometry = worldGeometry(THREE, merged, list, quarterTurn);
        material = stackMaterial(THREE, merged, view, frame, list, texture);
        material.uniforms.uDepth.value.set(range.min, range.max);
        expectedInstances = list.reduce((a, o) => a + merged.counts[WORLD_KINDS.indexOf(o.kind)], 0);
        if (path === "tight") {
            const tex = material.uniforms.uTiles.value, at = material.uniforms.uAtlas.value, foot = material.uniforms.uFoot.value, image = tex.image;
            rects = tileRects({ data: image.data, width: at.y, height: at.z, cols: at.x }, [foot.x, foot.y]);
            let aRect = instanceRects(rects, geometry.attributes.aSlice.array);
            rectTexels = 0; for (let i = 0; i < aRect.length; i += 4) rectTexels += aRect[i + 2] * aRect[i + 3];
            geometry.setAttribute("aSlice", new THREE.InstancedBufferAttribute(reverseBlocks(geometry.attributes.aSlice.array, 4), 4));
            geometry.setAttribute("aTurn", new THREE.InstancedBufferAttribute(reverseBlocks(geometry.attributes.aTurn.array, 2), 2));
            aRect = reverseBlocks(aRect, 4);
            geometry.setAttribute("aRect", new THREE.InstancedBufferAttribute(aRect, 4));
            material.vertexShader = TIGHT_VERT; material.needsUpdate = true;
        }
        instances = geometry.instanceCount;
        const mesh = new THREE.Mesh(geometry, material); mesh.frustumCulled = false; scene.add(mesh);
        owned.push(geometry, material, texture);
    } else {
        const P = obliqueMatrix(view, frame, range);
        camera.projectionMatrix.set(...P); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        scene.add(new THREE.AmbientLight(0xffffff, 0.55));
        const sun = new THREE.DirectionalLight(0xffffff, 1.0); sun.position.set(1, 2, 1); scene.add(sun);
        models.forEach((model, mi) => {
            const of = list.filter((o) => o.kind === WORLD_KINDS[mi]);
            if (!of.length) return;
            model.group.traverse((node) => {
                if (!node.isMesh) return;
                const mat = new THREE.MeshLambertMaterial({ color: node.material.color.clone(), side: THREE.DoubleSide });
                const im = new THREE.InstancedMesh(node.geometry, mat, of.length);
                im.instanceMatrix.array.set(meshMatrices(THREE, model, node, of)); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false;
                scene.add(im); owned.push(mat);
            });
        });
    }
    const gl = renderer.getContext(), px = new Uint8Array(4), origin = { dx: 0, dy: 0 };
    /** Move the window over the world by (dx, dy) pixels (the page's pan control): the stack path's uOrigin and the mesh path's projection both follow, the depth range stays. 0, 0 is the frame the gate reads. */
    const pan = (dx, dy) => {
        origin.dx = dx; origin.dy = dy;
        if (material) material.uniforms.uOrigin.value.set(frame.ox + dx, frame.oy + dy);
        else { const P = obliqueMatrix(view, { ...frame, ox: frame.ox + dx, oy: frame.oy + dy }, range); camera.projectionMatrix.set(...P); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); }
    };
    const render = () => { renderer.clear(); renderer.render(scene, camera); };
    const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const info = () => { const i = renderer.info.render; return { path, region, calls: i.calls, triangles: i.triangles, objects: list.length }; };
    const buffer = () => ({ width: gl.drawingBufferWidth, height: gl.drawingBufferHeight });
    return {
        renderer, scene, camera, path, region, objects: list, range, render, pan, origin, info, buffer, instances, expectedInstances, material, rects, rectTexels,
        frame() { render(); return readFrame(renderer, frame); },
        time({ warm = 2, reps = 9, K = 20 } = {}) {
            render(); const one = info();
            for (let f = 0; f < warm; f++) { render(); sync(); }
            const blocks = [];
            for (let r = 0; r < reps; r++) { const t0 = performance.now(); for (let k = 0; k < K; k++) render(); sync(); blocks.push((performance.now() - t0) / K); }
            return { ...one, blocks, median: medianOf(blocks), min: Math.min(...blocks), max: Math.max(...blocks) };
        },
        dispose() { for (const o of owned) o.dispose(); renderer.dispose(); },
    };
}
