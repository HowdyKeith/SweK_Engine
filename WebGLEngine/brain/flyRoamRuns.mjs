// WebGLEngine/brain/flyRoamRuns.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRoam-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 17.
//
// SECTION 17'S RUNS: lives of the roaming fly (brain/flyRoam.mjs) in the rain garden, and what both its eyes see along stretches of them, with and without a predator. tools/ship/flyRoamRun.mjs runs them.
// A life needs what the upward lenses see at every tick. The garden is drawn once from where the fly stands, on a map fixed in the world, by the answer key's own rules, and what each lens sees is summed from it, its directions weighed as the answer key weighs its looks: as good a picture for a fraction of
// the work, as the gate checks. Stretches use the answer key itself, with the rain. Pure: no node import, no DOM.
"use strict";
import * as F from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as M from "./flyEmdLplc2Gf.mjs";
import * as Y from "./flyRain.mjs";
import * as W from "./flyWide.mjs";
import * as R from "../world/rainGarden.mjs";
import * as S from "../world/swayTree.mjs";
import * as L from "./flyRoam.mjs";
import { bothEyes, eyeScreens, createLateLevel } from "./flyBothEyes.mjs";
import { makeTallEye } from "./flyTallEye.mjs";
import { createHushModel, HUSH_RULES } from "./flyHush.mjs";
import { treeBy, windToward, spikeFrames, SWAY_RUNS } from "./flySway.mjs";
import { sunBehind } from "./flyTreeShade.mjs";
import { makeSky, skyAtTime } from "../world/cloudSky.mjs";
import { makePond, pondAtTime, shoreAt } from "../world/pondWater.mjs";
import { treeShade } from "../world/treeShade.mjs";
import { shadeParts } from "../world/crownShade.mjs";
import { shadeOf } from "../world/ballShadow.mjs";
import { flowerParts, withFlowers } from "../world/gardenFlowers.mjs";
import { NR, wrap } from "./rl/compassEnv.mjs";

const DEG = Math.PI / 180, from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
/** Section 17.3's choices. */
export const ROAM_RUNS = Object.freeze({
    start: 5, seeds: from(921, 12), ticks: 18000, wind: 4, strong: 10, covers: Object.freeze([0, 0.7, 1]), cover: 0.7,   // s; the lives' gardens; ticks; m/s; the clouds, and those of the rain garden's page
    dry: from(941, 10), wet: from(941, 20), rain: 25, settle: 100, stretch: 500, rays: 32,   // the stretches with nothing there, in the dry and in rain (mm/h, the page's own); ticks not counted, ticks counted; looks a lens
    visitors: from(961, 11), ways: Object.freeze([-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150]), els: Object.freeze([0, 30]), facing: 185,   // the stretches with a predator: from where, degrees to the right of where the fly is turned in frame `facing` (the predator then is 20 degrees wide), and up
    curves: from(972, 11), over: Object.freeze([180, 206]), curve: Object.freeze([1.05 * DEG, 3 * DEG]), within: 18000,   // those in which the predator comes while the fly curves: in these frames it turns itself by so much a tick; the ticks it is looked for in
    skyEvery: 100, treeEvery: 25, moved: 0.5,   // a life's picture: the sky drawn again every so many ticks, the birch too or when the fly has gone so many cm
});

// ---- the garden from one spot, on a map ---------------------------------------------------------------------------------------------------------------------------

