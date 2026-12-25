// WebGLEngine/tools/ship/headToHead154Cmd.mjs -- runs Round H154 (brain/HEAD_TO_HEAD.md) on this machine's CPU.
//   node --max-old-space-size=6000 tools/ship/headToHead154Cmd.mjs read [--smoke]   (writes brain/rig-results/head-to-head154.json)
// The FlyWire files come from $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, downloaded if missing; they never enter the tree.
// --smoke runs both arms on seed 0 only, and writes head-to-head154-smoke.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead154.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const SMOKE = args.includes("--smoke");
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head154-smoke.json" : "head-to-head154.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h154] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

if (args[0] === "read") {
    let got, graph;
    try { got = await ensureData({ repoRoot: path.resolve(ENG, ".."), log: (l) => console.log(l) }); graph = await loadLocal(got); }
    catch (e) { write({ round: "H154", notRun: "the FlyWire data: " + e.message, smoke: SMOKE }); process.exit(0); }
    const t0 = Date.now(), reading = H.readOn(graph, { ...(SMOKE ? { seeds: [0] } : {}) });
    const full = { round: "H154", smoke: SMOKE, ...reading }, cks = H.checks(full, { hashesOk: true, ...(SMOKE ? { ref: { ...H.h151Reference(), control: H.h151Reference().control.slice(0, 1) } } : {}) });
    write({ ...full, checks: cks, verdict: H.verdictOf(full, cks), seconds: (Date.now() - t0) / 1000 });
} else { console.log("usage: node tools/ship/headToHead154Cmd.mjs read [--smoke]"); process.exitCode = 2; }
