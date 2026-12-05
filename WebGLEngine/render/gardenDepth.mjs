// WebGLEngine/render/gardenDepth.mjs -- the Abyssal Garden's depth, for a page that draws in front of it
//
// The garden (garden-host.html, noniv/abyssal-garden, MIT) is drawn by WebGPU in a frame behind the sub
// aquarium's transparent WebGL canvas, so without this every sub is drawn in front of all of the garden.
// Two halves:
//
//   THE TAP (inside the garden, WebGPU). The garden's scene depth is reverse-Z with an infinite far plane: its
//   projection puts clip z = NEAR (0.1) and clip w = the forward distance d, so a pixel's depth is NEAR / d
//   (0 is the open water). makeDepthTap() runs one compute pass after the garden's frame that reads the depth
//   at the centre pixel of each cell of a small grid (TAP_W columns, rows by the aspect), turns it into the
//   forward distance (garden metres; SKY for open water) and reads it back to the CPU, one readback in flight
//   at a time. The patch (tools/ship/gardenPatch.mjs, "depth-*") hands each finished grid to
//   window.gardenApi.depth = { w, h, d, cam }, where cam is the garden camera the grid was drawn with.
//
//   THE OCCLUDER (in the parent, three.js). makeOccluder() is a full-screen pass drawn before everything else,
//   which writes no colour and writes the garden's distance (in the view's metres: garden metres / scale) into
//   the view's depth buffer, so a sub behind kelp, rock or the wreck fails the depth test. It is used only while
//   the grid's camera is the camera the view last sent (depthUsable): the grid is a frame or more late, and a
//   grid from another viewpoint would hide the wrong things, so while the camera moves the subs are drawn in
//   front of everything, as before.
//
// WHAT IS NOT CLAIMED: that it has been seen working inside the garden. This sandbox's software WebGPU loses
// its device while the garden builds its world (upstream's own page does the same), so the gate checks the tap
// on a synthetic WebGPU scene and the occluder on a synthetic grid, each on its own. The grid is coarse (one
// sample per cell, no edge refinement), so a sub's outline against kelp is blocky at the grid's resolution.
"use strict";

/** The garden's near plane (main.js: NEAR = 0.1) and its depth convention: depth = NEAR / forward distance. */
export const NEAR = 0.1;
/** The forward distance written for open water (depth 0). */
export const SKY = 1e6;
/** The grid's columns; its rows follow the garden canvas's aspect. */
export const TAP_W = 160;
/** The highest a garden camera may sit (the "camera" patch holds it under -1.2 m). */
export const GARDEN_CAM_MAX_Y = -1.2;
/** How far the grid's camera may be from the one last sent, and still be the same viewpoint. */
export const SAME_VIEW = Object.freeze({ pos: 0.05, angle: 0.002 });

/** A depth value's forward distance (garden metres). */
export const forwardOf = (depth, near = NEAR) => (depth > 0 ? near / depth : SKY);
/** The grid's size for a canvas of W x H. */
export const tapSize = (W, H, tw = TAP_W) => ({ w: tw, h: Math.max(1, Math.round(tw * H / W)) });
/** The pixel a grid cell reads: its centre (integer arithmetic, as the shader does it). */
export const cellPixel = (gx, gy, w, h, W, H) => [Math.floor((gx * 2 + 1) * W / (2 * w)), Math.floor((gy * 2 + 1) * H / (2 * h))];

/** The tap's compute shader: `ms` for a multisampled depth target (sample 0 is read). Rows are written top first. */
export const tapWgsl = (ms) => `
@group(0) @binding(0) var dp: ${ms ? "texture_depth_multisampled_2d" : "texture_depth_2d"};
@group(0) @binding(1) var<storage, read_write> outb: array<f32>;
@group(0) @binding(2) var<uniform> u: vec4u;   // grid w, grid h, canvas W, canvas H
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  if (g.x >= u.x || g.y >= u.y) { return; }
  let p = vec2u((g.x * 2u + 1u) * u.z / (2u * u.x), (g.y * 2u + 1u) * u.w / (2u * u.y));
  let d = textureLoad(dp, vec2i(p), 0);
  outb[g.y * u.x + g.x] = select(${SKY.toFixed(1)}, ${NEAR.toFixed(1)} / d, d > 0.0);
}`;

/**
 * The tap, on the garden's device: bind(view, W, H, ms) whenever the depth target is made, encode(encoder)
 * at the end of a frame's commands, collect(cam, done) after the frame is submitted; done({ w, h, d, cam }) runs
 * when the grid is back. A frame that finds a readback in flight encodes nothing.
 */
