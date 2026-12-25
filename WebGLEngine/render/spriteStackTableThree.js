// FILE: render/spriteStackTableThree.js
// VERSION: v1 -- Round K, arm E (docs/sprite-stacking.md sections 13.6 and 13.12; the register named the page and render/spriteStackTable.mjs, not this file: the page's three.js half is here so a Run gate can drive it)
//
// A PINBALL PLAYFIELD IN TWO WAYS. The same 60 objects (12 bumpers, 48 posts; or the crowd of N) at the same positions in the 1280 x 720 window at view V5:
//   path "stack"  the two models voxelised at one voxel per unit (render/spriteStackTable.mjs buildModels), merged into ONE atlas, and drawn as ONE instanced call with the frozen oblique shader
//                 (STACK_VERT / STACK_FRAG) and the union depth range of the models;
//   path "mesh"   the same two three.js groups drawn as meshes: one InstancedMesh for each primitive of the group (three for the bumper, one for the post), MeshLambertMaterial, one directional light and
//                 one ambient light, and the oblique view as the camera's projection matrix (obliqueMatrix: x = k x + ox, y = k (tilt z - lift y) + oy, depth the stack shader's own).
// THE MESH PLACEMENT, from first principles and fixed before any run: a group point p becomes the voxel-unit point u = (p - origin) / voxelSize (the voxeliser's own grid: voxel i spans origin + i vs to
// origin + (i + 1) vs), and the stack places voxel (ix, iy, iz) of the padded model at world x = o.x + ix + pad.x - FX/2, y = iy (the layer's bottom face, the registered convention), z = o.z + iz + pad.z - FZ/2.
// Nothing here is tuned against the overlap row (KE2).
//
// three and voxelizeObject are passed in; this file imports no three.
"use strict";
import { VIEWS, quarterTurn } from "./spriteStack.mjs";
import { stackTexture, stackMaterial, stackRenderer, readFrame } from "./spriteStackThree.js";
import { TABLE, TABLE_FRAME, KINDS, buildModels, mergeStacks, layoutOf, rangeOf, tableGeometry, obliqueMatrix } from "./spriteStackTable.mjs";
import { normaliseKnobs, isDefaultKnobs, variantFragment, thinInstances, instancesOf } from "./spriteStackOverdraw.mjs";

const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };

/** The instance matrices of one primitive of one model: column-major, 16 numbers an instance, one instance for each object of the kind. */
export function meshMatrices(THREE, model, mesh, objects) {
    mesh.updateMatrix();
    const s = 1 / model.voxelSize, [FX, FZ] = model.stack.foot, base = new THREE.Matrix4().makeScale(s, s, s).multiply(mesh.matrix).elements;
    const out = new Float32Array(objects.length * 16);
    objects.forEach((o, i) => {
        out.set(base, i * 16);
        out[i * 16 + 12] += o.x - FX / 2 + model.pad[0] - model.origin[0] * s;
        out[i * 16 + 13] += -model.origin[1] * s;
        out[i * 16 + 14] += o.z - FZ / 2 + model.pad[1] - model.origin[2] * s;
    });
    return out;
}

/**
 * Build the scene on `canvas`. opts: { n = 60, path = "stack" | "mesh" } and, since Round L (docs/sprite-stacking.md 15.3), the COST KNOBS { pixelRatio = 1, sliceStep = 1, discardOff = false, flatFragment = false }: all default to the Round K behaviour, and
 * the last three apply to the stack path only (see render/spriteStackOverdraw.mjs). A knobbed scene is for TIMING: its picture is not the table's, and `frame()` refuses a drawing buffer that is not the frame. Returns { renderer, scene, camera, path, n, objects, render(), frame(), info(), time({ warm, reps, K }), dispose() }.
 * `frame()` renders once and reads the whole frame back as RGBA with row 0 at the top; `time` is the Round F throughput clock (K renders back to back, ONE read-back a block, the median of `reps`).
 */
