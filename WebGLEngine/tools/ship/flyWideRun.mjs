// WebGLEngine/tools/ship/flyWideRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyWide-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 9 (committed at ea47611fc, before this file existed).
//
//   node tools/ship/flyWideRun.mjs --out brain/fly_wide.json [--rays 128]
//   node tools/ship/flyWideRun.mjs --read brain/fly_wide.json              the record against the forecasts
//
//   ... --overhead --out | --read brain/fly_even.json                     the same for section 10's 220 flights (brain/flyEven.mjs) on its three screens
//   ... --broad --out | --read brain/fly_broad.json                       the same for section 12's 220 flights on WIDE, EVEN and BROAD
//   ... --tall --out | --read brain/fly_tall.json                         the same for section 13's 270 flights through an eye that reaches the zenith (brain/flyTallEye.mjs)
//   ... --crown --out | --read brain/fly_crown.json                       the same for section 14's 120 flights with the birch's shade on its own leaves, its parts against rays and three stills on the card (brain/flyCrownShade.mjs)
//   ... --both --out | --read brain/fly_both.json                         the same for section 15's 286 flights through both eyes by the surer rule, then two stills on the card (brain/flyBothEyes.mjs)
//   ... --hush --out | --read brain/fly_hush.json                         the same for section 16's 239 flights through both eyes, a looming cell held back where things have just brightened (brain/flyHush.mjs)
//   ... --net --try                                                      section 11's map and stills alone on a practice seed, printed
//   ... --net --out | --read brain/fly_tree_shade.json                    the same for section 11's 140 flights under the birch's shadow (brain/flyTreeShade.mjs), then its map against rays and three stills on the card in a headless browser
//
// The registered flights of the steep dive: 190 flights from the answer key on four worker processes (the branch's at twice the rays), each read on the old screen and the wide one by both rules. It writes the record and prints only how much it ran, so a record can be
// committed unread; --read scores it. No exports on purpose. Exit: 0 it ran, 2 a bad option.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as T from "../../brain/flyWide.mjs";
import * as E from "../../brain/flyEven.mjs";
import * as N from "../../brain/flyTreeShade.mjs";
import * as L from "../../brain/flyTallEye.mjs";
import * as K from "../../brain/flyCrownShade.mjs";
import * as I from "../../brain/flyBothEyes.mjs";
import * as H from "../../brain/flyHush.mjs";
import { makeConeEye } from "../../brain/flyRain.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
import { parseOrExit } from "./cliArgs.mjs";
import { makeKit } from "../../brain/flyRain.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), cli = parseOrExit("flyWideRun", { values: { "--out": "path", "--read": "path", "--rays": "number" }, flags: ["--overhead", "--net", "--broad", "--tall", "--crown", "--both", "--hush", "--try"] }), arg = (k) => cli.values[k] ?? null, say = (s) => console.log("[flyWideRun] " + s);

