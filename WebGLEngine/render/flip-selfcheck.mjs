// WebGLEngine/render/flip-selfcheck.mjs -- UNNUMBERED. Run: node render/flip-selfcheck.mjs
// GATES render/flip.mjs (LDR-FLIP) against numbers from NVIDIA's own flip-evaluator 1.7 (pip, BSD-3-Clause), taken 2026-12-22 on the same small pictures: the mean of its map and three of its pixels, inside and in two corners.
// *** ITS MEAN IS NOT USED. *** The tool sums its map in single precision: on 800 x 512 pixels black against white it reports 0.968619 while every pixel of its own map is 0.967388. The maps are what this file is held to; on six
// 800 x 512 pairs, two of them real codec pairs of the study `tsnc-rendered`, no pixel differed by more than 0.000007.
// SABOTAGES (2026-12-22, each on an overlay copy, watched go red by name; reds in brackets): the colour exponent dropped [6]; no Hunt adjustment [5]; points ignored [4]; edges ignored [4]; borders wrapping across [4] and up and
// down [4]; the second blue-yellow filter dropped [5]; the viewing distance ignored [1]; sRGB read as linear [4]; the knee at 0.5 [5]; RGBA read as RGB [7]; sizes not compared [1]; distances not compared [1]; derivative filters
// normalised on one side [6]. The clamp to what a screen can show, removed, went 0 red at first: none of the pictures left that range. The stripes of pure colour do, and are why they are here [1].
"use strict";
import * as F from "./flip.mjs";

let fails = 0; const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; }, throws = (f) => { try { f(); return false; } catch { return true; } };
const RBG = [[255, 0, 0], [0, 0, 255], [0, 255, 0]], W = 96, H = 64, PICS = { ramp: (x, y) => [x * 2 + 20, y * 3 + 10, 255 - x * 2], rampNoisy: (x, y) => { const n = ((x * 7919 + y * 104729) % 23) - 11; return [x * 2 + 20 + n, y * 3 + 10 - n, 255 - x * 2 + (n >> 1)]; },
    bars: (x, y) => ((x >> 3) + (y >> 4)) % 2 ? [230, 220, 200] : [30, 40, 60], barsMoved: (x, y) => (((x + 1) >> 3) + (y >> 4)) % 2 ? [230, 220, 200] : [30, 40, 60], black: () => [0, 0, 0], white: () => [255, 255, 255], green: () => [0, 255, 0], blue: () => [0, 0, 255],
    stripes: (x, y) => RBG[((x >> 2) + (y >> 3)) % 3], stripesMoved: (x, y) => RBG[(((x + 2) >> 2) + (y >> 3)) % 3] };
const pic = (n, ch = 3) => { const o = new Uint8Array(W * H * ch).fill(7); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) PICS[n](x, y).forEach((v, c) => { o[(y * W + x) * ch + c] = Math.max(0, Math.min(255, v)); }); return o; };

console.log("1. against NVIDIA's flip-evaluator 1.7 (mean of its map, then its pixels (40, 20), (0, 0) and (95, 63))");
for (const [a, b, ppd, want] of [["ramp", "rampNoisy", null, [0.030726, 0.027310, 0.066386, 0.122728]], ["bars", "barsMoved", null, [0.331376, 0.692226, 0.025205, 0.986127]], ["ramp", "bars", null, [0.925156, 0.938126, 0.958248, 0.976272]],
    ["black", "white", null, [0.967388, 0.967388, 0.967388, 0.967388]], ["green", "blue", null, [1, 1, 1, 1]], ["bars", "barsMoved", 30, [0.307028, 0.709439, 0, 0.987679]],
    ["stripes", "stripesMoved", null, [0.788371, 0.912326, 0.500101, 0.967500]]]) {
    const o = ppd ? { ppd } : {}, r = F.flipOf(F.prepare(pic(a), W, H, o), F.prepare(pic(b, 4), W, H, o), { map: true }), got = [r.mean, r.map[20 * W + 40], r.map[0], r.map[63 * W + 95]], worst = Math.max(...got.map((v, i) => Math.abs(v - want[i])));
    ok(`${a} against ${b}${ppd ? ` at ${ppd} pixels per degree` : ""}: all four within 0.00001`, worst < 1e-5, got.map((v) => v.toFixed(6)).join(" "));
}
console.log("2. what must hold whatever the constants");
ok("the same picture is 0, exactly, and FLIP is the same both ways round", F.flip(pic("bars"), pic("bars"), W, H) === 0 && F.flip(pic("ramp"), pic("bars"), W, H) === F.flip(pic("bars"), pic("ramp"), W, H));
ok("alpha is ignored: RGB and RGBA of one picture are 0 apart", F.flip(pic("ramp"), pic("ramp", 4), W, H) === 0);
{ const f = F.filters(), s = (a) => a.reduce((x, y) => x + y, 0); ok("67 pixels per degree by default; the smoothing filters sum to 1, the derivative filters to 0, and the two blue-yellow ones to 1 in two dimensions", Math.abs(F.PPD - 67.0206) < 1e-3 && [f.cy, f.cx, f.g].every((a) => Math.abs(s(a) - 1) < 1e-12) && [f.d, f.dd].every((a) => Math.abs(s(a)) < 1e-12) && Math.abs(s(f.z1) ** 2 + s(f.z2) ** 2 - 1) < 1e-12, `radii ${f.R} and ${f.F}`); }
ok("a wrong size, and pictures of different sizes or distances, are refused", throws(() => F.prepare(new Uint8Array(10), W, H)) && throws(() => F.flipOf(F.prepare(pic("ramp"), W, H), F.prepare(pic("ramp"), H, W))) && throws(() => F.flipOf(F.prepare(pic("ramp"), W, H), F.prepare(pic("ramp"), W, H, { ppd: 30 }))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
