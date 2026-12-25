// WebGLEngine/tools/ship/flyCalmRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyCalm-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 5 (committed at bd151ad10, before this file existed).
//
//   node tools/ship/flyCalmRun.mjs --out brain/fly_calm.json [--rays 128] [--no-card]
//   node tools/ship/flyCalmRun.mjs --read brain/fly_calm.json              the record against the forecasts
//
// The registered flights of the calm perched fly: 170 flights from the answer key on four worker processes, each read by all four rules, then C1 on the card in a headless browser. It writes the record and prints only how much it ran, so a record
// can be committed unread; --read scores it. No exports on purpose. Exit: 0 it ran, 2 a bad option.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as T from "../../brain/flyCalm.mjs";
import { makeSwayKit } from "../../brain/flySway.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), cli = parseOrExit("flyCalmRun", { values: { "--out": "path", "--read": "path", "--rays": "number" }, flags: ["--no-card"] }), arg = (k) => cli.values[k] ?? null, say = (s) => console.log("[flyCalmRun] " + s);

if (process.env.SWEK_FLYCALM_WORKER) {
    let kit = null; process.on("message", (m) => { if (m === "end") { process.disconnect(); return; } if (!kit) kit = makeSwayKit(loadUnits("R"), m.rays); process.send({ i: m.i, row: T.runCalm(kit, m.job) }); }); process.send("ready");
} else if (arg("--read")) {
    const rec = JSON.parse(fs.readFileSync(path.resolve(ENG, arg("--read")), "utf8")), all = { ...T.scoreCalm(rec.flights), ...T.scoreCalmCard(rec.card) };
    say(`${rec.flights.length} flights at ${rec.rays} rays a cell, ${rec.date}`); for (const [id, r] of Object.entries(all)) say(`${id.padEnd(3)} ${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}   ${r.said}`);
} else {
    const out = arg("--out"), rays = Number(arg("--rays") ?? T.CALM_RUNS.rays); if (!out || !Number.isInteger(rays) || rays < 4) { say("--out <file> is needed, and --rays a whole number at least 4"); process.exit(2); }
    const t0 = Date.now(), jobs = T.calmJobs(), [flights, card] = await Promise.all([flyAll(jobs, rays), cli.flags.has("--no-card") ? null : cardPart()]);
    fs.writeFileSync(path.resolve(ENG, out), JSON.stringify({ what: "the calm perched fly: brain/FLY_RAIN_WORLD_WIP.md section 5", date: new Date().toISOString().slice(0, 10), rays, flights, card }, null, 0).replace(/\},\{"set"/g, "},\n{\"set\"") + "\n");
    say(`${flights.length} of ${jobs.length} flights ran, card part ${card ? "ran" : "not run"}, ${Math.round((Date.now() - t0) / 1000)} s; written to ${out}, not read here`);
}

/** Every job on a few processes, answers in the jobs' order. */
function flyAll(jobs, rays) {
    const rows = new Array(jobs.length), n = Math.min(4, Math.max(1, os.cpus().length)); let next = 0, live = n;
    return new Promise((done, fail) => { for (let k = 0; k < n; k++) {
        const w = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, SWEK_FLYCALM_WORKER: "1" } });
        w.on("message", (m) => { if (m !== "ready") rows[m.i] = m.row; if (next < jobs.length) { const i = next++; w.send({ i, job: jobs[i], rays }); } else w.send("end"); });
        w.on("exit", (code) => { if (code) fail(new Error("a worker ended with " + code)); else if (--live === 0) done(rows); });
    } });
}

/** C1: tree 401 at 5 m/s, with no predator and with one, drawn whole by the card. */
async function cardPart() {
    const jobs = ["PERCH", "PERCH LOOM"].map((set) => T.calmJobs().find((j) => j.set === set && j.U === 5));
    const script = `async (a) => {
        const { requestDevice } = await import("/gfx/device.js"), F = await import("/brain/flyEyeView.mjs"), V = await import("/brain/flyEngineView.mjs"), C = await import("/brain/flyRainCard.mjs"), T = await import("/brain/flyCalm.mjs");
        const cv = document.createElement("canvas"); cv.width = cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true }), errs = []; dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error.message).slice(0, 300)));
        const E = await C.createRainEye({ gpu: dev.gpu, eye: F.makeEye() }), all = []; for (const job of a.jobs) all.push((await C.cardScene(E, T.calmScene(V.makePose(), job))).values.map((v) => Array.from(v))); E.destroy(); dev.destroy(); return { errs, all };
    }`;
    const r = await runInEngineOrigin({ engineRoot: ENG, script, args: { jobs }, timeoutMs: 1500000 }); if (!r.ok) throw new Error("the card part did not run: " + r.reason + " " + (r.pageErrors || []).join(" | ")); if (r.result.errs.length) throw new Error("the device reported errors: " + r.result.errs.join(" | "));
    const kit = makeSwayKit(loadUnits("R")); return jobs.map((job, i) => ({ key: T.runCalm(kit, job), card: T.calmLine(kit, job, { rows: T.calmScene(kit.P, job).rows, values: r.result.all[i].map((v) => Float64Array.from(v)) }) }));
}
