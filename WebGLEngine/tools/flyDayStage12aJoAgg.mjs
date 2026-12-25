// WebGLEngine/tools/flyDayStage12aJoAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyJoOut-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 23.
//
//   node tools/flyDayStage12aJoAgg.mjs <outputs json> <fetch record json>
//
// THE ONE READER OF STAGE 12a' (23.3), committed before the outputs are fetched. The outputs are tools/maleCnsJoOutExtract.py's (vendor/male-cns/jo-outputs.json), the record
// tools/flyJoOutFetch.mjs's (brain/flyDay-stage12a-jo.fetch.json); 12a's circuit is read from its place (brain/flyJoOut.JOOUT.files.circuit), for FETCH's cross-check and the target classes.
//   * FETCH (integrity) first: brain/flyJoOut.fetchCheck. If it misses, nothing is read, and the Brier score is FETCH's term alone.
//   * The five predicted rows: FEW, NT-FEW, TYPED, TOP-JO and B-TYPE (brain/flyJoOut.rowsOf); then what 23.3's rules say of the three readings (inferences, not verdicts). No verdict, no claim.
//   * The Brier score of 23.4's forecasts, and what 23.3 reports.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Jo from "../brain/flyJoOut.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const J = Jo.JOOUT;
const f3 = (x) => (x === null || !Number.isFinite(x) ? "none" : x.toFixed(3)), pc = (x) => (x === null || !Number.isFinite(x) ? "none" : `${(100 * x).toFixed(1)}%`);
const came = (x) => (x ? "CAME" : "DID NOT COME");
const per = (out, cells) => (cells > 0 ? f3(out / cells) : "none");
const share = (x, of) => (of > 0 ? pc(x / of) : "none");
const NAME = { joA: "JO-A", joB: "JO-B", joOther: "the other JO" }, CLASS = { jo: "JO", circuit: "the circuit", elsewhere: "elsewhere" };

