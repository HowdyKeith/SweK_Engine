// WebGLEngine/render/volumetricFog.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// VOLUMETRIC FOG, FOR WEBGL2 AND WEBGPU. Backlog: render/BACKLOG_2026-11-21_PLAYCANVAS.md, `volumetric-fog` (PlayCanvas src/extras/effects/volumetric-fog/). Keith: "keep going with
// volumetric fog". A post pass: each pixel's ray, from the eye to what the depth buffer says is there (or `maxDistance` for the sky), is marched through a fog whose density is
//      sigma(p) = density * exp(-max(0, h(p) - baseHeight) / falloff)        h the height (y, or z for a z-up page); falloff 0 is fog of one density everywhere
// lit by a directional light (towards `lightDir`, `lightColor`, scattered by the Henyey-Greenstein phase with anisotropy `g`: forward-scattering for g > 0, the glow round the
// sun) and an `ambient` colour, with single-scattering albedo `albedo`. Each step is ENERGY-CONSERVING (Hillaire 2015): over a step of optical depth tau the light added is
// T * albedo * source * (1 - e^-tau) and T falls by e^-tau. The source does not change along a ray, so the light added over the whole ray TELESCOPES to exactly
//      albedo * source * (1 - T_ray)        and the pixel becomes   scene * T_ray + albedo * source * (1 - T_ray)
// -- only the transmittance T_ray is a quadrature (and for fog of one density, exact). The steps are jittered by interleaved gradient noise (Jimenez 2014) per pixel, so too few
// steps band into noise, not into rings; `jitter: false` takes each step's midpoint (the gate's exact case).
//
//   FOG_DEFAULTS                                 every parameter, with its default
//   createFogGL(gl) -> { draw({ colorTex, depthTex, invViewProj, eye, width, height, params, zRange: "gl" }) }   a full-screen pass into the bound framebuffer; depthTex a
//                                                DEPTH_COMPONENT texture (NEAREST, no compare)
//   FOG_WGSL; createFogGPU(device, format) -> { encode(encoder, targetView, { colorView, depthView, invViewProj, eye, width, height, params, zRange: "zo" }) }   depthView a
//                                                depth32float texture made with TEXTURE_BINDING
//   fogCPU(params, { origin, dir, distance, color, px, py }) -> [r, g, b]   the same sum on the CPU (px, py the pixel in the backend's own coordinates -- WebGL2's
//                                                gl_FragCoord counts rows from the BOTTOM, WebGPU's position from the top -- for the jitter)
//   transmittanceExact(params, origin, dir, distance)                the closed form of T_ray, for a gate (height fog: an exponential's integral along a line)
// LIGHT SHAFTS (2026-11-22, Keith's "shadows inside the fog"): createFogGPU(device, format, { lighting }) with a render/clusteredLights.mjs createClusteredLightingGPU object
//   samples the sun's cascaded shadow at every step, so the sun's share of the light scattered there is cut where the sun is hidden: the fog behind a pillar, seen from the
//   side, is darker -- shafts. The light added over a step is then T * albedo * (phase * lightColor * visible + ambient) * (1 - e^-tau), summed step by step (it no longer
//   telescopes; with nothing hidden it is the same sum). The fog's lightDir should be the sun's (towards it). fogCPU(params, { ..., shadowOf(p) }) is the same march on the CPU.
// THE SHADOW GAPS CLOSED (2026-11-27, Keith's "close the shadow gaps"): (1) the shafts on WebGL2 too: createFogGL(gl, { lighting }) with a createClusteredLighting object;
//   (2) SPOT LIGHTS IN THE FOG -- searchlight beams: with `lighting`, every spot light (up to MAX_FOG_LIGHTS, in the lights' order; `fogLights` names others, [] none) adds its
//   in-scattering at every step -- its radiance there (range window, cone, cookie) times its own shadow times the phase toward it (clusteredLights' clInScatter) -- so its
//   cone shows in the haze and a pillar in the cone leaves a dark wedge. The light added over a step is T * albedo * (phase * lightColor * sunVisible + ambient + spots) *
//   (1 - e^-tau). fogCPU(params, { ..., shadowOf(p), localOf(p) }) is the march on the CPU (localOf(p) the spots' sum at p, per unit of scattering).
// Held by tools/ship/volumetricFog-selfcheck.mjs; the shafts and spots by tools/ship/softShadows-selfcheck.mjs.
"use strict";
import { clusteredWGSL, CLUSTERED_GLSL } from "./clusteredLights.mjs";

