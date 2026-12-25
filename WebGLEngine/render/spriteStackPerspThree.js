// FILE: render/spriteStackPerspThree.js
// VERSION: v1 -- Round K, arm C (docs/sprite-stacking.md sections 13.4 and 13.12)
//
// SPRITE STACKING UNDER A PERSPECTIVE CAMERA, on the GPU: the same instanced quads as render/spriteStackThree.js (that file's stackTexture and stackGeometry are used unedited), one
// ShaderMaterial whose vertex shader is PERSP_VERT (render/spriteStackPerspGpu.mjs: the oblique shader's turntable, then `uViewProj * (xp, y, zp, 1)`) and whose fragment shader is the
// oblique path's own STACK_FRAG. ONE draw call for any number of stacks, exactly as the oblique path. The matrix is viewProjOf(cam, near, far) with near and far from clipFor, so depth is
// the projection's own and the depth buffer sees the scene's bounding sphere.
//
// three is passed in; this file imports no three and runs in node (the geometry half) and in a page (all of it).
"use strict";
import { stackTexture, stackGeometry } from "./spriteStackThree.js";
import { PERSP_VERT, PERSP_FRAG, viewProjOf, clipFor } from "./spriteStackPerspGpu.mjs";

/** The material: uniforms from the stack and the camera's view-projection; depth-tested, alpha-tested in the shader, double-sided. */
export function perspMaterial(THREE, stack, cam, objects, texture) {
    const { near, far } = clipFor(cam, stack, objects);
    return new THREE.ShaderMaterial({
        vertexShader: PERSP_VERT, fragmentShader: PERSP_FRAG,
        uniforms: {
            uFoot: { value: new THREE.Vector2(stack.foot[0], stack.foot[1]) },
            uViewProj: { value: new THREE.Matrix4().fromArray(viewProjOf(cam, near, far)) },
            uAtlas: { value: new THREE.Vector3(stack.atlas.cols, stack.atlas.width, stack.atlas.height) },
            uTiles: { value: texture },
        },
        side: THREE.DoubleSide, depthTest: true, depthWrite: true, transparent: false,
    });
}

/** A mesh for N stacks seen by `cam` (a pinhole camera from render/spriteStackPerspGpu.mjs or render/spriteStackPersp.mjs). dispose() releases the geometry, material and texture. */
export function perspMesh(THREE, stack, objects, cam) {
    const texture = stackTexture(THREE, stack), geometry = stackGeometry(THREE, stack, objects);
    const material = perspMaterial(THREE, stack, cam, objects, texture), { near, far } = clipFor(cam, stack, objects);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    return { mesh, geometry, material, texture, near, far, dispose() { geometry.dispose(); material.dispose(); texture.dispose(); } };
}
