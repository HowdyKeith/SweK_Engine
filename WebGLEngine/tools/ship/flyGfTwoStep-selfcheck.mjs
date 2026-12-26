// WebGLEngine/tools/ship/flyGfTwoStep-selfcheck.mjs -- UNNUMBERED. The PURE gate of stage 12a″, the two-step check (brain/FLY_DAY_DEMO_WIP.md section 24): brain/flyGfTwoStep.mjs (TWO against values
// written here and against the note's section 24, PROVENANCE.md and FOLLOW-UP 1's note; the sign and the keys; every measure on a made-up world, against values worked here by hand; every row at its
// bound; the readings; the Brier score; FETCH and each of its checks), the reader tools/flyDayStage12aTwoAgg.mjs (made-up worlds: each row both ways, FETCH missed, its lines), the fetch
// tools/flyGfTwoStepFetch.mjs (its pure parts) and tools/maleCnsGfTwoStepExtract.py (python3 -I, on made-up Feather tables that pyarrow writes here); then all of it end to end, as COPIES in a temporary
// directory: the copy's brain/flyEar.mjs with EAR's sha256 set to the made-up tables', and the copy's jo-outputs.json, 12a circuit and giant-fiber-input-signs.json made by the copy's own
// tools/maleCnsJoOutExtract.py, tools/maleCnsEarExtract.py and tools/maleCnsGfInputs.py from the same made-up tables, so nothing is written into the engine and nothing in it is read but the code,
// the notes and PROVENANCE.md.
// NOTHING HERE READS THE RELEASE'S TABLES OR ANY FILE IN vendor/male-cns BUT PROVENANCE.md: every cell, type, count and synapse is made up, the two Giant Fiber bodyIds aside (10001 and 10010, flyEar's
// gate's). The made-up world is padded with 1,239 filler inputs, none of them reached by a JO cell, so that it has FOLLOW-UP 1's counts (1,455 rows, 1,261 inputs, 36,735 synapses, 311 LC cells) and
// FETCH can hold on it; the right Giant Fiber's input is 8,192 synapses, so every term of the world is a binary fraction and its sums are exact. Sections 9 and 10 are skipped, and say so, where
// python3 has no pyarrow.
// SABOTAGE LOG: tools/flyGfTwoStepSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false, skipped = 0;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("unhandledRejection", (e) => { console.log(`  FAIL  the gate ended in an unhandled rejection   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "flyGfTwoStep-gate-"));
const finish = () => {
    finished = true; fs.rmSync(TMP, { recursive: true, force: true });
    console.log(`\n${n - fails}/${n} checks pass${skipped ? ` (${skipped} skipped: see above)` : ""}`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0);
};
const shaText = (s) => createHash("sha256").update(s).digest("hex"), shaFile = (p) => createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const clone = (x) => JSON.parse(JSON.stringify(x));
const near = (a, b) => typeof a === "number" && Math.abs(a - b) < 1e-12;

const Two = await import("../../brain/flyGfTwoStep.mjs");
const Ear = await import("../../brain/flyEar.mjs");
const Jo = await import("../../brain/flyJoOut.mjs");
const AGG = await import("../flyDayStage12aTwoAgg.mjs");
const FT = await import("../flyGfTwoStepFetch.mjs");
const TW = Two.TWO;

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Section 24's choices, written here again (not taken from the module)
const REG = { note: "brain/FLY_DAY_DEMO_WIP.md", section: 24, registeredAt: "2414fcdbf", rows: ["TWO-A", "A-INHIB", "B-EXCITE", "SONG-INHIB", "OUTSIDE"] };
const GFC = { type: "DNp01", right: 10001, left: 10010 };
const F1 = { rows: 1455, cells: 1261, synapses: 36735, lcCells: 311, lcTypes: ["LC4", "LPLC2"] };
const BOUNDS = { twoA: 10, songInhib: 4, outside: 2 };
const FORECASTS = { FETCH: 0.93, "TWO-A": 0.85, "A-INHIB": 0.70, "B-EXCITE": 0.95, "SONG-INHIB": 0.25, OUTSIDE: 0.95 };
const TABLES = { url: "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/",
    annotations: { file: "body-annotations-male-cns-v1.0-minconf-0.5.feather", sha256: "2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2" },
    weights: { file: "connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather", sha256: "5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e", rows: 25568639 },
    neurotransmitters: { file: "body-neurotransmitters-male-cns-v1.0.feather", sha256: "95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621" } };
const FILES = { inputs: "vendor/male-cns/gf-two-step.json", fetch: "brain/flyDay-stage12a-two.fetch.json", outputs: "vendor/male-cns/jo-outputs.json", circuit: "vendor/male-cns/ear-circuit.json",
    signs: "vendor/male-cns/giant-fiber-input-signs.json" };
const TNAMES = ["annotations", "weights", "neurotransmitters"];
const GF1 = 10001, GF2 = 10010, F = (x) => x / 8192, Z = "0".repeat(64);

sec("1. TWO: section 24's fixed choices, written here again, and against the note, PROVENANCE.md and FOLLOW-UP 1's note");
ok("TWO's keys, in order", eq(Object.keys(TW), ["registration", "gf", "followUp1", "bounds", "forecasts", "tables", "files", "round", "name", "top"]), Object.keys(TW).join(", "));
ok("the registration: the note's section 24, committed at 2414fcdbf; the five rows, in order", eq(TW.registration, REG));
ok("the Giant Fibers: DNp01, 10001 on the right and 10010 on the left (24.2)", eq(TW.gf, GFC));
ok("FOLLOW-UP 1's counts: 1,455 rows, 1,261 cells, 36,735 synapses, 311 LC cells of LC4 and LPLC2", eq(TW.followUp1, F1));
ok("the bounds: 10 times (TWO-A), a quarter (SONG-INHIB), half (OUTSIDE)", eq(TW.bounds, BOUNDS));
ok("the forecasts (24.4)", eq(TW.forecasts, FORECASTS));
ok("the tables: 12a's, as PROVENANCE.md records them, the same object as flyEar's", eq(TW.tables, TABLES) && TW.tables === Ear.EAR.tables);
ok("the files, the round, a name, and the 20 largest intermediates reported", eq(TW.files, FILES) && TW.files.outputs === Jo.JOOUT.files.outputs && TW.round === "fly-day-stage12a-two" && typeof TW.name === "string"
    && TW.name === "every input row of the two Giant Fibers, with each input's own input (fly day stage 12a″, section 24)" && TW.top === 20);
ok("all frozen", [TW, TW.registration, TW.registration.rows, TW.gf, TW.followUp1, TW.followUp1.lcTypes, TW.bounds, TW.forecasts, TW.files].every(Object.isFrozen));
ok("GROUPS (flyJoOut's), SIGNS and GF_IDS", Two.GROUPS === Jo.GROUPS && eq(Two.SIGNS, ["E", "I", "O"]) && eq(Two.GF_IDS, [GF1, GF2]) && [Two.SIGNS, Two.GF_IDS].every(Object.isFrozen));
const prov = read("vendor/male-cns/PROVENANCE.md");
ok("PROVENANCE.md records the three tables' sha256 and the weights' 25,568,639 rows", TNAMES.every((k) => prov.includes(`\`${TABLES[k].sha256}\``)) && prov.includes(`sha256 \`${TABLES.weights.sha256}\` (25,568,639 rows)`));
const vis = read("brain/FLY_VISUAL_INPUTS_WIP.md");
ok("FOLLOW-UP 1's note has its counts: 1,455 edge rows, 1,261 input cells, 311 LC cells; 36,735 synapses from 1,261 cells", vis.includes("(1,455 edge rows, 1,261 input cells, 311 LC cells)")
    && vis.includes("**Q3, the other inputs.** 36,735 synapses from 1,261 cells"));
const note = read("brain/FLY_DAY_DEMO_WIP.md"), at24 = note.indexOf("\n## 24. STAGE 12a″ REGISTRATION: does JO-A reach the Giant Fiber in two steps?"), end24 = at24 < 0 ? -1 : note.indexOf("\n## ", at24 + 1);
const s24 = at24 < 0 ? "" : note.slice(at24, end24 < 0 ? note.length : end24);
ok("the note has section 24, stage 12a″'s registration, with Keith's words", at24 >= 0 && s24.length > 5000 && s24.includes('Keith: "register 2 step check and also build 12b")'));
const inNote = (name, list) => { const miss = list.filter((p) => !s24.includes(p)); ok(name, miss.length === 0, miss.map((p) => p.slice(0, 60)).join(" | ")); };   // calls ok itself: constantRows cannot read a condition that is spread into ok (2026-12-26)
inNote("24.2's choices are the note's: the GFs, an input, the groups, one step, two steps, the sign, both GFs, the data, the numbers", [
    "- **The GFs:** 12a's two DNp01s, 10001 (right) and 10010 (left).",
    "- **An input of a GF:** a body with a row onto it in the significant-only weights (FOLLOW-UP 1's definition).",
    "- **The groups:** JO-A, JO-B and the other JO, by the release's types, as in 23.",
    "- **One step:** D1(S, g) is group S's synapses onto GF g.",
    "- **Two steps,** through each input x of g that is not a JO cell:",
    "  - D2(S, g) = Σ over x of w(x → g) × w(S → x) / in(x), where in(x) is x's input synapses in the table (all its rows). A term with in(x) = 0 is 0.",
    "- **The sign of a two-step path** is x's predicted transmitter (consensus_nt):", "  - E2 through acetylcholine;", "  - I2 through GABA or glutamate;", "  - O2 through anything else, or none.",
    "  - D2 = E2 + I2 + O2.", '- **"The GF"** without a side is both GFs summed.',
    "  - S → x: `vendor/male-cns/jo-outputs.json` (23's, committed).",
    "  - New: `vendor/male-cns/gf-two-step.json`. It holds every input row of the two GFs. For each input cell it gives the annotation (type, instance, somaSide, rootSide, statusLabel), the predicted transmitter, and the cell's input synapses and input rows in the table.",
    "- **The numbers** are floating point; the reader prints them to 3 places."]);
inNote("24.3's rows are the note's, rule by rule, and FETCH's checks", [
    "| **TWO-A** | JO-A's two-step drive onto the GF, all signs (D2) | Predicted: at least 10 times its direct drive (D1, 3 in 23.8) |",
    "| **A-INHIB** | JO-A's two-step drive onto the GF, by sign | Predicted: I2 greater than E2 |",
    "| **B-EXCITE** | JO-B onto the GF | Predicted: D1 + E2 greater than I2 |",
    "| **SONG-INHIB** | JO-A and JO-B together, onto the left GF (10010) | Predicted: I2 at least a quarter of their D1 onto it (668 in 21.11, so at least 167) |",
    "| **OUTSIDE** | JO-A's two-step drive onto the GF, by where x is | Predicted: at least half of D2 through cells that are not in 12a's circuit |",
    "The three tables' sha256 against PROVENANCE.md's, all the weights' rows read; the extract run twice and equal but for `fetchedAt`; the record this section's.",
    "The inputs: FOLLOW-UP 1's counts (1,455 rows, 1,261 cells, 36,735 synapses); the edges onto the GFs from JO cells are `jo-outputs.json`'s, both ways; those from 12a's circuit cells are `ear-circuit.json`'s, both ways;",
    "the inputs agree with `giant-fiber-input-signs.json` on its totals, on its counts by transmitter and by type (`Q3`), and on each of its 311 LC cells (the build settles the fields before the fetch).",
    "Every input's in(x) is at least its synapses from JO cells | All hold, or nothing is read |"]);
inNote("24.3's reports and its rules for the read are the note's", [
    "- D1, E2, I2 and O2 for each group onto each GF;", "- JO-A's and JO-B's 20 largest intermediates by their terms: type, transmitter, cells, synapses from the group, input, and synapses onto each GF;",
    "- D2 by sign for each JO-A type and each JO-B type;", "- the GFs' inputs by transmitter;", "- how much of each group's D2 passes through 12a's circuit cells, and through which.",
    "- **TWO-A holding** says JO-A reaches the GF far more in two steps than in one. **If it misses,** JO-A has no strong route to the GF in two steps either.",
    "- **A-INHIB holding, with TWO-A,** says JO-A's two-step route to the GF runs mostly through inhibitory cells. GABA and glutamate are read as inhibitory by inference. As the wiring stands, JO-A would hold the escape neuron back in this male, not drive it. This read cannot say which of 23.8's readings 1 and 2 that fits.",
    "- **B-EXCITE holding** says JO-B's drive onto the GF is mostly excitatory, with its direct synapses (21.11) at its core.",
    "- **SONG-INHIB holding** says the song's two subgroups drive the left GF's inhibitory inputs at least a quarter as strongly as they drive the GF directly. 12b's SAFE row is then to be read with it: the inhibition 22.3 names as a candidate is in the wiring, at that size. The report says how much of it 12a's circuit holds.",
    "- **OUTSIDE holding** says most of JO-A's two-step route lies outside 12a's circuit, and so outside 12b's model.", "- There is no verdict and no claim."]);
const at244 = s24.indexOf("\n### 24.4 "), s244 = at244 < 0 ? "" : s24.slice(at244, s24.indexOf("\n### 24.5 ", at244) < 0 ? s24.length : s24.indexOf("\n### 24.5 ", at244));   // 24.4 alone: 24.8's results table has the same form
const fc = [...s244.matchAll(/^\| (FETCH|TWO-A|A-INHIB|B-EXCITE|SONG-INHIB|OUTSIDE) \| (\d+)% \|/gm)].map((m) => [m[1], Number(m[2]) / 100]);
ok("24.4's forecasts table, parsed: the six forecasts, in order, are TWO's", eq(fc, Object.entries(FORECASTS)) && s244.includes("**The Brier score:** over FETCH and the five rows (6 terms). If FETCH misses, nothing is read, and the score is FETCH's alone."),
    JSON.stringify(fc));
inNote("24.5's files and the read's command are the note's", [
    "  - `tools/maleCnsGfTwoStepExtract.py`: the extract (24.2);", "  - `brain/flyGfTwoStep.mjs`: the measures, the rows, the readings, the Brier score and FETCH;",
    "  - `tools/flyGfTwoStepFetch.mjs`: it hashes the tables and stops unless all three are PROVENANCE.md's, runs the extract twice, compares the runs, copies the file and writes the record;",
    "  - `tools/flyDayStage12aTwoAgg.mjs <inputs> <record>`: the one reader, committed before the fetch. It reads `jo-outputs.json`, `ear-circuit.json` and `giant-fiber-input-signs.json` from their places;",
    "  - `tools/ship/flyGfTwoStep-selfcheck.mjs`: the pure gate, on made-up tables, never the release's. It also checks this section's words;", "  - `tools/flyGfTwoStepSweep.mjs`: its mutation sweep.",
    "- **Then the read:** `node tools/flyDayStage12aTwoAgg.mjs vendor/male-cns/gf-two-step.json brain/flyDay-stage12a-two.fetch.json`, once, as 24.8."]);

