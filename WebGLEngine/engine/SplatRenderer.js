// FILE: engine/SplatRenderer.js
// VERSION: v2 — round 342  (Tier 2: covariance ellipse projection)
//
// Real Gaussian splat rendering. Each splat is rendered as a 3-sigma
// bounding quad whose interior is shaded with the proper Mahalanobis
// distance against the inverse of the screen-space covariance:
//
//   Σ_3D = R · S² · Rᵀ              (3D covariance from rotation + scale)
//   T    = J · W                     (Jacobian × view-rotation)
//   Σ_2D = T · Σ_3D · Tᵀ             (screen-space 2×2 — extract upper-left)
//   conic = Σ_2D⁻¹                   (the inverse, packed as 3 floats)
//   density(d) = exp(-½ · dᵀ · conic · d)   evaluated per fragment
//
// This matches the math from Kerbl et al. (2023) "3D Gaussian Splatting
// for Real-Time Radiance Field Rendering". What we still don't do:
//
//   - Spherical harmonics for view-dependent color. We only use the
//     SH band-0 base color from the parser, so reflections/specular
//     lose detail. Splats imported from CRM/Hunyuan already discard
//     these in the parser anyway.
//   - GPU sort. *** THIS LINE USED TO SAY THE CPU SORT WAS "radix-style" AND IT WAS NOT: *** it was
//     Array.prototype.sort with a closure comparator. As of v4264 it genuinely is a radix sort
//     (render/splatSort.mjs), so the description and the code finally agree.
//     2026-12-30: the splats lie in a texture and a frame sends only their order; from 60,000 splats on
//     a worker makes that order (render/splatOrder.mjs).
//
// The cost upgrade over Tier 1: the vertex shader now does ~30 extra
// FLOPs per splat (quat→mat, two 3×3 multiplies, eigenvalue solve).
// For 50k splats on a 1080 that's <0.4ms in the VS budget. Negligible.

import { radixSortIndices, makeSortScratch } from "../render/splatSort.mjs";   // v4264
import { ASIDE, SplatOrder, depthKeys, SPLAT_GLSL, packSplats, splatTexture } from "../render/splatOrder.mjs";   // 2026-12-30
import { SH_GLSL, SH_K, packShTexture } from "../render/splatSH.mjs";   // 2026-11-21: spherical harmonics, the WebGPU renderer's table in GLSL

export class SplatRenderer {
    constructor(gl, splat, { sh = true, aside = splat.count >= ASIDE } = {}) {
        this.gl = gl;
        this.splat = splat;
        // 2026-11-21 -- SPHERICAL HARMONICS: a cloud with `sh` and `shDegree` (engine/splatParser.js from a .ply with f_rest) draws its colour from where the camera
        // stands, as render/splatRendererGPU.mjs does: its coefficients in a float texture, each instance's original index as an attribute; `sh: false` draws band 0
        this.shK = sh && splat.sh ? SH_K[splat.shDegree] || 0 : 0;
        if (this.shK && splat.sh.length < splat.count * this.shK * 3) throw new Error(`SplatRenderer: splat.sh must hold ${this.shK * 3} numbers a splat at degree ${splat.shDegree}`);
        this.shDegree = this.shK === 15 ? 3 : this.shK === 8 ? 2 : this.shK === 3 ? 1 : 0;
        this.position = [0, 0, 0];
        this.scale = 1.0;
        this.visible = true;
        this._sortKeys = new Float32Array(splat.count);
        this._sortScratch = makeSortScratch(splat.count);   // v4264 -- allocated once, not per frame
        this._indices  = new Uint32Array(splat.count);
        for (let i = 0; i < splat.count; i++) this._indices[i] = i;
        this._from = null;                                  // what the last order was made for
        this._order = this._indices;                        // the order to draw in: this renderer's own, or the worker's
        this.sorter = null; this._aside = aside && typeof Worker !== "undefined";

        this._initProgram();
        this._initBuffers();
    }

