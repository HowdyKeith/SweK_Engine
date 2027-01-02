// render/fsr1Pass.js -- 2027-01-01 -- FSR 1 in the main engine: EASU, then RCAS, as a WebGL2 pass.
//
// The engine's upscaler switch (ui/upscalerSwitch.mjs) had two modes, native and a browser stretch. This is the third. With it on, main.js's resize() keeps the
// canvas at display size and draws the scene -- bloomPass's buffers, and the anti-aliasing slot after them -- at ENGINE_RENDER_SCALE.fsr1 of it; this pass takes
// that picture to display size, edge-adaptively, and sharpens it. The CRT pass, the TV overlay and the page's own chrome come after it, at display size.
//
// THE SAME CLASS SHAPE AS render/fxaaPass.js: ok, inputFBO (what the upstream pass writes), outputFBO (null = screen), render(). Two differences: it has two sizes,
// resize(w, h, W, H), and it holds no textures until the first resize -- release() gives them back -- so the mode costs nothing while it is off.
//
// THE KERNELS are fx/fsr/fsr.js's easuCPU and rcasCPU, line for line, and tools/ship/fsr1Pass-selfcheck.mjs holds them to it. That file's header says what EASU and
// RCAS are and where they depart from AMD's ffx_fsr1.h. EASU wants a finished, perceptual picture in [0, 1], which is what bloomPass's composite writes. Between the
// two passes the picture is RGBA8.
//
// *** gl.swekSceneSize IS THIS FILE'S CONTRACT WITH THE SCENE. *** While the scene is drawn smaller than the canvas, main.js sets it to [w, h]; otherwise it is null.
// Whatever draws into the scene's buffer and wants that buffer's size in pixels reads it before the canvas's (render/voxelrenderer.js, render/WaterRenderer.js,
// render/particleSystem.js, engine/SplatRenderer.js). One that does not is drawn at, or samples the depth by, the wrong size.

import { LINE_STRAIGHT_GLSL, inked, setInk } from "./outlineLate.mjs";

