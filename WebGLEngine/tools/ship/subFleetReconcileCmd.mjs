#!/usr/bin/env node
// WebGLEngine/tools/ship/subFleetReconcileCmd.mjs -- flies FOLLOW-UP 17 of brain/SUB_FIELD_NAV_WIP.md. Export-free on purpose: the library is tools/ship/subFleetReconcileStudy.mjs, held by its gate.
//
//   node tools/ship/subFleetReconcileCmd.mjs dev        DEV (16501-16505): the checks only (writes dev.json once); nothing is read
//   node tools/ship/subFleetReconcileCmd.mjs held       HELD17 once (writes held.json ONCE); refused until dev.json says the checks passed
//   node tools/ship/subFleetReconcileCmd.mjs held-read  the verdict (writes held-report.json)
// --dir DIR overrides brain/rig-results/sub-fleet-reconcile.
"use strict";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as R from "./subFleetReconcileStudy.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("sub-fleet-reconcile", { values: { "--dir": "path" }, flags: [], positional: true });
const mode = cli.rest[0], DIR = path.resolve(cli.values["--dir"] || path.join(ENG, "brain", "rig-results", "sub-fleet-reconcile"));
const out = (n) => path.join(DIR, n), rel = (f) => path.relative(ENG, f).replace(/\\/g, "/");
const write = (n, o) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(out(n), JSON.stringify(o, null, 1) + "\n"); console.log(`[sub-fleet-reconcile] wrote ${rel(out(n))}`); };
const refuse = (n) => { if (fs.existsSync(out(n))) { console.error(`[sub-fleet-reconcile] REFUSED: ${rel(out(n))} exists -- a registered set is flown once`); process.exit(2); } };

if (mode === "dev") {
    refuse("dev.json");
    const rows = R.flySet(R.DEV17), c = R.checksOf(rows);
    console.log(`[sub-fleet-reconcile] DEV: ${rows.length} runs; checks ${c.ok ? "PASS" : "FAIL: " + c.failures.slice(0, 5).join("; ")}`);
    write("dev.json", { followUp: 17, set: "dev", checks: c, rows });
} else if (mode === "held") {
    if (!fs.existsSync(out("dev.json")) || !JSON.parse(fs.readFileSync(out("dev.json"), "utf8")).checks.ok) { console.error("[sub-fleet-reconcile] REFUSED: DEV has not passed its checks (dev.json)"); process.exit(2); }
    refuse("held.json");
    const t0 = Date.now(), rows = R.flySet(R.HELD17);
    write("held.json", { followUp: 17, set: "held", seconds: (Date.now() - t0) / 1000, checks: R.checksOf(rows), rows });
    console.log("[sub-fleet-reconcile] commit held.json before reading it (held-read)");
} else if (mode === "held-read") {
    const h = JSON.parse(fs.readFileSync(out("held.json"), "utf8")), v = R.readHeld(h.rows), weighed = h.checks.ok, P = v.pooled;
    console.log(`[sub-fleet-reconcile] HELD checks: ${weighed ? "PASS" : "FAIL -- " + h.checks.failures.slice(0, 5).join("; ")}`);
    console.log(`  main-fleet and fleet the same run in ${v.same} of ${v.n} (${(100 * v.share).toFixed(1)} %); differing on ${JSON.stringify(v.differsOn)}`);
    for (const [k, p] of Object.entries(P)) console.log(`  pooled ${k.padEnd(9)} sub contacts ${p.subContacts}, arrivals ${p.arrivals}, sea hits ${p.seaHits}`);
    console.log(`[sub-fleet-reconcile] VERDICT: ${weighed ? v.reading : "NOT WEIGHED"}`);
    write("held-report.json", { ...v, weighed });
} else {
    console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 8).join("\n"));
    process.exit(mode ? 2 : 0);
}