sec("2. The sign and the keys");
ok("signOf: acetylcholine E; GABA and glutamate I, in any case and with blanks; anything else O, none included", Two.signOf("acetylcholine") === "E" && Two.signOf(" Acetylcholine ") === "E" && Two.signOf("gaba") === "I"
    && Two.signOf("GABA") === "I" && Two.signOf("glutamate") === "I" && Two.signOf(" Glutamate") === "I" && ["dopamine", "serotonin", "octopamine", "histamine", "unclear", "unknown", "", "acetyl choline", "gabaa"]
        .every((x) => Two.signOf(x) === "O") && [null, undefined, 5, {}].every((x) => Two.signOf(x) === "O"));
ok("ntKeyOf: trimmed and lower-cased, unknown where there is none (FOLLOW-UP 1's tool's nt())", Two.ntKeyOf(" GABA ") === "gaba" && Two.ntKeyOf("acetylcholine") === "acetylcholine" && Two.ntKeyOf("") === "unknown"
    && Two.ntKeyOf("  ") === "unknown" && Two.ntKeyOf(null) === "unknown" && Two.ntKeyOf(undefined) === "unknown");
ok("typeKeyOf: the annotation's type, else the weights' type_pre, else (untyped)", Two.typeKeyOf({ type: "SAD107", typePre: "X" }) === "SAD107" && Two.typeKeyOf({ type: null, typePre: "Ytp" }) === "Ytp"
    && Two.typeKeyOf({ type: "", typePre: "Ytp" }) === "Ytp" && Two.typeKeyOf({ type: null, typePre: null }) === "(untyped)" && Two.typeKeyOf({ type: null, typePre: "" }) === "(untyped)" && Two.typeKeyOf({}) === "(untyped)");

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The made-up world. The GFs: 10001 (R) and 10010 (L), acetylcholine. JO-A: JO-A1 20001/20002, JO-A2 20003/20004, JO-A-unclear 20005/20006 (no consensus); JO-B: JO-B1 20011/20012, JO-B2 20013/20014;
// the other JO: JO-C 20021/20022. 12a's other circuit cells 30001 to 30010, one of each of its types. The intermediates outside it: SAD107 40001/40002 (gaba), CB0307 40003 (gaba), SAD064 40004
// (acetylcholine), DA1x 40005 (dopamine), 40006 annotated but untyped (type_pre Ytp, consensus unclear), 40007 in no annotation and no transmitter row; LC4 40008/40009 and LPLC2 40010 (acetylcholine),
// SNx 40011 (serotonin, no input of its own); 50001 the intermediates' other input. Each intermediate's own input is a power of two, and the right GF's (10001's) 8,192, so every term is exact.
// The fillers 60001 to 61239: LC4 (150), LPLC2 (157, and 60308 untyped with type_pre LPLC2), FilA gaba (392), FilB acetylcholine (300), FilC glutamate (200), FilD no transmitter row (39); the first
// 189 onto both GFs, then the odd ones onto 10001 and the even onto 10010, with weights that bring 10001's input to 8,192 and the world to FOLLOW-UP 1's counts. The fillers have no rootSide, and
// 60001's transmitter is "Acetylcholine " (FOLLOW-UP 1's tool keys it acetylcholine).
function baseWorld() {
    const cells = [], edges = [];
    const add = (c) => cells.push({ instance: null, somaSide: null, rootSide: null, statusLabel: "Traced", superclass: "central", nt: null, ntConfidence: 0.9, ntMissing: false, unannotated: false, ...c });
    const e = (a, b, w) => edges.push([a, b, w]);
    add({ bodyId: GF1, type: "DNp01", instance: "DNp01_R", somaSide: "R", rootSide: "R", superclass: "descending_neuron", nt: "acetylcholine" });
    add({ bodyId: GF2, type: "DNp01", instance: "DNp01_L", somaSide: "L", rootSide: "L", superclass: "descending_neuron", nt: "acetylcholine" });
    for (const [b, type, side, nt] of [[20001, "JO-A1", "L", "acetylcholine"], [20002, "JO-A1", "R", "acetylcholine"], [20003, "JO-A2", "L", "acetylcholine"], [20004, "JO-A2", "R", "acetylcholine"],
        [20005, "JO-A-unclear", "L", null], [20006, "JO-A-unclear", "R", null], [20011, "JO-B1", "L", "acetylcholine"], [20012, "JO-B1", "R", "acetylcholine"], [20013, "JO-B2", "L", "acetylcholine"],
        [20014, "JO-B2", "R", "acetylcholine"], [20021, "JO-C", "L", "acetylcholine"], [20022, "JO-C", "R", "acetylcholine"]]) add({ bodyId: b, type, instance: `${type}_${side}`, rootSide: side, superclass: "sensory", nt });
    for (const [b, type, side, nt] of [[30001, "CB1078", "L", "acetylcholine"], [30002, "SAD051_a", "L", "glutamate"], [30003, "AMMC-A1", "R", "gaba"], [30004, "CB1542", "R", "acetylcholine"],
        [30005, "SAD051_b", "R", "acetylcholine"], [30006, "pC1_a", "L", "acetylcholine"], [30007, "AVLP761m", "L", "gaba"], [30008, "AVLP762m", "R", "gaba"], [30009, "AVLP763m", "L", "gaba"],
        [30010, "DNa02", "R", "acetylcholine"], [40001, "SAD107", "L", "gaba"], [40002, "SAD107", "R", "gaba"], [40003, "CB0307", "L", "gaba"], [40004, "SAD064", "R", "acetylcholine"],
        [40005, "DA1x", "L", "dopamine"], [40008, "LC4", "L", "acetylcholine"], [40009, "LC4", "R", "acetylcholine"], [40010, "LPLC2", "L", "acetylcholine"], [40011, "SNx", "R", "serotonin"],
        [50001, "Other", "L", "acetylcholine"]]) add({ bodyId: b, type, instance: `${type}_${side}`, somaSide: side, rootSide: side, nt });
    add({ bodyId: 40006, type: null, typePre: "Ytp", somaSide: "L", rootSide: "L", statusLabel: "Roughly traced", nt: "unclear" });
    add({ bodyId: 40007, type: null, unannotated: true, ntMissing: true });
    // JO-A
    e(20001, GF2, 2); e(20001, 30001, 2); e(20001, 40001, 8); e(20001, 40005, 2); e(20001, 40007, 1); e(20001, 20011, 4); e(20002, 30003, 3); e(20002, 40004, 4); e(20003, 30002, 4); e(20003, 40003, 8);
    e(20004, GF1, 1); e(20004, 40001, 4); e(20004, 40006, 2); e(20005, 40002, 4); e(20006, 40005, 2);
    // JO-B and the other JO
    e(20011, GF1, 20); e(20011, 30001, 6); e(20011, 40004, 16); e(20012, GF1, 20); e(20012, 40003, 4); e(20013, GF2, 10); e(20013, 30002, 4); e(20014, GF2, 10); e(20014, 40004, 8);
    e(20021, GF1, 1); e(20021, 30003, 5); e(20022, 40007, 4);
    // the intermediates onto the GFs, and the right GF onto the left
    e(30001, GF1, 4); e(30002, GF2, 8); e(30003, GF1, 2); e(30003, GF2, 2); e(40001, GF1, 6); e(40001, GF2, 10); e(40002, GF2, 12); e(40003, GF1, 4); e(40003, GF2, 4); e(40004, GF1, 16); e(40004, GF2, 16);
    e(40005, GF1, 8); e(40006, GF2, 4); e(40007, GF1, 2); e(40008, GF1, 5); e(40008, GF2, 3); e(40009, GF1, 7); e(40010, GF2, 6); e(40011, GF1, 1); e(GF1, GF2, 3);
    // the intermediates' other input, and one circuit edge onto no GF
    e(50001, 30001, 8); e(50001, 30002, 24); e(50001, 30003, 8); e(50001, 40001, 4); e(50001, 40002, 4); e(50001, 40003, 4); e(50001, 40004, 4); e(50001, 40005, 4); e(50001, 40006, 2); e(50001, 40007, 3);
    e(50001, 40008, 2); e(30006, 30010, 2);
    let k1 = 0, k2 = 0;
    for (let i = 0; i < 1239; i++) {
        const b = 60001 + i, side = i % 2 ? "R" : "L";
        const [type, nt] = i < 150 ? ["LC4", "acetylcholine"] : i < 307 ? ["LPLC2", "acetylcholine"] : i === 307 ? [null, "acetylcholine"] : i < 700 ? ["FilA", "gaba"] : i < 1000 ? ["FilB", "acetylcholine"]
            : i < 1200 ? ["FilC", "glutamate"] : ["FilD", null];
        add({ bodyId: b, type, ...(i === 307 ? { typePre: "LPLC2", statusLabel: "Roughly traced" } : {}), instance: type ? `${type}_${side}` : null, somaSide: side, rootSide: null,
            superclass: i <= 307 ? "visual_projection" : "central", nt: i === 0 ? "Acetylcholine " : nt, ntMissing: i >= 1200 });
        if (i < 189 || i % 2 === 1) e(b, GF1, k1++ < 241 ? 12 : 11);
        if (i < 189 || i % 2 === 0) e(b, GF2, k2++ < 607 ? 40 : 39);
    }
    return { cells, edges };
}
const round3 = (x) => (x === null || x === undefined ? null : Math.round(x * 1000) / 1000);
const annOf = (w) => new Map(w.cells.filter((c) => !c.unannotated).map((c) => [c.bodyId, c]));
const typePreOf = (w) => new Map(w.cells.map((c) => [c.bodyId, "typePre" in c ? c.typePre : c.type]));
const ntOfW = (w) => new Map(w.cells.filter((c) => !c.ntMissing).map((c) => [c.bodyId, c.nt]));
const cellOut = (c) => ({ bodyId: c.bodyId, type: c.type, instance: c.instance, somaSide: c.somaSide, rootSide: c.rootSide, statusLabel: c.statusLabel, nt: c.ntMissing ? null : c.nt,
    ntConfidence: c.ntMissing ? null : round3(c.ntConfidence) });
const PROV_SOURCES = { annotations: { file: TABLES.annotations.file, sha256: TABLES.annotations.sha256 }, weights: { file: TABLES.weights.file, sha256: TABLES.weights.sha256, rows: TABLES.weights.rows },
    neurotransmitters: { file: TABLES.neurotransmitters.file, sha256: TABLES.neurotransmitters.sha256 } };
