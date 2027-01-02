// WebGLEngine/brain/gardenAliensRuns.mjs -- 2027-01-01 -- does the roaming fly mind ALIEN PLANTS where its flowers stood? The runs and forecasts of brain/FLY_RAIN_WORLD_WIP.md section 28. Pure; the record is brain/garden_aliens.json.
// Flown by tools/ship/flyRoamRun.mjs --round 28, gate tools/ship/gardenAliens-selfcheck.mjs.
"use strict";
import * as Q from "./flyRoamRuns.mjs";
import * as W from "./flyWide.mjs";
import { readHard } from "./flyHard.mjs";
import { LASTS } from "./flyLasts.mjs";
import { ALIENS, alienGarden } from "../world/gardenAliens.mjs";
import { ROAM } from "./flyRoam.mjs";

const from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
export const ALIEN_RUNS = Object.freeze({ plants: ALIENS.first, forge: Object.freeze({ detail: 0.15, triangles: 2000 }), quiet: from(1599, 10), wet: 25, stretch: 300, come: from(1609, 8), ways: Object.freeze([0, 30, -30, 60, -60, 90, -90, 120]), els: Object.freeze([0, 30]) });
/** Every registered stretch. */
export const alienJobs = (q = ALIEN_RUNS) => [...q.quiet.map((seed, i) => ({ set: "CALM", seed, at: 200 + 300 * (i % 8), rate: i < 5 ? 0 : q.wet })), ...q.come.map((seed, i) => ({ set: "COME", seed, at: 620 + 170 * i, rate: 0, az: q.ways[i], el: q.els[i % 2] }))];
/** Where the page puts them: the roaming fly's two flowers. */
export const spotsOf = (home) => ROAM.flowers.map(([x, y]) => [home.eye[0] + x, home.eye[2] - y]);
/** One stretch's line: { ...job, n, near (the least distance to a plant, cm), sky (frames in which the compass reads another sky with the plants), seen: { flowers, aliens: { RIGHT, LEFT: [[frame, the predator's width]] } } }. plants: both grown. */
export function runAlien(kit, job, plants, q = ALIEN_RUNS, room = { ...Q.ROAM_RUNS, stretch: q.stretch, steady: true }) {
    const spots = spotsOf(kit.home), flowers = { flowers: kit.flower, aliens: alienGarden(plants, spots) }, drawn = {}, seen = {}; let near = Infinity, turns, rows, sky = 0;
    for (const [name, flower] of Object.entries(flowers)) {
        const s = Q.stretchScene({ ...kit, flower }, job, room); ({ turns, rows } = s); drawn[name] = W.sceneValues({ E: kit.E }, s); if (name === "flowers") for (let k = 0; k < rows.length; k++) { const { P } = s.at(k); for (const [x, z] of spots) near = Math.min(near, Math.hypot(P.eye[0] - x, P.eye[2] - z)); }
        seen[name] = Object.fromEntries(Object.entries(kit.screens).map(([side, screen]) => [side, readHard(screen, drawn[name], { turns, pauses: [job.az === undefined ? room.settle : 0], rules: { LASTS } })[0].LASTS.map((k) => { const r = rows[Math.min(k, rows.length - 1)]; return [k, r ? Math.round(10 * r.theta) / 10 : null]; })]));
    }
    for (let k = 0; k < rows.length; k++) { const a = kit.ring(drawn.flowers[k]), b = kit.ring(drawn.aliens[k]); sky += a.some((x, i) => x !== b[i]); } return { ...job, n: rows.length, near: Math.round(100 * near) / 100, sky, seen };
}
/** Fled in time: the first startle of either eye while the predator is 10 to 70 degrees wide. */
export const inTime = (r, name) => { const first = Object.values(r.seen[name]).flat().sort((a, b) => a[0] - b[0])[0]; return !!first && first[1] !== null && first[1] >= 10 && first[1] <= 70; };
/** The startles in a stretch, each eye's own frame once. */
export const startles = (r, name) => new Set(Object.values(r.seen[name]).flat().map(([k]) => k)).size;
/** Section 28.3's forecasts: { id: { held, said } }, null where a run is missing. */
export function scoreAliens(runs, jobs = alienJobs()) {
    const key = (r) => [r.set, r.seed, r.at, r.rate, r.az, r.el].join(), have = new Set(runs.map(key)); if (!jobs.every((j) => have.has(key(j)))) return null; const calm = runs.filter((r) => r.set === "CALM"), come = runs.filter((r) => r.set === "COME"), sum = (n) => calm.reduce((s, r) => s + startles(r, n), 0), good = (n) => come.filter((r) => inTime(r, n)).length, other = runs.reduce((s, r) => s + r.sky, 0);
    const a = [sum("aliens"), sum("flowers")], b = [good("aliens"), good("flowers")]; return { A1: { held: a[0] <= a[1] + 1, said: `${a[0]} startles with the plants, ${a[1]} with the flowers, in ${calm.length} stretches with nobody there` }, A2: { held: b[0] >= b[1] - 1, said: `${b[0]} of ${come.length} in time with the plants, ${b[1]} with the flowers` }, A3: { held: other === 0, said: `another sky in ${other} of ${runs.reduce((s, r) => s + r.n, 0)} frames` } };
}
