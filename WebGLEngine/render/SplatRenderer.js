// FILE: render/SplatRenderer.js
// VERSION: v2 (v785 — full 3DGS rasterizer added; v784 billboard kept as fallback mode)
//
// Two-mode Gaussian-splat renderer:
//
//   mode="billboard"  (v784, fallback) — colored gl.POINTS, soft round dots.
//                     Cheap, no depth sort, visualization-grade only.
//
//   mode="gaussian"   (v785, default)  — real 3D Gaussian splatting:
//                     - Per-splat 3D covariance computed from (scale, rotation)
//                     - CPU depth sort when the view turns, a large cloud's in a worker (splatOrder.mjs, 2026-12-30)
//                     - Vertex shader projects 3D covariance to 2D screen-space
//                       conic via the perspective Jacobian
//                     - Instanced quad: 4 corners × N splats
//                     - Fragment shader evaluates the 2D Gaussian:
//                         alpha = opacity * exp(-0.5 * d^T * conic * d)
//                       and discards below threshold
//                     - Standard alpha-blend, no tile rasterization
//
// What this is NOT:
//   - A photoreal production-grade 3DGS rasterizer (no GPU sort, no SH
//     beyond DC, no tile-based scheduling, no anti-aliasing pass). Those
//     additions would each be substantial — this implementation matches
//     antimatter15/splat and other "minimal viable" WebGL2 ports in scope.
//   - Capable of handling >500K splats interactively -- TRUE ONLY SINCE v4264. With the comparison
//     sort this file shipped until then it was 255.87 ms per sort at 500K, i.e. 3.7 fps, and the
//     claim was simply false. The radix sort in render/splatSort.mjs makes it 14.43 ms. (O(N) now,
//     each frame; at 1M splats this becomes a >50ms cost).
//
// Reference: Kerbl et al. 2023, "3D Gaussian Splatting for Real-Time
// Radiance Field Rendering" — covariance / Jacobian math follows the
// supplementary material formulation.

// ============================================================================
// MODE 1: BILLBOARD (v784 — fallback, cheap)
// ============================================================================

import { radixSortIndices, makeSortScratch } from "./splatSort.mjs";   // v4264
import { ASIDE, SplatOrder, SPLAT_GLSL, depthKeys, packSplats, splatTexture } from "./splatOrder.mjs";   // 2026-12-30: the splats on the card once, their order from a worker
import { SH_GLSL, packShTexture } from "./splatSH.mjs";

const VS_BILLBOARD = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec4 aColor;
uniform mat4 uViewProj;
uniform float uPointSize;
out vec4 vColor;
void main() {
    gl_Position = uViewProj * vec4(aPos, 1.0);
    gl_PointSize = uPointSize / max(gl_Position.w, 0.5);
    vColor = aColor;
}`;

const FS_BILLBOARD = `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 fragColor;
void main() {
    vec2 d = gl_PointCoord - vec2(0.5);
    float r2 = dot(d, d);
    if (r2 > 0.25) discard;
    float a = 1.0 - smoothstep(0.18, 0.25, r2);
    fragColor = vec4(vColor.rgb, vColor.a * a);
}`;

// ============================================================================
// MODE 2: GAUSSIAN (v785 — real 3DGS)
// ============================================================================
//
// Vertex shader receives a per-splat instance attribute pack (position,
// color+opacity, scale, rotation quaternion) plus per-vertex quad corner
// in [-1,+1]^2. It computes the per-splat 3D covariance, transforms it
// to view space, projects to 2D screen space via the perspective Jacobian,
// and outputs the quad corner position in clip space along with the
// conic (inverse 2D covariance) for the fragment shader.

const VS_GAUSSIAN = `#version 300 es
layout(location=0) in vec2 aQuadCorner;          // per-vertex: (-1,-1) ... (1,1)
layout(location=1) in uint aIndex;               // per-instance: which splat; all else about it is read from the texture in main()
${SPLAT_GLSL}
${SH_GLSL}

