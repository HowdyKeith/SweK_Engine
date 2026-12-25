// WebGLEngine/tools/ship/headToHead157Cmd.mjs -- runs Round H157 (brain/HEAD_TO_HEAD.md) on this machine's CPU.
//   node --max-old-space-size=6000 tools/ship/headToHead157Cmd.mjs read   (writes brain/rig-results/head-to-head157.json)
// The connectome and H153's annotations table come from $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, downloaded if missing;
// they never enter the tree.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead157.mjs";
import { ANNOT_PIN } from "./headToHead153.mjs";
import { parseAnnotations } from "./headToHead156.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const OUT = path.join(ENG, "brain/rig-results/head-to-head157.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h157] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

if (args[0] === "read") {
    const repoRoot = path.resolve(ENG, ".."), log = (l) => console.log(l);
    let con, ann, graph;
    try { con = await ensureData({ repoRoot, log }); ann = await ensureData({ repoRoot, pins: ANNOT_PIN, log }); graph = await loadLocal(con); }
    catch (e) { write({ round: "H157", notRun: "the data: " + e.message }); process.exit(0); }
    const t0 = Date.now(), r = { round: "H157", ...H.readOn(graph, parseAnnotations(fs.readFileSync(ann.files.annotations.path, "utf8"))) }, cks = H.checks(r, { hashesOk: true });
    write({ ...r, checks: cks, verdict: H.verdictOf(r, cks), seconds: (Date.now() - t0) / 1000 });
} else { console.log("usage: node tools/ship/headToHead157Cmd.mjs read"); process.exitCode = 2; }
