// WebGLEngine/tools/ship/takeFlyCorrectionTracks.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHY DOES THE CORRECTION HELP IN THE 26-TYPE SCENE AND NOT THE PLAIN ONE? THE COMMAND (registered in brain/FLY_CORRECTION_TRACKS_WIP.md; the arithmetic is tools/ship/flyCorrectionTracks.mjs).
//
//   node tools/ship/takeFlyCorrectionTracks.mjs run [--jobs N]   the 48 flies measured in each scene on the 100 lives; HOMEP draw 1 a second time; and HOMEP draw 1's homes by the
//                                                    rounds' own scorers (the scorer check) (those brain/flyCorrectionTracksRound.jsonl does not hold yet). PRINTS NO SCORE: committed before read.
//   node tools/ship/takeFlyCorrectionTracks.mjs read          the checks, K and what is described
//   node tools/ship/takeFlyCorrectionTracks.mjs job ARM S | scorerjob   one job's record on stdout (what `run` starts)
//
// About 1 minute a job in the sandbox. tools/ship/flyCorrectionTracks-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as PF from "./flyCorrectionTracks.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as S from "./flySceneTypes.mjs";
import * as T from "./flyTrainedHome.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, PF.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyCorrectionTracks.mjs run [--jobs N] | read | job ARM S | scorerjob";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const committedFiles = () => Object.fromEntries(Object.entries(PF.FILES).map(([k, f]) => [k, PF.fileOf(fs.readFileSync(path.join(ENG, f)))]));
const raw = process.argv.slice(2), args = raw[0] === "scorerjob" && raw.length === 1 ? { cmd: "scorerjob" } : PF.parseArgs(raw);

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}

if (!args || (args.cmd === "run" && !(args.jobs >= 1))) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "job") process.stdout.write(JSON.stringify(PF.flyOne(args.arm, args.s, committedFiles())) + "\n");
else if (args.cmd === "scorerjob") {
    const F = committedFiles(), s = PF.SEEDS[0], c = N.committedOf("HOMEP", s, F), inner = () => T.flyOf("HOMEP", s, c.weights);
    process.stdout.write(JSON.stringify({ kind: "scorer", arm: "HOMEP", s, plain: N.homeScore(inner(), PF.LIVES, 0), type: S.homeIn(inner(), PF.LIVES, "type") }) + "\n");
} else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${PF.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else {
        const F = committedFiles(), gp = path.join(ENG, "brain/flyTallyCorrectRound.jsonl"), gains = {};
        for (const r of PF.fileOf(fs.readFileSync(gp)).lines) if (r.kind === "fly") gains[r.arm + "/" + r.s] = r.corrType - r.ownType;
        const R = PF.reading(linesOf(), F, gains); for (const l of PF.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0;
    }
} else {
    const t0 = Date.now(), have = linesOf(), done = new Set(have.filter((r) => r.kind === "fly").map((r) => r.arm + "/" + r.s)), todo = [];
    if (!have.some((r) => r.kind === "scorer")) todo.push([["scorerjob"], null]);
    for (const arm of PF.ARMS) for (const s of PF.SEEDS) if (!done.has(arm + "/" + s)) todo.push([["job", arm, String(s)], null]);
    if (!have.some((r) => r.kind === "recheck")) todo.splice(Math.min(2, todo.length), 0, [["job", "HOMEP", String(PF.SEEDS[0])], (rec) => ({ kind: "recheck", arm: rec.arm, s: rec.s, plain: rec.plain, type: rec.type })]);
    console.log(`${todo.length} jobs to run, ${args.jobs} at a time; no score is printed`);
    let next = 0, failed = null;
    const worker = async () => { while (next < todo.length && !failed) { const [argv, wrapRec] = todo[next++], t = Date.now(); try { const rec = await jobOnce(argv);
        fs.appendFileSync(FILE, JSON.stringify(wrapRec ? wrapRec(rec) : rec) + "\n"); console.log(`  ${argv.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; } } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${PF.RESULTS}. Commit it before reading it (node tools/ship/takeFlyCorrectionTracks.mjs read).`);
}