/** The one reading: { lines, rows, readings, numbers, brier, fetch }. Pure: the three files' contents are given. */
export function readStage12aJo({ outputsText, record, circuitText, paths = {} }) {
    const lines = [`[flyDayStage12aJoAgg] stage 12a′ (section ${J.registration.section}): ${paths.outputs ?? "the outputs"}, ${paths.record ?? "the record"}, ${paths.circuit ?? J.files.circuit}`];
    const fetch = Jo.fetchCheck({ outputsText, record, circuitText });
    lines.push(`FETCH (integrity) ${fetch.held ? "HOLDS" : "MISSES"}`);
    for (const c of fetch.checks) lines.push(`  ${c.held ? "held  " : "MISSED"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    const brierLine = (b) => `BRIER over ${b.n} (${b.n === 1 ? "FETCH alone: it missed, and nothing is read" : "FETCH and the five rows"}): ${b.score.toFixed(4)} (${b.terms.map((t) => `${t.row} ${t.p} -> ${t.o}`).join(", ")})`;
    if (!fetch.held) {
        const brier = Jo.brierOf(false, null);
        lines.push("NOTHING IS READ (FETCH missed)", brierLine(brier));
        return { lines, rows: null, readings: null, numbers: null, brier, fetch };
    }
    const outputs = JSON.parse(outputsText), circuit = JSON.parse(circuitText), N = Jo.numbersOf(outputs, circuit), rows = Jo.rowsOf(N), readings = Jo.readingsOf(rows), c = N.cells, s = N.bySide;
    const sides = (g) => `L ${s[g].L.cells}, R ${s[g].R.cells}${s[g].none.cells ? `, none ${s[g].none.cells}` : ""}`;
    lines.push(`THE CELLS: JO-A ${c.joA} (${sides("joA")}), JO-B ${c.joB} (${sides("joB")}), the other JO ${c.joOther} (${sides("joOther")}); ${N.edges} edges out of them onto ${N.targets} targets`
        + ` (${N.unannotated} not in the annotations)`);
    const o = N.out, none = N.ntA.none || { cells: 0, out: 0 }, ach = N.ntA.acetylcholine || { cells: 0, out: 0 }, u = N.typedA.unclear, t = N.typedA.typed, k = N.byClass.joA, kA = k.jo + k.circuit + k.elsewhere;
    lines.push(`FEW (predicted) ${came(rows.FEW)}: JO-A's output per cell ${per(o.joA, c.joA)} (${o.joA} synapses, ${c.joA} cells) against JO-B's ${per(o.joB, c.joB)} (${o.joB}, ${c.joB})`
        + ` (predicted: at most half of JO-B's)`);
    lines.push(`NT-FEW (predicted) ${came(rows["NT-FEW"])}: JO-A's cells with no predicted transmitter ${per(none.out, none.cells)} a cell (${none.out}, ${none.cells} cells) against those predicted`
        + ` acetylcholine ${per(ach.out, ach.cells)} (${ach.out}, ${ach.cells}) (predicted: at most half)`);
    lines.push(`TYPED (predicted) ${came(rows.TYPED)}: ${J.unclearA} ${per(u.out, u.cells)} a cell (${u.out}, ${u.cells} cells) against the typed JO-A cells' ${per(t.out, t.cells)} (${t.out}, ${t.cells})`
        + ` (predicted: at most half)`);
    lines.push(`TOP-JO (predicted) ${came(rows["TOP-JO"])}: JO-A's output onto JO ${k.jo} (${share(k.jo, kA)}), the circuit ${k.circuit} (${share(k.circuit, kA)}), elsewhere ${k.elsewhere}`
        + ` (${share(k.elsewhere, kA)}) (predicted: JO the largest of the three)`);
    const bt = N.gf.bTypes;
    lines.push(`B-TYPE (predicted) ${came(rows["B-TYPE"])}: JO-B onto the GF (both DNp01s) ${N.gf.bTotal}; the largest type ${bt.length ? `${bt[0].type} ${bt[0].synapses} (${share(bt[0].synapses, N.gf.bTotal)})` : "none"}`
        + `; by type ${bt.length ? bt.map((x) => `${x.type} ${x.synapses}`).join(", ") : "none"} (predicted: one type gives at least half)`);
    lines.push("WHAT THE READ CAN SAY (23.3's rules, fixed before the fetch; inferences, not verdicts):");
    lines.push(`  reading 3 (JO-A under-built or under-typed in the release) ${readings.three} (FEW ${came(rows.FEW).toLowerCase()})`);
    lines.push(readings.oneTwo === "GAIN" ? "  readings 1 and 2 (the male wired unlike the female; the release's JO-A and JO-B not Kim's A and B) GAIN: JO-A makes its synapses, and the targets say where; this read cannot tell the two apart"
        : "  readings 1 and 2: FEW came, so this read does not say where JO-A's synapses go instead");
    lines.push(readings.nt ? "  NT-FEW came: the missing transmitter predictions go with missing synapses (under-built cells make no presynapses to predict from: an inference)"
        : "  NT-FEW did not come: the cells with no predicted transmitter do not make so few synapses a cell");
    lines.push(readings.bType ? "  B-TYPE came: most of JO-B's input to the GF is one type's, which could be cells Kim would call JO-A: a hint toward reading 2, not a test of it"
        : "  B-TYPE did not come: no one JO-B type gives half of JO-B's input to the GF, so no such hint");
    lines.push("  there is no verdict and no claim");
    const brier = Jo.brierOf(true, rows);
    lines.push(brierLine(brier));
    lines.push("REPORTED (23.3; not rows):");
    lines.push(`  output per cell, pooled and by side: ${Jo.GROUPS.map((g) => `${NAME[g]} ${per(o[g], c[g])} (L ${per(s[g].L.out, s[g].L.cells)} over ${s[g].L.cells} cells, R ${per(s[g].R.out, s[g].R.cells)} over ${s[g].R.cells}`
        + `${s[g].none.cells ? `, none ${per(s[g].none.out, s[g].none.cells)} over ${s[g].none.cells}` : ""})`).join("; ")}`);
    for (const g of Jo.GROUPS) lines.push(`  each ${g === "joOther" ? "other JO" : NAME[g]} type's output per cell (cells): ${N.byType.filter((x) => x.group === g).map((x) => `${x.type} (${x.cells}) ${per(x.out, x.cells)}`).join(", ")}`);
    lines.push(`  cells with no output edge: ${Jo.GROUPS.map((g) => `${NAME[g]} ${N.zero[g]} of ${c[g]} (${share(N.zero[g], c[g])})`).join(", ")}`);
    for (const g of Jo.GROUPS) { const b = N.byClass[g], all = b.jo + b.circuit + b.elsewhere; lines.push(`  ${NAME[g]}'s output by class: ${Jo.CLASSES.map((x) => `${CLASS[x]} ${b[x]} (${share(b[x], all)})`).join(", ")}`); }
    lines.push(`  JO-A onto JO, by subgroup: JO-A ${N.aOntoJo.joA}, JO-B ${N.aOntoJo.joB}, the other JO ${N.aOntoJo.joOther}; by target type: ${N.aOntoJoType.length ? N.aOntoJoType.map((x) => `${x.type} ${x.synapses}`).join(", ") : "none"}`);
    for (const g of ["joA", "joB"]) lines.push(`  ${NAME[g]}'s ${J.top} largest target types (synapses, cells reached, share of its output): ${N.top[g].length ? N.top[g].map((x) => `${x.type} ${x.synapses}, ${x.cells}, ${share(x.synapses, o[g])}`).join("; ") : "none"}`);
    for (const gf of N.gf.ids) {
        const r = N.gf.rows.filter((x) => x.gf === gf), by = (g) => { const l = r.filter((x) => x.group === g); return l.length ? l.map((x) => `${x.type} ${x.synapses}`).join(", ") : "none"; };
        lines.push(`  onto the GF ${gf}, by type: JO-A: ${by("joA")}; JO-B: ${by("joB")}; the other JO: ${by("joOther")}`);
    }
    lines.push(`  JO-A by predicted transmitter (cells, output per cell): ${Object.entries(N.ntA).map(([v, x]) => `${v} ${x.cells}, ${per(x.out, x.cells)}`).join("; ")}`);
    lines.push(`  each JO-A type by predicted transmitter (cells, output per cell): ${N.ntAType.map((x) => `${x.type}: ${Object.entries(x.nt).filter(([, y]) => y.cells > 0).map(([v, y]) => `${v} ${y.cells}, ${per(y.out, y.cells)}`).join("; ")}`).join(" | ")}`);
    lines.push(`  the file: ${outputs.cellCount} cells, ${outputs.edgeCount} edges, ${outputs.targetCount} targets (${outputs.unannotated} not in the annotations), of ${outputs.sources.weights.rows} rows read; fetched ${outputs.fetchedAt}`);
    return { lines, rows, readings, numbers: N, brier, fetch };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [outputsPath, recordPath] = process.argv.slice(2);
    if (!outputsPath || !recordPath || process.argv.length !== 4) { console.error("usage: node tools/flyDayStage12aJoAgg.mjs <outputs json> <fetch record json>"); process.exit(2); }
    const r = readStage12aJo({ outputsText: fs.readFileSync(outputsPath, "utf8"), record: JSON.parse(fs.readFileSync(recordPath, "utf8")), circuitText: fs.readFileSync(path.join(ENG, J.files.circuit), "utf8"),
        paths: { outputs: outputsPath, record: recordPath, circuit: J.files.circuit } });
    for (const l of r.lines) console.log(l);
}