const byEdge = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
const byStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const AT = "2026-12-24T00:00:00.000000+00:00";
// tools/maleCnsGfTwoStepExtract.py's file, written here again from the world
function inputsOf(w, sources = PROV_SOURCES) {
    const ann = annOf(w), nt = ntOfW(w), tp = typePreOf(w), gfs = [...ann.values()].filter((c) => c.type === "DNp01").map((c) => c.bodyId).sort((a, b) => a - b);
    const rows = w.edges.filter((e) => gfs.includes(e[1])).map((e) => [...e]).sort(byEdge), ids = [...new Set(rows.map((r) => r[0]))].sort((a, b) => a - b);
    const syn = new Map(ids.map((b) => [b, 0])), cnt = new Map(ids.map((b) => [b, 0]));
    for (const [, post, x] of w.edges) if (syn.has(post)) { syn.set(post, syn.get(post) + x); cnt.set(post, cnt.get(post) + 1); }
    const a = (b) => { const c = ann.get(b); return c ? { type: c.type, instance: c.instance, somaSide: c.somaSide, rootSide: c.rootSide, statusLabel: c.statusLabel } : { type: null, instance: null, somaSide: null, rootSide: null, statusLabel: null }; };
    return { dataset: "male-cns:v1.0", server: TABLES.url, fetchedAt: AT, license: "made up", citation: "made up", name: "made up", gfType: "DNp01", sources: clone(sources), gfCount: gfs.length,
        rowCount: rows.length, inputCount: ids.length, unannotated: ids.filter((b) => !ann.has(b)).length, gfs: gfs.map((b) => ({ bodyId: b, ...a(b), nt: nt.get(b) ?? null })), rows,
        inputs: ids.map((b) => ({ bodyId: b, ...a(b), typePre: tp.get(b) ?? null, nt: nt.get(b) ?? null, inSynapses: syn.get(b), inRows: cnt.get(b) })) };
}
// tools/maleCnsJoOutExtract.py's file (12a′), written here again
function outputsOf(w, sources = PROV_SOURCES) {
    const ann = annOf(w), cells = [...ann.values()].filter((c) => typeof c.type === "string" && c.type.startsWith("JO-")).sort((a, b) => byStr(a.type, b.type) || a.bodyId - b.bodyId).map(cellOut);
    const ids = new Set(cells.map((c) => c.bodyId)), edges = w.edges.filter((e) => ids.has(e[0])).map((e) => [...e]).sort(byEdge);
    const targets = [...new Set(edges.map((e) => e[1]))].sort((a, b) => a - b).map((b) => { const c = ann.get(b); return c ? { bodyId: b, type: c.type, instance: c.instance, somaSide: c.somaSide, rootSide: c.rootSide }
        : { bodyId: b, type: null, instance: null, somaSide: null, rootSide: null }; });
    return { dataset: "male-cns:v1.0", server: TABLES.url, fetchedAt: AT, license: "made up", citation: "made up", name: "made up", prefix: "JO-", sources: clone(sources), cellCount: cells.length,
        edgeCount: edges.length, targetCount: targets.length, unannotated: targets.filter((t) => !ann.has(t.bodyId)).length, cells, edges, targets };
}
// tools/maleCnsEarExtract.py's file (12a's circuit), written here again
const SEL = ["JO-", "pC1_", "CB1078", "CB1542", "SAD051_a", "SAD051_b", "DNp01", "AMMC-A1", "AVLP761m", "AVLP762m", "AVLP763m", "DNa02"];   // 12a's selectors: its two prefixes, then its ten types
const selOf = (t) => (typeof t !== "string" ? -1 : SEL.findIndex((s, i) => (i < 2 ? t.startsWith(s) : t === s)));
function circuitOf(w, sources = PROV_SOURCES) {
    const neurons = [...annOf(w).values()].filter((c) => selOf(c.type) >= 0).sort((a, b) => selOf(a.type) - selOf(b.type) || byStr(a.type, b.type) || a.bodyId - b.bodyId).map(cellOut);
    const s = new Set(neurons.map((x) => x.bodyId)), edges = w.edges.filter(([a, b]) => s.has(a) && s.has(b)).map((e) => [...e]).sort(byEdge);
    return { dataset: "male-cns:v1.0", server: TABLES.url, fetchedAt: AT, license: "made up", citation: "made up", name: "made up", prefixes: SEL.slice(0, 2), types: SEL.slice(2), sources: clone(sources),
        neuronCount: neurons.length, edgeCount: edges.length, neurons, edges };
}
// tools/maleCnsGfInputs.py's file (FOLLOW-UP 1), the fields FETCH reads, written here again
const nkey = (v) => (typeof v === "string" ? v.trim().toLowerCase() : "") || "unknown";
function signsOf(w, sources = PROV_SOURCES) {
    const ann = annOf(w), nt = ntOfW(w), tp = typePreOf(w), gfs = [...ann.values()].filter((c) => c.type === "DNp01").map((c) => c.bodyId).sort((a, b) => a - b), cell = new Map();
    for (const [p, q, x] of w.edges) if (gfs.includes(q)) { const m = cell.get(p) || Object.fromEntries(gfs.map((g) => [g, 0])); m[q] += x; cell.set(p, m); }
    const typeOf = (p) => (ann.get(p) && ann.get(p).type) || tp.get(p) || "(untyped)", ntOf = (p) => (nt.has(p) ? nkey(nt.get(p)) : "unknown");
    const tot = (p) => gfs.reduce((s, g) => s + cell.get(p)[g], 0), per = (p) => Object.fromEntries(gfs.map((g) => [String(g), cell.get(p)[g]]));
    const lcCells = [...cell.keys()].sort((a, b) => a - b).filter((p) => F1.lcTypes.includes(typeOf(p))).map((p) => ({ bodyId: p, type: typeOf(p), side: ann.has(p) ? ann.get(p).somaSide : null,
        statusLabel: ann.has(p) ? ann.get(p).statusLabel : null, synapses: per(p), total: tot(p), consensus_nt: ntOf(p) }));
    const T = new Map();
    for (const p of cell.keys()) { const t = typeOf(p), e = T.get(t) || { per: Object.fromEntries(gfs.map((g) => [String(g), 0])), cells: 0 }; for (const g of gfs) e.per[String(g)] += cell.get(p)[g]; e.cells++; T.set(t, e); }
    const types = [...T.entries()].map(([t, e]) => ({ type: t, synapses: Object.values(e.per).reduce((s, x) => s + x, 0), perGiantFiber: e.per, cells: e.cells })).sort((a, b) => b.synapses - a.synapses || byStr(a.type, b.type));
    const bynt = {}; for (const p of cell.keys()) bynt[ntOf(p)] = (bynt[ntOf(p)] || 0) + tot(p);
    const tab = (k) => ({ file: sources[k].file, sha256: sources[k].sha256 });
    return { schema: 1, tables: { annotations: tab("annotations"), neurotransmitters: tab("neurotransmitters"), weights: tab("weights") },
        giantFibers: gfs.map((g) => ({ bodyId: g, instance: ann.get(g).instance, side: ann.get(g).somaSide, statusLabel: ann.get(g).statusLabel })),
        Q3: { totalSynapses: [...cell.keys()].reduce((s, p) => s + tot(p), 0), inputCells: cell.size, byConsensusNt: Object.fromEntries(Object.entries(bynt).sort((a, b) => byStr(a[0], b[0]))), types }, lcCells };
}
const canon = (text) => { const o = JSON.parse(text); delete o.fetchedAt; return JSON.stringify(o); };
const recordOf = (text, tables = PROV_SOURCES) => ({ round: "fly-day-stage12a-two", section: 24, tables: Object.fromEntries(TNAMES.map((k) => [k, { file: tables[k].file, bytes: 1, sha256: tables[k].sha256 }])),
    extracts: [{ canonical: shaText(canon(text)) }, { canonical: shaText(canon(text)) }] });
const W = baseWorld(), I0 = inputsOf(W), O0 = outputsOf(W), C0 = circuitOf(W), S0 = signsOf(W);
const setW = (w, pre, post, x) => { const e = w.edges.find((y) => y[0] === pre && y[1] === post); if (!e) throw new Error(`no edge ${pre} -> ${post}`); e[2] = x; };
const cellOf = (w, b) => { const c = w.cells.find((x) => x.bodyId === b); if (!c) throw new Error(`no cell ${b}`); return c; };
const variant = (f) => { const w = clone(W); f(w); return w; };

sec("3. measuresOf on the made-up world, against values worked here by hand");
ok("the world: FOLLOW-UP 1's counts (1,455 rows, 1,261 inputs, 36,735 synapses, 311 LC cells); 10001's input 8,192; one input in no annotation", I0.rows.length === 1455 && I0.inputs.length === 1261
    && I0.rows.reduce((s, r) => s + r[2], 0) === 36735 && S0.lcCells.length === 311 && I0.inputs.find((x) => x.bodyId === GF1).inSynapses === 8192 && I0.unannotated === 1,
    `${I0.rows.length}, ${I0.inputs.length}, ${I0.rows.reduce((s, r) => s + r[2], 0)}, ${S0.lcCells.length}`);
const M0 = Two.measuresOf(I0, O0, C0);
const d = (D1, E2, I2, O2) => ({ D1, E2, I2, O2, D2: E2 + I2 + O2 });
ok("JO-A onto 10001: D1 1, E2 2.5, I2 6.875, O2 4.25; onto 10010: D1 2, E2 2 + 3/8192, I2 16.875, O2 2; both: D1 3, E2 4.5 + 3/8192, I2 23.75, O2 6.25, D2 34.5 + 3/8192", eq(M0.drive.joA, {
    [GF1]: d(1, 2.5, 6.875, 4.25), [GF2]: d(2, 2 + F(3), 16.875, 2), both: d(3, 4.5 + F(3), 23.75, 6.25) }) && M0.drive.joA.both.D2 === 34.5 + F(3), JSON.stringify(M0.drive.joA).slice(0, 300));
ok("JO-B onto 10001: D1 40, E2 13.5, I2 1; onto 10010: D1 20, E2 12 + 120/8192, I2 2; both: D1 60, E2 25.5 + 120/8192, I2 3, O2 0", eq(M0.drive.joB, {
    [GF1]: d(40, 13.5, 1, 0), [GF2]: d(20, 12 + F(120), 2, 0), both: d(60, 25.5 + F(120), 3, 0) }), JSON.stringify(M0.drive.joB).slice(0, 300));
ok("the other JO onto 10001: D1 1, I2 0.625, O2 1; onto 10010: E2 3/8192, I2 0.625; both: D1 1, E2 3/8192, I2 1.25, O2 1", eq(M0.drive.joOther, {
    [GF1]: d(1, 0, 0.625, 1), [GF2]: d(0, F(3), 0.625, 0), both: d(1, F(3), 1.25, 1) }), JSON.stringify(M0.drive.joOther).slice(0, 300));
ok("the drive through cells not in 12a's circuit: JO-A 12.75 and 19.5 (32.25), JO-B 13 and 13 (26), the other JO 1 and 0 (1)", eq(M0.outside, { joA: { [GF1]: 12.75, [GF2]: 19.5, both: 32.25 },
    joB: { [GF1]: 13, [GF2]: 13, both: 26 }, joOther: { [GF1]: 1, [GF2]: 0, both: 1 } }), JSON.stringify(M0.outside));
const tc = (bodyId, type, nt, term) => ({ bodyId, type, nt, term }), sg = (E2, I2, O2) => ({ E2, I2, O2 });
ok("the drive through 12a's circuit cells, in all, by GF and sign, and cell by cell (the largest first): the right GF itself among them, onto the left", eq(M0.through, {
    joA: { both: 2.25 + F(3), gf: { [GF1]: sg(0.5, 0.375, 0), [GF2]: sg(F(3), 1.375, 0) }, cells: [tc(30002, "SAD051_a", "glutamate", 1), tc(30003, "AMMC-A1", "gaba", 0.75), tc(30001, "CB1078", "acetylcholine", 0.5),
        tc(GF1, "DNp01", "acetylcholine", F(3))] },
    joB: { both: 2.5 + F(120), gf: { [GF1]: sg(1.5, 0, 0), [GF2]: sg(F(120), 1, 0) }, cells: [tc(30001, "CB1078", "acetylcholine", 1.5), tc(30002, "SAD051_a", "glutamate", 1), tc(GF1, "DNp01", "acetylcholine", F(120))] },
    joOther: { both: 1.25 + F(3), gf: { [GF1]: sg(0, 0.625, 0), [GF2]: sg(F(3), 0.625, 0) }, cells: [tc(30003, "AMMC-A1", "gaba", 1.25), tc(GF1, "DNp01", "acetylcholine", F(3))] } }), JSON.stringify(M0.through).slice(0, 300));
ok("outside and through add up to D2 for each group", Two.GROUPS.every((S) => near(M0.outside[S].both + M0.through[S].both, M0.drive[S].both.D2)));
const it = (type, term, nts, cells, from, input, a, b) => ({ type, term, nts, cells, from, input, onto: { [GF1]: a, [GF2]: b } });
ok("JO-A's intermediate types by their terms (a tie by name; the untyped by type_pre, and (untyped); the right GF last)", eq(M0.inter.joA, [it("SAD107", 18, { gaba: 2 }, 2, 16, 24, 6, 22),
    it("CB0307", 4, { gaba: 1 }, 1, 8, 16, 4, 4), it("DA1x", 4, { dopamine: 1 }, 1, 4, 8, 8, 0), it("SAD064", 4, { acetylcholine: 1 }, 1, 4, 32, 16, 16), it("Ytp", 2, { unclear: 1 }, 1, 2, 4, 0, 4),
    it("SAD051_a", 1, { glutamate: 1 }, 1, 4, 32, 0, 8), it("AMMC-A1", 0.75, { gaba: 1 }, 1, 3, 16, 2, 2), it("CB1078", 0.5, { acetylcholine: 1 }, 1, 2, 16, 4, 0), it("(untyped)", 0.25, { unknown: 1 }, 1, 1, 8, 2, 0),
    it("DNp01", F(3), { acetylcholine: 1 }, 1, 1, 8192, 0, 3)]), JSON.stringify(M0.inter.joA).slice(0, 300));
ok("JO-B's intermediate types by their terms", eq(M0.inter.joB, [it("SAD064", 24, { acetylcholine: 1 }, 1, 24, 32, 16, 16), it("CB0307", 2, { gaba: 1 }, 1, 4, 16, 4, 4),
    it("CB1078", 1.5, { acetylcholine: 1 }, 1, 6, 16, 4, 0), it("SAD051_a", 1, { glutamate: 1 }, 1, 4, 32, 0, 8), it("DNp01", F(120), { acetylcholine: 1 }, 1, 40, 8192, 0, 3)]), JSON.stringify(M0.inter.joB).slice(0, 300));
ok("each JO-A and JO-B type's two-step drive onto the GF by sign, sorted by type (the JO cell 20011 that JO-A reaches is no intermediate)", eq(M0.byType, [
    { type: "JO-A-unclear", group: "joA", E2: 0, I2: 6, O2: 2 }, { type: "JO-A1", group: "joA", E2: 4.5, I2: 8.75, O2: 2.25 }, { type: "JO-A2", group: "joA", E2: F(3), I2: 9, O2: 2 },
    { type: "JO-B1", group: "joB", E2: 17.5 + F(120), I2: 2, O2: 0 }, { type: "JO-B2", group: "joB", E2: 8, I2: 1, O2: 0 }]), JSON.stringify(M0.byType).slice(0, 300));
const nx = (synapses, cells) => ({ synapses, cells });
ok("each GF's inputs by transmitter (the largest first; none as unknown)", eq(M0.byNt, { [GF1]: { acetylcholine: nx(4704, 407), gaba: nx(2168, 199), glutamate: nx(1100, 100), unknown: nx(211, 20),
    dopamine: nx(8, 1), serotonin: nx(1, 1) }, [GF2]: { acetylcholine: nx(15970, 405), gaba: nx(7868, 200), glutamate: nx(3921, 101), unknown: nx(780, 20), unclear: nx(4, 1) } }), JSON.stringify(M0.byNt).slice(0, 300));
ok("the counts: 1,455 rows, 1,261 inputs, 1 not in the annotations, 1,254 intermediates; 8,192 and 28,543 synapses, 36,735 in all", eq(M0.counts, { rows: 1455, inputs: 1261, unannotated: 1, intermediates: 1254,
    synapses: { [GF1]: 8192, [GF2]: 28543, both: 36735 } }) && eq(M0.gfs, [GF1, GF2]), JSON.stringify(M0.counts));
const I0z = clone(I0); I0z.inputs.find((x) => x.bodyId === 40001).inSynapses = 0;
const Mz = Two.measuresOf(I0z, O0, C0);
ok("an input whose own input is 0 though JO-A reaches it (not a release's file): its terms are 0, not infinite", Mz.drive.joA.both.D2 === 22.5 + F(3) && Mz.drive.joA.both.I2 === 11.75 && Number.isFinite(Mz.outside.joA.both),
    `${Mz.drive.joA.both.D2}`);
const Mfew = Two.measuresOf({ ...I0, rows: I0.rows.filter((r) => r[0] !== 40001) }, O0, C0);
ok("the terms go through x's own rows onto each GF: 40001's rows taken away, JO-A's D2 is 12 less", Mfew.drive.joA.both.D2 === 22.5 + F(3), `${Mfew.drive.joA.both.D2}`);
const many = clone(W), addCell = (b, type, nt) => many.cells.push({ bodyId: b, type, instance: null, somaSide: "L", rootSide: "L", statusLabel: "Traced", superclass: "central", nt, ntConfidence: 0.9,
    ntMissing: false, unannotated: false });
