// WebGLEngine/tools/ship/flyPondRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyPond-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 7 (committed at b056c8506, before this file existed).
//
//   node tools/ship/flyPondRun.mjs --out brain/fly_pond.json [--rays 128] [--no-card]
//   node tools/ship/flyPondRun.mjs --read brain/fly_pond.json              the record against the forecasts
//
// The registered flights by the pond: 110 flights from the answer key on four worker processes (the branch's at twice the rays), each read by both rules, then C1 and C2 on the card in a headless browser. It writes the record and prints only how much it ran, so a record
// can be committed unread; --read scores it. No exports on purpose. Exit: 0 it ran, 2 a bad option.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as T from "../../brain/flyPond.mjs";
import { makeKit } from "../../brain/flyRain.mjs";
import { cloudLine } from "../../brain/flyClouds.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), cli = parseOrExit("flyPondRun", { values: { "--out": "path", "--read": "path", "--rays": "number" }, flags: ["--no-card"] }), arg = (k) => cli.values[k] ?? null, say = (s) => console.log("[flyPondRun] " + s);

if (process.env.SWEK_FLYPOND_WORKER) {
    const kits = new Map(), kitOf = (n) => { if (!kits.has(n)) kits.set(n, makeKit(loadUnits("R"), { rays: n })); return kits.get(n); }; process.on("message", (m) => { if (m === "end") { process.disconnect(); return; } process.send({ i: m.i, row: T.runPond(kitOf(m.job.on === "branch" ? 2 * m.rays : m.rays), m.job) }); }); process.send("ready");
} else if (arg("--read")) {
    const rec = JSON.parse(fs.readFileSync(path.resolve(ENG, arg("--read")), "utf8")), all = { ...T.scorePond(rec.flights), ...T.scorePondCard(rec.card) };
    say(`${rec.flights.length} flights at ${rec.rays} rays a cell, ${rec.date}`); for (const [id, r] of Object.entries(all)) say(`${id.padEnd(3)} ${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}   ${r.said}`);
} else {
    const out = arg("--out"), rays = Number(arg("--rays") ?? T.POND_RUNS.rays); if (!out || !Number.isInteger(rays) || rays < 4) { say("--out <file> is needed, and --rays a whole number at least 4"); process.exit(2); }
    const t0 = Date.now(), jobs = T.pondJobs(), [flights, card] = await Promise.all([flyAll(jobs, rays), cli.flags.has("--no-card") ? null : cardPart()]);
    fs.writeFileSync(path.resolve(ENG, out), JSON.stringify({ what: "the fly by the pond: brain/FLY_RAIN_WORLD_WIP.md section 7", date: new Date().toISOString().slice(0, 10), rays, flights, card }, null, 0).replace(/\},\{"set"/g, "},\n{\"set\"") + "\n");
    say(`${flights.length} of ${jobs.length} flights ran, card part ${card ? "ran" : "not run"}, ${Math.round((Date.now() - t0) / 1000)} s; written to ${out}, not read here`);
}

/** Every job on a few processes, answers in the jobs' order. */
function flyAll(jobs, rays) {
    const rows = new Array(jobs.length), n = Math.min(4, Math.max(1, os.cpus().length)); let next = 0, live = n;
    return new Promise((done, fail) => { for (let k = 0; k < n; k++) {
        const w = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, SWEK_FLYPOND_WORKER: "1" } });
        w.on("message", (m) => { if (m !== "ready") rows[m.i] = m.row; if (next < jobs.length) { const i = next++; w.send({ i, job: jobs[i], rays }); } else w.send("end"); });
        w.on("exit", (code) => { if (code) fail(new Error("a worker ended with " + code)); else if (--live === 0) done(rows); });
    } });
}

/** C1 and C2: the first seed's pond in still air and in two winds, and its POND and LOOM at 10 m/s drawn whole by the card. */
async function cardPart() {
    const seed = T.POND_RUNS.seeds[0], pick = (set, U) => T.pondJobs().find((j) => j.set === set && j.U === U && j.seed === seed), stills = T.POND_RUNS.card.map((U) => pick("POND", U)), jobs = [pick("POND", 10), pick("LOOM", 10)];
    const script = `async (a) => {
        const { requestDevice } = await import("/gfx/device.js"), F = await import("/brain/flyEyeView.mjs"), V = await import("/brain/flyEngineView.mjs"), C = await import("/brain/flyRainCard.mjs"), T = await import("/brain/flyPond.mjs");
        const cv = document.createElement("canvas"); cv.width = cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true }), errs = []; dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error.message).slice(0, 300)));
        const E = await C.createRainEye({ gpu: dev.gpu, eye: F.makeEye() }), P = V.makePose(), fly = async (job, only) => (await C.cardScene(E, T.pondScene(P, job), { only })).values.map((v) => Array.from(v)), still = [], all = []; for (const j of a.stills) still.push((await fly(j, [0]))[0]);
        for (const j of a.jobs) all.push(await fly(j, null)); E.destroy(); dev.destroy(); return { errs, still, all };
    }`;
    const r = await runInEngineOrigin({ engineRoot: ENG, script, args: { jobs, stills }, timeoutMs: 1500000 }); if (!r.ok) throw new Error("the card part did not run: " + r.reason + " " + (r.pageErrors || []).join(" | ")); if (r.result.errs.length) throw new Error("the device reported errors: " + r.result.errs.join(" | "));
    const fine = makeKit(loadUnits("R"), { rays: 1024 }), kit = makeKit(loadUnits("R"), { rays: T.POND_RUNS.rays }), round = (x) => Math.round(1000 * x) / 1000;
    const still = stills.map((job, i) => { const v = T.pondValues(fine, job, { only: [0] }).values[0], d = r.result.still[i].map((x, c) => 255 * Math.abs(x - v[c])); return { U: job.U, mean: round(d.reduce((a, b) => a + b, 0) / d.length), most: round(Math.max(...d)) }; });
    const pair = (i) => ({ key: T.runPond(kit, jobs[i]), card: cloudLine(kit, jobs[i], { rows: T.pondScene(kit.P, jobs[i]).rows, values: r.result.all[i].map((v) => Float64Array.from(v)), lights: [1, 1] }) }); return { still, alone: pair(0), loom: pair(1) };
}