// POINT LIGHTS IN THE FOG (2026-11-28, Keith: "lets do 3, 4, 5 and 6" -- 3 the flight page's flashes and the buoy lamps glowing in the haze): `fogLights` may now be
//   "spots" (the default: the searchlight beams), "points", "all" (every light but the sun) or "none", besides a list of indices or a function (lights, eye) -> indices.
//   A frame may hold far more lights than the march can take (the flight page: up to 250 shots and flashes), so the named kinds are RANKED by what each could add at the
//   eye -- fogImportance: intensity x its brightest channel x range^2 / (range^2 + distance^2) -- and the first MAX_FOG_LIGHTS kept. The rest still light every surface
//   through the clusters; they only add no glow to the haze. Per frame, draw()/encode() take { fogLights } to override what the fog was made with.
export const MAX_FOG_LIGHTS = 16;
export const FOG_LIGHT_KINDS = Object.freeze(["spots", "points", "all", "none"]);
/** What a light could add to the haze, seen from `eye`: brighter and nearer first. Pure. */
export function fogImportance(l, eye) {
    const d2 = eye ? (l.position[0] - eye[0]) ** 2 + (l.position[1] - eye[1]) ** 2 + (l.position[2] - eye[2]) ** 2 : 0, r2 = (l.range || 1) ** 2;
    return l.intensity * Math.max(...l.color) * r2 / (r2 + d2);
}
/** The lights the fog marches, by index: `fogLights` as given (a list, a function, or a kind -- default "spots"), at most MAX_FOG_LIGHTS, the most important first. */
export function fogLightsOf(lights, fogLights = null, eye = null) {
    if (Array.isArray(fogLights)) return fogLights.slice(0, MAX_FOG_LIGHTS);
    if (typeof fogLights === "function") return [...fogLights(lights, eye)].slice(0, MAX_FOG_LIGHTS);
    const kind = fogLights ?? "spots";
    if (!FOG_LIGHT_KINDS.includes(kind)) throw new Error(`volumetricFog: fogLights is a list, a function, or one of ${FOG_LIGHT_KINDS.join(", ")} (got ${kind})`);
    const want = (l) => l.type !== "directional" && (kind === "all" || (kind === "spots" && l.type === "spot") || (kind === "points" && l.type === "point"));
    const idx = kind === "none" ? [] : lights.map((l, i) => (want(l) ? i : -1)).filter((i) => i >= 0);
    if (idx.length > MAX_FOG_LIGHTS) idx.sort((a, b) => fogImportance(lights[b], eye) - fogImportance(lights[a], eye) || a - b);
    return idx.slice(0, MAX_FOG_LIGHTS);
}

export const FOG_DEFAULTS = Object.freeze({ density: 0.08, falloff: 2.5, baseHeight: 0, up: "y", albedo: 0.9, ambient: [0.55, 0.62, 0.72], lightDir: [0.35, 0.8, 0.45], lightColor: [1.0, 0.92, 0.78], g: 0.6, maxDistance: 80, steps: 32, jitter: true });
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const phaseHG = (cos, g) => (1 - g * g) / (4 * Math.PI * Math.pow(1 + g * g - 2 * g * cos, 1.5));
/** Interleaved gradient noise at a pixel (Jimenez 2014), in [0, 1); the shaders compute the same in float32. */
export const ign = (x, y) => { const f = (v) => v - Math.floor(v); return f(52.9829189 * f(0.06711056 * x + 0.00583715 * y)); };
const with_ = (p) => { const q = { ...FOG_DEFAULTS, ...p }; return { ...q, L: norm(q.lightDir) }; };

/** The fog's source term (light per unit of scattering) for a ray going `dir`: phase-weighted light plus ambient (4 pi times the isotropic phase is 1, so ambient is as given). */
export function sourceOf(P, dir) { const c = dir[0] * P.L[0] + dir[1] * P.L[1] + dir[2] * P.L[2], ph = phaseHG(c, P.g) * 4 * Math.PI; return [0, 1, 2].map((i) => ph * P.lightColor[i] + P.ambient[i]); }
const sigmaAt = (P, h) => (P.falloff > 0 ? P.density * Math.exp(-Math.max(0, h - P.baseHeight) / P.falloff) : P.density);

