// WebGLEngine/tools/ship/headToHead172Cmd.mjs -- runs Round H172 (brain/HEAD_TO_HEAD.md) on this machine's CPU.
//   node --max-old-space-size=6000 tools/ship/headToHead172Cmd.mjs port      (part A: the 46 arms on v630 -> head-to-head172-port.json)
//   node tools/ship/headToHead172Cmd.mjs brian2 --python P --model M         (part B: Shiu's model.py, 40 trials -> head-to-head172-brian2.json)
//   node tools/ship/headToHead172Cmd.mjs grade                               (checks and verdict -> head-to-head172.json)
// v630 comes from $SWEK_FLYWIRE_630_DIR (else $SWEK_FLYWIRE_DIR, else ~/.swek/flywire), v783 from $SWEK_FLYWIRE_DIR; both hash-pinned,
// downloaded if missing, never in the tree. Brian2 needs a Python with brian2, pandas and pyarrow, and Shiu's model.py (MIT) outside the tree.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead172.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";
import { exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), ROOT = path.resolve(ENG, "..");
const val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const OUT = (s) => path.join(ENG, `brain/rig-results/head-to-head172${s}.json`), log = (l) => console.log(l);
const dir630 = process.env.SWEK_FLYWIRE_630_DIR || process.env.SWEK_FLYWIRE_DIR || undefined;

if (args[0] === "port") {
    const t0 = Date.now(), graph = await loadLocal(await ensureData({ dir: dir630, pins: H.PINS_630, repoRoot: ROOT, log }));
    const r = { round: "H172", part: "port", connectome: "v630", ...H.readOn(graph, { log }), seconds: 0 };
    r.seconds = (Date.now() - t0) / 1000;
    fs.writeFileSync(OUT("-port"), JSON.stringify(r) + "\n");
    exitCleanly(0);
} else if (args[0] === "brian2") {
    const py = val("--python"), model = val("--model"), par = Number(val("--parallel", "2"));
    if (!py || !model) { console.log("brian2 needs --python and --model"); process.exit(2); }
    const v783 = await ensureData({ repoRoot: ROOT, log }), v630 = await ensureData({ dir: dir630, pins: H.PINS_630, repoRoot: ROOT, log });
    const files = { v783: v783.files, v630: v630.files }, lines = [], jobs = [];
    for (const a of H.BRIAN2_ARMS) for (const s of H.SEEDS) jobs.push({ ...a, seed: s });
    const run = (j) => new Promise((ok, bad) => {
        const p = spawn(py, ["-I", path.join(ENG, "tools/ship/shiuBrian2Harness.py"), model, files[j.conn].completeness.path, files[j.conn].connectivity.path,
                             JSON.stringify(H.brian2Ids(j.name)), JSON.stringify([j.seed]), "200"], { stdio: ["ignore", "pipe", "pipe"] });
        let out = "", err = "";
        p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
        p.on("close", (c) => {
            const l = out.trim().split("\n").filter(Boolean).map((x) => JSON.parse(x));
            if (c !== 0 || l.length !== 1) return bad(new Error(`brian2 ${j.conn} ${j.name} seed ${j.seed} exit ${c}: ${err.slice(-400)}`));
            const t = { conn: j.conn, arm: j.name, ...l[0] }; lines.push(t); log(`[h172] brian2 ${JSON.stringify(t)}`); ok();
        });
    });
    const q = [...jobs]; await Promise.all(Array.from({ length: par }, async () => { while (q.length) await run(q.shift()); }));
    fs.writeFileSync(OUT("-brian2"), JSON.stringify({ round: "H172", part: "brian2", lines }) + "\n");
} else if (args[0] === "grade") {
    const port = JSON.parse(fs.readFileSync(OUT("-port"), "utf8")), b = JSON.parse(fs.readFileSync(OUT("-brian2"), "utf8"));
    const r = { round: "H172", port, brian2: H.brian2Arms(b.lines) };
    r.checks = H.checks(r); r.verdict = H.verdictOf(r, r.checks);
    fs.writeFileSync(OUT(""), JSON.stringify(r) + "\n");
    for (const l of H.report(r)) console.log(l);
} else { console.log("usage: node tools/ship/headToHead172Cmd.mjs port | brian2 --python P --model M | grade"); process.exitCode = 2; }
