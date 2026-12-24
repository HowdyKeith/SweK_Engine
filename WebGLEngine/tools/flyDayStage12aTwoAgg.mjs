// WebGLEngine/tools/flyDayStage12aTwoAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyGfTwoStep-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 24.
//
//   node tools/flyDayStage12aTwoAgg.mjs <inputs json> <fetch record json>
//
// THE ONE READER OF STAGE 12a″ (24.3), committed before the inputs are fetched. The inputs are tools/maleCnsGfTwoStepExtract.py's (vendor/male-cns/gf-two-step.json), the record
// tools/flyGfTwoStepFetch.mjs's (brain/flyDay-stage12a-two.fetch.json). jo-outputs.json, 12a's circuit and giant-fiber-input-signs.json are read from their places (brain/flyGfTwoStep.TWO.files).
//   * FETCH (integrity) first: brain/flyGfTwoStep.fetchCheck. If it misses, nothing is read, and the Brier score is FETCH's term alone.
//   * The five predicted rows: TWO-A, A-INHIB, B-EXCITE, SONG-INHIB and OUTSIDE (brain/flyGfTwoStep.rowsOf); then what 24.3's rules say (inferences, not verdicts). No verdict, no claim.
//   * The Brier score of 24.4's forecasts, and what 24.3 reports.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Two from "../brain/flyGfTwoStep.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = Two.TWO;
const f3 = (x) => (x === null || !Number.isFinite(x) ? "none" : x.toFixed(3)), pc = (x) => (x === null || !Number.isFinite(x) ? "none" : `${(100 * x).toFixed(1)}%`);
const came = (x) => (x ? "CAME" : "DID NOT COME");
const share = (x, of) => (of > 0 ? pc(x / of) : "none");
const times = (x, of) => (of > 0 ? f3(x / of) : "none");
const NAME = { joA: "JO-A", joB: "JO-B", joOther: "the other JO" };

