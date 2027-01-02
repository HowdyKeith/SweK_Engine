// WebGLEngine/render/rainGardenGpu.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/rainGardenGpu-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 1 (committed at 9a5958710, before this file existed).
//
// THE RAIN GARDEN ON THE CARD. world/rainGarden.mjs written again in WGSL, constant for constant: a full-screen pass casts one ray a pixel into the garden (ground, puddles, rings, sky, predator), and a second pass draws every
// falling drop as the streak it leaves in the frame, faint because the drop is anywhere in it for only part of the time. The SAME two passes draw the fly's six cube faces and a person's view, so the fly and the person see one
// rain. The faces are 16-bit floats: a streak changes a pixel by one or two parts in 255, which 8 bits would round away. Takes a raw GPUDevice. No node import, no DOM.
"use strict";
import { GARDEN, GRID, RING_GRID, RING_WORDS, DIFFUSE_REFLECT, TRAPPED, makeWater, ringAges, dropAt } from "../world/rainGarden.mjs";
import { TREE, PART, SLABS, orderParts, slabOf } from "../world/swayTree.mjs";
import { CLOUDS } from "../world/cloudSky.mjs";
import { POND } from "../world/pondWater.mjs";
import { SHADE, SHADE_WORDS, LEVEL_AT } from "../world/treeShade.mjs";
import { FACES } from "./cubeBake.js";
import { paneFrame, MIRROR } from "../world/pondMirror.mjs";

const G = GARDEN, C = CLOUDS, O = POND, f = (x) => { const s = String(x); return /[.e]/.test(s) ? s : s + ".0"; }, v3 = (a) => `vec3f(${a.map(f).join(", ")})`;
/** Segments a streak is cut into along its fall, and the least half-width of a streak in pixels (a thinner drop is drawn this wide and fainter by as much). */
export const STREAK = Object.freeze({ segments: 6, leastHalfPx: 0.6 });
/** The extra bodies a person's view may show and the fly never does (its own body): at most this many spheres. */
export const MAX_BODIES = 10;   // two flies of five (brain/flyRainLife.mjs's flyBodies, brain/flySuitor.mjs's herBodies)
export const VIEW_FLOATS = 76 + 8 * MAX_BODIES + 4 * POND.waves;

// a box's 36 corners, each side's two triangles wound the same way seen from outside
function boxCorners() { const out = []; for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const b = (a + 1) % 3, c = (a + 2) % 3; for (const [u, v] of s > 0 ? [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] : [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]]) { const p = [0, 0, 0]; p[a] = s; p[b] = u; p[c] = v; out.push(v3(p)); } } return out.join(", "); }

