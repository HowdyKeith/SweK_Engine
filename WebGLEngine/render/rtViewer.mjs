// WebGLEngine/render/rtViewer.mjs
//
// RTX ROUND 3 -- THE PRESENT PATH. Rounds 1-2 (physics/render/rtPipeline.mjs) gave the mesh a BVH, barycentric
// vertex colour and vec3 albedo; neither round drew a pixel to a screen. This is the third stage the gameplan
// asked for: a real GLB, an orbit camera, progressive accumulation, and a picture on a canvas.
//
// *** NOTHING HERE REACHES INTO rtPipeline.mjs's OWN WGSL. *** Its `pipelineWgsl({bvh:true, rgb:true})` compute
// kernel is used exactly as Round 2 left it, through gfx/device.js's NAME-based binding (device.compute() +
// classify()/bindByName) rather than the index-based `inputs` array physics/render/rtPipeline-selfcheck.mjs's
// runWgslCompute() uses -- this is the first caller to run that WGSL through gfx/device.js at all, so the
// binding names below (outBuf, U, bvhBounds, bvhMeta, bvhOrder, bvhTris) are read from rtPipeline.mjs's own
// `@group(0) @binding(n) var<...> NAME` declarations, not invented.
//
// TWO SMALL KERNELS ARE ADDED HERE, NEITHER OF WHICH TOUCHES A MESH OR A CAMERA:
//   accumulateWgsl  a running mean, accumBuf[i] += (frameBuf[i]-accumBuf[i])/n -- Welford-style, so accumBuf
//                   always holds a directly displayable average and a camera move resets by restarting n at 1
//                   (which makes the update a full overwrite) rather than by a separate zero-fill pass.
//   presentWgsl     a fullscreen triangle whose fragment reads accumBuf DIRECTLY as a storage buffer -- no
//                   texture, no copy. There is no copyBufferToTexture anywhere in this tree outside vendor/;
//                   the established idiom (mpm-gpu.html, fluid-webgpu.html) is to bind one compute pass's
//                   storage output straight into the next pass's input, which is what pass.storage() is for.
//
// WHAT THIS FILE DOES NOT CLAIM: that accumulation across per-frame dispatches is BIT-EXACT against a single
// large-spp dispatch of the same total sample count. It is not -- rngState is seeded once per DISPATCH from
// (seed,x,y) and evolves only within that dispatch's own spp loop, so N frames of spp=1 walk a genuinely
// different random sequence than one frame of spp=N. tools/ship/rtViewer-selfcheck.mjs's primary check is
// therefore the accumulate kernel's arithmetic in ISOLATION, against fabricated input -- exact and decoupled
// from path-tracing noise entirely -- with only an informal secondary sanity pass (no NaN/Inf, real spatial
// variance) against a real mesh. RTX round 14 (task #99) closed the remaining gap: tools/ship/rtViewer-
// selfcheck.mjs's own section 4f proves accumBuf after K real renderFrame() calls is the BIT-EXACT arithmetic
// mean of each call's own raw per-frame output (not fabricated numbers), and, separately, that K accumulated
// frames of spp=S agree in EXPECTATION with one frame of spp=K*S within 3 measured standard errors -- the two
// configurations are STILL never claimed bit-exact against each other, only unbiased estimators of the same
// underlying radiance, exactly as the paragraph above already states.
"use strict";

import { METALS, metalMaterial } from "../physics/render/conductorFresnel.mjs";
import { pipelineWgsl, pipelineUniforms, bvhBuffersFromMesh, bvhBuffersFromTriSoup, bvhBuffersFromMeshes, sbtRecord, meshSbtBuffer, instanceBuffer, VIEW, EPS } from "../physics/render/rtPipeline.mjs";
import { meshTriples } from "../physics/splat/splatMesh.mjs";
import { GLBParser } from "../gpu/GLBParser.js";
import { citySceneMesh } from "../world/cityChunkScene.mjs";
import { PALETTE } from "../world/chunkMesherCore.js";
import { buildTable } from "../physics/render/energyCompensation.mjs";
import { captureBaseCubemap, packCapturedAtlas } from "../physics/render/specularProbeCapture.mjs";
import { toHalf } from "../text/slugAtlas.js";
import { triNormal, baryAt } from "../mesh/meshBVH.mjs";

export const DEFAULT_ALBEDO = Object.freeze([0.68, 0.66, 0.62]);
// RTX round 10 -- the microfacet material's own demo defaults. Roughness picked mid-range (neither a near-
// mirror nor near-Lambertian, so the material actually reads as distinct from the default rather than
// blending into it); ior 1.5 matches pathTracer.mjs's own dielectric default used throughout rtPipeline's gate.
export const DEFAULT_ROUGHNESS = 0.35;
export const DEFAULT_IOR = 1.5;
/** 2026-12-23: the metals `metal` takes, conductorFresnel.mjs's own names. */
export const METAL_NAMES = Object.freeze(Object.keys(METALS));
// RTX round 11 -- captureBaseCubemap()'s own cost is size*size*6 texel evaluations, each a SINGLE prefilterEnv
// sample (alpha=0, per its own "collapses to a point sample" doc) -- trivial at any reasonable size, so 32 is
// picked for a texture that reads as an actual atlas rather than a blocky 8x8, not for speed.
export const DEFAULT_ENV_FACE_SIZE = 32;
// RTX round 12 -- the demo light's own geometry, SCALED against a scene's own `mesh.bounds` rather than an
// absolute size (the two live scenes differ by 17x in bounds.radius: the pavement tile ~0.7, the city ~12).
// Scratch-verified before touching any gated file: r/d = radius/(offset-radius) -- distance to the light's own
// NEAR edge, the same conservative convention rtPipeline-selfcheck.mjs's own r/d comments use, NOT radius/offset
// -- is 0.6/(2.2-0.6) = 0.375 for BOTH scenes. That falls inside the range physics/render/rtPipeline-selfcheck.mjs's
// own NEE gates have actually measured as tractable: r/d~0.16 (section 11b, real clearance, no widening needed)
// up through r/d~0.33 and r/d~0.55 (sections 13/14, each widened there from a smaller, measurably "too noisy"
// value) -- not a value picked by eye.
// Placed ABOVE the scene (+Y) rather than to one side so it reads sensibly from the orbit camera's default
// framing regardless of which of the two scenes or which yaw/pitch a viewer orbits to.
export const DEFAULT_LIGHT_RADIUS_SCALE = 0.6;
export const DEFAULT_LIGHT_OFFSET_SCALE = 2.2;
export const DEFAULT_LIGHT_EMIT = 8;
// RTX round 13 -- makeSceneRadianceOf's own capture position, offset upward from mesh.bounds.center by
// bounds.radius * this scale -- see makeSceneRadianceOf's own doc for why bounds.center EXACTLY is degenerate
// for the real pavement-tile scene (every ray hits the tile's own closed interior). Re-measured directly
// against the real pavement.glb and the real citySceneMesh() city, not a fabricated stand-in: 0.5 gives a
// genuinely mixed hit/miss split for both (tile 29.2%/70.8%, city 43.8%/56.2%), not a value picked by eye.
export const DEFAULT_SCENE_CAPTURE_HEIGHT_SCALE = 0.5;

/**
 * RTX round 11 -- the ANALYTIC sky baked into a texture when `sky:"envMap"` is chosen. The gradient TERM is the
 * exact same formula physics/render/rtPipeline.mjs's own rtMiss/rtMissRgb compute inline for `gradient:true`
 * (`0.3 + 0.7*0.5*(d.y+1)`, matching physics/render/pathTracerGpu.mjs's own gradientSky twin) -- but a bare
 * re-bake of that alone would read as "the same picture, more expensively", not a real demonstration of what an
 * environment map is FOR. A small, fixed-direction sun highlight is added on top so the baked atlas is visibly
 * DISTINCT from the gradient it replaces, the same "reads as distinct, not blending into the default" taste
 * DEFAULT_ROUGHNESS's own comment already states. Purely analytic on purpose, matching the one existing envMap
 * gate's own precedent (physics/render/rtPipeline-selfcheck.mjs section 12 synthesizes its own atlas from an
 * analytic radianceOf() the identical way) -- a real capture-from-scene or HDRI-import pipeline is exactly the
 * "meaningfully more plumbing" rtpipeline-demo-wiring-microfacet-msComp's own closure named as still deferred.
 */
