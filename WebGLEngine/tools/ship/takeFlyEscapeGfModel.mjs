// WebGLEngine/tools/ship/takeFlyEscapeGfModel.mjs -- UNNUMBERED. Escape round 14's command (brain/FLY_ESCAPE_GF_MODEL_WIP.md): run | read.
//   run   the grid on the trial lives, the choice, the three flies on the test lives -> brain/flyEscapeGfModelRound.jsonl (refuses if the file exists); no score is printed
//   read  the reading, once, after the file is committed
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as GF from "./flyEscapeGfModel.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), file = path.join(ENG, GF.RESULTS), args = GF.parseArgs(process.argv.slice(2));
if (!args) { console.error("usage: node tools/ship/takeFlyEscapeGfModel.mjs run | read"); process.exit(2); }
if (args.cmd === "run") {
    if (fs.existsSync(file)) { console.error(`${GF.RESULTS} exists; the round is run once`); process.exit(1); }
    const t0 = Date.now(), recs = GF.runRecords();
    fs.writeFileSync(file, recs.map((r) => JSON.stringify(r)).join("\n") + "\n");
    console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${GF.RESULTS}, ${recs.length} records. Commit it before reading it (node tools/ship/takeFlyEscapeGfModel.mjs read).`);
} else {
    const lines = fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    for (const l of GF.readingLines(GF.reading(lines))) console.log(l);
}