/** The CPU twin of the shaders. `origin` the eye; `dir` unit; `distance` to the surface (clamped to maxDistance); `color` the scene's [r, g, b] in 0..1. */
export function fogCPU(params, { origin, dir, distance, color, px = 0, py = 0, shadowOf = null, localOf = null }) {
    const P = with_(params), d = Math.min(distance, P.maxDistance), n = P.steps, dt = d / n, j = P.jitter ? ign(px, py) : 0.5, k = P.up === "z" ? 2 : 1;
    if (shadowOf || localOf) {   // the shafts' march: the sun's share at each step times how much of the sun that step sees, plus the spots' light there
        const c = dir[0] * P.L[0] + dir[1] * P.L[1] + dir[2] * P.L[2], ph = phaseHG(c, P.g) * 4 * Math.PI; let T = 1; const acc = [0, 0, 0];
        for (let i = 0; i < n; i++) {
            const s = (i + j) * dt, a = Math.exp(-sigmaAt(P, origin[k] + dir[k] * s) * dt), p = [0, 1, 2].map((q) => origin[q] + dir[q] * s), vis = shadowOf ? shadowOf(p) : 1, loc = localOf ? localOf(p) : [0, 0, 0];
            for (let q = 0; q < 3; q++) acc[q] += T * (ph * P.lightColor[q] * vis + P.ambient[q] + loc[q]) * (1 - a); T *= a;
        }
        return [0, 1, 2].map((q) => color[q] * T + P.albedo * acc[q]);
    }
    let tau = 0;
    for (let i = 0; i < n; i++) { const s = (i + j) * dt, h = origin[k] + dir[k] * s; tau += sigmaAt(P, h) * dt; }
    const T = Math.exp(-tau), S = sourceOf(P, dir);
    return [0, 1, 2].map((i) => color[i] * T + P.albedo * S[i] * (1 - T));
}
/** T along a ray, in closed form. */
export function transmittanceExact(params, origin, dir, distance) {
    const P = with_(params), d = Math.min(distance, P.maxDistance), k = P.up === "z" ? 2 : 1, h0 = origin[k], v = dir[k];
    if (!(P.falloff > 0)) return Math.exp(-P.density * d);
    // the integral of sigma along s in [0, d], split where the height crosses baseHeight (constant below, exponential above)
    const seg = (a, b) => { if (b <= a) return 0; const ha = h0 + v * a, hb = h0 + v * b, mid = h0 + v * (a + b) / 2;
        if (mid <= P.baseHeight) return P.density * (b - a);
        if (Math.abs(v) < 1e-12) return sigmaAt(P, ha) * (b - a);
        return P.density * P.falloff / v * (Math.exp(-(ha - P.baseHeight) / P.falloff) - Math.exp(-(hb - P.baseHeight) / P.falloff)); };
    const sc = Math.abs(v) > 1e-12 ? (P.baseHeight - h0) / v : -1;
    return Math.exp(-(sc > 0 && sc < d ? seg(0, sc) + seg(sc, d) : seg(0, d)));
}

const UNIFORMS = ["uColor", "uDepth", "uInvViewProj", "uEye", "uFog", "uFog2", "uAmbient", "uLightDir", "uLightColor", "uSteps"];
export const FOG_VS_GLSL = `#version 300 es
out vec2 vNdc; void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)) * 2.0 - 1.0; vNdc = p; gl_Position = vec4(p, 0.0, 1.0); }`;
export const FOG_FS_GLSL = `#version 300 es
precision highp float;
in vec2 vNdc; out vec4 outColor;
uniform sampler2D uColor; uniform highp sampler2D uDepth; uniform mat4 uInvViewProj; uniform vec3 uEye;
uniform vec4 uFog;    // density, falloff, baseHeight, albedo
uniform vec4 uFog2;   // g, maxDistance, z-up (1) or y-up (0), jitter (1) or midpoints (0)
uniform vec3 uAmbient, uLightDir, uLightColor; uniform vec2 uSteps;   // steps, zo depth (1) or gl (0)
float ign(vec2 p) { return fract(52.9829189 * fract(0.06711056 * p.x + 0.00583715 * p.y)); }
float sigmaAt(float h) { return uFog.y > 0.0 ? uFog.x * exp(-max(0.0, h - uFog.z) / uFog.y) : uFog.x; }
void main() {
    ivec2 ip = ivec2(gl_FragCoord.xy); vec3 scene = texelFetch(uColor, ip, 0).rgb; float z = texelFetch(uDepth, ip, 0).r;
    float zn = uSteps.y > 0.5 ? z : z * 2.0 - 1.0;
    vec4 w = uInvViewProj * vec4(vNdc, zn, 1.0); vec3 p = w.xyz / w.w, toP = p - uEye;
    vec4 f = uInvViewProj * vec4(vNdc, 1.0, 1.0); vec3 dir = z >= 1.0 ? normalize(f.xyz / f.w - uEye) : normalize(toP);
    float d = z >= 1.0 ? uFog2.y : min(length(toP), uFog2.y);
    int n = int(uSteps.x); float dt = d / float(n), j = uFog2.w > 0.5 ? ign(gl_FragCoord.xy - 0.5) : 0.5, tau = 0.0;
    bool zUp = uFog2.z > 0.5; float h0 = zUp ? uEye.z : uEye.y, v = zUp ? dir.z : dir.y;
    for (int i = 0; i < 256; i++) { if (i >= n) break; tau += sigmaAt(h0 + v * (float(i) + j) * dt) * dt; }
    float T = exp(-tau), c = dot(dir, normalize(uLightDir)), g = uFog2.x, ph = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5);
    vec3 S = ph * uLightColor + uAmbient;
    outColor = vec4(scene * T + uFog.w * S * (1.0 - T), 1.0);
}`;

