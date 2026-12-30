// WebGLEngine/brain/flyRainCard.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/rainGardenGpu-selfcheck.mjs, tools/ship/flyStorm-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 1 (committed at 9a5958710, before this file existed).
//
// THE FLY'S EYE ON THE CARD, IN THE RAIN: render/rainGardenGpu's six faces into the fly chat's own luminance pass and cone gather (flyLumaBatch, flyPageGather, both unchanged), one submit a frame. For a page or a gate.
"use strict";
import { createRainGarden } from "../render/rainGardenGpu.mjs";
import { createLumaBatch } from "./flyLumaBatch.mjs";
import { createPageGather } from "./flyPageGather.mjs";
import { channelYield } from "../gfx/hearSooner.mjs";
import { cellValues } from "./flyChain.mjs";
import { flightRows, RAIN_RUNS } from "./flyRain.mjs";
import * as V from "./flyEngineView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as R from "../world/rainGarden.mjs";
import { flashFor, STORM_RUNS } from "./flyStorm.mjs";
import { lightAt } from "../world/stormLight.mjs";
import { swayScene } from "./flySway.mjs";

/** createRainEye({ gpu, eye (flyEyeView.makeEye()), P, size }) -> { garden, values(P, world, opts, also), destroy() }: values draws the world (setWorld's), reads the 757 cells back, and lets `also(enc)` add passes to the same submit.
 *  It may be called again before the last answer is there, up to `flying` drawings at once (section 23 of the note); the answers come in the order asked. hear(on): ask the card "done?" over and over while waiting (gfx/hearSooner.mjs). */
export async function createRainEye({ gpu, eye, P = V.makePose(), size = 256, flying = 2 } = {}) {
    if (!eye || !eye.dirs) throw new Error("createRainEye: eye -- flyEyeView.makeEye()");
    const garden = await createRainGarden({ gpu, size }); let batch = null, gather = null;
    try { batch = await createLumaBatch({ gpu, targets: garden.faces, size }); gather = await createPageGather({ gpu, lumaBuffer: batch.buffer, size, axes: Float64Array.from(eye.dirs), P, ring: flying }); }
    catch (e) { garden.destroy(); if (batch) batch.destroy(); throw e; }
    let turns = null; return {
        garden, n: eye.n, hear(on) { gather.setHear(on ? { yieldTask: (turns ||= channelYield()) } : null); },
        async values(pose, world, opts = {}, also = null) {
            if (world) garden.setWorld(world); gather.setPose(pose);
            const raw = await gather.collect(await gather.submit({ prelude: (enc) => { garden.encodeFaces(enc, pose.eye, opts); batch.encode(enc); if (also) also(enc); } }));
            return cellValues(raw, eye.n);
        },
        destroy() { if (turns) turns.close(); gather.destroy(); batch.destroy(); garden.destroy(); },
    };
}
/** A registered flight drawn by the card: job { kind, R, seed } -> its rows and one Float32Array of cell values a frame, the world as flyRain.flightValues has it (steady film, still clouds, no rings). `only`: just these frames. */
export async function cardFlight(E, job, { only = null } = {}) {
    const rows = flightRows(job.kind, job.frames ? { frames: job.frames } : {}), P = V.makePose(), rain = job.R > 0 ? R.makeRain(job.R, job.seed) : null, water = job.R > 0 ? R.makeWater(R.steadyFilm(job.R)) : null, t0 = RAIN_RUNS.start, values = [];
    for (const k of only || rows.keys()) { const row = rows[k]; values.push(await E.values(P, { water, rain, t: t0 + k * B.STIM.step }, { t: t0, ball: row ? V.bodyAt(P, row.az, row.el, row.dist, B.STIM.r) : null })); }
    return { rows, values };
}
/** A registered lightning flight (brain/flyStorm.mjs) drawn by the card: job { kind: "alone", R, seed, storm }. `only`: just these frames; `rain: false`: the wet ground and the flash without the drops. */
export async function cardStorm(E, job, { only = null, rain: falling = true } = {}) {
    if (job.kind !== "alone") throw new Error(`cardStorm: ${job.kind} -- the card flies the flights with no predator`);
    const rows = flightRows("alone", { frames: STORM_RUNS.frames }), P = V.makePose(), rain = falling && job.R > 0 ? R.makeRain(job.R, job.seed) : null, water = job.R > 0 ? R.makeWater(R.steadyFilm(job.R)) : null, t0 = RAIN_RUNS.start, values = [], f = job.storm ? flashFor(P, job.seed, job.storm, STORM_RUNS.strike) : null;
    for (const k of only || rows.keys()) { const t = t0 + k * B.STIM.step, L = f ? lightAt(f, t, t + B.STIM.step) : null; values.push(await E.values(P, { water, rain, t, flash: L && { ...L, segs: f.segs } }, { t: t0 })); }
    return { rows, values, flash: f };
}
/** A registered flight with the tree (brain/flySway.mjs's job) drawn by the card. `only`: just these frames; `rain: false`: the wet ground without the drops; `tree: false`: the same flight, the eye where it would be, with the tree not drawn. */
export async function cardSway(E, job, opts = {}) { return cardScene(E, swayScene(V.makePose(), job), opts); }
/** Any scene in swayScene's shape (brain/flyCalm.mjs's calmScene is one) drawn by the card, with cardSway's options. */
export async function cardScene(E, A, { only = null, tree = true, rain = true } = {}) {
    const values = []; for (const k of only || A.rows.keys()) { const { t, P, parts, ball, sky = null, pond = null, rings = null, shade = null, leaves = null, treeInPond = false } = A.at(k); values.push(await E.values(P, { water: A.water, rain: rain ? A.rain : null, t, tree: tree ? parts : null, sky, pond, rings, shade, leaves, treeInPond }, { t: A.t0, ball })); } return { rows: A.rows, values };
}
