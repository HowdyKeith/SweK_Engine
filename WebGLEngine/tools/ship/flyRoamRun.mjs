// WebGLEngine/tools/ship/flyRoamRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRoam-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 17.
//
//   node tools/ship/flyRoamRun.mjs --out brain/fly_roam.json [--part <file>]
//   node tools/ship/flyRoamRun.mjs --read brain/fly_roam.json          the record against the forecasts
//
// The roaming fly's registered runs on four worker processes: its lives in the rain garden, and what both its eyes see along stretches of them. It writes the record and prints only how much it ran, so a record can be committed unread; --read scores it.
// --part: every finished run is added to that file as a line, and one found there is not run again, so that a run that was cut off can go on. No exports on purpose. Exit: 0 it ran, 2 a bad option.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as Q from "../../brain/flyRoamRuns.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (...p) => fs.readFileSync(path.join(ENG, ...p), "utf8"), argv = process.argv.slice(2), arg = (k) => { const i = argv.indexOf(k); return i < 0 ? null : argv[i + 1]; }, say = (s) => console.log("[flyRoamRun] " + s);

if (process.env.SWEK_FLYROAM_WORKER) {
    const kit = Q.makeRoamKit({ compass: read("brain", "flyCompassRound.jsonl"), nose: read("brain", "flyMushroomRecoverRound.jsonl"), circuit: JSON.parse(read("vendor", "male-cns", "mushroom-body-circuit.json")), lattice: JSON.parse(read("brain", "flyLatticeCalibration48Run.json")) });
    process.on("message", (m) => { if (m === "end") { process.disconnect(); return; } process.send({ i: m.i, row: Q.runRoam(kit, m.job, m.ticks) }); }); process.send("ready");
} else if (arg("--read")) {
    const rec = JSON.parse(fs.readFileSync(path.resolve(ENG, arg("--read")), "utf8")); say(`${rec.runs.length} runs, ${rec.date}`); for (const [id, r] of Object.entries(Q.scoreRoam(rec.runs))) say(`${id.padEnd(3)} ${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}   ${r.said}`);
} else {
    const out = arg("--out"), part = arg("--part"); if (!out) { say("--out <file> is needed"); process.exit(2); }
    const t0 = Date.now(), jobs = Q.roamJobs(), rows = new Array(jobs.length); if (part && fs.existsSync(part)) for (const l of fs.readFileSync(part, "utf8").split("\n")) { let x = null; try { x = JSON.parse(l); } catch { /* cut off */ } if (x && JSON.stringify(jobs[x.i]) === x.job) rows[x.i] = x.row; } const had = rows.filter(Boolean).length;
    await runAll(jobs, rows, (i, row) => { if (part) fs.appendFileSync(part, JSON.stringify({ i, job: JSON.stringify(jobs[i]), row }) + "\n"); });
    fs.writeFileSync(path.resolve(ENG, out), JSON.stringify({ what: "the trained flies roam the garden: brain/FLY_RAIN_WORLD_WIP.md section 17", date: new Date().toISOString().slice(0, 10), rays: Q.ROAM_RUNS.rays, runs: rows }, null, 0).replace(/\},\{"set"/g, '},\n{"set"') + "\n");
    say(`${rows.filter(Boolean).length} of ${jobs.length} runs, ${had} of them from before, ${Math.round((Date.now() - t0) / 1000)} s; written to ${out}, not read here`);
}

/** Every job that has no row yet on a few processes, answers in the jobs' places. */
function runAll(jobs, rows, done) {
    const todo = jobs.map((_, i) => i).filter((i) => !rows[i]), n = Math.min(4, Math.max(1, os.cpus().length), todo.length); let next = 0, live = n; if (!n) return null;
    return new Promise((end, fail) => { for (let k = 0; k < n; k++) {
        const w = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, SWEK_FLYROAM_WORKER: "1" } });
        w.on("message", (m) => { if (m !== "ready") { rows[m.i] = m.row; done(m.i, m.row); } if (next < todo.length) { const i = todo[next++]; w.send({ i, job: jobs[i] }); } else w.send("end"); });
        w.on("exit", (code) => { if (code) fail(new Error("a worker ended with " + code)); else if (--live === 0) end(); });
    } });
}
