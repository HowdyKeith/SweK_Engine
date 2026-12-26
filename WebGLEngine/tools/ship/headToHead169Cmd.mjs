// WebGLEngine/tools/ship/headToHead169Cmd.mjs -- runs Round H169 (brain/HEAD_TO_HEAD.md) on this machine's CPU.
//   node --max-old-space-size=6000 tools/ship/headToHead169Cmd.mjs read      (writes brain/rig-results/head-to-head169.json)
// The connectome comes from $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, downloaded if missing; it never enters the tree.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead169.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";
import { exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
if (args[0] === "read") {
    const t0 = Date.now(), log = (l) => console.log(l), graph = await loadLocal(await ensureData({ repoRoot: path.resolve(ENG, ".."), log }));
    const r = { round: "H169", ...H.readOn(graph, { log }) };
    r.checks = H.checks(r); r.verdict = H.verdictOf(r, r.checks); r.seconds = (Date.now() - t0) / 1000;
    fs.writeFileSync(path.join(ENG, "brain/rig-results/head-to-head169.json"), JSON.stringify(r) + "\n");
    for (const l of H.report(r)) console.log(l);
    exitCleanly(0);
} else { console.log("usage: node tools/ship/headToHead169Cmd.mjs read"); process.exitCode = 2; }
