// WebGLEngine/tools/ship/headToHead153Cmd.mjs -- runs Round H153 (brain/HEAD_TO_HEAD.md) on this machine.
//   node tools/ship/headToHead153Cmd.mjs read   (writes brain/rig-results/head-to-head153.json)
// The annotations table and the connectome's neuron list come from $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, downloaded if
// missing; they never enter the tree.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead153.mjs";
import * as F from "../../brain/flywireData.mjs";
import { ensureData } from "./flywireFetch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const OUT = path.join(ENG, "brain/rig-results/head-to-head153.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h153] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

if (args[0] === "read") {
    const repoRoot = path.resolve(ENG, ".."), log = (l) => console.log(l);
    let ann, con;
    try { ann = await ensureData({ repoRoot, pins: H.ANNOT_PIN, log }); con = await ensureData({ repoRoot, pins: { completeness: F.PINS.completeness }, log }); }
    catch (e) { write({ round: "H153", notRun: "the data: " + e.message }); process.exit(0); }
    const table = H.parseTsv(fs.readFileSync(ann.files.annotations.path, "utf8")), ids = F.idsFromCsv(fs.readFileSync(con.files.completeness.path, "utf8"));
    const r = { round: "H153", ...H.readOn(table, ids) }, cks = H.checks(r, { hashesOk: true });
    write({ ...r, checks: cks, verdict: H.verdictOf(r, cks) });
} else { console.log("usage: node tools/ship/headToHead153Cmd.mjs read"); process.exitCode = 2; }