/** The WebGL2 fog with the sun's shadow and the spots at every step (render/clusteredLights.mjs's CLUSTERED_GLSL, bound by the lighting object from texture unit 2). */
export const FOG_SHAFTS_FS_GLSL = FOG_FS_GLSL.replace("precision highp float;", `precision highp float; precision highp int;
${CLUSTERED_GLSL}
uniform int uFogLights[${MAX_FOG_LIGHTS}]; uniform int uFogLightCount;`).replace(/    float T = exp\(-tau\)[\s\S]*?outColor = vec4\(scene \* T \+ uFog\.w \* S \* \(1\.0 - T\), 1\.0\);/, `    float c = dot(dir, normalize(uLightDir)), g = uFog2.x, ph = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5); vec3 sunC = ph * uLightColor;
    float T = 1.0; vec3 acc = vec3(0.0);
    for (int i = 0; i < 256; i++) { if (i >= n) break; float s = (float(i) + j) * dt; float a = exp(-sigmaAt(h0 + v * s) * dt); vec3 q = uEye + dir * s; vec3 loc = vec3(0.0);
        for (int k = 0; k < ${MAX_FOG_LIGHTS}; k++) { if (k >= uFogLightCount) break; loc += clInScatter(uFogLights[k], q, dir, g); }
        acc += T * (sunC * clSunShadowAt(q) + uAmbient + loc) * (1.0 - a); T *= a; }
    outColor = vec4(scene * T + uFog.w * acc, 1.0);`).replace("    for (int i = 0; i < 256; i++) { if (i >= n) break; tau += sigmaAt(h0 + v * (float(i) + j) * dt) * dt; }\n", "");   // the march below takes the transmittance
/** HALF RESOLUTION FOR WEBGL2 (2026-11-29, the Intel UHD 620's lighting cost: the WebGL2 beams' march 280 ms a frame): the march at one pixel in four -- the full-resolution
 *  pixel (2x, 2y), its depth and clip position -- writing (the light the fog adds, its transmittance) to an RGBA16F target; then FOG_UP_FS_GLSL puts it back, each pixel
 *  weighting its four nearest half-resolution texels by the bilinear weights times how near their distance along the ray is to its own (as the WGSL's fsUp). */