/** The world in WGSL, shared by all passes. */
export const WORLD_WGSL = /* wgsl */ `
struct Body { at: vec4f, col: vec4f };
struct View { eye: vec3f, ang: f32, fwd: vec3f, t: f32, right: vec3f, least: f32, up: vec3f, wetOn: f32, ball: vec4f, ringsOn: f32, gain: f32, exposure: f32, bodies: f32, light: vec4f, body: array<Body, ${MAX_BODIES}>, flash: vec4f, wind: vec4f, sky: array<vec4f, 3>, pond: vec4f, waves: array<vec4f, ${O.waves}>, caster: vec4f, canopy: vec4f, pane: array<vec4f, 4> };   // pane: the picture of what the pond can mirror (world/pondMirror.mjs's paneFrame): the way it looks and how wide its pixels are, an angle (0: no picture); its right and up, each over its square, and with the first how often it is halved; how far off the image is taken to be; canopy: the corner of the tree's shadow map (x, z), the sun's light it takes from (0: no shadow); caster: the ball that throws a shadow (radius 0: none); pond: whether there is one, then the open sky's light and the sun's that it takes from; waves: each ripple's k along x and z (per cm), its slope, its phase; sky: whether there are clouds, the noise where they begin, the open sky's light, the sun's; the way to the sun, how grey; what part of the low sheet and of the veil is overhead; wind: how far (cm, along x and z) a drop drifts in the frame; light: a flash's cloud, ground, glow and the channel's height as an angle; flash: the way it stands (x, z), how white its channel and its branches are
@group(0) @binding(0) var<uniform> V: View;
@group(0) @binding(1) var<storage, read> film: array<f32>;
@group(0) @binding(2) var<storage, read> rings: array<vec4f>;
@group(0) @binding(3) var<storage, read> leaves: array<f32>;   // world/treeShade.mjs's map, level after level
@group(0) @binding(4) var glass: texture_2d<f32>;   // the picture V.pane is about, each level half as fine as the one before
@group(0) @binding(5) var smoothly: sampler;
fn smooth1(t: f32) -> f32 { return t * t * (3.0 - 2.0 * t); }
fn hash3(a: i32, b: i32, c: i32) -> f32 {
    var h = (bitcast<u32>(a) * 0x8da6b343u) ^ (bitcast<u32>(b) * 0xd8163841u) ^ (bitcast<u32>(c) * 0xcb1ab31fu);
    h = (h ^ (h >> 16u)) * 0x7feb352du; h = (h ^ (h >> 15u)) * 0x846ca68bu; h = h ^ (h >> 16u);
    return f32(h >> 8u) / 16777216.0;
}
fn valueNoise(x: f32, y: f32, s: i32) -> f32 {
    let fx = floor(x); let fy = floor(y); let ix = i32(fx); let iy = i32(fy); let u = smooth1(x - fx); let v = smooth1(y - fy);
    return mix(mix(hash3(ix, iy, s), hash3(ix + 1, iy, s), u), mix(hash3(ix, iy + 1, s), hash3(ix + 1, iy + 1, s), u), v);
}
fn survives(wave: f32, foot: f32) -> f32 { return clamp(wave / (2.0 * foot + 1e-9) - 1.0, 0.0, 1.0); }
fn fbm(x: f32, y: f32, s: i32, octaves: i32, wave: f32, foot: f32) -> f32 {
    var sum = 0.0; var amp = 0.5; var tot = 0.0; var w = wave;
    for (var o = 0; o < octaves; o++) { let k = survives(w, foot); if (k > 0.0) { sum += amp * k * (valueNoise(x / w, y / w, s + o * 17) - 0.5); } tot += amp; amp *= 0.55; w *= 0.47; }
    return 0.5 + sum / tot;
}
fn encode1(x: f32) -> f32 { let v = clamp(x, 0.0, 1.0); if (v <= 0.0031308) { return 12.92 * v; } return 1.055 * pow(v, 1.0 / 2.4) - 0.055; }
fn encode(c: vec3f) -> vec3f { return vec3f(encode1(c.x), encode1(c.y), encode1(c.z)); }
fn fresnel(c: f32) -> f32 { let n = ${f(G.water)}; let t = sqrt(max(0.0, 1.0 - (1.0 - c * c) / (n * n))); let a = (c - n * t) / (c + n * t); let b = (t - n * c) / (t + n * c); return 0.5 * (a * a + b * b); }
fn wetAlbedo(a: vec3f) -> vec3f { return ${f((1 - DIFFUSE_REFLECT) * (1 - TRAPPED))} * a / (vec3f(1.0) - ${f(TRAPPED)} * a); }
fn gridAt(i: i32, j: i32) -> f32 { return film[u32(clamp(j, 0, ${GRID - 1}) * ${GRID} + clamp(i, 0, ${GRID - 1}))]; }
fn filmAt(x: f32, z: f32) -> f32 {
    let u = (x + ${f(G.rainHalf)}) / ${f(G.gridCell)} - 0.5; let v = (z + ${f(G.rainHalf)}) / ${f(G.gridCell)} - 0.5; let i = i32(floor(u)); let j = i32(floor(v)); let a = u - floor(u); let b = v - floor(v);
    return mix(mix(gridAt(i, j), gridAt(i + 1, j), a), mix(gridAt(i, j + 1), gridAt(i + 1, j + 1), a), b);
}
fn ringSlopeAt(x: f32, z: f32, foot: f32) -> vec2f {
    let k = survives(${f(G.ringWave)}, foot); var out = vec2f(0.0); if (V.ringsOn < 0.5 || k <= 0.0) { return out; }
    let ci = i32(floor((x + ${f(G.rainHalf)}) / ${f(G.ringCell)})); let cj = i32(floor((z + ${f(G.rainHalf)}) / ${f(G.ringCell)}));
    for (var j = max(0, cj - 2); j <= min(${RING_GRID - 1}, cj + 2); j++) { for (var i = max(0, ci - 2); i <= min(${RING_GRID - 1}, ci + 2); i++) { for (var s = 0; s < ${G.ringSlots}; s++) {
        let q = rings[u32((j * ${RING_GRID} + i) * ${G.ringSlots} + s)]; let age = q.z; if (!(age >= 0.0 && age < ${f(G.ringLife)})) { continue; }
        let d = vec2f(x - q.x, z - q.y); let r = length(d); if (r >= ${f(G.ringReach)} || r < 1e-4) { continue; }
        let front = ${f(G.ringSpeed)} * age; let u = (r - front) / ${f(G.ringWidth)}; let p = 1.0 - age / ${f(G.ringLife)};
        out += d * (k * ${f(G.ringSlope)} * min(1.5, q.w / 2.0) * p * p * exp(-u * u) * sin(6.283185307179586 * (r - front) / ${f(G.ringWave)}) / (1.0 + front / 2.0) / r);
    } } }
    return out;
}
fn skyAt(d: vec3f, foot: f32) -> f32 { let s = max(0.0, d.y); let h = 1.0 / (s + 0.12); return ${f(G.zenith)} * (1.0 + 2.0 * s) / 3.0 * (0.72 + 0.56 * fbm(d.x * h + V.t * 0.02, d.z * h, 901, 4, 1.4, foot * h * h * 1.2)); }
fn skyLit(d: vec3f, foot: f32) -> f32 {
    let s = skyAt(d, foot); if (V.light.y <= 0.0) { return s; }
    return s * (1.0 + V.light.x) + ${f(G.zenith * (7 / 9))} * V.light.z * glowAt(d);
}
fn reach(s: f32, H: f32) -> f32 { let q = H * (${f(2 * C.earth)} + H); return q / (sqrt(${f(C.earth * C.earth)} * s * s + q) + ${f(C.earth)} * s); }
fn lowNoise(p: vec2f, foot: f32) -> f32 { return fbm(p.x, p.y, ${C.lowSeed}, ${C.octaves}, ${f(C.wave)}, foot); }
fn dense(n: f32) -> f32 { return clamp((n - V.sky[0].y) / ${f(C.soft)}, 0.0, 1.0); }
fn unseen(foot: f32) -> f32 { var lost = 0.0; var all = 0.0; var amp = 0.5; var w = ${f(C.wave)}; for (var o = 0; o < ${C.octaves}; o++) { let k = survives(w, foot); lost += amp * amp * (1.0 - k * k); all += amp * amp; amp *= 0.55; w *= 0.47; } return ${f(C.spread)} * sqrt(lost / all); }
fn cloudColour(d: vec3f, foot: f32) -> vec3f {
    let open = V.sky[0].z; let sun = V.sky[0].w; let D = V.sky[1].xyz; let grey = V.sky[1].w; let s = max(0.0, d.y); let a = reach(s, ${f(C.low)}); let b = reach(s, ${f(C.high)}); let ma = max(0.03, s + a / ${f(C.earth)}); let mb = max(0.03, s + b / ${f(C.earth)});
    let e3 = vec3f(d.x, s, d.z); let ang = 2.0 * asin(min(1.0, 0.5 * length(e3 - D))); let glow = exp(-ang / ${f(C.glow)}); let q = 1.0 - s;
    let p = V.sky[2].xy + a * d.xz; let wide = foot * a / ma; let n = lowNoise(p, wide); let blur = unseen(wide);
    let r = V.sky[2].zw + b * d.xz; let v = clamp((fbm(r.x, r.y, ${C.veilSeed}, ${C.veilOctaves}, ${f(C.veilWave)}, foot * b / mb) - ${f(C.veilFrom)}) / ${f(C.veilSoft)}, 0.0, 1.0); let thin = 1.0 - exp(-${f(C.veilSigma)} * v / max(0.2, mb));
    let clear = open * (0.42 + 0.55 * q * q * q) + sun * 0.55 * glow; let milk = open * 0.95 + sun * (0.25 + 0.6 * glow); let haze = open * mix(0.95, ${f(3 / 7)}, grey) + sun * 0.2; let hazy = 1.0 - exp(-a / ${f(C.haze)}); var cloud = 0.0; var gap = 0.0;
    var near = vec3f(0.0); if (sun > 0.0 && n + ${f(C.nodes[4])} * blur > V.sky[0].y) { let way = D.xz * (0.5 / D.y); near = vec3f(${C.taps.map((x, i) => `lowNoise(p + way * ${f(x)}, max(wide, ${f(0.02 * (i + 1))}))`).join(", ")}); }
    let nodes = array<f32, 5>(${C.nodes.map(f).join(", ")});
    for (var i = 0; i < 5; i++) {
        let u = nodes[i] * blur; let m = n + u; let e = dense(m); let clear1 = exp(-${f(C.sigma)} * e / ma); let deep = 0.5 * e + ${C.tapShare.map((x, i) => `${f(x)} * dense(near.${"xyz"[i]} + u)`).join(" + ")}; gap += clear1 / 5.0;
        cloud += (1.0 - clear1) / 5.0 * (open * mix(1.0, ${f(3 / 7)} * (1.0 + 2.0 * s), grey) * (1.28 - 0.56 * m) * (1.0 - 0.3 * (1.0 - grey) * e) + sun * (0.75 + 0.6 * glow) / (1.0 + ${f(C.thick * C.sigma)} * deep));
    }
    var disc = 0.0; if (sun > 0.0) { let k = min(1.0, ${f(2 * C.sunR)} / foot); disc = clamp((${f(C.sunR)} + foot / 2.0 - ang) / foot, 0.0, 1.0) * k * k * min(1.0, ${f(C.dazzle)} * gap * exp(-${f(C.veilSigma)} * v)) * (1.0 - hazy); }
    return mix(${f(C.unit)} * mix(mix(clear * ${v3(C.blue)}, milk * ${v3(C.white)}, thin) * gap + cloud * ${v3(C.white)}, haze * ${v3(C.white)}, hazy), vec3f(1.2), disc);
}
fn glowAt(d: vec3f) -> f32 {
    let a = max(0.0, d.x * V.flash.x + d.z * V.flash.y); let el = min(V.light.w, atan2(max(0.0, d.y), a + 1e-6)); let c = cos(el); let q = d.x * c * V.flash.x + d.y * sin(el) + d.z * c * V.flash.y; return exp(-acos(clamp(q, -1.0, 1.0)) * ${f(180 / (Math.PI * G.glowDeg))});
}
fn skyColour(d: vec3f, foot: f32) -> vec3f {
    if (V.sky[0].x < 0.5) { return skyLit(d, foot) * ${v3(G.skyTint)}; }
    var c = cloudColour(d, foot); if (V.light.z > 0.0) { c = c * (1.0 + V.light.x) + ${f(G.zenith * (7 / 9))} * V.light.z * glowAt(d) * ${v3(G.skyTint)}; } return c;
}
fn soilAt(x: f32, z: f32, foot: f32) -> vec3f {
    let a = fbm(x, z, 11, 6, 9.0, foot); let m = 0.85 * smooth1(clamp((fbm(x, z, 71, 3, 40.0, foot) - 0.52) * 9.0, 0.0, 1.0)); let t = clamp((a - 0.5) * 2.4 + 0.42, 0.0, 1.0); let g = 1.5 * (0.55 + 0.9 * (a - 0.05));
    return (0.4 + 1.2 * fbm(x, z, 211, 3, 0.4, foot)) * mix(mix(${v3(G.soilLow)}, ${v3(G.soilHigh)}, t), ${v3(G.moss)} * g, m);
}
fn lowAt(x: f32, z: f32, foot: f32) -> f32 { return smooth1(clamp((0.5 - fbm(x, z, 131, 3, 14.0, foot)) * 8.0 + 0.2, 0.0, 1.0)); }
fn shoreAt(x: f32, z: f32, foot: f32) -> f32 { let u = (x - ${f(O.at[0])}) / ${f(O.half[0])}; let v = (z - ${f(O.at[1])}) / ${f(O.half[1])}; return ${f(O.half[1])} * (1.0 - sqrt(u * u + v * v) + ${f(O.wobble)} * (fbm(x, z, ${O.wobbleSeed}, 2, ${f(O.wobbleWave)}, foot) - 0.5)); }
fn ballLinear(ny: f32) -> vec3f { return ${v3(G.ballAlbedo)} * (${f(G.zenith * (7 / 9))} * (0.5 + 0.5 * ny) * 0.9 + 0.02) * (1.0 + V.light.y); }
fn hitFrom(b: vec4f, eye: vec3f, d: vec3f) -> f32 { if (b.w <= 0.0) { return -1.0; } let o = eye - b.xyz; let h = dot(o, d); let q = h * h - (dot(o, o) - b.w * b.w); if (q < 0.0) { return -1.0; } let s = -h - sqrt(q); if (s > 0.0) { return s; } return -1.0; }
fn sunHidden(x: f32, z: f32, foot: f32) -> f32 {
    if (V.caster.w <= 0.0) { return 0.0; } let v = V.caster.xyz - vec3f(x, 0.0, z); let r = V.caster.w; let s = dot(v, V.sky[1].xyz); if (s <= 0.0) { return 0.0; } let w = max(max(${f(C.sunR)} * s, foot / 2.0), 1e-6); let k = w / r; return clamp((r + w - length(v - s * V.sky[1].xyz)) / (2.0 * w), 0.0, 1.0) * select(6.0 * k / ((1.0 + k) * (1.0 + k) * (1.0 + k)), 1.0 / (1.0 + k * k / 3.0), k < 1.0);
}
fn leafAt(l: i32, i: i32, j: i32) -> f32 { let m = ${SHADE.n} >> u32(l); if (i < 0 || j < 0 || i >= m || j >= m) { return 1.0; } var at = array<i32, ${SHADE.levels}>(${LEVEL_AT.slice(0, SHADE.levels).join(", ")}); return leaves[at[l] + j * m + i]; }
fn leafLevel(l: i32, x: f32, z: f32) -> f32 { let c = ${f(SHADE.cell)} * f32(1 << u32(l)); let u = vec2f(x - V.canopy.x, z - V.canopy.y) / c - 0.5; let i = vec2i(floor(u)); let a = u - floor(u); return mix(mix(leafAt(l, i.x, i.y), leafAt(l, i.x + 1, i.y), a.x), mix(leafAt(l, i.x, i.y + 1), leafAt(l, i.x + 1, i.y + 1), a.x), a.y); }
fn leafLost(x: f32, z: f32, foot: f32) -> f32 {
    if (V.canopy.z <= 0.0) { return 0.0; } let l = clamp(log2(max(foot, 1e-6) / ${f(SHADE.cell)}), 0.0, ${f(SHADE.levels - 1)}); let a = i32(floor(l)); var p = leafLevel(a, x, z); let t = l - floor(l); if (t > 0.0) { p = mix(p, leafLevel(a + 1, x, z), t); } if (p >= 1.0) { return 0.0; } return V.canopy.z * (1.0 - p) * (1.0 - sunHidden(x, z, foot));
}
fn shade(x: f32, z: f32, foot: f32) -> f32 {
    var lost = leafLost(x, z, foot); if (V.caster.w <= 0.0) { return lost; } let v = V.caster.xyz - vec3f(x, 0.0, z); let r = V.caster.w; let q = dot(v, v); lost += V.pond.z * clamp(v.y * r * r / (q * sqrt(q)), 0.0, 1.0); if (V.pond.w > 0.0) { lost += V.pond.w * sunHidden(x, z, foot); } return lost;
}
// what the pane shows, as light times the share covered and that share, along unit e from x on the water, far from the eye. It is looked up where the ray passes the trunk, or is as high as the pane's parts are on average, whichever comes first
fn imageAt(x: vec3f, e: vec3f, far: f32, wider: f32, stop: f32) -> vec4f {
    let to = V.pane[3].xyz - x; let away = length(to.xz); let on = dot(e.xz, to.xz) / away; var s = to.y / e.y; if (on > 1e-4) { s = min(s, away / on); } if (stop > 0.0 && stop < s) { return vec4f(0.0); }
    let q = x + s * e - vec3f(V.eye.x, -V.eye.y, V.eye.z); let w = dot(q, V.pane[0].xyz); let at = vec2f(dot(q, V.pane[1].xyz), dot(q, V.pane[2].xyz)) / max(w, 1e-6); if (w <= 0.0 || max(abs(at.x), abs(at.y)) > 1.0) { return vec4f(0.0); }
    let c = w / length(q); let wide = (V.ang + wider * s / (far + s)) / (V.pane[0].w * c * sqrt(c)); return textureSampleLevel(glass, smoothly, vec2f(0.5 + 0.5 * at.x, 0.5 - 0.5 * at.y), clamp(log2(max(wide, 1e-6)) - 0.8, 0.0, V.pane[1].w));
}
// pondMirror's image(): what one of the five shares of a look sees standing by the pond. g: the slope at x, z; h: the look's way along the ground; bend: how the slope changes along it, per cm
fn imageOf(share: i32, x: f32, z: f32, d: vec3f, dist: f32, h: vec2f, along: f32, g: vec2f, bend: vec2f, left: f32, stop: f32) -> vec4f {
    var shares = array<f32, 20>(${MIRROR.shares.map(f).join(", ")}); let wider = ${f(MIRROR.blur)} * left + ${f((2 * MIRROR.bend) / MIRROR.steps)} * length(bend) * along; var all = vec4f(0.0);
    for (var i = 0; i < ${MIRROR.steps}; i++) {
        let o = ((f32(i) + 0.5) / ${f(MIRROR.steps)} - 0.5) * along; let lean = g + o * bend + select(0.0, shares[${MIRROR.steps} * share + i], left > 1e-4) * left * h; let back = dist * d + o * vec3f(h.x, 0.0, h.y); let far = length(back); let v = back / far;
        let n = vec3f(-lean.x, 1.0, -lean.y) / sqrt(1.0 + dot(lean, lean)); var r = v + 2.0 * clamp(-dot(v, n), 0.001, 1.0) * n; r.y = max(0.001, r.y); all += imageAt(vec3f(x + o * h.x, 0.0, z + o * h.y), normalize(r), far, wider, stop);
    } return all / ${f(MIRROR.steps)};
}
fn waterColour(x: f32, z: f32, d: vec3f, dist: f32, soil: vec3f, edge: f32, light: f32) -> vec3f {
    let h = d.xz / max(1e-6, length(d.xz)); let across = dist * V.ang; let along = across / max(1e-3, -d.y); let near = clamp(edge / ${f(O.calmShore)}, 0.0, 1.0); var g = ringSlopeAt(x, z, across / sqrt(max(1e-3, -d.y))); var lost = 0.0; var bend = vec2f(0.0);
    for (var i = 0; i < ${O.waves}; i++) { let w = V.waves[i]; let k = length(w.xy); let to = dot(w.xy, h) / k; let side = abs(w.x * h.y - w.y * h.x) / k; let m = survives(${f(2 * Math.PI)} / k, abs(to) * along + side * across); let s = near * w.z; let turn = dot(w.xy, vec2f(x, z)) + w.w; bend -= w.xy * (m * s * to * sin(turn)); g += w.xy * (m * s * cos(turn) / k); lost += 0.5 * s * s * (1.0 - m * m) * to * to; }
    let left = sqrt(lost); let nodes = array<f32, 5>(${O.nodes.map(f).join(", ")}); var out = vec3f(0.0); var all = 0.0; var through = 0.0; var tree = vec4f(0.0);
    for (var i = 0; i < 5; i++) {
        let p = g + nodes[i] * left * h; let l = 1.0 / sqrt(1.0 + dot(p, p)); let n = vec3f(-p.x, 1.0, -p.y) * l; let c = clamp(-dot(d, n), 0.001, 1.0); let w = c / l; let F = fresnel(c); var r = d + 2.0 * c * n; r.y = max(0.001, r.y); let e = normalize(r);
        let b = hitFrom(V.ball, vec3f(x, 0.0, z), e); var seen = vec3f(0.0); if (b > 0.0) { seen = ballLinear((b * e.y - V.ball.y) / V.ball.w); } else { seen = skyColour(e, 2.0 * V.ang + 1.6 * left); }
        if (V.pane[0].w > 0.0 && (i == 0 || left > 1e-4)) { tree = imageOf(i, x, z, d, dist, h, along, g, bend, left, b); }
        out += w * F * (seen * (1.0 - tree.a) + tree.rgb); through += w * (1.0 - F); all += w;
    }
    return (out + through * light * mix(${v3(O.deep)}, wetAlbedo(soil), exp(-2.0 * clamp(${f(O.bank)} * edge, 0.0, ${f(O.deepest)}) / ${f(O.murk)}))) / all;
}
fn groundColour(x: f32, z: f32, d: vec3f, dist: f32) -> vec3f {
    let down = max(1e-3, -d.y); let foot = dist * V.ang / sqrt(down); let a = soilAt(x, z, foot); var mm = 0.0; if (V.wetOn > 0.5) { mm = filmAt(x, z); }
    var wet = clamp(mm / ${f(G.fullFilm)}, 0.0, 1.0); var edge = -1e6; if (V.pond.x > 0.5) { edge = shoreAt(x, z, foot); wet = max(wet, clamp(1.0 + edge / ${f(O.rim)}, 0.0, 1.0)); } let pool = smooth1(clamp((mm - ${f(G.fullFilm)}) / ${f(G.puddleBand)}, 0.0, 1.0)) * lowAt(x, z, foot); let shine = 0.35 * wet * (1.0 - pool) + pool; let light = ${f(G.zenith * (7 / 9))} * (1.0 + V.light.y - shade(x, z, foot));
    var F = 0.0; var mirror = vec3f(0.0);
    if (shine > 0.0) {
        let g = ringSlopeAt(x, z, foot); let n = vec3f(-g.x, 1.0, -g.y) / sqrt(1.0 + dot(g, g)); let c = clamp(-dot(d, n), 0.001, 1.0); var r = d + 2.0 * c * n; r.y = max(0.001, r.y);
        F = fresnel(c); mirror = skyColour(r, V.ang * 2.0);
    }
    let land = mix(a, wetAlbedo(a), wet) * light * (1.0 - pool * F) + mirror * F * shine; let water = clamp(edge / max(0.3, foot) + 0.5, 0.0, 1.0); if (water <= 0.0) { return encode(land); }
    return encode(mix(land, waterColour(x, z, d, dist, a, edge, light), water));
}
fn hitBall(b: vec4f, d: vec3f) -> f32 { return hitFrom(b, V.eye, d); }
fn ballColour(ny: f32) -> vec3f { return encode(ballLinear(ny)); }
fn look(d: vec3f) -> vec3f {
    var g = 1e9; if (d.y < 0.0) { g = min(${f(G.farthest)}, -V.eye.y / d.y); }
    var best = hitBall(V.ball, d); var col = vec3f(0.0); var have = false;
    if (best > 0.0 && best < g) { col = ballColour((V.eye.y + best * d.y - V.ball.y) / V.ball.w); have = true; } else { best = g; }
    for (var i = 0; i < i32(V.bodies); i++) { let b = V.body[i]; let s = hitBall(b.at, d); if (s > 0.0 && s < best) { best = s; have = true; let n = (V.eye + s * d - b.at.xyz) / b.at.w; let m = max(0.0, dot(reflect(d, n), vec3f(0.0, 1.0, 0.0))); col = encode(b.col.rgb * (${f(G.zenith * (7 / 9))} * (0.55 + 0.45 * n.y) + 0.02) * (1.0 + V.light.y) + vec3f(b.col.a * pow(m, 20.0))); } }
    if (have) { return col; }
    if (g < 1e9) { return groundColour(V.eye.x + g * d.x, V.eye.z + g * d.z, d, g); }
    return encode(skyColour(d, V.ang));
}
`;
/** The full-screen pass: one ray a pixel. */
export const BACK_WGSL = WORLD_WGSL + /* wgsl */ `
struct O { @builtin(position) pos: vec4f, @location(0) at: vec2f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> O { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)) * 2.0 - 1.0; return O(vec4f(p, 0.0, 1.0), p); }
@fragment fn fs(o: O) -> @location(0) vec4f { return vec4f(look(normalize(V.fwd + o.at.x * V.right + o.at.y * V.up)), 1.0); }
`;
/** The streaks: one instance a drop (where it starts the frame, its radius, how far it falls), blended over the first pass. */
export const RAIN_WGSL = WORLD_WGSL + /* wgsl */ `
struct O { @builtin(position) pos: vec4f, @location(0) q: vec3f, @location(1) @interpolate(flat) drop: vec3f };
@vertex fn vs(@builtin(vertex_index) i: u32, @location(0) a: vec4f, @location(1) len: f32) -> O {
    let end = max(0.0, a.y - len); let s = f32(i / 2u) / ${f(STREAK.segments)}; var q = vec3f(a.x, mix(a.y, end, s), a.z); let e = q - V.eye; let d = length(e); let flat_ = length(e.xz);
    let half = max(a.w, V.least * d); var side = vec3f(1.0, 0.0, 0.0); if (flat_ > 1e-3) { side = vec3f(-e.z, 0.0, e.x) / flat_; }
    var drop = vec3f(a.w, len, flat_); var tip = vec3f(0.0, half, 0.0);
    if (V.wind.x != 0.0 || V.wind.y != 0.0) { let drift = vec3f(V.wind.x, 0.0, V.wind.y); q += drift * ((a.y - q.y) / len); let e2 = q - V.eye; let fall = vec3f(drift.x, -len, drift.z); let sweep = cross(e2, fall); let wide = length(sweep); if (wide > 1e-6) { side = sweep / wide; } drop = vec3f(a.w, wide, 1.0); tip = -normalize(fall) * half; }
    var p = q + side * half * select(-1.0, 1.0, (i & 1u) == 1u); if (s == 0.0) { p += tip; } if (s == 1.0) { p -= tip; }
    let r = p - V.eye; let w = dot(r, V.fwd) / dot(V.fwd, V.fwd);
    var o: O; o.pos = vec4f(dot(r, V.right) / dot(V.right, V.right), dot(r, V.up) / dot(V.up, V.up), 0.5 * w, w); o.q = q; o.drop = drop; return o;
}
@fragment fn fs(o: O) -> @location(0) vec4f {
    let e = o.q - V.eye; let d = length(e); let dir = e / d; let h = hitBall(V.ball, dir); if (h > 0.0 && h < d) { discard; }
    let r = o.drop.x / d; let half = max(r, V.least); let share = 3.141592653589793 * r * r / (2.0 * half * (o.drop.y * o.drop.z / (d * d) + 2.0 * half));
    let s = 0.5 + asin(clamp(dir.y, -1.0, 1.0)) / 3.141592653589793; let grey = encode1(${f(G.dropPass * G.zenith * (7 / 9))} * (s + (1.0 - s) * ${f(G.groundMean)}) * (1.0 + V.light.y));
    return vec4f(vec3f(grey), clamp(share * V.gain, 0.0, 1.0));
}
`;

