#!/usr/bin/env node
// WebGLEngine/tools/ship/subDepthReconcileCmd.mjs -- flies FOLLOW-UP 16 of brain/SUB_FIELD_NAV_WIP.md. Export-free on purpose: the library is tools/ship/subDepthReconcileStudy.mjs, held by its gate.
//
//   node tools/ship/subDepthReconcileCmd.mjs dev        DEV (16201-16212 x 3 kinds, 16301-16330): the checks only (writes dev.json once); nothing is read
//   node tools/ship/subDepthReconcileCmd.mjs held       HELD16A and HELD16B, each arm once (writes held.json ONCE); refused until dev.json says the checks passed
//   node tools/ship/subDepthReconcileCmd.mjs held-read  the verdicts (writes held-report.json)
// --dir DIR overrides brain/rig-results/sub-depth-reconcile.
"use strict";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as R from "./subDepthReconcileStudy.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("sub-depth-reconcile", { values: { "--dir": "path" }, flags: [], positional: true });
const mode = cli.rest[0], DIR = path.resolve(cli.values["--dir"] || path.join(ENG, "brain", "rig-results", "sub-depth-reconcile"));
const out = (n) => path.join(DIR, n), rel = (f) => path.relative(ENG, f).replace(/\\/g, "/");
const write = (n, o) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(out(n), JSON.stringify(o, null, 1) + "\n"); console.log(`[sub-depth-reconcile] wrote ${rel(out(n))}`); };
const refuse = (n) => { if (fs.existsSync(out(n))) { console.error(`[sub-depth-reconcile] REFUSED: ${rel(out(n))} exists -- a registered set is flown once`); process.exit(2); } };
const fly = (seedsA, seedsB) => { const scA = R.scenariosA(seedsA), rows = []; for (const sc of scA) rows.push(...R.flyMainWorld(sc)); for (const seed of seedsB) rows.push(...R.flyBWorld(seed)); return { scA, rows }; };

if (mode === "dev") {
    refuse("dev.json");
    const { scA, rows } = fly(R.DEV16A, R.DEV16B), c = R.checksOf(scA, R.DEV16B, rows);
    console.log(`[sub-depth-reconcile] DEV: ${rows.length} flights; checks ${c.ok ? "PASS" : "FAIL"}${c.ok ? "" : ": " + c.failures.slice(0, 5).join("; ")}`);
    write("dev.json", { followUp: 16, set: "dev", checks: c, rows });
} else if (mode === "held") {
    if (!fs.existsSync(out("dev.json")) || !JSON.parse(fs.readFileSync(out("dev.json"), "utf8")).checks.ok) { console.error("[sub-depth-reconcile] REFUSED: DEV has not passed its checks (dev.json)"); process.exit(2); }
    refuse("held.json");
    const t0 = Date.now(), { scA, rows } = fly(R.HELD16A, R.HELD16B);
    write("held.json", { followUp: 16, set: "held", seconds: (Date.now() - t0) / 1000, checks: R.checksOf(scA, R.HELD16B, rows), rows });
    console.log("[sub-depth-reconcile] commit held.json before reading it (held-read)");
} else if (mode === "held-read") {
    const h = JSON.parse(fs.readFileSync(out("held.json"), "utf8")), q1 = R.readQ1(h.rows), q2 = R.readQ2(h.rows), weighed = h.checks.ok;
    console.log(`[sub-depth-reconcile] HELD checks: ${weighed ? "PASS" : "FAIL -- " + h.checks.failures.slice(0, 5).join("; ")}`);
    for (const [k, v] of Object.entries(q1.per)) console.log(`  Q1 ${k.padEnd(9)} main reached ${v.mainReached}/${v.n}, B reached ${v.bReached}/${v.n} (B grounded ${v.bGrounded}); main only ${v.mainOnly}, B only ${v.bOnly}: ${v.verdict}`);
    console.log(`  Q2 main reached ${q2.mainReached}, B reached ${q2.bReached}; both reached ${q2.n}; summed path main / B ${q2.ratio === null ? "-" : q2.ratio.toFixed(4)}`);
    console.log(`[sub-depth-reconcile] Q1: ${weighed ? q1.reading : "NOT WEIGHED"}`);
    console.log(`[sub-depth-reconcile] Q2: ${weighed ? q2.reading : "NOT WEIGHED"}`);
    write("held-report.json", { q1, q2, weighed });
} else {
    console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 8).join("\n"));
    process.exit(mode ? 2 : 0);
}
