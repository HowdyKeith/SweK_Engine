// WebGLEngine/tools/ship/headToHead175Cmd.mjs -- runs Round H175 (brain/HEAD_TO_HEAD.md) on this machine's CPU. Each trial is appended to
// --cache as it ends, so a stopped run resumes with the same line.
//   node --max-old-space-size=5000 tools/ship/headToHead175Cmd.mjs port --cache DIR [--part I/N]
//   node tools/ship/headToHead175Cmd.mjs brian2 --cache DIR --python P --model M [--part I/N]
//   node tools/ship/headToHead175Cmd.mjs grade --cache DIR          (writes brain/rig-results/head-to-head175.json)
// v783 comes from $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, never in the tree; Brian2 and Shiu's model.py (MIT) stay outside it too.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead175.mjs";
import { brian2Ids } from "./headToHead172.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const cache = val("--cache"), [part, of] = val("--part", "0/1").split("/").map(Number), side = { port: "P", brian2: "B" }[args[0]];
const readSide = (s) => fs.readdirSync(cache).filter((f) => f.startsWith(s + "-") && f.endsWith(".jsonl")).flatMap((f) => fs.readFileSync(path.join(cache, f), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)));
if (!cache || !(side || args[0] === "grade")) { console.log("usage: node tools/ship/headToHead175Cmd.mjs port | brian2 --python P --model M | grade, each with --cache DIR"); process.exit(2); }
fs.mkdirSync(cache, { recursive: true });

if (side) {
    const done = new Set(readSide(side).map((t) => t.seed)), all = [...Object.keys(H.CONTROLS[side]).map(Number), ...H.SEEDS];
    const todo = all.filter((s, i) => i % of === part && !done.has(s)), out = path.join(cache, `${side}-${part}of${of}.jsonl`), put = (t) => fs.appendFileSync(out, JSON.stringify(t) + "\n");
    const data = await ensureData({ repoRoot: path.resolve(ENG, ".."), log: console.log });
    if (side === "P") { const graph = await loadLocal(data); for (const s of todo) put(H.portTrial(graph, s)); }
    // A fresh Python every 5 trials: one process keeps about 300 MB a trial and crawls after ten. Each trial seeds itself, so the split changes no number (V3).
    else for (let k = 0; k < todo.length; k += 5) await new Promise((ok, bad) => {
        const p = spawn(val("--python"), ["-I", path.join(ENG, "tools/ship/shiuBrian2Harness.py"), val("--model"), data.files.completeness.path, data.files.connectivity.path, JSON.stringify(brian2Ids(H.ARM)), JSON.stringify(todo.slice(k, k + 5)), "200"], { stdio: ["ignore", "pipe", "inherit"] });
        createInterface({ input: p.stdout }).on("line", (l) => put({ side, ...JSON.parse(l) }));
        p.on("close", (c) => (c === 0 ? ok() : bad(new Error("brian2 exited " + c))));
    });
    console.log(`[h175] ${args[0]} part ${part}/${of} done`);
} else {
    const r = { round: "H175", arm: H.ARM, controls: {} };
    for (const s of H.SIDES) { const t = readSide(s).sort((a, b) => a.seed - b.seed); r[s] = t.filter((x) => x.seed >= H.SEEDS[0]); r.controls[s] = t.filter((x) => x.seed < H.SEEDS[0]); }
    r.checks = H.checks(r); r.verdict = H.verdictOf(r);
    fs.writeFileSync(path.join(ENG, "brain/rig-results/head-to-head175.json"), JSON.stringify(r) + "\n");
    for (const l of H.report(r)) console.log(l);
}