/** A flash's channel and branches: one instance a segment (each end in cm, half its width as an angle, whether it is the channel), white, over the sky and under the rain; the ground, the predator and a person's bodies hide it. */
export const BOLT_WGSL = WORLD_WGSL + /* wgsl */ `
struct O { @builtin(position) pos: vec4f, @location(0) e: vec3f, @location(1) across: f32, @location(2) @interpolate(flat) half: f32, @location(3) @interpolate(flat) white: f32 };
@vertex fn vs(@builtin(vertex_index) i: u32, @location(0) a: vec4f, @location(1) b: vec4f) -> O {
    let p = a.xyz - V.eye; let q = b.xyz - V.eye; let along = normalize(q - p); let mid = normalize(p + q); let side = normalize(cross(along, mid)); let end = (i & 2u) == 2u; let c = select(p, q, end); let far = length(c);
    let wide = a.w + V.ang; let s = select(-1.0, 1.0, (i & 1u) == 1u); let r = c + side * (s * wide * far) + along * (select(-1.0, 1.0, end) * 0.5 * a.w * far); let w = dot(r, V.fwd) / dot(V.fwd, V.fwd);
    var o: O; o.pos = vec4f(dot(r, V.right) / dot(V.right, V.right), dot(r, V.up) / dot(V.up, V.up), 0.5 * w, w); o.e = r; o.across = s * wide; o.half = a.w; o.white = select(V.flash.w, V.flash.z, b.w > 0.5); return o;
}
@fragment fn fs(o: O) -> @location(0) vec4f {
    let d = normalize(o.e); if (d.y <= 0.0 || hitBall(V.ball, d) > 0.0) { discard; } for (var i = 0; i < i32(V.bodies); i++) { if (hitBall(V.body[i].at, d) > 0.0) { discard; } }
    let px = V.ang * dot(d, normalize(V.fwd)); return vec4f(1.0, 1.0, 1.0, o.white * clamp((o.half - abs(o.across)) / px + 0.5, 0.0, 1.0));
}
`;

