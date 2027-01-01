// WebGLEngine/tools/ship/takeFlyEscapeWary.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF ESCAPE ROUND 43 OF THIS SERIES (registered in brain/FLY_ESCAPE_WARY_WIP.md before any fly of it was trained). The arithmetic is tools/ship/flyEscapeWary.mjs.
//
//   node tools/ship/takeFlyEscapeWary.mjs run [--jobs N]    64 draws: the tries the rule asks for, the finer training and the flights, draw 1 done again (those the file does not hold yet), into
//                                                           brain/flyEscapeWaryRound.jsonl. PRINTS NO SCORE, NO RETURN AND NOT WHICH DRAW: the file is committed before it is read.
//   node tools/ship/takeFlyEscapeWary.mjs read              the checks, the words and the page's rule
//   node tools/ship/takeFlyEscapeWary.mjs try K T | finer K | draw K | retry | refiner | redraw     one job's record on stdout (what `run` starts)
//
// A try takes two to three minutes, a finer training about six. tools/ship/flyEscapeWary-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as WA from "./flyEscapeWary.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, WA.RESULTS), FIRST = WA.KS[0];
const USAGE = "usage: node tools/ship/takeFlyEscapeWary.mjs run [--jobs N] | read | try K T | finer K | draw K | retry | refiner | redraw";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const files = () => { const f = WA.ST.filesOf((p) => fs.readFileSync(path.join(ENG, p)), (b) => createHash("sha256").update(b).digest("hex")), no = WA.ST.notOurs(f); if (no) throw new Error(no); return f; };
parseOrExit("takeFlyEscapeWary", { values: { "--jobs": "number" }, flags: [], positional: true });   // an option nobody has spelled is refused by name
const args = WA.parseArgs(process.argv.slice(2)), print = (r) => process.stdout.write(JSON.stringify(r) + "\n");

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`a job ended with ${code}`)); try { resolve(out.split("\n").filter(Boolean).map((l) => JSON.parse(l))); } catch (e) { reject(new Error(`a job printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "try") print(WA.tryJob(args.k, args.t));
else if (args.cmd === "finer") print(WA.finerJob(args.k, linesOf()));
else if (args.cmd === "draw") print(WA.drawJob(args.k, linesOf(), files()));
else if (args.cmd === "retry") print({ ...WA.tryJob(FIRST, 0), kind: "retry" });
else if (args.cmd === "refiner") print({ ...WA.finerJob(FIRST, linesOf()), kind: "refiner" });
else if (args.cmd === "redraw") print({ ...WA.drawJob(FIRST, linesOf(), files()), kind: "redraw" });
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${WA.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = WA.reading(linesOf(), files()); for (const l of WA.readingLines(R)) console.log(l); if (R.checks.length) process.exitCode = 1; }
} else {
    const t0 = Date.now(), have = linesOf(), busy = new Set(), wait = (ms) => new Promise((r) => setTimeout(r, ms)); let failed = null, done = 0; files();
    console.log(`${have.length} records held; ${args.jobs} jobs at a time; no score, return or draw is printed`);
    // which job is next depends on the records so far (a draw's next try, its finer training, its flights), so each worker asks again after every job
    const worker = async () => { while (!failed) {
        const argv = WA.dueOf(have).find((a) => !busy.has(a.join(" "))); if (!argv) { if (!busy.size) return; await wait(500); continue; }
        const id = argv.join(" "), t = Date.now(); busy.add(id);
        try { const recs = await jobOnce(argv); fs.appendFileSync(FILE, recs.map((r) => JSON.stringify(r) + "\n").join("")); have.push(...recs); console.log(`  ${++done} done (a ${argv[0]}, ${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { failed = e; }
        busy.delete(id);
    } };
    await Promise.all(Array.from({ length: args.jobs }, worker));
    if (failed) { console.error(`stopped: ${failed.message}; run again to go on`); process.exitCode = 1; }
    else console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${WA.RESULTS}. Commit it before reading it (node tools/ship/takeFlyEscapeWary.mjs read).`);
}