export function fogHalfGLSL(src) {
    const out = src.replace("ivec2 ip = ivec2(gl_FragCoord.xy);", "ivec2 dimsF = textureSize(uDepth, 0); ivec2 ip = min(ivec2(gl_FragCoord.xy) * 2, dimsF - 1); vec2 ndcH = (vec2(ip) + 0.5) / vec2(dimsF) * 2.0 - 1.0;")
        .replace("uInvViewProj * vec4(vNdc, zn, 1.0)", "uInvViewProj * vec4(ndcH, zn, 1.0)").replace("uInvViewProj * vec4(vNdc, 1.0, 1.0)", "uInvViewProj * vec4(ndcH, 1.0, 1.0)")
        .replace("ign(gl_FragCoord.xy - 0.5)", "ign(vec2(ip))")
        .replace("outColor = vec4(scene * T + uFog.w * S * (1.0 - T), 1.0);", "outColor = vec4(uFog.w * S * (1.0 - T), T);").replace("outColor = vec4(scene * T + uFog.w * acc, 1.0);", "outColor = vec4(uFog.w * acc, T);");
    if (out.includes("vNdc, zn") || !out.includes("ndcH, 1.0") || out.includes("scene * T +")) throw new Error("volumetricFog: the half-resolution GLSL did not take");
    return out;
}
export const FOG_UP_FS_GLSL = `#version 300 es
precision highp float;
in vec2 vNdc; out vec4 outColor;
uniform sampler2D uColor; uniform highp sampler2D uDepth; uniform highp sampler2D uHalf; uniform mat4 uInvViewProj; uniform vec3 uEye; uniform vec4 uFog2; uniform vec2 uSteps;
float distAt(ivec2 ip, vec2 dims) {
    float z = texelFetch(uDepth, ip, 0).r; if (z >= 1.0) return uFog2.y;
    float zn = uSteps.y > 0.5 ? z : z * 2.0 - 1.0; vec2 ndc = (vec2(ip) + 0.5) / dims * 2.0 - 1.0; vec4 w = uInvViewProj * vec4(ndc, zn, 1.0);
    return min(length(w.xyz / w.w - uEye), uFog2.y);
}
void main() {
    ivec2 ip = ivec2(gl_FragCoord.xy); ivec2 dimsI = textureSize(uDepth, 0); vec2 dims = vec2(dimsI); ivec2 hd = textureSize(uHalf, 0);
    vec3 scene = texelFetch(uColor, ip, 0).rgb; float d0 = distAt(ip, dims);
    vec2 lc = (vec2(ip) + 0.5) * 0.5 - 0.5; ivec2 b = ivec2(floor(lc)); vec2 f = lc - floor(lc);
    vec4 sum = vec4(0.0); float wsum = 0.0; vec4 near = vec4(0.0); float nearD = 1e30;
    for (int k = 0; k < 4; k++) {
        ivec2 o = ivec2(k & 1, k >> 1); ivec2 lp = clamp(b + o, ivec2(0), hd - 1); vec4 m = texelFetch(uHalf, lp, 0);
        float dd = abs(distAt(min(lp * 2, dimsI - 1), dims) - d0);
        float bw = (o.x == 1 ? f.x : 1.0 - f.x) * (o.y == 1 ? f.y : 1.0 - f.y), w = bw / (0.02 + dd / max(d0, 0.1));
        sum += m * w; wsum += w; if (dd < nearD) { nearD = dd; near = m; }
    }
    vec4 m = wsum > 1e-6 ? sum / wsum : near;
    outColor = vec4(scene * m.a + m.rgb, 1.0);
}`;
export function createFogGL(gl, { lighting = null, fogLights: fogLights0 = null, resolution: res0 = "full" } = {}) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error("volumetricFog: " + gl.getShaderInfoLog(o)); return o; };
    const link = (fs) => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, FOG_VS_GLSL)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("volumetricFog: " + gl.getProgramInfoLog(pr)); return pr; };
    const SRC = lighting ? FOG_SHAFTS_FS_GLSL : FOG_FS_GLSL, vao = gl.createVertexArray();
    const marchOf = (fs) => { const pr = link(fs); return { pr, U: Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(pr, n)])), uFL: gl.getUniformLocation(pr, "uFogLights"), uFLN: gl.getUniformLocation(pr, "uFogLightCount") }; };
    const full = marchOf(SRC); let half = null, up = null, halfTex = null, fbo = null, halfSize = "";
    // a half-resolution target needs a float colour attachment; without EXT_color_buffer_float the fog is drawn at full resolution, and says so (halfAvailable)
    const floatOk = !!gl.getExtension("EXT_color_buffer_float");
    const uniformsFor = (m, P, invViewProj, eye, zRange, fogLights) => {
        const U = m.U; gl.useProgram(m.pr);
        gl.uniformMatrix4fv(U.uInvViewProj, false, Float32Array.from(invViewProj)); gl.uniform3fv(U.uEye, Float32Array.from(eye));
        gl.uniform4f(U.uFog, P.density, P.falloff, P.baseHeight, P.albedo); gl.uniform4f(U.uFog2, P.g, P.maxDistance, P.up === "z" ? 1 : 0, P.jitter ? 1 : 0);
        gl.uniform3fv(U.uAmbient, Float32Array.from(P.ambient)); gl.uniform3fv(U.uLightDir, Float32Array.from(P.L)); gl.uniform3fv(U.uLightColor, Float32Array.from(P.lightColor));   // the phase in the shader is 4 pi times Henyey-Greenstein's (isotropic is 1), as sourceOf's
        gl.uniform2f(U.uSteps, P.steps, zRange === "zo" ? 1 : 0);
        if (lighting) { lighting.bind(m.pr, 2); const fl = fogLightsOf(lighting.lights, fogLights, eye), a = new Int32Array(MAX_FOG_LIGHTS); a.set(fl); gl.uniform1iv(m.uFL, a); gl.uniform1i(m.uFLN, fl.length); }
    };
    return {
        get halfAvailable() { return floatOk; },
        draw({ colorTex, depthTex, invViewProj, eye, params = {}, zRange = "gl", fogLights = fogLights0, resolution = res0 }) {
            const P = with_(params);
            if (!(P.steps >= 1 && P.steps <= 256)) throw new Error("volumetricFog: steps is 1 to 256");
            if (!FOG_RESOLUTIONS.includes(resolution)) throw new Error(`volumetricFog: resolution is ${FOG_RESOLUTIONS.join(" or ")}`);
            const textures = () => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, colorTex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, depthTex); };
            if (resolution === "full" || !floatOk) {
                uniformsFor(full, P, invViewProj, eye, zRange, fogLights); gl.bindVertexArray(vao); textures(); gl.uniform1i(full.U.uColor, 0); gl.uniform1i(full.U.uDepth, 1);
                gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); return "full";
            }
            if (!half) { half = marchOf(fogHalfGLSL(SRC)); const pr = link(FOG_UP_FS_GLSL); up = { pr, U: Object.fromEntries(["uColor", "uDepth", "uHalf", "uInvViewProj", "uEye", "uFog2", "uSteps"].map((n) => [n, gl.getUniformLocation(pr, n)])) }; fbo = gl.createFramebuffer(); }
            const vp = gl.getParameter(gl.VIEWPORT), prevFb = gl.getParameter(gl.FRAMEBUFFER_BINDING), hw = Math.ceil(vp[2] / 2), hh = Math.ceil(vp[3] / 2);
            if (halfSize !== `${hw}x${hh}`) {
                if (halfTex) gl.deleteTexture(halfTex); halfTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, halfTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, hw, hh);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, halfTex, 0); halfSize = `${hw}x${hh}`;
            }
            // the march, into the half target
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, hw, hh);
            uniformsFor(half, P, invViewProj, eye, zRange, fogLights); gl.bindVertexArray(vao); textures(); gl.uniform1i(half.U.uColor, 0); gl.uniform1i(half.U.uDepth, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
            // the upsample, to the target the page had bound
            gl.bindFramebuffer(gl.FRAMEBUFFER, prevFb); gl.viewport(vp[0], vp[1], vp[2], vp[3]);
            gl.useProgram(up.pr); textures(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, halfTex);
            gl.uniform1i(up.U.uColor, 0); gl.uniform1i(up.U.uDepth, 1); gl.uniform1i(up.U.uHalf, 2); gl.uniformMatrix4fv(up.U.uInvViewProj, false, Float32Array.from(invViewProj)); gl.uniform3fv(up.U.uEye, Float32Array.from(eye));
            gl.uniform4f(up.U.uFog2, P.g, P.maxDistance, P.up === "z" ? 1 : 0, P.jitter ? 1 : 0); gl.uniform2f(up.U.uSteps, P.steps, zRange === "zo" ? 1 : 0);
            gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); return "half";
        },
        destroy() { gl.deleteProgram(full.pr); if (half) { gl.deleteProgram(half.pr); gl.deleteProgram(up.pr); gl.deleteFramebuffer(fbo); } if (halfTex) gl.deleteTexture(halfTex); gl.deleteVertexArray(vao); },
    };
}