/**
 * The tree: one instance a part (world/swayTree.mjs's PART words), a box round it grown by a pixel, its far sides drawn, and in each pixel coverPart again: the share of the pixel the part covers, laid over what is there. The parts come far to near.
 */
export const TREE_WGSL = WORLD_WGSL + /* wgsl */ `
struct O { @builtin(position) pos: vec4f, @location(0) @interpolate(flat) c: vec4f, @location(1) @interpolate(flat) a: vec4f, @location(2) @interpolate(flat) n: vec4f, @location(3) @interpolate(flat) k: vec4f };
const CORNER = array<vec3f, 36>(${boxCorners()});
@vertex fn vs(@builtin(vertex_index) i: u32, @location(0) c: vec4f, @location(1) a: vec4f, @location(2) n: vec4f, @location(3) k: vec4f) -> O {
    let mirrored = dot(cross(V.right, V.up), V.fwd) > 0.0; let v = CORNER[select(i, i / 3u * 3u + 2u - i % 3u, mirrored)]; let grow = V.ang * (distance(c.xyz, V.eye) + c.w);
    var up = n.xyz; var thick = 0.0; var half = a.w; if (k.x > 0.5) { up = normalize(cross(a.xyz, select(vec3f(0.0, 1.0, 0.0), vec3f(1.0, 0.0, 0.0), abs(a.y) > 0.9))); half = a.w + abs(n.w); thick = half; }
    let r = c.xyz - V.eye + a.xyz * (v.x * (c.w + ${f(TREE.lap)} * thick + grow)) + cross(up, a.xyz) * (v.y * (half + grow)) + up * (v.z * (thick + grow)); let w = dot(r, V.fwd) / dot(V.fwd, V.fwd);
    var o: O; o.pos = vec4f(dot(r, V.right) / dot(V.right, V.right), dot(r, V.up) / dot(V.up, V.up), 0.5 * w, w); o.c = c; o.a = a; o.n = n; o.k = k; return o;
}
fn inside(x: f32, p: f32, w: f32) -> f32 { return max(0.0, min(x + w / 2.0, p) - max(x - w / 2.0, -p)) / w; }
fn part(o: O) -> vec4f {
    // the pixel's own direction, from where it is on the screen: a corner is snapped to a fraction of a pixel, and what is carried from corners is off by as much
    let tall = 2.0 * length(V.up) / V.ang; let d = normalize(V.fwd + (2.0 * o.pos.x / (tall * length(V.right) / length(V.up)) - 1.0) * V.right + (1.0 - 2.0 * o.pos.y / tall) * V.up); let m = V.eye - o.c.xyz; let H = o.c.w; let ad = dot(o.a.xyz, d); let ma = dot(m, o.a.xyz); var share = 0.0; var s = 0.0; var ny = 0.0; var col = ${v3(TREE.leaf)};
    if (o.k.x > 0.5) {
        let q = max(1e-6, 1.0 - ad * ad); let sn = sqrt(q); let md = dot(m, d); let at = (ad * ma - md) / q; let y = (ma - ad * md) / q; if (at <= 0.0) { discard; }
        let l = cross(d, o.a.xyz) / sn; let x = dot(m, l); let r = o.a.w + o.n.w * clamp(y / H, -1.0, 1.0); share = inside(x, r, V.ang * at) * inside(y, H + ${f(TREE.lap)} * r, V.ang * at / sn);
        let u = clamp(x / r, -1.0, 1.0); let v = sqrt(1.0 - u * u); s = max(1e-3, at - r * v / sn); ny = 0.5 + 0.5 * (u * l.y - v * (d.y - ad * o.a.y) / sn); col = ${v3(TREE.bark[0])}; if (o.k.x > 1.5) { col = ${v3(TREE.bark[1])}; } if (o.k.x > 2.5) { col = ${v3(TREE.bark[2])}; }
    } else {
        let dn = dot(d, o.n.xyz); if (abs(dn) < 1e-4) { discard; } s = -dot(m, o.n.xyz) / dn; if (s <= 0.0) { discard; }
        let b = cross(o.n.xyz, o.a.xyz); let bd = dot(b, d); let u = (ma + s * ad) / H; let v = dot(m, b) + s * bd; let along = 1.0 + (ad / dn) * (ad / dn); let fu = V.ang * s / H * sqrt(along); let p = max(-1.0, u - fu / 2.0); let q = min(1.0, u + fu / 2.0); if (q <= p) { discard; }
        let lean = H * ad * bd / (dn * dn * along); let across = V.ang * s / (abs(dn) * sqrt(along)); let fv = sqrt(across * across + lean * (q - p) * lean * (q - p));
        let wide = o.a.w * (1.0 - (p + q) / 8.0 - (p * p + p * q + q * q) / 3.0 + (p + q) * (p * p + q * q) / 16.0); share = (q - p) / fu * inside(v + lean * ((p + q) / 2.0 - u), wide, fv); ny = 0.6 + 0.4 * abs(o.n.y);
        if (o.k.z > 0.5) { col = ${v3(TREE.petal[0])}; } if (o.k.z > 1.5) { col = ${v3(TREE.petal[1])}; } if (o.k.z > 2.5) { col = ${v3(TREE.petal[2])}; }
    }
    if (o.k.z > 3.5) { let w = u32(o.k.z - 3.5); let q = vec3f(f32(w % 32u), f32((w / 32u) % 32u), f32((w / 1024u) % 32u)) / 31.0; col = q * q; }   // a colour of its own: world/swayTree.mjs, ownColour
    if (share <= 0.0 || (d.y < 0.0 && s >= -V.eye.y / d.y)) { discard; } let h = hitBall(V.ball, d); if (h > 0.0 && h <= s) { discard; } for (var i = 0; i < i32(V.bodies); i++) { let g = hitBall(V.body[i].at, d); if (g > 0.0 && g <= s) { discard; } }
    return vec4f(col * (${f(G.zenith * (7 / 9))} * (1.0 + V.light.y) * o.k.y * ny), share);
}
@fragment fn fs(o: O) -> @location(0) vec4f { let c = part(o); return vec4f(encode(c.rgb), c.a); }
@fragment fn fsPane(o: O) -> @location(0) vec4f { let c = part(o); return vec4f(c.rgb * c.a, c.a); }   // for the pond's picture: linear, times the share
`;