/** degrees between the map's directions, the lowest and the highest; radians, how wide one of them is taken to be. */
export const MAP = Object.freeze({ step: 0.5, low: -4.5, high: 90, ang: 0.6 * DEG });
const NA = Math.round(360 / MAP.step), NE = Math.round((MAP.high - MAP.low) / MAP.step) + 1;
/** The map's directions in the world, row by row upward, each row once round from straight ahead: 3 numbers each. */
export const MAP_DIRS = (() => { const d = new Float64Array(3 * NA * NE); for (let j = 0; j < NE; j++) for (let i = 0; i < NA; i++) { const a = i * MAP.step * DEG, e = (MAP.low + j * MAP.step) * DEG, o = 3 * (j * NA + i); d[o] = Math.cos(e) * Math.cos(a); d[o + 1] = Math.sin(e); d[o + 2] = Math.cos(e) * Math.sin(a); } return d; })();
/** Sky and ground from `eye` at time t in each of the map's directions, without the birch. */
export function skyMap(world, eye, t) { const g = new Float64Array(NA * NE), d = [0, 0, 0]; for (let q = 0; q < g.length; q++) { for (let k = 0; k < 3; k++) d[k] = MAP_DIRS[3 * q + k]; g[q] = R.lumaOf(R.look(world, eye, d, MAP.ang, t)); } return g; }
const COVER = new Float32Array(NA * NE * S.SLABS), LIGHT = new Float32Array(NA * NE * S.SLABS), SEEN = new Uint8Array(NA * NE);
/** The same with a tree's parts laid over it as brain/flySway.mjs's withTree lays them; `lit`: the light against the daylight. */
export function treeMap(back, parts, eye, lit) {
    const order = S.orderParts(parts, eye), p = order.words, K = S.SLABS, out = Float64Array.from(back), touched = [], d = [0, 0, 0], h = { s: 0, ny: 0 };
    for (let slab = K - 1; slab >= 0; slab--) for (let i = order.first[slab], end = i + order.count[slab]; i < end; i++) {
        const o = S.PART * i, x = p[o] - eye[0], y = p[o + 1] - eye[1], z = p[o + 2] - eye[2], D = Math.sqrt(x * x + y * y + z * z), size = Math.hypot(p[o + 3] + S.TREE.lap * p[o + 7], p[o + 7] + Math.abs(p[o + 11])), wide = D > size ? Math.asin(size / D) + MAP.ang : Math.PI, near = Math.cos(Math.min(Math.PI, wide)), ux = x / D, uy = y / D, uz = z / D;
        // the rows and columns the part can reach, then the same test withTree makes for a ray
        const el = Math.asin(uy) / DEG, az = Math.atan2(uz, ux) / DEG, w = wide / DEG, j0 = Math.max(0, Math.ceil((el - w - MAP.low) / MAP.step)), j1 = Math.min(NE - 1, Math.floor((el + w - MAP.low) / MAP.step)), round = Math.abs(el) + w >= 89.9, reach = round ? 180 : Math.asin(Math.min(1, Math.sin(wide) / Math.cos(el * DEG))) / DEG, i0 = Math.ceil((az - reach) / MAP.step), i1 = round ? i0 + NA - 1 : Math.floor((az + reach) / MAP.step);
        for (let j = j0; j <= j1; j++) for (let c = i0; c <= i1; c++) {
            const q = j * NA + (((c % NA) + NA) % NA); d[0] = MAP_DIRS[3 * q]; d[1] = MAP_DIRS[3 * q + 1]; d[2] = MAP_DIRS[3 * q + 2]; if (d[0] * ux + d[1] * uy + d[2] * uz < near) continue;
            const a = S.coverPart(p, o, eye, d, MAP.ang, h); if (!(a > 0) || h.s >= (d[1] < 0 ? -eye[1] / d[1] : Infinity)) continue; if (!SEEN[q]) { SEEN[q] = 1; touched.push(q); } const k = q * K + slab; COVER[k] += a * (1 - COVER[k]); LIGHT[k] += a * (R.lumaOf(S.partColour(p, o, h.ny, lit)) - LIGHT[k]);
        }
    }
    for (const q of touched) { let open = 1, here = 0; for (let s = 0; s < K; s++) { const k = q * K + s; here += open * LIGHT[k]; open *= 1 - COVER[k]; COVER[k] = LIGHT[k] = 0; } out[q] = here + open * back[q]; SEEN[q] = 0; } return out;
}
/** Which of the map's columns a heading th (radians counterclockwise) turns the fly by, to the nearest. */
export const turnOf = (th) => { const h = Math.round(-th / DEG / MAP.step) % NA; return h < 0 ? h + NA : h; };
/** createLookup(eye, lenses) -> (map, turn, out): puts in out[lens] what each of those lenses sees when the fly is turned by that many of the map's columns (turnOf): the map's directions about its axis weighed as brain/flyRain.mjs's makeConeEye weighs its looks, all of them and not a few. High up, where the columns crowd together, some are left out. */
export function createLookup(eye, lenses) {
    const fw = F.EYE.fwhmDeg, reach = 1.5 * fw, k4 = (4 * Math.LN2) / (fw * fw), row = [], col = [], wt = [], first = [0];
    for (const c of lenses) {
        const a = F.azelOf(eye.dirs.subarray(3 * c, 3 * c + 3)), sa = Math.sin(a.el * DEG), ca = Math.cos(a.el * DEG), from = wt.length; let sum = 0;
        for (let j = Math.max(0, Math.ceil((a.el - reach - MAP.low) / MAP.step)); j < NE && MAP.low + j * MAP.step <= a.el + reach; j++) {
            const e = (MAP.low + j * MAP.step) * DEG, ce = Math.max(1e-9, Math.cos(e)), skip = Math.max(1, Math.min(90, Math.floor(0.7 / ce))), cut = (Math.cos(reach * DEG) - sa * Math.sin(e)) / (ca * ce); if (cut >= 1) continue; const half = cut <= -1 ? 180 : Math.acos(cut) / DEG;
            for (let i = Math.ceil((a.az - half) / MAP.step / skip) * skip; i * MAP.step <= a.az + half && i * MAP.step < a.az + 180; i += skip) { const th = Math.acos(Math.min(1, sa * Math.sin(e) + ca * ce * Math.cos(i * MAP.step * DEG - a.az * DEG))) / DEG, w = skip * ce * Math.exp(-k4 * th * th); row.push(j * NA); col.push(((i % NA) + NA) % NA); wt.push(w); sum += w; }
        }
        for (let i = from; i < wt.length; i++) wt[i] /= sum; first.push(wt.length);
    }
    const Row = Int32Array.from(row), Col = Int32Array.from(col), Wt = Float64Array.from(wt); return (g, turn, out) => { for (let l = 0; l < lenses.length; l++) { let s = 0; for (let i = first[l], end = first[l + 1]; i < end; i++) { const c = Col[i] + turn; s += Wt[i] * g[Row[i] + (c < NA ? c : c - NA)]; } out[lenses[l]] = s; } return out; };
}

