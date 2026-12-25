// WebGLEngine/tools/ship/headToHead149Cmd.mjs -- runs Round H149 (brain/HEAD_TO_HEAD.md) on this machine's CPU.
//   node --max-old-space-size=6000 tools/ship/headToHead149Cmd.mjs read [--smoke]   (writes brain/rig-results/head-to-head149.json)
// The FlyWire files come from $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, downloaded if missing; they never enter the tree.
// --smoke ranks on one seed, screens the top 5 on one seed, and writes head-to-head149-smoke.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead149.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const SMOKE = args.includes("--smoke");
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head149-smoke.json" : "head-to-head149.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h149] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

if (args[0] === "read") {
    let got, graph;
    try { got = await ensureData({ repoRoot: path.resolve(ENG, ".."), log: (l) => console.log(l) }); graph = await loadLocal(got); }
    catch (e) { write({ round: "H149", notRun: "the FlyWire data: " + e.message, smoke: SMOKE }); process.exit(0); }
    const t0 = Date.now(), reading = H.readOn(graph, { log: (l) => console.log(l), ...(SMOKE ? { top: 5, rankSeeds: [0], screenSeeds: [0], checkSeeds: [0] } : {}) });
    const full = { round: "H149", smoke: SMOKE, ...reading }, cks = H.checks(full, { hashesOk: true, ...(SMOKE ? { top: 5 } : {}) });
    write({ ...full, checks: cks, verdict: H.verdictOf(full, cks), seconds: (Date.now() - t0) / 1000 });
} else { console.log("usage: node tools/ship/headToHead149Cmd.mjs read [--smoke]"); process.exitCode = 2; }