    _initProgram() {
        const gl = this.gl;
        const vsSrc = `#version 300 es
precision highp float;

// Per-vertex (quad corner)
layout(location = 0) in vec2 a_corner;   // (-1,-1) (1,-1) (-1,1) (1,1)

// Per-instance: which splat. All else about it is in the texture (render/splatOrder.mjs), and main() reads it from there.
layout(location = 6) in uint a_index;
${SPLAT_GLSL}
uniform int u_shK;                       // coefficients a channel beyond band 0 (0: band 0 only)
uniform vec3 u_eye;                      // the camera, in world space
${SH_GLSL}

uniform mat4 u_view;
uniform mat4 u_proj;
uniform vec3 u_worldOffset;
uniform float u_worldScale;
uniform vec2 u_viewport;   // (width, height) in pixels

out vec2 v_offset;         // NDC offset from splat center (varies across quad)
out vec3 v_conic;          // inverse 2×2 covariance, packed (a, b, c)
out vec3 v_color;
out float v_opacity;

mat3 quatToMat3(vec4 q) {
    // Robust against unnormalized quaternions
    q = normalize(q);
    float w = q.x, x = q.y, y = q.z, z = q.w;
    // Standard "active" rotation matrix
    return mat3(
        vec3(1.0 - 2.0*(y*y + z*z), 2.0*(x*y + w*z),     2.0*(x*z - w*y)),
        vec3(2.0*(x*y - w*z),       1.0 - 2.0*(x*x + z*z), 2.0*(y*z + w*x)),
        vec3(2.0*(x*z + w*y),       2.0*(y*z - w*x),     1.0 - 2.0*(x*x + y*y))
    );
}

void main() {
    vec4 t0 = splatTexel(a_index, 0);
    vec3 a_pos = t0.xyz;
    float a_opacity = t0.w;                          // pre-sigmoid
    vec3 a_scale = splatTexel(a_index, 1).xyz;       // log-space scale
    vec4 a_quat = splatTexel(a_index, 2);            // (w, x, y, z)
    vec3 a_color = splatTexel(a_index, 3).xyz;
    vec3 worldP = a_pos * u_worldScale + u_worldOffset;
    vec4 viewP = u_view * vec4(worldP, 1.0);

    // Positive depth. Cull anything behind the near plane.
    float z = -viewP.z;
    if (z < 0.01) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        return;
    }

    // ---------------- 3D covariance Σ = R · S² · Rᵀ ---------------
    mat3 R = quatToMat3(a_quat);
    vec3 s = exp(a_scale) * u_worldScale;
    mat3 S = mat3(
        vec3(s.x, 0.0, 0.0),
        vec3(0.0, s.y, 0.0),
        vec3(0.0, 0.0, s.z)
    );
    mat3 M = R * S;
    mat3 cov3D = M * transpose(M);

    // ---------------- Screen-space covariance Σ_2D = (JW) Σ (JW)ᵀ ---
    // Perspective Jacobian — output in NDC half-units so we can feed
    // the conic directly without a viewport conversion.
    float fx = u_proj[0][0];
    float fy = u_proj[1][1];
    mat3 J = mat3(
        vec3(fx / z, 0.0, 0.0),
        vec3(0.0, fy / z, 0.0),
        vec3(fx * viewP.x / (z*z), fy * viewP.y / (z*z), 0.0)   // + : x' = fx*x/z with z = -viewP.z, so it GROWS with viewP.z (2026-12-25; until then - )
    );
    mat3 W = mat3(u_view);
    mat3 T = J * W;
    mat3 cov2D = T * cov3D * transpose(T);

    // A sub-pixel blur, so a tiny splat has no singular matrix: 0.3 px squared, as in the original 3D Gaussian Splatting renderer.
    // cov2D is a VARIANCE, so a pixel (2/size in NDC) goes in SQUARED. Until 2026-12-25 it went in as 2/height, not squared: a blur
    // of sqrt(height/2) pixels, 19 on a 720-line screen, over every splat.
    vec2 px = 2.0 / u_viewport;
    float a = cov2D[0][0] + 0.3 * px.x * px.x;
    float b = cov2D[0][1];
    float c = cov2D[1][1] + 0.3 * px.y * px.y;
    float det = a * c - b * b;
    if (det <= 0.0) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        return;
    }

    // Conic = Σ_2D⁻¹. Pack as (c, -b, a)/det because the fragment uses
    //   power = -½(conic.x dx² + 2·conic.y·dx·dy + conic.z·dy²)
    v_conic = vec3(c, -b, a) / det;

    // ---------------- Bounding radius via eigenvalues ----------------
    float mid = 0.5 * (a + c);
    float disc = max(0.0, mid*mid - det);
    float lambda1 = mid + sqrt(disc);
    float lambda2 = mid - sqrt(disc);
    float radius = 3.0 * sqrt(max(lambda1, lambda2));  // 3σ in NDC

    // Project center; offset corner in clip space (scaled by clip.w
    // so perspective division works out to the NDC offset).
    vec4 clipP = u_proj * viewP;
    clipP.xy += a_corner * radius * clipP.w;
    gl_Position = clipP;

    // Pass the NDC offset (same units as conic) to the fragment shader
    v_offset = a_corner * radius;
    v_color = max(vec3(0.0), a_color + shRest(a_index, u_shK, normalize(worldP - u_eye)));   // the colour from where the camera stands
    v_opacity = 1.0 / (1.0 + exp(-a_opacity));
}`;

        const fsSrc = `#version 300 es
precision highp float;

in vec2 v_offset;
in vec3 v_conic;
in vec3 v_color;
in float v_opacity;

out vec4 fragColor;

void main() {
    // Mahalanobis squared: dᵀ Σ⁻¹ d
    //   = conic.x·dx² + 2·conic.y·dx·dy + conic.z·dy²
    // (conic.y already encodes the off-diagonal with -b/det)
    float power = -0.5 * (v_conic.x * v_offset.x * v_offset.x
                        + v_conic.z * v_offset.y * v_offset.y)
                  - v_conic.y * v_offset.x * v_offset.y;
    if (power > 0.0) discard;   // outside ellipse (numerical)
    float alpha = min(0.99, v_opacity * exp(power));
    if (alpha < 0.003) discard; // negligible contribution
    // PREMULTIPLIED (2026-11-21), because draw() blends with (ONE, ONE_MINUS_SRC_ALPHA), which is "over" only for premultiplied colour.
    // Until then this wrote vec4(v_color, alpha), so a faint edge (alpha 0.01) added its colour at FULL strength and overlapping splats
    // washed toward white: on tools/ship/splatRendererGPU-selfcheck.mjs's 40-splat scene that blend sat 159/255 a channel from the
    // correct picture. render/SplatRenderer.js blends with SRC_ALPHA and never had it; render/splatRendererGPU.mjs is premultiplied too.
    fragColor = vec4(v_color * alpha, alpha);
}`;

        const compile = (src, type) => {
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
                throw new Error("[splat shader] " + gl.getShaderInfoLog(s) + "\n" + src);
            }
            return s;
        };
        const prog = gl.createProgram();
        gl.attachShader(prog, compile(vsSrc, gl.VERTEX_SHADER));
        gl.attachShader(prog, compile(fsSrc, gl.FRAGMENT_SHADER));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            throw new Error("[splat link] " + gl.getProgramInfoLog(prog));
        }
        this.prog = prog;
        this.u_view     = gl.getUniformLocation(prog, "u_view");
        this.u_proj     = gl.getUniformLocation(prog, "u_proj");
        this.u_off      = gl.getUniformLocation(prog, "u_worldOffset");
        this.u_ws       = gl.getUniformLocation(prog, "u_worldScale");
        this.u_viewport = gl.getUniformLocation(prog, "u_viewport");
        this.u_shK      = gl.getUniformLocation(prog, "u_shK");
        this.u_eye      = gl.getUniformLocation(prog, "u_eye");
        this.u_sh       = gl.getUniformLocation(prog, "u_sh");
        this.u_splats   = gl.getUniformLocation(prog, "u_splats");
    }

    _initBuffers() {
        const gl = this.gl;
        const s = this.splat;

        // Static quad corners
        const corners = new Float32Array([-1, -1,  1, -1, -1,  1,  1,  1]);
        this.bufCorner = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufCorner);
        gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);

        // the splats themselves, once
        this.texSplats = splatTexture(gl, packSplats(s));

        // Per-instance: the order, all that a frame sends
        this.bufIndex   = gl.createBuffer();   // 2026-11-21: each instance's own splat index
        // the coefficients, one texel a coefficient; a 1 x 1 texture when there are none, so the sampler is always bound to something
        const T = this.shK ? packShTexture(s.sh, s.count, this.shK) : { data: new Float32Array(4), width: 1, height: 1 };
        this.texSh = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.texSh);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, T.width, T.height, 0, gl.RGBA, gl.FLOAT, T.data);
        gl.bindTexture(gl.TEXTURE_2D, null);

        // VAO
        this.vao = gl.createVertexArray();
        gl.bindVertexArray(this.vao);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufCorner);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufIndex);
        gl.enableVertexAttribArray(6);
        gl.vertexAttribIPointer(6, 1, gl.UNSIGNED_INT, 0, 0);   // an integer attribute: the index exactly, at any size
        gl.vertexAttribDivisor(6, 1);

        gl.bindVertexArray(null);
    }

    /** Is there another order to draw in than last time? `exact`: this frame's own, however long it takes (a picture that is kept). */
    _sort(camX, camY, camZ, exact = false) {
        const f = this._from, at = this.position, ws = this.scale, first = !f;
        const moved = first || f.cam[0] !== camX || f.cam[1] !== camY || f.cam[2] !== camZ || f.at[0] !== at[0] || f.at[1] !== at[1] || f.at[2] !== at[2] || f.scale !== ws;
        if (moved) this._from = { cam: [camX, camY, camZ], at: [at[0], at[1], at[2]], scale: ws };
        if (this._aside && !first && !exact) {
            this.sorter ??= new SplatOrder(this.splat.positions, this.splat.count);
            if (this.sorter.dead) { this._aside = false; this._from = null; return this._sort(camX, camY, camZ); }      // no worker here: as before there were any
            if (moved) this.sorter.ask(this._from);
            const order = this.sorter.take(); if (!order) return false;
            if (this._order !== this._indices) this.sorter.give(this._order);
            this._order = order; return true;
        }
        if (!moved && !(exact && this._order !== this._indices)) return false;
        this.sorter?.forget();
        const pos = this.splat.positions;
        const keys = this._sortKeys;
        const idx = this._indices;
        // v4264 -- was `Array.from(idx).sort((a, b) => keys[a] - keys[b])`, which boxed every index into a
        // plain Array once per frame and paid a call per comparison. Measured 255.87 ms at 500K splats;
        // the radix sort is 14.43 ms for the SAME permutation. See render/splatSort.mjs.
        depthKeys(pos, keys, this._from);
        radixSortIndices(keys, idx, this._sortScratch);
        this._order = idx;
        return true;
    }

    _uploadOrder() {
        const gl = this.gl;
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufIndex);
        gl.bufferData(gl.ARRAY_BUFFER, this._order, gl.DYNAMIC_DRAW);      // new storage, so nothing waits for the card to finish with the last one
    }

    draw(viewMat, projMat, camPos, opts = {}) {
        if (!this.visible) return;
        const gl = this.gl, timer = opts && opts.timer;   // 2026-11-21: `timer` (render/gpuTimerGL.mjs): the order's upload timed as "upload", the draw as "draw", on the card's clock
        if (this._sort(camPos[0], camPos[1], camPos[2], !!opts?.exact)) { if (timer) timer.begin("upload"); this._uploadOrder(); if (timer) timer.end(); }

        gl.useProgram(this.prog);
        gl.bindVertexArray(this.vao);
        gl.uniformMatrix4fv(this.u_view, false, viewMat);
        gl.uniformMatrix4fv(this.u_proj, false, projMat);
        gl.uniform3f(this.u_off, this.position[0], this.position[1], this.position[2]);
        gl.uniform1f(this.u_ws,  this.scale);
        // Viewport: needed for the sub-pixel blur term that prevents
        // singular cov2D matrices. Read live so canvas resizes work.
        gl.uniform2f(this.u_viewport, ...(gl.swekSceneSize || [gl.drawingBufferWidth, gl.drawingBufferHeight]));   // the scene's own size under FSR 1 (render/fsr1Pass.js)
        gl.uniform1i(this.u_shK, this.shK);
        gl.uniform3f(this.u_eye, camPos[0], camPos[1], camPos[2]);
        gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, this.texSplats); gl.uniform1i(this.u_splats, 15);      // a unit nobody else here uses
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.texSh); gl.uniform1i(this.u_sh, 0);

        const prevBlend = gl.isEnabled(gl.BLEND);
        const prevDepthMask = gl.getParameter(gl.DEPTH_WRITEMASK);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        if (timer) timer.begin("draw");
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.splat.count);
        if (timer) timer.end();
        gl.depthMask(prevDepthMask);
        if (!prevBlend) gl.disable(gl.BLEND);

        gl.bindVertexArray(null);
    }

    /** Is the last picture in the order of where the camera was? A large scan's worker may still be at it. */
    get settled() { return !this.sorter || this.sorter.dead || this.sorter.settled; }

    dispose() {
        this.sorter?.dispose();
        const gl = this.gl;
        if (this.prog)       gl.deleteProgram(this.prog);
        if (this.vao)        gl.deleteVertexArray(this.vao);
        if (this.bufCorner)  gl.deleteBuffer(this.bufCorner);
        if (this.bufIndex)   gl.deleteBuffer(this.bufIndex);
        if (this.texSh)      gl.deleteTexture(this.texSh);
        if (this.texSplats)  gl.deleteTexture(this.texSplats);
    }
}