/** The pane at half the size: each pixel the mean of four. */
export const HALVE_WGSL = /* wgsl */ `
@group(0) @binding(0) var finer: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(vec2f(f32((i << 1u) & 2u), f32(i & 2u)) * 2.0 - 1.0, 0.0, 1.0); }
@fragment fn fs(@builtin(position) p: vec4f) -> @location(0) vec4f { let i = 2 * vec2i(p.xy); return 0.25 * (textureLoad(finer, i, 0) + textureLoad(finer, i + vec2i(1, 0), 0) + textureLoad(finer, i + vec2i(0, 1), 0) + textureLoad(finer, i + vec2i(1, 1), 0)); }
`;
/** The six cube faces as camera frames: { fwd, right, up }, one ray a pixel at fwd + x right + y up with x and y the picture's -1 to 1 (cubeBake's faces, the way flyLumaPass reads them). */
export const FACE_FRAMES = Object.freeze(FACES.map((g) => { const c = g(0, 0), a = g(1, 0), b = g(0, 1); return Object.freeze({ fwd: c, right: a.map((x, i) => x - c[i]), up: b.map((x, i) => x - c[i]) }); }));
/** A person's camera at `eye` looking at `target`: { eye, fwd, right, up } for a view `fovDeg` high. */
export function cameraFrame(eye, target, fovDeg, aspect) {
    const sub = (a, b) => a.map((x, i) => x - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); if (!(l > 1e-9)) throw new Error("cameraFrame: the eye is at the target, or looks straight up or down"); return a.map((x) => x / l); };
    const fwd = unit(sub(target, eye)), r = unit(cross(fwd, [0, 1, 0])), u = cross(r, fwd), h = Math.tan((fovDeg * Math.PI) / 360); return { eye, fwd, right: r.map((x) => x * h * aspect), up: u.map((x) => x * h) };
}
/** One view's uniform words. `px` is the picture's height in pixels; the look's angle is one pixel's at the middle. */
export function viewWords(frame, eye, px, { t = 0, ball = null, wet = false, rings = false, gain = 1, exposure = G.exposure, bodies = [], flash = null, wind = null, sky = null, pond = null, shade = null, leaves = null, pane = null } = {}) {
    if (bodies.length > MAX_BODIES) throw new Error(`viewWords: ${bodies.length} bodies -- at most ${MAX_BODIES}`);
    const ang = (2 * Math.hypot(...frame.up)) / px, w = new Float32Array(VIEW_FLOATS);
    w.set([...eye, ang, ...frame.fwd, t, ...frame.right, STREAK.leastHalfPx * ang, ...frame.up, wet ? 1 : 0, ...(ball ? [...ball.c, ball.r] : [0, 0, 0, 0]), rings ? 1 : 0, gain, exposure, bodies.length]);
    bodies.forEach((b, i) => w.set([...b.c, b.r, ...b.colour, b.shine || 0], 28 + 8 * i)); if (flash) { w.set([flash.cloud, flash.ground, flash.glow, flash.top], 24); w.set([flash.u[0], flash.u[1], flash.line, flash.branches], 28 + 8 * MAX_BODIES); } if (wind) w.set([wind[0] * exposure, wind[1] * exposure], 32 + 8 * MAX_BODIES);
    if (sky) { const S = sky.sky; w[25] += sky.light - 1; w.set([1, S.edge, S.open, S.sun, ...S.sunDir, S.grey, ...sky.low, ...sky.veil], 36 + 8 * MAX_BODIES); }
    if (pond) { const at = 48 + 8 * MAX_BODIES; w[at] = 1; pond.pond.waves.forEach((q, i) => w.set([q.kx, q.kz, q.a, pond.phases[i]], at + 4 + 4 * i)); } if (shade) { w.set([shade.open, shade.sun], 50 + 8 * MAX_BODIES); w.set([...shade.ball.c, shade.ball.r], VIEW_FLOATS - 24); } if (leaves) w.set([leaves.map.x0, leaves.map.z0, leaves.sun], VIEW_FLOATS - 20);
    if (pane) { const m = pane.right.reduce((s, x) => s + x * x, 0); w.set([...pane.fwd, (2 * Math.sqrt(m)) / pane.size, ...pane.right.map((x) => x / m), pane.last, ...pane.up.map((x) => x / m), 0, ...pane.at, 0], VIEW_FLOATS - 16); } return w;
}
/** The drops' words put in the order the tree's slabs are drawn in, far to near, for an eye: { first, count } a slab. */
export function orderDrops(words, n, eye, out) { const slab = new Uint8Array(n), first = new Uint32Array(SLABS), count = new Uint32Array(SLABS), next = new Uint32Array(SLABS); for (let i = 0; i < n; i++) count[slab[i] = slabOf(Math.hypot(words[5 * i] - eye[0], words[5 * i + 1] - eye[1], words[5 * i + 2] - eye[2]))]++; let at = 0; for (let s = SLABS - 1; s >= 0; s--) { first[s] = next[s] = at; at += count[s]; } for (let i = 0; i < n; i++) { const o = 5 * next[slab[i]]++; for (let k = 0; k < 5; k++) out[o + k] = words[5 * i + k]; } return { first, count }; }
/** The drops of the frame that starts at t, five numbers each: x, y, z, radius (cm), how far it falls in the frame (cm). */
export function dropWords(rain, t, exposure = G.exposure, out = null) { const n = rain ? rain.n : 0, w = out && out.length >= 5 * n ? out : new Float32Array(5 * Math.max(1, n)), p = {}; for (let i = 0; i < n; i++) { dropAt(rain, i, t, p); w[5 * i] = p.x; w[5 * i + 1] = p.y; w[5 * i + 2] = p.z; w[5 * i + 3] = rain.D[i] / 20; w[5 * i + 4] = rain.v[i] * exposure; } return w; }

