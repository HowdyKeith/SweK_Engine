// render/fsr2Pass.js -- 2027-01-01 -- FSR 2 in the main engine, its first step: a jittered camera, the camera's own motion from depth, a history, and RCAS, in WebGL2.
//
// The engine's upscaler switch on fsr2. The scene is drawn at the same two thirds as under FSR 1 (render/fsr1Pass.js says what that asks of the scene), but each
// frame through a camera moved by a fraction of a pixel, and the frames are added up at display size. It takes the anti-aliasing slot's place and FSR 1's.
//
// A FRAME, in main.js's order:
//   resize(w, h, W, H)   the scene's size and the display's
//   begin(camera)        moves the camera's matrices by this frame's jitter, IN PLACE: whatever draws the scene reads those arrays. viewProj is the matrix without it
//   end(camera)          gives the matrices back. Nothing outside the scene -- picking, labels, the next frame's motion -- may see the jitter
//   movers, also         render/fsr2Movers.js: what moves by itself, told before end(); and who draws its own way back: 0.5 in its alpha, where a box has 1
//   under(fbo)           before the splats, gpuParticles and beams are drawn: the scene without them is kept, for the same question as the water's
//   render(depthTex, ..) after bloomPass's composite has written inputFBO: the history, the sharpened picture to outputFBO (null = screen), this frame's depth
//
// WHAT THE SHADER DOES at a display pixel (tools/ship/fsr2Pass-selfcheck.mjs holds the parts to their CPU twins, and the whole to a picture with 64 samples a pixel):
//   - this frame, resolved from the nine nearest scene pixels by where they REALLY were (render/temporalResolve.mjs's Lanczos2 and its box against ringing)
//   - the nearest surface among the closest four says where this pixel was a frame ago (render/motionVectors.mjs's reprojection, render/dilate.mjs's choice; of all
//     nine, the ground a pixel beside a wall would move as the wall does, and smear). The sky has no place, only a direction: it turns with the camera, no more
//   - the history there, by Catmull-Rom, held inside the YCoCg box of the nine, and worth less the further out it was; none where the frame before did not see this surface: off the picture, or something
//     nearer stood there (render/temporalReject.mjs's disocclusion, but as a RATIO of distances, which is one rule near and far)
//   - a LOCK where a thing thinner than a scene pixel was seen: most jitters miss a wire, and then the box cuts its history off and the question above takes the wire for
//     something that went away. For half a round of the jitter after a hit both let it be, and what is locked goes back at the WIRE's distance, not at that of what is
//     behind it. Thin is asked of the depth (render/temporalLock.mjs's depth ridge): a pattern, a shadow's edge and a spark are thin in the picture alone
//   - the two added by weight: how near a sample landed, against how much the history has gathered, which its alpha carries
//
// WHAT MOVES BY ITSELF. Creatures, their limbs (cut off and flying too), projectiles, loose cubes, turrets, cloths and flies are taken back with their boxes (render/fsr2Movers.js). The grass and the
// clouds draw their own way back into the same picture (`also`: functions, each handed this frame's and the last one's matrices from the eye), the clouds only while the eye
// flies. Water, particles, splats and beams are see-through and leave no depth, so there is nothing to take back: where the scene changed when they were drawn, the history counts for less.
// For splats and gpuParticles both were tried (2027-01-01): each drawn a second time to say where it was gave a scan walked past 6 dB, smoke -2, and this, which costs one copy, 8 and 1.
//
// *** WHAT IT DOES NOT HAVE YET. *** A line that is only painted has no lock, and may shimmer: tools/ship/nextRounds.mjs.
import { makeJitterState, jitterCurrent, advanceJitter } from "./jitter.mjs";
import { Movers, MOVER_FLOATS, MOVERS_VERT_GLSL, MOVERS_FRAG_GLSL } from "./fsr2Movers.js";
import { FSR1_VERT_GLSL, RCAS_FRAG_GLSL } from "./fsr1Pass.js";
import { LINE_AT_GLSL, inked, setInk } from "./outlineLate.mjs";

