// FILE: render/bloomPass.js
// VERSION: v1
//
// Real bloom post-process. Pipeline:
//   1) Render scene into sceneFBO (RGBA16F when EXT_color_buffer_half_float is present, RGBA8 otherwise;
//      full res, with depth buffer). v4288 -- THIS LINE SAID RGBA8 UNTIL NOW, and had done since Round
//      136 promoted the target to half-float so emissive surfaces could exceed 1.0. The file's own
//      overview contradicted its own code, which is the second-declaration defect this tree keeps
//      finding: a fact written down twice, with nothing reading the second copy.
//   2) Brightness extract → brightFBO (half res), keep only pixels
//      with luminance > threshold
//   3) Horizontal blur → blurFBO_H (half res, 9-tap Gaussian)
//   4) Vertical blur   → blurFBO_V (half res, 9-tap Gaussian)
//   5) Composite scene + blur to default framebuffer with intensity
//
// Threshold ~0.85 means only saturated emissive surfaces bloom — the
// sun disc, lava, memory blocks, queen marker pulses. Diffuse-lit
// terrain stays clean.

import { FRAGMENT_GLSL as ZOOM_BLUR_FS } from "./zoomBlur.mjs";   // v4895 -- the zoom blur's generated GLSL, graded by tools/ship/zoomBlur-selfcheck.mjs and wired by zoomBlurWiring-selfcheck

const PASSTHROUGH_VS = `#version 300 es
layout(location=0) in vec2 aPos;
out vec2 vUV;
void main() {
    vUV = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// v4895 -- the zoom pass's vertex shader is the passthrough one with the varying NAMED the way zoomBlur.mjs's fragment shader reads it (vUv, not vUV). The march is in this pass's own uv space,
// which here is GL's (v = 0 at the bottom, like uSunPosUV), so the centre knob is given in that space too.
const ZOOM_BLUR_VS = PASSTHROUGH_VS.replace(/vUV/g, "vUv");

const BRIGHT_FS = `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uScene;
uniform float uThreshold;
void main() {
    vec3 c = texture(uScene, vUV).rgb;
    float lum = dot(c, vec3(0.299, 0.587, 0.114));
    // Soft threshold so the bloom edge isn't sharp
    float w = smoothstep(uThreshold, uThreshold + 0.15, lum);
    outColor = vec4(c * w, 1.0);
}`;

const BLUR_FS = `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uTex;
uniform vec2 uTexel;       // pixel size in UV
uniform vec2 uDir;         // (1,0) horizontal, (0,1) vertical
// v4212 -- (u0,v0,u1,v1) of the region this fragment's EYE owns. (0,0,1,1) on a monitor, which makes every
// clamp below the identity and leaves the desktop path bit-for-bit what it was.
uniform vec4 uEyeRect;

const float W0 = 0.227027;
const float W1 = 0.194594;
const float W2 = 0.121622;
const float W3 = 0.054054;
const float W4 = 0.016216;

// *** v4212 -- IN STEREO THE SEAM IS THE MIDDLE OF THE TEXTURE, NOT ITS EDGE. *** An XRWebGLLayer hands both
// eyes ONE framebuffer with two viewports side by side, so this 9-tap kernel at the left eye's inner border
// reaches 4 texels -- 8 full-resolution pixels, since the blur runs at half res -- straight into the right
// eye. A bright window on one side then glows on the other side's inner border, where there is no light.
// GL_CLAMP_TO_EDGE does not help: it guards the edge of the TEXTURE, and this boundary is interior.
// SCISSORING DOES NOT HELP EITHER -- a scissor restricts WRITES, and this is a READ.
// The tap is clamped into the eye's own rect, inset by half a texel so it lands on the last texel CENTRE
// rather than on the boundary between two texels, where linear filtering would coin-flip into the neighbour.
vec3 tapClamped(vec2 uv) {
    vec2 h = uTexel * 0.5;
    return texture(uTex, clamp(uv, uEyeRect.xy + h, uEyeRect.zw - h)).rgb;
}

void main() {
    vec2 step = uTexel * uDir;
    vec3 sum = tapClamped(vUV) * W0;
    sum += tapClamped(vUV + step * 1.0) * W1;
    sum += tapClamped(vUV - step * 1.0) * W1;
    sum += tapClamped(vUV + step * 2.0) * W2;
    sum += tapClamped(vUV - step * 2.0) * W2;
    sum += tapClamped(vUV + step * 3.0) * W3;
    sum += tapClamped(vUV - step * 3.0) * W3;
    sum += tapClamped(vUV + step * 4.0) * W4;
    sum += tapClamped(vUV - step * 4.0) * W4;
    outColor = vec4(sum, 1.0);
}`;

// Round 52 — SSAO, the shading in corners. Half-res, from depth alone. 8 rotated samples within a
// disc around the pixel, uRadius of the world wide. What shades a surface is what stands OUT of it:
// each sample's height over the pixel's own plane, by its distance. (Until 2026-12-24 any nearer
// neighbor did, and a floor is always nearer below than above: seen at an angle it shaded itself, in
// stripes; and the disc was under a pixel wide, so a corner got next to nothing.) Output: how open the
// pixel is (1 = open, 0 = closed in) and 1 / its distance, by which the composite blurs it.
const SSAO_FS = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUV;
out vec4 outColor;

uniform sampler2D uSceneDepth;
uniform vec2 uViewport;       // half-res pixel size (W/2, H/2)
uniform float uRadius;        // world units: how far off a neighbor still shades
uniform float uBias;          // world units a neighbor has to stand out before it does
uniform vec4 uToView;         // uv * xy + zw: where the ray through a pixel is, one unit deep
uniform vec2 uToInvZ;         // depth * x + y: 1 / distance
uniform vec4 uEyeRect;        // (u0,v0,u1,v1) of this eye: past it lies the other eye's picture

const float REACH = 0.3;      // of the picture's height, the widest disc: nearer than some five units it covers less than uRadius

vec3 at(ivec2 t, vec2 size) {      // the point of the world behind a depth texel, from the eye; z = 0 for the sky
    float d = texelFetch(uSceneDepth, t, 0).r;
    return d >= 0.999 ? vec3(0.0) : vec3((vec2(t) + 0.5) / size * uToView.xy + uToView.zw, 1.0) / (d * uToInvZ.x + uToInvZ.y);
}

void main() {
    vec2 size = vec2(textureSize(uSceneDepth, 0));
    ivec2 first = ivec2(uEyeRect.xy * size), last = ivec2(uEyeRect.zw * size) - 1;
    ivec2 c = ivec2(floor(vUV * size - 0.25));      // a half-res pixel's middle is the corner of four texels: always the same one of them
    vec3 P = at(c, size);
    outColor = vec4(1.0, 0.0, 0.0, 1.0);
    if (P.z == 0.0) return;

    // The plane of the surface. Depth is linear in 1 / distance, and that is linear across a plane on the screen, so one step to each side
    // tells it; of the two sides the one that bends less, or an edge would tilt it.
    float iz = 1.0 / P.z;
    vec4 n4 = vec4(at(max(c - ivec2(1, 0), first), size).z, at(min(c + ivec2(1, 0), last), size).z, at(max(c - ivec2(0, 1), first), size).z, at(min(c + ivec2(0, 1), last), size).z);
    vec4 g4 = vec4(1.0, -1.0, 1.0, -1.0) * (iz - 1.0 / max(n4, 1e-6));
    vec2 g = vec2(abs(g4.x) < abs(g4.y) ? g4.x : g4.y, abs(g4.z) < abs(g4.w) ? g4.z : g4.w) * size / uToView.xy;
    vec3 N = normalize(vec3(g, iz - dot(g, P.xy * iz)));      // into the surface, away from the eye

    float reach = min(uRadius * iz / uToView.y, REACH) * uViewport.y;      // in half-res pixels
    // Each pixel of a 4x4 tile turns the disc another way and stretches it another bit; the composite takes the mean of a whole tile.
    ivec2 k = ivec2(gl_FragCoord.xy) & 3;
    float turn = float(k.x + k.y * 4), bit = fract(turn * 0.4375 + 0.03125), occ = 0.0;
    for (int i = 0; i < 8; i++) {
        float r = (float(i) + bit) / 8.0, a = turn * 0.39269908 + float(i) * 2.3999632;
        ivec2 t = c + ivec2(floor(vec2(cos(a), sin(a)) * r * reach * size / uViewport + 0.5));
        if (t == c || any(lessThan(t, first)) || any(greaterThan(t, last))) continue;
        vec3 v = at(t, size) - P;
        float vv = dot(v, v), up = -dot(v, N) - uBias, near = max(1.0 - vv / (uRadius * uRadius), 0.0);
        if (v.z > -P.z) occ += near * near * max(up, 0.0) / sqrt(vv + 1e-6);
    }
    // Over 8 for the mean, times 3: the ground at the foot of a wall, half of whose sky is gone, comes out half open. It ends softly where the disc gets too small to see and where the depth buffer's own sky begins.
    outColor = vec4(1.0 - clamp(occ * 0.375, 0.0, 1.0) * smoothstep(1.0, 3.0, reach) * smoothstep(0.011, 0.018, iz), iz, 0.0, 1.0);
}`;

