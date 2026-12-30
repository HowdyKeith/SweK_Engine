// WebGLEngine/tools/ship/flySurgeRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySurge-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md sections 33 to 40.
//
//   node tools/ship/flySurgeRun.mjs --out brain/flyDay-stage14b.node.json [--part <file>]
//   node tools/ship/flySurgeRun.mjs --read brain/flyDay-stage14b.node.json          the record against the forecasts
//   node tools/ship/flySurgeRun.mjs --fair --out brain/flyDay-stage14c.node.json  section 34's runs; --read knows them by the record
//   node tools/ship/flySurgeRun.mjs --detour --out brain/flyDay-stage14d.node.json  section 35's, the same way
//   node tools/ship/flySurgeRun.mjs --return --out brain/flyDay-stage14e.node.json  section 36's
//   node tools/ship/flySurgeRun.mjs --soon --out brain/flyDay-stage14f.node.json  section 37's
//   node tools/ship/flySurgeRun.mjs --beyond --out brain/flyDay-stage14g.node.json  section 38's
//   node tools/ship/flySurgeRun.mjs --ahead --out brain/flyDay-stage14h.node.json  section 39's
//   node tools/ship/flySurgeRun.mjs --seek --out brain/flyDay-stage14i.node.json  section 40's
//   node tools/ship/flySurgeRun.mjs --heed --out brain/flyDay-stage14j.node.json  section 42's
//
// The registered runs on four worker processes. It writes the record and prints only how much it ran, so a record can be committed unread; --read scores it.
// --part: every finished run is added to that file as a line, and one found there is not run again, so that a run that was cut off can go on. No exports on purpose. Exit: 0 it ran, 2 a bad option.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as Q from "../../brain/flySurgeRuns.mjs";
import { makeFlightKit } from "../../brain/flyFlightRuns.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), hired = !!process.env.SWEK_FLYSURGE_WORKER, cli = hired ? null : parseOrExit("flySurgeRun", { values: { "--out": "path", "--read": "path", "--part": "path" }, flags: ["--fair", "--detour", "--return", "--soon", "--beyond", "--ahead", "--seek", "--heed"] }), arg = (k) => cli.values[k] ?? null, say = (s) => console.log("[flySurgeRun] " + s);
if (hired) {
    const lattice = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), "utf8")), kits = {}, kitOf = (j) => { const n = j.set === "HEED" ? Q.HEED.rays : Q.SURGE_RUNS.rays; return (kits[n] ||= makeFlightKit({ lattice, rays: n })); };
    process.on("message", async (m) => { if (m === "end") { process.disconnect(); return; } process.send({ i: m.i, row: await Q.runJob(kitOf(m.job), m.job) }); }); process.send("ready");
} else if (arg("--read")) {
    const rec = JSON.parse(fs.readFileSync(path.resolve(ENG, arg("--read")), "utf8")); say(`${rec.runs.length} runs, ${rec.date}`);
    for (const [id, r] of Object.entries(rec.heed ? Q.scoreHeed(rec.runs) : rec.seek ? Q.scoreSeek(rec.runs) : rec.ahead ? Q.scoreAhead(rec.runs) : rec.beyond ? Q.scoreBeyond(rec.runs) : rec.soon ? Q.scoreSoon(rec.runs) : rec.back ? Q.scoreReturn(rec.runs) : rec.detour ? Q.scoreDetour(rec.runs) : rec.fair ? Q.scoreFair(rec.runs) : Q.scoreSurges(rec.runs))) say(["surge", "wait", "claim"].includes(id) ? r.said : `${id.padEnd(3)} ${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}   ${r.said}`);
} else {
    const detour = cli.flags.has("--detour"), fair = cli.flags.has("--fair"), back = cli.flags.has("--return"), soon = cli.flags.has("--soon"), beyond = cli.flags.has("--beyond"), ahead = cli.flags.has("--ahead"), seek = cli.flags.has("--seek"), heed = cli.flags.has("--heed"), out = arg("--out"), part = arg("--part"); if (!out) { say("--out <file> is needed"); process.exit(2); } if (fair + detour + back + soon + beyond + ahead + seek + heed > 1) { say("one of --fair, --detour, --return, --soon, --beyond, --ahead, --seek and --heed"); process.exit(2); }
    const t0 = Date.now(), jobs = heed ? Q.heedJobs() : seek ? Q.seekJobs() : ahead ? Q.aheadJobs() : beyond ? Q.beyondJobs() : soon ? Q.soonJobs() : back ? Q.returnJobs() : detour ? Q.detourJobs() : fair ? Q.fairJobs() : Q.surgeJobs(), rows = new Array(jobs.length); if (part && fs.existsSync(part)) for (const l of fs.readFileSync(part, "utf8").split("\n")) { let x = null; try { x = JSON.parse(l); } catch { /* cut off */ } if (x && JSON.stringify(jobs[x.i]) === x.job) rows[x.i] = x.row; } const had = rows.filter(Boolean).length;
    const keep = (i, row) => { if (part) fs.appendFileSync(part, JSON.stringify({ i, job: JSON.stringify(jobs[i]), row }) + "\n"); };
    if (beyond) { await runAll(jobs, rows, keep, (j) => j.fly === "PAST"); jobs.forEach((j, i) => { rows[i] ||= Q.spared(j, rows) || undefined; }); } await runAll(jobs, rows, keep);
    fs.writeFileSync(path.resolve(ENG, out), JSON.stringify({ what: "a flying fly that follows a smell up the garden's wind: brain/FLY_DAY_DEMO_WIP.md section " + (heed ? 42 : seek ? 40 : ahead ? 39 : beyond ? 38 : soon ? 37 : back ? 36 : detour ? 35 : fair ? 34 : 33), ...(fair ? { fair } : detour ? { detour } : back ? { back } : soon ? { soon } : beyond ? { beyond } : ahead ? { ahead } : seek ? { seek } : heed ? { heed } : {}), date: new Date().toISOString().slice(0, 10), rays: heed ? Q.HEED.rays : Q.SURGE_RUNS.rays, runs: rows }).replace(/\},\{"set"/g, '},\n{"set"') + "\n");
    say(`${rows.filter(Boolean).length} of ${jobs.length} runs, ${had} of them from before, ${Math.round((Date.now() - t0) / 1000)} s; written to ${out}, not read here`);
}

/** Every job that has no row yet (and that `first` lets through) on a few processes, answers in the jobs' places. */
function runAll(jobs, rows, done, first = () => true) {
    const todo = jobs.map((_, i) => i).filter((i) => !rows[i] && first(jobs[i])), n = Math.min(4, Math.max(1, os.cpus().length), todo.length); let next = 0, live = n; if (!n) return null;
    return new Promise((end, fail) => { for (let k = 0; k < n; k++) {
        const w = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, SWEK_FLYSURGE_WORKER: "1" } });
        w.on("message", (m) => { if (m !== "ready") { rows[m.i] = m.row; done(m.i, m.row); } if (next < todo.length) { const i = todo[next++]; w.send({ i, job: jobs[i] }); } else w.send("end"); });
        w.on("exit", (code) => { if (code) fail(new Error("a worker ended with " + code)); else if (--live === 0) end(); });
    } });
}