export function tableScene(THREE, voxelizeObject, canvas, { n = TABLE.objects, path = "stack", ...cost } = {}) {
    if (path !== "stack" && path !== "mesh") throw new Error("path is stack or mesh");
    const knobs = normaliseKnobs(cost);
    if (path === "mesh" && (knobs.sliceStep !== 1 || knobs.discardOff || knobs.flatFragment)) throw new Error("sliceStep, discardOff and flatFragment are for the stack path only");
    const models = buildModels(THREE, voxelizeObject), stacks = models.map((m) => m.stack), objects = layoutOf(n), view = VIEWS[TABLE.view], frame = TABLE_FRAME;
    const { renderer, scene, camera } = stackRenderer(THREE, canvas, frame);
    if (knobs.pixelRatio !== 1) { renderer.setPixelRatio(knobs.pixelRatio); renderer.setSize(frame.width, frame.height, false); }
    const owned = [];
    let instances = null, expectedInstances = null, stackMat = null;
    if (path === "stack") {
        const merged = mergeStacks(stacks), texture = stackTexture(THREE, merged), geometry = tableGeometry(THREE, merged, objects, quarterTurn), range = rangeOf(stacks, objects, view, frame);
        if (knobs.sliceStep > 1) {
            const t = thinInstances(geometry.attributes.aSlice.array, geometry.attributes.aTurn.array, merged.counts, KINDS, objects, knobs.sliceStep);
            geometry.setAttribute("aSlice", new THREE.InstancedBufferAttribute(t.aSlice, 4)); geometry.setAttribute("aTurn", new THREE.InstancedBufferAttribute(t.aTurn, 2)); geometry.instanceCount = t.count;
        }
        instances = geometry.instanceCount; expectedInstances = instancesOf(merged.counts, KINDS, objects, knobs.sliceStep);
        const material = stackMaterial(THREE, merged, view, frame, objects, texture);
        if (knobs.discardOff || knobs.flatFragment) { material.fragmentShader = variantFragment(knobs); material.needsUpdate = true; }
        stackMat = material;
        material.uniforms.uDepth.value.set(range.min, range.max);
        const mesh = new THREE.Mesh(geometry, material); mesh.frustumCulled = false; scene.add(mesh);
        owned.push(geometry, material, texture);
    } else {
        const range = rangeOf(stacks, objects, view, frame), P = obliqueMatrix(view, frame, range);
        camera.projectionMatrix.set(...P); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        scene.add(new THREE.AmbientLight(0xffffff, 0.55));
        const sun = new THREE.DirectionalLight(0xffffff, 1.0); sun.position.set(1, 2, 1); scene.add(sun);
        models.forEach((model, mi) => {
            const of = objects.filter((o) => o.kind === KINDS[mi]);
            if (!of.length) return;
            model.group.traverse((node) => {
                if (!node.isMesh) return;
                const material = new THREE.MeshLambertMaterial({ color: node.material.color.clone(), side: THREE.DoubleSide });
                const im = new THREE.InstancedMesh(node.geometry, material, of.length);
                im.instanceMatrix.array.set(meshMatrices(THREE, model, node, of)); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false;
                scene.add(im); owned.push(material);
            });
        });
    }
    const gl = renderer.getContext(), px = new Uint8Array(4);
    const render = () => { renderer.clear(); renderer.render(scene, camera); };
    const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const info = () => { const i = renderer.info.render; return { path, n, calls: i.calls, triangles: i.triangles, stacks: objects.length, ...(isDefaultKnobs(knobs) ? {} : { knobs }) }; };
    const buffer = () => ({ width: gl.drawingBufferWidth, height: gl.drawingBufferHeight });
    return {
        renderer, scene, camera, path, n, objects, render, info, knobs, buffer, instances, expectedInstances, material: stackMat,
        frame() { if (knobs.pixelRatio !== 1) throw new Error("frame() reads the whole frame; a scene with pixelRatio other than 1 is for timing"); render(); return readFrame(renderer, frame); },
        time({ warm = 2, reps = 5, K = 20 } = {}) {
            render(); const one = info();
            for (let f = 0; f < warm; f++) { render(); sync(); }
            const thr = [];
            for (let r = 0; r < reps; r++) { const t0 = performance.now(); for (let k = 0; k < K; k++) render(); sync(); thr.push((performance.now() - t0) / K); }
            return { ...one, thr, median: median(thr), min: Math.min(...thr), max: Math.max(...thr) };
        },
        dispose() { for (const o of owned) o.dispose(); renderer.dispose(); },
    };
}