// Round 54 — volumetric god rays / crepuscular rays / light shafts.
// Classic Mitchell-style screen-space radial blur. Each fragment marches
// toward the sun's screen position; samples that are bright AND at the
// far plane (sky / sun disc) contribute, terrain silhouettes occlude.
// Half-res. Output is pure radial brightness — added on top of the
// scene in the composite step.
const GODRAYS_FS = `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;

uniform sampler2D uScene;
uniform sampler2D uSceneDepth;
uniform vec2 uSunPosUV;       // sun's NDC mapped to UV (0..1)
uniform float uVisibility;    // 0..1 — fade when sun is below horizon / far off-screen
uniform float uIntensity;     // overall multiplier
uniform float uThreshold;     // luminance gate; bright sky and sun pass

const int N_SAMPLES = 48;
const float DECAY = 0.965;
const float DENSITY = 0.9;

void main() {
    if (uVisibility < 0.001) { outColor = vec4(0.0); return; }
    vec2 deltaUV = (vUV - uSunPosUV) * (DENSITY / float(N_SAMPLES));
    vec2 uv = vUV;
    vec3 col = vec3(0.0);
    float illum = 1.0;
    for (int i = 0; i < N_SAMPLES; i++) {
        uv -= deltaUV;
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break;
        float d = texture(uSceneDepth, uv).r;
        if (d >= 0.999) {
            // Sky / far. Add bright color, gated by luminance threshold.
            vec3 c = texture(uScene, uv).rgb;
            float lum = max(c.r, max(c.g, c.b));
            if (lum > uThreshold) {
                col += c * illum * (lum - uThreshold);
            }
        }
        illum *= DECAY;
    }
    col *= uIntensity * uVisibility / float(N_SAMPLES);
    outColor = vec4(col, 1.0);
}`;

