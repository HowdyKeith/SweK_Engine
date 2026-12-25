// WebGLEngine/tools/flyDayStage17Agg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyWindAnt-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 30.
//
//   node tools/flyDayStage17Agg.mjs <outputs json> <fetch record json>
//
// THE ONE READER OF STAGE 17a (30.3), committed before the outputs are fetched. The outputs are tools/maleCnsWindExtract.py's (vendor/male-cns/wind-outputs.json), the record
// tools/flyWindAntFetch.mjs's (brain/flyDay-stage17.fetch.json). 12a's circuit is read from its place (brain/flyWindAnt.WIND.files) for FETCH's cross-check only.
//   * FETCH (integrity) first: brain/flyWindAnt.fetchCheck. If it misses, nothing is read, and the Brier score is FETCH's term alone (29.8's rule, kept).
//   * 17a's four rows: NAMED, SIDES, WIND-2 and SPLIT (brain/flyWindAnt.rowsOf). A row that needs a group the release does not name is NOT WEIGHED.
//   * Then what 30.3's rules say (inferences, not verdicts), the Brier score of 30.4's forecasts over the rows that could be weighed, and what 30.2 reports -- the reported groups PFL3, hDeltaC, hDeltaK
//     and WPN among them, which 30.7's reading of the papers puts at the walking command where 30.2 fixed DNa02. 17b's rows (ESTIMATE, FINDS) are not read here. No verdict, no claim.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Wind from "../brain/flyWindAnt.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = Wind.WIND;
const f3 = (x) => (x === null || !Number.isFinite(x) ? "none" : x.toFixed(3)), pc = (x) => (x === null || !Number.isFinite(x) ? "none" : `${(100 * x).toFixed(1)}%`);
const came = (x) => (x === null ? "IS NOT WEIGHED" : x ? "CAME" : "DID NOT COME");
const sides = (s) => ["L", "R", "M", "none"].filter((k) => s[k]).map((k) => `${k} ${s[k]}`).join(" + ") || "none";

