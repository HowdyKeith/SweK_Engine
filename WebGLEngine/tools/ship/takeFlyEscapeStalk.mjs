// WebGLEngine/tools/ship/takeFlyEscapeStalk.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF ESCAPE ROUND 42 OF THIS SERIES (registered in brain/FLY_ESCAPE_STALK_WIP.md before any fly was flown at it). The arithmetic is tools/ship/flyEscapeStalk.mjs.
//
//   node tools/ship/takeFlyEscapeStalk.mjs run [--jobs N]   64 draws flown seven ways at 13 strikes, and draw 1 a second time (those the file does not hold yet), into
//                                                            brain/flyEscapeStalkRound.jsonl. PRINTS NO SCORE AND NO COUNT OF LIVES: the file is committed before it is read.
//   node tools/ship/takeFlyEscapeStalk.mjs read             the checks and the words
//   node tools/ship/takeFlyEscapeStalk.mjs draw K | redraw  one job's record on stdout (what `run` starts)
//
// Nothing is trained. tools/ship/flyEscapeStalk-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as ST from "./flyEscapeStalk.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, ST.RESULTS), FIRST = ST.KS[0];
const USAGE = "usage: node tools/ship/takeFlyEscapeStalk.mjs run [--jobs N] | read | draw K | redraw";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const files = () => ST.filesOf((p) => fs.readFileSync(path.join(ENG, p)), (b) => createHash("sha256").update(b).digest("hex"));
parseOrExit("takeFlyEscapeStalk", { values: { "--jobs": "number" }, flags: [], positional: true });   // an option nobody has spelled is refused by name
const args = ST.parseArgs(process.argv.slice(2)), print = (r) => process.stdout.write(JSON.stringify(r) + "\n");

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`a job ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`a job printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "draw") print(ST.drawJob(args.k, files()));
else if (args.cmd === "redraw") print({ ...ST.drawJob(FIRST, files()), kind: "redraw" });
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${ST.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = ST.reading(linesOf(), files()); for (const l of ST.readingLines(R)) console.log(l); if (R.checks.length) process.exitCode = 1; }
} else {
    const t0 = Date.now(), have = linesOf(), held = (kind, k) => have.some((r) => r.kind === kind && r.k === k);
    const due = [...ST.KS.filter((k) => !held("draw", k)).map((k) => ["draw", String(k)]), ...(held("redraw", FIRST) ? [] : [["redraw"]])]; let failed = null, done = 0;
    console.log(`${have.length} records held, ${due.length} to do; ${args.jobs} jobs at a time; no score and no count of lives is printed`);
    const worker = async () => { while (!failed) {
        const argv = due.shift(); if (!argv) return; const t = Date.now();
        try { const r = await jobOnce(argv); fs.appendFileSync(FILE, JSON.stringify(r) + "\n"); console.log(`  ${++done} done (${((Date.now() - t) / 1000).toFixed(0)} s)`); } catch (e) { failed = e; }
    } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${ST.RESULTS}. Commit it before reading it (node tools/ship/takeFlyEscapeStalk.mjs read).`);
}