// ---- the lives ----------------------------------------------------------------------------------------------------------------------------------------------------

/** What every run needs: kit({ compass, nose, circuit, lattice }) from the texts of the two rounds' records, the mushroom body's circuit and the eye's calibration run. */
export function makeRoamKit({ compass, nose, circuit, lattice, rays = ROAM_RUNS.rays }) {
    const eye = bothEyes(makeTallEye()), ring = L.createSkyRing(eye), wiring = L.wiringOf(circuit), flower = flowerParts(L.ROAM.flowers.map(([x, y]) => [V.makePose().eye[0] + x, V.makePose().eye[2] - y])); let E = null, screens = null;
    return { eye, ring, wiring, flower, home: V.makePose(), look: createLookup(eye, ring.lenses), compass: () => L.compassOf(compass), nose: () => L.noseOf(wiring, nose), get E() { return (E ||= Y.makeConeEye(eye, rays)); }, get screens() { return (screens ||= eyeScreens(makeTallEye(), lattice)); } };
}
/** The garden of a seed as the page makes it: its birch in the wind, its sky with the sun behind the birch, its pond. */
export function gardenOf(home, seed, { cover, wind }) { const toward = windToward(seed), tree = treeBy(home, seed, SWAY_RUNS.mid); return { seed, toward, tree, blow: S.windOn(tree, { speed: wind, toward }), sky: cover === null ? null : makeSky({ cover, speed: wind, toward, seed, sunAz: sunBehind(home, tree) }), pond: makePond({ seed, speed: wind, toward }) }; }
/** The birch's parts at time t in the light its own shade leaves them, and that shade. */
function birchAt(G, t, sky, shade = null) { const parts = S.poseTree(G.blow, t), leaves = treeShade(parts, sky, null, new Float32Array(parts.length / S.PART)); return { leaves, parts: shadeParts(parts, { leaves, shade, sky, on: R.lightOn({ sky }) }) }; }
/** createSight(kit, G) -> (S, k): what the ring neurons of a fly in state S get at tick k in garden G (REUSED). */
export function createSight(kit, G, q = ROAM_RUNS) {
    const v = new Float64Array(kit.eye.n), out = new Float64Array(NR); let back = null, backAt = -Infinity, map = null, mapAt = -Infinity, sky = null, spot = null, turned = null;
    return (s, k) => {
        const t = q.start + k * B.STIM.step, P = L.roamPose(kit.home, s); if (k - backAt >= q.skyEvery) { sky = skyAtTime(G.sky, t); back = skyMap({ sky, pond: pondAtTime(G.pond, t) }, P.eye, t); backAt = k; mapAt = -Infinity; }
        if (k - mapAt >= q.treeEvery || Math.hypot(P.eye[0] - spot[0], P.eye[1] - spot[1], P.eye[2] - spot[2]) > q.moved) { map = treeMap(back, birchAt(G, t, sky).parts, P.eye, sky.light); mapAt = k; spot = P.eye; turned = null; }
        const h = turnOf(s.th); if (h !== turned) { out.set(kit.ring(kit.look(map, h, v))); turned = h; } return out;
    };
}
/** The four flies: TOLD its true heading; its eyes SHUT, so it counts its own turns; it reads the sky and KEEPS what it learned on its look-round; it LEARNS on, as it was trained to. */
export const ARMS = Object.freeze(["TOLD", "SHUT", "KEEPS", "LEARNS"]);
/** One life: { G, roamer, compass, sight (createSight's, null when it sees nothing), tick(k) } for job { seed, cover, wind, arm }. facing: how far to its left it is turned when it begins, degrees; looks, steady: how it looks round (brain/flyRoam.mjs). */
export function startLife(kit, { seed, cover = null, wind, arm, facing = 0, looks, steady }) {
    if (!ARMS.includes(arm)) throw new Error(`startLife: ${arm} -- ${ARMS.join(", ")}`); const sees = arm === "KEEPS" || arm === "LEARNS", G = gardenOf(kit.home, seed, { cover: sees ? cover : null, wind }), sight = sees ? createSight(kit, G) : null, none = new Float64Array(NR);
    const compass = kit.compass(), roamer = L.createRoamer({ compass, nose: kit.nose(), nk: kit.wiring.nk, seed, water: (x, y) => shoreAt(kit.home.eye[0] + x, kit.home.eye[2] - y), told: arm === "TOLD", learns: arm === "LEARNS", looks, steady }); roamer.S.th = wrap(facing * DEG); return { G, roamer, compass, sight, tick(k) { roamer.step(sight ? sight(roamer.S, k) : none, wind); return roamer.S; } };
}
const two = (x) => Math.round(100 * x) / 100;
/** A whole life's line in the record: { ...job, visits [[tick, flower, bad, went in, off, searched]], homes, kept (the heading, minute by minute: the mean cosine of how far it has slipped since the look-round), given, put, far }. */
export function runLife(kit, job, ticks = ROAM_RUNS.ticks) {
    const { roamer: { S: s }, tick } = startLife(kit, job), sum = [0, 0, 0], num = [0, 0, 0]; let slip = 0, far = 0;
    for (let k = 0; k < ticks; k++) { tick(k); if (s.mode === "look") slip = s.phi - s.th; else { const m = Math.floor((3 * k) / ticks); sum[m] += Math.cos(s.phi - s.th - slip); num[m]++; } far = Math.max(far, Math.hypot(s.x, s.y)); }
    return { ...job, ticks, visits: s.visits.map((v) => [v.k, v.flower, +v.bad, +v.go, two(v.off), +v.sought]), homes: s.homes.map(two), kept: sum.map((x, m) => (num[m] ? Math.round(1000 * x / num[m]) / 1000 : null)), given: s.given, put: s.put, far: two(far) };
}

