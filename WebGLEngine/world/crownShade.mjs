// WebGLEngine/world/crownShade.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/crownShade-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 14 (committed at 903dddbd2, before this file existed).
//
// A TREE'S SHADE ON ITS OWN LEAVES AND WOOD. world/treeShade.mjs lays a posed tree's parts down on a map along the sun, the nearest to the sun first; what the map holds under a part just before it is laid is what those above it let through to it. So each
// part has one share of the sun, and one light: the open sky's, plus that share, over what an open place gets. The light goes into the words the answer key and the card already read (world/swayTree.mjs's word 13), so neither has a new formula.
// Not here: how a leaf is turned to the sun, light through a leaf, the edge of a shadow across one. Centimetres. No node import, no DOM.
"use strict";
import { CLOUDS } from "./cloudSky.mjs";
import { PART, coverPart } from "./swayTree.mjs";
import { sunHidden, skyHidden } from "./ballShadow.mjs";

/** The posed parts with each one's light (word 13) made what gets to it. leaves: treeShade's answer made with `got` (the share of the sun each part gets), or null for no shade of the tree's; shade: shadeOf's (the predator's), or null; on: rainGarden's lightOn, whose flash of lightning nothing here dims. `out`: words to use again. */
export function shadeParts(parts, { leaves = null, shade = null, sky = null, on = sky ? sky.light : 1 } = {}, out = null) {
    if (leaves && (!leaves.got || leaves.got.length !== parts.length / PART)) throw new Error("shadeParts: leaves -- treeShade's answer, made with a share for every part (its `got`)");
    const w = out && out.length === parts.length ? out : new Float32Array(parts.length); w.set(parts); if (!leaves && !shade) return w; const sun = leaves ? leaves.sun : shade.sun, dir = sky ? sky.sky.sunDir : null, ball = shade ? { c: [0, 0, 0], r: shade.ball.r } : null;
    for (let o = 0, i = 0; o < w.length; o += PART, i++) {
        let through = leaves ? leaves.got[i] : 1, gone = 0; if (ball) { const b = shade.ball.c; ball.c[0] = b[0]; ball.c[1] = b[1] - parts[o + 1]; ball.c[2] = b[2]; gone = shade.open * skyHidden(ball, parts[o], parts[o + 2]); if (sun > 0) through *= 1 - sunHidden(ball, dir, parts[o], parts[o + 2], 2 * parts[o + 7]); }
        w[o + 13] = (parts[o + 13] * (on - gone - sun * (1 - through))) / on;
    }
    return w;
}
/**
 * THE SLOW ANSWER, for checking: the share of the sun that part i gets, by `rays` rays from places all over the side of it that the sun sees to places all over the sun's disc, each stopped by any other part (coverPart, asked by a look with no width).
 */
export function sunOnPart(parts, sunDir, i, { rays = 600 } = {}) {
    const o = PART * i, [dx, dy, dz] = sunDir, l = Math.hypot(dx, dz), p = [-dz / l, 0, dx / l], q = [dy * p[2], dz * p[0] - dx * p[2], -dy * p[0]], C = [parts[o], parts[o + 1], parts[o + 2]], a = [parts[o + 4], parts[o + 5], parts[o + 6]], H = parts[o + 3], half = parts[o + 7], wood = parts[o + 12] > 0.5, near = [], h = { s: 0, ny: 0 };
    const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], ad = a[0] * dx + a[1] * dy + a[2] * dz, sn = Math.sqrt(Math.max(1e-6, 1 - ad * ad)), side = wood ? cross(sunDir, a).map((x) => x / sn) : cross([parts[o + 8], parts[o + 9], parts[o + 10]], a), face = wood ? [0, 1, 2].map((k) => (sunDir[k] - ad * a[k]) / sn) : [0, 0, 0];
    for (let r = 0; r < parts.length; r += PART) { if (r === o) continue; const x = parts[r] - C[0], y = parts[r + 1] - C[1], z = parts[r + 2] - C[2], s = x * dx + y * dy + z * dz, off = Math.hypot(x - s * dx, y - s * dy, z - s * dz); if (s > -1.4 * (H + parts[r + 3]) && off < 1.4 * (H + parts[r + 3]) + half + parts[r + 7] + 2 * CLOUDS.sunR * Math.abs(s)) near.push(r); }
    let open = 0, n = 0; for (let k = 0; n < rays; k++) {
        const u = 2 * (((k + 1) * 0.8191725) % 1) - 1, v = 2 * (((k + 1) * 0.6710436) % 1) - 1, R = wood ? half + parts[o + 11] * u : half * (1 - u * u) * (1 - u / 4), most = wood ? half + Math.abs(parts[o + 11]) : 1.05 * half; if (Math.abs(v) * most > R) continue;
        const x = v * most, lift = wood ? Math.sqrt(R * R - x * x) : 0, from = [0, 1, 2].map((c) => C[c] + u * H * a[c] + x * side[c] + lift * face[c]), rr = CLOUDS.sunR * Math.sqrt((n + 0.5) / rays), t = 2.399963 * n, d = [0, 1, 2].map((c) => sunDir[c] + rr * (Math.cos(t) * p[c] + Math.sin(t) * q[c])), m = Math.hypot(...d); for (let c = 0; c < 3; c++) d[c] /= m;
        n++; if (!near.some((r) => coverPart(parts, r, from, d, 1e-6, h) > 0.5)) open++;
    }
    return open / rays;
}