/** RCAS's strength: a gathered picture has more to show than one frame enlarged, and sharpening it as hard as FSR 1's would bring the steps back. */
export const FSR2_SHARPNESS = 0.5;
/** The most a history may weigh, in frames whose sample fell right on the pixel. */
export const FSR2_MAX_WEIGHT = 5;
/** A sample this far off still counts for this much. */
export const FSR2_MIN_CONFIDENCE = 0.05;
/** Nearer than this share of the distance expected, and what the last frame saw there was something else. */
export const FSR2_NEARER = 0.9;
/** How fast a history forgets where the box had to correct it: what it had gathered, less this times the correction. */
export const FSR2_FORGET = 8;
/** The share of a scene pixel the camera's own step must have slid a nearer thing by, before the strict question is asked. */
export const FSR2_SLID = 0.1;
/** Water, particles and splats: where they change a scene pixel by a quarter it counts as theirs, and a history a quarter away from what is there is worth nothing. */
export const FSR2_THIN = 4, FSR2_THIN_DIFFERS = 4;
/** A thin thing is nearer than this share of the distance to what is on both sides of it. */
export const FSR2_LOCK_BEFORE = 0.95;
/** How far from a thin thing's sample, in scene pixels, the display pixels are that it locks. */
export const FSR2_LOCK_REACH = 0.8;
/** A lock not seen again is gone this many times in one round of the jitter. */
export const FSR2_LOCK_ROUNDS = 2;
/** It holds in full until this share (1 over it) of its life is left. */
export const FSR2_LOCK_FADE = 4;
/** A lock lets go as the light around it, since its thing was last seen, has changed by this share, and has let go at that: fog that lifted left pale specks (2027-01-01). */
export const FSR2_LOCK_LIGHT = 0.3, FSR2_LOCK_DARK = 0.5;
/** What is left of the hold where its thing is seen in this very frame: none at all lets the wires shimmer, all of it keeps an old color. */
export const FSR2_LOCK_SEEN = 0.75;
/** What is left of an outline in each frame that has none there. */
export const FSR2_LINE_FADES = 0.9;
/** And where the depth is even all round: what it went round has gone. */
export const FSR2_LINE_GONE = 0.3;
/** Where the last frame had less than this, here and in the eight beside it, and the nearest thing here has changed, a line is new and not the jitter's, and drawn at once. */
export const FSR2_LINE_NEW = 0.1;
/** And it is gathered over this many times the frames the picture is: a line is there or not, and flickers sooner. Where the picture moves, over fewer, or each frame's reading
 *  between the last one's pixels wears a thin line away. */
export const FSR2_LINE_GATHERS = 4, FSR2_LINE_MOVING = 0.5;
/** An outline gathered this much begins to show, and this much is a whole one: the average of many frames is softer than the line in any of them. */
export const FSR2_LINE_FROM = 0.05, FSR2_LINE_WHOLE = 0.65;
/** At and past this depth there is only sky. */
export const FSR2_SKY = 0.999999;

const f1 = (v) => (Number.isInteger(v) ? v + ".0" : String(v));

/** The distance (clip w) of the nearest surface within one pixel, and the pixel's own, for the next frame to ask; the second below 0 where the pixel is a thin line. */
export const FSR2_DEPTH_GLSL = `#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D uDepth;
uniform vec2 uToInvW;      // depth * x + y = 1 / distance
out vec4 frag;
ivec2 at, top;
float near(ivec2 o) { return texelFetch(uDepth, clamp(at + o, ivec2(0), top), 0).r * uToInvW.x + uToInvW.y; }     // 1 / distance
// does this pixel stand before what is on either side of it? An edge does to one side only, a slope or a pattern painted on something to neither
bool thin(float me, ivec2 a) { return me * ${f1(FSR2_LOCK_BEFORE)} > max(near(a), near(-a)); }
void main() {
  at = ivec2(gl_FragCoord.xy); top = textureSize(uDepth, 0) - 1;
  float d = 1.0, me;
  for (int i = 0; i < 9; i++) d = min(d, texelFetch(uDepth, clamp(at + ivec2(i % 3, i / 3) - 1, ivec2(0), top), 0).r);
  me = near(ivec2(0));
  frag = vec4(1.0 / (d * uToInvW.x + uToInvW.y), (thin(me, ivec2(1, 0)) || thin(me, ivec2(0, 1)) ? -1.0 : 1.0) / me, 0.0, 1.0);
}`;

