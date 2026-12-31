// WebGLEngine/world/plantForge.mjs -- 2026-12-31 -- GROWS A PLANT FROM ITS RECIPE, as plain arrays any renderer can draw. No three.js and no page, so it runs in a worker (ui/plantWorker.mjs) and in node.
//
// The growing is AstrobotanyJS's (vendor/astrobotany, Adam Sturrock, MIT). It draws its plants with node materials, which the town's WebGLRenderer has none of, so what its shader does from moment to moment is
// worked out here beforehand with the library's own `pose`, on numbers: how the plant looks at a few ages, which the page moves between while it grows; and how it stirs once it is grown, as the first harmonic
// of its real movement at each point, which costs a shader one sine and one cosine. Gate: tools/ship/townGarden-selfcheck.mjs.
"use strict";
import { grow } from "../vendor/astrobotany/src/grow.js";
import { resolve, cross } from "../vendor/astrobotany/src/genome.js";
import { lighten } from "../vendor/astrobotany/src/core/budget.js";
import { pose } from "../vendor/astrobotany/src/motion.js";
import { readRecipe, kindsIn, kindOf } from "./townGarden.mjs";

const got = new Map(), fetchKind = (id) => { const f = kindOf(id).file; if (!got.has(f)) got.set(f, import(`../vendor/astrobotany/src/families/${f}.js`)); return got.get(f); };
const seed = (p) => (p.family ? resolve({ family: p.family, seed: p.seed }) : cross(seed(p.a), seed(p.b), p.seed));
/** The whole species a recipe stands for, as the library's own genome. A plant in a bed stays there: it does not wander off, roll away or spin (a turn is not the back and forth that `forge` keeps). */
export async function genomeOf(recipe) { const p = readRecipe(recipe); if (!p) throw new Error("that is no plant's recipe"); await Promise.all(kindsIn(p).map(fetchKind)); const g = seed(p); return { ...g, genes: { ...g.genes, roam: 0, roll: 0, spin: 0 } }; }

export const AGES = Object.freeze([0.03, 0.2, 0.4, 0.6, 0.8]), BEAT = 1.5, LOOKS = 10;   // the ages kept beside the grown one; radians a second of the air's own surge (vendor motion.js, sway); how many moments of one round are looked at
/** { recipe, name, index, groups, position, normal, color, lit, swayA, swayB, ages, min, max, triangles }: positions in the library's metres with the foot at 0. */
export async function forge(recipe, { detail = 0.2, triangles = 5000 } = {}) {
    const genome = await genomeOf(recipe), full = grow(genome, { detail }), m = lighten(full, triangles), n = m.count, round = (2 * Math.PI) / BEAT;
    const mean = new Float32Array(3 * n), swayA = new Float32Array(3 * n), swayB = new Float32Array(3 * n);
    for (let k = 0; k < LOOKS; k++) { const P = pose(m, { time: 20 + (round * k) / LOOKS }), c = Math.cos((2 * Math.PI * k) / LOOKS), s = Math.sin((2 * Math.PI * k) / LOOKS); for (let i = 0; i < 3 * n; i++) { mean[i] += P[i] / LOOKS; swayA[i] += (2 / LOOKS) * P[i] * c; swayB[i] += (2 / LOOKS) * P[i] * s; } }
    const color = new Float32Array(3 * n), lit = new Float32Array(3 * n), sq = (v) => (v / 255) * (v / 255); let shine = 0;
    for (let i = 0; i < n; i++) { const ao = m.ink[4 * i + 3] / 255, g = m.glow[4 * i + 3] / 255; for (let k = 0; k < 3; k++) { color[3 * i + k] = sq(m.ink[4 * i + k]) * ao; shine += lit[3 * i + k] = sq(m.glow[4 * i + k]) * g; } }
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < 3 * n; i++) { const v = mean[i], far = Math.hypot(swayA[i], swayB[i]); min[i % 3] = Math.min(min[i % 3], v - far); max[i % 3] = Math.max(max[i % 3], v + far); }
    return { recipe, name: String(genome.name.common || ""), family: genome.family, index: m.index, groups: [m.solidCount, m.thinCount, m.glassCount], position: mean, normal: m.normal, color, lit, shine: shine / (3 * n), swayA, swayB, ages: AGES.map((age) => pose(m, { time: 0, age })), min, max, triangles: m.index.length / 3 };
}
/** What may be handed over to another thread instead of copied. */
export const partsOf = (p) => [p.index, p.position, p.normal, p.color, p.lit, p.swayA, p.swayB, ...p.ages].map((a) => a.buffer);
/** How much a plant is scaled to stand in a bed `wide` metres to each side and `tall` high, and how far it is lifted so that its foot is on the soil. A small one is not blown up more than `most` times. */
export function fitBed(p, { wide, tall, most = 2.4 }) { const out = Math.max(-p.min[0], p.max[0], -p.min[2], p.max[2], 1e-3), k = Math.min(most, wide / out, tall / Math.max(1e-3, p.max[1])); return { k, up: 0 }; }
