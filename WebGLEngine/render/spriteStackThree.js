// FILE: render/spriteStackThree.js
// VERSION: v1 -- Round C (docs/sprite-stacking.md)
//
// SPRITE STACKING IN three.js: one InstancedBufferGeometry (a unit quad), one ShaderMaterial, ONE DRAW CALL for any
// number of stacks. Each instance is one slice of one stack: (atlas tile, height, world x, world z) and the stack's
// (cos, sin). The shader (STACK_VERT / STACK_FRAG in render/spriteStack.mjs, the same text the gate reads) places the
// quad with the frozen oblique view, alpha-tests the tile and writes the texel's own colour: no lighting, no tone
// mapping, no colour-space conversion, so a pixel's bytes are the voxel's bytes.
//
// three is passed in, as ui/assetVoxelizer.js does, so this file imports nothing and runs in node (the geometry half) and
// in a page (all of it). The turntable maths and the raster it is compared with live in render/spriteStack.mjs.
"use strict";
import { STACK_VERT, STACK_FRAG, quarterTurn, depthRange } from "./spriteStack.mjs";

/** The atlas as a three DataTexture: nearest sampling, no mipmaps, no colour-space conversion, rows as laid. */
export function stackTexture(THREE, stack) {
    const a = stack.atlas;
    const t = new THREE.DataTexture(a.data, a.width, a.height, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.premultiplyAlpha = false; t.needsUpdate = true;
    return t;
}

/** One instance per (stack, slice): `objects` is [{x, z, yaw}] in texel units. */
export function stackGeometry(THREE, stack, objects) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const n = objects.length * stack.slices.length;
    const aSlice = new Float32Array(n * 4), aTurn = new Float32Array(n * 2);
    let i = 0;
    for (const o of objects) {
        const { c, s } = quarterTurn(o.yaw);
        for (const sl of stack.slices) { aSlice.set([sl.tile, sl.y, o.x, o.z], i * 4); aTurn.set([c, s], i * 2); i++; }
    }
    g.setAttribute("aSlice", new THREE.InstancedBufferAttribute(aSlice, 4));
    g.setAttribute("aTurn", new THREE.InstancedBufferAttribute(aTurn, 2));
    g.instanceCount = n;
    return g;
}

/** The material: uniforms from the stack, the view and the frame; depth-tested, alpha-tested in the shader, double-sided. */
export function stackMaterial(THREE, stack, view, frame, objects, texture) {
    const dr = depthRange(stack, view, objects, frame);        // Round F: stacks wholly outside the frame do not widen the depth range
    return new THREE.ShaderMaterial({
        vertexShader: STACK_VERT, fragmentShader: STACK_FRAG,
        uniforms: {
            uFoot: { value: new THREE.Vector2(stack.foot[0], stack.foot[1]) },
            uView: { value: new THREE.Vector3(view.k, view.tilt, view.lift) },
            uOrigin: { value: new THREE.Vector2(frame.ox, frame.oy) },
            uFrame: { value: new THREE.Vector2(frame.width, frame.height) },
            uDepth: { value: new THREE.Vector2(dr.min, dr.max) },
            uAtlas: { value: new THREE.Vector3(stack.atlas.cols, stack.atlas.width, stack.atlas.height) },
            uTiles: { value: texture },
        },
        side: THREE.DoubleSide, depthTest: true, depthWrite: true, transparent: false,
    });
}

/** A mesh for N stacks. dispose() releases the geometry, material and texture. */
export function stackMesh(THREE, stack, objects, view, frame) {
    const texture = stackTexture(THREE, stack), geometry = stackGeometry(THREE, stack, objects);
    const material = stackMaterial(THREE, stack, view, frame, objects, texture);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    return { mesh, geometry, material, texture, dispose() { geometry.dispose(); material.dispose(); texture.dispose(); } };
}

/**
 * A renderer for exactly the frame: alpha canvas cleared to 0,0,0,0, no antialiasing, pixel ratio 1, the drawing buffer kept so
 * it can be read. Returns { renderer, scene, camera }; the camera is unused (the shader IS the camera) but three wants one.
 */
export function stackRenderer(THREE, canvas, frame) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true, depth: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(1); renderer.setSize(frame.width, frame.height, false);
    renderer.setClearColor(0x000000, 0);
    return { renderer, scene: new THREE.Scene(), camera: new THREE.Camera() };
}

/** Read the frame back as RGBA with row 0 at the TOP (gl.readPixels gives the bottom row first). */
export function readFrame(renderer, frame) {
    const gl = renderer.getContext(), W = frame.width, H = frame.height;
    const raw = new Uint8Array(W * H * 4);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, raw);
    const out = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) out.set(raw.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    return { width: W, height: H, data: out };
}
