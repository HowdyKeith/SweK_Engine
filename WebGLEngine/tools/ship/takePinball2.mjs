// WebGLEngine/tools/ship/takePinball2.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF PINBALL ROUND 2 (registered in brain/PINBALL2_WIP.md before this file existed). The arithmetic is tools/ship/pinball2.mjs.
//
//   node tools/ship/takePinball2.mjs baseline         SCRIPTED, NONE and RANDOM on the 200 audit balls, into brain/pinball2Baseline.json. Run and
//                                                    committed BEFORE any training: it is the bar, and it is read.
//   node tools/ship/takePinball2.mjs run [--jobs N]   the eight brains and brain 1 a second time (those the file does not hold yet), then the champion
//                                                    on the audit balls, into brain/pinball2Round.jsonl. PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takePinball2.mjs read             the checks and the words
//   node tools/ship/takePinball2.mjs brain S | recheck | audit     one job's record on stdout (what `run` starts)
//
// tools/ship/pinball2-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as P from "./pinball2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, P.RESULTS), BASE = path.join(ENG, P.BASELINE);
const USAGE = "usage: node tools/ship/takePinball2.mjs baseline | run [--jobs N] | read | brain S | recheck | audit";
const linesOf = () => (fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const args = P.parseArgs(process.argv.slice(2));

function jobOnce(argv) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv], { stdio: ["ignore", "pipe", "inherit"] }); let out = "";
        c.stdout.on("data", (d) => { out += d; });
        c.on("error", reject);
        c.on("close", (code) => { if (code !== 0) return reject(new Error(`${argv.join(" ")} ended with ${code}`)); try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`${argv.join(" ")} printed no record (${e.message})`)); } });
    });
}

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "baseline") {
    if (fs.existsSync(BASE)) { console.error(`${P.BASELINE} is there already: the bar is recorded once`); process.exitCode = 1; }
    else { const b = P.baseline(); fs.writeFileSync(BASE, JSON.stringify(b) + "\n"); console.log(`wrote ${P.BASELINE} (sim ${b.simHash.slice(0, 16)}...): commit it, then read it`); }
} else if (args.cmd === "brain") process.stdout.write(JSON.stringify(P.trainBrain(args.seed)) + "\n");
else if (args.cmd === "recheck") process.stdout.write(JSON.stringify({ ...P.trainBrain(P.BRAIN_SEEDS[0]), kind: "recheck" }) + "\n");
else if (args.cmd === "audit") {
    const brains = linesOf().filter((r) => r.kind === "brain");
    if (brains.length !== P.BRAIN_SEEDS.length) { console.error("the audit is flown only once every brain is in"); process.exitCode = 1; }
    else process.stdout.write(JSON.stringify(P.auditOf(P.champion(brains))) + "\n");
} else if (args.cmd === "read") {
    if (!fs.existsSync(FILE) || !fs.existsSync(BASE)) { console.error("the round has not been run"); process.exitCode = 1; }
    else { const R = P.reading(linesOf(), JSON.parse(fs.readFileSync(BASE, "utf8"))); for (const l of P.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else {
    if (!fs.existsSync(BASE)) { console.error(`${P.BASELINE} is not there: the bar is recorded and committed before any training`); process.exitCode = 1; }
    else {
        const t0 = Date.now(), have = linesOf(), todo = [];
        for (const s of P.BRAIN_SEEDS) if (!have.some((r) => r.kind === "brain" && r.seed === s)) todo.push(["brain", String(s)]);
        if (!have.some((r) => r.kind === "recheck")) todo.push(["recheck"]);
        console.log(`${todo.length} trainings to run, ${args.jobs} at a time, then the audit; no score is printed`);
        let next = 0;
        const worker = async () => { while (next < todo.length) { const j = todo[next++], t = Date.now(), rec = await jobOnce(j); fs.appendFileSync(FILE, JSON.stringify(rec) + "\n"); console.log(`  ${j.join(" ")} done (${((Date.now() - t) / 60000).toFixed(1)} min)`); } };
        await Promise.all(Array.from({ length: Math.min(args.jobs, todo.length) }, worker));
        if (!linesOf().some((r) => r.kind === "audit")) { const rec = await jobOnce(["audit"]); fs.appendFileSync(FILE, JSON.stringify(rec) + "\n"); console.log("  audit done"); }
        console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${P.RESULTS}. Commit it before reading it (node tools/ship/takePinball2.mjs read).`);
    }
}
