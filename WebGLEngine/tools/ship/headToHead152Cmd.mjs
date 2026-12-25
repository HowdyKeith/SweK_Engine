// WebGLEngine/tools/ship/headToHead152Cmd.mjs -- runs Round H152 (brain/HEAD_TO_HEAD.md) on this machine's CPU.
//   node --max-old-space-size=6000 tools/ship/headToHead152Cmd.mjs read [--smoke]   (writes brain/rig-results/head-to-head152.json)
// The FlyWire files come from $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, downloaded if missing; they never enter the tree.
// --smoke runs every arm on seed 0 only, and writes head-to-head152-smoke.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead152.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const SMOKE = args.includes("--smoke");
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head152-smoke.json" : "head-to-head152.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h152] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

if (args[0] === "read") {
    let got, graph;
    try { got = await ensureData({ repoRoot: path.resolve(ENG, ".."), log: (l) => console.log(l) }); graph = await loadLocal(got); }
    catch (e) { write({ round: "H152", notRun: "the FlyWire data: " + e.message, smoke: SMOKE }); process.exit(0); }
    const t0 = Date.now(), reading = H.readOn(graph, { log: (l) => console.log(l), ...(SMOKE ? { seeds: [0] } : {}) });
    const full = { round: "H152", smoke: SMOKE, ...reading }, cks = H.checks(full, { hashesOk: true, ...(SMOKE ? { ref: Object.fromEntries(Object.entries(H.h150Reference()).map(([k, v]) => [k, v.slice(0, 1)])) } : {}) });
    write({ ...full, checks: cks, verdict: H.verdictOf(full, cks), seconds: (Date.now() - t0) / 1000 });
} else { console.log("usage: node tools/ship/headToHead152Cmd.mjs read [--smoke]"); process.exitCode = 2; }