const COMPOSITE_FS = `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform sampler2D uSceneDepth;
uniform sampler2D uSSAO;
uniform sampler2D uGodRays;          // round 54
uniform float uBloomIntensity;
uniform float uVignetteStrength;
uniform vec4  uEyeRect;   // v4212 -- (u0,v0,u1,v1) of this eye; (0,0,1,1) on a monitor
uniform float uExposure;
uniform float uOutlineStrength;
uniform vec3  uOutlineColor;
uniform vec2  uTexelSize;
uniform float uSSAOStrength;
uniform float uGodRayStrength;       // round 54
uniform vec4  uTintAway;             // simulation/pictureTint.mjs: how much red, green and blue is taken away, and how far toward gray. Zero = no tint

// Round 13 — heat distortion uniforms
uniform int   uHeatCount;            // 0..8
uniform vec2  uHeatSourcesUV[8];     // screen-space UV [0..1]
uniform float uHeatRadii[8];         // UV-space falloff radius
uniform float uHeatStrength[8];      // 0..1 intensity per source
uniform float uHeatTime;             // wall-clock seconds for noise

// Round 48 — ACES filmic tone map.
vec3 aces(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

// Round 49 — linearize a non-linear depth sample.
float linearizeDepth(float z) {
    float n = 0.1, f = 500.0;
    float ndc = z * 2.0 - 1.0;
    return (2.0 * n * f) / (f + n - ndc * (f - n));
}

// 2027-01-01 -- uv, kept 'inset' inside this eye where the other eye's picture begins. An edge that is the target's own is left alone (the sampler clamps
// there), so on a monitor this gives uv back bit for bit.
vec2 inEye(vec2 uv, vec2 inset) {
    return clamp(uv, mix(vec2(-9.0), uEyeRect.xy + inset, greaterThan(uEyeRect.xy, vec2(0.0))), mix(vec2(9.0), uEyeRect.zw - inset, lessThan(uEyeRect.zw, vec2(1.0))));
}

void main() {
    // Round 13 — accumulate heat distortion strength at this pixel
    // by summing falloffs from each active heat source. Strength
    // peaks at the source center, falls off smoothly to zero past
    // the radius.
    vec2 sampleUV = vUV;
    if (uHeatCount > 0) {
        float heat = 0.0;
        for (int i = 0; i < 8; i++) {
            if (i >= uHeatCount) break;
            vec2 d = vUV - uHeatSourcesUV[i];
            // Squash Y less than X — heat rises, so the visible plume
            // is taller than wide.
            d.y *= 0.5;
            float r = max(uHeatRadii[i], 1e-4);
            float dist = length(d) / r;
            // Smooth falloff; bias toward area ABOVE the source so
            // distortion appears mostly above (rising heat, not below).
            float verticalBias = smoothstep(0.5, -0.5, (vUV.y - uHeatSourcesUV[i].y) / r);
            heat += uHeatStrength[i] * verticalBias * (1.0 - smoothstep(0.0, 1.0, dist));
        }
        heat = clamp(heat, 0.0, 1.5);
        if (heat > 0.001) {
            // Animated noise UV offset. Two octaves of sin give a
            // shimmering wave that's stable to look at but never
            // periodic-looking.
            float t = uHeatTime;
            vec2 offset = vec2(
                sin(vUV.x * 70.0 + vUV.y * 30.0 + t * 3.5) +
                sin(vUV.x * 35.0 + vUV.y * 95.0 - t * 2.7) * 0.6,
                cos(vUV.y * 80.0 + vUV.x * 25.0 + t * 4.1) +
                cos(vUV.x * 45.0 + vUV.y * 50.0 - t * 3.3) * 0.6
            );
            sampleUV = vUV + offset * 0.0035 * heat;
        }
    }

    sampleUV = inEye(sampleUV, uTexelSize * 0.5);
    vec3 scene = texture(uScene, sampleUV).rgb;
    vec3 bloom = texture(uBloom, inEye(sampleUV, 0.5 / vec2(textureSize(uBloom, 0)))).rgb;
    vec3 col = (scene + bloom * uBloomIntensity) * uExposure;

    // Round 54 — god rays.
    if (uGodRayStrength > 0.0) {
        vec3 gr = texture(uGodRays, sampleUV).rgb;
        col += gr * uGodRayStrength;
    }

    // Round 52 — SSAO multiplier.
    if (uSSAOStrength > 0.0) {
        // the mean of 4x4 of its pixels, a whole tile of its turns: four taps, each on the corner of four pixels, and none from another distance (what stands before a corner is not in it)
        vec2 half2 = vec2(textureSize(uSSAO, 0)), m = floor(sampleUV * half2 - 0.5);
        float own = texelFetch(uSSAO, ivec2(sampleUV * half2), 0).g, sum = 0.0, all = 0.0;      // 1 / distance here, 0 in the sky
        for (int i = 0; i < 4 && own > 0.0; i++) {
            vec2 tap = texture(uSSAO, inEye((m + vec2(i & 1, i >> 1) * 2.0) / half2, 0.5 / half2)).rg;
            float w = max(1.0 - 6.0 * abs(tap.g / own - 1.0), 0.001);
            sum += w * tap.r; all += w;
        }
        if (own > 0.0) col *= mix(1.0, sum / all, uSSAOStrength);
    }

    // Round 49 — Sobel on linearized depth.
    if (uOutlineStrength > 0.001) {
        // In a headset a pixel on the border of the eye takes the line of its neighbour, whose 3x3 is all in this eye. Holding the samples themselves would put
        // the pixel in its own neighbour's place, and a wall seen at a slant would look bent there: a line again, as the sampler draws one at a monitor's border.
        vec2 mid = uEyeRect == vec4(0.0, 0.0, 1.0, 1.0) ? vUV : clamp(vUV, uEyeRect.xy + uTexelSize * 1.5, uEyeRect.zw - uTexelSize * 1.5);
        float dC = texture(uSceneDepth, mid).r;
        if (dC < 0.999) {
            float lC = linearizeDepth(dC);
            float dTL = texture(uSceneDepth, mid + vec2(-uTexelSize.x, -uTexelSize.y)).r;
            float dT  = texture(uSceneDepth, mid + vec2( 0.0,         -uTexelSize.y)).r;
            float dTR = texture(uSceneDepth, mid + vec2( uTexelSize.x, -uTexelSize.y)).r;
            float dL  = texture(uSceneDepth, mid + vec2(-uTexelSize.x,  0.0       )).r;
            float dR  = texture(uSceneDepth, mid + vec2( uTexelSize.x,  0.0       )).r;
            float dBL = texture(uSceneDepth, mid + vec2(-uTexelSize.x,  uTexelSize.y)).r;
            float dB  = texture(uSceneDepth, mid + vec2( 0.0,          uTexelSize.y)).r;
            float dBR = texture(uSceneDepth, mid + vec2( uTexelSize.x,  uTexelSize.y)).r;
            float lTL = linearizeDepth(dTL), lT = linearizeDepth(dT), lTR = linearizeDepth(dTR), lL = linearizeDepth(dL);
            float lR = linearizeDepth(dR), lBL = linearizeDepth(dBL), lB = linearizeDepth(dB), lBR = linearizeDepth(dBR);
            // Sobel kernels
            float gx = -lTL - 2.0 * lL - lBL + lTR + 2.0 * lR + lBR;
            float gy = -lTL - 2.0 * lT - lTR + lBL + 2.0 * lB + lBR;
            float grad = length(vec2(gx, gy));
            // A flat floor seen at a low angle has a steep depth gradient and no edge in it, and was painted over as
            // if it were all outline. Depth as stored is a straight line across any flat surface, so how far the
            // pixel lies off the line between opposite neighbours is 0 there; at a real step it is the step.
            float bend = max(max(abs(dL + dR - 2.0 * dC), abs(dT + dB - 2.0 * dC)), max(abs(dTL + dBR - 2.0 * dC), abs(dTR + dBL - 2.0 * dC)));
            grad = min(grad, 4.0 * bend * lC * lC * 10.0);   // stored depth back to world units at this distance (near plane 0.1)
            // Threshold scaled by depth so distant outlines don't drown
            // the screen; curve = 1.5% of linear-depth range.
            float threshold = lC * 0.015 + 0.04;
            float edge = smoothstep(threshold, threshold * 2.0, grad);
            // Grass (render/vegetation.js writes 0 into the picture's unused alpha): a line round every blade turns a meadow
            // into black sticks. The step in depth shows on both sides of a blade, so the ground next to it counts too.
            if (edge > 0.0) {
                ivec2 size = textureSize(uScene, 0), top = size - 1, at = ivec2(mid * vec2(size));
                float keep = 1.0;
                for (int i = 0; i < 9; i++) keep = min(keep, texelFetch(uScene, clamp(at + ivec2(i % 3, i / 3) - 1, ivec2(0), top), 0).a);
                if (keep < 0.02) edge = 0.0;
            }
            // Outline color blends OVER scene; never makes pixels
            // brighter than they should be.
            col = mix(col, uOutlineColor, edge * uOutlineStrength);
        }
    }

    // Tone map after outline — outline color itself stays clamped.
    col = aces(col);

    // Vignette
    // *** v4212 -- vUV MINUS 0.5 IS THE CENTRE OF THE TARGET, AND IN STEREO THE CENTRE OF THE TARGET IS THE
    // BRIDGE OF YOUR NOSE. *** Two eyes side by side put UV 0.5 exactly on the seam, so each eye came out
    // brightest at its inner edge and darkest at its outer one -- measured at 0.25 in UV from each eye's real
    // centre, a quarter of the framebuffer's width. Normalising within the eye's own rect fixes it and, for
    // the full-frame rect a monitor passes, REDUCES ALGEBRAICALLY TO THE OLD LINE: (vUV - 0.5) / 1.0.
    vec2 eyeCentre = (uEyeRect.xy + uEyeRect.zw) * 0.5;
    vec2 eyeSize   = max(uEyeRect.zw - uEyeRect.xy, vec2(1e-6));
    vec2 ctr = (vUV - eyeCentre) / eyeSize;
    float dist2 = dot(ctr, ctr);
    float vig = 1.0 - uVignetteStrength * smoothstep(0.10, 0.55, dist2);
    col *= vig;

    // The tint of the night, the sunset, rain, being under water: the same two steps as tintColor() in simulation/pictureTint.mjs.
    col = mix(col, vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), uTintAway.a) * (1.0 - uTintAway.rgb);

    outColor = vec4(col, 1.0);
}`;

