#!/usr/bin/env node
// WebGLEngine/tools/ship/subPlanEdgeCmd.mjs -- flies FOLLOW-UP 18 of brain/SUB_FIELD_NAV_WIP.md. Export-free on purpose: the library is tools/ship/subPlanEdgeStudy.mjs, held by its gate.
//
//   node tools/ship/subPlanEdgeCmd.mjs dev                 DEV (1-30), the plan arm and its reference: the sanity run (writes dev.json once); nothing is read as a result
//   node tools/ship/subPlanEdgeCmd.mjs held --part K/P     part K of P of HELD18, all three arms, each flight once (writes held.K.json ONCE); refused until dev.json says DEV is not degenerate
//   node tools/ship/subPlanEdgeCmd.mjs held-read            the two verdicts from every part (writes held-report.json)
// --dir DIR overrides brain/rig-results/sub-plan-edge.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./subPlanEdgeStudy.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("sub-plan-edge", { values: { "--dir": "path", "--part": "string" }, flags: [], positional: true });
const mode = cli.rest[0], DIR = path.resolve(cli.values["--dir"] || path.join(ENG, "brain", "rig-results", "sub-plan-edge"));
const out = (n) => path.join(DIR, n), rel = (f) => path.relative(ENG, f).replace(/\\/g, "/");
const write = (n, o) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(out(n), JSON.stringify(o, null, 1) + "\n"); console.log(`[sub-plan-edge] wrote ${rel(out(n))}`); };
const refuse = (n) => { if (fs.existsSync(out(n))) { console.error(`[sub-plan-edge] REFUSED: ${rel(out(n))} exists -- a registered set is flown once`); process.exit(2); } };

if (mode === "dev") {
    refuse("dev.json");
    const arms = [S.ARMS[1], S.ARMS[2]], rows = S.fly(S.DEV18, arms), c = S.checksOf(rows, S.DEV18, arms), d = S.degenerate(rows), band = S.goalsInBand(S.DEV18);
    console.log(`[sub-plan-edge] DEV: ${rows.length} flights; checks ${c.ok ? "PASS" : "FAIL: " + c.failures.join("; ")}; degenerate ${d.degenerate} (edge-only fires ${d.edgeFires}, all the same as the reference ${d.allSame}); goals in the band ${band.length}`);
    write("dev.json", { followUp: 18, set: "dev", checks: c, degenerate: d, goalsInBand: band, summary: S.summarize(rows), rows });
} else if (mode === "held") {
    const m = /^(\d+)\/(\d+)$/.exec(cli.values["--part"] || ""); if (!m || +m[1] >= +m[2]) { console.error("[sub-plan-edge] held needs --part K/P (K below P)"); process.exit(2); }
    let dev = null; try { dev = JSON.parse(fs.readFileSync(out("dev.json"), "utf8")); } catch (e) { /* refused below */ }
    if (!dev || !dev.checks.ok || dev.degenerate.degenerate) { console.error("[sub-plan-edge] REFUSED: DEV has not passed (dev.json missing, its checks failed, or the change is degenerate)"); process.exit(2); }
    const k = +m[1], P = +m[2], name = `held.${k}.json`; refuse(name);
    const seeds = S.partOf(S.HELD18, k, P), t0 = Date.now(), rows = S.fly(seeds);
    write(name, { followUp: 18, set: "held18", part: [k, P], seeds, seconds: (Date.now() - t0) / 1000, rows });
    console.log("[sub-plan-edge] commit every part before reading them (held-read)");
} else if (mode === "held-read") {
    const parts = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => /^held\.\d+\.json$/.test(f)).sort() : [], rows = parts.flatMap((f) => JSON.parse(fs.readFileSync(out(f), "utf8")).rows);
    const c = S.checksOf(rows, S.HELD18), q1 = S.readQ(rows, S.QUESTIONS.q1), q2 = S.readQ(rows, S.QUESTIONS.q2), sum = S.summarize(rows);
    console.log(`[sub-plan-edge] HELD18: ${parts.length} parts, ${rows.length} flights; checks ${c.ok ? "PASS" : "FAIL -- " + c.failures.join("; ")}`);
    for (const [arm, v] of Object.entries(sum)) console.log(`  ${arm.padEnd(50)} reached ${v.reached}/${v.n}, left ${v.left}, collided ${v.collided} (ships ${v.shipHits}, bergs ${v.bergHits}), timeouts ${v.timeout}; fires ${v.fires}, turns ${v.turns}, stuck ${v.stuck}, edge-only ${v.edgeFires}`);
    for (const [k, q] of [["Q1", q1], ["Q2", q2]]) console.log(`[sub-plan-edge] ${k}: ${c.ok ? q.reading : "NOT WEIGHED"} (${q.a} reached where ${q.b} did not on ${q.wins} seeds, the reverse on ${q.losses}; p ${q.pA.toFixed(4)} / ${q.pB.toFixed(4)})`);
    write("held-report.json", { checks: c, q1, q2, summary: sum, weighed: c.ok });
} else {
    console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 8).join("\n"));
    process.exit(mode ? 2 : 0);
}