export const FSR1_VERT_GLSL = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0); }`;

export const EASU_FRAG_GLSL = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uTex;
uniform vec2 uOut;
out vec4 frag;
const float EPS = 1e-5;
float luma(vec3 c) { return 0.5 * c.r + c.g + 0.5 * c.b; }

// the gradient at one of the four nearest texels: a + of lumas, a above, b left, c centre, d right, e below (fsr.js easuSet)
void edge(inout vec2 dir, inout float len, float w, float a, float b, float c, float d, float e) {
  float dx = d - b, dy = e - a;
  float lx = clamp(abs(dx) / max(max(abs(d - c), abs(c - b)), EPS), 0.0, 1.0);
  float ly = clamp(abs(dy) / max(max(abs(e - c), abs(c - a)), EPS), 0.0, 1.0);
  dir += vec2(dx, dy) * w;
  len += (lx * lx + ly * ly) * w;
}
// one tap, turned into the edge's space, stretched, and weighted (fsr.js easuTap)
void tap(inout vec4 acc, vec2 off, vec2 dir, vec2 len, float lob, float clp, vec3 c) {
  vec2 v = vec2(dot(off, dir), dot(off, vec2(-dir.y, dir.x))) * len;
  float d2 = min(dot(v, v), clp);
  float wB = 0.4 * d2 - 1.0, wA = lob * d2 - 1.0;
  wB *= wB; wA *= wA;
  wB = 1.5625 * wB - 0.5625;
  acc += vec4(c, 1.0) * (wB * wA);
}
void main() {
  ivec2 size = textureSize(uTex, 0), top = size - 1;
  vec2 pp = gl_FragCoord.xy * vec2(size) / uOut - 0.5, fp = floor(pp);
  ivec2 at = ivec2(fp);
  pp -= fp;
  #define S(x, y) texelFetch(uTex, clamp(at + ivec2(x, y), ivec2(0), top), 0).rgb
  //     b c
  //   e f g h
  //   i j k l
  //     n o
  vec3 b = S(0, -1), c = S(1, -1), e = S(-1, 0), f = S(0, 0), g = S(1, 0), h = S(2, 0);
  vec3 i = S(-1, 1), j = S(0, 1), k = S(1, 1), l = S(2, 1), n = S(0, 2), o = S(1, 2);
  float B = luma(b), C = luma(c), E = luma(e), F = luma(f), G = luma(g), H = luma(h);
  float I = luma(i), J = luma(j), K = luma(k), L = luma(l), N = luma(n), O = luma(o);

  vec2 dir = vec2(0.0); float len = 0.0;
  edge(dir, len, (1.0 - pp.x) * (1.0 - pp.y), B, E, F, G, J);
  edge(dir, len, pp.x * (1.0 - pp.y), C, F, G, H, K);
  edge(dir, len, (1.0 - pp.x) * pp.y, F, I, J, K, N);
  edge(dir, len, pp.x * pp.y, G, J, K, L, O);

  float r2 = dot(dir, dir);
  if (r2 < 1.0 / 32768.0) dir.x = 1.0; else dir /= sqrt(r2);
  len = 0.5 * len; len *= len;
  float stretch = dot(dir, dir) / max(abs(dir.x), abs(dir.y));
  vec2 len2 = vec2(1.0 + (stretch - 1.0) * len, 1.0 - 0.5 * len);
  float lob = 0.5 + (0.21 - 0.5) * len, clp = 1.0 / lob;

  vec4 acc = vec4(0.0);
  tap(acc, vec2( 0.0, -1.0) - pp, dir, len2, lob, clp, b);
  tap(acc, vec2( 1.0, -1.0) - pp, dir, len2, lob, clp, c);
  tap(acc, vec2(-1.0,  0.0) - pp, dir, len2, lob, clp, e);
  tap(acc, vec2( 0.0,  0.0) - pp, dir, len2, lob, clp, f);
  tap(acc, vec2( 1.0,  0.0) - pp, dir, len2, lob, clp, g);
  tap(acc, vec2( 2.0,  0.0) - pp, dir, len2, lob, clp, h);
  tap(acc, vec2(-1.0,  1.0) - pp, dir, len2, lob, clp, i);
  tap(acc, vec2( 0.0,  1.0) - pp, dir, len2, lob, clp, j);
  tap(acc, vec2( 1.0,  1.0) - pp, dir, len2, lob, clp, k);
  tap(acc, vec2( 2.0,  1.0) - pp, dir, len2, lob, clp, l);
  tap(acc, vec2( 0.0,  2.0) - pp, dir, len2, lob, clp, n);
  tap(acc, vec2( 1.0,  2.0) - pp, dir, len2, lob, clp, o);

  // no ringing: inside what the four nearest texels span
  frag = vec4(clamp(acc.rgb / acc.w, min(min(f, g), min(j, k)), max(max(f, g), max(j, k))), 1.0);
}`;