for (let i = 0; i < 25; i++) { const b = 70001 + i; addCell(b, `T${String(i).padStart(2, "0")}`, "gaba"); many.edges.push([20001, b, 1], [b, GF1, 1]); }
["glutamate", "acetylcholine", "gaba", "acetylcholine"].forEach((nt, i) => { const b = 70101 + i; addCell(b, "Tmix", nt); many.edges.push([20001, b, 1], [b, GF1, 1]); });
const Mm = Two.measuresOf(inputsOf(many), outputsOf(many), circuitOf(many)), tmix = Mm.inter.joA.find((x) => x.type === "Tmix");
ok("at most 20 intermediate types are kept, the largest (T00 to T24 one term each: ties by name); a type's transmitters by its cells reached, the most first, a tie by name (Tmix's four cells)",
    Mm.inter.joA.length === 20 && Mm.inter.joA[4].type === "Tmix" && Mm.inter.joA[6].type === "SAD051_a" && Mm.inter.joA[7].type === "T00" && Mm.inter.joA[19].type === "T12" && !!tmix && tmix.term === 4
    && tmix.cells === 4 && JSON.stringify(tmix.nts) === JSON.stringify({ acetylcholine: 2, gaba: 1, glutamate: 1 }), `${Mm.inter.joA.map((x) => x.type).join(",")}; ${tmix ? JSON.stringify(tmix.nts) : ""}`);
ok("measuresOf throws on inputs without rows or inputs, outputs without cells or edges, a circuit without neurons, a row onto no GF, a row with no input, an edge with no JO cell",
    throws(() => Two.measuresOf({ inputs: [] }, O0, C0), /the inputs/) && throws(() => Two.measuresOf({ rows: [] }, O0, C0), /the inputs/) && throws(() => Two.measuresOf(I0, { edges: [] }, C0), /the outputs/)
    && throws(() => Two.measuresOf(I0, { cells: [] }, C0), /the outputs/) && throws(() => Two.measuresOf(I0, O0, {}), /the circuit/) && throws(() => Two.measuresOf(I0, O0, null), /the circuit/)
    && throws(() => Two.measuresOf({ ...I0, rows: [...I0.rows, [40001, 30004, 1]] }, O0, C0), /is not onto a Giant Fiber/) && throws(() => Two.measuresOf({ ...I0, rows: [...I0.rows, [49999, GF1, 1]] }, O0, C0), /has no input/)
    && throws(() => Two.measuresOf(I0, { ...O0, edges: [...O0.edges, [30001, 40001, 1]] }, C0), /has no JO cell/));

sec("4. rowsOf: every row at its bound (the measures set by hand)");
const mOf = (o = {}) => { const v = { aD1: 3, aD2: 30, aE2: 1, aI2: 2, bD1: 1, bE2: 1, bI2: 1.5, laI2: 1, lbI2: 1, laD1: 4, lbD1: 4, out: 15, ...o };
    return { drive: { joA: { [GF1]: d(0, 0, 100, 0), [GF2]: d(v.laD1, 0, v.laI2, 0), both: { D1: v.aD1, E2: v.aE2, I2: v.aI2, O2: 0, D2: v.aD2 } },
        joB: { [GF1]: d(1000, 0, 0, 0), [GF2]: d(v.lbD1, 0, v.lbI2, 0), both: { D1: v.bD1, E2: v.bE2, I2: v.bI2, O2: 0, D2: 0 } } }, outside: { joA: { both: v.out } } }; };
const R = (o) => Two.rowsOf(mOf(o));
ok("all five hold at their bounds: D2 = 10 D1, I2 > E2, D1 + E2 > I2, 4 I2 = D1 onto the left GF, 2 outside = D2", eq(R(), { "TWO-A": true, "A-INHIB": true, "B-EXCITE": true, "SONG-INHIB": true, OUTSIDE: true }), JSON.stringify(R()));
ok("TWO-A: D2 just under 10 D1 misses; D2 = D1 = 0 holds", R({ aD2: 29.999999 })["TWO-A"] === false && R({ aD2: 0, aD1: 0 })["TWO-A"] === true && R({ aD1: 3.0000001 })["TWO-A"] === false);
ok("A-INHIB: I2 equal to E2 misses; a hair over holds", R({ aI2: 1 })["A-INHIB"] === false && R({ aI2: 1 + 1e-9 })["A-INHIB"] === true);
ok("B-EXCITE: D1 + E2 equal to I2 misses; I2 a hair under holds", R({ bI2: 2 })["B-EXCITE"] === false && R({ bI2: 2 - 1e-9 })["B-EXCITE"] === true);
ok("SONG-INHIB: onto the LEFT GF only (the right GF's 100 and 1000 do not enter); 4 I2 a hair under D1 misses", R({ laD1: 4.000001 })["SONG-INHIB"] === false && R({ lbI2: 0.9999999 })["SONG-INHIB"] === false
    && R({ laI2: 2, lbI2: 0 })["SONG-INHIB"] === true && R({ laD1: 8, lbD1: 0 })["SONG-INHIB"] === true);
ok("OUTSIDE: twice the outside drive a hair under D2 misses", R({ out: 14.9999999 }).OUTSIDE === false && R({ out: 15, aD2: 30 }).OUTSIDE === true);
ok("on the made-up world all five hold", eq(Two.rowsOf(M0), { "TWO-A": true, "A-INHIB": true, "B-EXCITE": true, "SONG-INHIB": true, OUTSIDE: true }), JSON.stringify(Two.rowsOf(M0)));

sec("5. readingsOf and the Brier score");
const T5 = { "TWO-A": true, "A-INHIB": true, "B-EXCITE": true, "SONG-INHIB": true, OUTSIDE: true }, F5 = { "TWO-A": false, "A-INHIB": false, "B-EXCITE": false, "SONG-INHIB": false, OUTSIDE: false };
ok("readingsOf: TWO-A STRONG or NONE STRONG; the route inhibitory only with TWO-A and A-INHIB; the other three as they came", eq(Two.readingsOf(T5), { twoA: "STRONG", inhibitory: true, bExcite: true, songInhib: true, outside: true })
    && eq(Two.readingsOf(F5), { twoA: "NONE STRONG", inhibitory: false, bExcite: false, songInhib: false, outside: false })
    && eq(Two.readingsOf({ ...T5, "TWO-A": false }), { twoA: "NONE STRONG", inhibitory: false, bExcite: true, songInhib: true, outside: true })
    && eq(Two.readingsOf({ ...F5, "TWO-A": true }), { twoA: "STRONG", inhibitory: false, bExcite: false, songInhib: false, outside: false })
    && eq(Two.readingsOf({ ...F5, "A-INHIB": true, OUTSIDE: true }), { twoA: "NONE STRONG", inhibitory: false, bExcite: false, songInhib: false, outside: true }));
const RK = { "TWO-A": "twoA", "B-EXCITE": "bExcite", "SONG-INHIB": "songInhib", OUTSIDE: "outside" };
const oneHot = REG.rows.flatMap((k) => [[{ ...F5, [k]: true }, k], [{ ...T5, [k]: false }, k]]).filter(([r]) => {
    const g = Two.readingsOf(r), want = { twoA: r["TWO-A"] ? "STRONG" : "NONE STRONG", inhibitory: r["TWO-A"] && r["A-INHIB"], bExcite: r["B-EXCITE"], songInhib: r["SONG-INHIB"], outside: r.OUTSIDE };
    return !eq(g, want); }).map(([, k]) => k);
ok("readingsOf: each row alone came, and each alone did not, read as it came (and the route's sign only with TWO-A)", oneHot.length === 0 && Object.keys(RK).length === 4, oneHot.join(", "));
const b1 = Two.brierOf(true, T5), b0 = Two.brierOf(true, F5), bm = Two.brierOf(false, null);
ok("FETCH held, all five came: 0.6849 / 6 over FETCH and the five rows, in order", b1.n === 6 && near(b1.score, 0.6849 / 6) && eq(b1.terms, [{ row: "FETCH", p: 0.93, o: 1 }, { row: "TWO-A", p: 0.85, o: 1 },
    { row: "A-INHIB", p: 0.7, o: 1 }, { row: "B-EXCITE", p: 0.95, o: 1 }, { row: "SONG-INHIB", p: 0.25, o: 1 }, { row: "OUTSIDE", p: 0.95, o: 1 }]), `${b1.score}`);
ok("FETCH held, none came: 3.0849 / 6", b0.n === 6 && near(b0.score, 3.0849 / 6) && b0.terms.every((t, i) => t.o === (i === 0 ? 1 : 0)), `${b0.score}`);
ok("FETCH missed: FETCH's term alone, 0.8649", bm.n === 1 && near(bm.score, 0.8649) && eq(bm.terms, [{ row: "FETCH", p: 0.93, o: 0 }]), `${bm.score}`);
ok("FETCH held, SONG-INHIB alone missed: 0.1849 / 6", near(Two.brierOf(true, { ...T5, "SONG-INHIB": false }).score, 0.1849 / 6));

sec("6. FETCH (integrity): fetchCheck on the made-up world, and each check missing alone");
const CHECKS = ["the inputs' annotations table is PROVENANCE.md's", "the inputs' weights table is PROVENANCE.md's, all its rows read", "the inputs' neurotransmitters table is PROVENANCE.md's",
    "the fetch hashed the same three tables", "the record is stage 12a″'s fetch", "the extract ran twice and gave the same inputs but for fetchedAt", "the committed inputs are those inputs",
    "jo-outputs.json, 12a's circuit and giant-fiber-input-signs.json were made from the same three tables",
    "the Giant Fibers are 12a's two DNp01s, 10001 on the right and 10010 on the left: the inputs', the circuit's and giant-fiber-input-signs.json's",
    "the file is every input row of the two Giant Fibers: whole positive weights onto them, once a pair; its inputs are its rows' sources, each once, with whole inputs of their own; the head's counts are the file's",
    "FOLLOW-UP 1's counts: 1,455 rows from 1,261 input cells, 36,735 synapses",
    "every row onto a Giant Fiber from a JO cell is jo-outputs.json's, with its weight, and every edge there onto a Giant Fiber is here",
    "every row onto a Giant Fiber from a cell of 12a's circuit is the circuit's, with its weight, and every circuit edge onto a Giant Fiber is here",
    "the totals are giant-fiber-input-signs.json's (Q3's synapses and input cells)", "the synapses by transmitter are giant-fiber-input-signs.json's (Q3.byConsensusNt)",
    "each input type's synapses onto each Giant Fiber, in all, and its cells are giant-fiber-input-signs.json's (Q3.types), both ways",
    "each of giant-fiber-input-signs.json's 311 LC cells is an input here, with its type, somaSide, statusLabel, transmitter and synapses onto each Giant Fiber, and every LC input here is one of them",
    "every input's own input is at least its synapses from JO cells (jo-outputs.json's)"];