const ENV_SUN_DIR = Object.freeze((() => {
    const v = [0.35, 0.55, 0.3], l = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
})());
export function envRadianceOf(pos, dir) {
    const g = 0.3 + 0.7 * 0.5 * (dir[1] + 1.0);
    const dot = Math.max(0, dir[0] * ENV_SUN_DIR[0] + dir[1] * ENV_SUN_DIR[1] + dir[2] * ENV_SUN_DIR[2]);
    const sun = Math.pow(dot, 400) * 6;
    return [g + sun, g + sun * 0.9, g + sun * 0.75];
}

/**
 * RTX round 13 -- the REAL capture-from-scene alternative `sky:"sceneCapture"` bakes through, in place of
 * envRadianceOf's purely analytic gradient+sun. Returns a `radianceOf(pos, dir)` function -- the exact contract
 * captureBaseCubemap() already takes, so it plugs into the SAME bake/pack/upload pipeline round 11 built with
 * zero changes to any of it -- that traces a REAL ray against `mesh`'s own BVH (mesh.bvh.bvh, the SAME
 * MeshBVH instance physics/render/rtPipeline.mjs's own bvhBuffersFromMesh/bvhBuffersFromTriSoup already build
 * and the GPU compute kernel already traverses -- physics/render/rtPipeline.mjs's own header, line ~614: the
 * GPU traversal is "ported from mesh/meshBVH.mjs's rayTriangle", so this is the SAME acceleration structure and
 * the SAME triangle data, not a second, independently-built one) via `raycastFirst()`. A hit is shaded with a
 * flat DEFAULT_ALBEDO times a simple ambient+NdotL term against the SAME ENV_SUN_DIR envRadianceOf's own sun
 * highlight uses (so a captured wall and an unlit sky read as lit by the same light, not two unrelated light
 * sources); a miss falls back to envRadianceOf(pos, dir) UNCHANGED -- the captured atlas is real geometry
 * silhouetted against the SAME analytic sky round 11 already shipped, not a second sky invented for this round.
 *
 * `pos` is the mesh's own `bounds.center` OFFSET UPWARD by `bounds.radius * DEFAULT_SCENE_CAPTURE_HEIGHT_SCALE`
 * -- NOT bounds.center exactly, and this was a real, adversarial-review-caught correction to this round's own
 * first draft. The reflection-probe convention this position follows (capture FROM the object's own location,
 * not from outside looking in -- the same reasoning envRadianceOf's fixed world-origin capture point never
 * needed, since it ignores `pos` entirely) is still the goal, but the FIRST scratch-verification of this round
 * tested the pavement-tile scene against a fabricated stand-in quad rather than the real GLB -- and the real
 * tile mesh is a thin, CLOSED box, so bounds.center sits literally inside its own solid interior: measured
 * directly against vendor/kenney-city/models/pavement.glb, EVERY ray from bounds.center hits the box's own
 * inner wall (1536/1536, 0 misses), making envRadianceOf's miss-fallback dead code and the "capture" just a
 * flat view of the box's own inside. The SAME height-offset shape round 12's own light placement already uses
 * (mesh.bounds.center + [0, bounds.radius*scale, 0], to clear a thin scene's own geometry) fixes it here too --
 * re-measured directly against BOTH real meshes (the real pavement.glb, not a stand-in, and the real
 * world/cityChunkScene.mjs city) at several candidate scales; 0.5 was the one that produced a genuinely mixed,
 * non-degenerate hit/miss split for BOTH (tile: 29.2% hit/70.8% miss; city: 43.8% hit/56.2% miss), not a value
 * picked by eye.
 */
/**
 * RTX round 13 -- makeSceneRadianceOf's own capture position, single-sourced here so makeRtSession's OWN
 * wiring and this file's gate call the IDENTICAL function rather than two independently-typed restatements of
 * the same formula (an adversarial review found a first draft of this gate re-derived the formula inline,
 * which meant a sabotage of makeRtSession's own bakePos line went unnoticed as long as the gate's own copy
 * stayed correct -- exactly the "two calls, no runtime cross-check" trap pipelineUniforms's own doc already
 * warns about for a different pair of calls). See DEFAULT_SCENE_CAPTURE_HEIGHT_SCALE's own doc for why the
 * offset exists at all.
 */
export function sceneCaptureBakePos(mesh) {
    return [mesh.bounds.center[0], mesh.bounds.center[1] + mesh.bounds.radius * DEFAULT_SCENE_CAPTURE_HEIGHT_SCALE, mesh.bounds.center[2]];
}

export function makeSceneRadianceOf(mesh, { instances = null, extraMeshes = [], cutout = null } = {}) {
    // v4925 -- WITH `instances` the capture traces every placement, as the GPU will draw them, and with `cutout` it looks
    // through the same holes. Before v4925 makeRtSession refused instances under this sky because the capture saw only
    // the one mesh where it was built; and a cutout under it was not refused at all -- the capture saw solid triangles
    // while the frame showed holes. Without either option this is the function it was, to the bit.
    if (instances || cutout !== null) return placedRadianceOf(mesh, { instances, extraMeshes, cutout });
    const inst = mesh.bvh.bvh, tris = inst.tris;
    return (pos, dir) => {
        const hit = inst.raycastFirst(pos[0], pos[1], pos[2], dir[0], dir[1], dir[2]);
        if (!hit) return envRadianceOf(pos, dir);
        const n = triNormal(tris, hit.tri * 9);
        const ndotl = Math.max(0, n[0] * ENV_SUN_DIR[0] + n[1] * ENV_SUN_DIR[1] + n[2] * ENV_SUN_DIR[2]);
        const shade = 0.35 + 0.65 * ndotl;
        return [DEFAULT_ALBEDO[0] * shade, DEFAULT_ALBEDO[1] * shade, DEFAULT_ALBEDO[2] * shade];
    };
}

/**
 * v4925 -- the capture through placements. Each instance's transform (world-from-object, row-major 3x4) is inverted
 * once; a ray is carried into each placement's object space -- its direction NOT renormalised, so `t` is the same
 * distance in both spaces, as physics/render/rtPipeline.mjs's instance stage does -- and the nearest hit over all of
 * them wins. The normal comes back through the inverse transpose. `cutout` is the any-hit cutout rule with the same
 * margin the GPU applies (a hole where all three barycentric weights exceed it): a hit in a hole is passed and the
 * search resumes beyond it. Shading is makeSceneRadianceOf's own.
 */
export function placedRadianceOf(mesh, { instances = null, extraMeshes = [], cutout = null } = {}) {
    const list = [mesh, ...extraMeshes];
    const places = (instances || [{ transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0] }]).map((it, k) => {
        const src = list[it.mesh || 0];
        if (!src) throw new Error("rtViewer: instance " + k + " names mesh " + it.mesh + " and the session holds " + list.length);
        const [a, b, c, tx, d, e, f, ty, g, h, i, tz] = it.transform;
        const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
        const inv = [(e * i - f * h) / det, (c * h - b * i) / det, (b * f - c * e) / det,
                     (f * g - d * i) / det, (a * i - c * g) / det, (c * d - a * f) / det,
                     (d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det];
        return { bvh: src.bvh.bvh, inv, t: [tx, ty, tz] };
    });
    const solid = (tris, tri, P) => { if (cutout === null) return true; const w = baryAt(tris, tri * 9, P[0], P[1], P[2]); return Math.min(w[0], w[1], w[2]) <= cutout; };
    return (pos, dir) => {
        let best = Infinity, bestN = null;
        for (const pl of places) {
            const m = pl.inv, q = [pos[0] - pl.t[0], pos[1] - pl.t[1], pos[2] - pl.t[2]];
            const o = [m[0] * q[0] + m[1] * q[1] + m[2] * q[2], m[3] * q[0] + m[4] * q[1] + m[5] * q[2], m[6] * q[0] + m[7] * q[1] + m[8] * q[2]];
            const dd = [m[0] * dir[0] + m[1] * dir[1] + m[2] * dir[2], m[3] * dir[0] + m[4] * dir[1] + m[5] * dir[2], m[6] * dir[0] + m[7] * dir[1] + m[8] * dir[2]];
            let tMin = 1e-9;
            for (let pass = 0; pass < 64; pass++) {
                const hit = pl.bvh.raycastFirst(o[0], o[1], o[2], dd[0], dd[1], dd[2], best, tMin);
                if (!hit) break;
                if (solid(pl.bvh.tris, hit.tri, hit.point)) {
                    const n = triNormal(pl.bvh.tris, hit.tri * 9);
                    const w = [m[0] * n[0] + m[3] * n[1] + m[6] * n[2], m[1] * n[0] + m[4] * n[1] + m[7] * n[2], m[2] * n[0] + m[5] * n[1] + m[8] * n[2]];
                    const l = Math.hypot(w[0], w[1], w[2]) || 1;
                    best = hit.t; bestN = [w[0] / l, w[1] / l, w[2] / l];
                    break;
                }
                tMin = hit.t * (1 + 1e-9) + 1e-9;            // a hole: look again beyond it
            }
        }
        if (!bestN) return envRadianceOf(pos, dir);
        const ndotl = Math.max(0, bestN[0] * ENV_SUN_DIR[0] + bestN[1] * ENV_SUN_DIR[1] + bestN[2] * ENV_SUN_DIR[2]);
        const shade = 0.35 + 0.65 * ndotl;
        return [DEFAULT_ALBEDO[0] * shade, DEFAULT_ALBEDO[1] * shade, DEFAULT_ALBEDO[2] * shade];
    };
}

