// WebGLEngine/tools/ship/headToHead168Cmd.mjs -- runs Round H168 (brain/HEAD_TO_HEAD.md): checks the two defaults, scans the imports and runs
// every fly gate alone, one after another, then writes brain/rig-results/head-to-head168.json.
//   node tools/ship/headToHead168Cmd.mjs read
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead168.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
if (args[0] === "read") {
    const t0 = Date.now(), gates = [];
    for (const g of H.flyGates(ENG)) {
        const s = Date.now(), r = spawnSync(process.execPath, [g], { cwd: ENG, encoding: "utf8", timeout: 3600000, env: process.env });
        gates.push({ gate: g, exit: r.status, seconds: (Date.now() - s) / 1000, tail: (r.stdout || "").trim().split("\n").slice(-1)[0] });
        console.log(`[h168] ${r.status === 0 ? "green" : "RED  "} ${g}`);
    }
    const r = { round: "H168", defaults: await H.defaults(), imports: H.scanImports(ENG), gates };
    r.checks = H.checks(r); r.verdict = H.verdictOf(r.checks); r.seconds = (Date.now() - t0) / 1000;
    fs.writeFileSync(path.join(ENG, "brain/rig-results/head-to-head168.json"), JSON.stringify(r, null, 1) + "\n");
    for (const l of H.report(r)) console.log(l);
} else { console.log("usage: node tools/ship/headToHead168Cmd.mjs read"); process.exitCode = 2; }