export const FOG_WGSL = fogWGSL();
/** The fog's WGSL; `shafts` adds the sun's shadow (render/clusteredLights.mjs's bindings at group 1) at every step. */
export function fogWGSL({ shafts = false } = {}) { return `${shafts ? `${clusteredWGSL({ group: 1 })}
fn fogSun(p: vec3f) -> f32 {
    _ = arrayLength(&clCells); _ = clCookieSampler; _ = textureDimensions(clCookies);   // unread here but bound: the auto layout keeps every binding of the group
    return clSunShadowAt(p);
}
fn fogSpots(p: vec3f, dir: vec3f, g: f32) -> vec3f {
    var loc = vec3f(0.0);
    for (var k = 0; k < i32(U.steps.z); k++) { loc += clInScatter(u32(U.fogLights[k >> 2][k & 3]), p, dir, g); }
    return loc;
}` : ""}
struct FU { invViewProj: mat4x4f, eye: vec4f, fog: vec4f, fog2: vec4f, ambient: vec4f, lightDir: vec4f, lightColor: vec4f, steps: vec4f, fogLights: array<vec4f, ${MAX_FOG_LIGHTS / 4}> };   // steps = (steps, zo, fog light count, 0); then the fog lights' indices
@group(0) @binding(0) var<uniform> U: FU;
@group(0) @binding(1) var colorTex: texture_2d<f32>;
@group(0) @binding(2) var depthTex: texture_depth_2d;
struct VO { @builtin(position) pos: vec4f, @location(0) ndc: vec2f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> VO { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)) * 2.0 - 1.0; var o: VO; o.pos = vec4f(p, 0.0, 1.0); o.ndc = p; return o; }
fn ign(p: vec2f) -> f32 { return fract(52.9829189 * fract(0.06711056 * p.x + 0.00583715 * p.y)); }
fn sigmaAt(h: f32) -> f32 { if (U.fog.y > 0.0) { return U.fog.x * exp(-max(0.0, h - U.fog.z) / U.fog.y); } return U.fog.x; }
// THE MARCH, for a pixel at clip position ndc with depth z (pix: its framebuffer position, for the jitter): (the light the fog adds, its transmittance)
fn fogMarch(ndc: vec2f, z: f32, pix: vec2f) -> vec4f {
    let zn = select(z * 2.0 - 1.0, z, U.steps.y > 0.5);
    let w = U.invViewProj * vec4f(ndc, zn, 1.0); let p = w.xyz / w.w; let toP = p - U.eye.xyz;
    let f = U.invViewProj * vec4f(ndc, 1.0, 1.0); let sky = z >= 1.0;
    let dir = select(normalize(toP), normalize(f.xyz / f.w - U.eye.xyz), sky);
    let d = select(min(length(toP), U.fog2.y), U.fog2.y, sky);
    let n = i32(U.steps.x); let dt = d / f32(n); let j = select(0.5, ign(pix - 0.5), U.fog2.w > 0.5);
    let zUp = U.fog2.z > 0.5; let h0 = select(U.eye.y, U.eye.z, zUp); let vv = select(dir.y, dir.z, zUp);
${shafts ? `    let c = dot(dir, U.lightDir.xyz); let g = U.fog2.x; let ph = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5); let sunC = ph * U.lightColor.rgb;
    var T = 1.0; var acc = vec3f(0.0);
    for (var i = 0; i < n; i++) { let s = (f32(i) + j) * dt; let a = exp(-sigmaAt(h0 + vv * s) * dt); let q = U.eye.xyz + dir * s; acc += T * (sunC * fogSun(q) + U.ambient.rgb + fogSpots(q, dir, g)) * (1.0 - a); T *= a; }
    return vec4f(U.fog.w * acc, T);` : `    var tau = 0.0;
    for (var i = 0; i < n; i++) { tau += sigmaAt(h0 + vv * (f32(i) + j) * dt) * dt; }
    let T = exp(-tau); let c = dot(dir, U.lightDir.xyz); let g = U.fog2.x; let ph = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5);
    let S = ph * U.lightColor.rgb + U.ambient.rgb;
    return vec4f(U.fog.w * S * (1.0 - T), T);`}
}
@fragment fn fs(v: VO) -> @location(0) vec4f {
    let ip = vec2i(v.pos.xy); let scene = textureLoad(colorTex, ip, 0).rgb; let m = fogMarch(v.ndc, textureLoad(depthTex, ip, 0), v.pos.xy);
    return vec4f(scene * m.a + m.rgb, 1.0);
}
// HALF RESOLUTION (2026-11-28, the GTX 1080's lighting cost: the beams' march 31 ms a frame at 1920 x 1080): fsHalf marches one pixel in four -- at the full-resolution
// pixel (2x, 2y), its depth and its clip position -- into an rgba16float target; fsUp puts it back at full resolution, each pixel weighting its four nearest half-resolution
// texels by the bilinear weights times how near THEIR distance along the ray is to its own (a depth-aware upsample: the fog of a far wall does not bleed onto a near pillar)
fn fogNdcOf(ip: vec2i, dims: vec2f) -> vec2f { return vec2f((f32(ip.x) + 0.5) / dims.x * 2.0 - 1.0, 1.0 - (f32(ip.y) + 0.5) / dims.y * 2.0); }
fn fogFull(lp: vec2i) -> vec2i { return min(lp * 2, vec2i(textureDimensions(depthTex)) - 1); }
@fragment fn fsHalf(v: VO) -> @location(0) vec4f {
    let ip = fogFull(vec2i(v.pos.xy)); let dims = vec2f(textureDimensions(depthTex));
    return fogMarch(fogNdcOf(ip, dims), textureLoad(depthTex, ip, 0), vec2f(ip) + 0.5);
}
@group(0) @binding(3) var halfTex: texture_2d<f32>;
fn fogDist(ip: vec2i, dims: vec2f) -> f32 {
    let z = textureLoad(depthTex, ip, 0); if (z >= 1.0) { return U.fog2.y; }
    let zn = select(z * 2.0 - 1.0, z, U.steps.y > 0.5); let w = U.invViewProj * vec4f(fogNdcOf(ip, dims), zn, 1.0);
    return min(length(w.xyz / w.w - U.eye.xyz), U.fog2.y);
}
@fragment fn fsUp(v: VO) -> @location(0) vec4f {
    let ip = vec2i(v.pos.xy); let dims = vec2f(textureDimensions(depthTex)); let hd = vec2i(textureDimensions(halfTex));
    let scene = textureLoad(colorTex, ip, 0).rgb; let d0 = fogDist(ip, dims);
    let lc = (vec2f(ip) + 0.5) * 0.5 - 0.5; let b = vec2i(floor(lc)); let f = lc - floor(lc);
    var sum = vec4f(0.0); var wsum = 0.0; var near = vec4f(0.0); var nearD = 1e30;
    for (var k = 0; k < 4; k++) {
        let o = vec2i(k & 1, k >> 1); let lp = clamp(b + o, vec2i(0), hd - 1); let m = textureLoad(halfTex, lp, 0);
        let dd = abs(fogDist(fogFull(lp), dims) - d0);
        let bw = select(1.0 - f.x, f.x, o.x == 1) * select(1.0 - f.y, f.y, o.y == 1);
        let w = bw / (0.02 + dd / max(d0, 0.1));
        sum += m * w; wsum += w; if (dd < nearD) { nearD = dd; near = m; }
    }
    var m = near; if (wsum > 1e-6) { m = sum / wsum; }
    return vec4f(scene * m.a + m.rgb, 1.0);
}`; }