export const FSR2_ACCUM_GLSL = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uTex;              // this frame, at the scene's size
uniform highp sampler2D uDepth;
uniform highp sampler2D uHist;       // rgb, and how much it has gathered
uniform highp sampler2D uWas;        // the last frame's distances
uniform highp sampler2D uIs;         // this frame's
uniform highp sampler2D uMove;       // render/fsr2Movers.js's: where what moves by itself was
uniform vec2 uOut, uJit, uJitWas;    // the display's size; this frame's jitter and the last one's, in scene pixels
uniform vec2 uToInvW;
uniform mat4 uBack, uBackSky;        // this frame's clip space to the last one's: for a place, and for a direction
uniform float uStep;                 // how far the eye went, times the scene pixels a unit covers at distance 1
uniform sampler2D uSolid, uFull;     // the scene before its water and particles were drawn, and after
uniform bool uThin;                  // are there such two
uniform sampler2D uUnder;            // and before its splats, gpuParticles and beams, which come before the water
uniform bool uVeiled;                // are there any
uniform bool uFresh;                 // no history yet
uniform sampler2D uLocks;            // the last frame's locks
uniform float uLife;                 // a lock's share of its life in one frame
layout(location=0) out vec4 frag;
uniform bool uLines;                 // are the outlines drawn here
#define uPicture uFull
layout(location=1) out vec4 lock;    // how long it still holds; 1 / the distance of what it holds; how light it was around it when that was last seen; and how much of an outline is here
${LINE_AT_GLSL}

// how much of an outline the last frame had at h; whether that is one of its pixels; and the most of one in the nine round it
float lineWas(vec2 h, out bool still, out float round) {
  vec2 g = h * uOut - 0.5, e = floor(g); g -= e; if (abs(g.x - 0.5) > 0.49) { e.x += floor(g.x + 0.5); g.x = 0.0; } if (abs(g.y - 0.5) > 0.49) { e.y += floor(g.y + 0.5); g.y = 0.0; }
  ivec2 end = ivec2(uOut) - 1; float L[9]; round = 0.0;
  for (int i = 0; i < 9; i++) { L[i] = texelFetch(uLocks, clamp(ivec2(e) + ivec2(i % 3, i / 3) - 1, ivec2(0), end), 0).a; round = max(round, L[i]); }
  still = g == vec2(0.0); return still ? L[4] : mix(mix(L[4], L[5], g.x), mix(L[7], L[8], g.x), g.y);
}

float lz(float x) { x = abs(x); if (x < 1e-4) return 1.0; if (x >= 2.0) return 0.0; x *= 3.14159265; return 2.0 * sin(x) * sin(x * 0.5) / (x * x); }
vec3 toY(vec3 c) { return vec3(0.25 * c.r + 0.5 * c.g + 0.25 * c.b, 0.5 * c.r - 0.5 * c.b, -0.25 * c.r + 0.5 * c.g - 0.25 * c.b); }
vec3 toRGB(vec3 y) { float t = y.x - y.z; return vec3(t + y.y, y.x + y.z, t - y.y); }

// Catmull-Rom over 4 x 4, in nine bilinear reads
vec4 smoothHist(vec2 uv) {
  vec2 p = uv * uOut, c = floor(p - 0.5) + 0.5, f = p - c;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), w12 = w1 + w2;
  vec2 x0 = (c - 1.0) / uOut, x12 = (c + w2 / w12) / uOut, x3 = (c + 2.0) / uOut;
  #define H(a, b) textureLod(uHist, vec2(a, b), 0.0)
  return (H(x0.x, x0.y) * w0.x + H(x12.x, x0.y) * w12.x + H(x3.x, x0.y) * w3.x) * w0.y
       + (H(x0.x, x12.y) * w0.x + H(x12.x, x12.y) * w12.x + H(x3.x, x12.y) * w3.x) * w12.y
       + (H(x0.x, x3.y) * w0.x + H(x12.x, x3.y) * w12.x + H(x3.x, x3.y) * w3.x) * w3.y;
}

// by what share of itself a colour is another
float changed(vec3 a, vec3 b) { vec3 z = abs(a - b) / (max(a, b) + 0.1); return max(z.r, max(z.g, z.b)); }

