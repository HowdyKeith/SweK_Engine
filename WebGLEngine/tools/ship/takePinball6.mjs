#!/usr/bin/env node
// WebGLEngine/tools/ship/takePinball6.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// PINBALL ROUND 6's command (brain/PINBALL6_WIP.md):
//   node tools/ship/takePinball6.mjs run     plays BRAIN, SCRIPTED and NONE on the twelve variant tables and round 4's, into brain/pinball6Round.jsonl.
//                                            PRINTS NO SCORE: the file is committed before it is read. Refuses if the file is there already.
//   node tools/ship/takePinball6.mjs read    the checks and the words
// Round 5's records are read by their sha256 (tools/ship/pinball6.mjs PRIOR_SHA); the brain is its TIME champion.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as P from "./pinball6.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, P.RESULTS);
const USAGE = "usage: node tools/ship/takePinball6.mjs run | read";
const brainOf = () => { const b = fs.readFileSync(path.join(ENG, P.PRIOR)); return createHash("sha256").update(b).digest("hex") === P.PRIOR_SHA ? P.brainOf(b.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))) : null; };
const args = P.parseArgs(process.argv.slice(2));
if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "run") {
    const brain = brainOf();
    if (fs.existsSync(FILE)) { console.error(`${P.RESULTS} is there already: the round is played once`); process.exitCode = 1; }
    else if (!brain) { console.error(`${P.PRIOR} is not the committed file, or its TIME champion is not brain 1`); process.exitCode = 1; }
    else { const t0 = Date.now(), recs = P.runRound(brain); fs.writeFileSync(FILE, recs.map((r) => JSON.stringify(r)).join("\n") + "\n");
        console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min, no score is printed: ${P.RESULTS}. Commit it before reading it (node tools/ship/takePinball6.mjs read).`); }
} else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${P.RESULTS} is not there: run the round first`); process.exitCode = 1; }
    else { const R = P.reading(fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), brainOf()); for (const l of P.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
}