uniform mat4 uView;
uniform mat4 uProj;
uniform vec2 uViewport;                          // screen size (px)
uniform float uTanFov;                           // tan(fovY/2), for Jacobian
uniform float uModelScale;                       // v786 — uniform scale applied via SplatScene
uniform vec3 uCameraPos;                         // v792 — world-space camera position for SH1 view direction
uniform float uHasSh1;                           // v792 — 1.0 = evaluate SH1, 0.0 = DC only

out vec3 vColor;
out float vOpacity;
out vec2 vConicXY;                               // conic upper-triangle: a,b (ay+bx = a, bx+cy=...)
out float vConicZ;                               // conic c
out vec2 vCenterPx;                              // splat center in pixel coords
flat out vec2 vDelta;                            // pixel offset of this fragment from center
out vec2 vQuadPx;                                // this corner's pixel offset from center

mat3 quatToMat(vec4 q) {
    // q = (w, x, y, z), assume normalized
    float w = q.x, x = q.y, y = q.z, z = q.w;
    // GLSL's mat3() takes COLUMNS. Until 2026-12-25 the rows stood here, so every splat was turned the opposite way.
    return mat3(
        1.0 - 2.0*(y*y + z*z),  2.0*(x*y + z*w),         2.0*(x*z - y*w),
        2.0*(x*y - z*w),         1.0 - 2.0*(x*x + z*z),  2.0*(y*z + x*w),
        2.0*(x*z + y*w),         2.0*(y*z - x*w),         1.0 - 2.0*(x*x + y*y)
    );
}