export class BloomPass {
    constructor(gl, width, height) {
        this.gl = gl;
        this.outputFBO = null;   // v1074 — phosphor pass redirects the final composite here when active (null = screen)
        // Tuned for the palette: lava luminance ~0.58, memory ~0.83,
        // sun disc ~0.95. Threshold 0.55 catches all three; sand at
        // ~0.53 gets a faint warm glow which reads as desert haze.
        this.threshold = 0.55;
        this.intensity = 0.70;
        this._enabled = true;    // Settings' Bloom switch and the quality presets: false leaves out the glow, not the picture -- apply() is the only way a frame reaches the screen
        // Round 48 — tone-mapping + vignette
        this.exposure = 1.05;
        // v3829 — sqrt-mean auto-exposure seam. If a host assigns a controller from render/autoExposure.js and
        // feeds it the scene luminance (ctl.update(...)), its .value overrides the fixed exposure above. null =
        // manual exposure, unchanged behavior.
        this.autoExposureCtl = null;
        this.vignetteStrength = 0.45;
        this.tintAway = [0, 0, 0, 0];   // PictureTint.current(), handed over by main.js
        // v4212 -- (u0, v0, u1, v1) of the region the CURRENT pass belongs to. The whole target unless a
        // stereo caller narrows it per eye; see setEyeRect(). Every shader that reads it reduces to its
        // pre-v4212 form for this value, so nothing on a monitor changes.
        this.eyeRect = [0, 0, 1, 1];
        // Round 49 — outline pass
        this.outlineStrength = 0.85;
        this.outlineLater = false;   // true: the composite leaves them out, and who set it draws them after its own work, by outlineLook() (render/outlineLate.mjs)
        this.outlineColor = [0.05, 0.05, 0.08];
        // Round 52 — SSAO
        this.ssaoStrength = 0.85;       // 0 = off, 1 = full
        this.ssaoRadius   = 2.0;        // world units; half of the shade is within the first third
        this.ssaoBias     = 0.05;
        this._view = null;              // setView(): the camera's, for the corner shading
        // Round 54 — god rays
        this.godRayStrength  = 0.7;     // composite multiplier
        this.godRayIntensity = 1.5;     // per-pass intensity
        this.godRayThreshold = 0.55;    // luminance gate (sky / sun pass)
        // Round 13 — heat distortion
        this.heatSources = [];          // [{x,y,z,radius,strength}] world-space
        this.heatProjected = new Float32Array(8 * 2);  // UV array packed
        this.heatRadii = new Float32Array(8);
        this.heatStrength = new Float32Array(8);
        this.heatCount = 0;
        // v4895 -- zoom blur: a radial march toward a centre that REPLACES the scene colour for every pass after it (render/zoomBlur.mjs). 0 = off, and off means the pass is not run at all, its programs
        // and targets are never created, and apply() reads the scene texture exactly as it did before this field existed. The centre is in GL uv (v = 0 at the bottom). Depth-based passes (SSAO,
        // the outline, the god-ray depth gate) keep reading the UNBLURRED depth: the blur is of colour only.
        this.zoomBlurStrength = 0;
        this.zoomBlurCentre   = [0.5, 0.5];
        this.zoomTex = null; this.zoomFBO = null; this.zoomProg = null;
        this.sunPosUV        = [0.5, 0.5];
        this.sunVisibility   = 0.0;     // updated each frame from main

        this._initFullscreenQuad();
        this._initPrograms();
        this.resize(width, height);
    }

