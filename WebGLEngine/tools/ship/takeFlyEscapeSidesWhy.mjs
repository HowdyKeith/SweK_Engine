// WebGLEngine/tools/ship/takeFlyEscapeSidesWhy.mjs -- UNNUMBERED. Escape round 17's command (brain/FLY_ESCAPE_SIDES_WHY_WIP.md): run | read.
//   run   round 15's committed flies flown three ways on its audit lives -> brain/flyEscapeSidesWhyRound.jsonl (refuses if the file exists); no score is printed
//   read  the reading, once, after the file is committed
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as W from "./flyEscapeSidesWhy.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), file = path.join(ENG, W.RESULTS), args = W.parseArgs(process.argv.slice(2));
const r15bytes = fs.readFileSync(path.join(ENG, W.R15_FILE)), r15 = r15bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
if (!args) { console.error("usage: node tools/ship/takeFlyEscapeSidesWhy.mjs run | read"); process.exit(2); }
if (createHash("sha256").update(r15bytes).digest("hex") !== W.R15_SHA256) { console.error(`${W.R15_FILE} is not the file round 15 committed`); process.exit(1); }
if (args.cmd === "run") {
    if (fs.existsSync(file)) { console.error(`${W.RESULTS} exists; the round is run once`); process.exit(1); }
    const t0 = Date.now(), recs = W.recordsOf(r15);
    fs.writeFileSync(file, recs.map((r) => JSON.stringify(r)).join("\n") + "\n");
    console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${W.RESULTS}, ${recs.length} records. Commit it before reading it (node tools/ship/takeFlyEscapeSidesWhy.mjs read).`);
} else {
    const lines = fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    for (const l of W.readingLines(W.reading(lines, r15))) console.log(l);
}