/** One moment in garden G as brain/flyWide.mjs's sceneValues takes a scene (its only row): the eye at pose P at time t, in rain (mm/h) or dry, with a flower list or none. */
export function sceneOf(G, { t, P, rate = 0, flower = null }) {
    const sky = skyAtTime(G.sky, t), { leaves, parts } = birchAt(G, t, sky), rain = rate ? R.makeRain(rate, G.seed) : null;
    return { rows: [null], rain, water: rain && R.makeWater(R.steadyFilm(rate)), at: () => ({ t, P, ball: null, sky, shade: null, leaves, rings: rain && R.stepRings(R.makeRings(), rain, t - R.GARDEN.ringLife, t), pond: pondAtTime(G.pond, t), parts: flower ? withFlowers(parts, flower, { sky, shade: null, leaves }) : parts }) };
}

// ---- the stretches ------------------------------------------------------------------------------------------------------------------------------------------------

/** Where a stretch begins: at the job's tick, less the frames to settle; or, for one that curves, at the first tick from there on from which the fly will be curving as the predator arrives. path: the life so far, longer when more(k) is called. */
export function beginOf(job, path, more, q = ROAM_RUNS) {
    if (!job.curve) return job.at - (job.az === undefined ? q.settle : 0); for (let k = job.at; k < q.within; k++) { more(k + q.over[1]); let i = q.over[0]; while (i < q.over[1] && Math.abs(path[k + i].turned) > q.curve[0] && Math.abs(path[k + i].turned) < q.curve[1]) i++; if (i === q.over[1]) return k; } throw new Error(`beginOf: the fly of seed ${job.seed} never curves`);
}
/** A garden frame by frame, as brain/flyWide.mjs's sceneValues takes a scene: { rows, rain, water, at }. rows: flightRows' places of the predator; poseAt(k), time(k): the fly's pose and the time in frame k; facing: the frame whose pose says where the predator comes from; wind, rate: m/s, rain in mm/h; flower: a flower list or none. A frame asked for past others has their rings too, put down frame by frame: a square of water keeps the two that came last. */
export function filmOf(G, { rows, poseAt, time, facing = ROAM_RUNS.facing, wind, rate = 0, flower = null }) {
    const rain = rate ? R.makeRain(rate, G.seed, [100 * wind * G.toward[0], 100 * wind * G.toward[1]]) : null, water = rain && R.makeWater(R.steadyFilm(rate)), rings = rain && R.stepRings(R.makeRings(), rain, time(0) - R.GARDEN.ringLife, time(0)); let upTo = 0;
    const at = (k) => { const t = time(k), P = poseAt(k), r = rows[k], sky = skyAtTime(G.sky, t), ball = r ? V.bodyAt({ ...poseAt(facing), eye: P.eye }, r.az, r.el, r.dist, B.STIM.r) : null, shade = shadeOf(ball, sky), { leaves, parts } = birchAt(G, t, sky, shade); if (rings) for (; upTo < k; upTo++) R.stepRings(rings, rain, time(upTo), time(upTo + 1)); return { t, P, ball, sky, shade, leaves, rings, pond: pondAtTime(G.pond, t), parts: flower ? withFlowers(parts, flower, { sky, shade, leaves }) : parts }; };
    return { rows, rain, water, at };
}
/**
 * A stretch of a life under the page's clouds and wind, with flowers there: filmOf's scene and { turns, modes, first (its first tick) }. job: { seed, at (the tick it counts from), rate (rain, mm/h) } and, with a predator, { az, el }: it flies the loom flight at where the fly is, from az to the right of where the
 * fly is turned in frame q.facing. q.steady: the fly looks round with its compass held.
 */
