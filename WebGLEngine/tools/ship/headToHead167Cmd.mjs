// WebGLEngine/tools/ship/headToHead167Cmd.mjs -- runs Round H167 (brain/HEAD_TO_HEAD.md) on this machine's CPU.
//   node --max-old-space-size=6000 tools/ship/headToHead167Cmd.mjs read --part 149|150|152|158|159|160|161|162   (writes brain/rig-results/head-to-head167-<part>.json)
//   node tools/ship/headToHead167Cmd.mjs grade                                                                       (writes brain/rig-results/head-to-head167.json)
// 152 needs 150's record; 160 needs 159's; 161 needs 159's and 160's; 162 needs 159's. The connectome and H153's annotations come from
// $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, downloaded if missing; they never enter the tree.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead167.mjs";
import { ANNOT_PIN } from "./headToHead153.mjs";
import { parseAnnotations } from "./headToHead158.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";
import { exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), RES = path.join(ENG, "brain/rig-results");
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; }, file = (k) => path.join(RES, `head-to-head167-${k}.json`);

if (args[0] === "read" && H.PARTS.includes(opt("--part"))) {
    const part = opt("--part"), repoRoot = path.resolve(ENG, ".."), log = (l) => console.log(l), t0 = Date.now();
    for (const d of H.DEPENDS[part] || []) if (!fs.existsSync(file(d))) { console.log(`[h167] part ${part} needs part ${d} first`); process.exit(2); }
    const graph = await loadLocal(await ensureData({ repoRoot, log }));
    const ann = H.NEEDS_ANN.includes(part) ? parseAnnotations(fs.readFileSync((await ensureData({ repoRoot, pins: ANNOT_PIN, log })).files.annotations.path, "utf8")) : null;
    const r = H.read(part, graph, ann, { file, log });
    fs.writeFileSync(file(part), JSON.stringify({ round: "H167", part, ...r, seconds: (Date.now() - t0) / 1000 }) + "\n");
    console.log(`[h167] part ${part} written (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    exitCleanly(0);
} else if (args[0] === "grade") {
    const graded = {};
    for (const k of H.PARTS) if (fs.existsSync(file(k))) graded[k] = H.gradePart(k, JSON.parse(fs.readFileSync(file(k), "utf8")), { file });
    const cks = H.checks(graded), r = { round: "H167", graded, checks: cks, verdict: H.verdictOf(graded, cks) };
    fs.writeFileSync(path.join(RES, "head-to-head167.json"), JSON.stringify(r) + "\n");
    for (const l of H.report(r)) console.log(l);
} else { console.log("usage: node tools/ship/headToHead167Cmd.mjs read --part 149|150|152|158|159|160|161|162 | grade"); process.exitCode = 2; }