/**
 * The Uint16Array a real GPU texture upload needs for an "rgba16float" binding -- NOT what envMapTexture()'s own
 * `data` field carries. envMapTexture() (physics/render/rtPipeline.mjs) passes an atlas's raw Float32Array
 * straight through with a format LABEL, because its one caller (tools/ship/headlessGpu.mjs's
 * runWgslComputeNative) does its OWN separate half-float conversion before calling gpu.queue.writeTexture --
 * confirmed by reading that file directly rather than assumed from the label. gfx/device.js's device.texture()
 * does no such conversion: WebGPU's writeTexture copies raw bytes (8 bytes/texel for rgba16float, so a
 * Float32Array would upload its OWN 4-byte-per-channel bit pattern into a 2-byte-per-channel slot, reading back
 * as ~4 billion times too large or a subnormal near-zero, not merely imprecise) and WebGL2's HALF_FLOAT texImage2D
 * path requires the SAME already-packed half-float bits. text/slugAtlas.js's toHalf() is the canonical codec
 * (headlessGpu.mjs's own comment: its CPU reference "is graded against text/slugAtlas.js's toHalf/fromHalf
 * specifically") -- reused here rather than re-derived.
 */
export function packAtlasHalfFloat(atlas) {
    const half = new Uint16Array(atlas.data.length);
    for (let i = 0; i < atlas.data.length; i++) half[i] = toHalf(atlas.data[i]);
    return half;
}

// *** v4919 -- INSTANCES, THE TREE OVER THEM, AND THE ANY-HIT CUTOUT REACH THE VIEWER. ***
// physics/render/rtPipeline.mjs has had the any-hit stage and instances since v4915 and the tree over instances
// since v4918, each held to the CPU reference in its own gate, and none with a caller outside that gate. These two
// helpers and three makeRtSession options (`instances`, `instanceTree`, `cutout`) are the first.
/**
 * Where a mesh's placements are: the box around the mesh's own root box carried through each instance's `transform`
 * (world-from-object, row-major 3x4), in meshBounds()'s shape. A session with instances frames its camera and places
 * its light by this, because the mesh's own bounds say where ONE copy is.
 */
export function placedBounds(mesh, instances, extraMeshes = []) {
    if (!instances || !instances.length) throw new Error("rtViewer: placedBounds needs at least one instance");
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], list = [mesh, ...extraMeshes];
    for (const inst of instances) {
        const m = inst.transform, b = (list[inst.mesh || 0] || mesh).bounds;   // v4925 -- each placement's own mesh
        for (let c = 0; c < 8; c++) {
            const p = [c & 1 ? b.max[0] : b.min[0], c & 2 ? b.max[1] : b.min[1], c & 4 ? b.max[2] : b.min[2]];
            for (let r = 0; r < 3; r++) {
                const v = m[r * 4] * p[0] + m[r * 4 + 1] * p[1] + m[r * 4 + 2] * p[2] + m[r * 4 + 3];
                lo[r] = Math.min(lo[r], v); hi[r] = Math.max(hi[r], v);
            }
        }
    }
    const center = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    return Object.freeze({ min: lo, max: hi, center, radius: Math.max(1e-4, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2) });
}

/**
 * `n` x `n` placements of a mesh on its own ground plane (x, z), centred where the one mesh is, each a quarter turn
 * about the vertical through the mesh's centre further than the last so the copies do not read as one tiled picture.
 * `gap` is the space between neighbours as a fraction of the mesh's larger ground extent. Returns the `instances`
 * array makeRtSession takes: [{ transform }], rigid, never mirrored.
 */
export function instanceGrid(mesh, n = 3, { gap = 0.25 } = {}) {
    if (!Number.isInteger(n) || n < 1) throw new Error("rtViewer: instanceGrid needs a whole number of copies a side, got " + n);
    // v4925 -- `mesh` may be a LIST: the placements then take its meshes in turn (mesh: k % length), the pitch is the
    // largest ground extent among them, and each is turned about ITS OWN centre and set down with that centre where the
    // first mesh's centre would be in its cell (ground position only: every mesh keeps its own height). One mesh: as before.
    const list = Array.isArray(mesh) ? mesh : [mesh];
    const b = list[0].bounds, pitch = Math.max(...list.map((m) => Math.max(m.bounds.max[0] - m.bounds.min[0], m.bounds.max[2] - m.bounds.min[2]))) * (1 + gap), [cx, , cz] = b.center, out = [];
    for (let iz = 0; iz < n; iz++) for (let ix = 0; ix < n; ix++) {
        const q = (ix + iz * n) % 4, co = [1, 0, -1, 0][q], si = [0, 1, 0, -1][q];
        const ox = (ix - (n - 1) / 2) * pitch, oz = (iz - (n - 1) / 2) * pitch;
        // world = R (p - c_k) + c_0 + o, R a turn about +y: rows (co, 0, si), (0, 1, 0), (-si, 0, co); c_k = c_0 for one mesh
        const k = (ix + iz * n) % list.length, [kx, , kz] = list[k].bounds.center;
        out.push({ transform: [co, 0, si, cx + ox - (co * kx + si * kz), 0, 1, 0, 0, -si, 0, co, cz + oz - (-si * kx + co * kz)],
                   ...(list.length > 1 ? { mesh: k } : {}) });
    }
    return out;
}

/**
 * Axis-aligned bounds of a bvhBuffersFromMesh() result. Node 0 is always the BVH's root, and the root's own
 * box (mesh/meshBVH.mjs's build) already covers every triangle -- so this reads it rather than re-scanning
 * the mesh's positions a second time.
 */
export function meshBounds(bvh) {
    const b = bvh.bounds.subarray(0, 6);
    const center = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2];
    const radius = Math.max(1e-4, Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2);
    return Object.freeze({ min: [b[0], b[1], b[2]], max: [b[3], b[4], b[5]], center, radius });
}

/**
 * Parsed GLB bytes -> a BVH ready for rtPipeline, via the exact bridge mesh/colliderFromGLB.mjs already uses:
 * GLBParser.parse -> splatMesh.mjs's meshTriples (flat -> nested triples) -> rtPipeline.mjs's bvhBuffersFromMesh.
 * Skinned GLBs are out of scope here for the same reason colliderFromGLB.mjs names: the scene-graph walk this
 * depends on only fully bakes an UNSKINNED file to world space.
 *
 * RTX round 15 -- `parsed.colors` (GLBParser.parse's own per-vertex COLOR_0/baseColorFactor bake, `vc*3` floats,
 * indexed the SAME as `parsed.positions`) is reshaped into the `[[r,g,b],...]` triples bvhBuffersFromMesh's own
 * `opts.colors` expects and attached automatically -- costs nothing when `vertexColors` is never requested at
 * the session level (see makeRtSession's own doc), the same "safe to always compute, only activated on request"
 * shape round 13's own envAtlas bake already established. Scratch-verified before touching this file: the
 * live demo's own pavement.glb has NO COLOR_0 accessor and no per-vertex-meaningful baseColorFactor variance --
 * `parsed.colors` comes back `undefined` for it -- so this path is exercised (and gated) by the city scene, not
 * the tile; kept here anyway so a FUTURE GLB with real vertex colors works with zero further plumbing.
 */