    _initFullscreenQuad() {
        const gl = this.gl;
        this.vao = gl.createVertexArray();
        gl.bindVertexArray(this.vao);
        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
            -1, -1,  3, -1,  -1, 3,
        ]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindVertexArray(null);
    }

    _compileProgram(vsSrc, fsSrc, label) {
        const gl = this.gl;
        const vs = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vs, vsSrc); gl.compileShader(vs);
        if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS))
            console.error(`[BloomPass:${label}] VS:`, gl.getShaderInfoLog(vs));
        const fs = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(fs, fsSrc); gl.compileShader(fs);
        if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS))
            console.error(`[BloomPass:${label}] FS:`, gl.getShaderInfoLog(fs));
        const p = gl.createProgram();
        gl.attachShader(p, vs); gl.attachShader(p, fs);
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS))
            console.error(`[BloomPass:${label}] link:`, gl.getProgramInfoLog(p));
        return p;
    }

    _initPrograms() {
        this.brightProg    = this._compileProgram(PASSTHROUGH_VS, BRIGHT_FS,    "bright");
        this.blurProg      = this._compileProgram(PASSTHROUGH_VS, BLUR_FS,      "blur");
        this.ssaoProg      = this._compileProgram(PASSTHROUGH_VS, SSAO_FS,      "ssao");
        this.godRayProg    = this._compileProgram(PASSTHROUGH_VS, GODRAYS_FS,   "godrays");
        this.compositeProg = this._compileProgram(PASSTHROUGH_VS, COMPOSITE_FS, "composite");
    }

    _createColorTex(w, h) {
        const gl = this.gl;
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        // Round 136 — HDR scene color. Promote from RGBA8 to RGBA16F
        // (half-float) so emissive surfaces can output values > 1.0
        // and tone-mapping + bloom have headroom to work with. Without
        // this, scene values clamp to 1.0 in the FBO and the ACES
        // tonemap below has nothing to remap — bloom only catches
        // already-bright pixels, never "very bright" ones.
        //
        // Requires EXT_color_buffer_half_float for rendering. Widely
        // supported on modern GPUs. Falls back to RGBA8 cleanly if
        // the extension is missing.
        const ext = this._hdrExt ?? (this._hdrExt = gl.getExtension("EXT_color_buffer_half_float"));
        if (ext) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
            this._hdrEnabled = true;
        } else {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
            this._hdrEnabled = false;
            if (!this._hdrWarned) {
                // v4481 -- "bloom will be weaker" is not a measurement. render/hdrCost.mjs ran the five shipped
                // steps at both storage formats and the loss is not softness, it is SATURATION: on the 8-bit
                // path every scene peak from 2.0 upward produces a bit-identical halo, because the FIRST store
                // clamps to 1.0 and nothing downstream can tell a 2x sun from a 16x one. Six of the twelve
                // palette entries land above 1.0 after the voxel emissive boost, so this path is running.
                console.warn("[BloomPass] EXT_color_buffer_half_float not supported; the whole chain falls back to " +
                    "8-bit. Measured at v4481 (render/hdrCost.mjs): every scene value above 1.0 clips at the scene " +
                    "target, so all highlights brighter than 1.0 share ONE halo -- 25.4 output levels whether the " +
                    "source is 2x or 16x, against 34.5 and 67.7 on the half-float path. Banding is not the cost " +
                    "(under 1 LSB); clipping is.");
                this._hdrWarned = true;
            }
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return t;
    }

    /**
     * v4481 -- *** THIS FLAG WAS WRITTEN ON BOTH BRANCHES OF _createColorTex AND READ BY NOTHING. ***
     * A field that records the decision that matters, with no reader anywhere in the tree, is the
     * second-declaration defect this file has now produced twice: v4288 found the overview claiming RGBA8 while
     * the code did RGBA16F, and this is the same shape one field over. True means every target in the chain --
     * scene, bright, both blurs, SSAO, god rays, colour copy, all of them out of one _createColorTex -- is
     * RGBA16F and highlights above 1.0 survive to the tone map. False means they clip at the scene target and
     * render/hdrCost.mjs says what that costs.
     */
    get hdrEnabled() { return this._hdrEnabled === true; }

    _createFBO(colorTex, depthAttachment) {
        const gl = this.gl;
        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTex, 0);
        if (depthAttachment) {
            // Round 49 — depth is now a TEXTURE so the composite pass
            // can sample it for outline detection. Attached via
            // framebufferTexture2D instead of framebufferRenderbuffer.
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthAttachment, 0);
        }
        const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
        if (status !== gl.FRAMEBUFFER_COMPLETE) {
            console.warn("[BloomPass] FBO incomplete:", status.toString(16));
        }
        return fbo;
    }

    _createDepthTex(width, height) {
        const gl = this.gl;
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        // DEPTH_COMPONENT24 with UNSIGNED_INT, sample-able as float in shader
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24,
                      width, height, 0,
                      gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return t;
    }

    /**
     * v4212 -- narrow the post chain to ONE EYE's sub-rectangle of a shared XR framebuffer.
     * @param rect {u0,v0,u1,v1} in UV, or null/omitted to restore the full target.
     * Call it per eye between bind() and apply(); call setEyeRect(null) when leaving VR, or the desktop
     * inherits half a frame -- which is why exit() in main.js resets it rather than trusting the next entry.
     */
    setEyeRect(rect) {
        this.eyeRect = rect
            ? [rect.u0, rect.v0, rect.u1, rect.v1]
            : [0, 0, 1, 1];
    }

    /** The camera this frame was drawn with, as the matrix it was drawn with; null = the engine's own lens. One call per eye in a headset, after setEyeRect(). */
    /** The outlines as the composite would draw them, and what it does to the picture after: null when they are off. */
    outlineLook() { const strength = this.outlineStrength ?? 0.85; return strength > 0.001 ? { strength, color: this.outlineColor ?? [0.05, 0.05, 0.08], vignette: this.vignetteStrength ?? 0.45, tintAway: this.tintAway } : null; }

    setView(viewProj) { this._view = viewProj; }

    /** What the corner shading needs of it: where the ray through a uv goes (uv * xy + zw, one unit deep) and 1 / distance of a depth value (depth * x + y). */
    _viewNow() {
        const M = this._view, [u0, v0, u1, v1] = this.eyeRect, w = u1 - u0, h = v1 - v0;
        let px, py, ox, oy, a, b;
        if (M) {      // clip.w is the way forward, F; x and y of clip are the lens's scale times right and up, less its shift times F
            const row = (i) => [M[i], M[4 + i], M[8 + i]], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], F = row(3), X = row(0), Y = row(1);
            ox = -dot(X, F); oy = -dot(Y, F); px = Math.sqrt(dot(X, X) - ox * ox); py = Math.sqrt(dot(Y, Y) - oy * oy); a = -dot(row(2), F); b = M[14] + a * M[15];
        } else { py = 1 / Math.tan(35 * Math.PI / 180); px = py * this.height / this.width; ox = oy = 0; a = -1000.1 / 999.9; b = -200 / 999.9; }
        return { toView: [2 / (w * px), 2 / (h * py), (ox - 1 - 2 * u0 / w) / px, (oy - 1 - 2 * v0 / h) / py], toInvZ: [2 / b, (a - 1) / b] };
    }

    resize(width, height) {
        const gl = this.gl;
        if (width === this.width && height === this.height) return;
        this.width = width;
        this.height = height;
        const halfW = Math.max(1, width  >> 1);
        const halfH = Math.max(1, height >> 1);
        this.halfW = halfW;
        this.halfH = halfH;

        // Clean up previous resources
        if (this.zoomTex) { gl.deleteTexture(this.zoomTex); this.zoomTex = null; }      // v4895 -- recreated lazily at the new size
        if (this.zoomFBO) { gl.deleteFramebuffer(this.zoomFBO); this.zoomFBO = null; }
        if (this.sceneTex) gl.deleteTexture(this.sceneTex);
        if (this.brightTex) gl.deleteTexture(this.brightTex);
        if (this.blurTexH) gl.deleteTexture(this.blurTexH);
        if (this.blurTexV) gl.deleteTexture(this.blurTexV);
        // Round 49 — sceneDepth is now a texture, not a renderbuffer
        if (this.sceneDepth) gl.deleteTexture(this.sceneDepth);
        if (this.sceneFBO) gl.deleteFramebuffer(this.sceneFBO);
        if (this.brightFBO) gl.deleteFramebuffer(this.brightFBO);
        if (this.blurFBO_H) gl.deleteFramebuffer(this.blurFBO_H);
        if (this.blurFBO_V) gl.deleteFramebuffer(this.blurFBO_V);

        // Scene FBO at full res with depth texture
        this.sceneTex   = this._createColorTex(width, height);
        this.sceneDepth = this._createDepthTex(width, height);
        this.sceneFBO = this._createFBO(this.sceneTex, this.sceneDepth);

        // Round 50 — depth copy FBO. After scene + entities render,
        // we blit the scene depth into this texture so particles +
        // water shaders can sample it WITHOUT the WebGL2 feedback-loop
        // restriction. (Sampling a texture currently bound as the FBO's
        // depth attachment is undefined behavior.)
        if (this.depthCopyTex) gl.deleteTexture(this.depthCopyTex);
        if (this.depthCopyFBO) gl.deleteFramebuffer(this.depthCopyFBO);
        this.depthCopyTex = this._createDepthTex(width, height);
        this.depthCopyFBO = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.depthCopyFBO);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.depthCopyTex, 0);
        // Color attachment is required for completeness on some impls;
        // we don't write to it. Reuse the smallest possible color tex.
        if (!this.depthCopyColor) {
            this.depthCopyColor = this._createColorTex(1, 1);
            gl.bindTexture(gl.TEXTURE_2D, this.depthCopyColor);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        } else {
            gl.bindTexture(gl.TEXTURE_2D, this.depthCopyColor);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        }
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.depthCopyColor, 0);

        // Round 51 — scene COLOR copy FBO. SSR on water + future post
        // effects need to sample the opaque scene color while still
        // rendering into the same scene FBO. Blit color from sceneFBO
        // → colorCopyFBO before water renders.
        if (this.colorCopyTex) gl.deleteTexture(this.colorCopyTex);
        if (this.colorCopyFBO) gl.deleteFramebuffer(this.colorCopyFBO);
        this.colorCopyTex = this._createColorTex(width, height);
        this.colorCopyFBO = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.colorCopyFBO);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.colorCopyTex, 0);

        // Bright + blur FBOs at half res, no depth
        this.brightTex = this._createColorTex(halfW, halfH);
        this.brightFBO = this._createFBO(this.brightTex, null);

        this.blurTexH = this._createColorTex(halfW, halfH);
        this.blurFBO_H = this._createFBO(this.blurTexH, null);

        this.blurTexV = this._createColorTex(halfW, halfH);
        this.blurFBO_V = this._createFBO(this.blurTexV, null);

        // Round 52 — SSAO output texture at half-res, single channel
        // packed in RGBA. Cleanup old before recreating.
        if (this.ssaoTex) gl.deleteTexture(this.ssaoTex);
        if (this.ssaoFBO) gl.deleteFramebuffer(this.ssaoFBO);
        this.ssaoTex = this._createColorTex(halfW, halfH);
        this.ssaoFBO = this._createFBO(this.ssaoTex, null);

        // Round 54 — god ray output texture at half-res.
        if (this.godRayTex) gl.deleteTexture(this.godRayTex);
        if (this.godRayFBO) gl.deleteFramebuffer(this.godRayFBO);
        this.godRayTex = this._createColorTex(halfW, halfH);
        this.godRayFBO = this._createFBO(this.godRayTex, null);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    // Round 50 — copy current scene depth to the depth-copy texture.
    // Call AFTER scene + entities render, BEFORE particles/water render.
    // Particles + water shaders sample depthCopyTex to compute soft
    // alpha and shoreline foam.
    copySceneDepth() {
        const gl = this.gl;
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.sceneFBO);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.depthCopyFBO);
        gl.blitFramebuffer(
            0, 0, this.width, this.height,
            0, 0, this.width, this.height,
            gl.DEPTH_BUFFER_BIT, gl.NEAREST,
        );
        // Restore the scene FBO as the bound target so subsequent
        // particle/water draws go where they expect.
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneFBO);
    }

    // Round 51 — copy current scene color (opaque pass results) to
    // the color-copy texture. Used by water shader for SSR. Call right
    // after copySceneDepth(), before water renders.
    copySceneColor() {
        const gl = this.gl;
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.sceneFBO);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.colorCopyFBO);
        gl.blitFramebuffer(
            0, 0, this.width, this.height,
            0, 0, this.width, this.height,
            gl.COLOR_BUFFER_BIT, gl.LINEAR,
        );
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneFBO);
    }

    // Round 50/51 — accessors used by particle + water renderers.
    getSceneDepthTex() { return this.depthCopyTex; }
    getSceneColorTex() { return this.colorCopyTex; }

    // Call before scene rendering. Subsequent gl.bindFramebuffer(null)
    // calls in user code (none expected) would unbind the scene FBO.
    bind() {
        const gl = this.gl;
        // v648 — feedback-loop guard (matches the shadow-pass fix). The
        // post-process composite at the end of the previous frame binds
        // sceneTex to TEXTURE0 (line ~641) and sceneDepth to TEXTURE1/2
        // (lines ~689/715). Those bindings persist across frames, so when
        // the next frame's scene render begins with sceneFBO as the draw
        // target AND sceneTex still bound to a sampler, drawing entities
        // triggers "Feedback loop formed between Framebuffer and active
        // Texture". Clear units 0-2 explicitly.
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneFBO);
        gl.viewport(0, 0, this.width, this.height);
    }

    // Call after all scene rendering. Runs the bloom passes and the
    // final composite to the default framebuffer.
    // Round 13 — set the heat-distortion sources for the next composite.
    // sources is an array of {x, y, z, radius, strength}. radius is in
    // world units; strength is 0..1. Projects each into screen UV using
    // the supplied camera's view-projection. Sources behind the camera
    // or outside the frustum are skipped.
    setHeatSources(sources, camera) {
        if (!sources || sources.length === 0 || !camera) {
            this.heatCount = 0;
            return;
        }
        const vp = camera.viewProj;
        if (!vp) { this.heatCount = 0; return; }
        let n = 0;
        for (let i = 0; i < sources.length && n < 8; i++) {
            const s = sources[i];
            const x = s.x, y = s.y, z = s.z;
            // Project world to clip
            const cx = vp[0]*x + vp[4]*y + vp[8]*z  + vp[12];
            const cy = vp[1]*x + vp[5]*y + vp[9]*z  + vp[13];
            const cz = vp[2]*x + vp[6]*y + vp[10]*z + vp[14];
            const cw = vp[3]*x + vp[7]*y + vp[11]*z + vp[15];
            if (cw <= 0) continue;     // behind camera
            const ndcX = cx / cw;
            const ndcY = cy / cw;
            const ndcZ = cz / cw;
            if (ndcZ < -1 || ndcZ > 1) continue;
            const u = ndcX * 0.5 + 0.5;
            const v = ndcY * 0.5 + 0.5;
            // Skip if completely off-screen with margin
            if (u < -0.2 || u > 1.2 || v < -0.2 || v > 1.2) continue;
            // UV-space radius — convert world radius to UV using cw (depth).
            // Closer sources render bigger plumes.
            const uvR = Math.min(0.6, (s.radius || 4) / Math.max(cw, 0.5) * 0.5);
            this.heatProjected[n * 2 + 0] = u;
            this.heatProjected[n * 2 + 1] = v;
            this.heatRadii[n] = uvR;
            this.heatStrength[n] = Math.min(1.5, s.strength || 1.0);
            n++;
        }
        this.heatCount = n;
    }

    /**
     * @param outRect  v4212 -- optional {x,y,width,height} IN PIXELS on the output framebuffer. Stereo passes
     *                 one eye's XRWebGLLayer viewport; a monitor passes nothing and gets the full target.
     *                 The blur's WRITES are scissored to the matching half-res box so the two eyes' passes do
     *                 not overwrite each other, while the clamp in the shader is what stops the READS
     *                 crossing -- both are needed and neither substitutes for the other.
     */
    /** v4895 -- build the zoom pass's program and full-size target the first time it is asked for. Never called while zoomBlurStrength is 0. */
    _ensureZoom() {
        const gl = this.gl;
        if (!this.zoomProg) this.zoomProg = this._compileProgram(ZOOM_BLUR_VS, ZOOM_BLUR_FS, "zoomBlur");
        if (!this.zoomTex) {
            this.zoomTex = this._createColorTex(this.width, this.height);
            this.zoomFBO = this._createFBO(this.zoomTex, null);
        }
    }

    /**
     * v4895 -- run the zoom blur: sceneTex -> zoomTex at full size, centre and strength from the two fields. Returns the texture the later passes should read. The caller has the VAO bound or not; this
     * binds it. Leaves FRAMEBUFFER bound to zoomFBO (every pass after it binds its own).
     */
    _runZoomBlur(fullScissor = null) {
        const gl = this.gl;
        this._ensureZoom();
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.zoomFBO);
        gl.viewport(0, 0, this.width, this.height);
        if (fullScissor) gl.scissor(...fullScissor);
        gl.useProgram(this.zoomProg);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.sceneTex);
        gl.uniform1i(gl.getUniformLocation(this.zoomProg, "tScene"), 0);
        gl.uniform1f(gl.getUniformLocation(this.zoomProg, "cx"), this.zoomBlurCentre[0]);
        gl.uniform1f(gl.getUniformLocation(this.zoomProg, "cy"), this.zoomBlurCentre[1]);
        gl.uniform1f(gl.getUniformLocation(this.zoomProg, "strength"), this.zoomBlurStrength);
        gl.bindVertexArray(this.vao);
        gl.disable(gl.DEPTH_TEST);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return this.zoomTex;
    }

    apply(outRect = null) {
        const gl = this.gl;
        const eyeScissor = outRect ? {
            half: [Math.floor(outRect.x / 2), Math.floor(outRect.y / 2),
                   Math.ceil(outRect.width / 2), Math.ceil(outRect.height / 2)],
            full: [outRect.x, outRect.y, outRect.width, outRect.height],
        } : null;
        if (eyeScissor) gl.enable(gl.SCISSOR_TEST);
        const scissorHalf = () => { if (eyeScissor) gl.scissor(...eyeScissor.half); };
        const scissorFull = () => { if (eyeScissor) gl.scissor(...eyeScissor.full); };
        scissorHalf();

        // v4895 -- Pass 0: the zoom blur, when it is on. `sceneSrc` is the colour every pass below reads; with the blur off it IS this.sceneTex, so nothing below changes.
        let sceneSrc = this.sceneTex;
        if (this.zoomBlurStrength > 0) sceneSrc = this._runZoomBlur(eyeScissor ? eyeScissor.full : null);

        gl.bindVertexArray(this.vao);
        gl.disable(gl.DEPTH_TEST);
        scissorHalf();
        const glow = this._enabled !== false;
        if (glow) {
            // Pass 1 — brightness extract: scene → brightTex (half res)
            gl.bindFramebuffer(gl.FRAMEBUFFER, this.brightFBO);
            gl.viewport(0, 0, this.halfW, this.halfH);
            gl.useProgram(this.brightProg);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, sceneSrc);
            gl.uniform1i(gl.getUniformLocation(this.brightProg, "uScene"), 0);
            gl.uniform1f(gl.getUniformLocation(this.brightProg, "uThreshold"), this.threshold);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            // Pass 2 — horizontal blur: brightTex → blurTexH
            gl.bindFramebuffer(gl.FRAMEBUFFER, this.blurFBO_H);
            gl.useProgram(this.blurProg);
            gl.bindTexture(gl.TEXTURE_2D, this.brightTex);
            gl.uniform1i(gl.getUniformLocation(this.blurProg, "uTex"), 0);
            gl.uniform2f(gl.getUniformLocation(this.blurProg, "uTexel"), 1.0 / this.halfW, 1.0 / this.halfH);
            gl.uniform4f(gl.getUniformLocation(this.blurProg, "uEyeRect"), this.eyeRect[0], this.eyeRect[1], this.eyeRect[2], this.eyeRect[3]);   // v4212
            gl.uniform2f(gl.getUniformLocation(this.blurProg, "uDir"), 1, 0);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            // Pass 3 — vertical blur: blurTexH → blurTexV
            gl.bindFramebuffer(gl.FRAMEBUFFER, this.blurFBO_V);
            gl.bindTexture(gl.TEXTURE_2D, this.blurTexH);
            gl.uniform2f(gl.getUniformLocation(this.blurProg, "uDir"), 0, 1);
            gl.uniform4f(gl.getUniformLocation(this.blurProg, "uEyeRect"), this.eyeRect[0], this.eyeRect[1], this.eyeRect[2], this.eyeRect[3]);   // v4212 -- re-uploaded: the vertical pass may follow a program change
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        // Round 52 — Pass 3.5: SSAO at half-res from sceneDepth.
        // Safe to sample sceneDepth here because sceneFBO is not bound.
        if (this.ssaoStrength > 0.0) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, this.ssaoFBO);
            gl.viewport(0, 0, this.halfW, this.halfH);
            gl.useProgram(this.ssaoProg);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, this.sceneDepth);
            gl.uniform1i(gl.getUniformLocation(this.ssaoProg, "uSceneDepth"), 0);
            gl.uniform2f(gl.getUniformLocation(this.ssaoProg, "uViewport"), this.halfW, this.halfH);
            gl.uniform1f(gl.getUniformLocation(this.ssaoProg, "uRadius"), this.ssaoRadius);
            gl.uniform1f(gl.getUniformLocation(this.ssaoProg, "uBias"),   this.ssaoBias);
            const v = this._viewNow();
            gl.uniform4f(gl.getUniformLocation(this.ssaoProg, "uToView"), ...v.toView);
            gl.uniform2f(gl.getUniformLocation(this.ssaoProg, "uToInvZ"), ...v.toInvZ);
            gl.uniform4f(gl.getUniformLocation(this.ssaoProg, "uEyeRect"), this.eyeRect[0], this.eyeRect[1], this.eyeRect[2], this.eyeRect[3]);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        // Round 54 — Pass 3.6: god rays at half-res. Marches each
        // pixel toward the sun's screen position, accumulating bright
        // sky pixels with decay. Output is additive over the scene.
        if (this.godRayStrength > 0.0 && this.sunVisibility > 0.0) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, this.godRayFBO);
            gl.viewport(0, 0, this.halfW, this.halfH);
            gl.useProgram(this.godRayProg);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, sceneSrc);
            gl.uniform1i(gl.getUniformLocation(this.godRayProg, "uScene"), 0);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, this.sceneDepth);
            gl.uniform1i(gl.getUniformLocation(this.godRayProg, "uSceneDepth"), 1);
            gl.uniform2f(gl.getUniformLocation(this.godRayProg, "uSunPosUV"),
                         this.sunPosUV[0], this.sunPosUV[1]);
            gl.uniform1f(gl.getUniformLocation(this.godRayProg, "uVisibility"), this.sunVisibility);
            gl.uniform1f(gl.getUniformLocation(this.godRayProg, "uIntensity"),  this.godRayIntensity);
            gl.uniform1f(gl.getUniformLocation(this.godRayProg, "uThreshold"),  this.godRayThreshold);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        // Pass 4 — composite scene + blur → default framebuffer (or phosphor FBO)
        // v4212 -- in stereo the output is the XRWebGLLayer's framebuffer and the destination is ONE EYE's part of it.
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.outputFBO || null);
        // 2027-01-01 -- clipped to the eye, not squeezed into it: vUV runs over the whole target, which is the layer's size and holds both eyes, so a viewport of one eye's
        // size put both eyes' picture into each.
        if (eyeScissor) scissorFull();
        gl.viewport(0, 0, this.width, this.height);
        gl.useProgram(this.compositeProg);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sceneSrc);
        gl.uniform1i(gl.getUniformLocation(this.compositeProg, "uScene"), 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, this.blurTexV);
        gl.uniform1i(gl.getUniformLocation(this.compositeProg, "uBloom"), 1);
        gl.uniform1f(gl.getUniformLocation(this.compositeProg, "uBloomIntensity"), glow ? this.intensity : 0);
        // Round 48 — tone-mapping + vignette uniforms
        gl.uniform1f(gl.getUniformLocation(this.compositeProg, "uExposure"), this.autoExposureCtl ? this.autoExposureCtl.value : (this.exposure ?? 1.0));
        gl.uniform1f(gl.getUniformLocation(this.compositeProg, "uVignetteStrength"), this.vignetteStrength ?? 0.45);
        gl.uniform4fv(gl.getUniformLocation(this.compositeProg, "uTintAway"), this.tintAway);
        gl.uniform4f(gl.getUniformLocation(this.compositeProg, "uEyeRect"), this.eyeRect[0], this.eyeRect[1], this.eyeRect[2], this.eyeRect[3]);   // v4212 -- the vignette centres on THIS eye, not on the seam
        // Round 49 — outline uniforms + depth texture binding
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, this.sceneDepth);
        gl.uniform1i(gl.getUniformLocation(this.compositeProg, "uSceneDepth"), 2);
        gl.uniform1f(gl.getUniformLocation(this.compositeProg, "uOutlineStrength"), this.outlineLater ? 0 : this.outlineStrength ?? 0.85);
        gl.uniform3fv(gl.getUniformLocation(this.compositeProg, "uOutlineColor"), this.outlineColor ?? [0.05, 0.05, 0.08]);
        gl.uniform2f(gl.getUniformLocation(this.compositeProg, "uTexelSize"), 1.0 / this.width, 1.0 / this.height);
        // Round 52 — SSAO multiplier binding
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, this.ssaoTex);
        gl.uniform1i(gl.getUniformLocation(this.compositeProg, "uSSAO"), 3);
        gl.uniform1f(gl.getUniformLocation(this.compositeProg, "uSSAOStrength"), this.ssaoStrength ?? 0.0);
        // Round 54 — god ray binding
        gl.activeTexture(gl.TEXTURE4);
        gl.bindTexture(gl.TEXTURE_2D, this.godRayTex);
        gl.uniform1i(gl.getUniformLocation(this.compositeProg, "uGodRays"), 4);
        gl.uniform1f(gl.getUniformLocation(this.compositeProg, "uGodRayStrength"),
                     (this.sunVisibility > 0.0 ? this.godRayStrength : 0.0));
        // Round 13 — heat distortion uniforms
        gl.uniform1i(gl.getUniformLocation(this.compositeProg, "uHeatCount"), this.heatCount);
        gl.uniform1f(gl.getUniformLocation(this.compositeProg, "uHeatTime"), performance.now() * 0.001);
        if (this.heatCount > 0) {
            gl.uniform2fv(gl.getUniformLocation(this.compositeProg, "uHeatSourcesUV"), this.heatProjected);
            gl.uniform1fv(gl.getUniformLocation(this.compositeProg, "uHeatRadii"), this.heatRadii);
            gl.uniform1fv(gl.getUniformLocation(this.compositeProg, "uHeatStrength"), this.heatStrength);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.bindVertexArray(null);
        gl.activeTexture(gl.TEXTURE0);
        gl.enable(gl.DEPTH_TEST);
        // *** v4212 -- A SCISSOR LEFT ENABLED IS A STATE LEAK THAT SHOWS UP SOMEWHERE ELSE ENTIRELY. *** This
        // is the only place that turns SCISSOR_TEST on, so it is the only place that can be sure of turning it
        // off; leaving it set would silently clip the NEXT thing drawn -- the other eye, the HUD, or the whole
        // desktop frame after leaving VR -- to whichever eye happened to be last. Unconditional, not guarded
        // on eyeScissor, so that a throw partway through cannot strand the flag either.
        gl.disable(gl.SCISSOR_TEST);
    }
}