export const FOG_RESOLUTIONS = Object.freeze(["full", "half"]);
/** The WebGPU fog. `resolution` "half" (2026-11-28) marches one pixel in four and puts it back with a depth-aware upsample (fsHalf, fsUp): a quarter of the march, two passes
 *  (timed "fog" and "fog upsample"); encode then needs `size` [w, h], the target's. "full" (the default) is the one pass it always was. */
export function createFogGPU(device, format, { lighting = null, fogLights: fogLights0 = null, resolution: res0 = "full" } = {}) {
    const BU = globalThis.GPUBufferUsage, TU = globalThis.GPUTextureUsage, mod = device.createShaderModule({ code: lighting ? fogWGSL({ shafts: true }) : FOG_WGSL }), ubuf = device.createBuffer({ size: 176 + 4 * MAX_FOG_LIGHTS, usage: BU.UNIFORM | BU.COPY_DST });
    const pipeOf = (entryPoint, fmt) => device.createRenderPipeline({ layout: "auto", vertex: { module: mod, entryPoint: "vs" }, fragment: { module: mod, entryPoint, targets: [{ format: fmt }] }, primitive: { topology: "triangle-list" } });
    const pipe = pipeOf("fs", format); let half = null, halfTex = null, halfSize = "";
    return {
        encode(enc, target, { colorView, depthView, invViewProj, eye, params = {}, zRange = "zo", timer = null, fogLights = fogLights0, resolution = res0, size = null }) {   // timer: render/gpuTimer.mjs's, the pass under "fog"
            if (!FOG_RESOLUTIONS.includes(resolution)) throw new Error(`volumetricFog: resolution is ${FOG_RESOLUTIONS.join(" or ")}`);
            const P = with_(params), u = new Float32Array(44 + MAX_FOG_LIGHTS), fl = lighting ? fogLightsOf(lighting.lights, fogLights, eye) : [];
            u.set(invViewProj, 0); u.set([...eye, 0], 16); u.set([P.density, P.falloff, P.baseHeight, P.albedo], 20); u.set([P.g, P.maxDistance, P.up === "z" ? 1 : 0, P.jitter ? 1 : 0], 24);
            u.set([...P.ambient, 0], 28); u.set([...P.L, 0], 32); u.set([...P.lightColor, 0], 36); u.set([P.steps, zRange === "zo" ? 1 : 0, fl.length, 0], 40); u.set(fl, 44);
            device.queue.writeBuffer(ubuf, 0, u);
            if (resolution === "full") {
                const bg = device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: ubuf } }, { binding: 1, resource: colorView }, { binding: 2, resource: depthView }] });
                const pass = enc.beginRenderPass({ colorAttachments: [{ view: target, loadOp: "clear", clearValue: [0, 0, 0, 1], storeOp: "store" }], ...(timer ? { timestampWrites: timer.writes("fog") } : {}) });
                pass.setPipeline(pipe); pass.setBindGroup(0, bg); if (lighting) pass.setBindGroup(1, lighting.bindGroupFor(pipe, 1)); pass.draw(3); pass.end();
                return;
            }
            if (!size || !(size[0] >= 1 && size[1] >= 1)) throw new Error("volumetricFog: the half-resolution fog needs size [w, h], the target's");
            if (!half) half = { march: pipeOf("fsHalf", "rgba16float"), up: pipeOf("fsUp", format) };
            const hw = Math.ceil(size[0] / 2), hh = Math.ceil(size[1] / 2);
            if (halfSize !== `${hw}x${hh}`) { if (halfTex) halfTex.destroy(); halfTex = device.createTexture({ size: [hw, hh], format: "rgba16float", usage: TU.RENDER_ATTACHMENT | TU.TEXTURE_BINDING }); halfSize = `${hw}x${hh}`; }
            const g0 = device.createBindGroup({ layout: half.march.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: ubuf } }, { binding: 2, resource: depthView }] });
            const p1 = enc.beginRenderPass({ colorAttachments: [{ view: halfTex.createView(), loadOp: "clear", clearValue: [0, 0, 0, 1], storeOp: "store" }], ...(timer ? { timestampWrites: timer.writes("fog") } : {}) });
            p1.setPipeline(half.march); p1.setBindGroup(0, g0); if (lighting) p1.setBindGroup(1, lighting.bindGroupFor(half.march, 1)); p1.draw(3); p1.end();
            const g1 = device.createBindGroup({ layout: half.up.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: ubuf } }, { binding: 1, resource: colorView }, { binding: 2, resource: depthView }, { binding: 3, resource: halfTex.createView() }] });
            const p2 = enc.beginRenderPass({ colorAttachments: [{ view: target, loadOp: "clear", clearValue: [0, 0, 0, 1], storeOp: "store" }], ...(timer ? { timestampWrites: timer.writes("fog upsample") } : {}) });
            p2.setPipeline(half.up); p2.setBindGroup(0, g1); p2.draw(3); p2.end();
        },
        destroy() { ubuf.destroy(); if (halfTex) halfTex.destroy(); },
    };
}
