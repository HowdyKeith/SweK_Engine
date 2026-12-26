// WebGLEngine/tools/ship/headToHead155Cmd.mjs -- runs Round H155 (brain/HEAD_TO_HEAD.md) on this machine's CPU.
//   node --max-old-space-size=6000 tools/ship/headToHead155Cmd.mjs read   (writes brain/rig-results/head-to-head155.json)
// The FlyWire files come from $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, downloaded if missing; they never enter the tree.
// Candidates are named with their FlyWire cell types when H153's pinned annotations table is already in that folder (not fetched here).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead155.mjs";
import { ANNOT_PIN, parseTsv } from "./headToHead153.mjs";
import { ensureData, loadLocal, dataDir, sha256File } from "./flywireFetch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const OUT = path.join(ENG, "brain/rig-results/head-to-head155.json");

async function typesOf(ids) {
    const f = path.join(dataDir(), ANNOT_PIN.annotations.file);
    if (!fs.existsSync(f) || (await sha256File(f)) !== ANNOT_PIN.annotations.sha256) return null;
    const t = parseTsv(fs.readFileSync(f, "utf8"));
    return Object.fromEntries(ids.map((id) => [id, t.byId.has(id) ? `${t.byId.get(id).cell_type || "-"}, ${t.byId.get(id).side}, ${t.byId.get(id).top_nt}` : "not in table"]));
}

if (args[0] === "read") {
    let got, graph;
    const write = (r, types = null) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r, types)) console.log(l); console.log("[h155] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };
    try { got = await ensureData({ repoRoot: path.resolve(ENG, ".."), log: (l) => console.log(l) }); graph = await loadLocal(got); }
    catch (e) { write({ round: "H155", notRun: "the FlyWire data: " + e.message }); process.exit(0); }
    const t0 = Date.now(), reading = H.readOn(graph, { log: (l) => console.log(l) });
    const full = { round: "H155", ...reading }, cks = H.checks(full, { hashesOk: true }), types = await typesOf(full.arms.map((a) => a.id));
    write({ ...full, types, checks: cks, verdict: H.verdictOf(full, cks), seconds: (Date.now() - t0) / 1000 }, types);
} else { console.log("usage: node tools/ship/headToHead155Cmd.mjs read"); process.exitCode = 2; }
