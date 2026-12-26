#!/usr/bin/env node
// WebGLEngine/tools/flyDayStage19aAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTaste-selfcheck.mjs (on made-up files).
// THE ONE READER OF STAGE 19a (brain/FLY_DAY_DEMO_WIP.md 31.3 to 31.5): the male's taste cells, the worth of his synapse, and which way the wiring points. Run once, after the fetch's two files are committed.
//   node tools/flyDayStage19aAgg.mjs [vendor/male-cns/taste-circuit.json] [brain/flyDay-stage19.fetch.json]
// FETCH first: if it misses, nothing else is read and the score is over FETCH alone. Then NAMED, SCALE, PATH-SUGAR and PATH-BITTER as registered, the Brier score over what was weighed, and what 31.2 only reports.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "../brain/flyTaste.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), R = T.TASTE.rules;
const f = (v, d = 1) => (v === null || v === undefined ? "none" : v.toFixed(d)), signed = (v, d = 2) => `${v > 0 ? "+" : ""}${v.toFixed(d)}`, tallied = (o) => Object.entries(o || {}).map(([k, v]) => `${k} ${v}`).join(", ") || "none";
export const word = (came) => (came === null ? "NOT WEIGHED" : came ? "CAME" : "MISSED");

/** The two animals' taste types side by side, and everything else 31.2 has 19a report; none of it is a row. */
export function reportedLines(file) {
    const his = T.typesOf(file), S = file.scale, r = S.reported, q = (m) => (m.k === null ? "no type" : `${f(m.k, 3)} over ${m.types} types (quartiles ${f(m.quartiles[0], 3)} to ${f(m.quartiles[1], 3)})`), out = ["REPORTED, never a row:"];
    out.push(`  his brain: ${file.graph.brain.bodies} bodies, ${file.graph.brain.edges} edges, ${file.graph.brain.synapses} synapses (his whole nervous system: ${file.graph.bodies}, ${file.graph.edges}, ${file.graph.synapses}; ${file.graph.noTransmitter} bodies without a transmitter); hers: ${file.hers.neurons}, ${file.hers.edges}, ${file.hers.synapses}`);
    for (const t of R.taste) {
        for (const [who, x, m] of [["his ", his[t], file.measures[t]], ["hers", file.hers.types[t], file.hers.measures[t]]]) {
            out.push(`  ${t} ${who}: L ${x.sides.L}, R ${x.sides.R}, no side ${x.sides.none}; ${x.blank} with no output; ${f(x.out)} synapses out a cell; two-step onto the relay ${signed(m.RELAY.d2)} (${signed(m.RELAY.e)} and ${signed(m.RELAY.i)} through ${m.RELAY.via} cells), onto MN9 ${signed(m.MN9.d2)}; `
                + `${tallied(x.nt)}; class ${tallied(x.class)}; subclass ${tallied(x.subclass)}${x.receptorType ? `; receptor ${tallied(x.receptorType)}` : ""}`);
        }
    }
    out.push(`  the relay was found by ${file.relayBy} (${file.relayType}); it gives ${file.relayShare === null ? "none" : `${f(100 * file.relayShare)}%`} of his MN9's input, ${f(100 * file.hers.relayShare)}% of hers`);
    out.push(`  the central types that excite MN9 most, his: ${file.ontoMn9.map(([t, s, c]) => `${t} ${s} (${c})`).join(", ") || "none"}`, `  and hers: ${file.hers.ontoMn9.map(([t, s, c]) => `${t} ${s} (${c})`).join(", ") || "none"}`);
    out.push(`  the scale over every class: ${q(r.allClasses)}; over the types beside the sugar and bitter cells: ${q(r.besideTaste)}; ${S.herTypes} of her types could have counted (${S.herJoined} joined names left out)`);
    out.push(`  right over left, by the same rule: his ${q(r.hisRightOverLeft)}, hers ${q(r.herRightOverLeft)}`);
    out.push(`  clashes: ${file.clashes.length}${file.clashes.map((c) => `; ${c.bodyId} ${c.type} / ${c.flywireType} (${c.superclass})`).join("")}`);
    out.push(`  named, but left out: ${file.leftOut.length}${file.leftOut.map((c) => `; ${c.bodyId} ${c.is} (${c.superclass}): ${c.why}`).join("")}`);
    out.push("  what the release calls its taste cells, MN9 and the relay (type / flywireType, superclass, class, subclass, receptor: left, right, no side):");
    for (const n of file.names) out.push(`    ${n.type} / ${n.flywireType}, ${n.superclass}, ${n.class}, ${n.subclass}, ${n.receptorType}: ${n.L}, ${n.R}, ${n.none}`);
    return out;
}

/** The read: { lines, fetch, rows, brier }. rows is null if FETCH missed. */
export function readStage19a({ circuitText, record }) {
    const fetch = T.fetchCheck({ circuitText, record }), lines = ["STAGE 19a: the male's taste cells, the worth of his synapse, and which way the wiring points (31.3)"];
    for (const c of fetch.checks) if (!c.held) lines.push(`  a check of FETCH does not hold: ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    lines.push(`FETCH (integrity, forecast ${T.TASTE.forecasts.FETCH}): ${fetch.held ? `CAME (${fetch.checks.length} checks)` : "MISSED: nothing else is read"}`);
    const rows = fetch.held ? T.rowsA(fetch.file) : null, brier = T.brierOf("19a", rows, { fetchHeld: fetch.held });
    if (rows) for (const [row, came, words] of T.readingsA(fetch.file, rows)) lines.push(`${row} (forecast ${T.TASTE.forecasts[row]}): ${word(came)}: ${words}`);
    lines.push(`BRIER ${brier.brier.toFixed(4)} over ${brier.n} (${brier.terms.map((t) => `${t.row} ${t.term.toFixed(4)}`).join(", ")})${brier.skipped.length ? `; NOT WEIGHED: ${brier.skipped.join(", ")}` : ""}`);
    if (rows) {
        lines.push(rows.NAMED && fetch.file.scale.k !== null ? "NEXT: 19b runs, with no further choice to make (31.5)." : "NEXT: 19b WAITS for an amendment that settles only what is missing (31.2): no run is made.");
        lines.push(...reportedLines(fetch.file));
    }
    return { lines, fetch, rows, brier };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const [circuit = path.join(ENG, T.TASTE.files.circuit), record = path.join(ENG, T.TASTE.files.fetch)] = process.argv.slice(2);
    const out = readStage19a({ circuitText: fs.readFileSync(circuit, "utf8"), record: JSON.parse(fs.readFileSync(record, "utf8")) });
    console.log(out.lines.join("\n")); process.exit(out.fetch.held ? 0 : 1);
}