export async function loadMeshBvh(arrayBuffer, opts = {}) {
    const parsed = await GLBParser.parse(arrayBuffer, opts.parse || {});
    const { positions, indices } = meshTriples({ positions: parsed.positions, indices: parsed.indices });
    const colors = parsed.colors ? Array.from({ length: parsed.colors.length / 3 }, (_, i) => [parsed.colors[i * 3], parsed.colors[i * 3 + 1], parsed.colors[i * 3 + 2]]) : undefined;
    const bvh = bvhBuffersFromMesh(positions, indices, { ...(colors ? { colors } : {}), ...(opts.bvh || {}) });
    return Object.freeze({ bvh, bounds: meshBounds(bvh), vertexCount: positions.length, triangleCount: indices.length });
}

/**
 * RTX ROUND 5 -- the same {bvh, bounds, vertexCount, triangleCount} shape loadMeshBvh() returns, so
 * makeRtSession() below (which only ever reads `mesh.bvh`) needs no changes to render either scene: a
 * procedurally generated building (world/cityChunkScene.mjs's citySceneMesh(), itself CityGen.js + the same
 * greedy mesher every kaiju world's on-screen terrain already uses) via bvhBuffersFromTriSoup() rather than
 * loadMeshBvh()'s GLB-and-indices path -- there is no GLB here, and no indices, only chunkMesherCore.js's own
 * already-flat, world-space triangle soup.
 *
 * RTX round 15 -- `scene.cols` is citySceneMesh()'s OWN already-computed per-vertex colour (by height/material,
 * per that function's own header), already in the exact 9-floats-per-triangle, position-aligned layout
 * bvhBuffersFromTriSoup's own `opts.colors` expects -- "ready to hand straight to... bvhBuffersFromTriSoup(verts,
 * {colors: cols}), no further conversion" is citySceneMesh()'s own doc comment, proven by tools/ship/
 * cityChunkScene-selfcheck.mjs's own section 5 well before this round existed to use it. Attached the same
 * always-safe way loadMeshBvh's own colors are above.
 *
 * RTX round 17 -- `scene.matCodes` (chunkMesherCore.js's own new per-triangle voxel id, threaded through
 * citySceneMesh() unmodified) is turned into a compact `materialIndex` plus a real, PALETTE-derived SBT record
 * table by materialTableFromCodes() below, attached the same always-safe way -- `mesh.meshRecords` costs
 * nothing when `meshMaterials` is never requested at the session level (see makeRtSession's own doc).
 */
export function loadCityBvh(opts = {}) {
    const scene = citySceneMesh(opts.scene || {});
    const { records, materialIndex } = materialTableFromCodes(scene.matCodes);
    const bvh = bvhBuffersFromTriSoup(scene.verts, { colors: scene.cols, materialIndex, ...(opts.bvh || {}) });
    return Object.freeze({ bvh, bounds: meshBounds(bvh), vertexCount: scene.vertexCount, triangleCount: scene.triangleCount, meshRecords: records });
}

/**
 * RTX round 17 -- turns a per-triangle array of ABSOLUTE voxel ids (world/chunkMesherCore.js's own `matIds`,
 * threaded through citySceneMesh() as `matCodes`) into the two things physics/render/rtPipeline.mjs's own
 * `meshMaterials` option needs: a compact, 0-based `materialIndex` (one per triangle, as `bvhBuffersFromMesh`/
 * `bvhBuffersFromTriSoup`'s own `opts.materialIndex` contract requires -- a raw voxel id like 5 is NOT a valid
 * SBT record index and would read past the end of a small `records` array) and the `records` array itself, one
 * per DISTINCT code actually used, built straight from world/chunkMesherCore.js's own PALETTE -- the SAME
 * lookup table `cols` already used for the identical triangle, not a second, independently-chosen colour. Pure
 * and GPU-free: testable directly against fabricated or real `matCodes` with no device at all. Exported (not
 * inlined into loadCityBvh) so tools/ship/rtViewer-selfcheck.mjs can hold it to exact values.
 */
export function materialTableFromCodes(matCodes) {
    const distinct = [...new Set(matCodes)].sort((a, b) => a - b);
    const codeToIndex = new Map(distinct.map((code, i) => [code, i]));
    const records = distinct.map((code) => sbtRecord({ hit: "lambertian", albedo: PALETTE[code] || [1, 1, 1] }));
    const materialIndex = Int32Array.from(matCodes, (code) => codeToIndex.get(code));
    return Object.freeze({ records: Object.freeze(records), materialIndex });
}

/**
 * Spherical orbit around `center`: yaw/pitch in radians, dist a scalar. kenney-kit.html's own formula,
 * restated here rather than imported -- that page's version is wired straight to its own pointer handlers.
 */
export function orbitEye({ yaw = 0, pitch = 0.4, dist = 4, center = [0, 0, 0] } = {}) {
    const cp = Math.cos(pitch);
    return Object.freeze({
        eye: [center[0] + dist * Math.sin(yaw) * cp, center[1] + dist * Math.sin(pitch), center[2] + dist * Math.cos(yaw) * cp],
        look: center.slice(), up: [0, 1, 0],
    });
}

/**
 * RTX round 16 -- rtx-viewer.html's own pointer-drag math, extracted into a pure, exported, testable function
 * rather than left inline in the page's event handlers (where it has sat, unimported and unverified by any
 * gate, since round 3). Mirrors render/orbitCamera.mjs's own established "the page owns the events; this
 * module owns what they mean" split for orrery-gpu.html -- restated here rather than reusing that module
 * directly, the same "restated, not shared" precedent orbitEye()'s own doc comment above already states
 * against kenney-kit.html, because orbitCamera.mjs's own convention (Z-up, orbiting about +z, a wrapped yaw
 * and a `distance` field on a frozen state object) does not match orbitEye()'s own (Y-up, a bare yaw/pitch/dist
 * triple, yaw left unwrapped since only sin/cos of it are ever read). Computes the identical arithmetic as the
 * inline formula it replaces -- "byte-identical" elsewhere in this file means generated WGSL text; this is
 * plain JS, so that word is avoided here -- scratch-verified before touching this file.
 */
export function dragOrbit(yaw, pitch, dx, dy, { sensitivity = 0.006, pitchMin = 0.05, pitchMax = 1.5 } = {}) {
    return { yaw: yaw + dx * sensitivity, pitch: Math.max(pitchMin, Math.min(pitchMax, pitch + dy * sensitivity)) };
}

/**
 * RTX round 16 -- the same extraction for rtx-viewer.html's own wheel-dolly math. `bounds` is the loaded
 * mesh's own `bounds` (only `.radius` is read) so the clamp scales with whichever scene is loaded, exactly as
 * the inline formula it replaces already did. Computes the identical arithmetic as that formula, scratch-
 * verified before touching this file.
 */
export function dollyOrbit(dist, deltaY, bounds, { sensitivity = 0.001, minScale = 1.2, maxScale = 20 } = {}) {
    return Math.max(bounds.radius * minScale, Math.min(bounds.radius * maxScale, dist * Math.exp(deltaY * sensitivity)));
}

/**
 * The accumulate kernel. `count` is the total float count (w*h*3), baked as a const because it only changes
 * on resize, which already needs new buffers. Pure elementwise arithmetic -- no knowledge of pixels, rays, or
 * the mesh at all, which is what makes it checkable against fabricated input independent of path-tracing noise.
 *
 * accumBuf is bound at 0 and frameBuf at 2 (not the reverse) so tools/ship/webgpuHarness.mjs's runWgslCompute
 * can grade this kernel directly: it always reads back binding 0 and seeds it from `outInit`, and binds a
 * uniform at 1 when given one -- accumBuf (the output this test cares about, with its PRIOR value as outInit)
 * and F both land where that harness already expects them, with frameBuf as an ordinary `inputs` entry. The
 * numeric index is otherwise irrelevant: gfx/device.js's own binding is by NAME (see makeRtSession below),
 * never by this number.
 */