const filesOf = (m = {}) => {
    const w = m.world ? variant(m.world) : W, I = inputsOf(w), O = outputsOf(w), C = circuitOf(w), S = signsOf(w);
    if (m.inputs) m.inputs(I); if (m.outputs) m.outputs(O); if (m.circuit) m.circuit(C); if (m.signs) m.signs(S);
    const t = m.text || {}, inputsText = t.inputs ?? JSON.stringify(I), record = recordOf(t.inputs === undefined ? inputsText : JSON.stringify(I)); if (m.record) m.record(record);
    return { inputsText, record, outputsText: t.outputs ?? JSON.stringify(O), circuitText: t.circuit ?? JSON.stringify(C), signsText: t.signs ?? JSON.stringify(S) };
};
const fetchOf = (m) => Two.fetchCheck(filesOf(m));
const F0 = fetchOf();
ok("the made-up world: FETCH holds, its eighteen checks by name, in order", F0.held && eq(F0.checks.map((x) => x.name), CHECKS) && F0.checks.every((x) => x.held), F0.checks.filter((x) => !x.held).map((x) => x.name).join(" | "));
const det = (i) => F0.checks[i].detail;
ok("its details: the GFs, the file, the counts, the cross-checks", det(8) === "10001, 10010 | 10001, 10010 (R, L) | 10001, 10010" && det(9) === "1455 rows, 1455 pairs, 1261 inputs, 1261 sources"
    && det(10) === "1455 rows, 1261 inputs, 36735 synapses" && det(11) === "7 here, 7 there" && det(12) === "12 here, 12 in the circuit" && det(13) === "36735 and 36735 synapses, 1261 and 1261 cells"
    && det(14) === "7 transmitters here, 7 there" && det(15) === "22 types here, 22 there" && det(16) === "311 here, 311 there" && det(17) === "12 inputs with JO input" && det(1).endsWith(" (25568639 rows)")
    && det(4) === "fly-day-stage12a-two, section 24", [8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(det).join(" | "));
const inp = (f, b) => f.inputs.find((x) => x.bodyId === b), neuron = (c, b) => c.neurons.find((x) => x.bodyId === b), row = (f, a, b) => f.rows.find((r) => r[0] === a && r[1] === b);
const ALONE = [
    ["the inputs' annotations table not PROVENANCE.md's", { inputs: (f) => { f.sources.annotations.sha256 = Z; } }, [0]],
    ["... or of another name", { inputs: (f) => { f.sources.annotations.file = "x.feather"; } }, [0]],
    ["the weights read a row short", { inputs: (f) => { f.sources.weights.rows -= 1; } }, [1]],
    ["a weights table not PROVENANCE.md's", { inputs: (f) => { f.sources.weights.sha256 = Z; } }, [1]],
    ["a transmitters table not PROVENANCE.md's", { inputs: (f) => { f.sources.neurotransmitters.sha256 = Z; } }, [2]],
    ["the fetch hashed another weights table", { record: (r) => { r.tables.weights.sha256 = Z; } }, [3]],
    ["... or named another annotations table", { record: (r) => { r.tables.annotations.file = "x.feather"; } }, [3]],
    ["... or no transmitters table", { record: (r) => { delete r.tables.neurotransmitters; } }, [3]],
    ["the record another round (12a′'s)", { record: (r) => { r.round = "fly-day-stage12a-jo"; } }, [4]],
    ["... or another section", { record: (r) => { r.section = 23; } }, [4]],
    ["the two extracts differ", { record: (r) => { r.extracts[1].canonical = Z; } }, [5]],
    ["one extract", { record: (r) => { r.extracts = [r.extracts[0]]; } }, [5, 6]],
    ["the committed inputs not the extracts'", { record: (r) => { r.extracts.forEach((x) => { x.canonical = "1".repeat(64); }); } }, [6]],
    ["jo-outputs.json from another weights table", { outputs: (o) => { o.sources.weights.sha256 = Z; } }, [7]],
    ["12a's circuit from another annotations table", { circuit: (c) => { c.sources.annotations.sha256 = Z; } }, [7]],
    ["giant-fiber-input-signs.json from another transmitters table", { signs: (s) => { s.tables.neurotransmitters.sha256 = Z; } }, [7]],
    ["the inputs' GF type not DNp01", { inputs: (f) => { f.gfType = "DNp02"; } }, [8]],
    ["a GF of the inputs of another type", { inputs: (f) => { f.gfs[1].type = "DNp02"; } }, [8]],
    ["a GF of the inputs another body", { inputs: (f) => { f.gfs[1].bodyId = 10011; } }, [8]],
    ["the right GF on the left in the circuit", { circuit: (c) => { neuron(c, GF1).somaSide = "L"; } }, [8]],
    ["... or with no side", { circuit: (c) => { neuron(c, GF2).somaSide = null; } }, [8]],
    ["a third DNp01 in the circuit", { circuit: (c) => { neuron(c, 30004).type = "DNp01"; } }, [8]],
    ["giant-fiber-input-signs.json's GFs another pair", { signs: (s) => { s.giantFibers[1].bodyId = 10011; } }, [8]],
    ["an input's own rows more than its own synapses", { inputs: (f) => { inp(f, 40001).inRows = 17; } }, [9]],
    ["an input with no own synapses and a row", { inputs: (f) => { inp(f, 40009).inRows = 1; } }, [9]],
    ["an input's own synapses not whole", { inputs: (f) => { inp(f, 40001).inSynapses = 16.5; } }, [9]],
    ["an input's own rows negative", { inputs: (f) => { inp(f, 40008).inRows = -1; } }, [9]],
    ["a row of weight 0 (its type's sum kept)", { inputs: (f) => { row(f, 60310, GF1)[2] = 0; row(f, 60312, GF1)[2] = 22; } }, [9]],
    ["a row of weight 10.5 (its type's sum kept)", { inputs: (f) => { row(f, 60310, GF1)[2] = 10.5; row(f, 60312, GF1)[2] = 11.5; } }, [9]],
    ["a pair twice (40003's two rows both onto 10001)", { inputs: (f) => { row(f, 40003, GF2)[1] = GF1; } }, [9, 15]],
    ["an input with own synapses and no row", { inputs: (f) => { inp(f, 40001).inRows = 0; } }, [9]],
    ["a row's source that is no input (60310's input renamed)", { inputs: (f) => { inp(f, 60310).bodyId = 59999; } }, [9, 14, 15]],
    ["an input twice", { inputs: (f) => { f.inputs.push({ ...inp(f, 40011) }); f.inputCount += 1; } }, [9, 10, 13, 14, 15]],
    ["an input that is no row's source", { inputs: (f) => { f.inputs.push({ ...inp(f, 40011), bodyId: 49999 }); f.inputCount += 1; } }, [9, 10, 13, 15]],
    ["a row onto a body that is no GF", { inputs: (f) => { row(f, 60310, GF1)[1] = 30004; } }, [9, 14, 15]],
    ["the head's row count", { inputs: (f) => { f.rowCount += 1; } }, [9]],
    ["the head's input count", { inputs: (f) => { f.inputCount -= 1; } }, [9]],
    ["the head's GF count", { inputs: (f) => { f.gfCount = 3; } }, [9]],
    ["the unannotated count more than the inputs", { inputs: (f) => { f.unannotated = 1262; } }, [9]],
    ["... or not whole", { inputs: (f) => { f.unannotated = 0.5; } }, [9]],
    ["... or negative", { inputs: (f) => { f.unannotated = -1; } }, [9]],
    ["a world one synapse over, in every file", { world: (w) => { setW(w, 60300, GF1, 12); } }, [10]],
    ["a world a row short, in every file", { world: (w) => { w.edges = w.edges.filter((e) => !(e[0] === 60001 && e[1] === GF2)); } }, [10]],
    ["a world an input short, in every file (rows and synapses kept)", { world: (w) => { w.edges = w.edges.filter((e) => e[0] !== 61239); w.edges.push([61200, GF2, 39]); } }, [10]],
    ["a world a row short, in every file (inputs and synapses kept: 60001's 40 onto 10010 moved to 60003's row)", { world: (w) => { w.edges = w.edges.filter((e) => !(e[0] === 60001 && e[1] === GF2)); setW(w, 60003, GF2, 80); } }, [10]],
    ["a JO cell's row onto a GF with another weight in jo-outputs.json", { outputs: (o) => { o.edges.find((e) => e[0] === 20011 && e[1] === GF1)[2] = 21; } }, [11]],
    ["a JO cell's row onto a GF missing from jo-outputs.json", { outputs: (o) => { o.edges = o.edges.filter((e) => !(e[0] === 20001 && e[1] === GF2)); } }, [11]],
    ["an edge onto a GF in jo-outputs.json that the inputs lack", { outputs: (o) => { o.edges.push([20022, GF2, 1]); } }, [11]],
    ["a JO cell missing from jo-outputs.json, with its edges (its row onto a GF here by its type)", { outputs: (o) => { o.cells = o.cells.filter((c) => c.bodyId !== 20021); o.edges = o.edges.filter((e) => e[0] !== 20021); } }, [11]],
    ["a JO cell of jo-outputs.json typed otherwise in the inputs (its row onto a GF still a JO cell's)", { inputs: (f) => { inp(f, 20011).type = "SAD999"; } }, [15]],
    ["a circuit cell's row with another weight in the circuit", { circuit: (c) => { c.edges.find((e) => e[0] === 30001 && e[1] === GF1)[2] = 5; } }, [12]],
    ["a circuit edge onto a GF that the inputs lack", { circuit: (c) => { c.edges.push([30004, GF1, 2]); } }, [12]],
    ["the right GF's row onto the left missing from the circuit", { circuit: (c) => { c.edges = c.edges.filter((e) => !(e[0] === GF1 && e[1] === GF2)); } }, [12]],
    ["Q3's total another", { signs: (s) => { s.Q3.totalSynapses += 1; } }, [13]],
    ["Q3's input cells another", { signs: (s) => { s.Q3.inputCells -= 1; } }, [13]],
    ["a transmitter's synapses another", { signs: (s) => { s.Q3.byConsensusNt.gaba += 1; } }, [14]],
    ["a transmitter missing", { signs: (s) => { delete s.Q3.byConsensusNt.serotonin; } }, [14]],
    ["a type's cells another", { signs: (s) => { s.Q3.types.find((t) => t.type === "SAD107").cells = 3; } }, [15]],
    ["a type's synapses onto one GF another (its total with it)", { signs: (s) => { const t = s.Q3.types.find((x) => x.type === "SAD107"); t.perGiantFiber[String(GF2)] += 1; t.synapses += 1; } }, [15]],
    ["a type's total another", { signs: (s) => { s.Q3.types.find((x) => x.type === "SAD107").synapses += 1; } }, [15]],
    ["a type missing", { signs: (s) => { s.Q3.types = s.Q3.types.filter((t) => t.type !== "Ytp"); } }, [15]],
    ["a type there that no input has", { signs: (s) => { s.Q3.types.push({ type: "Zzz", synapses: 0, perGiantFiber: { [GF1]: 0, [GF2]: 0 }, cells: 0 }); } }, [15]],
    ["an LC cell's statusLabel another", { signs: (s) => { s.lcCells[0].statusLabel = "Orphan"; } }, [16]],
    ["an LC cell's side another", { signs: (s) => { s.lcCells[0].side = "R"; } }, [16]],
    ["an LC cell's type another", { signs: (s) => { s.lcCells[3].type = "LPLC2"; } }, [16]],
    ["an LC cell's transmitter another", { signs: (s) => { s.lcCells[1].consensus_nt = "gaba"; } }, [16]],
    ["an LC cell's synapses onto one GF another", { signs: (s) => { s.lcCells[2].synapses[String(GF1)] += 1; } }, [16]],
    ["an LC cell's total another", { signs: (s) => { s.lcCells[2].total += 1; } }, [16]],
    ["an LC cell missing", { signs: (s) => { s.lcCells.pop(); } }, [16]],
    ["a world an LC cell short, in every file (one LC4 typed LC4x)", { world: (w) => { cellOf(w, 60001).type = "LC4x"; } }, [16]],
    ["an input's own input less than its JO synapses", { inputs: (f) => { inp(f, 40001).inSynapses = 11; } }, [17]],
    ["the JO cell 20011's own input under its JO input", { inputs: (f) => { inp(f, 20011).inSynapses = 3; } }, [17]],
];
const missedOf = (f) => f.checks.map((x, i) => (x.held ? -1 : i)).filter((i) => i >= 0);
const aloneMiss = ALONE.filter(([, m, want]) => { const f = fetchOf(m); return f.held || !eq(missedOf(f), want) || f.checks.length !== 18; }).map(([k, m]) => `${k}: ${missedOf(fetchOf(m)).join(",")}`);
ok(`each of ${ALONE.length} faults makes FETCH miss exactly its own checks, and no other`, aloneMiss.length === 0, aloneMiss.slice(0, 4).join(" | "));
const covered = new Set(ALONE.flatMap(([, , want]) => want));
ok("every one of the eighteen checks is the only one missed by some fault", CHECKS.every((_, i) => ALONE.some(([, , want]) => eq(want, [i]))) && covered.size === 18);
const early = [[{ text: { inputs: "{" } }, "the inputs are inputs { gfs, rows, inputs }"], [{ inputs: (f) => { delete f.rows; } }, "the inputs are inputs { gfs, rows, inputs }"],
    [{ inputs: (f) => { f.gfs = null; } }, "the inputs are inputs { gfs, rows, inputs }"],
    [{ text: { outputs: "x" } }, "jo-outputs.json is outputs { cells, edges }"], [{ outputs: (o) => { delete o.edges; } }, "jo-outputs.json is outputs { cells, edges }"],
    [{ text: { circuit: "x" } }, "12a's circuit is a circuit { neurons, edges }"], [{ circuit: (c) => { delete c.neurons; } }, "12a's circuit is a circuit { neurons, edges }"],
    [{ text: { signs: "[" } }, "giant-fiber-input-signs.json is FOLLOW-UP 1's { giantFibers, Q3 { types, byConsensusNt }, lcCells }"],
    [{ signs: (s) => { delete s.lcCells; } }, "giant-fiber-input-signs.json is FOLLOW-UP 1's { giantFibers, Q3 { types, byConsensusNt }, lcCells }"],
    [{ signs: (s) => { s.Q3.byConsensusNt = null; } }, "giant-fiber-input-signs.json is FOLLOW-UP 1's { giantFibers, Q3 { types, byConsensusNt }, lcCells }"],
    [{ signs: (s) => { delete s.Q3.types; } }, "giant-fiber-input-signs.json is FOLLOW-UP 1's { giantFibers, Q3 { types, byConsensusNt }, lcCells }"]];
ok("inputs, outputs, a circuit or a signs file that are not what they should be: that one check, missed, and nothing else", early.every(([m, name]) => { const f = fetchOf(m); return !f.held && f.checks.length === 1 && f.checks[0].name === name && !f.checks[0].held; }),
    early.filter(([m, name]) => { const f = fetchOf(m); return !(f.checks.length === 1 && f.checks[0].name === name); }).map(([, name]) => name.slice(0, 40)).join(" | "));
ok("the record may be missing: FETCH misses, and does not throw", !Two.fetchCheck({ ...filesOf(), record: null }).held);

sec("7. The reader (readStage12aTwo) on made-up worlds: each row both ways, FETCH missed, and its lines");
const readOf = (m = {}, paths = { inputs: "I.json", record: "R.json" }) => AGG.readStage12aTwo({ ...filesOf(m), paths });
const A0 = readOf(), L0 = A0.lines;
ok("the head line: the stage, the section, the five files", L0[0] === "[flyDayStage12aTwoAgg] stage 12a″ (section 24): I.json, R.json, vendor/male-cns/jo-outputs.json, vendor/male-cns/ear-circuit.json, vendor/male-cns/giant-fiber-input-signs.json"
    && AGG.readStage12aTwo(filesOf()).lines[0] === "[flyDayStage12aTwoAgg] stage 12a″ (section 24): the inputs, the record, vendor/male-cns/jo-outputs.json, vendor/male-cns/ear-circuit.json, vendor/male-cns/giant-fiber-input-signs.json");
ok("FETCH HOLDS, then its eighteen checks, each held", L0[1] === "FETCH (integrity) HOLDS" && CHECKS.every((c, i) => L0[2 + i].startsWith(`  held   ${c}`)), L0.slice(1, 4).join(" | "));
ok("it returns the rows, the readings, the measures, the Brier score and FETCH", eq(A0.rows, Two.rowsOf(M0)) && eq(A0.readings, Two.readingsOf(Two.rowsOf(M0))) && eq(A0.measures, M0) && near(A0.brier.score, 0.6849 / 6) && A0.fetch.held);
const WANT_LINES = [
    "THE INPUTS: 1455 rows onto the two GFs from 1261 inputs (1 not in the annotations), 36735 synapses (10001: 8192, 10010: 28543); 1254 of the inputs are not JO cells (the intermediates)",
    "TWO-A (predicted) CAME: JO-A's two-step drive onto the GF D2 34.500 (E2 4.500, I2 23.750, O2 6.250) against its direct drive D1 3: 11.500 times (predicted: at least 10 times)",
    "A-INHIB (predicted) CAME: JO-A's I2 23.750 against its E2 4.500 (O2 6.250) (predicted: I2 greater than E2)",
    "B-EXCITE (predicted) CAME: JO-B's D1 60 + E2 25.515 = 85.515 against its I2 3.000 (O2 0.000) (predicted: D1 + E2 greater than I2)",
    "SONG-INHIB (predicted) CAME: JO-A and JO-B onto the left GF (10010): I2 18.875 (JO-A 16.875, JO-B 2.000) against their D1 22 (JO-A 2, JO-B 20): 0.858 of it; through 12a's circuit cells 2.375 of that I2 (12.6%) (predicted: I2 at least a quarter of D1, 5.500)",
    "OUTSIDE (predicted) CAME: JO-A's D2 through cells not in 12a's circuit 32.250 of its D2 34.500 (93.5%); through the circuit's cells 2.250 (6.5%) (predicted: at least half)",
    "WHAT THE READ CAN SAY (24.3's rules, fixed before the fetch; inferences, not verdicts):",
    "  TWO-A came: JO-A reaches the GF far more in two steps than in one",
    "  A-INHIB came with TWO-A: JO-A's two-step route to the GF runs mostly through inhibitory cells (GABA and glutamate are read as inhibitory by inference). As the wiring stands, JO-A would hold the escape neuron back in this male, not drive it. This read cannot say which of 23.8's readings 1 and 2 that fits",
    "  B-EXCITE came: JO-B's drive onto the GF is mostly excitatory, with its direct synapses (21.11) at its core",
    "  SONG-INHIB came: the song's two subgroups drive the left GF's inhibitory inputs at least a quarter as strongly as they drive the GF directly. 12b's SAFE row is then to be read with it: the inhibition 22.3 names as a candidate is in the wiring, at that size. 12a's circuit cells hold 2.375 of it (12.6%)",
    "  OUTSIDE came: most of JO-A's two-step route lies outside 12a's circuit, and so outside 12b's model",
    "  there is no verdict and no claim",
    "BRIER over 6 (FETCH and the five rows): 0.1142 (FETCH 0.93 -> 1, TWO-A 0.85 -> 1, A-INHIB 0.7 -> 1, B-EXCITE 0.95 -> 1, SONG-INHIB 0.25 -> 1, OUTSIDE 0.95 -> 1)",
    "REPORTED (24.3; not rows):",
    "  JO-A: onto 10001 D1 1, E2 2.500, I2 6.875, O2 4.250, D2 13.625; onto 10010 D1 2, E2 2.000, I2 16.875, O2 2.000, D2 20.875; onto the GF (both) D1 3, E2 4.500, I2 23.750, O2 6.250, D2 34.500",
    "  JO-B: onto 10001 D1 40, E2 13.500, I2 1.000, O2 0.000, D2 14.500; onto 10010 D1 20, E2 12.015, I2 2.000, O2 0.000, D2 14.015; onto the GF (both) D1 60, E2 25.515, I2 3.000, O2 0.000, D2 28.515",
    "  the other JO: onto 10001 D1 1, E2 0.000, I2 0.625, O2 1.000, D2 1.625; onto 10010 D1 0, E2 0.000, I2 0.625, O2 0.000, D2 0.625; onto the GF (both) D1 1, E2 0.000, I2 1.250, O2 1.000, D2 2.250",
    "  JO-A's 20 largest intermediate types by their terms onto the GF (term; transmitters of the cells it reaches; cells; synapses from JO-A; their input; onto 10001, 10010): SAD107 18.000; gaba 2; 2; 16; 24; 6, 22 | CB0307 4.000; gaba 1; 1; 8; 16; 4, 4 | DA1x 4.000; dopamine 1; 1; 4; 8; 8, 0 | SAD064 4.000; acetylcholine 1; 1; 4; 32; 16, 16 | Ytp 2.000; unclear 1; 1; 2; 4; 0, 4 | SAD051_a 1.000; glutamate 1; 1; 4; 32; 0, 8 | AMMC-A1 0.750; gaba 1; 1; 3; 16; 2, 2 | CB1078 0.500; acetylcholine 1; 1; 2; 16; 4, 0 | (untyped) 0.250; unknown 1; 1; 1; 8; 2, 0 | DNp01 0.000; acetylcholine 1; 1; 1; 8192; 0, 3",
    "  JO-B's 20 largest intermediate types by their terms onto the GF (term; transmitters of the cells it reaches; cells; synapses from JO-B; their input; onto 10001, 10010): SAD064 24.000; acetylcholine 1; 1; 24; 32; 16, 16 | CB0307 2.000; gaba 1; 1; 4; 16; 4, 4 | CB1078 1.500; acetylcholine 1; 1; 6; 16; 4, 0 | SAD051_a 1.000; glutamate 1; 1; 4; 32; 0, 8 | DNp01 0.015; acetylcholine 1; 1; 40; 8192; 0, 3",
    "  each JO-A type's D2 onto the GF by sign: JO-A-unclear E2 0.000, I2 6.000, O2 2.000, D2 8.000; JO-A1 E2 4.500, I2 8.750, O2 2.250, D2 15.500; JO-A2 E2 0.000, I2 9.000, O2 2.000, D2 11.000",
    "  each JO-B type's D2 onto the GF by sign: JO-B1 E2 17.515, I2 2.000, O2 0.000, D2 19.515; JO-B2 E2 8.000, I2 1.000, O2 0.000, D2 9.000",
    "  the GF 10001's inputs by transmitter (synapses, share, cells): acetylcholine 4704 (57.4%), 407; gaba 2168 (26.5%), 199; glutamate 1100 (13.4%), 100; unknown 211 (2.6%), 20; dopamine 8 (0.1%), 1; serotonin 1 (0.0%), 1",
    "  the GF 10010's inputs by transmitter (synapses, share, cells): acetylcholine 15970 (56.0%), 405; gaba 7868 (27.6%), 200; glutamate 3921 (13.7%), 101; unknown 780 (2.7%), 20; unclear 4 (0.0%), 1",
    "  JO-A's D2 through 12a's circuit cells: 2.250 of 34.500 (6.5%); onto 10010 I2 1.375, onto 10001 I2 0.375; through 30002 SAD051_a (glutamate) 1.000, 30003 AMMC-A1 (gaba) 0.750, 30001 CB1078 (acetylcholine) 0.500, 10001 DNp01 (acetylcholine) 0.000",
    "  JO-B's D2 through 12a's circuit cells: 2.515 of 28.515 (8.8%); onto 10010 I2 1.000, onto 10001 I2 0.000; through 30001 CB1078 (acetylcholine) 1.500, 30002 SAD051_a (glutamate) 1.000, 10001 DNp01 (acetylcholine) 0.015",
    "  the other JO's D2 through 12a's circuit cells: 1.250 of 2.250 (55.6%); onto 10010 I2 0.625, onto 10001 I2 0.625; through 30003 AMMC-A1 (gaba) 1.250, 10001 DNp01 (acetylcholine) 0.000",
    `  the file: 2 GFs (DNp01), 1455 rows, 1261 inputs (1 not in the annotations), of 25568639 rows read twice; fetched ${AT}`];
const L0rest = L0.slice(2 + CHECKS.length), lineMiss = WANT_LINES.map((l, i) => (l === L0rest[i] ? null : `${i}: ${String(L0rest[i]).slice(0, 200)}`)).filter(Boolean);
ok(`the lines after FETCH's are the ${WANT_LINES.length} written here, one by one and no more`, lineMiss.length === 0 && L0rest.length === WANT_LINES.length, lineMiss.slice(0, 3).join(" || ") || `${L0rest.length} lines`);
const ROWLINE = REG.rows;
const stateOf = (L) => ROWLINE.map((r) => { const l = L.find((x) => x.startsWith(`${r} (predicted) `)); return l ? (l.slice(r.length + 13).startsWith("CAME") ? "CAME" : l.slice(r.length + 13).startsWith("DID NOT COME") ? "DID NOT COME" : "?") : "none"; });
const VARIANTS = [
    ["TWO-A alone did not come (20001 onto 10010 4; a filler's 2 less)", { world: (w) => { setW(w, 20001, GF2, 4); setW(w, 61239, GF2, 37); } }, "TWO-A", [
        "TWO-A (predicted) DID NOT COME: JO-A's two-step drive onto the GF D2 34.500 (E2 4.500, I2 23.750, O2 6.250) against its direct drive D1 5: 6.900 times (predicted: at least 10 times)",
        "  TWO-A did not come: JO-A has no strong route to the GF in two steps either",
        "  the route's sign is not read: 24.3 reads A-INHIB only with TWO-A, which did not come (A-INHIB came)",
        "BRIER over 6 (FETCH and the five rows): 0.2308 (FETCH 0.93 -> 1, TWO-A 0.85 -> 0, A-INHIB 0.7 -> 1, B-EXCITE 0.95 -> 1, SONG-INHIB 0.25 -> 1, OUTSIDE 0.95 -> 1)"]],
    ["A-INHIB alone did not come (SAD107's 40001 acetylcholine)", { world: (w) => { cellOf(w, 40001).nt = "acetylcholine"; } }, "A-INHIB", [
        "A-INHIB (predicted) DID NOT COME: JO-A's I2 11.750 against its E2 16.500 (O2 6.250) (predicted: I2 greater than E2)",
        "  A-INHIB did not come: JO-A's two-step route to the GF does not run mostly through inhibitory cells (its I2 is not greater than its E2)",
        "BRIER over 6 (FETCH and the five rows): 0.1808 (FETCH 0.93 -> 1, TWO-A 0.85 -> 1, A-INHIB 0.7 -> 0, B-EXCITE 0.95 -> 1, SONG-INHIB 0.25 -> 1, OUTSIDE 0.95 -> 1)"]],
    ["B-EXCITE alone did not come (SAD064 glutamate; JO-B1 onto 10001 1 each; a filler's 38 more)", { world: (w) => { cellOf(w, 40004).nt = "glutamate"; setW(w, 20011, GF1, 1); setW(w, 20012, GF1, 1); setW(w, 61238, GF1, 49); } },
        "B-EXCITE", [
            "B-EXCITE (predicted) DID NOT COME: JO-B's D1 22 + E2 1.501 = 23.501 against its I2 27.000 (O2 0.000) (predicted: D1 + E2 greater than I2)",
            "  B-EXCITE did not come: JO-B's inhibitory two-step drive onto the GF is at least its direct and excitatory drive together",
            "BRIER over 6 (FETCH and the five rows): 0.2641 (FETCH 0.93 -> 1, TWO-A 0.85 -> 1, A-INHIB 0.7 -> 1, B-EXCITE 0.95 -> 0, SONG-INHIB 0.25 -> 1, OUTSIDE 0.95 -> 1)"]],
    ["SONG-INHIB alone did not come (JO-B2 onto 10010 40 each; two fillers 30 less each)", { world: (w) => { setW(w, 20013, GF2, 40); setW(w, 20014, GF2, 40); setW(w, 61239, GF2, 9); setW(w, 61237, GF2, 9); } },
        "SONG-INHIB", [
            "SONG-INHIB (predicted) DID NOT COME: JO-A and JO-B onto the left GF (10010): I2 18.875 (JO-A 16.875, JO-B 2.000) against their D1 82 (JO-A 2, JO-B 80): 0.230 of it; through 12a's circuit cells 2.375 of that I2 (12.6%) (predicted: I2 at least a quarter of D1, 20.500)",
            "  SONG-INHIB did not come: the song's two subgroups drive the left GF's inhibitory inputs less than a quarter as strongly as they drive the GF directly (12a's circuit cells hold 2.375 of what there is, 12.6%)",
            "BRIER over 6 (FETCH and the five rows): 0.0308 (FETCH 0.93 -> 1, TWO-A 0.85 -> 1, A-INHIB 0.7 -> 1, B-EXCITE 0.95 -> 1, SONG-INHIB 0.25 -> 0, OUTSIDE 0.95 -> 1)"]],
    ["OUTSIDE alone did not come (the two SAD107 cells typed AMMC-A1: in the circuit)", { world: (w) => { for (const b of [40001, 40002]) cellOf(w, b).type = "AMMC-A1"; } }, "OUTSIDE", [
        "OUTSIDE (predicted) DID NOT COME: JO-A's D2 through cells not in 12a's circuit 14.250 of its D2 34.500 (41.3%); through the circuit's cells 20.250 (58.7%) (predicted: at least half)",
        "  OUTSIDE did not come: more than half of JO-A's two-step route passes through 12a's circuit cells, which 12b's model holds",
        "BRIER over 6 (FETCH and the five rows): 0.2641 (FETCH 0.93 -> 1, TWO-A 0.85 -> 1, A-INHIB 0.7 -> 1, B-EXCITE 0.95 -> 1, SONG-INHIB 0.25 -> 1, OUTSIDE 0.95 -> 0)"]],
];
for (const [name, m, rowName, lines] of VARIANTS) {
    const A = readOf(m), st = stateOf(A.lines), want = ROWLINE.map((r) => (r === rowName ? "DID NOT COME" : "CAME"));
    ok(`${name}: FETCH holds, that row's line says so, the other four came, and its lines are these`, A.fetch.held && eq(st, want) && lines.every((l) => A.lines.includes(l)) && A.rows[rowName] === false,
        `${st.join(", ")}; ${A.fetch.held ? "" : "FETCH missed; "}${lines.filter((l) => !A.lines.includes(l)).map((l) => l.slice(0, 90)).join(" | ")}`);
}
const AN = readOf({ world: (w) => { cellOf(w, 40002).nt = "glutamate"; } }), anLine = AN.lines.find((l) => l.startsWith("  JO-A's 20 largest intermediate types"));
ok("a type whose cells reached have two transmitters (SAD107's 40002 glutamate): the reader joins them with +, the most first, a tie by name", AN.fetch.held && !!anLine
    && anLine.includes("): SAD107 18.000; gaba 1 + glutamate 1; 2; 16; 24; 6, 22 | CB0307 4.000; gaba 1; 1; 8; 16; 4, 4 |"), anLine ? anLine.slice(0, 300) : "no line");
const AZ = readOf({ world: (w) => { w.edges = w.edges.filter(([a, b]) => !(a >= 20001 && a <= 20006 && b >= 30001 && b <= 49999)); w.edges = w.edges.filter((e) => !(e[0] === 20004 && e[1] === GF1)); w.edges.push([20004, GF2, 1]);
    setW(w, 61238, GF1, 12); setW(w, 61239, GF2, 38); } });
ok("a world in which JO-A has no two-step route (D2 0): TWO-A did not come, the sign is not read, and OUTSIDE holds with nothing on either side, and says so", AZ.fetch.held && AZ.measures.drive.joA.both.D2 === 0
    && AZ.rows["TWO-A"] === false && AZ.rows.OUTSIDE === true && ["TWO-A (predicted) DID NOT COME: JO-A's two-step drive onto the GF D2 0.000 (E2 0.000, I2 0.000, O2 0.000) against its direct drive D1 3: 0.000 times (predicted: at least 10 times)",
        "OUTSIDE (predicted) CAME: JO-A's D2 through cells not in 12a's circuit 0.000 of its D2 0.000 (none); through the circuit's cells 0.000 (none) (predicted: at least half)",
        "  the route's sign is not read: 24.3 reads A-INHIB only with TWO-A, which did not come (A-INHIB did not come)",
        "  OUTSIDE came: most of JO-A's two-step route lies outside 12a's circuit, and so outside 12b's model (JO-A has no two-step route: the row holds with nothing on either side)"].every((l) => AZ.lines.includes(l)),
    AZ.lines.filter((l) => /^(TWO-A|OUTSIDE) |route's sign|OUTSIDE came/.test(l)).map((l) => l.slice(0, 100)).join(" | "));
const AM = readOf({ record: (r) => { r.round = "fly-day-stage12a-jo"; } });
ok("FETCH missed: its checks, NOTHING IS READ, FETCH's Brier term alone, no row and no report", AM.lines[1] === "FETCH (integrity) MISSES" && AM.lines.length === 2 + CHECKS.length + 2
    && AM.lines[2 + 4] === "  MISSED the record is stage 12a″'s fetch (fly-day-stage12a-jo, section 24)" && AM.lines[2 + CHECKS.length] === "NOTHING IS READ (FETCH missed)"
    && AM.lines[3 + CHECKS.length] === "BRIER over 1 (FETCH alone: it missed, and nothing is read): 0.8649 (FETCH 0.93 -> 0)" && AM.rows === null && AM.readings === null && AM.measures === null
    && !AM.lines.some((l) => /^(TWO-A|THE INPUTS|REPORTED)/.test(l)), AM.lines.slice(-3).join(" | "));
const AE = AGG.readStage12aTwo({ ...filesOf(), inputsText: "{" });
ok("inputs that do not parse: one check missed, nothing read, no throw", AE.lines[1] === "FETCH (integrity) MISSES" && AE.lines[2] === "  MISSED the inputs are inputs { gfs, rows, inputs }" && AE.lines[3] === "NOTHING IS READ (FETCH missed)"
    && AE.lines.length === 5);

sec("8. The fetch's pure parts (tools/flyGfTwoStepFetch.mjs)");
ok("argsOf: --tables <dir> [--python <p>]; anything else is not ok", eq(FT.argsOf(["--tables", "d"]), { ok: true, tables: "d", python: "python3" }) && eq(FT.argsOf(["--tables", "d", "--python", "p"]), { ok: true, tables: "d", python: "p" })
    && [[], ["--tables"], ["--tables", "--python", "p"], ["--tables", "d", "--python"], ["--tables", "d", "--python", "--tables"], ["--tables", "d", "--dry"], ["d"]].every((a) => FT.argsOf(a).ok === false));
ok("extractCommand: python -I tools/maleCnsGfTwoStepExtract.py on the three tables in <dir>, the GF type DNp01, the name, the out", eq(FT.extractCommand("py", "T", "o.json"), ["py", ["-I", "tools/maleCnsGfTwoStepExtract.py",
    "--annotations", path.join("T", TABLES.annotations.file), "--weights", path.join("T", TABLES.weights.file), "--neurotransmitters", path.join("T", TABLES.neurotransmitters.file), "--gf", "DNp01", "--name", TW.name, "--out", "o.json"]]));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Sections 9 and 10: python3 -I with pyarrow, on made-up Feather tables
const py = spawnSync("python3", ["-I", "-c", "import pyarrow, pyarrow.feather, pyarrow.ipc, pyarrow.compute"], { encoding: "utf8" });
if (py.status !== 0) {
    skipped += 2; console.log("\n9. and 10.\n  SKIP  python3 has no pyarrow here: tools/maleCnsGfTwoStepExtract.py and the end-to-end run are not checked by this run");
    finish();
}

sec("9. tools/maleCnsGfTwoStepExtract.py (python3 -I) on made-up Feather tables");
const SCR = path.join(TMP, "scripts"), TAB = path.join(TMP, "tables"); fs.mkdirSync(SCR); fs.mkdirSync(TAB);
fs.writeFileSync(path.join(SCR, "mk.py"), [
    "import json, sys",
    "import pyarrow as pa, pyarrow.feather as pf",
    "spec, out = json.load(open(sys.argv[1])), sys.argv[2]",
    "T = {'int64': pa.int64(), 'int32': pa.int32(), 'float64': pa.float64()}",
    "for t in spec['tables']:",
    "    table = pa.table({c: pa.array(v, type=T.get(spec['types'].get(c, ''), pa.string())) for c, v in t['columns'].items()})",
    "    pf.write_feather(table, out + '/' + t['file'], compression='uncompressed', chunksize=t.get('chunk'))",
    "print('mk ok')", ""].join("\n"));
const annCols = (cs) => ({ superclass: cs.map((c) => c.superclass), type: cs.map((c) => c.type), statusLabel: cs.map((c) => c.statusLabel), bodyId: cs.map((c) => c.bodyId), rootSide: cs.map((c) => c.rootSide),
    instance: cs.map((c) => c.instance), flywireType: cs.map((c) => (c.type ? `fw_${c.type}` : null)), somaSide: cs.map((c) => c.somaSide) });
// 700 transmitter rows and 300 weight rows of bodies that are not the world's come first, as the release's tables hold many more bodies: a cell's row must be found wherever it is
const FAR = Array.from({ length: 700 }, (_, i) => 900001 + i);
const ntCols = (w, extra = []) => { const cs = [...w.cells.filter((c) => !c.ntMissing), ...extra]; return { predicted_nt: [...FAR.map(() => "gaba"), ...cs.map((c) => c.nt ?? "unclear")], body: [...FAR, ...cs.map((c) => c.bodyId)],
    cell_type: [...FAR.map(() => null), ...cs.map((c) => c.type)], predicted_nt_confidence: [...FAR.map(() => 0.9), ...cs.map(() => 0.8)], celltype_predicted_nt: [...FAR.map(() => "gaba"), ...cs.map((c) => c.nt)],
    consensus_nt: [...FAR.map(() => "gaba"), ...cs.map((c) => c.nt)], celltype_predicted_nt_confidence: [...FAR.map(() => 0.9), ...cs.map((c) => c.ntConfidence)], ground_truth: [...FAR.map(() => null), ...cs.map(() => null)] }; };
const wCols = (w, tpOver = new Map()) => { const tp = typePreOf(w), es = [...Array.from({ length: 300 }, (_, i) => [900001 + i, 900301 + i, 5]), ...[...w.edges].reverse()];
    return { weight: es.map((e) => e[2]), type_pre: es.map((e, i) => (tpOver.has(i) ? tpOver.get(i) : tp.get(e[0]) ?? null)), body_post: es.map((e) => e[1]), body_pre: es.map((e) => e[0]), type_post: es.map((e) => tp.get(e[1]) ?? null) }; };
const writeTables = (w, dir, extra = []) => {
    const spec = { types: { bodyId: "int64", body: "int64", body_pre: "int64", body_post: "int64", weight: "int32", predicted_nt_confidence: "float64", celltype_predicted_nt_confidence: "float64" },
        tables: [{ file: TABLES.annotations.file, columns: annCols([...annOf(w).values()]) }, { file: TABLES.neurotransmitters.file, columns: ntCols(w) }, { file: TABLES.weights.file, columns: wCols(w), chunk: 7 }, ...extra] };
    const sp = path.join(SCR, `spec-${path.basename(dir)}.json`); fs.writeFileSync(sp, JSON.stringify(spec));
    const r = spawnSync("python3", ["-I", path.join(SCR, "mk.py"), sp, dir], { encoding: "utf8" }); if (r.status !== 0) throw new Error(`mk.py: ${r.stderr}`);
};
const annList = [...annOf(W).values()], dupeOf = (b) => annCols([...annList, annList.find((c) => c.bodyId === b)]);
const twoTypes = new Map([[W.edges.length - 1 + 300 - W.edges.findIndex((e) => e[0] === 60001 && e[1] === GF2), "LC4b"]]);   // 60001's row onto 10010, as the reversed table holds it
writeTables(W, TAB, [{ file: "annotations-dupe-gf.feather", columns: dupeOf(GF2) }, { file: "annotations-dupe-input.feather", columns: dupeOf(40001) }, { file: "annotations-dupe-other.feather", columns: dupeOf(30004) },
    { file: "nt-dupe-input.feather", columns: ntCols(W, [cellOf(W, 40001)]) }, { file: "weights-two-types.feather", columns: wCols(W, twoTypes), chunk: 7 }]);
const tp = (k) => path.join(TAB, TABLES[k].file), ROWS = W.edges.length + 300;
const MADE = Object.fromEntries(TNAMES.map((k) => [k, { file: TABLES[k].file, sha256: shaFile(tp(k)), ...(k === "weights" ? { rows: ROWS } : {}) }]));
const ext = (args) => spawnSync("python3", ["-I", path.join(ENG, "tools", "maleCnsGfTwoStepExtract.py"), ...args], { encoding: "utf8", timeout: 120000 });
const stdArgs = (out, o = {}) => ["--annotations", o.annotations ?? tp("annotations"), "--weights", o.weights ?? tp("weights"), "--neurotransmitters", o.nt ?? tp("neurotransmitters"),
    ...(o.noGf ? [] : ["--gf", o.gf ?? "DNp01"]), "--name", "made up", "--out", out];
const x1 = path.join(TMP, "x1.json"), r1 = ext(stdArgs(x1)), X1 = r1.status === 0 ? JSON.parse(fs.readFileSync(x1, "utf8")) : null, want = inputsOf(W, MADE);
ok("the extract runs (exit 0) and writes inputs", r1.status === 0 && !!X1, (r1.stdout + r1.stderr).replace(/\n/g, " | ").slice(-300));
const x1Text = r1.status === 0 ? fs.readFileSync(x1, "utf8") : "";
ok("its file is one line of JSON, ending in one newline", x1Text.endsWith("}\n") && x1Text.indexOf("\n") === x1Text.length - 1, JSON.stringify(x1Text.slice(-40)));
ok("its GFs: the two DNp01s, sorted, each with its annotation and transmitter", !!X1 && eq(X1.gfs, want.gfs), X1 ? JSON.stringify(X1.gfs).slice(0, 300) : "");
ok("its rows: every row onto them, 1,455, sorted, across the weights' record batches; none from the far bodies", !!X1 && eq(X1.rows, want.rows) && X1.rows.length === 1455 && !X1.rows.some((r) => r[0] >= 900001),
    X1 ? `${X1.rows.length}` : "");
ok("its inputs: 1,261, sorted, with the annotation (all none for the one no annotation holds), the type_pre, the transmitter (none where it has no row), the own input and its rows", !!X1 && eq(X1.inputs, want.inputs)
    && eq(X1.inputs.find((x) => x.bodyId === 40007), { bodyId: 40007, type: null, instance: null, somaSide: null, rootSide: null, statusLabel: null, typePre: null, nt: null, inSynapses: 8, inRows: 3 })
    && X1.inputs.find((x) => x.bodyId === GF1).inSynapses === 8192 && X1.inputs.find((x) => x.bodyId === GF1).inRows === 728, X1 ? JSON.stringify(X1.inputs.find((x, i) => !eq(x, want.inputs[i])) ?? null).slice(0, 300) : "");
ok("its sources: the three tables' names and sha256, all the weights' rows read", !!X1 && eq(X1.sources, MADE));
ok("its head: the dataset, the server, the time it ran, the licence, the name, the GF type, the counts, in order", !!X1 && X1.dataset === "male-cns:v1.0" && X1.server === TABLES.url && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d/.test(X1.fetchedAt)
    && X1.name === "made up" && X1.gfType === "DNp01" && X1.gfCount === 2 && X1.rowCount === 1455 && X1.inputCount === 1261 && X1.unannotated === 1 && /^CC-BY-4\.0/.test(X1.license)
    && eq(Object.keys(X1), ["dataset", "server", "fetchedAt", "license", "citation", "name", "gfType", "sources", "gfCount", "rowCount", "inputCount", "unannotated", "gfs", "rows", "inputs"]));
ok("it prints its counts, and no weight", r1.stdout.trim().replace(/\\/g, "/") === `[maleCnsGfTwoStepExtract] ${x1.replace(/\\/g, "/")}: 2 Giant Fibers (DNp01), 1455 rows onto them from 1261 inputs (1 not in the annotations), each input's own input summed, of ${ROWS} rows read twice`,
    r1.stdout.trim().slice(0, 300));
const x2 = path.join(TMP, "x2.json"), r2 = ext(stdArgs(x2));
ok("run twice it gives the same inputs but for fetchedAt", r2.status === 0 && canon(fs.readFileSync(x1, "utf8")) === canon(fs.readFileSync(x2, "utf8")) && Ear.canonicalCircuit(fs.readFileSync(x1, "utf8")) === canon(fs.readFileSync(x2, "utf8")));
const stops = [
    ["no --gf", stdArgs(path.join(TMP, "s1.json"), { noGf: true }), /STOP: give --gf$/m, "s1"],
    ["an empty --gf", stdArgs(path.join(TMP, "s2.json"), { gf: "" }), /STOP: give --gf$/m, "s2"],
    ["a type of one body", stdArgs(path.join(TMP, "s3.json"), { gf: "CB1078" }), /STOP: the annotations hold 1 bodies of type CB1078, not two$/m, "s3"],
    ["a type of 150 bodies", stdArgs(path.join(TMP, "s3b.json"), { gf: "LC4" }), /STOP: the annotations hold 152 bodies of type LC4, not two$/m, "s3b"],
    ["two bodies that no row reaches", stdArgs(path.join(TMP, "s4.json"), { gf: "JO-A1" }), /STOP: no row is onto the bodies of type JO-A1$/m, "s4"],
    ["a GF twice in the annotations", stdArgs(path.join(TMP, "s5.json"), { annotations: path.join(TAB, "annotations-dupe-gf.feather") }), /STOP: a Giant Fiber is in the annotations twice$/m, "s5"],
    ["an input twice in the annotations", stdArgs(path.join(TMP, "s6.json"), { annotations: path.join(TAB, "annotations-dupe-input.feather") }), /STOP: an input is in the annotations twice$/m, "s6"],
    ["an input twice in the transmitter table", stdArgs(path.join(TMP, "s7.json"), { nt: path.join(TAB, "nt-dupe-input.feather") }), /STOP: an input or a Giant Fiber is in the transmitter table twice$/m, "s7"],
    ["an input's rows with two type_pre", stdArgs(path.join(TMP, "s8.json"), { weights: path.join(TAB, "weights-two-types.feather") }), /STOP: an input's rows give two type_pre$/m, "s8"]];
const sMiss = stops.filter(([, args, re, out]) => { const r = ext(args); return !(r.status === 2 && re.test(r.stdout) && !fs.existsSync(path.join(TMP, `${out}.json`))); }).map(([k]) => k);
ok("it stops (exit 2, writing nothing) on no --gf or an empty one, a type of one or 152 bodies, two that no row reaches, a GF or an input twice in the annotations or the transmitter table, an input with two type_pre",
    sMiss.length === 0, sMiss.join(", "));
const xo = path.join(TMP, "xo.json"), ro = ext(stdArgs(xo, { annotations: path.join(TAB, "annotations-dupe-other.feather") }));
const XO = ro.status === 0 ? JSON.parse(fs.readFileSync(xo, "utf8")) : null;
ok("a body that is neither a GF nor an input twice in the annotations does not stop it, and changes nothing but the annotations' name and sha256", !!XO
    && eq(XO.sources.annotations, { file: "annotations-dupe-other.feather", sha256: shaFile(path.join(TAB, "annotations-dupe-other.feather")) })
    && canon(JSON.stringify({ ...XO, sources: X1.sources })) === canon(fs.readFileSync(x1, "utf8")), (ro.stdout + ro.stderr).slice(-200));

sec("10. End to end, as copies in a temporary directory: the three files by their own extracts, the fetch (EAR's sha256 set to the made-up tables') and the reader");
const COPY = ["brain/flyGfTwoStep.mjs", "brain/flyJoOut.mjs", "tools/flyGfTwoStepFetch.mjs", "tools/flyEarFetch.mjs", "tools/maleCnsGfTwoStepExtract.py", "tools/maleCnsEarExtract.py", "tools/maleCnsJoOutExtract.py",
    "tools/maleCnsGfInputs.py", "tools/flyDayStage12aTwoAgg.mjs"];
const mkE2e = (name, patch, withFiles = false) => {   // withFiles: the three committed files, made by their own extracts (only the copy whose reader runs needs them)
    const root = path.join(TMP, name); for (const dd of ["brain", "tools", "vendor/male-cns", "tables"]) fs.mkdirSync(path.join(root, dd), { recursive: true });
    let ear = read("brain/flyEar.mjs"), applied = 0;
    if (patch) for (const [from, to] of patch) { applied += ear.split(from).length - 1 === 1 ? 1 : 0; ear = ear.replace(from, () => to); }
    fs.writeFileSync(path.join(root, "brain/flyEar.mjs"), ear);
    for (const f of COPY) fs.copyFileSync(path.join(ENG, f), path.join(root, f));
    for (const k of TNAMES) fs.copyFileSync(tp(k), path.join(root, "tables", TABLES[k].file));
    const t = (k) => path.join(root, "tables", TABLES[k].file), run = (tool, args) => spawnSync("python3", ["-I", path.join(root, "tools", tool), ...args], { encoding: "utf8", timeout: 120000 });
    const three = ["--annotations", t("annotations"), "--weights", t("weights"), "--neurotransmitters", t("neurotransmitters")];
    const made = !withFiles ? [] : [run("maleCnsEarExtract.py", [...three, "--prefixes", SEL.slice(0, 2).join(","), "--types", SEL.slice(2).join(","), "--name", "made up", "--out", path.join(root, FILES.circuit)]),
        run("maleCnsJoOutExtract.py", [...three, "--prefix", "JO-", "--name", "made up", "--out", path.join(root, FILES.outputs)]), run("maleCnsGfInputs.py", [...three, "--out", path.join(root, FILES.signs)])];
    return { root, applied, made };
};
const PATCH = [...TNAMES.map((k) => [`sha256: "${TABLES[k].sha256}"`, `sha256: "${MADE[k].sha256}"`]), [`rows: ${TABLES.weights.rows} }`, `rows: ${ROWS} }`]];
const e2e = mkE2e("e2e", PATCH, true), at = (rel) => path.join(e2e.root, rel), J = (rel) => JSON.parse(fs.readFileSync(at(rel), "utf8"));
ok("the copy's EAR takes the made-up tables' sha256 and rows (each change applied once)", e2e.applied === 4);
ok("the copy's three files are made by their own extracts from the same tables (each exit 0)", e2e.made.length === 3 && e2e.made.every((r) => r.status === 0), e2e.made.map((r) => `${r.status} ${(r.stdout + r.stderr).slice(-120)}`).join(" | "));
const CX = J(FILES.circuit), OX = J(FILES.outputs), SX = J(FILES.signs), wantC = circuitOf(W, MADE), wantO = outputsOf(W, MADE), wantS = signsOf(W, MADE);
ok("the copy's 12a circuit is the one this gate writes from the world (24 cells, every edge among them)", eq(CX.neurons, wantC.neurons) && eq(CX.edges, wantC.edges) && eq(CX.sources, MADE) && CX.neurons.length === 24,
    `${CX.neurons.length}, ${CX.edges.length}`);
ok("the copy's jo-outputs.json is the one this gate writes (12 cells, their edges and targets)", eq(OX.cells, wantO.cells) && eq(OX.edges, wantO.edges) && eq(OX.targets, wantO.targets) && eq(OX.sources, MADE),
    `${OX.cells.length}, ${OX.edges.length}, ${OX.targets.length}`);
const proj = (s) => ({ tables: s.tables, gfs: s.giantFibers.map((g) => [g.bodyId, g.instance, g.side, g.statusLabel]), total: s.Q3.totalSynapses, cells: s.Q3.inputCells, bynt: s.Q3.byConsensusNt,
    types: s.Q3.types.map((t) => [t.type, t.synapses, t.perGiantFiber, t.cells]), lc: s.lcCells.map((c) => [c.bodyId, c.type, c.side, c.statusLabel, c.synapses, c.total, c.consensus_nt]) });
ok("the copy's giant-fiber-input-signs.json, by FOLLOW-UP 1's own tool, has the fields FETCH reads as this gate writes them", eq(proj(SX), proj(wantS)), JSON.stringify(proj(SX)).slice(0, 200));
const node = (root, rel, args) => spawnSync(process.execPath, [path.join(root, rel), ...args], { cwd: root, encoding: "utf8", timeout: 300000 });
const fr = node(e2e.root, "tools/flyGfTwoStepFetch.mjs", ["--tables", path.join(e2e.root, "tables")]);
const iPath = at(FILES.inputs), rPath = at(FILES.fetch), rec = fr.status === 0 && fs.existsSync(rPath) ? JSON.parse(fs.readFileSync(rPath, "utf8")) : null;
ok("the fetch's copy runs: the three tables PROVENANCE.md's (the copy's), the extract twice, the inputs and the record written", fr.status === 0 && fs.existsSync(iPath) && !!rec
    && fr.stdout.includes("the two extracts are the same but for fetchedAt") && TNAMES.every((k) => fr.stdout.includes(`[flyGfTwoStepFetch] ${TABLES[k].file}: ${fs.statSync(tp(k)).size} bytes, sha256 ${MADE[k].sha256} -- PROVENANCE.md's`)),
    (fr.stdout + fr.stderr).replace(/\n/g, " | ").slice(-400));
const ex1 = path.join(e2e.root, "tables", "gf-two-step-1.json");
ok("the inputs are the first extract, byte for byte; the record holds the tables, both extracts, the inputs' sha256, the command and the versions", !!rec && fs.readFileSync(iPath, "utf8") === fs.readFileSync(ex1, "utf8")
    && rec.round === "fly-day-stage12a-two" && rec.section === 24 && eq(rec.tables, Object.fromEntries(TNAMES.map((k) => [k, { file: TABLES[k].file, bytes: fs.statSync(tp(k)).size, sha256: MADE[k].sha256 }])))
    && rec.url === TABLES.url && rec.extracts.length === 2 && rec.extracts[0].canonical === rec.extracts[1].canonical && rec.extracts[0].canonical === shaText(canon(fs.readFileSync(iPath, "utf8")))
    && rec.extracts[0].sha256 === shaFile(ex1) && rec.extracts.every((x) => x.printed.startsWith("[maleCnsGfTwoStepExtract] ") && x.printed.includes(": 2 Giant Fibers (DNp01), 1455 rows onto them from 1261 inputs") && x.seconds >= 0)
    && eq(rec.inputs, { path: FILES.inputs, sha256: shaFile(iPath) }) && rec.command === ["python", ...FT.extractCommand("python", "<tables>", "<out>")[1]].join(" ")
    && /^Python 3\./.test(rec.python) && /^\d+\.\d+/.test(rec.pyarrow) && typeof rec.when === "string" && rec.what === "the fetch of vendor/male-cns/gf-two-step.json (24.2)", rec ? JSON.stringify(rec).slice(0, 300) : "");
const ar = node(e2e.root, "tools/flyDayStage12aTwoAgg.mjs", [iPath, rPath]), AL = ar.stdout.trim().split("\n");
ok("the reader's copy reads them (and the copy's three files): FETCH HOLDS, the five rows came, the Brier over 6", ar.status === 0 && AL[1] === "FETCH (integrity) HOLDS" && AL.filter((l) => / \(predicted\) CAME: /.test(l)).length === 5
    && AL.some((l) => l.startsWith("BRIER over 6 (FETCH and the five rows): 0.1142 ")) && AL[0] === `[flyDayStage12aTwoAgg] stage 12a″ (section 24): ${iPath}, ${rPath}, ${FILES.outputs}, ${FILES.circuit}, ${FILES.signs}`,
    (ar.stdout + ar.stderr).replace(/\n/g, " | ").slice(-300));
const from = (L) => L.slice(L.findIndex((l) => l.startsWith("THE INPUTS")), -1);
ok("its lines from THE INPUTS on are those of the world this gate writes (the python's files read as the gate's)", eq(from(AL), from(L0)) && from(L0).length === WANT_LINES.length - 1, `${from(AL).length} and ${from(L0).length}`);
const u1 = node(e2e.root, "tools/flyDayStage12aTwoAgg.mjs", []), u2 = node(e2e.root, "tools/flyDayStage12aTwoAgg.mjs", [iPath, rPath, "x"]), u3 = node(e2e.root, "tools/flyGfTwoStepFetch.mjs", []);
ok("the reader without its two files, or with three, and the fetch without --tables: usage, exit 2", u1.status === 2 && /usage/.test(u1.stderr) && u2.status === 2 && /usage/.test(u2.stderr) && u3.status === 2 && /usage/.test(u3.stderr));
const bad = mkE2e("e2e-bad", null), br = node(bad.root, "tools/flyGfTwoStepFetch.mjs", ["--tables", path.join(bad.root, "tables")]);
ok("the fetch's copy with the real sha256 refuses the made-up tables: exit 1, nothing written, no extract run", br.status === 1 && /a table is not PROVENANCE\.md's: nothing is written/.test(br.stderr)
    && !fs.existsSync(path.join(bad.root, FILES.inputs)) && !fs.existsSync(path.join(bad.root, FILES.fetch)) && !fs.existsSync(path.join(bad.root, "tables", "gf-two-step-1.json")), (br.stdout + br.stderr).replace(/\n/g, " | ").slice(-300));
const gone = mkE2e("e2e-gone", PATCH); fs.rmSync(path.join(gone.root, "tables", TABLES.weights.file));
const gr = node(gone.root, "tools/flyGfTwoStepFetch.mjs", ["--tables", path.join(gone.root, "tables")]);
ok("a table not there: exit 1, it says where to fetch it, nothing written", gr.status === 1 && gr.stderr.includes(`is not there: fetch it by hand from ${TABLES.url}${TABLES.weights.file}`) && !fs.existsSync(path.join(gone.root, FILES.inputs)));
if (process.platform === "win32") console.log("  ----  not run on Windows: the two fetches with a made-up python, which is a script started by its first line"); else {
const fake = path.join(SCR, "fakepy.cjs");
fs.writeFileSync(fake, "#!/usr/bin/env node\nconst a = process.argv.slice(2), i = a.indexOf('--out');\nif (i < 0) process.exit(1);\nrequire('fs').writeFileSync(a[i + 1], JSON.stringify({ n: Math.random(), fetchedAt: 'x' }) + '\\n');\nconsole.log('fake');\n");
fs.chmodSync(fake, 0o755);
const diff = mkE2e("e2e-diff", PATCH), dr = node(diff.root, "tools/flyGfTwoStepFetch.mjs", ["--tables", path.join(diff.root, "tables"), "--python", fake]);
ok("two extracts that differ: exit 1, nothing written", dr.status === 1 && /the two extracts differ \(beyond fetchedAt\): nothing is written/.test(dr.stderr) && !fs.existsSync(path.join(diff.root, FILES.inputs))
    && !fs.existsSync(path.join(diff.root, FILES.fetch)), (dr.stdout + dr.stderr).replace(/\n/g, " | ").slice(-300));
const failPy = path.join(SCR, "failpy.cjs"); fs.writeFileSync(failPy, "#!/usr/bin/env node\nconsole.log('[x] STOP: made up');\nprocess.exit(2);\n"); fs.chmodSync(failPy, 0o755);
const fl = mkE2e("e2e-fail", PATCH), flr = node(fl.root, "tools/flyGfTwoStepFetch.mjs", ["--tables", path.join(fl.root, "tables"), "--python", failPy]);
ok("an extract that fails: exit 1, its output shown, nothing written", flr.status === 1 && /the extract \(run 1\) exited 2: \[x\] STOP: made up/.test(flr.stderr) && !fs.existsSync(path.join(fl.root, FILES.inputs)));
}
const SX2 = clone(SX); SX2.lcCells[0].statusLabel = "Orphan"; fs.writeFileSync(at(FILES.signs), JSON.stringify(SX2));
const fr3 = node(e2e.root, "tools/flyDayStage12aTwoAgg.mjs", [iPath, rPath]);
ok("the reader's copy reads giant-fiber-input-signs.json from its place: one LC cell's statusLabel changed there, FETCH misses and nothing is read", fr3.status === 0 && fr3.stdout.includes("FETCH (integrity) MISSES")
    && fr3.stdout.includes("NOTHING IS READ (FETCH missed)") && fr3.stdout.includes("  MISSED each of giant-fiber-input-signs.json's 311 LC cells"), (fr3.stdout + fr3.stderr).replace(/\n/g, " | ").slice(-300));
fs.writeFileSync(at(FILES.signs), JSON.stringify(SX)); fs.writeFileSync(at(FILES.outputs), JSON.stringify({ ...OX, edges: OX.edges.filter((e) => !(e[0] === 20011 && e[1] === GF1)) }));
const fr4 = node(e2e.root, "tools/flyDayStage12aTwoAgg.mjs", [iPath, rPath]);
ok("... and jo-outputs.json from its place: one JO row onto a GF gone there, FETCH misses", fr4.status === 0 && fr4.stdout.includes("  MISSED every row onto a Giant Fiber from a JO cell is jo-outputs.json's")
    && fr4.stdout.includes("NOTHING IS READ (FETCH missed)"), (fr4.stdout + fr4.stderr).replace(/\n/g, " | ").slice(-300));
fs.writeFileSync(at(FILES.outputs), JSON.stringify(OX)); fs.writeFileSync(at(FILES.circuit), JSON.stringify({ ...CX, edges: CX.edges.filter((e) => !(e[0] === 30001 && e[1] === GF1)) }));
const fr5 = node(e2e.root, "tools/flyDayStage12aTwoAgg.mjs", [iPath, rPath]);
ok("... and the circuit from its place: one circuit row onto a GF gone there, FETCH misses", fr5.status === 0 && fr5.stdout.includes("  MISSED every row onto a Giant Fiber from a cell of 12a's circuit is the circuit's")
    && fr5.stdout.includes("NOTHING IS READ (FETCH missed)"), (fr5.stdout + fr5.stderr).replace(/\n/g, " | ").slice(-300));

finish();
