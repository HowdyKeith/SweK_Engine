// WebGLEngine/tools/ship/flyWideRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyWide-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 9 (committed at ea47611fc, before this file existed).
//
//   node tools/ship/flyWideRun.mjs --out brain/fly_wide.json [--rays 128]
//   node tools/ship/flyWideRun.mjs --read brain/fly_wide.json              the record against the forecasts
//
//   ... --overhead --out | --read brain/fly_even.json                     the same for section 10's 220 flights (brain/flyEven.mjs) on its three screens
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
import { makeKit } from "../../brain/flyRain.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), argv = process.argv.slice(2), arg = (k) => { const i = argv.indexOf(k); return i < 0 ? null : argv[i + 1]; }, say = (s) => console.log("[flyWideRun] " + s);

const high = argv.includes("--overhead") || process.env.SWEK_FLYWIDE_WORKER === "overhead", cal = () => JSON.parse(fs.readFileSync(path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), "utf8"));
const ROUND = high ? { jobs: E.evenJobs, score: E.scoreEven, what: "the dive from overhead and the even screen: brain/FLY_RAIN_WORLD_WIP.md section 10", screens: (k) => E.threeScreens(k.E.eye, k.units, cal()) } : { jobs: T.wideJobs, score: T.scoreWide, what: "the steep dive and the wide screen: brain/FLY_RAIN_WORLD_WIP.md section 9", screens: (k) => ({ OLD: T.makeScreen(k.E.eye, k.units, 0), WIDE: T.makeScreen(k.E.eye, k.units) }) };

if (process.env.SWEK_FLYWIDE_WORKER) {
    let screens = null; const kits = new Map(), kitOf = (n) => { if (!kits.has(n)) kits.set(n, makeKit(loadUnits("R"), { rays: n })); return kits.get(n); }; process.on("message", (m) => { if (m === "end") { process.disconnect(); return; } const kit = kitOf(m.job.on === "branch" ? 2 * m.rays : m.rays); screens ??= ROUND.screens(kit); process.send({ i: m.i, row: T.runWide(kit, screens, m.job) }); }); process.send("ready");
} else if (arg("--read")) {
    const rec = JSON.parse(fs.readFileSync(path.resolve(ENG, arg("--read")), "utf8")), all = ROUND.score(rec.flights);
    say(`${rec.flights.length} flights at ${rec.rays} rays a cell, ${rec.date}`); for (const [id, r] of Object.entries(all)) say(`${id.padEnd(3)} ${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}   ${r.said}`);
} else {
    const out = arg("--out"), rays = Number(arg("--rays") ?? T.WIDE_RUNS.rays); if (!out || !Number.isInteger(rays) || rays < 4) { say("--out <file> is needed, and --rays a whole number at least 4"); process.exit(2); }
    const t0 = Date.now(), jobs = ROUND.jobs(), flights = await flyAll(jobs, rays);
    fs.writeFileSync(path.resolve(ENG, out), JSON.stringify({ what: ROUND.what, date: new Date().toISOString().slice(0, 10), rays, flights }, null, 0).replace(/\},\{"set"/g, "},\n{\"set\"") + "\n");
    say(`${flights.length} of ${jobs.length} flights ran, ${Math.round((Date.now() - t0) / 1000)} s; written to ${out}, not read here`);
}

/** Every job on a few processes, answers in the jobs' order. */
function flyAll(jobs, rays) {
    const rows = new Array(jobs.length), n = Math.min(4, Math.max(1, os.cpus().length)); let next = 0, live = n;
    return new Promise((done, fail) => { for (let k = 0; k < n; k++) {
        const w = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, SWEK_FLYWIDE_WORKER: high ? "overhead" : "1" } });
        w.on("message", (m) => { if (m !== "ready") rows[m.i] = m.row; if (next < jobs.length) { const i = next++; w.send({ i, job: jobs[i], rays }); } else w.send("end"); });
        w.on("exit", (code) => { if (code) fail(new Error("a worker ended with " + code)); else if (--live === 0) done(rows); });
    } });
}