/* 2026-12-23 -- `scalar`: the frame holds ONE number a pixel (the rough-metal pipeline writes outBuf[pixel]) and the average three. Until
 * then this kernel read it as three a pixel, and material:"microfacet" was drawn as three small copies over a black picture, unseen because
 * no gate looked at where a pixel lands. F.y picks the channel a frame is folded into: 1, 2 or 3, or 0 for all three (a grey picture). */
export function accumulateWgsl(count, { scalar = false } = {}) {
    return `
@group(0) @binding(0) var<storage, read_write> accumBuf : array<f32>;
@group(0) @binding(1) var<uniform> F : vec4<f32>;
@group(0) @binding(2) var<storage, read> frameBuf : array<f32>;
const N : u32 = ${count}u;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid : vec3<u32>) {
  let i = gid.x;
  if (i >= N) { return; }
${scalar ? `  let c = u32(F.y);
  if (c > 0u && i % 3u != c - 1u) { return; }
` : ""}  let n = F.x;
  accumBuf[i] = accumBuf[i] + (frameBuf[${scalar ? "i / 3u" : "i"}] - accumBuf[i]) / n;
}
`;
}

/**
 * The present kernel: an attributeless fullscreen triangle (the tree's standard "big triangle" trick, e.g.
 * gfx/device.js's own MIP_BLIT_WGSL) whose fragment reads accumBuf at the fragment's own pixel index. W/H are
 * baked as consts rather than a uniform for the same resize reasoning as accumulateWgsl's `count`.
 */
export function presentWgsl(w, h) {
    return `
@group(0) @binding(0) var<storage, read> accumBuf : array<f32>;
const W : i32 = ${w};

struct VSOut { @builtin(position) pos : vec4<f32> };
@vertex fn vs(@builtin(vertex_index) vi : u32) -> VSOut {
  var p = array<vec2<f32>, 3>(vec2<f32>(-1.0, -1.0), vec2<f32>(3.0, -1.0), vec2<f32>(-1.0, 3.0));
  var o : VSOut;
  o.pos = vec4<f32>(p[vi], 0.0, 1.0);
  return o;
}
@fragment fn fs(@builtin(position) pos : vec4<f32>) -> @location(0) vec4<f32> {
  let x = i32(pos.x);
  let y = i32(pos.y);
  let idx = (y * W + x) * 3;
  let r = clamp(accumBuf[idx], 0.0, 1.0);
  let g = clamp(accumBuf[idx + 1], 0.0, 1.0);
  let b = clamp(accumBuf[idx + 2], 0.0, 1.0);
  return vec4<f32>(r, g, b, 1.0);
}
`;
}

/**
 * Wires rtPipeline.mjs's bvh compute kernel, the accumulate kernel and the present kernel through one
 * gfx/device.js device, sharing storage buffers by NAME across pipelines rather than copying between them
 * (outBuf is bound to the raytrace pipeline as its output AND to the accumulate pipeline as `frameBuf`;
 * accumBuf is bound to the accumulate pipeline as read_write AND to the present pipeline as read).
 *
 * `material` (RTX round 10, default "lambertian") is the FIRST production caller of `microfacet`/`msComp` --
 * every gate exercising them until now was physics/render/rtPipeline-selfcheck.mjs alone (see that file's own
 * backlog entries naming this gap directly). Left at its default, this function's own generated WGSL and
 * uniforms are BYTE-IDENTICAL to before this round -- the same "a caller which never asks for a capability
 * sees no change" rule `rgb`/`bvh`/`nee`/`microfacet` itself all already hold to; `material: "microfacet"` is
 * opt-in. There is no THIRD, msComp-less microfacet mode here on purpose: msComp is what rtpipeline-
 * multiscatter-energy-compensation's own round completed the material's story with, and a demo page choosing
 * between three material buttons is more surface than this round's scope asks for -- see this round's own
 * backlog entry for why envMap (the OTHER capability task #142 names) is deferred rather than added here too.
 *
 * `sky` (RTX round 11, default "gradient") is that deferral closed: the FIRST production caller of `envMap`,
 * orthogonal to `material` (envMap composes freely with both rgb and microfacet -- pipelineWgsl() itself throws
 * only on envMap+gradient together, never envMap+rgb or envMap+microfacet). Left at its default, BYTE-IDENTICAL
 * WGSL and uniforms to before this round, the same rule `material` above already holds to. `sky:"envMap"` bakes
 * a small analytic sky (envRadianceOf(), this file's own JS twin of rtMiss's inline gradient formula plus a
 * fixed-direction sun highlight so the baked result reads as visibly distinct from the gradient it replaces)
 * into a real texture, ONCE at session creation -- see envRadianceOf's own doc above for why this is analytic
 * rather than a real scene capture or HDRI import, matching the one existing envMap gate's own precedent.
 *
 * `sky:"sceneCapture"` (RTX round 13) is that deferral closed in turn: a THIRD value, generating BYTE-IDENTICAL
 * WGSL to "envMap" (both set pipelineWgsl's own `envMap:true`) -- the difference is entirely in what the baked
 * ATLAS'S OWN CONTENT is, not in the generated shader text, so this is a scene-level change WGSL comparison
 * alone cannot see, the same shape round 12's own light-record probe exists to catch. Bakes through
 * makeSceneRadianceOf(mesh) (see that function's own doc above) instead of envRadianceOf -- a REAL ray traced
 * against the mesh's own BVH, not a second analytic formula.
 *
 * `direct` (RTX round 12, default "bsdf") is the FIRST production caller of `microfacet`'s own "nee"/"mis"
 * modes (round 8's own three-way option) -- and the first time this session's scene ever contains a real
 * light. Meaningful ONLY when `material` is "microfacet" (plain Lambertian's own `nee` is a boolean with no
 * MIS mode, a genuinely different, larger design fork this round does not take -- see the option's own inline
 * comment below). Left at its default, BYTE- AND SCENE-IDENTICAL to every round before this one: no light is
 * added to `sbt` unless `direct` is explicitly "nee" or "mis".
 *
 * `vertexColors` (RTX round 15, default false) is rtPipeline.mjs's own `vertexColors` WGSL option (bound at
 * BVH_BINDINGS.vertColors, name "bvhVertColors"), which had NO production caller until now -- every mesh this
 * function has ever rendered used ONE flat `albedo` regardless of what per-vertex colour data (if any) the
 * mesh itself carried. Meaningful ONLY under material:"lambertian" -- rtPipeline.mjs's own pipelineWgsl()
 * throws on `vertexColors && !rgb`, and `rgb` is forced false under microfacet (see `material`'s own doc
 * above), so `vertexColors:true` under material:"microfacet" is accepted-but-inert, the same shape `direct`
 * has under material:"lambertian". Left at its default, BYTE-IDENTICAL WGSL to before this round. When
 * requested and actually meaningful (lambertian), throws if the mesh's own `bvh.vertColors` is null -- a
 * caller asking for vertex colours on a mesh with none is a real mistake, not a silent flat-render fallback.
 * loadMeshBvh()/loadCityBvh() now attach `bvh.vertColors` automatically whenever real per-vertex colour data
 * is available (see their own docs) -- scratch-verified before touching this file: the live demo's own
 * pavement.glb has none (no COLOR_0 accessor), so this option's real, gated demonstration is the city scene.
 *
 * `meshMaterials` (RTX round 17, default false) is rtPipeline.mjs's own `meshMaterials` WGSL option (bound at
 * BVH_BINDINGS.matIndex/meshSbt, names "bvhMatIdx"/"bvhSbt") -- a PER-TRIANGLE material selection, which had
 * NO production caller until now: physics/render/rtPipeline.mjs proved meshMaterials/meshSbtBuffer()/bvhMatIdx
 * correct in isolation since RTX round 4, but no mesh this function has ever rendered was ever anything but
 * ONE mesh-wide record (or one flat vertexColors tint on top of it). Unlike vertexColors, meshMaterials does
 * NOT need `rgb` (rtPipeline.mjs's own doc: "HIT_SHADERS' scalar path reads rec.y exactly as the single-record
 * MESH_SBT path always has; only the SOURCE of rec changes"), but IS meaningful only under material:"lambertian"
 * here for a different reason: materialTableFromCodes()'s own records are built `hit:"lambertian"` from real
 * PALETTE colour data, which has no roughness/ior to give a "microfacet" record -- fabricating those values
 * would be exactly the kind of invented data this arc's own taste already refuses (see loadCityBvh's own doc),
 * so meshMaterials:true under material:"microfacet" is accepted-but-inert, the same shape vertexColors has.
 * Left at its default, BYTE-IDENTICAL WGSL to before this round. When requested and actually meaningful
 * (lambertian), throws if the mesh has no per-triangle material table -- loadCityBvh() attaches both
 * `mesh.meshRecords` and `bvh.matIndex` automatically (see its own doc); loadMeshBvh() does not yet, since the
 * live pavement-tile GLB is a single primitive with exactly one material slot (a degenerate case not worth the
 * wiring for a demo whose whole point is showing MULTIPLE materials).
 *
 * v4919 -- three more, each rtPipeline.mjs's own option with no caller until now, each BYTE-IDENTICAL WGSL and
 * uniforms when left out:
 * `instances` (default null): [{ transform, albedo?, sbtOffset? }], transform world-from-object, row-major 3x4. The
 * mesh is then drawn once per instance and NOT where it was built. Every instance takes the session's own material
 * (its `albedo` if it names one, lambertian only); under meshMaterials each takes the mesh's table, from `sbtOffset`
 * (default 0). The light and the returned `bounds` follow placedBounds(). v4925: allowed with sky:"sceneCapture",
 * whose capture now traces every placement (placedRadianceOf) from the middle of placedBounds(); refused before.
 * `instanceTree` (default true, read only with `instances`): walk the tree instanceBuffer() appends; false walks the
 * list. They must agree on every pixel -- the list is the tree's control, and the gate holds them to it.
 * `cutout` (default null): the any-hit stage's cutout rule with this barycentric margin kept solid, 0 <= m < 1/3.
 * 0 is a real value -- every triangle is all hole -- so null, not 0, is "off". v4925: sky:"sceneCapture" now looks
 * through the same holes; before it captured the triangles solid while the frame drew them cut.
 * v4925 -- `extraMeshes` (default []): more viewer meshes the instances may name by index (`mesh: k`, 0 being `mesh`).
 * They are laid end to end in one set of buffers (rtPipeline.mjs's bvhBuffersFromMeshes); per-vertex colours and
 * per-triangle materials do not survive that, so vertexColors and meshMaterials are refused with them. Needs instances.
 * v4925 -- `alpha` (default null): the any-hit stage's alpha rule, each candidate hit accepted with this probability,
 * 0 <= p <= 1 -- see-through on average. One any-hit rule at a time, so it is refused with `cutout`; and refused with
 * sky:"sceneCapture", whose capture is a fixed picture a probability cannot be baked into honestly.
 *
 * `metal` (2026-12-23; one of METAL_NAMES, default null) under material:"microfacet" gives the surface that metal's measured colour in
 * place of `ior`. The pipeline carries one channel, so the frames take turns: red, green, blue, each averaged on its own, with one seed a
 * triple; the first frame after a reset is shown grey. Inert under "lambertian", as `direct` is.
 */