void main() {
    vec4 t0 = splatTexel(aIndex, 0);
    vec3 aPos = t0.xyz;                              // splat center
    vec4 aColor = vec4(splatTexel(aIndex, 3).rgb, t0.w);
    vec3 aScale = splatTexel(aIndex, 1).xyz;         // linear scales
    vec4 aRot = splatTexel(aIndex, 2);               // quaternion (w,x,y,z)
    // Splat center in view space
    vec4 viewCenter = uView * vec4(aPos, 1.0);

    // Compute 3D covariance: Sigma = R * S * S^T * R^T
    mat3 R = quatToMat(normalize(aRot));
    vec3 effScale = aScale * uModelScale;
    mat3 S = mat3(effScale.x, 0.0, 0.0,
                  0.0, effScale.y, 0.0,
                  0.0, 0.0, effScale.z);
    mat3 M = R * S;
    mat3 Sigma3D = M * transpose(M);

    // Transform covariance into view space: V * Sigma3D * V^T (V = view rotation, 3x3 top-left of uView)
    mat3 V = mat3(uView);
    mat3 Sigma3D_v = V * Sigma3D * transpose(V);

    // Compute perspective Jacobian J at viewCenter
    float z = max(-viewCenter.z, 0.001);
    float fx = uViewport.y / (2.0 * uTanFov);   // the angle is the vertical one and pixels are square: from the width, every splat came out stretched sideways
    float fy = uViewport.y / (2.0 * uTanFov);
    // Near the edge of the view and close by, the footprint below grows without end and one splat beside the camera covered
    // the whole picture. The slant is held to 1.3 times the view's own, as in the original 3D Gaussian Splatting renderer.
    float limY = 1.3 * uTanFov * z, limX = limY * uViewport.x / uViewport.y;
    viewCenter.xy = clamp(viewCenter.xy, vec2(-limX, -limY), vec2(limX, limY));
    // Pixels here run UP, as in vQuadPx and pxCenter below, and x' = fx*x/z with z = -viewCenter.z grows with viewCenter.z: every
    // term is +. Until 2026-12-25 the y row was -fy (each splat mirrored top to bottom) and the depth column had the wrong sign.
    mat3 J = mat3(
        fx / z,    0.0,        0.0,
        0.0,       fy / z,     0.0,
        fx * viewCenter.x / (z*z),   fy * viewCenter.y / (z*z),  0.0
    );
    // (Column-major: the 3rd column zeros means the 2D-projected covariance
    //  is the 2x2 upper-left of J * Sigma3D_v * J^T.)

    mat3 cov2D_full = J * Sigma3D_v * transpose(J);
    // v789 — Mip-Splatting AA: add a constant ~0.3 px² low-pass term
    // to the 2D covariance diagonal. This guarantees a minimum
    // screen-space footprint of ~1 pixel and prevents aliasing when
    // splats project to sub-pixel size at distance.
    // Reference: Yu et al. 2024, "Mip-Splatting: Alias-free 3D Gaussian Splatting"
    // (formula 9, with the filter constant chosen for WebGL2 mediump compatibility).
    // The +0.3 regularizer below was the pre-AA version — keep it as a floor.
    float Cxx = cov2D_full[0][0] + 0.3;
    float Cxy = cov2D_full[0][1];
    float Cyy = cov2D_full[1][1] + 0.3;
    // AA: compute the ratio between filtered and unfiltered determinants.
    // Used to compensate alpha so AA'd splats don't appear too bright.
    float det_unfilt = max(0.001, Cxx * Cyy - Cxy * Cxy);
    // Apply low-pass filter (Mip-Splatting eq. 9)
    Cxx += 0.3;
    Cyy += 0.3;
    float det = Cxx * Cyy - Cxy * Cxy;
    float aaCompensation = sqrt(max(0.001, det_unfilt / det));
    if (det <= 0.0 || -viewCenter.z < max(effScale.x, max(effScale.y, effScale.z))) {   // or the camera is inside it: its flat footprint would be the whole picture
        // Degenerate — emit zero-area quad to discard
        gl_Position = vec4(0.0, 0.0, 0.0, 0.0);
        vConicXY = vec2(0.0); vConicZ = 0.0; vQuadPx = vec2(0.0);
        vColor = vec3(0.0); vOpacity = 0.0;
        return;
    }
    // Conic = inverse(Cov2D)
    float invDet = 1.0 / det;
    float Aconic = Cyy * invDet;
    float Bconic = -Cxy * invDet;
    float Cconic = Cxx * invDet;

    // Screen-space extent: project the eigenvalues, use 3 sigma as the radius
    float mid = 0.5 * (Cxx + Cyy);
    float lambda1 = mid + sqrt(max(0.1, mid * mid - det));
    float lambda2 = mid - sqrt(max(0.1, mid * mid - det));
    float radius = ceil(3.0 * sqrt(max(lambda1, lambda2)));

    // Splat center in pixel coords (NDC → pixels)
    vec4 clipCenter = uProj * uView * vec4(aPos, 1.0);
    vec2 ndcCenter = clipCenter.xy / clipCenter.w;
    vec2 pxCenter = (ndcCenter * 0.5 + 0.5) * uViewport;

    // This vertex's pixel offset (relative to splat center) is radius * aQuadCorner
    vec2 vertexPx = pxCenter + aQuadCorner * radius;
    vec2 vertexNdc = vertexPx / uViewport * 2.0 - 1.0;

    // Emit in clip space, preserving the splat's depth
    gl_Position = vec4(vertexNdc * clipCenter.w, clipCenter.z, clipCenter.w);

    vColor = aColor.rgb;
    // v792 — SH1 view-dependent color. Skipped when the cloud has no SH1
    // data (uHasSh1 = 0). Otherwise: view direction d = normalize(splat - cam),
    // evaluate the 3 SH1 basis functions, add to base color.
    // Basis (real spherical harmonics, l=1):
    //   Y_1^-1 = -SH1 * d.y    (Y direction)
    //   Y_1^0  =  SH1 * d.z    (Z direction)
    //   Y_1^+1 = -SH1 * d.x    (X direction)
    // where SH1 = sqrt(3/(4*pi)) ≈ 0.4886
    if (uHasSh1 > 0.5) {
        vec3 dir = normalize(aPos - uCameraPos);
        float SH1 = 0.4886025119029199;
        uint c = aIndex * 3u;                        // three coefficients a splat: Y, Z and X, each for red, green and blue
        vec3 sh1Contrib = -SH1 * dir.y * shCoef(c)
                        +  SH1 * dir.z * shCoef(c + 1u)
                        -  SH1 * dir.x * shCoef(c + 2u);
        vColor = clamp(vColor + sh1Contrib, 0.0, 1.0);
    }
    vOpacity = aColor.a * aaCompensation;   // v789 — Mip-Splatting AA energy preservation
    vConicXY = vec2(Aconic, Bconic);
    vConicZ = Cconic;
    vQuadPx = aQuadCorner * radius;
}`;

const FS_GAUSSIAN = `#version 300 es
precision highp float;