const kind = process.env.SWEK_FLYWIDE_WORKER || (cli.flags.has("--overhead") ? "overhead" : cli.flags.has("--net") ? "net" : cli.flags.has("--broad") ? "broad" : cli.flags.has("--tall") ? "tall" : cli.flags.has("--crown") ? "crown" : cli.flags.has("--both") ? "both" : cli.flags.has("--hush") ? "hush" : "wide"), cal = () => JSON.parse(fs.readFileSync(path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), "utf8"));
const ROUND = kind === "hush" ? { jobs: H.hushJobs, score: (f) => H.scoreHush(f), run: H.runHush, raysOf: (j, n) => (I.settled(j) ? 2 * n : n), eye: () => I.bothEyes(L.makeTallEye()), what: "the pond's alarms: brain/FLY_RAIN_WORLD_WIP.md section 16", screens: () => I.eyeScreens(L.makeTallEye(), cal()) } : kind === "both" ? { jobs: I.eyesJobs, score: (f, x) => I.scoreEyes(f, x), run: I.runEyes, raysOf: (j, n) => (I.settled(j) ? 2 * n : n), eye: () => I.bothEyes(L.makeTallEye()), extra: eyesExtra, what: "the shade's misses and the left eye: brain/FLY_RAIN_WORLD_WIP.md section 15", screens: () => I.eyeScreens(L.makeTallEye(), cal()) } : kind === "net" ? { jobs: N.netJobs, rays: N.NET_RUNS.rays, run: N.runNet, score: (f, x) => N.scoreNet(f, x), extra: netExtra, what: "the fly under the birch's shadow: brain/FLY_RAIN_WORLD_WIP.md section 11", screens: (k) => E.broadScreens(k.E.eye, k.units, cal()) } : kind === "broad" ? { jobs: () => E.evenJobs(E.BROAD_RUNS), score: (f) => E.scoreBroad(f), what: "the dive from overhead again, the even screen with crosses as wide as they were: brain/FLY_RAIN_WORLD_WIP.md section 12", screens: (k) => E.broadScreens(k.E.eye, k.units, cal()) } : kind === "tall" ? { jobs: L.tallJobs, score: (f) => L.scoreTall(f), run: L.runTall, raysOf: (j, n) => (j.set === "SHADE" || j.on === "branch" ? 2 * n : n), eye: L.makeTallEye, what: "the dive from straight overhead and an eye that reaches the zenith: brain/FLY_RAIN_WORLD_WIP.md section 13", screens: (k) => L.tallScreens(k.E.eye, cal()) } : kind === "crown" ? { jobs: K.crownJobs, rays: K.CROWN_RUNS.rays, run: K.runCrown, score: (f, x) => K.scoreCrown(f, x), extra: crownExtra, eye: L.makeTallEye, what: "the birch's shade on its own leaves: brain/FLY_RAIN_WORLD_WIP.md section 14", screens: (k) => ({ PAGE: L.tallScreens(k.E.eye, cal()).TALL }) } : kind === "overhead" ? { jobs: E.evenJobs, score: E.scoreEven, what: "the dive from overhead and the even screen: brain/FLY_RAIN_WORLD_WIP.md section 10", screens: (k) => E.threeScreens(k.E.eye, k.units, cal()) } : { jobs: T.wideJobs, score: T.scoreWide, what: "the steep dive and the wide screen: brain/FLY_RAIN_WORLD_WIP.md section 9", screens: (k) => ({ OLD: T.makeScreen(k.E.eye, k.units, 0), WIDE: T.makeScreen(k.E.eye, k.units) }) };

if (process.env.SWEK_FLYWIDE_WORKER) {
    let screens = null; const kits = new Map(), kitOf = (n) => { if (!kits.has(n)) { const k = makeKit(loadUnits("R"), { rays: n }); kits.set(n, ROUND.eye ? { ...k, E: makeConeEye(ROUND.eye(), n) } : k); } return kits.get(n); }; process.on("message", (m) => { if (m === "end") { process.disconnect(); return; } const kit = kitOf(ROUND.raysOf ? ROUND.raysOf(m.job, m.rays) : m.job.on === "branch" && !ROUND.run ? 2 * m.rays : m.rays); screens ??= ROUND.screens(kit); process.send({ i: m.i, row: (ROUND.run || T.runWide)(kit, screens, m.job) }); }); process.send("ready");
} else if (cli.flags.has("--try") && ROUND.extra) { console.log(JSON.stringify(await ROUND.extra(7)));
} else if (arg("--read")) {
    const rec = JSON.parse(fs.readFileSync(path.resolve(ENG, arg("--read")), "utf8")), all = ROUND.score(rec.flights, rec.extra);
    say(`${rec.flights.length} flights at ${rec.rays} rays a cell, ${rec.date}`); for (const [id, r] of Object.entries(all)) say(`${id.padEnd(3)} ${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}   ${r.said}`);
} else {
    const out = arg("--out"), rays = Number(arg("--rays") ?? ROUND.rays ?? T.WIDE_RUNS.rays); if (!out || !Number.isInteger(rays) || rays < 4) { say("--out <file> is needed, and --rays a whole number at least 4"); process.exit(2); }
    const t0 = Date.now(), jobs = ROUND.jobs(), flights = await flyAll(jobs, rays), extra = ROUND.extra ? await ROUND.extra() : undefined;
    fs.writeFileSync(path.resolve(ENG, out), JSON.stringify({ what: ROUND.what, date: new Date().toISOString().slice(0, 10), rays, extra, flights }, null, 0).replace(/\},\{"set"/g, "},\n{\"set\"") + "\n");
    say(`${flights.length} of ${jobs.length} flights ran, ${Math.round((Date.now() - t0) / 1000)} s; written to ${out}, not read here`);
}

