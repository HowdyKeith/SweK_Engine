// WebGLEngine/world/gardenFlowers.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRoam-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 17.
//
// SMALL FLOWERS IN THE RAIN GARDEN, for a walking fly to go to: each a stem, two green leaves, eight petals and a middle, made of world/swayTree.mjs's own parts, so the answer key and the card draw them with the birch and need nothing new but a petal's colour (its word 14).
// A petal has the birch leaf's outline. They stand still in the wind; their light is that of the ground under them, the birch's shade and a predator's shadow with it. Not here: their own shadow. Their picture in the pond comes with the birch's (world/pondMirror.mjs). Centimetres. No node import, no DOM.
"use strict";
import { PART } from "./swayTree.mjs";
import { lightAt, lightOn } from "./rainGarden.mjs";

/** cm: how high the head stands and how long a petal is; how many petals, and how steeply they rise (the sine); half the width of a petal, of the middle and of the stem. */
export const FLOWER = Object.freeze({ high: 1.2, petal: 0.8, petals: 8, rise: 0.17, petalWide: 0.2, middle: 0.22, stem: 0.06 });

/** The parts of flowers standing at `places` ([x, z], cm), cream and violet in turn, each in full light: PART words a part. */
export function flowerParts(places) {
    const q = FLOWER, out = [], put = (c, half, a, wide, n, kind, colour) => out.push(...c, half, ...a, wide, ...n, 0, kind, 1, colour, 0), k = Math.sqrt(1 - q.rise * q.rise), mid = q.petal / 2 + 0.05;
    places.forEach(([x, z], f) => {
        put([x, q.high / 2, z], q.high / 2, [0, 1, 0], q.stem, [0, 0, 0], 3, 0); for (let i = 0; i < 2; i++) { const a = Math.PI * i + 0.6, c = Math.cos(a), s = Math.sin(a); put([x + 0.45 * c, 0.3, z + 0.45 * s], 0.4, [0.9 * c, 0.436, 0.9 * s], 0.14, [-0.436 * c, 0.9, -0.436 * s], 0, 0); }
        for (let i = 0; i < q.petals; i++) { const a = (2 * Math.PI * i) / q.petals, c = Math.cos(a), s = Math.sin(a); put([x + mid * c, q.high + 0.07, z + mid * s], q.petal / 2, [k * c, q.rise, k * s], q.petalWide, [-q.rise * c, k, -q.rise * s], 0, 1 + (f % 2)); } put([x, q.high + 0.05, z], q.middle, [1, 0, 0], q.middle, [0, 1, 0], 0, 3);
    }); return Float32Array.from(out);
}
/** The birch's parts (or null) and the flowers' as one list, each flower part in the light of the ground under it. W: the garden's world (brain/flyRainLife.mjs hands it out), its `leaves` laid by the birch alone. */
export function withFlowers(parts, flowers, W) {
    const n = parts ? parts.length : 0, w = new Float32Array(n + flowers.length), on = lightOn(W); if (parts) w.set(parts); w.set(flowers, n); for (let o = n; o < w.length; o += PART) w[o + 13] *= lightAt(W, w[o], w[o + 2], 2 * w[o + 7]) / on; return w;
}
