#!/usr/bin/env node
// WebGLEngine/tools/ship/bomberScaleSweepCmd.mjs -- the bomber's scale sweep (docs/BOMBER-FASTER-FIGHTER.md; backlog bomber-faster-fighter-class). Export-free on purpose: it only flies brain/bomberFight.mjs's fight(),
// which brain/bomberFight-selfcheck.mjs holds.
//
//   node tools/ship/bomberScaleSweepCmd.mjs            the dry run: the cells it would fly
//   node tools/ship/bomberScaleSweepCmd.mjs --write    the sweep, flown ONCE to brain/rig-results/bomber-scale-sweep.json (refused if it exists)
//   node tools/ship/bomberScaleSweepCmd.mjs --read     the committed file read once: each cell, and the stern reading per class and scale
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as BF from "../../brain/bomberFight.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), out = path.join(ENG, "brain", "rig-results", "bomber-scale-sweep.json"), rel = (f) => path.relative(ENG, f).replace(/\\/g, "/");
const cli = parseOrExit("bomberScaleSweep", { values: {}, flags: ["--write", "--read"] });
const SCALES = [2, 3, 4, 6, 8], CLASSES = BF.FIGHTER_CLASSES, KINDS = ["stern", "beam", "head-on"], SEEDS = Array.from({ length: 8 }, (_, i) => 101 + i);
const readingOf = (n) => (n >= 6 ? "REACHES" : n <= 2 ? "DOES NOT REACH" : "SOMETIMES");

if (cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[bomberScaleSweep] ${rel(out)} does not exist -- run --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8"));
    for (const fc of CLASSES) for (const sc of SCALES) {
        const line = KINDS.map((k) => { const rs = run.rows.filter((r) => r.fighterClass === fc && r.scale === sc && r.kind === k), sum = (f) => rs.reduce((a, r) => a + f(r), 0);
            return `${k} ${rs.filter((r) => r.hitsOnBomber > 0).length}/${rs.length} hit (hits ${sum((r) => r.hitsOnBomber)}, bomber down ${rs.filter((r) => r.winner === "fighters").length}, fighters shot ${sum((r) => r.killed)}, to the ground ${sum((r) => r.grounded)}, engines ${sum((r) => r.enginesLost)})`; });
        const stern = run.rows.filter((r) => r.fighterClass === fc && r.scale === sc && r.kind === "stern" && r.hitsOnBomber > 0).length;
        console.log(`${fc.padEnd(7)} scale ${sc}: STERN ${readingOf(stern)} | ${line.join(" | ")}`);
    }
    process.exit(0);
}
const cells = SCALES.length * CLASSES.length * KINDS.length * SEEDS.length;
if (!cli.flags.has("--write")) { console.log(`[bomberScaleSweep] would fly ${cells} fights (scales ${SCALES.join(", ")}; ${CLASSES.join(", ")}; ${KINDS.join(", ")}; seeds ${SEEDS[0]}-${SEEDS.at(-1)}) to ${rel(out)}; pass --write (once)`); process.exit(0); }
if (fs.existsSync(out)) { console.error(`[bomberScaleSweep] REFUSED: ${rel(out)} exists -- the sweep is flown once`); process.exit(2); }
const rows = [];
for (const fc of CLASSES) for (const sc of SCALES) for (const k of KINDS) for (const sd of SEEDS) {
    const t = BF.fight(sd, k, { fighterClass: fc, jet: "fighting", scale: sc, partsTrigger: false });
    rows.push({ fighterClass: fc, scale: sc, kind: k, seed: sd, winner: t.winner, t: t.t, hitsOnBomber: t.hitsOnBomber, killed: t.killed, grounded: t.grounded, enginesLost: 4 - t.bomber.enginesRunning, bomberStatus: t.bomber.status, friendlyHits: t.friendlyHits });
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ schema: 1, method: "docs/BOMBER-FASTER-FIGHTER.md", scales: SCALES, classes: CLASSES, kinds: KINDS, seeds: SEEDS, rows }, null, 1) + "\n");
console.log(`[bomberScaleSweep] wrote ${rel(out)} (${rows.length} fights) -- commit it before reading it (--read)`);
