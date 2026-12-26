#!/usr/bin/env node
// WebGLEngine/tools/flyDayStage19bAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTaste-selfcheck.mjs (on made-up runs).
// THE ONE READER OF STAGE 19b (brain/FLY_DAY_DEMO_WIP.md 31.3 to 31.5): do the male's sugar cells drive his proboscis motor neuron in Shiu et al.'s model, and do his bitter cells hold it back? Run once, after the run
// file is committed.
//   node tools/flyDayStage19bAgg.mjs [brain/flyDay-stage19.run.json] [vendor/male-cns/taste-circuit.json] [brain/flyDay-stage19.fetch.json]
// The checks first: 19a's file is whole, and the run is the registered one on it, with her Shiu arm H166's ten trials to the spike. If one misses, nothing is read and the read exits 1. Then the seven rows, their Brier
// score (19a's is not in it), what 31.3 lets the read say, and every arm.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as Ear from "../brain/flyEar.mjs";
import * as T from "../brain/flyTaste.mjs";
import { word } from "./flyDayStage19aAgg.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** What 31.3 lets the read say from its rows. */
export function saysOf(rows) {
    if (!rows.CALM) return "CALM missed: at this scale the model tips over on his brain, and the arms that ran away say nothing about taste.";
    if (!rows.DRIVES) return "DRIVES missed while CALM came: at this scale the model does not carry sugar to his MN9. The reported scales show how far off it was; they do not rescue the row.";
    if (rows.SILENT && rows.HOLDS) return "DRIVES, SILENT and HOLDS all came: the published result holds on a second animal's wiring, with one number set by a rule that never looked at taste.";
    return `DRIVES came, but not ${[["SILENT", "silence under bitter alone"], ["HOLDS", "bitter holding sugar back"]].filter(([r]) => !rows[r]).map(([r, w]) => `${r} (${w})`).join(" or ")}: only a part of the published result holds on his wiring.`;
}

/** The read: { lines, held, rows, brier }. rows and brier are null if a check missed. */
export function readStage19b({ runText, circuitText, record }) {
    const fetch = T.fetchCheck({ circuitText, record }), lines = ["STAGE 19b: Shiu et al.'s model on the male's wiring, beside hers (31.3)"];
    let run = null; try { run = JSON.parse(runText); } catch { run = null; }
    const ck = fetch.held && run ? T.runCheck({ run, file: fetch.file, record, circuitSha: Ear.sha256(circuitText) }) : { held: false, checks: [{ name: fetch.held ? "the run file parses" : "19a's file is whole", held: false, detail: "" }] };
    for (const c of ck.checks) lines.push(`  ${c.held ? "holds" : "DOES NOT HOLD"}: ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    if (!ck.held) { lines.push("NOTHING IS READ: a check does not hold."); return { lines, held: false, rows: null, brier: null }; }
    const rows = T.rowsB(run), brier = T.brierOf("19b", rows), arms = T.armsOf(run);
    for (const [row, came, words] of T.readingsB(run, rows)) lines.push(`${row} (forecast ${T.TASTE.forecasts[row]}): ${word(came)}: ${words}`);
    lines.push(`BRIER ${brier.brier.toFixed(4)} over ${brier.n} (${brier.terms.map((t) => `${t.row} ${t.term.toFixed(4)}`).join(", ")})${brier.skipped.length ? `; NOT WEIGHED: ${brier.skipped.join(", ")}` : ""}`);
    lines.push(saysOf(rows), `EVERY ARM (one of his synapses weighs ${(1 / run.k).toFixed(4)} of hers; rates in Hz):`);
    run.arms.forEach((a, i) => { const x = arms[T.armKey(T.ARMS[i])];
        lines.push(`  ${T.armKey(a)} [${a.cells.driven} driven${a.cells.silenced ? `, ${a.cells.silenced} silenced` : ""}, ${a.hz} Hz, weight ×${a.weight.toFixed(3)}, ${x.trials} trials]: MN9 ${x.rate.toFixed(1)} (L ${x.left.toFixed(1)}, R ${x.right.toFixed(1)}; trials ${x.least.toFixed(1)} to ${x.most.toFixed(1)}); `
            + `${Math.round(x.spikes).toLocaleString("en-US")} spikes a trial from ${Math.round(x.fired).toLocaleString("en-US")} cells`); });
    lines.push(`THE RUN: ${run.seconds.toFixed(0)} s on ${run.workers} workers of ${run.cores} cores, load ${run.load.before[0].toFixed(2)} before and ${run.load.after[0].toFixed(2)} after, node ${run.node}, ${run.at}`);
    return { lines, held: true, rows, brier };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const [run = path.join(ENG, T.TASTE.files.run), circuit = path.join(ENG, T.TASTE.files.circuit), record = path.join(ENG, T.TASTE.files.fetch)] = process.argv.slice(2);
    const out = readStage19b({ runText: fs.readFileSync(run, "utf8"), circuitText: fs.readFileSync(circuit, "utf8"), record: JSON.parse(fs.readFileSync(record, "utf8")) });
    console.log(out.lines.join("\n")); process.exit(out.held ? 0 : 1);
}
