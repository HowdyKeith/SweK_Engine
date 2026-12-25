// WebGLEngine/tools/ship/flySwayRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySway-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 4 (committed at 408b068ec, before this file existed).
//
//   node tools/ship/flySwayRun.mjs --out brain/fly_sway.json [--rays 128] [--no-card]
//   node tools/ship/flySwayRun.mjs --read brain/fly_sway.json              the record against the forecasts
//
// The registered flights with the swaying tree: 220 flights from the answer key on four worker processes, then the card's rows C1 and C2 in a headless browser. It writes the record and prints only how much it ran, so a record
// can be committed unread; --read scores it. No exports on purpose. Exit: 0 it ran, 2 a bad option.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as Y from "../../brain/flyRain.mjs";
import * as T from "../../brain/flySway.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), cli = parseOrExit("flySwayRun", { values: { "--out": "path", "--read": "path", "--rays": "number" }, flags: ["--no-card"] }), arg = (k) => cli.values[k] ?? null, say = (s) => console.log("[flySwayRun] " + s), round = (x) => Math.round(x * 1000) / 1000;

if (process.env.SWEK_FLYSWAY_WORKER) {
    let kit = null; process.on("message", (m) => { if (m === "end") { process.disconnect(); return; } if (!kit) kit = T.makeSwayKit(loadUnits("R"), m.rays); process.send({ i: m.i, row: T.runSway(kit, m.job) }); }); process.send("ready");
} else if (arg("--read")) {
    const rec = JSON.parse(fs.readFileSync(path.resolve(ENG, arg("--read")), "utf8")), all = { ...T.scoreSway(rec.flights), ...T.scoreSwayCard(rec.card) };
    say(`${rec.flights.length} flights at ${rec.rays} rays a cell, ${rec.date}`); for (const [id, r] of Object.entries(all)) say(`${id.padEnd(3)} ${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}   ${r.said}`);
} else {
    const out = arg("--out"), rays = Number(arg("--rays") ?? T.SWAY_RUNS.rays); if (!out || !Number.isInteger(rays) || rays < 4) { say("--out <file> is needed, and --rays a whole number at least 4"); process.exit(2); }
    const t0 = Date.now(), jobs = T.swayJobs(), [flights, card] = await Promise.all([flyAll(jobs, rays), cli.flags.has("--no-card") ? null : cardPart()]);
    fs.writeFileSync(path.resolve(ENG, out), JSON.stringify({ what: "the rain garden with a swaying tree: brain/FLY_RAIN_WORLD_WIP.md section 4", date: new Date().toISOString().slice(0, 10), rays, flights, card }, null, 0).replace(/\},\{"set"/g, "},\n{\"set\"") + "\n");
    say(`${flights.length} of ${jobs.length} flights ran, card part ${card ? "ran" : "not run"}, ${Math.round((Date.now() - t0) / 1000)} s; written to ${out}, not read here`);
}

/** Every job on a few processes, answers in the jobs' order. */
function flyAll(jobs, rays) {
    const rows = new Array(jobs.length), n = Math.min(4, Math.max(1, os.cpus().length)); let next = 0, live = n;
    return new Promise((done, fail) => { for (let k = 0; k < n; k++) {
        const w = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, SWEK_FLYSWAY_WORKER: "1" } });
        w.on("message", (m) => { if (m !== "ready") rows[m.i] = m.row; if (next < jobs.length) { const i = next++; w.send({ i, job: jobs[i], rays }); } else w.send("end"); });
        w.on("exit", (code) => { if (code) fail(new Error("a worker ended with " + code)); else if (--live === 0) done(rows); });
    } });
}

/** C1: what the tree adds to the picture, from the ground at 10 m/s and from the perch at 5, five frames of each, drawn by the card and by the key at 256 rays. C2: three whole flights of tree 301 drawn by the card. */
async function cardPart() {
    const q = T.SWAY_RUNS, pick = (set, U) => T.swayJobs().find((j) => j.set === set && j.U === U && j.seed === q.card.seed), jobs = [pick("SWAY", 10), pick("LOOM", 5), pick("PERCH", 5)], picked = [0, 2].map((i) => ({ job: jobs[i], only: q.card.frames.map((x) => Math.round((x * ((jobs[i].seat === "ride" ? q.perchFrames : q.frames) - 1)) / 4)) }));
    const script = `async (a) => {
        const { requestDevice } = await import("/gfx/device.js"), F = await import("/brain/flyEyeView.mjs"), C = await import("/brain/flyRainCard.mjs"), plain = (r) => r.values.map((v) => Array.from(v));
        const cv = document.createElement("canvas"); cv.width = cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true }), errs = []; dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error.message).slice(0, 300)));
        const E = await C.createRainEye({ gpu: dev.gpu, eye: F.makeEye() }), add = [], all = []; for (const { job, only } of a.picked) add.push([plain(await C.cardSway(E, job, { only })), plain(await C.cardSway(E, job, { only, tree: false }))]); for (const job of a.jobs) all.push(plain(await C.cardSway(E, job))); E.destroy(); dev.destroy(); return { errs, add, all };
    }`;
    const r = await runInEngineOrigin({ engineRoot: ENG, script, args: { jobs, picked }, timeoutMs: 1500000 }); if (!r.ok) throw new Error("the card part did not run: " + r.reason + " " + (r.pageErrors || []).join(" | ")); if (r.result.errs.length) throw new Error("the device reported errors: " + r.result.errs.join(" | "));
    const kit = T.makeSwayKit(loadUnits("R")), fine = T.makeSwayKit(loadUnits("R"), q.card.rays), key = [], card = [], less = (a, b) => Array.from(a, (x, i) => x - b[i]);
    picked.forEach(({ job, only }, i) => { const on = T.swayValues(fine, job, { only }).values, off = T.swayValues(fine, { ...job, bare: true }, { only }).values; only.forEach((_, k) => { key.push(...less(on[k], off[k])); card.push(...less(r.result.add[i][0][k], r.result.add[i][1][k])); }); });
    const g = Y.agreement(key, card), flights = jobs.map((job, i) => ({ key: T.runSway(kit, job), card: T.swayLine(kit, job, { rows: T.swayScene(kit.P, job).rows, values: r.result.all[i].map((v) => Float64Array.from(v)) }) }));
    return { adapter: r.adapter && (r.adapter.description || r.adapter.architecture || r.adapter.vendor) || null, software: r.software ?? null, add: { r: Math.round(10000 * g.r) / 10000, slope: round(g.slope) }, flights };
}
