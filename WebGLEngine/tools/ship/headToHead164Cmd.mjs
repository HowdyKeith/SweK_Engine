// WebGLEngine/tools/ship/headToHead164Cmd.mjs -- grades Round H164 (brain/HEAD_TO_HEAD.md) from the Brian2 harness's output.
//   1. clone philshiu/drosophila_brain_model at the pinned commit (outside the tree; MIT) and install brian2, pandas, pyarrow, joblib;
//   2. run tools/ship/headToHead164Brian2.py once per arm (sugar, sugar + 720575940629884119, the 12 right LB3b), seeds 0-9, 150 Hz,
//      writing one JSON-lines file per arm: sugar.jsonl, one.jsonl, alone.jsonl;
//   3. node tools/ship/headToHead164Cmd.mjs grade --dir <that folder> --connectome <the Connectivity_783.parquet it read>
//      (writes brain/rig-results/head-to-head164.json)
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead164.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const OUT = path.join(ENG, "brain/rig-results/head-to-head164.json");
if (args[0] === "grade" && arg("--dir") && arg("--connectome")) {
    const dir = arg("--dir"), read = (f) => fs.readFileSync(path.join(dir, f), "utf8").split("\n").filter((l) => l.trim().startsWith("{"));
    const sha = crypto.createHash("sha256").update(fs.readFileSync(arg("--connectome"))).digest("hex");
    const r = { round: "H164", shiuCommit: H.SHIU_COMMIT, connectomeSha: sha, sugar: H.summarize(read("sugar.jsonl")), one: H.summarize(read("one.jsonl")), alone: H.summarize(read("alone.jsonl")) };
    const cks = H.checks(r), out = { ...r, checks: cks, verdict: H.verdictOf(r, cks) };
    fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
    for (const l of H.report(out)) console.log(l); console.log("[h164] written " + path.relative(ENG, OUT).replace(/\\/g, "/"));
} else { console.log("usage: node tools/ship/headToHead164Cmd.mjs grade --dir <dir> --connectome <Connectivity_783.parquet>"); process.exitCode = 2; }
