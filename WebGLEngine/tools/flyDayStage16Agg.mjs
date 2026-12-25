// WebGLEngine/tools/flyDayStage16Agg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyGfJump-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 29.
//
//   node tools/flyDayStage16Agg.mjs <outputs json> <fetch record json>
//
// THE ONE READER OF STAGE 16 (29.3), committed before the outputs are fetched. The outputs are tools/maleCnsGfOutputsExtract.py's (vendor/male-cns/gf-outputs.json), the record
// tools/flyGfJumpFetch.mjs's (brain/flyDay-stage16.fetch.json). 12a's circuit and 12a″'s gf-two-step.json are read from their places (brain/flyGfJump.JUMP.files), for the overlap only.
//   * FETCH (integrity) first: brain/flyGfJump.fetchCheck. If it misses, nothing is read, and the Brier score is FETCH's term alone.
//   * The five predicted rows: NAMED, TTM, PSI, DLM-2 and SPREAD (brain/flyGfJump.rowsOf). A row that needs a group the release does not name is NOT WEIGHED, as 21.8 did when FETCH missed.
//   * Then what 29.3's rules say (inferences, not verdicts), the Brier score of 29.4's forecasts over the rows that could be weighed, and what 29.3 reports. No verdict, no claim.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Jump from "../brain/flyGfJump.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = Jump.JUMP;
const f3 = (x) => (x === null || !Number.isFinite(x) ? "none" : x.toFixed(3)), pc = (x) => (x === null || !Number.isFinite(x) ? "none" : `${(100 * x).toFixed(1)}%`);
const came = (x) => (x === null ? "IS NOT WEIGHED" : x ? "CAME" : "DID NOT COME");
const share = (x, of) => (of > 0 ? pc(x / of) : "none");
const countsOf = (o) => Object.entries(o).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([k, c]) => `${k} ${c}`).join(" + ");

