// WebGLEngine/ui/flyRideView.mjs -- 2026-12-29 -- WHAT LIES OVER THE PICTURE WHEN YOU RIDE WITH THE FLY IN A HEADSET (world/flyRide.mjs): the lenses of its eyes, the dark while something changes, and the edge that closes in when it goes fast.
//   createRideView(gl, had) -> { had: how the engine leaves the graphics card (stateOf in ui/flyBody.mjs), asked once; into(layer, viewport): the smaller picture to draw one eye into, for the lenses; lenses(layer, viewport, projection, dim, rim); shade(viewport, projection, dim, rim) }
// THE LENSES: six-sided, 5 degrees apart, as wide as those of its own eyes (ui/flyTv.mjs has 750 an eye), each one grey, for that is what its brain is given here. They sit on YOUR eyes and move with your head, at the same places for both, so that they are one picture and not two.
// The land behind them is drawn at half the size each way: nobody can tell through them, and it is a quarter of the dots. Gate: tools/ship/flyRide-selfcheck.mjs.
"use strict";
import { stateOf } from "./flyBody.mjs";
export const LENS = Math.tan(5 * Math.PI / 180);
const VS = `#version 300 es
out vec2 vN; void main(){ vN = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)) * 2.0 - 1.0; gl_Position = vec4(vN, 0.0, 1.0); }`;
const FS = `#version 300 es
precision highp float; in vec2 vN; uniform sampler2D uSrc; uniform vec4 uRect; uniform vec4 uLens; uniform float uSee; uniform float uDim; uniform float uRim; out vec4 o;
vec3 at(vec2 t){ vec2 n = clamp((t * uLens.xy - uLens.zw) * 0.5 + 0.5, 0.004, 0.996); return texture(uSrc, uRect.xy + n * uRect.zw).rgb; }
void main(){
  vec2 t = (vN + uLens.zw) / uLens.xy; float shut = max(uDim, uRim * smoothstep(0.55, 1.05, length(t)));
  if (uSee < 0.5) { o = vec4(0.0, 0.0, 0.0, shut); return; }
  const float D = ${LENS.toFixed(6)}; const vec2 S = vec2(1.0, 1.7320508); vec2 p = t / D, a = (floor(p / S) + 0.5) * S, b = (floor(p / S - 0.5) + 1.0) * S, m = distance(p, a) < distance(p, b) ? a : b, q = abs(p - m); float edge = max(q.x, dot(q, vec2(0.5, 0.8660254)));
  vec3 c = at(m * D) * 2.0; for (int i = 0; i < 6; i++) { float w = 1.0471976 * float(i); c += at((m + 0.3 * vec2(cos(w), sin(w))) * D); }
  float g = dot(c / 8.0, vec3(0.30, 0.59, 0.11)); o = vec4(vec3(g * (1.0 - 0.75 * smoothstep(0.42, 0.50, edge)) * (1.0 - shut)), 1.0); }`;
export function createRideView(gl, had = stateOf(gl)) {
    const make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; }, prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("the lenses: " + gl.getProgramInfoLog(prog));
    const L = Object.fromEntries(["uSrc", "uRect", "uLens", "uSee", "uDim", "uRim"].map((n) => [n, gl.getUniformLocation(prog, n)])), empty = gl.createVertexArray(); let small = null;
    function room(layer) {
        const w = Math.max(2, layer.framebufferWidth >> 1), h = Math.max(2, layer.framebufferHeight >> 1); if (small && small.w === w && small.h === h) return small; if (small) { gl.deleteFramebuffer(small.fb); gl.deleteTexture(small.tex); gl.deleteRenderbuffer(small.deep); }
        gl.activeTexture(gl.TEXTURE0); const had = gl.getParameter(gl.TEXTURE_BINDING_2D), tex = gl.createTexture(), deep = gl.createRenderbuffer(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindTexture(gl.TEXTURE_2D, had);
        gl.bindRenderbuffer(gl.RENDERBUFFER, deep); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, deep); return (small = { w, h, tex, deep, fb });
    }
    function draw(see, rect, viewport, P, dim, rim) {
        const was = gl.getParameter(gl.CURRENT_PROGRAM), vao = gl.getParameter(gl.VERTEX_ARRAY_BINDING), on = [gl.CULL_FACE, gl.BLEND, gl.DEPTH_TEST].map((k) => [k, gl.isEnabled(k)]), { mask, mix } = had; gl.activeTexture(gl.TEXTURE0); const tex = gl.getParameter(gl.TEXTURE_BINDING_2D);
        gl.viewport(...viewport); gl.scissor(...viewport); gl.enable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); if (see) gl.disable(gl.BLEND); else { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); }
        gl.useProgram(prog); gl.bindVertexArray(empty); gl.bindTexture(gl.TEXTURE_2D, see ? small.tex : null); gl.uniform1i(L.uSrc, 0); gl.uniform4fv(L.uRect, rect); gl.uniform4f(L.uLens, P[0], P[5], P[8], P[9]); gl.uniform1f(L.uSee, see ? 1 : 0); gl.uniform1f(L.uDim, dim); gl.uniform1f(L.uRim, rim); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindTexture(gl.TEXTURE_2D, tex); gl.blendFuncSeparate(...mix); gl.bindVertexArray(vao); gl.useProgram(was); gl.depthMask(mask); for (const [k, yes] of on) if (yes) gl.enable(k); else gl.disable(k); gl.disable(gl.SCISSOR_TEST);
    }
    return {
        into(layer, v) { const s = room(layer); gl.bindFramebuffer(gl.FRAMEBUFFER, s.fb); return v.map((x) => x >> 1); },
        lenses(layer, v, P, dim, rim) { const s = small; gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer); draw(true, [(v[0] >> 1) / s.w, (v[1] >> 1) / s.h, (v[2] >> 1) / s.w, (v[3] >> 1) / s.h], v, P, dim, rim); },
        shade(v, P, dim, rim) { if (dim > 0.003 || rim > 0.003) draw(false, [0, 0, 1, 1], v, P, dim, rim); },
    };
}
