// WebGLEngine/tools/ship/takePinball4.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF PINBALL ROUND 4 (registered in brain/PINBALL4_WIP.md before this file existed). The arithmetic is tools/ship/pinball4.mjs.
//
//   node tools/ship/takePinball4.mjs run    the four players on balls 940001 to 940600, into brain/pinball4Round.jsonl. PRINTS NO SCORE: the file is
//                                           committed before it is read. Nothing is trained; refuses if the file is there already.
//   node tools/ship/takePinball4.mjs read   the checks and the words
//
// tools/ship/pinball4-selfcheck.mjs never runs this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as P from "./pinball4.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, P.RESULTS);
const args = P.parseArgs(process.argv.slice(2));
if (!args) { console.error("usage: node tools/ship/takePinball4.mjs run | read"); process.exitCode = 2; }
else if (args.cmd === "run") {
    if (fs.existsSync(FILE)) { console.error(`${P.RESULTS} is there already: the round is played once`); process.exitCode = 1; }
    else { const t0 = Date.now(), recs = P.runRound(); fs.writeFileSync(FILE, recs.map((r) => JSON.stringify(r) + "\n").join(""));
        console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min, no score printed: ${P.RESULTS}. Commit it before reading it (node tools/ship/takePinball4.mjs read).`); }
} else {
    if (!fs.existsSync(FILE)) { console.error("the round has not been run"); process.exitCode = 1; }
    else { const R = P.reading(fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), P.champOf()); for (const l of P.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
}