/** Every job on a few processes, answers in the jobs' order. */
function flyAll(jobs, rays) {
    const rows = new Array(jobs.length), n = Math.min(4, Math.max(1, os.cpus().length)); let next = 0, live = n;
    return new Promise((done, fail) => { for (let k = 0; k < n; k++) {
        const w = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, SWEK_FLYWIDE_WORKER: kind } });
        w.on("message", (m) => { if (m !== "ready") rows[m.i] = m.row; if (next < jobs.length) { const i = next++; w.send({ i, job: jobs[i], rays }); } else w.send("end"); });
        w.on("exit", (code) => { if (code) fail(new Error("a worker ended with " + code)); else if (--live === 0) done(rows); });
    } });
}


/** Section 14's Z7 and Z8: the parts' light against rays, and three moments of the first seed drawn by the card, through the page's eye, against the answer key at 1024 looks a cell. */
async function crownExtra(seed = K.CROWN_RUNS.seeds[0]) {
    const eye = ROUND.eye(), fine = { ...makeKit(loadUnits("R"), { rays: 1024 }), E: makeConeEye(eye, 1024) }, jobs = K.crownJobs().filter((j) => j.crown).map((j) => ({ ...j, seed: j.seed - K.CROWN_RUNS.seeds[0] + seed })), stills = K.CROWN_RUNS.stills.map(([set, U, k]) => [`${set} at ${U} m/s`, jobs.find((j) => j.set === set && j.U === U), k]), round = (x) => Math.round(1000 * x) / 1000;
    const script = `async (a) => {
        const { requestDevice } = await import("/gfx/device.js"), L = await import("/brain/flyTallEye.mjs"), V = await import("/brain/flyEngineView.mjs"), C = await import("/brain/flyRainCard.mjs"), K = await import("/brain/flyCrownShade.mjs");
        const cv = document.createElement("canvas"); cv.width = cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true }), errs = []; dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error.message).slice(0, 300)));
        const E = await C.createRainEye({ gpu: dev.gpu, eye: L.makeTallEye() }), still = []; for (const [, j, k] of a.stills) still.push(Array.from((await C.cardScene(E, K.crownScene(V.makePose(), j), { only: [k] })).values[0])); E.destroy(); dev.destroy(); return { errs, still };
    }`;
    const r = await runInEngineOrigin({ engineRoot: ENG, script, args: { stills }, timeoutMs: 600000 }); if (!r.ok) throw new Error("the card part did not run: " + r.reason + " " + (r.pageErrors || []).join(" | ")); if (r.result.errs.length) throw new Error("the device reported errors: " + r.result.errs.join(" | "));
    const still = stills.map(([what, job, k], i) => { const v = T.sceneValues(fine, K.crownScene(fine.P, job), { only: [k] })[0], d = r.result.still[i].map((x, c) => 255 * Math.abs(x - v[c])); return { what, frame: k, mean: round(d.reduce((a, b) => a + b, 0) / d.length), most: round(Math.max(...d)) }; }); return { parts: K.crownApart(fine.P, { seed }), card: { still } };
}
/** Section 11's T8 and T9: the map against rays, and three moments of the first seed drawn by the card against the answer key at 1024 looks a cell. */
async function netExtra(seed = N.NET_RUNS.seeds[0]) {
    const fine = makeKit(loadUnits("R"), { rays: 1024 }), jobs = N.netJobs().map((j) => ({ ...j, seed: j.seed - N.NET_RUNS.seeds[0] + seed })), stills = N.NET_RUNS.stills.map(([set, U, k]) => [`${set} at ${U} m/s`, jobs.find((j) => j.set === set && j.U === U && j.net), k]), round = (x) => Math.round(1000 * x) / 1000;
    const script = `async (a) => {
        const { requestDevice } = await import("/gfx/device.js"), F = await import("/brain/flyEyeView.mjs"), V = await import("/brain/flyEngineView.mjs"), C = await import("/brain/flyRainCard.mjs"), N = await import("/brain/flyTreeShade.mjs");
        const cv = document.createElement("canvas"); cv.width = cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true }), errs = []; dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error.message).slice(0, 300)));
        const E = await C.createRainEye({ gpu: dev.gpu, eye: F.makeEye() }), still = []; for (const [, j, k] of a.stills) still.push(Array.from((await C.cardScene(E, N.netScene(V.makePose(), j), { only: [k] })).values[0])); E.destroy(); dev.destroy(); return { errs, still };
    }`;
    const r = await runInEngineOrigin({ engineRoot: ENG, script, args: { stills }, timeoutMs: 600000 }); if (!r.ok) throw new Error("the card part did not run: " + r.reason + " " + (r.pageErrors || []).join(" | ")); if (r.result.errs.length) throw new Error("the device reported errors: " + r.result.errs.join(" | "));
    const still = stills.map(([what, job, k], i) => { const v = T.sceneValues(fine, N.netScene(fine.P, job), { only: [k] })[0], d = r.result.still[i].map((x, c) => 255 * Math.abs(x - v[c])); return { what, frame: k, mean: round(d.reduce((a, b) => a + b, 0) / d.length), most: round(Math.max(...d)) }; }); return { map: N.mapApart(fine.P, { seed }), card: { still } };
}
/** Section 15's A16: two moments of the first seed drawn by the card through both eyes, against the answer key at 1024 looks a cell. */
async function eyesExtra(seed = I.EYES_RUNS.seeds[0]) {
    const fine = { ...makeKit(loadUnits("R"), { rays: 1024 }), E: makeConeEye(ROUND.eye(), 1024) }, jobs = I.eyesJobs(), stills = I.EYES_RUNS.stills.map(([set, k]) => [set, { ...jobs.find((j) => j.set === set), seed }, k]), round = (x) => Math.round(1000 * x) / 1000;
    const script = `async (a) => {
        const { requestDevice } = await import("/gfx/device.js"), L = await import("/brain/flyTallEye.mjs"), V = await import("/brain/flyEngineView.mjs"), C = await import("/brain/flyRainCard.mjs"), I = await import("/brain/flyBothEyes.mjs");
        const cv = document.createElement("canvas"); cv.width = cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true }), errs = []; dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error.message).slice(0, 300)));
        const E = await C.createRainEye({ gpu: dev.gpu, eye: I.bothEyes(L.makeTallEye()) }), still = []; for (const [, j, k] of a.stills) still.push(Array.from((await C.cardScene(E, I.eyesScene(V.makePose(), j), { only: [k] })).values[0])); E.destroy(); dev.destroy(); return { errs, still };
    }`;
    const r = await runInEngineOrigin({ engineRoot: ENG, script, args: { stills }, timeoutMs: 600000 }); if (!r.ok) throw new Error("the card part did not run: " + r.reason + " " + (r.pageErrors || []).join(" | ")); if (r.result.errs.length) throw new Error("the device reported errors: " + r.result.errs.join(" | "));
    return { card: { still: stills.map(([what, job, k], i) => { const v = T.sceneValues(fine, I.eyesScene(fine.P, job), { only: [k] })[0], d = r.result.still[i].map((x, c) => 255 * Math.abs(x - v[c])); return { what, frame: k, mean: round(d.reduce((a, b) => a + b, 0) / d.length), most: round(Math.max(...d)) }; }) } };
}
