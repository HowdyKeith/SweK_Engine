// WebGLEngine/brain/flyTreeShade.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTreeShade-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 11 (committed at 635679601, before this file existed).
//
// THE FLY UNDER A TREE IN THE SUN: the birch's shadow (world/treeShade.mjs) as a moving net of light over the ground the fly stands on, or below the branch it sits on. Does the net set the looming cells off, and is a predator seen through it? Each flight is
// flown with the shadow and without it, else the same. Pure: no node import, no DOM.
"use strict";
import * as B from "./flyEyeToFrame.mjs";
import * as V from "./flyEngineView.mjs";
import * as Y from "./flyRain.mjs";
import { makeSky, skyAtTime } from "../world/cloudSky.mjs";
import { layShade, sunSeen, treeShade, SHADE } from "../world/treeShade.mjs";
import { shadeOf } from "../world/ballShadow.mjs";
import { swayScene, windToward } from "./flySway.mjs";
import { calmScene, fires, CALM_RUNS } from "./flyCalm.mjs";
import { sceneValues, lineOf, firstSpike } from "./flyWide.mjs";

export const NET_RUNS = Object.freeze({ seeds: Object.freeze([831, 832, 833, 834, 835, 836, 837, 838, 839, 840]), rays: 128, frames: 200, winds: Object.freeze([5, 10]), up: 45, places: 2000, looks: 600, stills: Object.freeze([["NET", 5, 20], ["NET", 10, 120], ["PERCH", 5, 60]]) });
export const NET_BOUNDS = Object.freeze({ netAtMost: 3, addAtMost: 5, asideAtMost: 1, perchAtMost: 2, loomAtLeast: 9, diveAtLeast: 8, moved: 5, apart: 0.03, mean: 1, most: 8 });