export const RCAS_FRAG_GLSL = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uTex;
uniform float uSharp;
out vec4 frag;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy), top = textureSize(uTex, 0) - 1;
  #define S(x, y) texelFetch(uTex, clamp(at + ivec2(x, y), ivec2(0), top), 0).rgb
  vec3 b = S(0, -1), d = S(-1, 0), e = S(0, 0), f = S(1, 0), h = S(0, 1);
  vec3 mn = min(min(b, d), min(f, h)), mx = max(max(b, d), max(f, h));
  // how deep the negative lobe may go before the result leaves [0, 1]; a vanishing denominator sets no limit (fsr.js says why)
  vec3 lim = max(-mn / max(4.0 * mx, vec3(1e-6)), (1.0 - mx) / min(4.0 * mn - 4.0, vec3(-1e-6)));
  float lobe = clamp(max(lim.r, max(lim.g, lim.b)), -0.1875, 0.0) * exp2(-2.0 * (1.0 - uSharp));
  frag = vec4((lobe * (b + d + f + h) + e) / (4.0 * lobe + 1.0), 1.0);
}`;

/** RCAS's strength in [0, 1], 1 the sharpest: the value fsr-three.html starts at. */
export const FSR1_SHARPNESS = 0.8;

/** RCAS with the outlines over it, one display pixel on each side of a step (render/outlineLate.mjs). */
export const RCAS_LINES_FRAG_GLSL = inked(RCAS_FRAG_GLSL, "uniform highp sampler2D uDepth;\nuniform sampler2D uPicture;\n" + LINE_STRAIGHT_GLSL, "lineAt(gl_FragCoord.xy * vec2(textureSize(uDepth, 0)) / vec2(textureSize(uTex, 0)) - 0.5, float(textureSize(uTex, 0).x) / float(textureSize(uDepth, 0).x))");

export class Fsr1Pass {
    constructor(gl) {
        this.gl = gl;
        this.ok = false;
        this.outputFBO = null;   // phosphorPass.inputFBO when the CRT pass follows (null = screen)
        this.sharpness = FSR1_SHARPNESS;
        this.width = this.height = this.outWidth = this.outHeight = 0;
        this.src = this.mid = null;   // { tex, fbo }: the scene's picture, and EASU's
        try {
            this.easu = this._compile(EASU_FRAG_GLSL); this.rcas = this._compile(RCAS_FRAG_GLSL); this.lines = this._compile(RCAS_LINES_FRAG_GLSL); const at = {}; this._lineAt = (n) => (at[n] ??= gl.getUniformLocation(this.lines, n));
            this.vao = gl.createVertexArray();
            this._at = { easuTex: gl.getUniformLocation(this.easu, "uTex"), easuOut: gl.getUniformLocation(this.easu, "uOut"), rcasTex: gl.getUniformLocation(this.rcas, "uTex"), rcasSharp: gl.getUniformLocation(this.rcas, "uSharp") };
            this.ok = true;
        } catch (e) { console.warn("[fsr1] off -- shader setup failed:", e && e.message); }
    }

    _compile(fsSrc) {
        const gl = this.gl, mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error("compile: " + log); } return s; };
        const vs = mk(gl.VERTEX_SHADER, FSR1_VERT_GLSL), fs = mk(gl.FRAGMENT_SHADER, fsSrc), p = gl.createProgram();
        gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p); gl.deleteShader(vs); gl.deleteShader(fs);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const log = gl.getProgramInfoLog(p); gl.deleteProgram(p); throw new Error("link: " + log); }
        return p;
    }

    _target(w, h) {
        const gl = this.gl, tex = gl.createTexture(), fbo = gl.createFramebuffer();
        gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null);
        return { tex, fbo };
    }

    /** The scene's size, and the display's. */
    resize(w, h, W, H) {
        if (!this.ok || (w === this.width && h === this.height && W === this.outWidth && H === this.outHeight)) return;
        this.release();
        [this.width, this.height, this.outWidth, this.outHeight] = [w, h, W, H];
        this.src = this._target(w, h); this.mid = this._target(W, H);
    }

    /** The two textures given back; the next resize makes them again. */
    release() {
        for (const t of [this.src, this.mid]) if (t) { this.gl.deleteFramebuffer(t.fbo); this.gl.deleteTexture(t.tex); }
        this.src = this.mid = null; this.width = this.height = this.outWidth = this.outHeight = 0;
    }

    get inputFBO() { return this.src && this.src.fbo; }

    /** With the scene's depth, its picture (whose alpha marks grass) and bloomPass's outlineLook(), the outlines too. */
    render(depthTex = null, _solid = null, sceneTex = null, look = null) {
        if (!this.ok || !this.src) return;
        const gl = this.gl, a = this._at;
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
        gl.viewport(0, 0, this.outWidth, this.outHeight);
        gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(this.vao);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.mid.fbo); gl.useProgram(this.easu); gl.bindTexture(gl.TEXTURE_2D, this.src.tex);
        gl.uniform1i(a.easuTex, 0); gl.uniform2f(a.easuOut, this.outWidth, this.outHeight); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.outputFBO || null); gl.useProgram(look ? this.lines : this.rcas); gl.bindTexture(gl.TEXTURE_2D, this.mid.tex);
        if (look) { const at = this._lineAt; gl.uniform1i(at("uTex"), 0); gl.uniform1f(at("uSharp"), this.sharpness); setInk(gl, at, look); [["uDepth", depthTex], ["uPicture", sceneTex]].forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(at(n), 1 + i); }); }
        else { gl.uniform1i(a.rcasTex, 0); gl.uniform1f(a.rcasSharp, this.sharpness); }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (look) for (let i = 2; i >= 0; i--) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }
        gl.bindVertexArray(null); gl.bindTexture(gl.TEXTURE_2D, null);
    }
}
