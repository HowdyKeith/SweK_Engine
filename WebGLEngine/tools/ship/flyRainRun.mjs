// WebGLEngine/tools/ship/flyRainRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRain-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 1 (committed at 9a5958710, before this file existed).
//
//   node tools/ship/flyRainRun.mjs --out brain/fly_rain_stage1.json [--rays 64] [--no-card]
//   node tools/ship/flyRainRun.mjs --read brain/fly_rain_stage1.json          the record against the forecasts
//
// The registered flights of the rain garden, stage 1: 190 flights from the answer key on four worker processes, and the graphics-card rows G1 to G3 in a headless browser (the software renderer here). It writes the record and
// prints only how much it ran, so a record can be committed unread; --read scores it. --rays 256 is the finer eye of the note's 1.7. No exports on purpose. Exit: 0 it ran, 2 a bad option.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as Y from "../../brain/flyRain.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as R from "../../world/rainGarden.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), cli = parseOrExit("flyRainRun", { values: { "--out": "path", "--read": "path", "--rays": "number" }, flags: ["--no-card"] }), arg = (k) => cli.values[k] ?? null, say = (s) => console.log("[flyRainRun] " + s);
const round = (x, k = 1000) => Math.round(x * k) / k;

if (process.env.SWEK_FLYRAIN_WORKER) {
    let kit = null;
    process.on("message", (m) => { if (m === "end") { process.disconnect(); return; } if (!kit) kit = Y.makeKit(loadUnits("R"), { rays: m.rays }); process.send({ i: m.i, row: Y.runFlight(kit, m.job) }); });
    process.send("ready");
} else if (arg("--read")) {
    const rec = JSON.parse(fs.readFileSync(path.resolve(ENG, arg("--read")), "utf8")), S = { ...Y.scoreFlights(rec.flights), ...Y.scoreCard(rec.card) };
    say(`${rec.flights.length} flights at ${rec.rays} rays a cell, ${rec.date}`); for (const [id, r] of Object.entries(S)) say(`${id.padEnd(4)} ${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}   ${r.said}`);
} else {
    const out = arg("--out"), rays = Number(arg("--rays") ?? Y.RAIN_RUNS.rays); if (!out || !Number.isInteger(rays) || rays < 4) { say("--out <file> is needed, and --rays a whole number at least 4"); process.exit(2); }
    const t0 = Date.now(), jobs = Y.registeredJobs(), [flights, card] = await Promise.all([flyAll(jobs, rays), cli.flags.has("--no-card") ? null : cardPart()]);
    fs.writeFileSync(path.resolve(ENG, out), JSON.stringify({ what: "the rain garden, stage 1: brain/FLY_RAIN_WORLD_WIP.md section 1", date: new Date().toISOString().slice(0, 10), rays, flights, card }, null, 0).replace(/\},\{/g, "},\n{") + "\n");
    say(`${flights.length} of ${jobs.length} flights ran, card part ${card ? "ran" : "not run"}, ${Math.round((Date.now() - t0) / 1000)} s; written to ${out}, not read here`);
}

/** Every job on a few processes, answers in the jobs' order. */
function flyAll(jobs, rays) {
    const rows = new Array(jobs.length), n = Math.min(4, Math.max(1, os.cpus().length)); let next = 0, live = n;
    return new Promise((done, fail) => { for (let k = 0; k < n; k++) {
        const w = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, SWEK_FLYRAIN_WORKER: "1" } });
        w.on("message", (m) => { if (m !== "ready") rows[m.i] = m.row; if (next < jobs.length) { const i = next++; w.send({ i, job: jobs[i], rays }); } else w.send("end"); });
        w.on("exit", (code) => { if (code) fail(new Error("a worker ended with " + code)); else if (--live === 0) done(rows); });
    } });
}

/** G1 to G3: the still garden, the rain's change over 20 frames, and seed 101's three flights, drawn by the card and held against the answer key. */
async function cardPart() {
    const q = Y.RAIN_RUNS, seed = q.seeds[0], frames = 20, jobs = { loomRain: { kind: "loom", R: q.heavy, seed }, recedeDry: { kind: "recede", R: 0, seed: 0 }, recedeRain: { kind: "recede", R: q.heavy, seed } };
    const script = `async (a) => {
        const { requestDevice } = await import("/gfx/device.js"), F = await import("/brain/flyEyeView.mjs"), V = await import("/brain/flyEngineView.mjs"), C = await import("/brain/flyRainCard.mjs"), R = await import("/world/rainGarden.mjs"), B = await import("/brain/flyEyeToFrame.mjs");
        const cv = document.createElement("canvas"); cv.width = cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true }), errs = []; dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error.message).slice(0, 300)));
        const E = await C.createRainEye({ gpu: dev.gpu, eye: F.makeEye() }), P = V.makePose(), t = a.start, water = R.makeWater(R.steadyFilm(a.heavy)), rain = R.makeRain(a.heavy, a.seed), out = { flights: {} };
        out.dry = Array.from(await E.values(P, {}, { t })); out.wet = Array.from(await E.values(P, { water }, { t })); out.rain = []; for (let k = 0; k < a.frames; k++) out.rain.push(Array.from(await E.values(P, { water, rain, t: t + k * B.STIM.step }, { t })));
        for (const [name, job] of Object.entries(a.jobs)) out.flights[name] = (await C.cardFlight(E, job)).values.map((v) => Array.from(v));
        E.destroy(); dev.destroy(); return { out, errs };
    }`;
    const r = await runInEngineOrigin({ engineRoot: ENG, script, args: { start: q.start, heavy: q.heavy, seed, frames, jobs }, timeoutMs: 600000 }); if (!r.ok) throw new Error("the card part did not run: " + r.reason + " " + (r.pageErrors || []).join(" | "));
    if (r.result.errs.length) throw new Error("the device reported errors: " + r.result.errs.join(" | "));
    const c = r.result.out, kit = Y.makeKit(loadUnits("R")), P = kit.P, water = R.makeWater(R.steadyFilm(q.heavy)), rain = R.makeRain(q.heavy, seed), wet = Y.backdrop(kit.E, { water }, P, q.start), dry = Y.backdrop(kit.E, {}, P, q.start);
    const off = (name, a, b) => { const d = Array.from(b, (x, i) => 255 * Math.abs(x - a[i])); return { name, mean: round(d.reduce((s, x) => s + x, 0) / d.length, 100), most: round(Math.max(...d), 100) }; }, a = [], b = [];
    for (let k = 0; k < frames; k++) { const v = Y.withRain(kit.E, P, rain, q.start + k * B.STIM.step, wet.values); for (let i = 0; i < v.length; i++) { a.push(v[i] - wet.values[i]); b.push(c.rain[k][i] - c.wet[i]); } }
    const g = Y.agreement(a, b); return { adapter: r.adapter && (r.adapter.description || r.adapter.architecture || r.adapter.vendor) || null, software: r.software ?? null, still: [off("dry", dry.values, c.dry), off("wet", wet.values, c.wet)], rain: { r: round(g.r), slope: round(g.slope), frames },
        flights: Object.entries(jobs).map(([name, job]) => ({ name, key: Y.runFlight(kit, job), card: Y.summarise(job, Y.flightRows(job.kind), Y.readFlight(kit, c.flights[name].map((v) => Float64Array.from(v)))) })) };
}