/**
 * createRainGarden({ gpu, size (of a face), U }) -> { faces: six { view }, setWorld({ water, rings, rain, t, exposure, flash, tree, sky, pond, shade, leaves, treeInPond }), encodeFaces(enc, eye, opts), encodeView(enc, view, format, frame, px, opts), destroy() }.
 * `flash` is world/stormLight.mjs's lightAt for the frame with the flash's own `segs` beside it ({ ...lightAt(f, t, t + 0.01), segs: f.segs }), or null.
 * `sky` is world/cloudSky.mjs's skyAtTime for the frame, or null for the plain overcast.
 * `pond` is world/pondWater.mjs's pondAtTime for the frame, or null.
 * `shade` and `leaves` are the predator's shadow (world/ballShadow.mjs's shadeOf) and the tree's (world/treeShade.mjs's treeShade), or null.
 * `tree` is world/swayTree.mjs's poseTree for the frame, or null. It is put in order for the eye that looks, so the fly's faces and a person's view each have their own copy, and the rain is drawn between its slabs.
 * `treeInPond`: the pond mirrors the tree too (world/pondMirror.mjs's paneFrame): one more picture for each eye that looks, from under the water. Without it the pond mirrors the sky and the predator.
 * setWorld uploads what moved (t, the world's time, is needed with rain or rings); the opts of the two encoders are viewWords' ({ t, ball, gain, exposure, bodies }). Throws by name on a shader that does not compile.
 */
