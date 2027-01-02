// WebGLEngine/tools/ship/flyRoamRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyRoam-selfcheck.mjs, tools/ship/flyRoamLooks-selfcheck.mjs, tools/ship/flyMirror-selfcheck.mjs, tools/ship/flyHard-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md sections 17, 18, 19 and 22.
//
//   node tools/ship/flyRoamRun.mjs --out brain/fly_roam.json [--part <file>]
//   node tools/ship/flyRoamRun.mjs --read brain/fly_roam.json          the record against the forecasts
//   --round 18 before either: how it looks round (brain/fly_roam_looks.json); --round 19: flights beside the pond, with the birch's image in it and without (brain/fly_mirror.json); --round 22: where the calm fly may still fail (brain/fly_hard.json); --round 24: more than one cell at once (brain/fly_many.json); --round 25: the blind spots (brain/fly_blind.json); --round 26: the seat at the limb's end again (brain/fly_seat.json); --round 27: an eye that gets used to light (brain/fly_adapt.json); --round 28: alien plants for its flowers (brain/garden_aliens.json); --round 30: a head that holds still on the branch (brain/fly_gaze.json); --round 31: the longer look at its false startles, section 30.6 (brain/fly_gaze_sits.json); --round 33: many short sits with either head (brain/fly_gaze_starts.json)
//
// The roaming fly's registered runs on four worker processes: section 17's, its lives in the rain garden and what both its eyes see along stretches of them, section 18's, its three ways of looking round before it sets off, section 19's, a fly beside the pond that mirrors the birch or does not, or section 22's, attackers that are pale, hidden or badly timed and long sits with none. It writes the record and prints only how much it ran, so a record can be committed unread; --read scores it.
// --part: every finished run is added to that file as a line, and one found there is not run again, so that a run that was cut off can go on. No exports on purpose. Exit: 0 it ran, 2 a bad option.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as Q from "../../brain/flyRoamRuns.mjs";
import * as K from "../../brain/flyRoamLooks.mjs";
import * as I from "../../brain/flyMirror.mjs";
import * as H from "../../brain/flyHard.mjs";
import * as C from "../../brain/flyMany.mjs";
import * as N from "../../brain/flyBlind.mjs";
import * as U from "../../brain/flyAdaptRuns.mjs";
import * as P from "../../brain/flySeat.mjs";
import * as Y from "../../brain/flyRain.mjs";
import * as X from "../../brain/gardenAliensRuns.mjs";
import * as Z from "../../brain/flyGazeRuns.mjs";
import { forge } from "../../world/plantForge.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (...p) => fs.readFileSync(path.join(ENG, ...p), "utf8"), cli = parseOrExit("flyRoamRun", { values: { "--out": "path", "--read": "path", "--part": "path", "--round": "string" } }), arg = (k) => cli.values[k] ?? null, say = (s) => console.log("[flyRoamRun] " + s);
const NOTE = "brain/FLY_RAIN_WORLD_WIP.md section ", ROUNDS = {
    17: { what: "the trained flies roam the garden: " + NOTE + 17, head: { rays: Q.ROAM_RUNS.rays }, jobs: Q.roamJobs, run: Q.runRoam, score: Q.scoreRoam },
    18: { what: "the roaming fly looks round once, twice, or with its compass held: " + NOTE + 18, head: {}, jobs: K.lookJobs, run: K.runLook, score: K.scoreLooks },
    19: { what: "the birch's image in the pond, and the fly: " + NOTE + 19, head: { rays: I.MIRROR_RUNS.rays }, jobs: I.mirrorJobs, run: (kit, job) => I.runMirror(kit, job), score: I.scoreMirror },
    22: { what: "where the calm fly may still fail: " + NOTE + 22, head: { rays: H.HARD_RUNS.rays }, jobs: H.hardJobs, run: (kit, job) => H.runHard(kit, job), score: H.scoreHard },
    24: { what: "more than one cell at once, against the paper's one and the calm fly: " + NOTE + 24, head: {}, kit: () => Y.makeKit(loadUnits("R")), jobs: C.manyJobs, run: C.runMany, score: C.scoreMany },
    25: { what: "the fly's blind spots, turning in small steps and sitting at the end of its limb: " + NOTE + 25, head: { rays: N.BLIND_RUNS.rays }, jobs: N.blindJobs, run: (kit, job) => N.runBlind(kit, job), score: N.scoreBlind },
    26: { what: "the seat at the end of the limb, again: " + NOTE + 26, head: { rays: N.BLIND_RUNS.rays }, jobs: P.seatJobs, run: (kit, job) => N.runBlind(kit, job), score: P.scoreSeat },
    27: { what: "an eye that gets used to light: " + NOTE + 27, head: { rays: N.BLIND_RUNS.rays }, jobs: U.adaptJobs, run: (kit, job) => U.runAdapt(kit, job), score: U.scoreAdapt },
    28: { what: "alien plants where the roaming fly's flowers stood: " + NOTE + 28, head: { rays: Q.ROAM_RUNS.rays }, jobs: X.alienJobs, plants: () => Promise.all(X.ALIEN_RUNS.plants.map((r) => forge(r, X.ALIEN_RUNS.forge))), run: (kit, job, _, plants) => X.runAlien(kit, job, plants), score: X.scoreAliens },
    30: { what: "the sitting fly with a head that holds still: " + NOTE + 30, head: { rays: N.BLIND_RUNS.rays }, jobs: Z.gazeJobs, run: (kit, job) => Z.runGaze(kit, job), score: Z.scoreGaze },
    31: { what: "the longer look at false startles with that head: " + NOTE + "30.6", head: { rays: N.BLIND_RUNS.rays }, jobs: Z.sitJobs, run: (kit, job) => Z.runGaze(kit, job), score: Z.scoreSits },
    33: { what: "does the steady head startle the fly: " + NOTE + 33, head: { rays: N.BLIND_RUNS.rays }, jobs: () => Z.sitJobs(Z.GAZE_STARTS), run: (kit, job) => Z.runGaze(kit, job), score: (rows) => Z.scoreSits(rows, Z.GAZE_STARTS) },
}, hired = process.env.SWEK_FLYROAM_WORKER, round = hired ? (ROUNDS[hired] ? hired : "17") : arg("--round") || "17", R = ROUNDS[round];
if (!R) { say(`--round ${round} -- ${Object.keys(ROUNDS).join(" or ")}`); process.exit(2); }