/** The one reading: { lines, rows, measures, brier, fetch }. Pure: the files' contents are given. */
export function readStage17({ outputsText, record, circuitText, paths = {} }) {
    const lines = [`[flyDayStage17Agg] stage 17a (section ${W.registration.section}): ${paths.outputs ?? "the outputs"}, ${paths.record ?? "the record"}, ${paths.circuit ?? W.files.circuit}`];
    const fetch = Wind.fetchCheck({ outputsText, record, circuitText });
    lines.push(`FETCH (integrity) ${fetch.held ? "HOLDS" : "MISSES"}`);
    for (const c of fetch.checks) lines.push(`  ${c.held ? "held  " : "MISSED"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    const brierLine = (b) => `BRIER over ${b.n} (${b.n === 1 ? "FETCH alone: it missed, and nothing is read" : `FETCH and ${b.n - 1} of 17a's four rows`}): ${b.brier.toFixed(4)}`
        + ` (${b.terms.map((t) => `${t.row} ${t.forecast} -> ${t.held ? 1 : 0}`).join(", ")})${b.skipped.length ? `; NOT WEIGHED: ${b.skipped.join(", ")}` : ""}`;
    if (!fetch.held) {
        const brier = Wind.brierOf(false, null);
        lines.push("NOTHING IS READ (FETCH missed)", brierLine(brier));
        return { lines, rows: null, measures: null, brier, fetch };
    }
    const file = JSON.parse(outputsText);
    const M = Wind.measuresOf(file), rows = Wind.rowsOf(M), readings = Wind.readingsOf(M, rows);
    const w = M.groups.WIND, h = M.groups.HEAR;
    lines.push(`THE CELLS: ${w.cells} wind cells (${W.keys.WIND.join(", ")}: ${sides(w.sides)}), ${h.cells} hearing cells (${W.keys.HEAR.join(", ")}: ${sides(h.sides)}), ${M.both} in both;`
        + ` they reach ${M.middles} cells; the target ${W.target} has ${M.target.cells} cells (${M.target.list.map((t) => `${t.bodyId} ${t.side}`).join(", ") || "none"})`);
    for (const [row, held, why] of readings) lines.push(`${row} (predicted) ${came(held)}: ${why}`);
    lines.push("WHAT THE READ CAN SAY (30.3's rules, fixed before the fetch; inferences, not verdicts):");
    lines.push(rows.NAMED ? `  NAMED came: this release names wind cells of the ear on both sides by 30.2's rule, so the rows below are read on the cells they mean`
        : `  NAMED did not come: this release does not name ${W.keys.WIND.join(" or ")} on both sides by 30.2's rule. That says only that: the cells may be there under other names, and every JO type`
            + " the annotations do hold is reported below");
    lines.push(rows["WIND-2"] === null ? `  WIND-2 is not weighed: a group it needs is not named`
        : rows["WIND-2"] ? `  WIND-2 came: what the wind cells reach gets to ${W.target} through other cells more than the wind cells reach it themselves, as a sensory-to-descending path should`
            : `  WIND-2 did not come: the two-step sum onto ${W.target} is not greater than the direct one (which may be because neither is anything: both numbers are above)`);
    lines.push(rows.SPLIT === null ? "  SPLIT is not weighed: a group it needs is not named"
        : rows.SPLIT ? "  SPLIT came: the wind cells and the hearing cells are different cells, and the wind ones are no further from the turn than the hearing ones"
            : `  SPLIT did not come: either a cell is in both groups (${M.both}) or hearing's two-step sum is the larger`);
    lines.push(`  THE TARGET IS THIS TREE'S CHOICE: 30.2 fixed ${W.target}, the cell stage 4a already turns the fly with. 30.7's papers put PFL3 at the walking command instead; PFL3 is reported below,`
        + " and the row stands as registered");
    lines.push("  these tables count CHEMICAL synapses only (29.2's caution, again), and a name match is not a function: nothing here says what a cell answers to");
    lines.push("  there is no verdict and no claim: this is a wiring check, like 12a′, 12a″ and 16");
    const brier = Wind.brierOf(true, rows);
    lines.push(brierLine(brier));
    lines.push("REPORTED (30.2; not rows):");
    lines.push(`  every JO type in the annotations (cells; sides): ${M.joTypes.length ? M.joTypes.map((j) => `${j.type} ${j.cells}; ${sides(j.sides)}`).join(" | ") : "none"}`);
    for (const G of W.groups) {
        const g = M.groups[G], t = g.onto.TARGET;
        lines.push(`  ${G} onto ${W.target}: D1 ${f3(t.d1.both)} (L ${f3(t.d1.L)}, R ${f3(t.d1.R)}); D2 ${f3(t.d2.both)} (L ${f3(t.d2.L)}, R ${f3(t.d2.R)}) through ${t.carriers} cells`
            + ` (by the middle cell's sign: E ${f3(t.signs.E)}, I ${f3(t.signs.I)}, O ${f3(t.signs.O)})`);
    }
    for (const r of M.reported) {
        const t = M.groups.WIND.onto[r.key], u = M.groups.HEAR.onto[r.key], from = W.reportedRegistered.includes(r.key) ? "30.2" : "added after 30.7";
        lines.push(`  ${r.key} (${from}; ${r.named ? `${r.cells} cells` : "NOT NAMED"}): wind D1 ${f3(t ? t.d1.both : null)}, D2 ${f3(t ? t.d2.both : null)};`
            + ` hearing D1 ${f3(u ? u.d1.both : null)}, D2 ${f3(u ? u.d2.both : null)}`);
    }
    lines.push(`  ${W.reportedAdded.join(" and ")} ${W.reportedAdded.length === 1 ? "is" : "are"} not 30.2's: ${W.reportedAddedWhy}`);
    lines.push(`  the ${W.top} cells that take the most from the wind cells (type, side, from the wind, its own input, sign, onto the target): ${M.topMiddles.length
        ? M.topMiddles.map((x) => `${x.bodyId} ${x.type} ${x.side} ${x.fromWind}/${x.input} ${x.sign} → ${x.onto}`).join(" | ") : "none"}`);
    lines.push(`  the ${W.top} largest types among them (synapses from the wind cells; cells): ${M.topTypes.length ? M.topTypes.map((t) => `${t.type} ${t.synapses}; ${t.cells}`).join(" | ") : "none"}`);
    lines.push(`  the target's own largest input types: ${M.target.list.map((t) => `${t.bodyId}: ${(t.topInputTypes || []).slice(0, 10).map(([ty, v]) => `${ty} ${v}`).join(", ") || "none"}`).join(" | ") || "none"}`);
    lines.push(`  the file: ${file.counts.wind} wind cells, ${file.counts.hear} hearing, ${file.counts.both} in both, ${file.counts.middles} reached, ${file.counts.target} target cells, of`
        + ` ${file.counts.rowsRead} rows read twice; fetched ${file.fetchedAt}`);
    return { lines, rows, measures: M, brier, fetch };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [outputsPath, recordPath] = process.argv.slice(2);
    if (!outputsPath || !recordPath || process.argv.length !== 4) { console.error("usage: node tools/flyDayStage17Agg.mjs <outputs json> <fetch record json>"); process.exit(2); }
    const r = readStage17({ outputsText: fs.readFileSync(outputsPath, "utf8"), record: JSON.parse(fs.readFileSync(recordPath, "utf8")), circuitText: fs.readFileSync(path.join(ENG, W.files.circuit), "utf8"),
        paths: { outputs: outputsPath, record: recordPath, circuit: W.files.circuit } });
    for (const l of r.lines) console.log(l);
}
