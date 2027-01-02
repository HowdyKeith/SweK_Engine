// WebGLEngine/render/fsr1Three.mjs -- 2027-01-02 -- FSR 1 on a page drawn with three.js's WebGLRenderer (avatar-town.html, my-town.html).
//
// fsr-three.html has FSR 1 as TSL nodes for the WebGPURenderer, which these pages do not use. WebGLRenderer hands out its WebGL2 context, so here render/fsr1Pass.js,
// the main engine's own pass with the kernels tools/ship/fsr1Pass-selfcheck.mjs holds to fx/fsr/fsr.js, runs on that context as it is.
//
// THE SCENE IS DRAWN INTO A CORNER OF THE CANVAS, NOT INTO A RENDER TARGET. draw() sets three's viewport to 2/3 of the canvas each way, renders, copies that corner
// into the pass's texture and lets the pass fill the canvas. In a render target three would write linear light, compile every material again, and need its own
// multisampling and stencil; in the canvas the corner is the page's finished picture, anti-aliased and in sRGB, which is what EASU wants.
//
// WHAT IS MEASURED IN PIXELS HAS TO KNOW. three sizes PointsMaterial's dots by the canvas's pixel ratio, so while a small picture is drawn every Points has its material's size
// scaled with it (Points.prototype's two hooks, which an object's own hook overrides). A shader that sizes its own points must read renderer.getCurrentViewport().
//
// "native" does not touch anything: draw() is renderer.render(). In a headset it is that in every mode, since the glasses' own size is not the canvas's.
"use strict";
import { Fsr1Pass } from "./fsr1Pass.js";
import { renderScaleFor } from "../ui/upscalerSwitch.mjs";

/** What mountUpscalerSwitch takes as `modes` on such a page: FSR 2 needs motion vectors, which WebGLRenderer does not draw. */
export const THREE_MODES = Object.freeze({ native: Object.freeze({}), bilinear: Object.freeze({}), fsr1: Object.freeze({}), fsr2: Object.freeze({ why: "needs motion vectors, which this page's renderer does not draw" }) });

/** The plain stretch, as a shader: a multisampled canvas cannot be written by a blit. */
const STRETCH_GLSL = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uOut;
out vec4 frag;
void main() {
  ivec2 top = textureSize(uTex, 0) - 1;
  vec2 p = gl_FragCoord.xy * vec2(top + 1) / uOut - 0.5, f = fract(p); ivec2 a = ivec2(floor(p));
  #define S(x, y) texelFetch(uTex, clamp(a + ivec2(x, y), ivec2(0), top), 0).rgb
  frag = vec4(mix(mix(S(0, 0), S(1, 0), f.x), mix(S(0, 1), S(1, 1), f.x), f.y), 1.0);
}`;

/** The small picture's size for a canvas of W x H. */
export const smallSize = (W, H, mode) => { const k = renderScaleFor(mode); return [Math.max(1, Math.round(W * k)), Math.max(1, Math.round(H * k))]; };

/** { mode, set(id), draw(scene, camera) }: draw() in the place of renderer.render() wherever the page draws its own window. */
export function createThreeUpscaler({ THREE, renderer }) {
    const gl = renderer.getContext(), view = new THREE.Vector4(); let mode = "native", pass = null, stretch = null, k = 1;
    const dots = THREE.Points.prototype, hooks = [dots.onBeforeRender, dots.onAfterRender];
    const sizes = new Map(), smaller = { onBeforeRender(r, s, c, g, m) { if (m && m.isPointsMaterial) { sizes.set(m, m.size); m.size *= k; } }, onAfterRender(r, s, c, g, m) { if (sizes.has(m)) { m.size = sizes.get(m); sizes.delete(m); } } };
    /** The shaders, made the first time a mode needs them; a machine that cannot has the page as it was. */
    const ready = () => { if (!pass) { pass = new Fsr1Pass(gl); if (pass.ok) try { stretch = pass._compile(STRETCH_GLSL); } catch (e) { console.warn("[fsr1] no plain stretch:", e && e.message); } } return pass.ok && (mode === "fsr1" || !!stretch); };
    return {
        get mode() { return mode; },
        /** "native", "bilinear" or "fsr1". Back at native the textures are given back. */
        set(id) { if (!THREE_MODES[id] || THREE_MODES[id].why) throw new Error(`fsr1Three: no "${id}" here -- native, bilinear or fsr1`); mode = id; if (id === "native" && pass) pass.release(); },
        draw(scene, camera) {
            if (mode === "native" || (renderer.xr && renderer.xr.isPresenting) || !ready()) { renderer.render(scene, camera); return false; }
            const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, [w, h] = smallSize(W, H, mode), p = renderer.getPixelRatio();
            renderer.getViewport(view); renderer.setViewport(0, 0, (w + 0.25) / p, (h + 0.25) / p); k = h / H;   // three rounds it here and floors it after the shadows: a quarter over, both give w x h
            Object.assign(dots, smaller);
            try { renderer.render(scene, camera); } finally { [dots.onBeforeRender, dots.onAfterRender] = hooks; renderer.setViewport(view); }
            pass.resize(w, h, W, H); renderer.resetState();   // three's blending, stencil and the rest off for the pass, which leaves WebGL as three now believes it to be
            gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pass.src.tex); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
            if (mode === "fsr1") pass.render();
            else { gl.viewport(0, 0, W, H); gl.useProgram(stretch); gl.bindVertexArray(pass.vao); gl.uniform1i(gl.getUniformLocation(stretch, "uTex"), 0); gl.uniform2f(gl.getUniformLocation(stretch, "uOut"), W, H); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.bindTexture(gl.TEXTURE_2D, null); }
            return true;
        },
    };
}