void main() {
  ivec2 size = textureSize(uTex, 0), top = size - 1;
  vec2 uv = gl_FragCoord.xy / uOut, p = uv * vec2(size) - 0.5 + uJit;
  ivec2 at = ivec2(floor(p + 0.5)), near = at, front = at;
  vec3 sum = vec3(0.0), lo = vec3(1e9), hi = vec3(-1e9), ylo = lo, yhi = hi;
  float all_ = 0.0, dn = 2.0, df = 2.0, thin = 0.0, seenThin = 0.0, mine = 0.0, light = 0.0, lit = 0.0;
  for (int i = 0; i < 9; i++) {
    ivec2 t = at + ivec2(i % 3, i / 3) - 1, k = clamp(t, ivec2(0), top);
    vec3 c = texelFetch(uTex, k, 0).rgb, y = toY(c);
    vec2 o = p - vec2(t); float g = texelFetch(uIs, k, 0).g; if (g > 0.0) { light += y.x; lit += 1.0; }
    float w = lz(o.x) * lz(o.y), d = texelFetch(uDepth, k, 0).r;
    sum += c * w; all_ += w; lo = min(lo, c); hi = max(hi, c); ylo = min(ylo, y); yhi = max(yhi, y);
    if (uThin) { vec3 s = texelFetch(uSolid, k, 0).rgb; thin = max(thin, changed(s, texelFetch(uFull, k, 0).rgb)); if (uVeiled) thin = max(thin, changed(texelFetch(uUnder, k, 0).rgb, s)); }
    if (d < df) { df = d; front = k; }
    if (abs(o.x) < 1.0 && abs(o.y) < 1.0) { if (d < dn) { dn = d; near = k; } if (g < 0.0 && max(abs(o.x), abs(o.y)) < ${f1(FSR2_LOCK_REACH)}) { seenThin = 1.0; mine = max(mine, -1.0 / g); } }
  }
  vec3 now = clamp(sum / max(all_, 1e-4), lo, hi);
  vec2 off = p - vec2(at);
  float conf = max(1.0 - length(off), ${f1(FSR2_MIN_CONFIDENCE)});
  conf *= conf;
  frag = vec4(now, conf); light /= max(lit, 1.0); float line = uLines ? lineAt(p, uOut.x / float(size.x)) : 0.0; lock = vec4(seenThin, mine, light, max(line, 0.0));
  if (uFresh) return;

  // The outline gathers as the picture does: each frame's jitter finds the step from another place. It goes round the nearest thing here, a pixel further off than a color looks, and back with that.
  if (uLines) {
    vec2 a = (vec2(front) + 0.5 - uJit) / vec2(size); vec4 m = texelFetch(uMove, front, 0), b = (df >= ${f1(FSR2_SKY)} ? uBackSky : uBack) * vec4(a * 2.0 - 1.0, df * 2.0 - 1.0, 1.0);
    vec2 g = uv + (m.a > 0.0 ? m.xy : b.xy / b.w * 0.5 + 0.5 - a);
    if ((m.a > 0.0 || b.w > 0.0) && all(greaterThanEqual(g, vec2(0.0))) && all(lessThan(g, vec2(1.0)))) {
      bool still; float round, before = lineWas(g, still, round), n = clamp(textureLod(uHist, g, 0.0).a, 0.0, ${f1(FSR2_MAX_WEIGHT)}) * (still ? ${f1(FSR2_LINE_GATHERS)} : ${f1(FSR2_LINE_MOVING)});
      // no step anywhere near: it has gone. And one where there was none at all, here or beside it, has come
      if (line < 0.0) before *= ${f1(FSR2_LINE_GONE)}; else if (line > 0.0 && round < ${f1(FSR2_LINE_NEW)}) {
        float d = texelFetch(uIs, clamp(at, ivec2(0), top), 0).r, c = texelFetch(uWas, clamp(ivec2(floor(g * vec2(size) + uJitWas)), ivec2(0), top), 0).r;
        if (min(d, c) < ${f1(FSR2_NEARER)} * max(d, c)) n = 0.0;
      } else if (line == 0.0) before *= ${f1(FSR2_LINE_FADES)};
      lock.a = mix(before, max(line, 0.0), conf / (n + conf));
    }
  }

  vec2 was = (vec2(near) + 0.5 - uJit) / vec2(size);
  vec4 q = (dn >= ${f1(FSR2_SKY)} ? uBackSky : uBack) * vec4(was * 2.0 - 1.0, dn * 2.0 - 1.0, 1.0);
  vec4 mover = texelFetch(uMove, near, 0);
  if (q.w <= 0.0 && mover.a == 0.0) return;
  vec2 h = uv + (mover.a > 0.0 ? mover.xy : q.xy / q.w * 0.5 + 0.5 - was);
  // what is locked here, if this frame's samples missed it, goes back at its own distance and not at that of what is behind it
  vec3 held = texelFetch(uLocks, clamp(ivec2(h * uOut), ivec2(0), ivec2(uOut) - 1), 0).rgb;
  float inv = dn * uToInvW.x + uToInvW.y;
  if (held.g < inv * ${f1(FSR2_NEARER)}) held.r = 0.0;      // something has come before it
  bool missed = seenThin == 0.0 && held.r > uLife;
  if (missed && mover.a < 0.75) {
    vec4 g = uBack * vec4(uv * 2.0 - 1.0, (held.g - uToInvW.y) / uToInvW.x * 2.0 - 1.0, 1.0);
    h = g.xy / g.w * 0.5 + 0.5; held = texelFetch(uLocks, clamp(ivec2(h * uOut), ivec2(0), ivec2(uOut) - 1), 0).rgb; missed = held.r > uLife;
  }
  if (any(lessThan(h, vec2(0.0))) || any(greaterThanEqual(h, vec2(1.0)))) return;
  // how far off this surface should have been, and what stood there: the nearest within a pixel, where the eye's step can have slid that off this surface, and else the
  // pixel itself -- asked strictly of a still camera, the jitter alone would throw every edge's history away, and the edges flicker.
  vec2 two = texelFetch(uWas, clamp(ivec2(floor(h * vec2(size) + uJitWas)), ivec2(0), top), 0).rg;
  float far = mover.a > 0.0 ? mover.z : q.w / inv, seen = uStep * (1.0 / two.x - 1.0 / far) > ${f1(FSR2_SLID)} ? two.x : abs(two.y);
  if (held.r <= uLife && seen < far * ${f1(FSR2_NEARER)}) return;

  vec4 old = smoothHist(h);
  vec3 had = toY(old.rgb), fits = clamp(had, ylo, yhi);
  if (missed) lock.rgb = vec3(held.r - uLife, held.gb);
  // a thing seen in this frame is in the box itself, and needs less of a hold
  float hold = min(held.r * ${f1(FSR2_LOCK_FADE)}, 1.0); if (seenThin > 0.0) hold *= ${f1(FSR2_LOCK_SEEN)}; if (lit > 0.0) hold *= 1.0 - smoothstep(${f1(FSR2_LOCK_LIGHT)}, ${f1(FSR2_LOCK_DARK)}, abs(light - held.b) / max(max(light, held.b), 0.1)); fits = mix(fits, had, hold);
  vec3 kept = toRGB(fits);
  float gathered = clamp(old.a, 0.0, ${f1(FSR2_MAX_WEIGHT)}) * max(1.0 - ${f1(FSR2_FORGET)} * length(had - fits), 0.0);
  // see-through things have no place to go back to: at least half of their history goes, and all of it where it differs from what is there now, or small sparks drown in it
  gathered *= 1.0 - min(thin * ${f1(FSR2_THIN)}, 1.0) * (0.5 + 0.5 * min(${f1(FSR2_THIN_DIFFERS)} * length(had - toY(now)), 1.0));
  frag = vec4((kept * gathered + now * conf) / (gathered + conf), min(gathered + conf, ${f1(FSR2_MAX_WEIGHT)}));
  if (uLines && missed) { bool still; float round; lock.a = max(lineWas(h, still, round), max(line, 0.0)); }      // a thin thing that was only missed keeps its outline
}`;

/** RCAS, with the outlines gathered above over it. */
export const FSR2_LAST_GLSL = inked(RCAS_FRAG_GLSL, "uniform sampler2D uLines;\n", `smoothstep(${f1(FSR2_LINE_FROM)}, ${f1(FSR2_LINE_WHOLE)}, texelFetch(uLines, at, 0).a)`);

const mul = (a, b) => { const o = new Float64Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * This frame's clip space to the last one's, from the two view-projections without jitter and where the eye was and is: { back, sky, toInvW }, or null.
 *
 * *** FROM THE EYE, IN DOUBLES. *** The matrices hold the eye's place in 32 bits, and the inverse of one times the other subtracts numbers in the thousands to find
 * a motion of a fraction of a pixel: with the camera still, render/motionVectors.mjs's mat4Invert far from the origin answers a shift where there is none, and the
 * history walks. Seen from the eye there is no place in the matrix, only the lens and the way it looks, and a still camera gives the identity.
 */
export function fsr2Reprojection(vp, vpWas, eye, eyeWas) {
    const row = (m, i) => [m[i], m[4 + i], m[8 + i]], F = row(vp, 3), X = row(vp, 0), Y = row(vp, 1);
    const lens = (m) => { const f = row(m, 3), a = dot(row(m, 2), f) / dot(f, f); return [a, m[14] - a * m[15]]; };      // clip z is a * w + b at every point, by how the matrix is made
    const [a, b] = lens(vp), [aW, bW] = lens(vpWas), YF = cross(Y, F), FX = cross(F, X), XY = cross(X, Y), det = dot(X, YF);
    if (!det || !b) return null;
    // clip (x, y, z, w) of this frame -> (the way from the eye, 1) / distance
    const inv = new Float64Array(16); for (let k = 0; k < 3; k++) { inv[k] = YF[k] / det; inv[4 + k] = FX[k] / det; inv[12 + k] = XY[k] / det; } inv[11] = 1 / b; inv[15] = -a / b;
    const from = (m, a, b) => { const o = new Float64Array(16), f = row(m, 3), x = row(m, 0), y = row(m, 1); for (let k = 0; k < 3; k++) { o[k * 4] = x[k]; o[k * 4 + 1] = y[k]; o[k * 4 + 2] = a * f[k]; o[k * 4 + 3] = f[k]; } o[14] = b; return o; }, was = from(vpWas, aW, bW);
    const go = Float64Array.from([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, eye[0] - eyeWas[0], eye[1] - eyeWas[1], eye[2] - eyeWas[2], 1]);
    return { back: mul(was, mul(go, inv)), sky: mul(was, inv), toInvW: [2 / b, (-1 - a) / b], see: from(vp, a, b), place: inv, seeWas: was };
}

/** `m` with clip x and y moved by (dx, dy) of its w: the picture shifts by that much of the screen's half, at every depth. In place. */
function shift(m, dx, dy) { for (let c = 0; c < 16; c += 4) { m[c] += dx * m[c + 3]; m[c + 1] += dy * m[c + 3]; } }

export class Fsr2Pass {
    constructor(gl) {
        this.gl = gl;
        this.ok = false;
        this.outputFBO = null;   // phosphorPass.inputFBO when the CRT pass follows (null = screen)
        this.sharpness = FSR2_SHARPNESS;
        this.width = this.height = this.outWidth = this.outHeight = 0;
        this.src = null; this.hist = []; this.was = []; this.locks = [];   // { tex, fbo }: the scene's picture; the history, the distances and the locks, each this frame's and the last one's
        this.viewProj = null;    // the camera's matrix without the jitter, from begin() to end()
        this.still = 0;          // frames since the camera last moved
        try {
            if (!gl.getExtension("EXT_color_buffer_float")) throw new Error("no float render targets (EXT_color_buffer_float)");
            this.prog = {}; for (const [k, src, vert] of [["depth", FSR2_DEPTH_GLSL], ["accum", FSR2_ACCUM_GLSL], ["rcas", RCAS_FRAG_GLSL], ["last", FSR2_LAST_GLSL], ["movers", MOVERS_FRAG_GLSL, MOVERS_VERT_GLSL]]) { const p = this._compile(src, vert); this.prog[k] = { p, at: (n) => (this.prog[k][n] ??= gl.getUniformLocation(p, n)) }; }
            this.vao = gl.createVertexArray();
            this.also = []; this.movers = new Movers(); this.boxes = { vao: gl.createVertexArray(), buf: gl.createBuffer() };
            gl.bindVertexArray(this.boxes.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.boxes.buf);
            for (let i = 0; i < 9; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, MOVER_FLOATS * 4, i * 16); gl.vertexAttribDivisor(i, 1); }
            gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null);
            this.ok = true;
        } catch (e) { console.warn("[fsr2] off --", e && e.message); }
    }

    _compile(fsSrc, vsSrc = FSR1_VERT_GLSL) {
        const gl = this.gl, mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error("compile: " + log); } return s; };
        const vs = mk(gl.VERTEX_SHADER, vsSrc), fs = mk(gl.FRAGMENT_SHADER, fsSrc), p = gl.createProgram();
        gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p); gl.deleteShader(vs); gl.deleteShader(fs);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const log = gl.getProgramInfoLog(p); gl.deleteProgram(p); throw new Error("link: " + log); }
        return p;
    }

    _target(w, h, format, filter) {
        const gl = this.gl, tex = gl.createTexture(), fbo = gl.createFramebuffer();
        gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null);
        return { tex, fbo };
    }

    /** The scene's size, and the display's. */
    resize(w, h, W, H) {
        if (!this.ok || (w === this.width && h === this.height && W === this.outWidth && H === this.outHeight)) return;
        this.release();
        const gl = this.gl;
        [this.width, this.height, this.outWidth, this.outHeight] = [w, h, W, H];
        this.src = this._target(w, h, gl.RGBA8, gl.NEAREST);
        this.hist = [0, 1].map(() => this._target(W, H, gl.RGBA16F, gl.LINEAR)); this.locks = this.hist.map((h) => { const t = this._target(W, H, gl.RGBA16F, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, h.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, t.tex, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return t; }); this.was = [0, 1].map(() => this._target(w, h, gl.RG32F, gl.NEAREST)); this.move = this._target(w, h, gl.RGBA16F, gl.NEAREST);
        this.jitter = makeJitterState(W / w);
        this.reset();
    }

    /** Its textures given back; the next resize makes them again. */
    release() {
        for (const t of [this.src, ...this.hist, ...this.was, this.move, this.bare, ...this.locks]) if (t) { this.gl.deleteFramebuffer(t.fbo); this.gl.deleteTexture(t.tex); }
        this.src = this.move = this.bare = null; this.hist = []; this.was = []; this.locks = []; this.width = this.height = this.outWidth = this.outHeight = 0; this.last = this.now = null; this.movers?.clear();
    }

    /** Forget the history: the next frame starts one. */
    reset() { this.last = null; this.still = 0; this.movers.clear(); }

    get inputFBO() { return this.src && this.src.fbo; }
    /** Is the picture still gathering? A frame skipped because nothing moved would leave it at what it has. */
    get settling() { return !!this.src && this.still < this.jitter.phaseCount; }

    /** This frame's jitter into the camera's matrices. `jitter` overrides the sequence (tests). */
    begin(camera, jitter = null) {
        if (!this.ok || !this.src) return;
        const [jx, jy] = jitter || jitterCurrent(this.jitter), vp = Float32Array.from(camera.viewProj), e = camera.viewEye || camera.position;
        this.now = { vp, proj: camera.projMatrix && Float32Array.from(camera.projMatrix), jit: [jx, jy], eye: [e.x, e.y, e.z] };
        this.viewProj = vp; this.veiled = false;
        for (const m of [camera.viewProj, camera.projMatrix]) if (m) shift(m, 2 * jx / this.width, 2 * jy / this.height);
        if (!jitter) advanceJitter(this.jitter);
    }

    /** What is see-through is about to be drawn into `fbo`, the scene's, and before the copy render() is given: this is how it looks without. Once a frame, and only when there is such a thing. */
    under(fbo) {
        if (!this.viewProj) return;
        const gl = this.gl, { width: w, height: h } = this; this.bare ??= this._target(w, h, gl.RGBA16F, gl.NEAREST);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.bare.fbo); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); this.veiled = true;
    }

    end(camera) {
        if (!this.viewProj) return;
        camera.viewProj.set(this.now.vp); if (this.now.proj) camera.projMatrix.set(this.now.proj);
        this.viewProj = null;
    }

    /** The scene's depth; for what is see-through, its colours before that was drawn and after; and bloomPass's outlineLook(), to have the outlines drawn here. */
    render(depthTex, solidTex = null, fullTex = null, look = null) {
        if (!this.ok || !this.src || !this.now) return;
        const gl = this.gl, now = this.now, last = this.last, r = fsr2Reprojection(now.vp, last ? last.vp : now.vp, now.eye, last ? last.eye : now.eye);
        if (!r) return;
        this.still = last && last.vp.every((v, i) => v === now.vp[i]) ? this.still + 1 : 0;
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE); gl.colorMask(true, true, true, true);
        gl.bindVertexArray(this.vao);
        const on = (k, fbo, w, h, texs) => { const P = this.prog[k]; gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h); texs.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.at(n), i); }); return P.at; };
        let at = on("depth", this.was[0].fbo, this.width, this.height, [["uDepth", depthTex]]);
        gl.uniform2f(at("uToInvW"), ...r.toInvW); gl.drawArrays(gl.TRIANGLES, 0, 3);
        // the movers' boxes, over the scene's depth
        const [boxes, n] = last ? this.movers.moved(now.eye, last.eye) : [null, 0];
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.move.fbo); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        if (n) {
            at = on("movers", this.move.fbo, this.width, this.height, [["uDepth", depthTex]]);
            gl.uniformMatrix4fv(at("uSee"), false, Float32Array.from(r.see)); gl.uniform2f(at("uShift"), 2 * now.jit[0] / this.width, 2 * now.jit[1] / this.height); gl.uniform2f(at("uJit"), ...now.jit);
            gl.uniformMatrix4fv(at("uPlace"), false, Float32Array.from(r.place)); gl.uniformMatrix4fv(at("uSeeWas"), false, Float32Array.from(r.seeWas));
            gl.bindVertexArray(this.boxes.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.boxes.buf); gl.bufferData(gl.ARRAY_BUFFER, boxes.subarray(0, n * MOVER_FLOATS), gl.STREAM_DRAW);
            gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, n); gl.cullFace(gl.BACK); gl.disable(gl.CULL_FACE);
            gl.bindBuffer(gl.ARRAY_BUFFER, null); gl.bindVertexArray(this.vao);
        }
        // and whoever knows better than a box where its own pixels were
        if (last && this.also.length) {
            const v = { see: Float32Array.from(r.see), seeWas: Float32Array.from(r.seeWas), place: Float32Array.from(r.place), eye: now.eye, eyeWas: last.eye, jit: now.jit, shift: [2 * now.jit[0] / this.width, 2 * now.jit[1] / this.height], toInvW: r.toInvW };
            gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, depthTex); for (const draw of this.also) draw(v); gl.bindVertexArray(this.vao);
        }
        this.boxesDrawn = n; this.movers.turn();
        at = on("accum", this.hist[0].fbo, this.outWidth, this.outHeight, [["uTex", this.src.tex], ["uDepth", depthTex], ["uHist", this.hist[1].tex], ["uWas", this.was[1].tex], ["uMove", this.move.tex], ["uSolid", solidTex], ["uFull", fullTex], ["uLocks", this.locks[1].tex], ["uIs", this.was[0].tex], ["uUnder", this.veiled ? this.bare.tex : null]]); gl.uniform1i(at("uVeiled"), this.veiled ? 1 : 0);
        gl.uniform2f(at("uOut"), this.outWidth, this.outHeight); gl.uniform2f(at("uJit"), ...now.jit); gl.uniform2f(at("uJitWas"), ...(last || now).jit); gl.uniform2f(at("uToInvW"), ...r.toInvW);
        gl.uniformMatrix4fv(at("uBack"), false, Float32Array.from(r.back)); gl.uniformMatrix4fv(at("uBackSky"), false, Float32Array.from(r.sky)); gl.uniform1i(at("uFresh"), last ? 0 : 1); gl.uniform1f(at("uLife"), FSR2_LOCK_ROUNDS / this.jitter.phaseCount); gl.uniform1i(at("uThin"), solidTex && fullTex ? 1 : 0); gl.uniform1i(at("uLines"), look && fullTex ? 1 : 0);
        gl.uniform1f(at("uStep"), last ? Math.hypot(...now.eye.map((v, i) => v - last.eye[i])) * Math.hypot(now.vp[1], now.vp[5], now.vp[9]) * this.height / 2 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (look && fullTex) { at = on("last", this.outputFBO || null, this.outWidth, this.outHeight, [["uTex", this.hist[0].tex], ["uLines", this.locks[0].tex]]); setInk(gl, at, look); }
        else at = on("rcas", this.outputFBO || null, this.outWidth, this.outHeight, [["uTex", this.hist[0].tex]]);
        gl.uniform1f(at("uSharp"), this.sharpness); gl.drawArrays(gl.TRIANGLES, 0, 3);
        for (let i = 9; i >= 0; i--) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }
        gl.bindVertexArray(null);
        this.hist.reverse(); this.locks.reverse(); this.was.reverse(); this.last = now; this.now = null;
    }
}