export function stretchScene(kit, job, q = ROAM_RUNS) {
    const { wind, cover, steady } = q, { G, roamer, tick } = startLife(kit, { seed: job.seed, cover, wind, arm: "KEEPS", steady }), s = roamer.S, comes = job.az !== undefined, rows = comes ? Y.flightRows("loom").map((r) => r && { ...r, az: job.az, el: job.el }) : Array.from({ length: q.settle + q.stretch }, () => null), life = [], more = (n) => { while (life.length < n) { life.push({ P: L.roamPose(kit.home, s), turned: s.turned, mode: s.mode }); tick(life.length - 1); } }, first = beginOf(job, life, more, q); more(first + rows.length); const path = life.slice(first, first + rows.length);
    return { ...filmOf(G, { rows, poseAt: (k) => path[k].P, time: (k) => q.start + (first + k) * B.STIM.step, facing: q.facing, wind, rate: job.rate, flower: kit.flower }), turns: path.map((p) => p.turned), modes: path.map((p) => p.mode), first };
}
/** What both eyes see along such a stretch, frame by frame: { values, turns, modes, rows, first }. */
export function stretchOf(kit, job, q = ROAM_RUNS) { const { turns, modes, rows, first, ...film } = stretchScene(kit, job, q); return { values: W.sceneValues({ E: kit.E }, { rows, ...film }), turns, modes, rows, first }; }
/** Both rules on one screen: HUSH as it stands (brain/flyHush.mjs), and AFRESH, the same with the looming cells started afresh in every frame in which the fly has turned itself by more than ROAM.turn, what they have got used to kept. { rule: { nAct, spikes (frames) } }. */
export function readRoam({ w, h, map, units }, values, turns, turn = L.ROAM.turn) {
    const scale = (B.FRAME.w * B.FRAME.h) / units.length; return Object.fromEntries([["HUSH", Infinity], ["AFRESH", turn]].map(([name, most]) => { const level = createLateLevel(HUSH_RULES.HUSH), make = () => createHushModel({ w, h, units, level }); let m = make(); const nAct = values.map((v, k) => { if (Math.abs(turns[k]) > most) m = make(); return m.step(B.eyeFrame(map, v)).nAct; }); return [name, { nAct, spikes: spikeFrames(M.gfSimulate(nAct.map((x) => x * scale)).spikes) }]; }));
}
/** A stretch's line in the record: { ...job, first, n, from, fast (frames of its own fast turns), eyes: { RIGHT, LEFT: { rule: [[frame, the predator's width, what the fly was doing]] } } }. */
export function runStretch(kit, job, q = ROAM_RUNS, stretch = stretchOf(kit, job, q)) {
    const { values, turns, modes, rows, first } = stretch; return { ...job, first, n: rows.length, from: q.settle, fast: turns.reduce((n, u) => n + (Math.abs(u) > L.ROAM.turn), 0), eyes: Object.fromEntries(Object.entries(kit.screens).map(([side, screen]) => [side, Object.fromEntries(Object.entries(readRoam(screen, values, turns)).map(([rule, x]) => [rule, x.spikes.map((k) => { const i = Math.min(k, rows.length - 1); return [k, rows[i] ? Math.round(10 * rows[i].theta) / 10 : null, modes[i]]; })]))])) };
}

