// WebGLEngine/tools/ship/takeFlyEscapeEvery.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF ESCAPE ROUND 40 OF THIS SERIES (registered in brain/FLY_ESCAPE_EVERY_WIP.md before any fly of it was trained). The arithmetic is tools/ship/flyEscapeEvery.mjs.
//
//   node tools/ship/takeFlyEscapeEvery.mjs run [--jobs N]   64 draws: the wide tries the rule asks for, the finer training, the practice and the flights, draw 1 done again (those the file does not hold
//                                                           yet), into brain/flyEscapeEveryRound.jsonl. PRINTS NO SCORE, NO RETURN AND NOT WHICH DRAW: the file is committed before it is read.
//   node tools/ship/takeFlyEscapeEvery.mjs read             the checks and the words
//   node tools/ship/takeFlyEscapeEvery.mjs try K T | finer K | practice K | draw K | retry | refiner | repractice | redraw     one job's record on stdout (what `run` starts)
//
// A try takes two to three minutes, a finer training or a practice about six. tools/ship/flyEscapeEvery-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as EV from "./flyEscapeEvery.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, EV.RESULTS), FIRST = EV.KS[0];
const USAGE = "usage: node tools/ship/takeFlyEscapeEvery.mjs run [--jobs N] | read | try K T | finer K | practice K | draw K | retry | refiner | repractice | redraw";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const files = () => { const f = EV.SP.filesOf((p) => fs.readFileSync(path.join(ENG, p)), (b) => createHash("sha256").update(b).digest("hex")); if (f.r35sha !== EV.OE.EC.ON.C35_SHA256 || f.r36sha !== EV.OE.EC.R36_SHA256 || f.r38sha !== EV.SP.R38_SHA256) throw new Error("round 35's, 36's or 38's results file is not the one committed"); return f; };
parseOrExit("takeFlyEscapeEvery", { values: { "--jobs": "number" }, flags: [], positional: true });   // an option nobody has spelled is refused by name
const args = EV.parseArgs(process.argv.slice(2)), print = (r) => process.stdout.write(JSON.stringify(r) + "\n");

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`a job ended with ${code}`)); try { resolve(out.split("\n").filter(Boolean).map((l) => JSON.parse(l))); } catch (e) { reject(new Error(`a job printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "try") print(EV.tryJob(args.k, args.t));
else if (args.cmd === "finer") print(EV.finerJob(args.k, linesOf()));
else if (args.cmd === "practice") print(EV.practiceJob(args.k, files()));
else if (args.cmd === "repractice") print({ ...EV.practiceJob(FIRST, files()), kind: "repractice" });
else if (args.cmd === "draw") print(EV.drawJob(args.k, linesOf(), files()));
else if (args.cmd === "retry") print({ ...EV.tryJob(FIRST, 0), kind: "retry" });
else if (args.cmd === "refiner") print({ ...EV.finerJob(FIRST, linesOf()), kind: "refiner" });
else if (args.cmd === "redraw") print({ ...EV.drawJob(FIRST, linesOf(), files()), kind: "redraw" });
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${EV.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = EV.reading(linesOf(), files()); for (const l of EV.readingLines(R)) console.log(l); if (R.checks.length) process.exitCode = 1; }
} else {
    const t0 = Date.now(), have = linesOf(), busy = new Set(), wait = (ms) => new Promise((r) => setTimeout(r, ms)); let failed = null, done = 0; files();
    console.log(`${have.length} records held; ${args.jobs} jobs at a time; no score, return or draw is printed`);
    // which job is next depends on the records so far (a draw's next try, its finer training, its flights), so each worker asks again after every job
    const worker = async () => { while (!failed) {
        const argv = EV.dueOf(have).find((a) => !busy.has(a.join(" "))); if (!argv) { if (!busy.size) return; await wait(500); continue; }
        const id = argv.join(" "), t = Date.now(); busy.add(id);
        try { const recs = await jobOnce(argv); fs.appendFileSync(FILE, recs.map((r) => JSON.stringify(r) + "\n").join("")); have.push(...recs); console.log(`  ${++done} done (a ${argv[0]}, ${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; }
        busy.delete(id);
    } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${EV.RESULTS}. Commit it before reading it (node tools/ship/takeFlyEscapeEvery.mjs read).`);
}