/** The one reading: { lines, rows, readings, measures, brier, fetch }. Pure: the files' contents are given. */
export function readStage16({ outputsText, record, circuitText, twoStepText, paths = {} }) {
    const lines = [`[flyDayStage16Agg] stage 16 (section ${W.registration.section}): ${paths.outputs ?? "the outputs"}, ${paths.record ?? "the record"}, ${paths.circuit ?? W.files.circuit},`
        + ` ${paths.twoStep ?? W.files.twoStep}`];
    const fetch = Jump.fetchCheck({ outputsText, record, circuitText, twoStepText });
    lines.push(`FETCH (integrity) ${fetch.held ? "HOLDS" : "MISSES"}`);
    for (const c of fetch.checks) lines.push(`  ${c.held ? "held  " : "MISSED"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    const brierLine = (b) => `BRIER over ${b.n} (${b.n === 1 ? "FETCH alone: it missed, and nothing is read" : `FETCH and ${b.n - 1} of the five rows`}): ${b.brier.toFixed(4)}`
        + ` (${b.terms.map((t) => `${t.row} ${t.forecast} -> ${t.held ? 1 : 0}`).join(", ")})${b.skipped.length ? `; NOT WEIGHED: ${b.skipped.join(", ")}` : ""}`;
    if (!fetch.held) {
        const brier = Jump.brierOf(false, null);
        lines.push("NOTHING IS READ (FETCH missed)", brierLine(brier));
        return { lines, rows: null, readings: null, measures: null, brier, fetch };
    }
    const file = JSON.parse(outputsText), circuit = JSON.parse(circuitText), twoStep = JSON.parse(twoStepText);
    const M = Jump.measuresOf(file, circuit, twoStep), rows = Jump.rowsOf(M), readings = Jump.readingsOf(rows);
    const R = W.gf.right, L = W.gf.left, B = W.bounds, n = M.counts;
    lines.push(`THE OUTPUTS: ${n.rows} rows out of the two Giant Fibers onto ${M.out.targets.both} targets (${n.unannotated} not in the annotations), ${M.out.both} synapses`
        + ` (${R} right: ${M.out[R]} onto ${M.out.targets[R]}; ${L} left: ${M.out[L]} onto ${M.out.targets[L]}); ${n.viaCells} via cells (${W.via}) with ${n.viaRows} rows onto ${n.viaTargets} targets`);
    const groupLine = (G) => `${W.labels[G]}: ${M.groups[G].named ? `${M.groups[G].cells.length} cells in ${M.groups[G].types.length} types -- ${M.groups[G].types.map((t) => `${t.type} (${t.cells} cells,`
        + ` ${t.synapses} synapses from the GF, ${countsOf(t.sides)})`).join("; ")}` : "NOT NAMED (no target's type matches)"}`;
    for (const G of W.groups) lines.push(`  ${groupLine(G)}`);
    lines.push(`NAMED (predicted) ${came(rows.NAMED)}: the release names ${W.groups.filter((G) => M.groups[G].named).join(", ") || "none"} of the three`
        + `${W.groups.some((G) => !M.groups[G].named) ? `, and not ${W.groups.filter((G) => !M.groups[G].named).join(", ")}` : ""} (predicted: all three)`);
    lines.push(`TTM (predicted) ${came(rows.TTM)}: the Giant Fiber's own synapses onto TTM -- right (${R}) ${M.d1.TTM[R]}, left (${L}) ${M.d1.TTM[L]}, both ${M.d1.TTM.both}`
        + ` (predicted: at least ${B.ttmMin} from each)`);
    lines.push(`PSI (predicted) ${came(rows.PSI)}: the Giant Fiber's own synapses onto PSI -- right (${R}) ${M.d1.PSI[R]}, left (${L}) ${M.d1.PSI[L]}, both ${M.d1.PSI.both}`
        + ` (predicted: at least ${B.psiMin} from each)`);
    const d2 = M.d2.DLM, sgn = (s) => `E ${f3(s.E)}, I ${f3(s.I)}, O ${f3(s.O)}`;
    lines.push(`DLM-2 (predicted) ${came(rows["DLM-2"])}: onto DLM through ${W.via} D2 ${f3(d2.both)} (${sgn(d2.sign.both)}; right ${f3(d2[R])}, left ${f3(d2[L])}) against the direct D1 ${M.d1.DLM.both}`
        + ` (right ${M.d1.DLM[R]}, left ${M.d1.DLM[L]}) (predicted: the two-step sum is the greater)`);
    lines.push(`SPREAD (predicted) ${came(rows.SPREAD)}: the three groups' ${M.spread.cells} cells take ${M.spread.synapses} of the ${M.spread.of} output synapses (${pc(M.spread.share)})`
        + ` (predicted: less than ${pc(B.spreadMax)})`);
    lines.push("WHAT THE READ CAN SAY (29.3's rules, fixed before the fetch; inferences, not verdicts):");
    lines.push(readings.named ? "  NAMED came: this release names all three of the classic pathway's cells, so the rows below are read on the cells they mean"
        : `  NAMED did not come: this release does not name ${W.groups.filter((G) => !M.groups[G].named).join(" or ")} by 29.2's rule. That says only that: the cells may be there under other names,`
            + " and the types this read matched are listed above");
    lines.push(`  the first synapse: ${readings.firstSynapse === "BOTH" ? "TTM and PSI both came -- the classic first synapse is in this male's wiring as a chemical contact too, at the sizes above"
        : readings.firstSynapse === "TTM ONLY" ? "TTM came and PSI did not -- the jump muscle's motor neuron takes chemical synapses from the Giant Fiber here, PSI not at the registered size"
            : readings.firstSynapse === "PSI ONLY" ? "PSI came and TTM did not -- PSI takes chemical synapses from the Giant Fiber here, TTMn not at the registered size"
                : "neither TTM nor PSI came at the registered size"}. THIS SAYS NOTHING ABOUT THE ELECTRICAL SYNAPSE the classic account rests on: these tables count chemical synapses only`);
    lines.push(readings.throughPsi ? `  DLM-2 came: the wing downstroke muscles' motor neurons are reached through ${W.via} more than straight from the Giant Fiber, as the classic account has it`
        : rows["DLM-2"] === null ? "  DLM-2 is not weighed: a group it needs is not named" : "  DLM-2 did not come: the two-step sum through PSI is not greater than the direct synapses onto DLM");
    lines.push(readings.small ? "  SPREAD came: the jump's three cells are a small part of what the Giant Fiber's chemical synapses touch; the largest target types are reported below"
        : rows.SPREAD === null ? "  SPREAD is not weighed: a group it needs is not named" : "  SPREAD did not come: the three groups take at least half of the Giant Fibers' output synapses");
    lines.push("  there is no verdict and no claim: this is a wiring check, like 12a′ and 12a″");
    const brier = Jump.brierOf(true, rows);
    lines.push(brierLine(brier));
    lines.push("REPORTED (29.3; not rows):");
    lines.push(`  the ${W.top} largest target types (synapses; cells; sides; transmitters): ${M.topTypes.map((t) => `${t.type} ${t.synapses}; ${t.cells}; ${countsOf(t.sides)}; ${countsOf(t.nts)}`).join(" | ")}`);
    for (const G of W.groups) {
        const d1 = M.d1[G], d = M.d2[G];
        lines.push(`  ${G}: D1 right ${d1[R]}, left ${d1[L]}, both ${d1.both}; D2 through ${W.via} ${f3(d.both)} (right ${f3(d[R])}, left ${f3(d[L])}; by the via cell's sign: ${sgn(d.sign.both)})`);
    }
    lines.push(`  the via cells (${W.via}): ${M.via.length ? M.via.map((v) => `${v.bodyId} ${v.type} ${v.side} (${v.nt}): from the GF ${v.fromGf.both} (right ${v.fromGf[R]}, left ${v.fromGf[L]}),`
        + ` its own input ${v.input} (${pc(v.share)} of it), out ${v.synapses} synapses in ${v.rows} rows`).join(" | ") : "none"}`);
    lines.push(`  the via cells' ${W.top} largest targets (synapses; cells; groups): ${M.viaTop.length ? M.viaTop.map((t) => `${t.type} ${t.synapses}; ${t.cells}; ${t.groups.join("+") || "-"}`).join(" | ") : "none"}`);
    lines.push(`  the output by the target's predicted transmitter (synapses, share, cells): ${M.byNt.map((x) => `${x.nt} ${x.synapses} (${share(x.synapses, M.out.both)}), ${x.cells}`).join("; ")}`);
    lines.push(`  onto cells 12a's circuit holds: ${M.overlap.circuit} synapses (${share(M.overlap.circuit, M.out.both)}); onto cells that are also the GFs' own inputs (12a″'s file): ${M.overlap.twoStep}`
        + ` (${share(M.overlap.twoStep, M.out.both)})`);
    lines.push(`  targets whose type matches more than one group: ${n.manyGroups}; targets the annotations do not type: ${M.topTypes.filter((t) => t.type === "(untyped)").length ? "some (see the types above)" : "none in the largest types"}`);
    lines.push(`  the file: ${file.gfCount} GFs (${file.gfType}), ${file.rowCount} rows, ${file.targetCount} targets, ${file.viaCount} via cells, ${file.viaRowCount} via rows, of`
        + ` ${file.sources.weights.rows} rows read three times; fetched ${file.fetchedAt}`);
    return { lines, rows, readings, measures: M, brier, fetch };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [outputsPath, recordPath] = process.argv.slice(2);
    if (!outputsPath || !recordPath || process.argv.length !== 4) { console.error("usage: node tools/flyDayStage16Agg.mjs <outputs json> <fetch record json>"); process.exit(2); }
    const at = (p) => fs.readFileSync(path.join(ENG, p), "utf8");
    const r = readStage16({ outputsText: fs.readFileSync(outputsPath, "utf8"), record: JSON.parse(fs.readFileSync(recordPath, "utf8")), circuitText: at(W.files.circuit), twoStepText: at(W.files.twoStep),
        paths: { outputs: outputsPath, record: recordPath, circuit: W.files.circuit, twoStep: W.files.twoStep } });
    for (const l of r.lines) console.log(l);
}
