// WebGLEngine/tools/ship/takeFlyLifeSetsExchangeable.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF THE LIFE-SETS ROUND (registered in brain/FLY_LIFE_SETS_EXCHANGEABLE_WIP.md before this file existed). The arithmetic is tools/ship/flyLifeSetsExchangeable.mjs.
//
//   node tools/ship/takeFlyLifeSetsExchangeable.mjs run      the many-lives file checked by the round that made it, then measured into brain/flyLifeSetsExchangeableRound.jsonl (refused if the file is there).
//                                                       PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takeFlyLifeSetsExchangeable.mjs read     the checks and the words
//
// About a minute (most of it the many-lives round's own checks). No flight. tools/ship/flyLifeSetsExchangeable-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./flyLifeSetsExchangeable.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as A from "./flyAuditLifeUnit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, W.RESULTS);
const args = W.parseArgs(process.argv.slice(2));
const many = () => { const mf = W.fileOf(fs.readFileSync(path.join(ENG, W.MANY))), ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), af = PG.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS)));
    return { mf, bad: PG.checkRecords(mf.lines, ALL, af) }; };

if (!args) { console.error("usage: node tools/ship/takeFlyLifeSetsExchangeable.mjs run | read"); process.exitCode = 2; }
else if (args.cmd === "run") {
    if (fs.existsSync(FILE)) { console.error(`${W.RESULTS} is already there; this round runs once`); process.exitCode = 1; }
    else { const { mf, bad } = many(), pre = mf.sha256 !== W.MANY_SHA256 ? ["it is not the one committed"] : bad;
        if (pre.length) { console.error("the many-lives file does not pass: " + pre[0]); process.exitCode = 1; }
        else { const t0 = Date.now(); fs.writeFileSync(FILE, W.measure(mf.lines, PG.SETS).map((r) => JSON.stringify(r)).join("\n") + "\n");
            console.log(`done in ${((Date.now() - t0) / 1000).toFixed(1)} s: ${W.RESULTS}; no score is printed. Commit it before reading it (node tools/ship/takeFlyLifeSetsExchangeable.mjs read).`); } }
}
else { const { mf, bad } = many(), lines = fs.existsSync(FILE) ? W.fileOf(fs.readFileSync(FILE)).lines : [], R = W.reading(lines, mf, bad, PG.SETS); for (const l of W.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