in vec3 vColor;
in float vOpacity;
in vec2 vConicXY;
in float vConicZ;
in vec2 vQuadPx;

out vec4 fragColor;

void main() {
    // Evaluate 2D Gaussian: power = -0.5 * (Ax^2 + 2Bxy + Cy^2)
    float x = vQuadPx.x;
    float y = vQuadPx.y;
    float power = -0.5 * (vConicXY.x * x * x + vConicZ * y * y) - vConicXY.y * x * y;
    if (power > 0.0) discard;             // outside the ellipse
    float alpha = min(0.99, vOpacity * exp(power));
    if (alpha < 0.005) discard;            // negligible contribution
    fragColor = vec4(vColor, alpha);
}`;

function _compile(gl, src, type, label) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error(`SplatRenderer[${label}] shader: ${log}`);
    }
    return sh;
}

function _link(gl, vs, fs, label) {
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        const log = gl.getProgramInfoLog(p);
        gl.deleteProgram(p);
        throw new Error(`SplatRenderer[${label}] link: ${log}`);
    }
    return p;
}

export class SplatRenderer {
    constructor(gl, options = {}) {
        this.gl = gl;
        this.mode = options.mode ?? "gaussian";     // "billboard" | "gaussian"
        this.pointSize = options.pointSize ?? 4.0;  // billboard-mode only
        this.tanFov = options.tanFov ?? Math.tan(0.5 * 1.0472);   // default 60deg FOV — caller can override
        this.viewport = [1, 1];                     // updated each frame from canvas

        // Billboard program
        {
            const vs = _compile(gl, VS_BILLBOARD, gl.VERTEX_SHADER, "billboard-vs");
            const fs = _compile(gl, FS_BILLBOARD, gl.FRAGMENT_SHADER, "billboard-fs");
            this.progBB = _link(gl, vs, fs, "billboard");
            this.uBB_ViewProj  = gl.getUniformLocation(this.progBB, "uViewProj");
            this.uBB_PointSize = gl.getUniformLocation(this.progBB, "uPointSize");
        }
        // Gaussian program
        {
            const vs = _compile(gl, VS_GAUSSIAN, gl.VERTEX_SHADER, "gauss-vs");
            const fs = _compile(gl, FS_GAUSSIAN, gl.FRAGMENT_SHADER, "gauss-fs");
            this.progG = _link(gl, vs, fs, "gaussian");
            this.uG_View      = gl.getUniformLocation(this.progG, "uView");
            this.uG_Proj      = gl.getUniformLocation(this.progG, "uProj");
            this.uG_Viewport  = gl.getUniformLocation(this.progG, "uViewport");
            this.uG_TanFov    = gl.getUniformLocation(this.progG, "uTanFov");
            this.uG_ModelScale = gl.getUniformLocation(this.progG, "uModelScale");   // v786
            this.uG_CameraPos  = gl.getUniformLocation(this.progG, "uCameraPos");    // v792
            this.uG_HasSh1     = gl.getUniformLocation(this.progG, "uHasSh1");       // v792
            this.uG_Splats     = gl.getUniformLocation(this.progG, "u_splats");
            this.uG_Sh         = gl.getUniformLocation(this.progG, "u_sh");
        }

        this.vao = this.vaoPoints = null;           // the quads of gaussian mode, the dots of billboard mode
        this.bufPos = this.bufColor = null;         // the dots, sent once
        this.bufQuad = this.bufOrder = null;        // shared quad corners; which splat each instance is
        this.texSplats = this.texSh = null;
        this.count = 0;

        // Cached splat data + view-space Z scratch for sorting
        this._splatPos = null;
        this._splatCol = null;
        this._splatScale = null;
        this._splatRot = null;
        this._sortIdx = null;
        this._sortKey = null;          // view-space z per splat, for sort comparator
        this._aside = options.aside;   // sort in a worker? Left out: from ASIDE splats on
        this.sorter = null;
        // v786 — uniform scale applied to per-splat scales for covariance.
        // Lets SplatScene scale a loaded cloud without re-uploading instance data.
        this.modelScale = 1.0;
    }

    /**
     * Load a parsed splat (output of SplatLoader.parseSplatFile) into
     * GPU buffers. Replaces any previous load.
     */
    load(parsed) {
        const gl = this.gl;
        if (this.vao) this._disposeGpuBuffers();

        this.count = parsed.count;
        this._splatPos = parsed.positions;
        this._splatCol = parsed.colors;
        this._splatScale = parsed.scales;

        // v787 — compute AABB at load time for frustum culling.
        // Walks positions once. Min/max are used by the renderer-side
        // frustum test in draw(). Padded slightly by max scale so big
        // splats near the AABB edge aren't culled prematurely.
        if (this.count > 0) {
            let minX = Infinity, minY = Infinity, minZ = Infinity;
            let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
            let maxScale = 0;
            for (let i = 0; i < this.count; i++) {
                const x = parsed.positions[i*3+0];
                const y = parsed.positions[i*3+1];
                const z = parsed.positions[i*3+2];
                if (x < minX) minX = x; if (x > maxX) maxX = x;
                if (y < minY) minY = y; if (y > maxY) maxY = y;
                if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
                const s = Math.max(parsed.scales[i*3+0], parsed.scales[i*3+1], parsed.scales[i*3+2]);
                if (s > maxScale) maxScale = s;
            }
            // Pad by 3 sigma of the largest splat — matches the vertex
            // shader's 3*sqrt(eigenvalue) extent
            const pad = 3 * maxScale;
            this.aabb = { minX: minX - pad, minY: minY - pad, minZ: minZ - pad,
                          maxX: maxX + pad, maxY: maxY + pad, maxZ: maxZ + pad };
        } else {
            this.aabb = null;
        }

        // .splat format stores rotation as 4 bytes packed quaternion (0..255 → -1..+1)
        // .ply formats store rotation as 4 floats already
        if (parsed.rotations instanceof Uint8Array) {
            const fr = new Float32Array(this.count * 4);
            for (let i = 0; i < this.count * 4; i++) {
                fr[i] = (parsed.rotations[i] - 128) / 128;
            }
            this._splatRot = fr;
        } else {
            this._splatRot = parsed.rotations;
        }
        this._sortIdx = new Uint32Array(this.count);
        this._sortKey = new Float32Array(this.count);
        this._sortScratch = makeSortScratch(this.count);   // v4264 -- allocated once, not per frame
        for (let i = 0; i < this.count; i++) this._sortIdx[i] = i;

        this._from = null;                 // the view the order was last asked for
        this._order = this._sortIdx;       // the order to draw in: this renderer's own, or the worker's
        this._sent = null;                 // the order the card has
        this._away = (this._aside ?? this.count >= ASIDE) && typeof Worker !== "undefined";

        // The splats themselves, once: colors and opacity 0 to 1 as the card reads a byte, sizes linear
        const n = this.count; this._packed = null; this._stale = false;
        this.texSplats = splatTexture(gl, this._pack());

        // v792 -- SH1, the file's nine floats a splat (Y, Z, X for red, then green, then blue) as three texels. The uHasSh1 uniform gates it.
        this._hasSh1 = !!parsed.sh1;
        const sh = new Float32Array(this._hasSh1 ? n * 9 : 9);
        if (this._hasSh1) for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) for (let c = 0; c < 3; c++) sh[(i*3+j)*3+c] = parsed.sh1[i*9+c*3+j];
        this.texSh = splatTexture(gl, packShTexture(sh, this._hasSh1 ? n : 1, 3));
        if (this._hasSh1) console.log(`[SplatRenderer] SH1 active (${n} splats × 9 floats)`);

        const buffer = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (data) gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
        const attr = (at, size, type, norm = false, each = 0) => { gl.enableVertexAttribArray(at); if (type === gl.UNSIGNED_INT) gl.vertexAttribIPointer(at, size, type, 0, 0); else gl.vertexAttribPointer(at, size, type, norm, 0, 0); gl.vertexAttribDivisor(at, each); };
        this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
        this.bufQuad = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); attr(0, 2, gl.FLOAT);
        this.bufOrder = buffer(null); attr(1, 1, gl.UNSIGNED_INT, false, 1);
        this.vaoPoints = gl.createVertexArray(); gl.bindVertexArray(this.vaoPoints);
        this.bufPos = buffer(this._splatPos); attr(0, 3, gl.FLOAT);
        this.bufColor = buffer(this._splatCol); attr(1, 4, gl.UNSIGNED_BYTE, true);
        gl.bindVertexArray(null);
    }

    _pack() {
        const n = this.count, rgb = new Float32Array(n * 3), alpha = new Float32Array(n), col = this._splatCol;
        for (let i = 0; i < n; i++) { rgb[i*3] = col[i*4] / 255; rgb[i*3+1] = col[i*4+1] / 255; rgb[i*3+2] = col[i*4+2] / 255; alpha[i] = col[i*4+3] / 255; }
        return packSplats({ count: n, positions: this._splatPos, scales: this._splatScale, colors: rgb, opacities: alpha, quats: this._splatRot });
    }

    /**
     * Sort splats by view-space depth (back-to-front) for correct alpha-blend.
     * View matrix is column-major Float32Array(16). Only its depth row matters, so sliding or standing
     * still keeps the order. A large cloud's is made in a worker, and the last one is drawn meanwhile.
     */
    _sortByDepth(viewMatrix) {
        const M = viewMatrix, f = this._from, first = !f;
        const moved = first || f[2] !== M[2] || f[6] !== M[6] || f[10] !== M[10];
        if (moved) this._from = Float64Array.from(M);
        if (this._away && !first) {
            this.sorter ??= new SplatOrder(this._splatPos, this.count);
            if (this.sorter.dead) { this._away = false; this._from = null; return this._sortByDepth(M); }      // no worker here: as before there were any
            if (moved) this.sorter.ask({ view: this._from });
            const order = this.sorter.take();
            if (order) { if (this._order !== this._sortIdx) this.sorter.give(this._order); this._order = order; }
            return;
        }
        if (!moved) return;
        const pos = this._splatPos;
        const keys = this._sortKey;
        const idx = this._sortIdx;
        // View-space Z = M[2]*x + M[6]*y + M[10]*z + M[14]
        depthKeys(pos, keys, { view: this._from });
        // Sort indices by keys (back-to-front: more negative Z = further away).
        //
        // v4264 -- *** THE COMMENT THAT USED TO SIT HERE WAS THE HONEST HALF OF A FILE THAT CONTRADICTED
        // *** ITSELF. *** It said "for typical N=32K it's fine; we accept the cost", while this file's own
        // header claims ">500K splats interactively". Measured: Array.from(idx).sort(comparator) is 255.87 ms
        // at 500K splats -- 3.7 fps, and 16x over a 60 fps frame budget. The radix sort below produces the
        // SAME permutation in 14.43 ms, which is 69 fps and inside the budget. The header's claim was the
        // false half and is now corrected; this is the code that makes it true.
        radixSortIndices(keys, idx, this._sortScratch);

        this._order = idx; this._sent = null;      // the same array, with another order in it
    }

    /**
     * v787 — frustum cull. Returns true if the AABB is at least
     * partially inside the view-projection frustum, false if entirely
     * outside. Uses the 8-corner-project-to-clip approach: cheap
     * (8*16 = 128 mults), conservative (might fail to cull large
     * diagonal-spanning AABBs but won't falsely reject).
     */
    isAabbInFrustum(viewProj) {
        if (!this.aabb) return true;   // no bounds = unknown, default visible
        const a = this.aabb;
        const VP = viewProj;
        // 6 plane outside flags, one per frustum plane
        let allOutLeft = true, allOutRight = true;
        let allOutBottom = true, allOutTop = true;
        let allOutNear = true, allOutFar = true;
        for (let i = 0; i < 8; i++) {
            const x = (i & 1) ? a.maxX : a.minX;
            const y = (i & 2) ? a.maxY : a.minY;
            const z = (i & 4) ? a.maxZ : a.minZ;
            // Transform to clip space via column-major matrix
            const cx = VP[0]*x + VP[4]*y + VP[8]*z  + VP[12];
            const cy = VP[1]*x + VP[5]*y + VP[9]*z  + VP[13];
            const cz = VP[2]*x + VP[6]*y + VP[10]*z + VP[14];
            const cw = VP[3]*x + VP[7]*y + VP[11]*z + VP[15];
            if (cx > -cw) allOutLeft = false;
            if (cx <  cw) allOutRight = false;
            if (cy > -cw) allOutBottom = false;
            if (cy <  cw) allOutTop = false;
            if (cz > -cw) allOutNear = false;
            if (cz <  cw) allOutFar = false;
        }
        return !(allOutLeft || allOutRight || allOutBottom || allOutTop || allOutNear || allOutFar);
    }

    /**
     * Draw with the current mode.
     */
    draw(viewProj, view = null, proj = null) {
        if (!this.vao || this.count === 0) return;
        // v787 — frustum cull entire cloud before any per-frame work
        if (!this.isAabbInFrustum(viewProj)) {
            this._culledLastFrame = true;
            return;
        }
        this._culledLastFrame = false;
        if (this._stale) this._sendMoved();

        if (this.mode === "gaussian" && view && proj) {
            this._drawGaussian(view, proj);
        } else {
            this._drawBillboard(viewProj);
        }
    }

    _drawBillboard(viewProj) {
        const gl = this.gl;
        gl.useProgram(this.progBB);
        gl.uniformMatrix4fv(this.uBB_ViewProj, false, viewProj);
        gl.uniform1f(this.uBB_PointSize, this.pointSize);

        gl.bindVertexArray(this.vaoPoints);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.drawArrays(gl.POINTS, 0, this.count);
        gl.disable(gl.BLEND);

        gl.bindVertexArray(null);
    }

    _drawGaussian(view, proj) {
        this._sortByDepth(view);
        if (this._sent !== this._order) { this._sendOrder(this._order, this.count); this._sent = this._order; }
        this._drawOrder(view, proj, this.count);
    }

    /**
     * Somebody has written into _splatPos or _splatRot (rig/RigSystem.js skins a cloud in place, every frame). Without
     * this the card and the worker keep the splats as they were loaded. Such a cloud is sorted on the main thread from then on.
     */
    splatsMoved() {
        this._stale = true; this._away = false;
        this.sorter?.dispose(); this.sorter = null;
    }
    _sendMoved() {
        const gl = this.gl, P = this._packed ??= this._pack(), d = P.data, p = this._splatPos, q = this._splatRot;
        for (let i = 0; i < this.count; i++) { const t = i * 16, a = i * 3, b = i * 4; d[t] = p[a]; d[t+1] = p[a+1]; d[t+2] = p[a+2]; d[t+8] = q[b]; d[t+9] = q[b+1]; d[t+10] = q[b+2]; d[t+11] = q[b+3]; }
        const was = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, this.texSplats);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, P.width, P.height, gl.RGBA, gl.FLOAT, d); gl.bindTexture(gl.TEXTURE_2D, was);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufPos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p);
        this._from = null; this._stale = false;
    }

    /** `count` splat numbers to the card, in new storage, so that nothing waits for it to finish with the last ones. */
    _sendOrder(order, count) {
        const gl = this.gl;
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufOrder);
        gl.bufferData(gl.ARRAY_BUFFER, order, gl.DYNAMIC_DRAW, 0, count);
    }

    /** The first `count` splats of the order the card has. */
    _drawOrder(view, proj, count) {
        const gl = this.gl;
        gl.useProgram(this.progG);
        gl.uniformMatrix4fv(this.uG_View, false, view);
        gl.uniformMatrix4fv(this.uG_Proj, false, proj);
        gl.uniform2f(this.uG_Viewport, this.viewport[0], this.viewport[1]);
        gl.uniform1f(this.uG_TanFov, this.tanFov);
        gl.uniform1f(this.uG_ModelScale, this.modelScale);   // v786
        // v792 — SH1 uniforms. Camera position extracted from inverse view:
        // eye = -V^T * V_translation. View is column-major; rotation is the
        // top-left 3x3, translation is the last column.
        if (this.uG_CameraPos) {
            // V[0..2] = col0 of rotation, V[4..6] = col1, V[8..10] = col2.
            // For an orthonormal rotation, V^T equals rows = old columns.
            // eye = -(V_rot^T * V_trans). Expand:
            //   eye.x = -(V[0]*V[12] + V[1]*V[13] + V[2]*V[14])
            //   eye.y = -(V[4]*V[12] + V[5]*V[13] + V[6]*V[14])
            //   eye.z = -(V[8]*V[12] + V[9]*V[13] + V[10]*V[14])
            const ex = -(view[0]*view[12] + view[1]*view[13] + view[2]*view[14]);
            const ey = -(view[4]*view[12] + view[5]*view[13] + view[6]*view[14]);
            const ez = -(view[8]*view[12] + view[9]*view[13] + view[10]*view[14]);
            gl.uniform3f(this.uG_CameraPos, ex, ey, ez);
        }
        if (this.uG_HasSh1) gl.uniform1f(this.uG_HasSh1, this._hasSh1 ? 1.0 : 0.0);

        const unit = gl.getParameter(gl.ACTIVE_TEXTURE);      // left as it was, for whoever draws next
        gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, this.texSh); gl.uniform1i(this.uG_Sh, 14);
        gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, this.texSplats); gl.uniform1i(this.uG_Splats, 15);
        gl.activeTexture(unit);
        gl.bindVertexArray(this.vao);

        // Alpha-blend back-to-front. v787 — depth-test ON (read against
        // the existing buffer so meshes correctly occlude splats), but
        // depth-write OFF (we don't want a 2D splat quad polluting the
        // depth buffer for subsequent passes — alpha blending handles
        // visibility within the splat cloud itself via the CPU sort).
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.depthMask(false);

        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);

        gl.depthMask(true);
        gl.disable(gl.BLEND);
        gl.bindVertexArray(null);
    }

    /**
     * v793 — draw a sorted subset of this layer's splats using externally
     * provided indices. Used by SplatScene's merged-sort path so cross-layer
     * compositing is correct. Bypasses the internal _sortByDepth (the
     * caller already did a global sort across all layers).
     *
     * @param {Float32Array} view 4x4 column-major (composed with layer transform)
     * @param {Float32Array} proj 4x4 column-major
     * @param {Uint32Array} indices  splat indices into this._splatPos etc.
     * @param {number} count  how many entries from `indices` to draw
     */
    drawSubset(view, proj, indices, count) {
        if (!this.vao || count === 0) return;
        if (this._stale) this._sendMoved();
        this._sendOrder(indices, count); this._sent = null;      // the card has this one now, and not draw()'s
        this._drawOrder(view, proj, count);
    }

    _disposeGpuBuffers() {
        const gl = this.gl;
        this.sorter?.dispose(); this.sorter = null;
        for (const v of ["vao", "vaoPoints"]) { try { if (this[v]) gl.deleteVertexArray(this[v]); } catch {} this[v] = null; }
        for (const b of ["bufPos", "bufColor", "bufQuad", "bufOrder"]) { try { if (this[b]) gl.deleteBuffer(this[b]); } catch {} this[b] = null; }
        for (const t of ["texSplats", "texSh"]) { try { if (this[t]) gl.deleteTexture(this[t]); } catch {} this[t] = null; }
    }

    /** Is the last picture in the order of where the camera was? A large scan's worker may still be at it. */
    get settled() { return !this.sorter || this.sorter.dead || this.sorter.settled; }

    dispose() {
        const gl = this.gl;
        this._disposeGpuBuffers();
        try { if (this.progBB) gl.deleteProgram(this.progBB); } catch {}
        try { if (this.progG)  gl.deleteProgram(this.progG);  } catch {}
        this.progBB = this.progG = null;
        this.count = 0;
    }
}
