// WebGLEngine/tools/ship/takeFlyLifeUnitMean.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMMAND OF THE LIFE-UNIT MEAN ROUND (registered in brain/FLY_LIFE_UNIT_MEAN_WIP.md before this file existed). The arithmetic is tools/ship/flyLifeUnitMean.mjs.
//
//   node tools/ship/takeFlyLifeUnitMean.mjs run      the audit's committed file checked, then the twelve sets measured into brain/flyLifeUnitMeanRound.jsonl (refused if the file is there).
//                                                    PRINTS NO SCORE: the file is committed before it is read.
//   node tools/ship/takeFlyLifeUnitMean.mjs read     the checks and each reading's word
//
// Seconds, plus the audit's own checks (about half a minute). No flight. tools/ship/flyLifeUnitMean-selfcheck.mjs never runs any of this.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as PM from "./flyLifeUnitMean.mjs";
import * as A from "./flyAuditLifeUnit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), FILE = path.join(ENG, PM.RESULTS);
const args = PM.parseArgs(process.argv.slice(2));
const audit = () => { const af = PM.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS))), ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))); return { af, bad: A.checkRecords(af.lines, ALL) }; };

if (!args) { console.error("usage: node tools/ship/takeFlyLifeUnitMean.mjs run | read"); process.exitCode = 2; }
else if (args.cmd === "run") {
    if (fs.existsSync(FILE)) { console.error(`${PM.RESULTS} is already there; this round runs once`); process.exitCode = 1; }
    else { const { af, bad } = audit(), pre = af.sha256 !== PM.AUDIT_SHA256 ? ["it is not the one committed"] : bad;
        if (pre.length) { console.error("the audit's file does not pass: " + pre[0]); process.exitCode = 1; }
        else { const t0 = Date.now(); fs.writeFileSync(FILE, PM.measure(af.lines).map((r) => JSON.stringify(r)).join("\n") + "\n");
            console.log(`done in ${((Date.now() - t0) / 1000).toFixed(1)} s: ${PM.RESULTS}; no score is printed. Commit it before reading it (node tools/ship/takeFlyLifeUnitMean.mjs read).`); } }
}
else { const { af, bad } = audit(), lines = fs.existsSync(FILE) ? PM.fileOf(fs.readFileSync(FILE)).lines : [], R = PM.reading(lines, af, bad); for (const l of PM.readingLines(R)) console.log(l); process.exitCode = R.checks.length ? 1 : 0; }