/** Every registered run: lives, the stretches with nothing there (the first of them in the look-round), those with a predator, and those in which it comes while the fly curves. */
export function roamJobs(q = ROAM_RUNS) {
    const find = q.seeds.flatMap((seed) => [...["TOLD", "SHUT"].map((arm) => ({ set: "FIND", seed, cover: null, wind: q.wind, arm })), ...q.covers.flatMap((cover) => ["KEEPS", "LEARNS"].map((arm) => ({ set: "FIND", seed, cover, wind: q.wind, arm }))), { set: "WIND", seed, cover: null, wind: q.strong, arm: "SHUT" }, { set: "WIND", seed, cover: q.cover, wind: q.strong, arm: "KEEPS" }]);
    const at = (i) => 200 + 300 * (i % 8), calm = [[0, q.dry], [q.rain, q.wet]].flatMap(([rate, seeds]) => seeds.map((seed, i) => ({ set: "CALM", seed, at: at(i), rate }))), come = [0, q.rain].flatMap((rate, m) => q.visitors.map((seed, i) => ({ set: "COME", seed, at: 620 + 170 * i, rate, az: q.ways[i], el: q.els[(i + m) % 2] }))), curve = q.curves.map((seed, i) => ({ set: "CURVE", seed, at: 620, rate: 0, az: q.ways[i], el: q.els[i % 2], curve: true })); return [...find, ...calm, ...come, ...curve];
}
/** One of them: its line in the record. ticks: a life cut short, for the gate. */
export const runRoam = (kit, job, ticks) => (job.arm ? runLife(kit, job, ticks) : runStretch(kit, job));

