// WebGLEngine/brain/flyCrownShade.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/crownShade-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 14 (committed at 903dddbd2, before this file existed).
//
// DOES THE BIRCH'S SHADE ON ITS OWN LEAVES FOOL THE FLY? Section 11's flights under the clear sky with the sun behind the tree and every shadow on the ground, each flown with the shade on the leaves and wood too (world/crownShade.mjs) and without.
// Pure: no node import, no DOM.
"use strict";
import { PART } from "../world/swayTree.mjs";
import { treeShade } from "../world/treeShade.mjs";
import { shadeParts, sunOnPart } from "../world/crownShade.mjs";
import { shadeOf } from "../world/ballShadow.mjs";
import { calmScene, fires, CALM_RUNS } from "./flyCalm.mjs";
import { netScene } from "./flyTreeShade.mjs";
import { sceneValues, lineOf, firstSpike } from "./flyWide.mjs";

export const CROWN_RUNS = Object.freeze({ seeds: Object.freeze([871, 872, 873, 874, 875, 876, 877, 878, 879, 880]), rays: 128, winds: Object.freeze([5, 10]), speed: 30, up: 45, parts: 400, looks: 600, stills: Object.freeze([["NET", 10, 120], ["PERCH", 5, 60], ["PERCH LOOM", 5, 190]]) });
export const CROWN_BOUNDS = Object.freeze({ netAtMost: 2, perchAtMost: 2, perchLoomAtLeast: 8, loomAtLeast: 7, diveAtLeast: 9, moved: 5, apart: 0.08, bias: 0.03, mean: 1, most: 8 });

/** A flight's scene: brain/flyTreeShade.mjs's netScene with all its shadows, a predator at the perched fly if `speed`, and with `crown` the shade on the tree's own parts, the predator's too. */
export function crownScene(P0, job) {
    const A = netScene(P0, { ...job, net: true }), C = job.on === "branch" && job.speed ? calmScene(P0, { U: job.U, seed: job.seed, speed: job.speed }) : null; let got = null, words = null;
    return { ...A, rows: C ? C.rows : A.rows, at(k) {
        let a; if (!C) a = A.at(k); else { const c = C.at(k), sky = A.skyAt(c.t); a = { ...c, sky, shade: shadeOf(c.ball, sky), leaves: treeShade(c.parts, sky) }; } if (!job.crown) return a;
        got ??= new Float32Array(a.parts.length / PART); const leaves = treeShade(a.parts, a.sky, null, got); words = shadeParts(a.parts, { leaves, shade: a.shade, sky: a.sky }, words); return { ...a, leaves, parts: words };
    } };
}
/** A flight's line, read on every screen by both rules. */
export function runCrown(kit, screens, job) { const A = crownScene(kit.P, job); return lineOf(job, A.rows, sceneValues(kit, A), screens, job.on === "branch" ? CALM_RUNS.settle : 0); }
/** The registered flights of section 14.2, in order: every one with the shade on the leaves, then without. */
export function crownJobs(q = CROWN_RUNS) {
    const [low, high] = q.winds, g = { on: "ground", kind: "alone" }, b = { on: "branch" }, sets = [["NET", { ...g, U: high }], ["PERCH", { ...b, U: low }], ["PERCH", { ...b, U: high }], ["PERCH LOOM", { ...b, U: low, speed: q.speed }], ["LOOM", { ...g, kind: "loom", U: low, el: 0 }], ["DIVE", { ...g, kind: "loom", U: low, el: q.up }]];
    return sets.flatMap(([set, job]) => q.seeds.flatMap((seed) => [true, false].map((crown) => ({ set, ...job, seed, crown }))));
}
/** Z7's measurement: what the parts of one moment of the first seed's NET get, against rays: { parts, mean (how far apart, shares of the sun), bias (the map less the rays), most, dark (the mean share taken) }. */
export function crownApart(P0, { parts: many = CROWN_RUNS.parts, looks = CROWN_RUNS.looks, seed = CROWN_RUNS.seeds[0], frame = 0 } = {}) {
    const { parts, sky } = netScene(P0, { ...crownJobs()[0], seed, net: false }).at(frame), N = parts.length / PART, got = treeShade(parts, sky, null, new Float32Array(N)).got; let sum = 0, bias = 0, most = 0, dark = 0; const n = Math.min(many, N);
    for (let k = 0; k < n; k++) { const i = Math.floor(((k + 0.5) * N) / n), s = sunOnPart(parts, sky.sky.sunDir, i, { rays: looks }), d = got[i] - s; sum += Math.abs(d); bias += d; dark += 1 - s; most = Math.max(most, Math.abs(d)); } return { parts: n, mean: sum / n, bias: bias / n, most, dark: dark / n };
}
/** Section 14.3, Z1 to Z8, on a screen: { id: { held (null when a part is missing), said } }. `extra`: { parts: crownApart's, card: { still: [{ what, mean, most }] } } or null. */
export function scoreCrown(rows, extra = null, screen = "PAGE", q = CROWN_RUNS, b = CROWN_BOUNDS) {
    const n = q.seeds.length, of = (set, crown) => rows.filter((r) => r.set === set && r.crown === crown), bad = (a) => a.filter((r) => fires({ from: r.from, rules: r.screens[screen] }, "CALM")).length, timely = (a) => a.filter((r) => firstSpike(r, screen).inTime).length, out = {}, unread = { held: null, said: "NOT READ" };
    const put = (id, set, full, f, held, what) => { const a = of(set, true), c = of(set, false); out[id] = a.length === full && c.length === full ? { held: held(f(a)), said: `${what}: with it ${f(a)}, without ${f(c)} of ${full}` } : unread; };
    put("Z1", "NET", n, bad, (x) => x <= b.netAtMost, "under the tree, false"); put("Z2", "PERCH", 2 * n, bad, (x) => x <= b.perchAtMost, "on the branch, false"); put("Z3", "PERCH LOOM", n, timely, (x) => x >= b.perchLoomAtLeast, "a predator at the perched fly, in time"); put("Z4", "LOOM", n, timely, (x) => x >= b.loomAtLeast, "level predator, in time"); put("Z5", "DIVE", n, timely, (x) => x >= b.diveAtLeast, "from 45 up, in time");
    const sets = ["PERCH LOOM", "LOOM", "DIVE"], on = sets.flatMap((s) => of(s, true)), d = on.map((r) => { const o = rows.find((x) => x.set === r.set && x.seed === r.seed && !x.crown); return [firstSpike(r, screen).at, o ? firstSpike(o, screen).at : null]; }).filter((p) => !p.includes(null)).map(([x, y]) => x - y), m = d.reduce((x, y) => x + y, 0) / d.length;
    out.Z6 = on.length === 3 * n && sets.flatMap((s) => of(s, false)).length === 3 * n ? { held: d.length > 0 && Math.abs(m) <= b.moved, said: `${d.length} pairs, the first spike ${d.length ? m.toFixed(1) : "-"} frames later with it on average` } : unread;
    const p = extra && extra.parts, card = extra && extra.card; out.Z7 = p ? { held: p.mean <= b.apart && Math.abs(p.bias) <= b.bias, said: `${p.parts} parts, ${p.mean.toFixed(4)} of the sun apart on average (bias ${p.bias.toFixed(4)}, most ${p.most.toFixed(2)}, taken there ${p.dark.toFixed(2)})` } : unread;
    out.Z8 = card ? { held: card.still.every((x) => x.mean <= b.mean && x.most <= b.most), said: card.still.map((x) => `${x.what}: mean ${x.mean}, most ${x.most} grey levels`).join("; ") } : unread; return out;
}
