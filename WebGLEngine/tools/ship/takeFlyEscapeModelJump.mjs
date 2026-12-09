// WebGLEngine/tools/ship/takeFlyEscapeModelJump.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF ESCAPE ROUND 26 OF THIS SERIES (registered in brain/FLY_ESCAPE_MODEL_JUMP_WIP.md before this file existed). The arithmetic is tools/ship/flyEscapeModelJump.mjs.
//
//   node tools/ship/takeFlyEscapeModelJump.mjs run    the audit rows, the model, the reflex, rounds 23 and 24's 96 flies and round 24's draw 1301 again, each on the 400 fresh lives, written once into
//                                                     brain/flyEscapeModelJumpRound.jsonl (it will not write over a file that is there). PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takeFlyEscapeModelJump.mjs read   the checks and the words
//
// Minutes. tools/ship/flyEscapeModelJump-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as FP from "./flyEscapeModelJump.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, FP.RESULTS);
const USAGE = "usage: node tools/ship/takeFlyEscapeModelJump.mjs run | read";
const bytesOf = (f) => fs.readFileSync(path.join(ENG, f)), linesIn = (b) => b.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), sha = (b) => createHash("sha256").update(b).digest("hex");
const r23b = bytesOf(FP.C23.RESULTS), tlb = bytesOf(FP.TL.RESULTS), r23 = linesIn(r23b), tl = linesIn(tlb);
const args = FP.parseArgs(process.argv.slice(2));

if (!args) { console.error(USAGE); process.exitCode = 2; }
else if (args.cmd === "read") {
    if (!fs.existsSync(FILE)) { console.error(`${FP.RESULTS} is not there: the round has not been run`); process.exitCode = 1; }
    else { const R = FP.reading(linesIn(fs.readFileSync(FILE)), r23, sha(r23b), tl, sha(tlb)); for (const l of FP.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
} else if (fs.existsSync(FILE)) { console.error(`${FP.RESULTS} is there already: the round has been run`); process.exitCode = 1; }
else {
    const t0 = Date.now(), recs = FP.runAll(r23, tl);
    fs.writeFileSync(FILE, recs.map((r) => JSON.stringify(r) + "\n").join(""));
    console.log(`${recs.length} records in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${FP.RESULTS}; no score is printed. Commit it before reading it (node tools/ship/takeFlyEscapeModelJump.mjs read).`);
}