/** The one reading: { lines, rows, readings, measures, brier, fetch }. Pure: the five files' contents are given. */
export function readStage12aTwo({ inputsText, record, outputsText, circuitText, signsText, paths = {} }) {
    const lines = [`[flyDayStage12aTwoAgg] stage 12a″ (section ${W.registration.section}): ${paths.inputs ?? "the inputs"}, ${paths.record ?? "the record"}, ${paths.outputs ?? W.files.outputs},`
        + ` ${paths.circuit ?? W.files.circuit}, ${paths.signs ?? W.files.signs}`];
    const fetch = Two.fetchCheck({ inputsText, record, outputsText, circuitText, signsText });
    lines.push(`FETCH (integrity) ${fetch.held ? "HOLDS" : "MISSES"}`);
    for (const c of fetch.checks) lines.push(`  ${c.held ? "held  " : "MISSED"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    const brierLine = (b) => `BRIER over ${b.n} (${b.n === 1 ? "FETCH alone: it missed, and nothing is read" : "FETCH and the five rows"}): ${b.score.toFixed(4)} (${b.terms.map((t) => `${t.row} ${t.p} -> ${t.o}`).join(", ")})`;
    if (!fetch.held) {
        const brier = Two.brierOf(false, null);
        lines.push("NOTHING IS READ (FETCH missed)", brierLine(brier));
        return { lines, rows: null, readings: null, measures: null, brier, fetch };
    }
    const inputs = JSON.parse(inputsText), M = Two.measuresOf(inputs, JSON.parse(outputsText), JSON.parse(circuitText)), rows = Two.rowsOf(M), readings = Two.readingsOf(rows);
    const R = W.gf.right, L = W.gf.left, B = W.bounds, a = M.drive.joA.both, b = M.drive.joB.both, la = M.drive.joA[L], lb = M.drive.joB[L], n = M.counts;
    const sign = (d) => `E2 ${f3(d.E2)}, I2 ${f3(d.I2)}, O2 ${f3(d.O2)}`;
    lines.push(`THE INPUTS: ${n.rows} rows onto the two GFs from ${n.inputs} inputs (${n.unannotated} not in the annotations), ${n.synapses.both} synapses (${R}: ${n.synapses[R]}, ${L}: ${n.synapses[L]});`
        + ` ${n.intermediates} of the inputs are not JO cells (the intermediates)`);
    lines.push(`TWO-A (predicted) ${came(rows["TWO-A"])}: JO-A's two-step drive onto the GF D2 ${f3(a.D2)} (${sign(a)}) against its direct drive D1 ${a.D1}: ${times(a.D2, a.D1)} times`
        + ` (predicted: at least ${B.twoA} times)`);
    lines.push(`A-INHIB (predicted) ${came(rows["A-INHIB"])}: JO-A's I2 ${f3(a.I2)} against its E2 ${f3(a.E2)} (O2 ${f3(a.O2)}) (predicted: I2 greater than E2)`);
    lines.push(`B-EXCITE (predicted) ${came(rows["B-EXCITE"])}: JO-B's D1 ${b.D1} + E2 ${f3(b.E2)} = ${f3(b.D1 + b.E2)} against its I2 ${f3(b.I2)} (O2 ${f3(b.O2)}) (predicted: D1 + E2 greater than I2)`);
    const songI = la.I2 + lb.I2, songD = la.D1 + lb.D1, songC = M.through.joA.gf[L].I2 + M.through.joB.gf[L].I2;
    lines.push(`SONG-INHIB (predicted) ${came(rows["SONG-INHIB"])}: JO-A and JO-B onto the left GF (${L}): I2 ${f3(songI)} (JO-A ${f3(la.I2)}, JO-B ${f3(lb.I2)}) against their D1 ${songD} (JO-A ${la.D1},`
        + ` JO-B ${lb.D1}): ${times(songI, songD)} of it; through 12a's circuit cells ${f3(songC)} of that I2 (${share(songC, songI)}) (predicted: I2 at least a quarter of D1, ${f3(songD / B.songInhib)})`);
    const ao = M.outside.joA.both;
    lines.push(`OUTSIDE (predicted) ${came(rows.OUTSIDE)}: JO-A's D2 through cells not in 12a's circuit ${f3(ao)} of its D2 ${f3(a.D2)} (${share(ao, a.D2)}); through the circuit's cells ${f3(M.through.joA.both)}`
        + ` (${share(M.through.joA.both, a.D2)}) (predicted: at least half)`);
    lines.push("WHAT THE READ CAN SAY (24.3's rules, fixed before the fetch; inferences, not verdicts):");
    lines.push(readings.twoA === "STRONG" ? "  TWO-A came: JO-A reaches the GF far more in two steps than in one"
        : "  TWO-A did not come: JO-A has no strong route to the GF in two steps either");
    lines.push(readings.inhibitory ? "  A-INHIB came with TWO-A: JO-A's two-step route to the GF runs mostly through inhibitory cells (GABA and glutamate are read as inhibitory by inference). As the wiring stands,"
        + " JO-A would hold the escape neuron back in this male, not drive it. This read cannot say which of 23.8's readings 1 and 2 that fits"
        : !rows["TWO-A"] ? `  the route's sign is not read: 24.3 reads A-INHIB only with TWO-A, which did not come (A-INHIB ${came(rows["A-INHIB"]).toLowerCase()})`
            : "  A-INHIB did not come: JO-A's two-step route to the GF does not run mostly through inhibitory cells (its I2 is not greater than its E2)");
    lines.push(readings.bExcite ? "  B-EXCITE came: JO-B's drive onto the GF is mostly excitatory, with its direct synapses (21.11) at its core"
        : "  B-EXCITE did not come: JO-B's inhibitory two-step drive onto the GF is at least its direct and excitatory drive together");
    lines.push(readings.songInhib ? `  SONG-INHIB came: the song's two subgroups drive the left GF's inhibitory inputs at least a quarter as strongly as they drive the GF directly. 12b's SAFE row is then to be read`
        + ` with it: the inhibition 22.3 names as a candidate is in the wiring, at that size. 12a's circuit cells hold ${f3(songC)} of it (${share(songC, songI)})`
        : `  SONG-INHIB did not come: the song's two subgroups drive the left GF's inhibitory inputs less than a quarter as strongly as they drive the GF directly (12a's circuit cells hold ${f3(songC)}`
            + ` of what there is, ${share(songC, songI)})`);
    lines.push(readings.outside ? `  OUTSIDE came: most of JO-A's two-step route lies outside 12a's circuit, and so outside 12b's model${a.D2 > 0 ? "" : " (JO-A has no two-step route: the row holds with nothing on either side)"}`
        : "  OUTSIDE did not come: more than half of JO-A's two-step route passes through 12a's circuit cells, which 12b's model holds");
    lines.push("  there is no verdict and no claim");
    const brier = Two.brierOf(true, rows);
    lines.push(brierLine(brier));
    lines.push("REPORTED (24.3; not rows):");
    for (const S of Two.GROUPS) lines.push(`  ${NAME[S]}: ${[...M.gfs, "both"].map((g) => { const d = M.drive[S][g]; return `onto ${g === "both" ? "the GF (both)" : g} D1 ${d.D1}, ${sign(d)}, D2 ${f3(d.D2)}`; }).join("; ")}`);
    const ntsOf = (o) => Object.entries(o).map(([k, c]) => `${k} ${c}`).join(" + ");
    for (const S of ["joA", "joB"]) lines.push(`  ${NAME[S]}'s ${W.top} largest intermediate types by their terms onto the GF (term; transmitters of the cells it reaches; cells; synapses from ${NAME[S]}; their input;`
        + ` onto ${R}, ${L}): ${M.inter[S].length ? M.inter[S].map((x) => `${x.type} ${f3(x.term)}; ${ntsOf(x.nts)}; ${x.cells}; ${x.from}; ${x.input}; ${x.onto[R]}, ${x.onto[L]}`).join(" | ") : "none"}`);
    for (const S of ["joA", "joB"]) lines.push(`  each ${NAME[S]} type's D2 onto the GF by sign: ${M.byType.filter((x) => x.group === S).map((x) => `${x.type} ${sign(x)}, D2 ${f3(x.E2 + x.I2 + x.O2)}`).join("; ") || "none"}`);
    for (const g of M.gfs) { const t = M.byNt[g], all = Object.values(t).reduce((s, x) => s + x.synapses, 0); lines.push(`  the GF ${g}'s inputs by transmitter (synapses, share, cells): ${Object.entries(t).map(([k, x]) => `${k} ${x.synapses} (${share(x.synapses, all)}), ${x.cells}`).join("; ")}`); }
    for (const S of Two.GROUPS) {
        const t = M.through[S], d = M.drive[S].both, cs = t.cells.filter((c) => c.term > 0);
        lines.push(`  ${NAME[S]}'s D2 through 12a's circuit cells: ${f3(t.both)} of ${f3(d.D2)} (${share(t.both, d.D2)}); onto ${L} I2 ${f3(t.gf[L].I2)}, onto ${R} I2 ${f3(t.gf[R].I2)}; through ${cs.length ? cs.map((c) => `${c.bodyId} ${c.type} (${c.nt}) ${f3(c.term)}`).join(", ") : "none"}`);
    }
    lines.push(`  the file: ${inputs.gfCount} GFs (${inputs.gfType}), ${inputs.rowCount} rows, ${inputs.inputCount} inputs (${inputs.unannotated} not in the annotations), of ${inputs.sources.weights.rows} rows read twice; fetched ${inputs.fetchedAt}`);
    return { lines, rows, readings, measures: M, brier, fetch };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [inputsPath, recordPath] = process.argv.slice(2);
    if (!inputsPath || !recordPath || process.argv.length !== 4) { console.error("usage: node tools/flyDayStage12aTwoAgg.mjs <inputs json> <fetch record json>"); process.exit(2); }
    const at = (p) => fs.readFileSync(path.join(ENG, p), "utf8");
    const r = readStage12aTwo({ inputsText: fs.readFileSync(inputsPath, "utf8"), record: JSON.parse(fs.readFileSync(recordPath, "utf8")), outputsText: at(W.files.outputs), circuitText: at(W.files.circuit),
        signsText: at(W.files.signs), paths: { inputs: inputsPath, record: recordPath, outputs: W.files.outputs, circuit: W.files.circuit, signs: W.files.signs } });
    for (const l of r.lines) console.log(l);
}
