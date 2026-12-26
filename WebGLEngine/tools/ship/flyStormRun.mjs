// WebGLEngine/tools/ship/flyStormRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyStorm-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 3 (committed at 22af56b31, before this file existed).
//
//   node tools/ship/flyStormRun.mjs --out brain/fly_storm.json [--rays 64] [--no-card]
//   node tools/ship/flyStormRun.mjs --read brain/fly_storm.json              the record against the forecasts
//
// The registered flights with lightning: 90 flights from the answer key on four worker processes, then the card's rows C1 and C2 in a headless browser. It writes the record and prints only how much it ran, so a record can be
// committed unread; --read scores it. No exports on purpose. Exit: 0 it ran, 2 a bad option.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as Y from "../../brain/flyRain.mjs";
import * as T from "../../brain/flyStorm.mjs";
import * as S from "../../world/stormLight.mjs";
import * as R from "../../world/rainGarden.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), cli = parseOrExit("flyStormRun", { values: { "--out": "path", "--read": "path", "--rays": "number" }, flags: ["--no-card"] }), arg = (k) => cli.values[k] ?? null, say = (s) => console.log("[flyStormRun] " + s), round = (x) => Math.round(x * 1000) / 1000;

if (process.env.SWEK_FLYSTORM_WORKER) {
    let kit = null; process.on("message", (m) => { if (m === "end") { process.disconnect(); return; } if (!kit) kit = Y.makeKit(loadUnits("R"), { rays: m.rays }); process.send({ i: m.i, row: T.runStorm(kit, m.job) }); }); process.send("ready");
} else if (arg("--read")) {
    const rec = JSON.parse(fs.readFileSync(path.resolve(ENG, arg("--read")), "utf8")), all = { ...T.scoreStorm(rec.flights, rec.dryFirst), ...T.scoreStormCard(rec.card) };
    say(`${rec.flights.length} flights at ${rec.rays} rays a cell, ${rec.date}`); for (const [id, r] of Object.entries(all)) say(`${id.padEnd(3)} ${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}   ${r.said}`);
} else {
    const out = arg("--out"), rays = Number(arg("--rays") ?? T.STORM_RUNS.rays); if (!out || !Number.isInteger(rays) || rays < 4) { say("--out <file> is needed, and --rays a whole number at least 4"); process.exit(2); }
    const t0 = Date.now(), jobs = T.stormJobs(), dryFirst = T.dryFirst(Y.makeKit(loadUnits("R"), { rays })), [flights, card] = await Promise.all([flyAll(jobs, rays), cli.flags.has("--no-card") ? null : cardPart()]);
    fs.writeFileSync(path.resolve(ENG, out), JSON.stringify({ what: "the rain garden with lightning: brain/FLY_RAIN_WORLD_WIP.md section 3", date: new Date().toISOString().slice(0, 10), rays, dryFirst, flights, card }, null, 0).replace(/\},\{"set"/g, "},\n{\"set\"") + "\n");
    say(`${flights.length} of ${jobs.length} flights ran, card part ${card ? "ran" : "not run"}, ${Math.round((Date.now() - t0) / 1000)} s; written to ${out}, not read here`);
}

/** Every job on a few processes, answers in the jobs' order. */
function flyAll(jobs, rays) {
    const rows = new Array(jobs.length), n = Math.min(4, Math.max(1, os.cpus().length)); let next = 0, live = n;
    return new Promise((done, fail) => { for (let k = 0; k < n; k++) {
        const w = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, SWEK_FLYSTORM_WORKER: "1" } });
        w.on("message", (m) => { if (m !== "ready") rows[m.i] = m.row; if (next < jobs.length) { const i = next++; w.send({ i, job: jobs[i], rays }); } else w.send("end"); });
        w.on("exit", (code) => { if (code) fail(new Error("a worker ended with " + code)); else if (--live === 0) done(rows); });
    } });
}

/** C1: what the first stroke's frame adds to the still picture, drawn by the card and by the key at 256 rays. C2: seed 201's DUSK flight drawn by the card. */
async function cardPart() {
    const q = T.STORM_RUNS, job = T.stormJobs().find((j) => j.set === "DUSK" && j.seed === q.card.seed);
    const script = `async (a) => {
        const { requestDevice } = await import("/gfx/device.js"), F = await import("/brain/flyEyeView.mjs"), C = await import("/brain/flyRainCard.mjs");
        const cv = document.createElement("canvas"); cv.width = cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true }), errs = []; dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error.message).slice(0, 300)));
        const E = await C.createRainEye({ gpu: dev.gpu, eye: F.makeEye() }), still = await C.cardStorm(E, { ...a.job, R: a.job.R }, { only: [0, a.strike], rain: false }), all = await C.cardStorm(E, a.job); E.destroy(); dev.destroy(); return { errs, still: still.values.map((v) => Array.from(v)), all: all.values.map((v) => Array.from(v)) };
    }`;
    const r = await runInEngineOrigin({ engineRoot: ENG, script, args: { job, strike: q.strike }, timeoutMs: 600000 }); if (!r.ok) throw new Error("the card part did not run: " + r.reason + " " + (r.pageErrors || []).join(" | ")); if (r.result.errs.length) throw new Error("the device reported errors: " + r.result.errs.join(" | "));
    const kit = Y.makeKit(loadUnits("R")), fine = Y.makeKit(loadUnits("R"), { rays: q.card.rays }), P = fine.P, water = R.makeWater(R.steadyFilm(job.R)), t0 = Y.RAIN_RUNS.start, f = T.flashFor(P, job.seed, job.storm, q.strike), L = S.lightAt(f, t0 + q.strike * T.STEP, t0 + (q.strike + 1) * T.STEP);
    const dark = Y.backdrop(fine.E, { water }, P, t0).values, lit = T.withBolt(fine.E, P, Y.backdrop(fine.E, { water, flash: L }, P, t0).values, f, L), c = r.result.still, g = Y.agreement(Array.from(lit, (x, i) => x - dark[i]), c[1].map((x, i) => x - c[0][i]));
    const rows = Y.flightRows("alone", { frames: q.frames }), read = Y.readFlight(kit, r.result.all.map((v) => Float64Array.from(v))), { most, ...line } = Y.summarise(job, rows, read);
    return { adapter: r.adapter && (r.adapter.description || r.adapter.architecture || r.adapter.vendor) || null, software: r.software ?? null, add: { r: round(g.r), slope: round(g.slope) }, flight: { key: T.runStorm(kit, job), card: { ...line, at: T.spikeFrames(read.spikes) } } };
}