export function makeRtSession(device, { mesh, w, h, albedo = DEFAULT_ALBEDO, gradient = true, spp = 1, eps = EPS,
                                          material = "lambertian", roughness = DEFAULT_ROUGHNESS, ior = DEFAULT_IOR,
                                          sky = "gradient", envFaceSize = DEFAULT_ENV_FACE_SIZE, direct = "bsdf",
                                          vertexColors = false, meshMaterials = false,
                                          instances = null, instanceTree = true, cutout = null, extraMeshes = [], alpha = null, metal = null }) {
    if (material !== "lambertian" && material !== "microfacet") throw new Error(
        "rtViewer: material must be \"lambertian\" or \"microfacet\", got " + material);
    if (sky !== "gradient" && sky !== "envMap" && sky !== "sceneCapture") throw new Error(
        "rtViewer: sky must be \"gradient\", \"envMap\" or \"sceneCapture\", got " + sky);
    if (direct !== "bsdf" && direct !== "nee" && direct !== "mis") throw new Error(
        "rtViewer: direct must be \"bsdf\", \"nee\" or \"mis\", got " + direct);
    const { bvh: ownBvh } = mesh;
    const floats = w * h * 3;
    const isMicrofacet = material === "microfacet";
    if (metal !== null && !METAL_NAMES.includes(metal)) throw new Error("rtViewer: metal must be null or one of " + METAL_NAMES.join(", ") + ", got " + metal);
    const isMetal = isMicrofacet && metal !== null, surface = isMetal ? metalMaterial(metal) : { ior };
    // Meaningful only under lambertian (rtPipeline.mjs's own vertexColors requires rgb, which microfacet
    // forces off) -- accepted-but-inert under microfacet, the mirror image of `direct`'s own shape. The
    // missing-data guard only fires when the option would ACTUALLY be used, the same "envFaceSize is not
    // checked when sky is gradient" reasoning round 11 already established: a caller who sets
    // vertexColors:true under material:"microfacet" is not penalized for an option that will never be read.
    const wantsVertexColors = vertexColors && !isMicrofacet;
    if (wantsVertexColors && !ownBvh.vertColors) throw new Error(
        "rtViewer: vertexColors:true was requested but this mesh has no per-vertex colour data (bvh.vertColors " +
        "is null) -- loadMeshBvh()/loadCityBvh() only attach it when the underlying source (a GLB's own COLOR_0 " +
        "accessor, or citySceneMesh()'s own baked cols) actually has some, and this mesh's does not.");
    // Meaningful only under lambertian for a DIFFERENT reason than vertexColors -- materialTableFromCodes()'s
    // own records are built `hit:"lambertian"` from real PALETTE colour, with no roughness/ior to offer a
    // microfacet record (see this function's own doc above) -- accepted-but-inert under microfacet either way.
    const wantsMeshMaterials = meshMaterials && !isMicrofacet;
    if (wantsMeshMaterials && (!mesh.meshRecords || !ownBvh.matIndex)) throw new Error(
        "rtViewer: meshMaterials:true was requested but this mesh has no per-triangle material table " +
        "(mesh.meshRecords and/or bvh.matIndex is missing) -- loadCityBvh() attaches both automatically from " +
        "world/chunkMesherCore.js's own PALETTE; loadMeshBvh() does not, and a mesh built another way must " +
        "supply both itself.");
    const isSceneCapture = sky === "sceneCapture";
    // v4919
    const hasInstances = instances !== null && instances !== undefined, hasCutout = cutout !== null && cutout !== undefined && cutout !== false;
    if (hasInstances && !(Array.isArray(instances) && instances.length)) throw new Error(
        "rtViewer: instances must be a non-empty array of { transform } -- pass null to draw the mesh where it was built");
    // v4925
    const hasAlpha = alpha !== null && alpha !== undefined, hasExtra = Array.isArray(extraMeshes) && extraMeshes.length > 0;
    if (hasAlpha && !(typeof alpha === "number" && alpha >= 0 && alpha <= 1)) throw new Error(
        "rtViewer: alpha is the probability a hit is accepted, 0 <= p <= 1, or null for off -- got " + alpha);
    if (hasAlpha && hasCutout) throw new Error("rtViewer: alpha and cutout are two any-hit rules and the stage runs one -- pass one, or neither");
    if (hasAlpha && isSceneCapture) throw new Error(
        "rtViewer: alpha cannot be combined with sky:\"sceneCapture\" -- the capture is one fixed picture and a hit accepted " +
        "with a probability has no single answer to bake into it. Use \"gradient\" or \"envMap\", or cutout, which is geometric.");
    if (hasExtra && !hasInstances) throw new Error("rtViewer: extraMeshes needs instances -- nothing names a second mesh otherwise");
    if (hasExtra && (wantsVertexColors || wantsMeshMaterials)) throw new Error(
        "rtViewer: extraMeshes cannot be combined with vertexColors or meshMaterials -- the meshes are laid end to end from their " +
        "triangles, and the colours and material tables do not come with them");
    if (hasExtra && !extraMeshes.every((m) => m && m.bvh && m.bvh.bvh && m.bounds)) throw new Error("rtViewer: every extra mesh must be a viewer mesh (loadMeshBvh/loadCityBvh's shape)");
    if (hasInstances) instances.forEach((it, k) => { const m = it.mesh || 0; if (!(Number.isInteger(m) && m >= 0 && m <= (hasExtra ? extraMeshes.length : 0))) throw new Error(
        "rtViewer: instance " + k + " names mesh " + it.mesh + " and the session holds " + (1 + (hasExtra ? extraMeshes.length : 0))); });
    if (hasCutout && !(typeof cutout === "number" && cutout >= 0 && cutout < 1 / 3)) throw new Error(
        "rtViewer: cutout is the barycentric margin kept solid, 0 <= m < 1/3, or null for off -- got " + cutout);
    const bounds = hasInstances ? placedBounds(mesh, instances, hasExtra ? extraMeshes : []) : mesh.bounds;
    // v4925 -- one set of buffers for every mesh the instances may name; the mesh's own when there is only it
    const bvh = hasExtra ? bvhBuffersFromMeshes([mesh, ...extraMeshes].map((m) => ({ tris: m.bvh.bvh.tris }))) : ownBvh;
    const isEnvMap = sky === "envMap" || isSceneCapture;
    // A background adversarial review found this specific numeric option needed a guard `roughness`/`ior`
    // do not: those two feed into an otherwise well-formed (if numerically implausible) material regardless of
    // value, but captureBaseCubemap/packSpecularAtlas do NO validation of `size` at all -- 0, a negative
    // number, or a non-integer each silently produce a zero-length or ragged atlas (confirmed by direct trace:
    // size=0 -> {width:0,height:0,data.length:0}; size=-4 -> {width:0,height:-4,data.length:0}; size=3.5 ->
    // {width:21,height:3.5,data.length:294}), which device.texture() then accepts with no SYNCHRONOUS error at
    // all (WebGPU's own dimension validation is async, via error scopes) -- the exact silent-failure shape the
    // `sky must be...` throw two lines above exists to prevent for its own sibling option.
    if (isEnvMap && !(Number.isInteger(envFaceSize) && envFaceSize > 0)) throw new Error(
        "rtViewer: envFaceSize must be a positive integer, got " + envFaceSize);
    // Built once, at session creation, from `roughness` alone -- msComp is unconditional whenever `material`
    // is "microfacet" (see this function's own doc above on why there is no separate toggle for it).
    const msTable = isMicrofacet ? buildTable(roughness, { K: 24 }) : null;
    // RTX round 11 -- the SAME one-time-bake shape buildTable() above already established: a real, gated
    // capability (physics/render/rtPipeline.mjs's own envMap option, RTX round 7) with no production caller
    // until now. `sky:"envMap"` supersedes `gradient`'s own effect exactly the way `material:"microfacet"`
    // already supersedes `rgb`'s -- pipelineWgsl() itself throws on envMap+gradient together (round 7's own
    // "two different sky sources" refusal), so the two cannot both reach the generated WGSL at once.
    //
    // RTX round 13 -- `sky:"sceneCapture"` reuses this EXACT same bake/pack call, only swapping WHICH
    // radianceOf function and WHICH capture position feed it: makeSceneRadianceOf(mesh) instead of
    // envRadianceOf, and mesh.bounds.center height-offset by DEFAULT_SCENE_CAPTURE_HEIGHT_SCALE (see that
    // constant's own doc for why bounds.center EXACTLY is degenerate for the real pavement-tile scene) instead
    // of envRadianceOf's own meaningless-to-it world-origin (envRadianceOf ignores `pos` entirely, so [0,0,0]
    // cost it nothing -- makeSceneRadianceOf's own capture position is the whole point, see its doc above).
    // `sky:"envMap"`'s own capture position is left as [0,0,0] UNCHANGED, so this branch is a strict addition,
    // not a rework of round 11's own shipped behaviour.
    const bakeRadianceOf = isSceneCapture ? makeSceneRadianceOf(mesh, { instances: hasInstances ? instances : null, extraMeshes: hasExtra ? extraMeshes : [], cutout: hasCutout ? cutout : null }) : envRadianceOf;
    const bakePos = isSceneCapture ? sceneCaptureBakePos(hasInstances ? { bounds } : mesh) : [0, 0, 0];   // v4925 -- the placements' middle
    const envAtlas = isEnvMap ? packCapturedAtlas(captureBaseCubemap(bakeRadianceOf, bakePos, envFaceSize)) : null;
    const useGradient = isEnvMap ? false : gradient;
    // RTX round 12 -- `direct` is meaningful ONLY for the microfacet material (round 8's own three-way
    // `microfacet:"bsdf"|"nee"|"mis"` option; plain Lambertian's own `nee` is a boolean with no MIS mode at
    // all, confirmed by reading physics/render/rtPipeline.mjs directly -- see this function's own doc above
    // for why that made Lambertian NEE a separate, larger design fork this round does not take). `direct`
    // omitted (its own default "bsdf") is byte- AND scene-identical to every round before this one: no light
    // is added unless `direct` is EXPLICITLY set to "nee" or "mis". This is NOT because an unsampled light
    // would be invisible under "bsdf" -- it would not: rtPipeline.mjs's own `needsDirectState` gate
    // (`nee || microfacetOn`) is already true for "bsdf" too, and its emitter-hit branch adds radiance on ANY
    // ray, camera or ordinary BSDF-sampled bounce, that happens to land directly on an emitter, regardless of
    // `direct`; only NEE/MIS *sampling* the light on purpose (rather than merely stumbling into it) needs
    // `direct !== "bsdf"`. So a light added unconditionally whenever material is "microfacet" would render as
    // a plain bright sphere even under "bsdf" -- changing round 10's own already-shipped default bsdf-mode
    // picture, which this function's own opt-in discipline forbids. Gating on `direct !== "bsdf"` is what
    // avoids that picture-change, not a dodge around an invisible-light bug that was never actually at risk.
    const hasLight = isMicrofacet && direct !== "bsdf";
    const lightRecord = hasLight ? sbtRecord({
        centre: [bounds.center[0], bounds.center[1] + bounds.radius * DEFAULT_LIGHT_OFFSET_SCALE, bounds.center[2]],
        radius: bounds.radius * DEFAULT_LIGHT_RADIUS_SCALE, hit: "lambertian", albedo: 0, emit: DEFAULT_LIGHT_EMIT,
    }) : null;
    const sbt = hasLight ? [lightRecord] : [];

    // v4919 -- spread, and EMPTY when none of the three is asked for, so the two calls below hand pipelineWgsl the
    // very objects they did before and the default session's text cannot move.
    const stageOpts = { ...(hasCutout || hasAlpha ? { anyHit: true } : {}), ...(hasInstances ? { instances: true, ...(instanceTree ? { instanceTree: true } : {}) } : {}) };
    const rtPipe = device.compute({ wgsl: isMicrofacet
        ? pipelineWgsl({ bvh: true, gradient: useGradient, microfacet: direct, msComp: true, envMap: isEnvMap, ...(isMetal ? { metals: true } : {}), ...stageOpts })
        : pipelineWgsl({ bvh: true, rgb: true, gradient: useGradient, envMap: isEnvMap, vertexColors: wantsVertexColors, meshMaterials: wantsMeshMaterials, ...stageOpts }) });
    const outBuf = device.buffer({ usage: "storage", size: floats * 4 });
    const uBuf = device.buffer({ usage: "uniform", data: new Float32Array(24 * 4) });
    const boundsBuf = device.buffer({ usage: "storage", data: bvh.bounds });
    const metaBuf = device.buffer({ usage: "storage", data: bvh.meta });
    const orderBuf = device.buffer({ usage: "storage", data: bvh.order });
    const trisBuf = device.buffer({ usage: "storage", data: bvh.tris });
    rtPipe.bind("outBuf", outBuf);
    rtPipe.bind("U", uBuf);
    rtPipe.bind("bvhBounds", boundsBuf);
    rtPipe.bind("bvhMeta", metaBuf);
    rtPipe.bind("bvhOrder", orderBuf);
    rtPipe.bind("bvhTris", trisBuf);
    // RTX round 15 -- rtPipeline.mjs's own vertColors binding (BVH_BINDINGS.vertColors, WGSL name
    // "bvhVertColors"), bound only when actually meaningful (wantsVertexColors already folds in the
    // material:"microfacet" inertness above) -- a scene that never asks for it allocates no extra buffer.
    const vertColorsBuf = wantsVertexColors ? device.buffer({ usage: "storage", data: bvh.vertColors }) : null;
    if (vertColorsBuf) rtPipe.bind("bvhVertColors", vertColorsBuf);
    // RTX round 17 -- rtPipeline.mjs's own matIndex/meshSbt bindings (BVH_BINDINGS.matIndex/meshSbt, WGSL names
    // "bvhMatIdx"/"bvhSbt"), bound only when actually meaningful (wantsMeshMaterials already folds in the
    // material:"microfacet" inertness above) -- a scene that never asks for it allocates neither buffer.
    const matIdxBuf = wantsMeshMaterials ? device.buffer({ usage: "storage", data: bvh.matIndex }) : null;
    const meshSbtBuf = wantsMeshMaterials ? device.buffer({ usage: "storage", data: meshSbtBuffer(mesh.meshRecords, { rgb: true }) }) : null;
    if (matIdxBuf) rtPipe.bind("bvhMatIdx", matIdxBuf);
    if (meshSbtBuf) rtPipe.bind("bvhSbt", meshSbtBuf);
    // v4919 -- rtPipeline.mjs's own instance binding (BVH_BINDINGS.instances, WGSL name "bvhInst"). Each instance's
    // record is the session's material, or an offset into the mesh's table under meshMaterials; `meshes: bvh` is what
    // makes instanceBuffer append the tree, and it is passed whether or not the tree is walked so the list and the
    // tree read the SAME buffer.
    const instData = (channel) => instanceBuffer(instances.map((inst) => ({
        transform: inst.transform, ...(hasExtra && inst.mesh !== undefined ? { mesh: inst.mesh } : {}),   // the default (mesh 0) is instanceBuffer's own; restating it here erased it (tools/mutate/shadowedDefaults, v4925)
        ...(wantsMeshMaterials ? { sbtOffset: inst.sbtOffset === undefined ? 0 : inst.sbtOffset }
            : isMicrofacet ? { hit: "microfacet", roughness, ...surface }
            : { hit: "lambertian", albedo: inst.albedo === undefined ? albedo : inst.albedo }) })), { rgb: !isMicrofacet, meshes: bvh, ...(isMetal ? { metals: true, channel } : {}) });
    const instChannels = hasInstances ? (isMetal ? [0, 1, 2] : [0]).map(instData) : null;   // a metal's instances carry a channel each
    const instBuf = hasInstances ? device.buffer({ usage: "storage", data: instChannels[0] }) : null;
    if (instBuf) rtPipe.bind("bvhInst", instBuf);
    // The shared multi-scatter E(mu) table (physics/render/rtPipeline.mjs's own `msE` binding, msComp:true's
    // one pipeline-level storage buffer -- see sbtRecord's own doc on why this is shared rather than per-record).
    const msBuf = isMicrofacet ? device.buffer({ usage: "storage", data: Float32Array.from(msTable.E) }) : null;
    if (msBuf) rtPipe.bind("msE", msBuf);
    // The captured environment atlas, bound as a REAL texture (gfx/device.js's own NAME-based bindTexture(),
    // not device.buffer()'s storage-binding path msE above uses) -- "tAtlas" is rtPipeline.mjs's own WGSL
    // binding name at ENV_BINDING, read verbatim from its @group(0)@binding(n) var declaration, not invented.
    const envTex = isEnvMap ? device.texture({ width: envAtlas.width, height: envAtlas.height,
        format: "rgba16float", data: packAtlasHalfFloat(envAtlas) }) : null;
    if (envTex) rtPipe.bindTexture("tAtlas", envTex);

    const accumPipe = device.compute({ wgsl: accumulateWgsl(floats, { scalar: isMicrofacet }) });
    const accumBuf = device.buffer({ usage: "storage", size: floats * 4 });
    const fBuf = device.buffer({ usage: "uniform", data: new Float32Array(4) });
    accumPipe.bind("frameBuf", outBuf);
    accumPipe.bind("accumBuf", accumBuf);
    accumPipe.bind("F", fBuf);

    const presentPipe = device.pipeline({ shaders: { wgsl: presentWgsl(w, h) } });

    const rayWg = Math.ceil((w * h) / 64), accumWg = Math.ceil(floats / 64);
    // v4919 -- the uniform side of stageOpts, from the SAME two flags, and empty when neither is set
    const stageU = { ...(hasInstances ? { instanceCount: instances.length } : {}), ...(hasCutout ? { anyHit: { rule: "cutout", param: cutout } } : hasAlpha ? { anyHit: { rule: "alpha", param: alpha } } : {}) };
    let frame = 0;

    return Object.freeze({
        w, h, outBuf, accumBuf,
        /** v4919 -- where the picture is: the mesh's own bounds, or its placements' under `instances`. */
        bounds,
        /** Restart progressive accumulation (a camera move): n=1 next frame fully overwrites accumBuf. */
        reset() { frame = 0; },
        frameCount() { return frame; },
        /** Dispatch one more sample, accumulate it, and present. `opts` passes straight to device.frame --
         * {} presents to the canvas the device was created against; {offscreen:true, read:true} is the
         * gate-safe path every other device gate in this tree uses. */
        renderFrame(view, opts = {}) {
            frame++;
            const turn = (frame - 1) % 3, n = isMetal ? Math.floor((frame - 1) / 3) + 1 : frame;   // a metal's frames: red, green, blue, and round again
            if (isMetal && instBuf) instBuf.write(instChannels[turn]);
            // `rgb`/`bvh.hit`/`microfacet`/`msComp` here MUST match the options `pipelineWgsl()` generated this
            // pipeline's own WGSL text with above -- rtPipeline.mjs's own doc on pipelineUniforms names this a
            // silent-misrender trap with no runtime cross-check across two independent calls; `isMicrofacet` is
            // the ONE flag both sides are computed from, on purpose, so the two calls cannot drift apart.
            uBuf.write(pipelineUniforms(sbt, { spp, seed: n, view, eps, rgb: !isMicrofacet, ...(isMetal ? { metals: true, channel: turn } : {}),
                bvh: isMicrofacet
                    ? { nodeCount: bvh.nodeCount, triCount: bvh.triCount, hit: "microfacet", roughness, ...surface, msTable, ...stageU }
                    : { nodeCount: bvh.nodeCount, triCount: bvh.triCount, hit: "lambertian", albedo, ...stageU },
                ...(isMicrofacet ? { microfacet: direct, msComp: true } : {}),
                // pipelineUniforms's own `envMap` option takes the ATLAS OBJECT itself (matching `bvh`'s own
                // "take the descriptor" convention), not a boolean -- `isEnvMap` decides whether it is passed
                // at all, the SAME single flag pipelineWgsl's own envMap option above was built from.
                ...(isEnvMap ? { envMap: envAtlas } : {}),
                // pipelineUniforms() REQUIRES `meshRecords` whenever `meshMaterials` is true (rtPipeline.mjs's
                // own doc: it is the ONLY way sharedMsTable() can see the per-triangle table at all) -- the SAME
                // `mesh.meshRecords` array meshSbtBuffer() above was built from, per that file's own "pass the
                // identical value to both calls" discipline.
                ...(wantsMeshMaterials ? { meshMaterials: true, meshRecords: mesh.meshRecords } : {}) }));
            fBuf.write(new Float32Array([n, isMetal && frame > 1 ? turn + 1 : 0, 0, 0]));
            return device.frame(({ pass }) => {
                pass.dispatch(rtPipe, rayWg);
                pass.dispatch(accumPipe, accumWg);
                pass.clear([0, 0, 0, 1]);
                pass.use(presentPipe);
                pass.storage("accumBuf", accumBuf);
                pass.draw(3, 1);
            }, opts);
        },
        destroy() {
            const buffers = [outBuf, uBuf, boundsBuf, metaBuf, orderBuf, trisBuf, accumBuf, fBuf];
            if (msBuf) buffers.push(msBuf);
            if (envTex) buffers.push(envTex);
            if (vertColorsBuf) buffers.push(vertColorsBuf);
            if (matIdxBuf) buffers.push(matIdxBuf);
            if (meshSbtBuf) buffers.push(meshSbtBuf);
            if (instBuf) buffers.push(instBuf);
            for (const b of buffers) { try { b.destroy(); } catch (e) {} }
        },
    });
}