if (hired) {
    const kit = R.kit ? R.kit() : Q.makeRoamKit({ compass: read("brain", "flyCompassRound.jsonl"), nose: read("brain", "flyMushroomRecoverRound.jsonl"), circuit: JSON.parse(read("vendor", "male-cns", "mushroom-body-circuit.json")), lattice: JSON.parse(read("brain", "flyLatticeCalibration48Run.json")), rays: R.head.rays }), plants = R.plants ? await R.plants() : null;
    process.on("message", (m) => { if (m === "end") { process.disconnect(); return; } process.send({ i: m.i, row: R.run(kit, m.job, m.ticks, ...(plants ? [plants] : [])) }); }); process.send("ready");
} else if (arg("--read")) {
    const rec = JSON.parse(fs.readFileSync(path.resolve(ENG, arg("--read")), "utf8")); say(`${rec.runs.length} runs, ${rec.date}`); for (const [id, r] of Object.entries(R.score(rec.runs))) say(`${id.padEnd(3)} ${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}   ${r.said}`); if (R === ROUNDS[18]) say(`the page's fly looks round ${K.wayFor(rec.runs)}`); if (R === ROUNDS[19]) say(`the page's pond mirrors the birch from the start: ${I.mirrorsBirch(rec.runs)}`); if (R === ROUNDS[22]) { const { lasts, settle } = H.pageTakes(rec.runs); say(`the page's fly goes by LASTS: ${lasts}; it settles: ${settle}`); } if (R === ROUNDS[26]) say(`the page's fly sits at the limb's end: ${P.seatTaken(rec.runs)}`); if (R === ROUNDS[24]) say(`numbers of cells that beat the calm fly: ${C.beatsCalm(rec.runs).join(", ") || "none"}`); if (R === ROUNDS[25]) { const { steps, end } = N.blindTakes(rec.runs); say(`the page's fly turns in small steps: ${steps}; it sits at the end of its limb: ${end}`); }
} else {
    const out = arg("--out"), part = arg("--part"); if (!out) { say("--out <file> is needed"); process.exit(2); }
    const t0 = Date.now(), jobs = R.jobs(), rows = new Array(jobs.length); if (part && fs.existsSync(part)) for (const l of fs.readFileSync(part, "utf8").split("\n")) { let x = null; try { x = JSON.parse(l); } catch { /* cut off */ } if (x && JSON.stringify(jobs[x.i]) === x.job) rows[x.i] = x.row; } const had = rows.filter(Boolean).length;
    await runAll(jobs, rows, (i, row) => { if (part) fs.appendFileSync(part, JSON.stringify({ i, job: JSON.stringify(jobs[i]), row }) + "\n"); });
    fs.writeFileSync(path.resolve(ENG, out), JSON.stringify({ what: R.what, date: new Date().toISOString().slice(0, 10), ...R.head, runs: rows }, null, 0).replace(/\},\{"set"/g, '},\n{"set"') + "\n");
    say(`${rows.filter(Boolean).length} of ${jobs.length} runs, ${had} of them from before, ${Math.round((Date.now() - t0) / 1000)} s; written to ${out}, not read here`);
}

/** Every job that has no row yet on a few processes, answers in the jobs' places. */
function runAll(jobs, rows, done) {
    const todo = jobs.map((_, i) => i).filter((i) => !rows[i]), n = Math.min(4, Math.max(1, os.cpus().length), todo.length); let next = 0, live = n; if (!n) return null;
    return new Promise((end, fail) => { for (let k = 0; k < n; k++) {
        const w = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, SWEK_FLYROAM_WORKER: round } });
        w.on("message", (m) => { if (m !== "ready") { rows[m.i] = m.row; done(m.i, m.row); } if (next < todo.length) { const i = todo[next++]; w.send({ i, job: jobs[i] }); } else w.send("end"); });
        w.on("exit", (code) => { if (code) fail(new Error("a worker ended with " + code)); else if (--live === 0) end(); });
    } });
}