export function makeDepthTap(device, { tw = TAP_W } = {}) {
    const BU = globalThis.GPUBufferUsage, MM = globalThis.GPUMapMode;
    const pipes = {};
    const pipe = (ms) => pipes[ms] || (pipes[ms] = device.createComputePipeline({ layout: "auto", compute: { module: device.createShaderModule({ code: tapWgsl(ms) }), entryPoint: "main" } }));
    let st = null, busy = false, encoded = false;
    return {
        bind(view, W, H, ms) {
            if (st) { st.out.destroy(); st.read.destroy(); st.uni.destroy(); }
            const { w, h } = tapSize(W, H, tw), bytes = w * h * 4, p = pipe(!!ms);
            const out = device.createBuffer({ size: bytes, usage: BU.STORAGE | BU.COPY_SRC }), read = device.createBuffer({ size: bytes, usage: BU.MAP_READ | BU.COPY_DST });
            const uni = device.createBuffer({ size: 16, usage: BU.UNIFORM | BU.COPY_DST });
            device.queue.writeBuffer(uni, 0, new Uint32Array([w, h, W, H]));
            const bg = device.createBindGroup({ layout: p.getBindGroupLayout(0), entries: [{ binding: 0, resource: view }, { binding: 1, resource: { buffer: out } }, { binding: 2, resource: { buffer: uni } }] });
            st = { w, h, bytes, p, out, read, uni, bg }; busy = false; encoded = false;
        },
        encode(e) {
            if (!st || busy) return false;
            const c = e.beginComputePass(); c.setPipeline(st.p); c.setBindGroup(0, st.bg); c.dispatchWorkgroups(Math.ceil(st.w / 8), Math.ceil(st.h / 8)); c.end();
            e.copyBufferToBuffer(st.out, 0, st.read, 0, st.bytes);
            busy = encoded = true; return true;
        },
        collect(cam, done) {
            if (!encoded) return false;
            encoded = false; const s = st;
            s.read.mapAsync(MM.READ).then(() => { const d = new Float32Array(s.read.getMappedRange().slice(0)); s.read.unmap(); if (s === st) busy = false; done({ w: s.w, h: s.h, d, cam }); }, () => { if (s === st) busy = false; });
            return true;
        },
        size: () => (st ? { w: st.w, h: st.h } : null),
    };
}

/**
 * Is a grid drawn with `gridCam` usable for the view whose last sent garden camera is `sent`? Both are
 * { x, y, z, yaw, pitch } in garden metres and radians; `sent.y` is held under the garden's ceiling as the
 * garden holds it. A missing camera is not usable.
 */
export function depthUsable(gridCam, sent, tol = SAME_VIEW) {
    if (!gridCam || !sent) return false;
    const sy = Math.min(sent.y, GARDEN_CAM_MAX_Y);
    const da = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    return Math.hypot(gridCam.x - sent.x, gridCam.y - sy, gridCam.z - sent.z) <= tol.pos && da(gridCam.yaw, sent.yaw) <= tol.angle && da(gridCam.pitch, sent.pitch) <= tol.angle;
}

/** A forward distance in the view's metres as a WebGL window depth for a perspective camera (near, far). */
export const windowDepth = (d, near, far) => { const z = Math.max(d, near); return Math.min(1, Math.max(0, 0.5 * ((far + near) / (far - near) - 2 * far * near / ((far - near) * z)) + 0.5)); };

const OCC_FRAG = `
out vec4 occColor;
uniform sampler2D tDepth; uniform vec2 res; uniform float invScale; uniform float near; uniform float far;
void main() {
  vec2 uv = vec2(gl_FragCoord.x / res.x, 1.0 - gl_FragCoord.y / res.y);
  float dg = texture(tDepth, uv).r;
  if (dg >= ${(SKY * 0.5).toFixed(1)}) discard;
  float z = max(dg * invScale, near);
  float ndc = (far + near) / (far - near) - 2.0 * far * near / ((far - near) * z);
  gl_FragDepth = clamp(0.5 * ndc + 0.5, 0.0, 1.0);
  occColor = vec4(0.0);
}`;

/**
 * The parent's occluder: { mesh, update(grid, scale, camera, renderer), clear() }. Add mesh to the scene; it is
 * drawn first (renderOrder), writes depth only, and is hidden until update() is given a grid.
 */
export function makeOccluder(THREE) {
    const tex = new THREE.DataTexture(new Float32Array([SKY]), 1, 1, THREE.RedFormat, THREE.FloatType);
    tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.needsUpdate = true;
    const mat = new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        uniforms: { tDepth: { value: tex }, res: { value: new THREE.Vector2(1, 1) }, invScale: { value: 1 }, near: { value: 0.1 }, far: { value: 1000 } },
        vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
        fragmentShader: OCC_FRAG, depthTest: true, depthFunc: THREE.AlwaysDepth, depthWrite: true, colorWrite: false,   // WebGL writes no depth with the test off, so the test is on and always passes
    });
    // one triangle over the whole screen (cheaper than a quad, and not a PlaneGeometry: the aquarium's gates find its floor as the scene's one plane)
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = -1e9; mesh.visible = false; mesh.userData.noShadow = true;
    let cur = null;
    return {
        mesh,
        update(grid, scale, camera, renderer) {
            if (grid !== cur) {
                cur = grid;
                if (tex.image.width !== grid.w || tex.image.height !== grid.h) { tex.image = { data: grid.d, width: grid.w, height: grid.h }; tex.dispose(); }
                else tex.image.data = grid.d;
                tex.needsUpdate = true;
            }
            const v = renderer.getDrawingBufferSize(new THREE.Vector2());
            mat.uniforms.res.value.copy(v); mat.uniforms.invScale.value = 1 / scale; mat.uniforms.near.value = camera.near; mat.uniforms.far.value = camera.far;
            mesh.visible = true;
        },
        clear() { mesh.visible = false; },
        grid: () => cur,
    };
}