export async function createRainGarden({ gpu, size = 256, U = globalThis.GPUBufferUsage, T = globalThis.GPUTextureUsage } = {}) {
    if (!gpu || typeof gpu.createShaderModule !== "function") throw new Error("createRainGarden: gpu is not a GPUDevice");
    if (!Number.isInteger(size) || size < 8) throw new Error(`createRainGarden: size ${size} -- a whole number, at least 8`);
    const mods = {}; for (const [id, code] of [["back", BACK_WGSL], ["rain", RAIN_WGSL], ["bolt", BOLT_WGSL], ["tree", TREE_WGSL], ["halve", HALVE_WGSL]]) { const m = gpu.createShaderModule({ code }), bad = (await m.getCompilationInfo()).messages.filter((x) => x.type === "error"); if (bad.length) throw new Error(`createRainGarden: the ${id} shader did not compile: ` + bad.map((x) => `${x.lineNum}:${x.linePos} ${x.message}`).join(" | ")); mods[id] = m; }
    const both = 3, layout = gpu.createBindGroupLayout({ entries: [{ binding: 0, visibility: both, buffer: { type: "uniform" } }, { binding: 1, visibility: both, buffer: { type: "read-only-storage" } }, { binding: 2, visibility: both, buffer: { type: "read-only-storage" } }, { binding: 3, visibility: both, buffer: { type: "read-only-storage" } }, { binding: 4, visibility: 2, texture: {} }, { binding: 5, visibility: 2, sampler: {} }] }), pl = gpu.createPipelineLayout({ bindGroupLayouts: [layout] }), pipes = new Map();
    const treeBuffers = [{ arrayStride: 4 * PART, stepMode: "instance", attributes: [0, 1, 2, 3].map((i) => ({ shaderLocation: i, offset: 16 * i, format: "float32x4" })) }], treeSides = { topology: "triangle-list", cullMode: "front", frontFace: "ccw" };
    const pipesFor = (format) => {
        if (!pipes.has(format)) pipes.set(format, {
            back: gpu.createRenderPipeline({ layout: pl, vertex: { module: mods.back, entryPoint: "vs" }, fragment: { module: mods.back, entryPoint: "fs", targets: [{ format }] }, primitive: { topology: "triangle-list" } }),
            rain: gpu.createRenderPipeline({ layout: pl, vertex: { module: mods.rain, entryPoint: "vs", buffers: [{ arrayStride: 20, stepMode: "instance", attributes: [{ shaderLocation: 0, offset: 0, format: "float32x4" }, { shaderLocation: 1, offset: 16, format: "float32" }] }] },
                fragment: { module: mods.rain, entryPoint: "fs", targets: [{ format, blend: { color: { srcFactor: "src-alpha", dstFactor: "one-minus-src-alpha", operation: "add" }, alpha: { srcFactor: "zero", dstFactor: "one", operation: "add" } } }] }, primitive: { topology: "triangle-strip" } }),
            bolt: gpu.createRenderPipeline({ layout: pl, vertex: { module: mods.bolt, entryPoint: "vs", buffers: [{ arrayStride: 32, stepMode: "instance", attributes: [{ shaderLocation: 0, offset: 0, format: "float32x4" }, { shaderLocation: 1, offset: 16, format: "float32x4" }] }] },
                fragment: { module: mods.bolt, entryPoint: "fs", targets: [{ format, blend: { color: { srcFactor: "src-alpha", dstFactor: "one-minus-src-alpha", operation: "add" }, alpha: { srcFactor: "zero", dstFactor: "one", operation: "add" } } }] }, primitive: { topology: "triangle-strip" } }),
            tree: gpu.createRenderPipeline({ layout: pl, vertex: { module: mods.tree, entryPoint: "vs", buffers: treeBuffers },
                fragment: { module: mods.tree, entryPoint: "fs", targets: [{ format, blend: { color: { srcFactor: "src-alpha", dstFactor: "one-minus-src-alpha", operation: "add" }, alpha: { srcFactor: "zero", dstFactor: "one", operation: "add" } } }] }, primitive: treeSides }),
        });
        return pipes.get(format);
    };
    const made = [], buf = (bytes, usage) => { const b = gpu.createBuffer({ size: bytes, usage: usage | U.COPY_DST }); made.push(b); return b; };
    const filmBuf = buf(GRID * GRID * 4, U.STORAGE), ringBuf = buf(RING_WORDS * 4, U.STORAGE), leafBuf = buf(SHADE_WORDS * 4, U.STORAGE), views = Array.from({ length: 7 }, () => buf(VIEW_FLOATS * 4, U.UNIFORM));
    const FACE = "rgba16float", none = gpu.createTexture({ size: [1, 1], format: FACE, usage: T.TEXTURE_BINDING }), smoothly = gpu.createSampler({ magFilter: "linear", minFilter: "linear", mipmapFilter: "linear" }); made.push(none);
    const bindOf = (b, glass) => gpu.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer: b } }, { binding: 1, resource: { buffer: filmBuf } }, { binding: 2, resource: { buffer: ringBuf } }, { binding: 3, resource: { buffer: leafBuf } }, { binding: 4, resource: glass.createView() }, { binding: 5, resource: smoothly }] }), binds = views.map((b) => bindOf(b, none));
    const faces = Array.from({ length: 6 }, () => { const x = gpu.createTexture({ size: [size, size], format: FACE, usage: T.RENDER_ATTACHMENT | T.TEXTURE_BINDING | T.COPY_SRC }); made.push(x); return { gpu: x, view: x.createView() }; });
    let dropBuf = null, dropRoom = 0, drops = 0, wet = false, ringsOn = false, flash = null, bolts = [0, 1].map(() => ({ buf: null, room: 0, n: 0, shown: null })), words = null, ages = new Float32Array(RING_WORDS), tree = null, wind = null, clouds = null, pool = null, dark = null, net = null, inPond = false;
    const stands = [0, 1].map(() => ({ keep: {}, buf: null, room: 0, words: null, tree: null, drops: null, dropRoom: 0, dropWords: null, rain: null }));
    const putBolt = (b, segs) => { b.n = segs ? segs.length / 8 : 0; if (b.n && segs !== b.shown) { if (b.n > b.room) { if (b.buf) b.buf.destroy(); b.room = b.n; b.buf = gpu.createBuffer({ size: b.room * 32, usage: U.VERTEX | U.COPY_DST }); } gpu.queue.writeBuffer(b.buf, 0, segs); b.shown = segs; } return b; };
    // the tree and the drops, in order for this eye, in this eye's own buffers
    const putTree = (b, eye) => {
        const vertex = (bytes) => gpu.createBuffer({ size: bytes, usage: U.VERTEX | U.COPY_DST }); if (tree.length > b.room) { if (b.buf) b.buf.destroy(); b.room = tree.length; b.buf = vertex(4 * b.room); } b.tree = orderParts(tree, eye, b.words, b.keep); b.words = b.tree.words; gpu.queue.writeBuffer(b.buf, 0, b.words);
        if (drops) { if (drops > b.dropRoom) { if (b.drops) b.drops.destroy(); b.dropRoom = Math.ceil(1.25 * drops); b.drops = vertex(20 * b.dropRoom); b.dropWords = new Float32Array(5 * b.dropRoom); } b.rain = orderDrops(words, drops, eye, b.dropWords); gpu.queue.writeBuffer(b.drops, 0, b.dropWords, 0, 5 * drops); } return b;
    };
    // the picture of what the pond can show an eye of the tree, and its coarser copies: one for the six faces, one for a person. Bigger where that view's own pixels are finer, never above 2048
    const panes = [[0, 1, 2, 3, 4, 5], [6]].map((forViews) => { const b = buf(VIEW_FLOATS * 4, U.UNIFORM); return { forViews, view: b, bind: bindOf(b, none), size: 0, tex: null, parts: null, room: 0 }; }); let paneTree = null, halve = null, halveOf = null;
    const putPane = (enc, q, eye, ang, lit) => {
        const frame = inPond && tree && pool ? paneFrame(tree, eye, MIRROR.steepest * pool.pond.rms + (ringsOn ? MIRROR.ringLean : 0)) : null; if (!frame) return null; const size = Math.min(2048, Math.max(256, 2 ** Math.ceil(Math.log2((2 * Math.hypot(...frame.right)) / ang)))), last = Math.log2(size) - 2;
        if (!paneTree) {
            const over = { srcFactor: "one", dstFactor: "one-minus-src-alpha", operation: "add" }; halveOf = gpu.createBindGroupLayout({ entries: [{ binding: 0, visibility: 2, texture: {} }] });
            paneTree = gpu.createRenderPipeline({ layout: pl, vertex: { module: mods.tree, entryPoint: "vs", buffers: treeBuffers }, fragment: { module: mods.tree, entryPoint: "fsPane", targets: [{ format: FACE, blend: { color: over, alpha: over } }] }, primitive: treeSides });
            halve = gpu.createRenderPipeline({ layout: gpu.createPipelineLayout({ bindGroupLayouts: [halveOf] }), vertex: { module: mods.halve, entryPoint: "vs" }, fragment: { module: mods.halve, entryPoint: "fs", targets: [{ format: FACE }] }, primitive: { topology: "triangle-list" } });
        }
        if (q.size !== size) {
            if (q.tex) q.tex.destroy(); q.size = size; q.tex = gpu.createTexture({ size: [size, size], format: FACE, mipLevelCount: last + 1, usage: T.RENDER_ATTACHMENT | T.TEXTURE_BINDING }); q.levels = Array.from({ length: last + 1 }, (_, l) => q.tex.createView({ baseMipLevel: l, mipLevelCount: 1 }));
            q.halves = q.levels.slice(0, last).map((v) => gpu.createBindGroup({ layout: halveOf, entries: [{ binding: 0, resource: v }] })); for (const i of q.forViews) binds[i] = bindOf(views[i], q.tex);
        }
        const order = orderParts(frame.words, frame.eye); if (frame.words.length > q.room) { if (q.parts) q.parts.destroy(); q.room = frame.words.length; q.parts = gpu.createBuffer({ size: 4 * q.room, usage: U.VERTEX | U.COPY_DST }); } gpu.queue.writeBuffer(q.parts, 0, order.words); gpu.queue.writeBuffer(q.view, 0, viewWords(frame, frame.eye, size, { flash: lit, sky: clouds }));
        const into = (l, pipe, bind) => { const pass = enc.beginRenderPass({ colorAttachments: [{ view: q.levels[l], loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] }] }); pass.setPipeline(pipe); pass.setBindGroup(0, bind); return pass; };
        const first = into(0, paneTree, q.bind); first.setVertexBuffer(0, q.parts); first.draw(36, order.n); first.end(); for (let l = 1; l <= last; l++) { const p = into(l, halve, q.halves[l - 1]); p.draw(3); p.end(); }
        return { ...frame, size, last };
    };
    const draw = (enc, view, format, bind, bolt, stand) => {
        const p = pipesFor(format), pass = enc.beginRenderPass({ colorAttachments: [{ view, loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 1] }] }), streak = 2 * (STREAK.segments + 1); pass.setBindGroup(0, bind); pass.setPipeline(p.back); pass.draw(3); if (bolt && bolt.n) { pass.setPipeline(p.bolt); pass.setVertexBuffer(0, bolt.buf); pass.draw(4, bolt.n); }
        if (!stand) { if (drops) { pass.setPipeline(p.rain); pass.setVertexBuffer(0, dropBuf); pass.draw(streak, drops); } }
        else for (let s = SLABS - 1; s >= 0; s--) { const t = stand.tree, r = stand.rain; if (t.count[s]) { pass.setPipeline(p.tree); pass.setVertexBuffer(0, stand.buf); pass.draw(36, t.count[s], 0, t.first[s]); } if (drops && r.count[s]) { pass.setPipeline(p.rain); pass.setVertexBuffer(0, stand.drops); pass.draw(streak, r.count[s], 0, r.first[s]); } }
        pass.end();
    };
    return {
        size, faces, get drops() { return drops; },
        setWorld({ water = null, rings = null, rain = null, t = null, exposure = G.exposure, flash: lit = null, tree: standing = null, sky = null, pond = null, shade = null, leaves = null, treeInPond = false } = {}) {
            inPond = treeInPond; if ((rings || (rain && rain.n)) && !Number.isFinite(t)) throw new Error("setWorld: rain and rings need t, the world's time in seconds (without it nothing would show, and nothing would say so)");
            wet = !!water; ringsOn = !!rings; if (water) gpu.queue.writeBuffer(filmBuf, 0, water); if (rings) gpu.queue.writeBuffer(ringBuf, 0, ringAges(rings, t, ages));
            if (standing && (!(standing instanceof Float32Array) || standing.length % PART || !standing.length)) throw new Error("setWorld: tree -- world/swayTree.mjs's poseTree"); flash = lit; tree = standing; clouds = sky; pool = pond; dark = shade; net = leaves; if (net) gpu.queue.writeBuffer(leafBuf, 0, net.map.words); wind = rain ? rain.wind || null : null;
            drops = rain ? rain.n : 0; if (!drops) return;
            if (drops > dropRoom) { if (dropBuf) dropBuf.destroy(); dropRoom = Math.ceil(drops * 1.25); dropBuf = gpu.createBuffer({ size: dropRoom * 20, usage: U.VERTEX | U.COPY_DST }); words = new Float32Array(5 * dropRoom); }
            gpu.queue.writeBuffer(dropBuf, 0, dropWords(rain, t, exposure, words), 0, 5 * drops);
        },
        encodeFaces(enc, eye, opts = {}) { const bolt = flash && putBolt(bolts[0], flash.segs), stand = tree && putTree(stands[0], eye), pane = putPane(enc, panes[0], eye, 2 / size, flash); FACE_FRAMES.forEach((fr, i) => { gpu.queue.writeBuffer(views[i], 0, viewWords(fr, eye, size, { ...opts, wet, rings: ringsOn, flash, wind, sky: clouds, pond: pool, shade: dark, leaves: net, pane, bodies: [] })); draw(enc, faces[i].view, FACE, binds[i], bolt, stand); }); },
        /** A person's view. opts.flash, given (or null), is the light in this view instead of the world's: a screen cannot show 10 ms, so a page holds a flash and lets it fade. Its channel has a buffer of its own. */
        encodeView(enc, view, format, frame, px, opts = {}) { const lit = opts.flash === undefined ? flash : opts.flash, pane = putPane(enc, panes[1], frame.eye, (2 * Math.hypot(...frame.up)) / px, lit); gpu.queue.writeBuffer(views[6], 0, viewWords(frame, frame.eye, px, { ...opts, wet, rings: ringsOn, flash: lit, wind, sky: clouds, pond: pool, shade: dark, leaves: net, pane })); draw(enc, view, format, binds[6], lit && putBolt(bolts[1], lit.segs), tree && putTree(stands[1], frame.eye)); },
        destroy() { for (const x of made) x.destroy(); for (const q of panes) { if (q.tex) q.tex.destroy(); if (q.parts) q.parts.destroy(); } if (dropBuf) dropBuf.destroy(); for (const b of bolts) if (b.buf) b.buf.destroy(); for (const b of stands) { if (b.buf) b.buf.destroy(); if (b.drops) b.drops.destroy(); } },
    };
}