/** Where the sun stands for a tree seen from P: behind it, `turn` degrees further round from +x toward +z. */
export const sunBehind = (P, tree, turn = 0) => (Math.atan2(tree.at[1] - P.eye[2], tree.at[0] - P.eye[0]) * 180) / Math.PI + turn;
/** A flight's scene, in the shape brain/flyWide.mjs's sceneValues and brain/flyRainCard.mjs's cardScene take. job = { on: "ground" | "branch", kind, U, seed, turn, el, az, net (whether the tree throws its shadow) }. */
export function netScene(P0, job, q = NET_RUNS) {
    const branch = job.on === "branch", A = branch ? calmScene(P0, { U: job.U, seed: job.seed }) : swayScene(P0, { kind: "alone", U: job.U, seed: job.seed, frames: q.frames }), sky = makeSky({ cover: 0, speed: job.U, toward: windToward(job.seed), seed: job.seed, sunAz: sunBehind(P0, A.tree, job.turn || 0) });
    const rows = branch ? A.rows : Y.flightRows(job.kind, { frames: q.frames }).map((r) => r && { ...r, el: job.el ?? r.el, az: job.az ?? r.az }); let words = null;
    return { ...A, rows, sky, skyAt: (t) => skyAtTime(sky, t), at(k) { const a = A.at(branch ? k : Math.min(k, A.rows.length - 1)), t = A.t0 + k * B.STIM.step, r = rows[k], ball = r ? V.bodyAt(P0, r.az, r.el, r.dist, B.STIM.r) : null, now = skyAtTime(sky, t); const leaves = job.net ? treeShade(a.parts, now, words) : null; if (leaves) words = leaves.map.words; return { ...a, ball, sky: now, shade: shadeOf(ball, now), leaves }; } };
}
/** A flight's line, read on every screen by both rules. */
export function runNet(kit, screens, job) { const A = netScene(kit.P, job); return lineOf(job, A.rows, sceneValues(kit, A), screens, job.on === "branch" ? CALM_RUNS.settle : 0); }
/** The registered flights of section 11.2, in order: every one with the shadow, then without. */
export function netJobs(q = NET_RUNS) {
    const [low, high] = q.winds, g = { on: "ground", kind: "alone" }, sets = [["NET", { ...g, U: low }], ["NET", { ...g, U: high }], ["ASIDE", { ...g, U: high, turn: 90 }], ["PERCH", { on: "branch", U: low }], ["PERCH", { on: "branch", U: high }], ["LOOM", { ...g, kind: "loom", U: low, el: 0 }], ["DIVE", { ...g, kind: "loom", U: low, el: q.up }]];
    return sets.flatMap(([set, job]) => q.seeds.flatMap((seed) => [true, false].map((net) => ({ set, ...job, seed, net }))));
}
/** T8's measurement: the map of one moment of the first seed's NET against sunSeen, at `places` of the squares the shadow touches, taken evenly among them. { places, mean (how far apart, shares of the sun), bias (the map less the rays), most, dark (the mean share taken there), over (parts past the map's edge) }. */
export function mapApart(P0, { places = NET_RUNS.places, looks = NET_RUNS.looks, seed = NET_RUNS.seeds[0], frame = 0 } = {}) {
    const A = netScene(P0, { ...netJobs()[0], seed }), { parts, sky } = A.at(frame), dir = sky.sky.sunDir, m = layShade(parts, dir), touched = []; for (let i = 0; i < SHADE.n ** 2; i++) if (m.words[i] < 1) touched.push(i);
    let sum = 0, bias = 0, most = 0, dark = 0; const n = Math.min(places, touched.length); for (let k = 0; k < n; k++) { const i = touched[Math.floor(((k + 0.5) * touched.length) / n)], s = sunSeen(parts, dir, m.x0 + ((i % SHADE.n) + 0.5) * SHADE.cell, m.z0 + (Math.floor(i / SHADE.n) + 0.5) * SHADE.cell, { rays: looks }), d = m.words[i] - s; sum += Math.abs(d); bias += d; dark += 1 - s; most = Math.max(most, Math.abs(d)); }
    return { places: n, mean: sum / n, bias: bias / n, most, dark: dark / n, over: m.over };
}
/** Section 11.3, T1 to T9, for a screen: { id: { held (null when a part is missing), said } }. `extra`: { map: mapApart's, card: { still: [{ what, mean, most }] } } or null. */
export function scoreNet(rows, extra = null, screen = "WIDE", q = NET_RUNS, b = NET_BOUNDS) {
    const n = q.seeds.length, of = (set, net) => rows.filter((r) => r.set === set && r.net === net), bad = (a, rule = "CALM") => a.filter((r) => fires({ from: r.from, rules: r.screens[screen] }, rule)).length, timely = (a) => a.filter((r) => firstSpike(r, screen).inTime).length, out = {};
    const put = (id, set, full, f, held, what) => { const a = of(set, true), c = of(set, false); out[id] = a.length === full && c.length === full ? { held: held(f(a), f(c)), said: `${what}: with the shadow ${f(a)}, without ${f(c)} of ${full}` } : { held: null, said: "NOT READ" }; };
    put("T1", "NET", 2 * n, bad, (x) => x <= b.netAtMost, "over the fly, false"); put("T2", "NET", 2 * n, (a) => bad(a, "AS IT IS"), (x, y) => x - y <= b.addAtMost, "over the fly, as it is, false"); put("T3", "ASIDE", n, bad, (x) => x <= b.asideAtMost, "to one side, false"); put("T4", "PERCH", 2 * n, bad, (x) => x <= b.perchAtMost, "on the branch, false");
    put("T5", "LOOM", n, timely, (x) => x >= b.loomAtLeast, "level predator, in time"); put("T6", "DIVE", n, timely, (x) => x >= b.diveAtLeast, "from 45 up, in time");
    const on = [...of("LOOM", true), ...of("DIVE", true)], d = on.map((r) => { const o = rows.find((x) => x.set === r.set && x.seed === r.seed && !x.net); return [firstSpike(r, screen).at, o ? firstSpike(o, screen).at : null]; }).filter((p) => !p.includes(null)).map(([x, y]) => x - y), m = d.reduce((x, y) => x + y, 0) / d.length; out.T7 = on.length === 2 * n && of("LOOM", false).length + of("DIVE", false).length === 2 * n ? { held: d.length > 0 && Math.abs(m) <= b.moved, said: `${d.length} pairs, the first spike ${d.length ? m.toFixed(1) : "-"} frames later with the shadow on average` } : { held: null, said: "NOT READ" };
    const map = extra && extra.map, card = extra && extra.card; out.T8 = map ? { held: map.mean <= b.apart, said: `${map.places} squares, ${map.mean.toFixed(4)} of the sun apart on average (bias ${map.bias.toFixed(4)}, most ${map.most.toFixed(2)}, taken there ${map.dark.toFixed(2)})` } : { held: null, said: "NOT READ" };
    out.T9 = card ? { held: card.still.every((x) => x.mean <= b.mean && x.most <= b.most), said: card.still.map((x) => `${x.what}: mean ${x.mean}, most ${x.most} grey levels`).join("; ") } : { held: null, said: "NOT READ" }; return out;
}