// ---- what the note forecasts --------------------------------------------------------------------------------------------------------------------------------------

/** Section 17.4's lines. */
export const ROAM_BOUNDS = Object.freeze({ more: 10, share: 0.5, kept: 0.9, home: 1.5, before: 0.75, after: 0.55, hushFalse: 5, afreshFalse: 4, less: 3, seen: 18, curving: 8, from: 10, to: 70 });
/** A stretch's first counted spike by a rule, in either eye: { at, wide, side } or null. */
export function firstOf(row, rule) { let b = null; for (const [side, e] of Object.entries(row.eyes)) for (const [at, wide] of e[rule]) if (at >= row.from && (!b || at < b.at)) b = { at, wide, side }; return b; }
/** How a stretch with a predator ended: "in time" (the first spike with it 10 to 70 degrees wide), "early", "late" or "missed". */
export function howOf(row, rule, b = ROAM_BOUNDS) { const f = firstOf(row, rule); return !f ? "missed" : f.wide < b.from ? "early" : f.wide > b.to ? "late" : "in time"; }
/** The right choices at the visits whose number in the day is from a to b (1 is a day's first): [right, all]. */
export function choices(lives, a, b) { let k = 0, n = 0; for (const r of lives) r.visits.forEach((v, i) => { const t = (i % 30) + 1; if (t >= a && t <= b) { n++; k += v[2] !== v[3]; } }); return [k, n]; }
const middle = (a) => { const b = [...a].sort((x, y) => x - y), n = b.length; return n ? (n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2) : NaN; }, sum = (a) => a.reduce((s, x) => s + x, 0);
/** Section 17.4: { id: { held (null when a set is not whole), said } }. */
export function scoreRoam(rows, q = ROAM_RUNS, b = ROAM_BOUNDS) {
    const all = roamJobs(q), out = {}, is = (w) => (r) => Object.entries(w).every(([k, v]) => r[k] === v), of = (w) => rows.filter(is(w)), whole = (...ws) => ws.every((w) => of(w).length === all.filter(is(w)).length), put = (id, ws, f) => { if (!whole(...ws)) { out[id] = { held: null, said: "NOT READ" }; return; } const [held, said] = f(); out[id] = { held, said }; };
    const minutes = (r) => (r.ticks * B.STIM.step) / 60, rate = (rs) => sum(rs.map((r) => r.visits.length)) / sum(rs.map(minutes)), one = (x) => x.toFixed(1), beats = (A, C) => A.filter((r) => r.visits.length > C.find((c) => c.seed === r.seed).visits.length).length, life = (arm, cover, set = "FIND") => ({ set, arm, cover }), shut = life("SHUT", null), told = life("TOLD", null), n = q.seeds.length, sky = (c) => (c === 0 ? "clear" : c === 1 ? "overcast" : `clouds ${c}`);
    q.covers.forEach((c, i) => put("K" + (i + 1), [life("KEEPS", c), shut], () => { const A = of(life("KEEPS", c)), S = of(shut), k = beats(A, S); return [k >= b.more, `${sky(c)}: more flowers than with its eyes shut in ${k} of ${n} gardens, ${one(rate(A))} a minute against ${one(rate(S))}`]; }));
    put("K4", [life("KEEPS", q.cover, "WIND"), life("SHUT", null, "WIND")], () => { const A = of(life("KEEPS", q.cover, "WIND")), S = of(life("SHUT", null, "WIND")), k = beats(A, S); return [k >= b.more, `in a wind of ${q.strong} m/s, clouds ${q.cover}: in ${k} of ${n}, ${one(rate(A))} a minute against ${one(rate(S))}`]; });
    const each = (id, arms, f, test, what) => put(id, q.covers.flatMap((c) => arms.map((a) => life(a, a === "TOLD" ? null : c))), () => { const x = q.covers.map(f); return [x.every(test), `${what}: ${x.map((v, i) => `${sky(q.covers[i])} ${Array.isArray(v) ? v.map(one).join(" against ") : v.toFixed(2)}`).join(", ")}`]; });
    each("K5", ["KEEPS", "TOLD"], (c) => rate(of(life("KEEPS", c))) / rate(of(told)), (x) => x >= b.share, "its share of the flowers one that is told its heading finds"); each("K6", ["KEEPS", "LEARNS"], (c) => [rate(of(life("KEEPS", c))), rate(of(life("LEARNS", c)))], ([a, l]) => a > l, "flowers a minute, keeping what it learned against learning on");
    each("K7", ["KEEPS"], (c) => { const a = of(life("KEEPS", c)); return sum(a.map((r) => r.kept[2])) / a.length; }, (x) => x >= b.kept, "how well it keeps its heading in the third minute"); each("K8", ["KEEPS"], (c) => middle(of(life("KEEPS", c)).flatMap((r) => r.homes)), (x) => x <= b.home, "cm from home when it thinks it is there, the middle one");
    const nose = q.covers.map((c) => life("KEEPS", c)), picks = (id, from, to, test) => put(id, nose, () => { const [k, m] = choices(of({ set: "FIND", arm: "KEEPS" }), from, to); return [test(k / m), `right at ${k} of ${m} of a day's flowers ${from} to ${to}`]; }); picks("N1", 6, 15, (x) => x >= b.before); picks("N2", 16, 20, (x) => x < 0.5); picks("N3", 21, 30, (x) => x >= b.after);
    const calm = () => { const a = of({ set: "CALM" }), f = (rule, w = {}) => a.filter(is(w)).filter((r) => firstOf(r, rule)).length; return { h: f("HUSH"), m: f("AFRESH"), said: `nothing comes, false: HUSH ${f("HUSH")}, AFRESH ${f("AFRESH")} of ${a.length} (in the dry ${f("HUSH", { rate: 0 })} and ${f("AFRESH", { rate: 0 })}, in rain ${f("HUSH", { rate: q.rain })} and ${f("AFRESH", { rate: q.rain })})` }; }, quiet = [{ set: "CALM" }];
    put("A1", quiet, () => { const c = calm(); return [c.h >= b.hushFalse, c.said]; }); put("A2", quiet, () => { const c = calm(); return [c.m <= b.afreshFalse, c.said]; }); put("A3", quiet, () => { const c = calm(); return [c.h - c.m >= b.less, `${c.h - c.m} fewer by AFRESH`]; });
    const came = (set) => { const a = of({ set }), n = (rule, w) => a.filter((r) => howOf(r, rule, b) === w).length; return { h: n("HUSH", "in time"), m: n("AFRESH", "in time"), said: `of ${a.length}, ${["HUSH", "AFRESH"].map((rule) => `${rule} ${["in time", "early", "late", "missed"].map((w) => `${n(rule, w)} ${w}`).join(", ")}`).join("; ")}` }; };
    put("A4", [{ set: "COME" }], () => { const c = came("COME"); return [c.m >= b.seen, `a predator comes, ${c.said}`]; }); put("A5", [{ set: "COME" }], () => { const c = came("COME"); return [c.m >= c.h, `in time by AFRESH ${c.m}, by HUSH ${c.h}`]; }); put("A6", [{ set: "CURVE" }], () => { const c = came("CURVE"); return [c.m >= b.curving, `it comes as the fly curves, ${c.said}`]; }); return out;
}
