// WebGLEngine/tools/ship/flyJoOut-selfcheck.mjs -- UNNUMBERED. The PURE gate of stage 12a′, where JO-A's synapses go (brain/FLY_DAY_DEMO_WIP.md section 23): brain/flyJoOut.mjs (JOOUT against values
// written here and against the note's section 23 and PROVENANCE.md; the groups, sides, transmitters and classes; every count on a made-up world, against counts written here by hand; every row at its
// bound; the readings; the Brier score; FETCH and each of its checks), the reader tools/flyDayStage12aJoAgg.mjs (made-up worlds: each row both ways, FETCH missed, its lines), the fetch
// tools/flyJoOutFetch.mjs (its pure parts) and tools/maleCnsJoOutExtract.py (python3 -I, on made-up Feather tables that pyarrow writes here); then the three end to end, as COPIES in a temporary
// directory (the copy's brain/flyEar.mjs with EAR's sha256 set to the made-up tables', and the copy's 12a circuit made by its own tools/maleCnsEarExtract.py from the same made-up tables), so nothing is
// written into the engine and nothing in it is read but the code, the note and PROVENANCE.md.
// NOTHING HERE READS THE RELEASE'S TABLES, vendor/male-cns/jo-outputs.json OR vendor/male-cns/ear-circuit.json: every cell, type count and synapse is made up, the two Giant Fiber bodyIds aside (10001 and
// 10010, flyEar's gate's). Sections 9 and 10 are skipped, and say so, where python3 has no pyarrow.
// SABOTAGE LOG: tools/flyJoOutSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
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
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "flyJoOut-gate-"));
const finish = () => {
    finished = true; fs.rmSync(TMP, { recursive: true, force: true });
    console.log(`\n${n - fails}/${n} checks pass${skipped ? ` (${skipped} skipped: see above)` : ""}`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0);
};
const shaText = (s) => createHash("sha256").update(s).digest("hex"), shaFile = (p) => createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const clone = (x) => JSON.parse(JSON.stringify(x));
const near = (a, b) => typeof a === "number" && Math.abs(a - b) < 1e-12;

const Jo = await import("../../brain/flyJoOut.mjs");
const Ear = await import("../../brain/flyEar.mjs");
const AGG = await import("../flyDayStage12aJoAgg.mjs");
const FJ = await import("../flyJoOutFetch.mjs");
const J = Jo.JOOUT;

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Section 23's choices, written here again (not taken from the module)
const REG = { note: "brain/FLY_DAY_DEMO_WIP.md", section: 23, registeredAt: "61ff0b841", rows: ["FEW", "NT-FEW", "TYPED", "TOP-JO", "B-TYPE"] };
const CELLS = { jo: 672, joA: 50, joB: 88, joOther: 534 };
const FORECASTS = { FETCH: 0.95, FEW: 0.65, "NT-FEW": 0.80, TYPED: 0.65, "TOP-JO": 0.50, "B-TYPE": 0.40 };
const TABLES = { url: "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/",
    annotations: { file: "body-annotations-male-cns-v1.0-minconf-0.5.feather", sha256: "2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2" },
    weights: { file: "connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather", sha256: "5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e", rows: 25568639 },
    neurotransmitters: { file: "body-neurotransmitters-male-cns-v1.0.feather", sha256: "95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621" } };
const FILES = { outputs: "vendor/male-cns/jo-outputs.json", fetch: "brain/flyDay-stage12a-jo.fetch.json", circuit: "vendor/male-cns/ear-circuit.json" };
const TNAMES = ["annotations", "weights", "neurotransmitters"];
const GF1 = 10001, GF2 = 10010;

sec("1. JOOUT: section 23's fixed choices, written here again, and against the note and PROVENANCE.md");
ok("JOOUT's keys, in order", eq(Object.keys(J), ["registration", "prefix", "joA", "joB", "unclearA", "gf", "cells", "half", "forecasts", "tables", "files", "round", "name", "top"]), Object.keys(J).join(", "));
ok("the registration: the note's section 23, committed at 61ff0b841; the five rows, in order", eq(J.registration, REG));
ok("the cells' names: the prefix JO-, JO-A, JO-B, JO-A-unclear; the GF DNp01", J.prefix === "JO-" && J.joA === "JO-A" && J.joB === "JO-B" && J.unclearA === "JO-A-unclear" && J.gf === "DNp01");
ok("the counts: 672 JO cells, JO-A 50, JO-B 88, the other JO 534 (21.1)", eq(J.cells, CELLS) && CELLS.joA + CELLS.joB + CELLS.joOther === CELLS.jo);
ok("half is 2 (at most half, at least half); the report's largest target types are 20", J.half === 2 && J.top === 20);
ok("the forecasts (23.4)", eq(J.forecasts, FORECASTS));
ok("the tables: 12a's, as PROVENANCE.md records them, the same object as flyEar's", eq(J.tables, TABLES) && J.tables === Ear.EAR.tables);
ok("the files, the round and a name", eq(J.files, FILES) && J.round === "fly-day-stage12a-jo" && typeof J.name === "string" && J.name.includes("Johnston's organ") && J.name.includes("section 23"));
ok("all frozen", [J, J.registration, J.registration.rows, J.cells, J.forecasts, J.files].every(Object.isFrozen));
ok("GROUPS, CLASSES and NTS", eq(Jo.GROUPS, ["joA", "joB", "joOther"]) && eq(Jo.CLASSES, ["jo", "circuit", "elsewhere"]) && eq(Jo.NTS, ["acetylcholine", "none", "unclear"]) && [Jo.GROUPS, Jo.CLASSES, Jo.NTS].every(Object.isFrozen));
const prov = read("vendor/male-cns/PROVENANCE.md");
ok("PROVENANCE.md records the three tables' sha256 and the weights' 25,568,639 rows", TNAMES.every((k) => prov.includes(`\`${TABLES[k].sha256}\``)) && prov.includes(`sha256 \`${TABLES.weights.sha256}\` (25,568,639 rows)`));
const note = read("brain/FLY_DAY_DEMO_WIP.md"), at23 = note.indexOf("\n## 23. STAGE 12a′ REGISTRATION: where JO-A's synapses go"), end23 = at23 < 0 ? -1 : note.indexOf("\n## ", at23 + 1);
const s23 = at23 < 0 ? "" : note.slice(at23, end23 < 0 ? note.length : end23);
ok("the note has section 23, stage 12a′'s registration, with Keith's words", at23 >= 0 && s23.length > 5000 && s23.includes(`Keith: "then check where JO-A's synapses go")`));
const has = (list) => { const miss = list.filter((p) => !s23.includes(p)); return [miss.length === 0, miss.map((p) => p.slice(0, 60)).join(" | ")]; };
// 2026-12-24, at the merge: the rows below spread has() into ok(), which tools/ship/constantRows.mjs cannot read as a condition; this names the condition and asks the same thing.
const holds = (label, list) => { const [all, missing] = has(list); ok(label, all, missing); };
holds("23.2's fetch is the note's: the cells, the edges, the targets, the tool and the files", [
    'every body whose type begins "JO-": 21.1\'s 672, with each one\'s type, rootSide, statusLabel and predicted transmitter',
    "every row of the weights table whose presynaptic body is one of them, onto any body, with its weight",
    "each target body's type (none if untyped), instance, somaSide and rootSide, from the annotations",
    "a new `tools/maleCnsJoOutExtract.py`, after `tools/maleCnsEarExtract.py` (left as it is). It downloads nothing, stops when a body is in the annotations twice, and prints counts, no weight",
    "`vendor/male-cns/jo-outputs.json`. It runs twice, and the two must give the same bytes but for `fetchedAt`. It is committed unread with its record, `brain/flyDay-stage12a-jo.fetch.json`."]);
holds("23.2's groups, classes, sides and counts are the note's", [
    'JO-A is the types beginning "JO-A", JO-B those beginning "JO-B", and the other JO every other type beginning "JO-" (21.2).',
    'A target is **JO** if its type begins "JO-". It is **the circuit** if it is one of 12a\'s circuit cells that is not JO. Otherwise it is **elsewhere**.',
    "A JO cell's side is its rootSide. A target's side is its somaSide, or its rootSide if it has none.",
    "A group's output is the sum of its cells' edge weights onto every target.",
    "Per cell divides by the group's number of cells: 50, 88 and 534, counting every cell, whether or not it has an edge. Comparisons are by cross-multiplied whole numbers, as in 21.7."]);
holds("23.3's rows are the note's", [
    "| FEW | Per cell, JO-A's output against JO-B's | Predicted: JO-A's is at most half of JO-B's |",
    "| NT-FEW | Per cell, the output of JO-A's cells with no predicted transmitter, against those predicted acetylcholine | Predicted: at most half |",
    "| TYPED | Per cell, JO-A-unclear's output (24 cells) against the typed JO-A cells' (26) | Predicted: at most half |",
    "| TOP-JO | JO-A's output onto JO targets, as a share of its whole output | Predicted: the largest of the three classes (JO, the circuit, elsewhere) |",
    "| B-TYPE | JO-B's synapses onto the GF (both DNp01s), by JO-B type | Predicted: one type gives at least half |"]);
holds("23.3's FETCH is the note's", [
    "The three tables' names and sha256 against PROVENANCE.md's, and all 25,568,639 rows read. The extract run twice and equal but for `fetchedAt`, and the committed file is the extract. The record is this section's.",
    "The JO cells are the circuit's 672 JO cells: the same bodies, types and sides. Every edge from a JO cell onto a circuit cell is the circuit's, with its weight, and every circuit edge from a JO cell is here",
    "All hold, or nothing is read"]);
holds("23.3's report is the note's", [
    "every JO group's output per cell, pooled and by side, and each JO type's;", "the share of each group's cells that have no output edge at all;",
    "JO-A's 20 largest target types, with synapses, cells reached and share, and JO-B's beside them;", "each group's output by class (JO, the circuit, elsewhere), and JO-A's onto JO by subgroup;",
    "JO-B's synapses onto each GF by JO-B type, and JO-A's by JO-A type;", "each JO-A type's output per cell, and by transmitter (acetylcholine, none, unclear)."]);
holds("23.3's rules for the readings are the note's", [
    "**Reading 3 gains** if FEW holds", "**It loses** if FEW misses.", "**If FEW misses,** JO-A makes its synapses, and the targets say where. Readings 1 and 2 gain, and this read cannot tell them apart.",
    "**NT-FEW holding** would tie the missing transmitter predictions to missing synapses.", "**B-TYPE holding** would put most of JO-B's input to the GF in one type", "It is a hint toward reading 2, not a test of it.",
    "There is no verdict and no claim."]);
const fc = [...s23.matchAll(/^\| (FETCH|FEW|NT-FEW|TYPED|TOP-JO|B-TYPE) \| (\d+)% \|/gm)].map((m) => [m[1], Number(m[2]) / 100]);
ok("23.4's forecasts are the note's, each once, and its Brier score over six terms", fc.length === 6 && eq(Object.fromEntries(fc), FORECASTS)
    && s23.includes("**The Brier score:** over FETCH and the five rows (6 terms). If FETCH misses, nothing is read, and the score is FETCH's alone."), JSON.stringify(fc));
holds("23.5's files and the read's command are the note's", ["`brain/flyJoOut.mjs`", "`tools/flyJoOutFetch.mjs`", "`tools/flyDayStage12aJoAgg.mjs <outputs> <record>`: the one reader, committed before the fetch",
    "`tools/ship/flyJoOut-selfcheck.mjs`: the pure gate, on made-up tables that pyarrow writes, never the release's.", "`tools/flyJoOutSweep.mjs`: its mutation sweep.",
    "`node tools/flyDayStage12aJoAgg.mjs vendor/male-cns/jo-outputs.json brain/flyDay-stage12a-jo.fetch.json`, once, as 23.8."]);
ok("21.1's JO-A types are the note's (JO-A-unclear 24 of the 50)", note.includes("JO-A1 8, JO-A2 13, JO-A3 2, JO-A4 3 and JO-A-unclear 24. That is 50 cells, 18 with a left root and 32 with a right."));

sec("2. The groups, sides, transmitters and classes");
ok("joGroupOf: JO-A..., JO-B..., any other JO-...; else null", Jo.joGroupOf("JO-A1") === "joA" && Jo.joGroupOf("JO-A-unclear") === "joA" && Jo.joGroupOf("JO-B4_b") === "joB" && Jo.joGroupOf("JO-B-unclear") === "joB"
    && Jo.joGroupOf("JO-CA1") === "joOther" && Jo.joGroupOf("JO-mz") === "joOther" && Jo.joGroupOf("JO-") === "joOther" && Jo.joGroupOf("JO-AB") === "joA"
    && [null, undefined, 5, "XJO-A1", "jo-A1", "JO", "JOA1", ""].every((t) => Jo.joGroupOf(t) === null));
ok("cellSideOf: the rootSide, L or R; else null (the somaSide is not used)", Jo.cellSideOf({ rootSide: "L" }) === "L" && Jo.cellSideOf({ rootSide: "R", somaSide: "L" }) === "R"
    && [{ rootSide: "M" }, { rootSide: null }, {}, { somaSide: "L" }, { rootSide: "l" }].every((c) => Jo.cellSideOf(c) === null));
ok("ntOf: the release's consensus; none where there is none", Jo.ntOf({ nt: "acetylcholine" }) === "acetylcholine" && Jo.ntOf({ nt: "unclear" }) === "unclear" && Jo.ntOf({ nt: "gaba" }) === "gaba"
    && Jo.ntOf({ nt: null }) === "none" && Jo.ntOf({}) === "none");
const CIDS = new Set([30001, 20139]);
ok("classOf: jo by its type (before the circuit), the circuit by its body, else elsewhere", Jo.classOf({ bodyId: 20139, type: "JO-C" }, CIDS) === "jo" && Jo.classOf({ bodyId: 9, type: "JO-A1" }, CIDS) === "jo"
    && Jo.classOf({ bodyId: 30001, type: "CB1078" }, CIDS) === "circuit" && Jo.classOf({ bodyId: 30001, type: null }, CIDS) === "circuit" && Jo.classOf({ bodyId: 30002, type: "CB1078" }, CIDS) === "elsewhere"
    && Jo.classOf({ bodyId: 30002, type: null }, CIDS) === "elsewhere" && Jo.classOf({ bodyId: 30002, type: "XJO-A1" }, CIDS) === "elsewhere");

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The made-up world: 672 JO cells (JO-A 20001-20050, JO-B 20051-20138, the other JO 20139-20672), 12a's twelve kinds of circuit cell, targets elsewhere, two bodies neither extract takes
function baseWorld() {
    const cells = [], edges = [];
    const add = (c) => cells.push({ instance: null, somaSide: null, rootSide: null, statusLabel: "Traced", nt: "acetylcholine", ntConfidence: 0.91234, ntMissing: false, ...c });
    const jo = (bodyId, type, rootSide, nt, extra = {}) => add({ bodyId, type, instance: rootSide ? `${type}_${rootSide}` : null, rootSide, statusLabel: "RT Hard to trace", nt, ntConfidence: 0.81234, ...extra });
    const e = (pre, post, w) => edges.push([pre, post, w]);
    for (let b = 20001; b <= 20050; b++) {
        const type = b <= 20010 ? "JO-A1" : b <= 20019 ? "JO-A2" : b <= 20023 ? "JO-A3" : b <= 20026 ? "JO-A4" : "JO-A-unclear";
        jo(b, type, b <= 20018 ? "L" : b <= 20049 ? "R" : null, b <= 20026 ? "acetylcholine" : b <= 20044 ? null : "unclear",
            b >= 20027 && b <= 20035 ? { ntMissing: true } : b >= 20036 && b <= 20044 ? { ntConfidence: 0.4 } : {});
        if (b <= 20026) { e(b, 20139, 5); if (b <= 20002) { e(b, 30001, 1); e(b, GF1, 1); } else e(b, 30001, 2); e(b, type === "JO-A2" ? 40006 : type === "JO-A3" ? 40002 : 40001, 3); }
        else if (b >= 20031 && b <= 20044) e(b, 40005, 2);
        else if (b >= 20045) e(b, b <= 20047 ? 20051 : 20027, 1);
    }
    for (let b = 20051; b <= 20138; b++) {
        const type = b <= 20080 ? "JO-B1" : b <= 20100 ? "JO-B2" : b <= 20125 ? "JO-B3" : "JO-B-unclear";
        jo(b, type, b <= 20109 ? "L" : "R", b >= 20131 ? null : "acetylcholine");
        if (type === "JO-B1") { e(b, GF1, 2); e(b, 30002, 10); e(b, 20139, 8); }
        else if (type === "JO-B2") { e(b, GF1, 1); e(b, 30002, 19); }
        else if (type === "JO-B3") { if (b <= 20105) { e(b, 30001, 19); e(b, GF2, 1); } else e(b, 30001, 20); }
        else if (b <= 20135) e(b, 40002, 20);
    }
    for (let b = 20139; b <= 20672; b++) {
        const type = b <= 20338 ? "JO-C" : b <= 20488 ? "JO-D" : b <= 20588 ? "JO-E" : "JO-mz";
        jo(b, type, b === 20672 ? null : type === "JO-C" || type === "JO-E" ? "L" : "R", type === "JO-E" ? null : "acetylcholine", type === "JO-E" ? { ntMissing: true } : {});
        if (type === "JO-C" && b <= 20299) e(b, 20339, 1);
        else if (type === "JO-D") { e(b, 40003, 1); e(b, 40004, 1); }
        else if (type === "JO-mz") e(b, 30003, 1);
    }
    for (const [bodyId, type, side] of [[GF1, "DNp01", "R"], [GF2, "DNp01", "L"], [30001, "CB1078", "L"], [30002, "CB1542", "R"], [30003, "AMMC-A1", "L"], [30005, "pC1_a", "L"], [30006, "DNa02", "R"],
        [30007, "AVLP761m", "L"], [30008, "AVLP762m", "R"], [30009, "AVLP763m", "L"], [30010, "SAD051_a", "L"], [30011, "SAD051_b", "R"],
        [40001, "LHPV1", "L"], [40002, "WED001", "R"], [40006, "LHPV1", "R"], [50001, "CB10780", "L"], [50002, "XJO-A1", "L"]]) add({ bodyId, type, instance: `${type}_${side}`, somaSide: side, rootSide: side });
    add({ bodyId: 40003, type: "SAD001", instance: "SAD001_x", somaSide: null, rootSide: "L" });
    add({ bodyId: 40004, type: null, instance: null, somaSide: "L", rootSide: null, nt: null, ntMissing: true });
    e(30001, GF1, 4321); e(30002, 20001, 3); e(30005, 30006, 2); e(40001, 20001, 7); e(50002, 40001, 9);
    return { cells, edges };   // 40005: a target that no annotation (and no transmitter row) holds
}
const round3 = (x) => (x === null || x === undefined ? null : Math.round(x * 1000) / 1000);
const cellOut = (c) => ({ bodyId: c.bodyId, type: c.type, instance: c.instance, somaSide: c.somaSide, rootSide: c.rootSide, statusLabel: c.statusLabel, nt: c.ntMissing ? null : c.nt,
    ntConfidence: c.ntMissing ? null : round3(c.ntConfidence) });
const PROV_SOURCES = { annotations: { file: TABLES.annotations.file, sha256: TABLES.annotations.sha256 }, weights: { file: TABLES.weights.file, sha256: TABLES.weights.sha256, rows: TABLES.weights.rows },
    neurotransmitters: { file: TABLES.neurotransmitters.file, sha256: TABLES.neurotransmitters.sha256 } };
const byEdge = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
function outputsOf(w, sources = PROV_SOURCES) {
    const cells = w.cells.filter((c) => typeof c.type === "string" && c.type.startsWith("JO-")).sort((a, b) => (a.type < b.type ? -1 : a.type > b.type ? 1 : a.bodyId - b.bodyId)).map(cellOut);
    const ids = new Set(cells.map((c) => c.bodyId)), ann = new Map(w.cells.map((c) => [c.bodyId, c]));
    const edges = w.edges.filter((e) => ids.has(e[0])).map((e) => [...e]).sort(byEdge);
    const targets = [...new Set(edges.map((e) => e[1]))].sort((a, b) => a - b).map((b) => { const c = ann.get(b); return c ? { bodyId: b, type: c.type, instance: c.instance, somaSide: c.somaSide, rootSide: c.rootSide }
        : { bodyId: b, type: null, instance: null, somaSide: null, rootSide: null }; });
    return { dataset: "male-cns:v1.0", server: TABLES.url, fetchedAt: "2026-12-23T00:00:00.000000+00:00", license: "made up", citation: "made up", name: "made up", prefix: "JO-", sources: clone(sources),
        cellCount: cells.length, edgeCount: edges.length, targetCount: targets.length, unannotated: targets.filter((t) => !ann.has(t.bodyId)).length, cells, edges, targets };
}
const SEL = ["JO-", "pC1_", "CB1078", "CB1542", "SAD051_a", "SAD051_b", "DNp01", "AMMC-A1", "AVLP761m", "AVLP762m", "AVLP763m", "DNa02"];   // 12a's selectors: its two prefixes, then its ten types
const selOf = (t) => (typeof t !== "string" ? -1 : SEL.findIndex((s, i) => (i < 2 ? t.startsWith(s) : t === s)));
function circuitOf(w, sources = PROV_SOURCES) {
    const neurons = w.cells.filter((c) => selOf(c.type) >= 0).sort((a, b) => selOf(a.type) - selOf(b.type) || (a.type < b.type ? -1 : a.type > b.type ? 1 : 0) || a.bodyId - b.bodyId).map(cellOut);
    const s = new Set(neurons.map((x) => x.bodyId)), edges = w.edges.filter(([a, b]) => s.has(a) && s.has(b)).map((e) => [...e]).sort(byEdge);
    return { dataset: "male-cns:v1.0", server: TABLES.url, fetchedAt: "2026-12-23T00:00:00.000000+00:00", license: "made up", citation: "made up", name: "made up", prefixes: SEL.slice(0, 2), types: SEL.slice(2),
        sources: clone(sources), neuronCount: neurons.length, edgeCount: edges.length, neurons, edges };
}
const canon = (text) => { const o = JSON.parse(text); delete o.fetchedAt; return JSON.stringify(o); };
const recordOf = (text, tables = PROV_SOURCES) => ({ round: "fly-day-stage12a-jo", section: 23, tables: Object.fromEntries(TNAMES.map((k) => [k, { file: tables[k].file, bytes: 1, sha256: tables[k].sha256 }])),
    extracts: [{ canonical: shaText(canon(text)) }, { canonical: shaText(canon(text)) }] });
const W = baseWorld(), O0 = outputsOf(W), C0 = circuitOf(W);

sec("3. numbersOf on the made-up world, against counts written here by hand");
const N0 = Jo.numbersOf(O0, C0);
ok("the world: 672 JO cells (50, 88, 534), 684 circuit cells, 815 edges out of the JO cells onto 15 targets, one of them in no annotation", O0.cells.length === 672 && C0.neurons.length === 684
    && O0.edges.length === 815 && O0.targets.length === 15 && O0.unannotated === 1, `${O0.cells.length}, ${C0.neurons.length}, ${O0.edges.length}, ${O0.targets.length}, ${O0.unannotated}`);
ok("the cells by group: 50, 88 and 534", eq(N0.cells, { joA: 50, joB: 88, joOther: 534 }), JSON.stringify(N0.cells));
ok("each group's output: JO-A 294, JO-B 1700, the other JO 545", eq(N0.out, { joA: 294, joB: 1700, joOther: 545 }), JSON.stringify(N0.out));
ok("by side (the rootSide): JO-A L 18 cells 180, R 31 cells 113, none 1 cell 1; JO-B L 59 1180, R 29 520; the other JO L 300 161, R 233 383, none 1 1", eq(N0.bySide, {
    joA: { L: { cells: 18, out: 180 }, R: { cells: 31, out: 113 }, none: { cells: 1, out: 1 } }, joB: { L: { cells: 59, out: 1180 }, R: { cells: 29, out: 520 }, none: { cells: 0, out: 0 } },
    joOther: { L: { cells: 300, out: 161 }, R: { cells: 233, out: 383 }, none: { cells: 1, out: 1 } } }), JSON.stringify(N0.bySide));
const BYTYPE = [["JO-A-unclear", "joA", 24, 34], ["JO-A1", "joA", 10, 100], ["JO-A2", "joA", 9, 90], ["JO-A3", "joA", 4, 40], ["JO-A4", "joA", 3, 30], ["JO-B-unclear", "joB", 13, 200], ["JO-B1", "joB", 30, 600],
    ["JO-B2", "joB", 20, 400], ["JO-B3", "joB", 25, 500], ["JO-C", "joOther", 200, 161], ["JO-D", "joOther", 150, 300], ["JO-E", "joOther", 100, 0], ["JO-mz", "joOther", 84, 84]];
ok("each JO type, sorted, with its group, cells and output", eq(N0.byType, BYTYPE.map(([type, group, cells, out]) => ({ type, group, cells, out }))), JSON.stringify(N0.byType).slice(0, 300));
ok("the cells with no output edge: JO-A 4, JO-B 3, the other JO 139", eq(N0.zero, { joA: 4, joB: 3, joOther: 139 }), JSON.stringify(N0.zero));
ok("each group's output by class: JO-A JO 136, the circuit 52, elsewhere 106; JO-B 240, 1260, 200; the other JO 161, 84, 300", eq(N0.byClass, { joA: { jo: 136, circuit: 52, elsewhere: 106 },
    joB: { jo: 240, circuit: 1260, elsewhere: 200 }, joOther: { jo: 161, circuit: 84, elsewhere: 300 } }), JSON.stringify(N0.byClass));
ok("JO-A onto JO by subgroup (JO-A 3, JO-B 3, the other JO 130) and by target type (JO-C 130, JO-A-unclear 3, JO-B1 3: a tie by name)", eq(N0.aOntoJo, { joA: 3, joB: 3, joOther: 130 })
    && eq(N0.aOntoJoType, [{ type: "JO-C", synapses: 130 }, { type: "JO-A-unclear", synapses: 3 }, { type: "JO-B1", synapses: 3 }]), `${JSON.stringify(N0.aOntoJo)} ${JSON.stringify(N0.aOntoJoType)}`);
ok("JO-A by transmitter: acetylcholine 26 cells 260, none 18 cells 28 (9 with no row, 9 with no consensus), unclear 6 cells 6", eq(N0.ntA, { acetylcholine: { cells: 26, out: 260 }, none: { cells: 18, out: 28 },
    unclear: { cells: 6, out: 6 } }), JSON.stringify(N0.ntA));
const z = { cells: 0, out: 0 }, ach = (c, o) => ({ acetylcholine: { cells: c, out: o }, none: z, unclear: z });
ok("each JO-A type by transmitter", eq(N0.ntAType, [{ type: "JO-A-unclear", nt: { acetylcholine: z, none: { cells: 18, out: 28 }, unclear: { cells: 6, out: 6 } } }, { type: "JO-A1", nt: ach(10, 100) },
    { type: "JO-A2", nt: ach(9, 90) }, { type: "JO-A3", nt: ach(4, 40) }, { type: "JO-A4", nt: ach(3, 30) }]), JSON.stringify(N0.ntAType).slice(0, 300));
ok("JO-A-unclear 24 cells 34 against the typed JO-A 26 cells 260", eq(N0.typedA, { unclear: { cells: 24, out: 34 }, typed: { cells: 26, out: 260 } }), JSON.stringify(N0.typedA));
ok("the GFs: the circuit's two DNp01s; by type and GF: JO-A1 onto 10001 2, JO-B1 60, JO-B2 20, JO-B3 onto 10010 5; JO-B by type 60, 20, 5, in all 85", eq(N0.gf, { ids: [GF1, GF2],
    rows: [{ type: "JO-A1", gf: GF1, group: "joA", synapses: 2 }, { type: "JO-B1", gf: GF1, group: "joB", synapses: 60 }, { type: "JO-B2", gf: GF1, group: "joB", synapses: 20 }, { type: "JO-B3", gf: GF2, group: "joB", synapses: 5 }],
    bTypes: [{ type: "JO-B1", synapses: 60 }, { type: "JO-B2", synapses: 20 }, { type: "JO-B3", synapses: 5 }], bTotal: 85 }), JSON.stringify(N0.gf).slice(0, 300));
ok("JO-A's largest target types (synapses, cells reached; an untyped target as (untyped); a tie by name) and JO-B's", eq(N0.top, {
    joA: [["JO-C", 130, 1], ["LHPV1", 66, 2], ["CB1078", 50, 1], ["(untyped)", 28, 1], ["WED001", 12, 1], ["JO-A-unclear", 3, 1], ["JO-B1", 3, 1], ["DNp01", 2, 1]].map(([type, synapses, cells]) => ({ type, synapses, cells })),
    joB: [["CB1542", 680, 1], ["CB1078", 495, 1], ["JO-C", 240, 1], ["WED001", 200, 1], ["DNp01", 85, 2]].map(([type, synapses, cells]) => ({ type, synapses, cells })) }), JSON.stringify(N0.top).slice(0, 300));
ok("the file's edges and targets, and its unannotated count as the file gives it", N0.edges === 815 && N0.targets === 15 && N0.unannotated === 1 && Jo.numbersOf({ ...O0, unannotated: 7 }, C0).unannotated === 7);
const many = clone(W); for (let i = 0; i < 25; i++) { const b = 60001 + i; many.cells.push({ bodyId: b, type: `T${String(i).padStart(2, "0")}`, instance: null, somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine", ntConfidence: 0.9, ntMissing: false }); many.edges.push([20001, b, 1]); }
const Nm = Jo.numbersOf(outputsOf(many), circuitOf(many));
ok("at most 20 target types are kept, the largest (T00 to T24 one synapse each: ties by name)", Nm.top.joA.length === 20 && Nm.top.joA[7].type === "DNp01" && Nm.top.joA[8].type === "T00" && Nm.top.joA[19].type === "T11",
    Nm.top.joA.map((x) => x.type).join(","));
ok("numbersOf throws on outputs without cells, edges or targets, a circuit without neurons, an edge whose cell or target the file lacks", throws(() => Jo.numbersOf({ edges: [], targets: [] }, C0), /the outputs/)
    && throws(() => Jo.numbersOf({ cells: [], edges: [] }, C0), /the outputs/) && throws(() => Jo.numbersOf(O0, { edges: [] }), /the circuit/) && throws(() => Jo.numbersOf(O0, null), /the circuit/)
    && throws(() => Jo.numbersOf({ ...O0, edges: [...O0.edges, [99, 40001, 1]] }, C0), /has no cell/) && throws(() => Jo.numbersOf({ ...O0, edges: [...O0.edges, [20001, 99, 1]] }, C0), /has no target/));

sec("4. rowsOf: every row at its bound (the counts set by hand)");
const R0 = Jo.rowsOf(N0);
ok("the made-up world: all five rows came", eq(R0, { FEW: true, "NT-FEW": true, TYPED: true, "TOP-JO": true, "B-TYPE": true }), JSON.stringify(R0));
const rowsWith = (f) => { const N = clone(N0); f(N); return Jo.rowsOf(N); };
ok("FEW: JO-A 500 over 50 against JO-B 1760 over 88 is exactly half and holds; 501 misses", rowsWith((N) => { N.out.joA = 500; N.out.joB = 1760; }).FEW === true && rowsWith((N) => { N.out.joA = 501; N.out.joB = 1760; }).FEW === false);
ok("FEW: with 49 cells, 490 holds and 491 misses; with 87 JO-B cells and 1740, 500 holds and 501 misses", rowsWith((N) => { N.cells.joA = 49; N.out.joA = 490; N.out.joB = 1760; }).FEW === true
    && rowsWith((N) => { N.cells.joA = 49; N.out.joA = 491; N.out.joB = 1760; }).FEW === false && rowsWith((N) => { N.cells.joB = 87; N.out.joA = 500; N.out.joB = 1740; }).FEW === true
    && rowsWith((N) => { N.cells.joB = 87; N.out.joA = 501; N.out.joB = 1740; }).FEW === false);
ok("FEW misses with no JO-A cell or no JO-B cell; the other JO does not enter it", rowsWith((N) => { N.cells.joA = 0; N.out.joA = 0; }).FEW === false && rowsWith((N) => { N.cells.joB = 0; }).FEW === false
    && rowsWith((N) => { N.out.joOther = 1e9; N.cells.joOther = 1; }).FEW === true);
ok("NT-FEW: none 90 over 18 against acetylcholine 260 over 26 holds; 91 misses; 45 over 9 holds, 46 misses", rowsWith((N) => { N.ntA.none = { cells: 18, out: 90 }; })["NT-FEW"] === true
    && rowsWith((N) => { N.ntA.none = { cells: 18, out: 91 }; })["NT-FEW"] === false && rowsWith((N) => { N.ntA.none = { cells: 9, out: 45 }; })["NT-FEW"] === true
    && rowsWith((N) => { N.ntA.none = { cells: 9, out: 46 }; })["NT-FEW"] === false);
ok("NT-FEW misses with no cell with none, or none predicted acetylcholine; unclear does not enter it", rowsWith((N) => { delete N.ntA.none; })["NT-FEW"] === false && rowsWith((N) => { N.ntA.none = { cells: 0, out: 0 }; })["NT-FEW"] === false
    && rowsWith((N) => { delete N.ntA.acetylcholine; })["NT-FEW"] === false && rowsWith((N) => { N.ntA.unclear = { cells: 6, out: 1e6 }; })["NT-FEW"] === true
    && rowsWith((N) => { N.ntA.acetylcholine = { cells: 26, out: 100 }; N.ntA.unclear = { cells: 6, out: 1e6 }; })["NT-FEW"] === true);
ok("TYPED: JO-A-unclear 120 over 24 against the typed 260 over 26 holds; 121 misses; 60 over 12 holds, 61 misses", rowsWith((N) => { N.typedA.unclear = { cells: 24, out: 120 }; }).TYPED === true
    && rowsWith((N) => { N.typedA.unclear = { cells: 24, out: 121 }; }).TYPED === false && rowsWith((N) => { N.typedA.unclear = { cells: 12, out: 60 }; }).TYPED === true
    && rowsWith((N) => { N.typedA.unclear = { cells: 12, out: 61 }; }).TYPED === false && rowsWith((N) => { N.typedA.unclear = { cells: 0, out: 0 }; }).TYPED === false);
ok("TOP-JO: JO 100 against 99 and 99 holds; a tie with either misses; JO-A's classes alone", rowsWith((N) => { N.byClass.joA = { jo: 100, circuit: 99, elsewhere: 99 }; })["TOP-JO"] === true
    && rowsWith((N) => { N.byClass.joA = { jo: 100, circuit: 100, elsewhere: 99 }; })["TOP-JO"] === false && rowsWith((N) => { N.byClass.joA = { jo: 100, circuit: 99, elsewhere: 100 }; })["TOP-JO"] === false
    && rowsWith((N) => { N.byClass.joA = { jo: 0, circuit: 0, elsewhere: 0 }; })["TOP-JO"] === false && rowsWith((N) => { N.byClass.joA = { jo: 99, circuit: 100, elsewhere: 0 }; })["TOP-JO"] === false
    && rowsWith((N) => { N.byClass.joB = { jo: 0, circuit: 1e6, elsewhere: 1e6 }; N.byClass.joOther = { jo: 0, circuit: 1e6, elsewhere: 0 }; })["TOP-JO"] === true);
ok("B-TYPE: the largest type 50 of 100 holds; 50 of 101 misses; none onto the GF misses", rowsWith((N) => { N.gf.bTypes = [{ type: "x", synapses: 50 }, { type: "y", synapses: 50 }]; N.gf.bTotal = 100; })["B-TYPE"] === true
    && rowsWith((N) => { N.gf.bTypes = [{ type: "x", synapses: 50 }, { type: "y", synapses: 30 }, { type: "w", synapses: 21 }]; N.gf.bTotal = 101; })["B-TYPE"] === false
    && rowsWith((N) => { N.gf.bTypes = []; N.gf.bTotal = 0; })["B-TYPE"] === false);

sec("5. readingsOf and the Brier score");
const T5 = { FEW: true, "NT-FEW": true, TYPED: true, "TOP-JO": true, "B-TYPE": true }, F5 = { FEW: false, "NT-FEW": false, TYPED: false, "TOP-JO": false, "B-TYPE": false };
ok("readingsOf: FEW came: reading 3 GAINS and 1 and 2 are NOT SAID; FEW did not: LOSES and GAIN; NT-FEW and B-TYPE as they came; TYPED and TOP-JO do not enter", eq(Jo.readingsOf(T5), { three: "GAINS", oneTwo: "NOT SAID", nt: true, bType: true })
    && eq(Jo.readingsOf(F5), { three: "LOSES", oneTwo: "GAIN", nt: false, bType: false }) && eq(Jo.readingsOf({ ...F5, FEW: true, "B-TYPE": true }), { three: "GAINS", oneTwo: "NOT SAID", nt: false, bType: true })
    && eq(Jo.readingsOf({ ...T5, FEW: false, "B-TYPE": false }), { three: "LOSES", oneTwo: "GAIN", nt: true, bType: false }) && eq(Jo.readingsOf({ ...T5, TYPED: false, "TOP-JO": false }), Jo.readingsOf(T5)));
const b1 = Jo.brierOf(true, T5), b0 = Jo.brierOf(true, F5), bm = Jo.brierOf(false, null);
ok("FETCH held, all five came: 0.8975 / 6 over FETCH and the five rows, in order", b1.n === 6 && near(b1.score, 0.8975 / 6) && eq(b1.terms, [{ row: "FETCH", p: 0.95, o: 1 }, { row: "FEW", p: 0.65, o: 1 },
    { row: "NT-FEW", p: 0.8, o: 1 }, { row: "TYPED", p: 0.65, o: 1 }, { row: "TOP-JO", p: 0.5, o: 1 }, { row: "B-TYPE", p: 0.4, o: 1 }]), `${b1.score}`);
ok("FETCH held, none came: 1.8975 / 6", b0.n === 6 && near(b0.score, 1.8975 / 6) && b0.terms.every((t, i) => t.o === (i === 0 ? 1 : 0)), `${b0.score}`);
ok("FETCH missed: FETCH's term alone, 0.9025", bm.n === 1 && near(bm.score, 0.9025) && eq(bm.terms, [{ row: "FETCH", p: 0.95, o: 0 }]), `${bm.score}`);
ok("FETCH held, FEW alone missed: (0.8975 - 0.1225 + 0.4225) / 6", near(Jo.brierOf(true, { ...T5, FEW: false }).score, 1.1975 / 6));

sec("6. FETCH (integrity): fetchCheck on the made-up world, and each check missing alone");
const CHECKS = ["the outputs' annotations table is PROVENANCE.md's", "the outputs' weights table is PROVENANCE.md's, all its rows read", "the outputs' neurotransmitters table is PROVENANCE.md's",
    "the fetch hashed the same three tables", "the record is stage 12a′'s fetch", "the extract ran twice and gave the same outputs but for fetchedAt", "the committed outputs are those outputs",
    "the outputs and 12a's circuit were made from the same three tables", "its cells are every body whose type begins JO-",
    "they are 12a's circuit's JO cells, the same bodies, types and sides: 672, JO-A 50 and JO-B 88 (21.1)",
    "every edge comes from one of its cells, once a pair, and its targets are its edges' targets, each once",
    "every edge from a JO cell onto a circuit cell is the circuit's, with its weight, and every circuit edge from a JO cell is here",
    "every target that is a circuit cell has the circuit's type, instance, somaSide and rootSide; the counts in the head are the file's"];
const fetchOf = ({ outputs = () => {}, circuit = () => {}, record = () => {}, text = {} } = {}) => {
    const o = clone(O0), c = clone(C0); outputs(o); circuit(c);
    const oText = text.outputs ?? JSON.stringify(o), cText = text.circuit ?? JSON.stringify(c), rec = text.outputs === undefined ? recordOf(oText) : recordOf(JSON.stringify(O0)); record(rec);
    return Jo.fetchCheck({ outputsText: oText, record: rec, circuitText: cText });
};
const F0 = fetchOf();
ok("the made-up world: FETCH holds, its thirteen checks by name, in order", F0.held && eq(F0.checks.map((x) => x.name), CHECKS) && F0.checks.every((x) => x.held), F0.checks.filter((x) => !x.held).map((x) => x.name).join(" | "));
const det = (i) => F0.checks[i].detail;
ok("its details: the cells, the edges, the cross-check, the targets", det(9) === "672 (circuit 672), 50, 88" && det(10) === "815 edges, 815 pairs, 15 targets" && det(11) === "465 here, 465 in the circuit"
    && det(12) === "9 such targets" && det(8) === '"JO-", 672 cells' && det(1).endsWith(" (25568639 rows)"), [8, 9, 10, 11, 12].map(det).join(" | "));
const both = (k, f) => ({ outputs: (o) => f(o.sources[k]), circuit: (c) => f(c.sources[k]) });
const cell = (o, b) => o.cells.find((x) => x.bodyId === b), neuron = (c, b) => c.neurons.find((x) => x.bodyId === b);
const dropEdge = (o, pre, post) => { o.edges = o.edges.filter((e) => !(e[0] === pre && e[1] === post)); o.edgeCount = o.edges.length; };
const pushEdge = (o, e) => { o.edges.push(e); o.edgeCount = o.edges.length; };
const ALONE = [
    ["an annotations table not PROVENANCE.md's (in both files)", both("annotations", (s) => { s.sha256 = "0".repeat(64); }), [0]],
    ["... or of another name (in both)", both("annotations", (s) => { s.file = "x.feather"; }), [0]],
    ["the weights read a row short (in both)", both("weights", (s) => { s.rows = 25568638; }), [1]],
    ["a weights table not PROVENANCE.md's (in both)", both("weights", (s) => { s.sha256 = "0".repeat(64); }), [1]],
    ["a transmitters table not PROVENANCE.md's (in both)", both("neurotransmitters", (s) => { s.sha256 = "0".repeat(64); }), [2]],
    ["the fetch hashed another weights table", { record: (r) => { r.tables.weights.sha256 = "0".repeat(64); } }, [3]],
    ["... or named another transmitters table", { record: (r) => { r.tables.neurotransmitters.file = "x.feather"; } }, [3]],
    ["the record another round (12a's)", { record: (r) => { r.round = "fly-day-stage12a"; } }, [4]],
    ["... or another section", { record: (r) => { r.section = 21; } }, [4]],
    ["the two extracts differ", { record: (r) => { r.extracts[1].canonical = "0".repeat(64); } }, [5]],
    ["one extract", { record: (r) => { r.extracts = [r.extracts[0]]; } }, [5, 6]],
    ["the committed outputs not the extracts'", { record: (r) => { r.extracts.forEach((x) => { x.canonical = "1".repeat(64); }); } }, [6]],
    ["12a's circuit from another annotations table", { circuit: (c) => { c.sources.annotations.sha256 = "0".repeat(64); } }, [7]],
    ["... or of another name", { circuit: (c) => { c.sources.weights.file = "x.feather"; } }, [7]],
    ["the outputs' prefix not JO-", { outputs: (o) => { o.prefix = "JO"; } }, [8]],
    ["a cell whose type does not begin JO- (in both files)", { outputs: (o) => { cell(o, 20028).type = "XJO-A"; }, circuit: (c) => { neuron(c, 20028).type = "XJO-A"; } }, [8, 9]],
    ["a cell's side not the circuit's", { outputs: (o) => { cell(o, 20019).rootSide = "L"; } }, [9]],
    ["a cell's type not the circuit's", { outputs: (o) => { cell(o, 20019).type = "JO-A1"; } }, [9]],
    ["a cell the circuit has missing (its count with it)", { outputs: (o) => { o.cells = o.cells.filter((x) => x.bodyId !== 20028); o.cellCount = o.cells.length; } }, [9]],
    ["JO-A 49 in both (a cell of it JO-C in both)", { outputs: (o) => { cell(o, 20028).type = "JO-C"; }, circuit: (c) => { neuron(c, 20028).type = "JO-C"; } }, [9]],
    ["JO-B 87 in both", { outputs: (o) => { cell(o, 20136).type = "JO-C"; }, circuit: (c) => { neuron(c, 20136).type = "JO-C"; } }, [9]],
    ["671 JO cells in both", { outputs: (o) => { o.cells = o.cells.filter((x) => x.bodyId !== 20300); o.cellCount = o.cells.length; }, circuit: (c) => { c.neurons = c.neurons.filter((x) => x.bodyId !== 20300); } }, [9]],
    ["an edge from a body that is not a cell (the count with it)", { outputs: (o) => pushEdge(o, [30001, GF1, 4321]) }, [10, 11]],
    ["a pair twice", { outputs: (o) => pushEdge(o, [20031, 40005, 2]) }, [10]],
    ["an edge of weight 0", { outputs: (o) => pushEdge(o, [20028, 40005, 0]) }, [10]],
    ["an edge of weight 1.5", { outputs: (o) => pushEdge(o, [20028, 40005, 1.5]) }, [10]],
    ["a target missing (the count with it)", { outputs: (o) => { o.targets = o.targets.filter((t) => t.bodyId !== 40004); o.targetCount = o.targets.length; } }, [10]],
    ["a target twice", { outputs: (o) => { o.targets.push(clone(o.targets[0])); o.targetCount = o.targets.length; } }, [10]],
    ["a target that no edge reaches", { outputs: (o) => { o.targets.push({ bodyId: 49999, type: null, instance: null, somaSide: null, rootSide: null }); o.targetCount = o.targets.length; } }, [10]],
    ["a target replaced by one that no edge reaches", { outputs: (o) => { o.targets = o.targets.map((t) => (t.bodyId === 40004 ? { bodyId: 49999, type: null, instance: null, somaSide: null, rootSide: null } : t)); } }, [10]],
    ["a pair onto a circuit cell twice", { outputs: (o) => pushEdge(o, [20001, 20139, 5]) }, [10, 11]],
    ["a circuit edge from a JO cell not here, and another pair twice", { outputs: (o) => { dropEdge(o, 20001, GF1); pushEdge(o, [20001, 20139, 5]); } }, [10, 11]],
    ["an edge onto a circuit cell with another weight than the circuit's", { outputs: (o) => { o.edges.find((e) => e[0] === 20001 && e[1] === 20139)[2] = 6; } }, [11]],
    ["a circuit edge from a JO cell not here", { outputs: (o) => dropEdge(o, 20001, GF1) }, [11]],
    ["an edge onto a circuit cell that the circuit lacks", { outputs: (o) => pushEdge(o, [20031, 30003, 1]) }, [11]],
    ["a circuit edge from a JO cell that the outputs lack (in the circuit)", { circuit: (c) => { c.edges.push([20028, 30005, 1]); } }, [11]],
    ["a target's somaSide not the circuit's", { outputs: (o) => { o.targets.find((t) => t.bodyId === 30001).somaSide = "R"; } }, [12]],
    ["a target's type not the circuit's", { outputs: (o) => { o.targets.find((t) => t.bodyId === 20139).type = "JO-D"; } }, [12]],
    ["the head's edge count", { outputs: (o) => { o.edgeCount += 1; } }, [12]],
    ["the head's cell count", { outputs: (o) => { o.cellCount -= 1; } }, [12]],
    ["the head's target count", { outputs: (o) => { o.targetCount += 1; } }, [12]],
    ["the unannotated count negative", { outputs: (o) => { o.unannotated = -1; } }, [12]],
    ["... or not whole", { outputs: (o) => { o.unannotated = 1.5; } }, [12]],
    ["... or more than the targets", { outputs: (o) => { o.unannotated = 16; } }, [12]],
];
const aloneMiss = ALONE.filter(([, m, want]) => { const f = fetchOf(m), got = f.checks.map((x, i) => (x.held ? -1 : i)).filter((i) => i >= 0); return f.held || !eq(got, want) || f.checks.length !== 13; })
    .map(([k, m]) => `${k}: ${fetchOf(m).checks.map((x, i) => (x.held ? -1 : i)).filter((i) => i >= 0).join(",")}`);
ok(`each of ${ALONE.length} faults makes FETCH miss exactly its own checks, and no other`, aloneMiss.length === 0, aloneMiss.slice(0, 4).join(" | "));
const early = [[{ text: { outputs: "{" } }, "the outputs are outputs { cells, edges, targets }"], [{ outputs: (o) => { delete o.targets; } }, "the outputs are outputs { cells, edges, targets }"],
    [{ text: { circuit: "x" } }, "12a's circuit is a circuit { neurons, edges }"], [{ circuit: (c) => { delete c.edges; } }, "12a's circuit is a circuit { neurons, edges }"]];
ok("outputs that are not outputs, or a circuit that is not one: that one check, missed, and nothing else", early.every(([m, name]) => { const f = fetchOf(m); return !f.held && f.checks.length === 1 && f.checks[0].name === name && !f.checks[0].held; }));
ok("the record may be missing: FETCH misses, and does not throw", !Jo.fetchCheck({ outputsText: JSON.stringify(O0), record: null, circuitText: JSON.stringify(C0) }).held);

sec("7. The reader (readStage12aJo) on made-up worlds: each row both ways, FETCH missed, and its lines");
const readOf = (w, { record = () => {}, paths = { outputs: "O.json", record: "R.json" } } = {}) => {
    const oText = JSON.stringify(outputsOf(w)), rec = recordOf(oText); record(rec);
    return AGG.readStage12aJo({ outputsText: oText, record: rec, circuitText: JSON.stringify(circuitOf(w)), paths });
};
const A0 = readOf(W), L0 = A0.lines;
ok("the head line: the stage, the section, the three files", L0[0] === "[flyDayStage12aJoAgg] stage 12a′ (section 23): O.json, R.json, vendor/male-cns/ear-circuit.json"
    && AGG.readStage12aJo({ outputsText: JSON.stringify(O0), record: recordOf(JSON.stringify(O0)), circuitText: JSON.stringify(C0) }).lines[0] === "[flyDayStage12aJoAgg] stage 12a′ (section 23): the outputs, the record, vendor/male-cns/ear-circuit.json");
ok("FETCH HOLDS, then its thirteen checks, each held", L0[1] === "FETCH (integrity) HOLDS" && CHECKS.every((c, i) => L0[2 + i].startsWith(`  held   ${c}`)), L0.slice(1, 4).join(" | "));
const WANT_LINES = [
    "THE CELLS: JO-A 50 (L 18, R 31, none 1), JO-B 88 (L 59, R 29), the other JO 534 (L 300, R 233, none 1); 815 edges out of them onto 15 targets (1 not in the annotations)",
    "FEW (predicted) CAME: JO-A's output per cell 5.880 (294 synapses, 50 cells) against JO-B's 19.318 (1700, 88) (predicted: at most half of JO-B's)",
    "NT-FEW (predicted) CAME: JO-A's cells with no predicted transmitter 1.556 a cell (28, 18 cells) against those predicted acetylcholine 10.000 (260, 26) (predicted: at most half)",
    "TYPED (predicted) CAME: JO-A-unclear 1.417 a cell (34, 24 cells) against the typed JO-A cells' 10.000 (260, 26) (predicted: at most half)",
    "TOP-JO (predicted) CAME: JO-A's output onto JO 136 (46.3%), the circuit 52 (17.7%), elsewhere 106 (36.1%) (predicted: JO the largest of the three)",
    "B-TYPE (predicted) CAME: JO-B onto the GF (both DNp01s) 85; the largest type JO-B1 60 (70.6%); by type JO-B1 60, JO-B2 20, JO-B3 5 (predicted: one type gives at least half)",
    "WHAT THE READ CAN SAY (23.3's rules, fixed before the fetch; inferences, not verdicts):",
    "  reading 3 (JO-A under-built or under-typed in the release) GAINS (FEW came)",
    "  readings 1 and 2: FEW came, so this read does not say where JO-A's synapses go instead",
    "  NT-FEW came: the missing transmitter predictions go with missing synapses (under-built cells make no presynapses to predict from: an inference)",
    "  B-TYPE came: most of JO-B's input to the GF is one type's, which could be cells Kim would call JO-A: a hint toward reading 2, not a test of it",
    "  there is no verdict and no claim",
    "BRIER over 6 (FETCH and the five rows): 0.1496 (FETCH 0.95 -> 1, FEW 0.65 -> 1, NT-FEW 0.8 -> 1, TYPED 0.65 -> 1, TOP-JO 0.5 -> 1, B-TYPE 0.4 -> 1)",
    "REPORTED (23.3; not rows):",
    "  output per cell, pooled and by side: JO-A 5.880 (L 10.000 over 18 cells, R 3.645 over 31, none 1.000 over 1); JO-B 19.318 (L 20.000 over 59 cells, R 17.931 over 29); the other JO 1.021 (L 0.537 over 300 cells, R 1.644 over 233, none 1.000 over 1)",
    "  each JO-A type's output per cell (cells): JO-A-unclear (24) 1.417, JO-A1 (10) 10.000, JO-A2 (9) 10.000, JO-A3 (4) 10.000, JO-A4 (3) 10.000",
    "  each JO-B type's output per cell (cells): JO-B-unclear (13) 15.385, JO-B1 (30) 20.000, JO-B2 (20) 20.000, JO-B3 (25) 20.000",
    "  each other JO type's output per cell (cells): JO-C (200) 0.805, JO-D (150) 2.000, JO-E (100) 0.000, JO-mz (84) 1.000",
    "  cells with no output edge: JO-A 4 of 50 (8.0%), JO-B 3 of 88 (3.4%), the other JO 139 of 534 (26.0%)",
    "  JO-A's output by class: JO 136 (46.3%), the circuit 52 (17.7%), elsewhere 106 (36.1%)",
    "  JO-B's output by class: JO 240 (14.1%), the circuit 1260 (74.1%), elsewhere 200 (11.8%)",
    "  the other JO's output by class: JO 161 (29.5%), the circuit 84 (15.4%), elsewhere 300 (55.0%)",
    "  JO-A onto JO, by subgroup: JO-A 3, JO-B 3, the other JO 130; by target type: JO-C 130, JO-A-unclear 3, JO-B1 3",
    "  JO-A's 20 largest target types (synapses, cells reached, share of its output): JO-C 130, 1, 44.2%; LHPV1 66, 2, 22.4%; CB1078 50, 1, 17.0%; (untyped) 28, 1, 9.5%; WED001 12, 1, 4.1%; JO-A-unclear 3, 1, 1.0%; JO-B1 3, 1, 1.0%; DNp01 2, 1, 0.7%",
    "  JO-B's 20 largest target types (synapses, cells reached, share of its output): CB1542 680, 1, 40.0%; CB1078 495, 1, 29.1%; JO-C 240, 1, 14.1%; WED001 200, 1, 11.8%; DNp01 85, 2, 5.0%",
    "  onto the GF 10001, by type: JO-A: JO-A1 2; JO-B: JO-B1 60, JO-B2 20; the other JO: none",
    "  onto the GF 10010, by type: JO-A: none; JO-B: JO-B3 5; the other JO: none",
    "  JO-A by predicted transmitter (cells, output per cell): acetylcholine 26, 10.000; none 18, 1.556; unclear 6, 1.000",
    "  each JO-A type by predicted transmitter (cells, output per cell): JO-A-unclear: none 18, 1.556; unclear 6, 1.000 | JO-A1: acetylcholine 10, 10.000 | JO-A2: acetylcholine 9, 10.000 | JO-A3: acetylcholine 4, 10.000 | JO-A4: acetylcholine 3, 10.000",
    "  the file: 672 cells, 815 edges, 15 targets (1 not in the annotations), of 25568639 rows read; fetched 2026-12-23T00:00:00.000000+00:00"];
const L0rest = L0.slice(2 + CHECKS.length), lineMiss = WANT_LINES.map((l, i) => (l === L0rest[i] ? null : `${i}: ${String(L0rest[i]).slice(0, 160)}`)).filter(Boolean);
ok(`the lines after FETCH's are the ${WANT_LINES.length} written here, one by one and no more`, lineMiss.length === 0 && L0rest.length === WANT_LINES.length, lineMiss.slice(0, 3).join(" || ") || `${L0rest.length} lines`);
ok("it returns the rows, the readings, the counts, the Brier score and FETCH", eq(A0.rows, R0) && eq(A0.readings, Jo.readingsOf(R0)) && eq(A0.numbers, N0) && near(A0.brier.score, 0.8975 / 6) && A0.fetch.held);
const setW = (w, pre, post, x) => { const e = w.edges.find((y) => y[0] === pre && y[1] === post); if (!e) throw new Error(`no edge ${pre} -> ${post}`); e[2] = x; };
const variant = (f) => { const w = baseWorld(); f(w); return w; };
const ROWLINE = ["FEW", "NT-FEW", "TYPED", "TOP-JO", "B-TYPE"];
const stateOf = (L) => ROWLINE.map((r) => { const l = L.find((x) => x.startsWith(`${r} (predicted) `)); return l ? l.slice(r.length + 13, r.length + 13 + (l.slice(r.length + 13).startsWith("CAME") ? 4 : 12)) : "none"; });
const VARIANTS = [
    ["FEW alone did not come (JO-A1's 20001 onto JO-C 605)", variant((w) => setW(w, 20001, 20139, 605)), "FEW", [
        "FEW (predicted) DID NOT COME: JO-A's output per cell 17.880 (894 synapses, 50 cells) against JO-B's 19.318 (1700, 88) (predicted: at most half of JO-B's)",
        "  reading 3 (JO-A under-built or under-typed in the release) LOSES (FEW did not come)",
        "  readings 1 and 2 (the male wired unlike the female; the release's JO-A and JO-B not Kim's A and B) GAIN: JO-A makes its synapses, and the targets say where; this read cannot tell the two apart",
        "BRIER over 6 (FETCH and the five rows): 0.1996 (FETCH 0.95 -> 1, FEW 0.65 -> 0, NT-FEW 0.8 -> 1, TYPED 0.65 -> 1, TOP-JO 0.5 -> 1, B-TYPE 0.4 -> 1)"]],
    ["NT-FEW alone did not come (20031 onto JO-C 63 more)", variant((w) => w.edges.push([20031, 20139, 63])), "NT-FEW", [
        "NT-FEW (predicted) DID NOT COME: JO-A's cells with no predicted transmitter 5.056 a cell (91, 18 cells) against those predicted acetylcholine 10.000 (260, 26) (predicted: at most half)",
        "  NT-FEW did not come: the cells with no predicted transmitter do not make so few synapses a cell"]],
    ["TYPED alone did not come (20045 onto JO-C 87 more)", variant((w) => w.edges.push([20045, 20139, 87])), "TYPED", [
        "TYPED (predicted) DID NOT COME: JO-A-unclear 5.042 a cell (121, 24 cells) against the typed JO-A cells' 10.000 (260, 26) (predicted: at most half)"]],
    ["TOP-JO alone did not come (a tie: 20003 onto LHPV1 33)", variant((w) => setW(w, 20003, 40001, 33)), "TOP-JO", [
        "TOP-JO (predicted) DID NOT COME: JO-A's output onto JO 136 (42.0%), the circuit 52 (16.0%), elsewhere 136 (42.0%) (predicted: JO the largest of the three)"]],
    ["B-TYPE alone did not come (JO-B2 onto the GF 3 each)", variant((w) => { for (let b = 20081; b <= 20100; b++) { setW(w, b, GF1, 3); setW(w, b, 30002, 17); } }), "B-TYPE", [
        "B-TYPE (predicted) DID NOT COME: JO-B onto the GF (both DNp01s) 125; the largest type JO-B1 60 (48.0%); by type JO-B1 60, JO-B2 60, JO-B3 5 (predicted: one type gives at least half)",
        "  B-TYPE did not come: no one JO-B type gives half of JO-B's input to the GF, so no such hint"]],
];
for (const [name, w, row, lines] of VARIANTS) {
    const A = readOf(w), st = stateOf(A.lines), want = ROWLINE.map((r) => (r === row ? "DID NOT COME" : "CAME"));
    ok(`${name}: that row's line says so, the other four came, and its lines are these`, A.fetch.held && eq(st, want) && lines.every((l) => A.lines.includes(l)) && A.rows[row] === false,
        `${st.join(", ")}; ${lines.filter((l) => !A.lines.includes(l)).map((l) => l.slice(0, 80)).join(" | ")}`);
}
// the world above gives JO-A and JO-B 3 each from JO-A, so a line that swapped the two would read the same there (the sweep's M185 was green): here they differ
const AS = readOf(variant((w) => w.edges.push([20001, 20002, 2])));
ok("with JO-A onto JO-A 5 and onto JO-B 3 (20001 onto JO-A1's 20002, 2 more), the subgroup line gives each its own count", AS.fetch.held
    && AS.lines.includes("  JO-A onto JO, by subgroup: JO-A 5, JO-B 3, the other JO 130; by target type: JO-C 130, JO-A-unclear 3, JO-B1 3, JO-A1 2"), AS.lines.find((l) => l.includes("by subgroup")) ?? "no such line");
const AM = readOf(W, { record: (r) => { r.round = "fly-day-stage12a"; } });
ok("FETCH missed: its checks, NOTHING IS READ, FETCH's Brier term alone, no row and no report", AM.lines[1] === "FETCH (integrity) MISSES" && AM.lines.length === 2 + CHECKS.length + 2
    && AM.lines[2 + 4] === "  MISSED the record is stage 12a′'s fetch (fly-day-stage12a, section 23)" && AM.lines[2 + CHECKS.length] === "NOTHING IS READ (FETCH missed)"
    && AM.lines[3 + CHECKS.length] === "BRIER over 1 (FETCH alone: it missed, and nothing is read): 0.9025 (FETCH 0.95 -> 0)" && AM.rows === null && AM.readings === null && AM.numbers === null
    && !AM.lines.some((l) => /^(FEW|THE CELLS|REPORTED)/.test(l)), AM.lines.slice(-3).join(" | "));
const AE = AGG.readStage12aJo({ outputsText: "{", record: null, circuitText: JSON.stringify(C0) });
ok("outputs that do not parse: one check missed, nothing read, no throw", AE.lines[1] === "FETCH (integrity) MISSES" && AE.lines[2] === "  MISSED the outputs are outputs { cells, edges, targets }" && AE.lines[3] === "NOTHING IS READ (FETCH missed)");

sec("8. The fetch's pure parts (tools/flyJoOutFetch.mjs)");
ok("argsOf: --tables <dir> [--python <p>]; anything else is not ok", eq(FJ.argsOf(["--tables", "d"]), { ok: true, tables: "d", python: "python3" }) && eq(FJ.argsOf(["--tables", "d", "--python", "p"]), { ok: true, tables: "d", python: "p" })
    && [[], ["--tables"], ["--tables", "--python", "p"], ["--tables", "d", "--python"], ["--tables", "d", "--python", "--tables"], ["--tables", "d", "--dry"], ["d"]].every((a) => FJ.argsOf(a).ok === false));
ok("extractCommand: python -I tools/maleCnsJoOutExtract.py on the three tables in <dir>, the prefix JO-, the name, the out", eq(FJ.extractCommand("py", "T", "o.json"), ["py", ["-I", "tools/maleCnsJoOutExtract.py",
    "--annotations", path.join("T", TABLES.annotations.file), "--weights", path.join("T", TABLES.weights.file), "--neurotransmitters", path.join("T", TABLES.neurotransmitters.file), "--prefix", "JO-", "--name", J.name, "--out", "o.json"]]));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Sections 9 and 10: python3 -I with pyarrow, on made-up Feather tables
const py = spawnSync("python3", ["-I", "-c", "import pyarrow, pyarrow.feather, pyarrow.ipc, pyarrow.compute"], { encoding: "utf8" });
if (py.status !== 0) {
    skipped += 2; console.log("\n9. and 10.\n  SKIP  python3 has no pyarrow here: tools/maleCnsJoOutExtract.py and the end-to-end run are not checked by this run");
    finish();
}

sec("9. tools/maleCnsJoOutExtract.py (python3 -I) on made-up Feather tables");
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
const annCols = (cs) => ({ superclass: cs.map(() => "sensory"), type: cs.map((c) => c.type), statusLabel: cs.map((c) => c.statusLabel), bodyId: cs.map((c) => c.bodyId), rootSide: cs.map((c) => c.rootSide),
    instance: cs.map((c) => c.instance), flywireType: cs.map((c) => (c.type ? `fw_${c.type}` : null)), somaSide: cs.map((c) => c.somaSide) });
// 700 rows of bodies that are no cell come first, as the release's table holds many more bodies than the cells: a cell's row must be found wherever it is (the sweep's M239, the first 600 rows only, was green
// when the table held the world's cells alone)
const FAR = Array.from({ length: 700 }, (_, i) => 900001 + i);
const ntCols = (w) => { const cs = w.cells.filter((c) => !c.ntMissing); return { predicted_nt: [...FAR.map(() => "gaba"), ...cs.map(() => "dopamine"), "dopamine"], body: [...FAR, ...cs.map((c) => c.bodyId), 999999],
    consensus_nt: [...FAR.map(() => "gaba"), ...cs.map((c) => c.nt), "gaba"], celltype_predicted_nt_confidence: [...FAR.map(() => 0.9), ...cs.map((c) => c.ntConfidence), 0.5] }; };
const wCols = (w) => { const es = [...w.edges].reverse(), ty = new Map(w.cells.map((c) => [c.bodyId, c.type])); return { weight: es.map((e) => e[2]), type_pre: es.map((e) => ty.get(e[0]) ?? null),
    body_post: es.map((e) => e[1]), body_pre: es.map((e) => e[0]), type_post: es.map((e) => ty.get(e[1]) ?? null) }; };
const writeTables = (w, dir, extra = []) => {
    const spec = { types: { bodyId: "int64", body: "int64", body_pre: "int64", body_post: "int64", weight: "int32", celltype_predicted_nt_confidence: "float64" },
        tables: [{ file: TABLES.annotations.file, columns: annCols(w.cells) }, { file: TABLES.neurotransmitters.file, columns: ntCols(w) }, { file: TABLES.weights.file, columns: wCols(w), chunk: 7 }, ...extra] };
    const sp = path.join(SCR, `spec-${path.basename(dir)}.json`); fs.writeFileSync(sp, JSON.stringify(spec));
    const r = spawnSync("python3", ["-I", path.join(SCR, "mk.py"), sp, dir], { encoding: "utf8" }); if (r.status !== 0) throw new Error(`mk.py: ${r.stderr}`);
};
const dupeOf = (b) => annCols([...W.cells, W.cells.find((c) => c.bodyId === b)]);
writeTables(W, TAB, [{ file: "annotations-dupe-cell.feather", columns: dupeOf(20003) }, { file: "annotations-dupe-target.feather", columns: dupeOf(40001) }]);
const tp = (k) => path.join(TAB, TABLES[k].file);
const MADE = Object.fromEntries(TNAMES.map((k) => [k, { file: TABLES[k].file, sha256: shaFile(tp(k)), ...(k === "weights" ? { rows: W.edges.length } : {}) }]));
const ext = (args) => spawnSync("python3", ["-I", path.join(ENG, "tools", "maleCnsJoOutExtract.py"), ...args], { encoding: "utf8", timeout: 120000 });
const stdArgs = (out, over = {}) => ["--annotations", over.annotations ?? tp("annotations"), "--weights", tp("weights"), "--neurotransmitters", tp("neurotransmitters"), ...(over.noPrefix ? [] : ["--prefix", over.prefix ?? "JO-"]),
    "--name", "made up", "--out", out];
const x1 = path.join(TMP, "x1.json"), r1 = ext(stdArgs(x1)), X1 = r1.status === 0 ? JSON.parse(fs.readFileSync(x1, "utf8")) : null, want = outputsOf(W, MADE);
ok("the extract runs (exit 0) and writes outputs", r1.status === 0 && !!X1, (r1.stdout + r1.stderr).replace(/\n/g, " | ").slice(-300));
ok("its cells are the world's 672 JO cells, sorted by type and bodyId, with every field (the transmitter none where it has no row or no consensus; the confidence to 3 places); not XJO-A1",
    !!X1 && eq(X1.cells, want.cells) && X1.cells.length === 672 && !X1.cells.some((c) => c.bodyId === 50002), X1 ? JSON.stringify(X1.cells.find((x, i) => !eq(x, want.cells[i])) ?? null).slice(0, 300) : "");
ok("its edges are every row from a JO cell, onto any body, sorted, across the weights' record batches; none from another body", !!X1 && eq(X1.edges, want.edges) && X1.edges.length === 815
    && !X1.edges.some((e) => e[2] === 4321 || e[2] === 9 || e[0] === 40001));
ok("its targets are its edges' targets, sorted, each with its annotation, and all four none for the one no annotation holds", !!X1 && eq(X1.targets, want.targets) && X1.targets.length === 15
    && eq(X1.targets.find((t) => t.bodyId === 40005), { bodyId: 40005, type: null, instance: null, somaSide: null, rootSide: null }));
ok("its sources: the three tables' names and sha256, all the weights' rows read", !!X1 && eq(X1.sources, MADE));
ok("its head: the dataset, the server, the time it ran, the licence, the name, the prefix, the counts, in order", !!X1 && X1.dataset === "male-cns:v1.0" && X1.server === TABLES.url && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d/.test(X1.fetchedAt)
    && X1.name === "made up" && X1.prefix === "JO-" && X1.cellCount === 672 && X1.edgeCount === 815 && X1.targetCount === 15 && X1.unannotated === 1 && /^CC-BY-4\.0/.test(X1.license)
    && eq(Object.keys(X1), ["dataset", "server", "fetchedAt", "license", "citation", "name", "prefix", "sources", "cellCount", "edgeCount", "targetCount", "unannotated", "cells", "edges", "targets"]));
ok("it prints its cells, edges, targets and rows, and no weight", r1.stdout.trim().replace(/\\/g, "/") === `[maleCnsJoOutExtract] ${x1.replace(/\\/g, "/")}: 672 cells (JO-), 815 edges out of them onto 15 targets (1 not in the annotations), of ${W.edges.length} rows read`
    && !r1.stdout.includes("4321"), r1.stdout.trim().slice(0, 300));
const x2 = path.join(TMP, "x2.json"), r2 = ext(stdArgs(x2));
ok("run twice it gives the same outputs but for fetchedAt", r2.status === 0 && canon(fs.readFileSync(x1, "utf8")) === canon(fs.readFileSync(x2, "utf8")) && Ear.canonicalCircuit(fs.readFileSync(x1, "utf8")) === canon(fs.readFileSync(x2, "utf8")));
const stops = [
    ["no prefix", () => ext(stdArgs(path.join(TMP, "s1.json"), { noPrefix: true })), /STOP: give --prefix$/m, "s1"],
    ["an empty prefix", () => ext(stdArgs(path.join(TMP, "s2.json"), { prefix: "" })), /STOP: give --prefix$/m, "s2"],
    ["a prefix with no cell", () => ext(stdArgs(path.join(TMP, "s3.json"), { prefix: "ZZ-" })), /STOP: no cell in the annotations for ZZ-$/m, "s3"],
    ["a cell twice in the annotations", () => ext(stdArgs(path.join(TMP, "s4.json"), { annotations: path.join(TAB, "annotations-dupe-cell.feather") })), /STOP: a cell is in the annotations twice$/m, "s4"],
    ["a target twice in the annotations", () => ext(stdArgs(path.join(TMP, "s5.json"), { annotations: path.join(TAB, "annotations-dupe-target.feather") })), /STOP: a target is in the annotations twice$/m, "s5"]];
const sMiss = stops.filter(([, f, re, out]) => { const r = f(); return !(r.status === 2 && re.test(r.stdout) && !fs.existsSync(path.join(TMP, `${out}.json`))); }).map(([k]) => k);
ok("it stops (exit 2, writing nothing) on no prefix, an empty one, one with no cell, a cell or a target twice in the annotations", sMiss.length === 0, sMiss.join(", "));
const xa = path.join(TMP, "xa.json"), ra = ext(stdArgs(xa, { prefix: "JO-A" })), XA = ra.status === 0 ? JSON.parse(fs.readFileSync(xa, "utf8")) : null;
ok("the prefix JO-A alone: JO-A's 50 cells, their 100 edges, their 9 targets", !!XA && XA.cells.length === 50 && XA.cells.every((c) => c.type.startsWith("JO-A")) && XA.edges.length === 100
    && XA.edges.every((e) => e[0] >= 20001 && e[0] <= 20050) && XA.targets.length === 9 && XA.prefix === "JO-A", XA ? `${XA.cells.length}, ${XA.edges.length}, ${XA.targets.length}` : (ra.stdout + ra.stderr).slice(-200));

sec("10. End to end, as copies in a temporary directory: 12a's circuit by its own extract, the fetch (EAR's sha256 set to the made-up tables') and the reader");
const COPY = ["brain/flyJoOut.mjs", "tools/flyJoOutFetch.mjs", "tools/flyEarFetch.mjs", "tools/maleCnsJoOutExtract.py", "tools/maleCnsEarExtract.py", "tools/flyDayStage12aJoAgg.mjs"];
const mkE2e = (name, patch) => {
    const root = path.join(TMP, name); for (const d of ["brain", "tools", "vendor/male-cns", "tables"]) fs.mkdirSync(path.join(root, d), { recursive: true });
    let ear = read("brain/flyEar.mjs"), applied = 0;
    if (patch) for (const [from, to] of patch) { applied += ear.split(from).length - 1 === 1 ? 1 : 0; ear = ear.replace(from, () => to); }
    fs.writeFileSync(path.join(root, "brain/flyEar.mjs"), ear);
    for (const f of COPY) fs.copyFileSync(path.join(ENG, f), path.join(root, f));
    for (const k of TNAMES) fs.copyFileSync(tp(k), path.join(root, "tables", TABLES[k].file));
    const cr = spawnSync("python3", ["-I", path.join(root, "tools", "maleCnsEarExtract.py"), "--annotations", path.join(root, "tables", TABLES.annotations.file), "--weights", path.join(root, "tables", TABLES.weights.file),
        "--neurotransmitters", path.join(root, "tables", TABLES.neurotransmitters.file), "--prefixes", SEL.slice(0, 2).join(","), "--types", SEL.slice(2).join(","), "--name", "made up", "--out", path.join(root, FILES.circuit)],
        { encoding: "utf8", timeout: 120000 });
    return { root, applied, circuitMade: cr.status === 0, cr };
};
const PATCH = [...TNAMES.map((k) => [`sha256: "${TABLES[k].sha256}"`, `sha256: "${MADE[k].sha256}"`]), [`rows: ${TABLES.weights.rows} }`, `rows: ${W.edges.length} }`]];
const e2e = mkE2e("e2e", PATCH), cPath = path.join(e2e.root, FILES.circuit), CX = e2e.circuitMade ? JSON.parse(fs.readFileSync(cPath, "utf8")) : null;
ok("the copy's EAR takes the made-up tables' sha256 and rows (each change applied once)", e2e.applied === 4);
ok("the copy's 12a circuit, by its own maleCnsEarExtract.py from the same tables, is the circuit this gate builds (684 cells, every edge among them)", !!CX && eq(CX.neurons, circuitOf(W, MADE).neurons)
    && eq(CX.edges, circuitOf(W, MADE).edges) && eq(CX.sources, MADE), CX ? `${CX.neurons.length}, ${CX.edges.length}` : (e2e.cr.stdout + e2e.cr.stderr).slice(-300));
const node = (root, rel, args) => spawnSync(process.execPath, [path.join(root, rel), ...args], { encoding: "utf8", timeout: 300000 });
const fr = node(e2e.root, "tools/flyJoOutFetch.mjs", ["--tables", path.join(e2e.root, "tables")]);
const oPath = path.join(e2e.root, FILES.outputs), rPath = path.join(e2e.root, FILES.fetch), rec = fr.status === 0 && fs.existsSync(rPath) ? JSON.parse(fs.readFileSync(rPath, "utf8")) : null;
ok("the fetch's copy runs: the three tables PROVENANCE.md's (the copy's), the extract twice, the outputs and the record written", fr.status === 0 && fs.existsSync(oPath) && !!rec
    && fr.stdout.includes("the two extracts are the same but for fetchedAt") && TNAMES.every((k) => fr.stdout.includes(`[flyJoOutFetch] ${TABLES[k].file}: ${fs.statSync(tp(k)).size} bytes, sha256 ${MADE[k].sha256} -- PROVENANCE.md's`))
    && !fr.stdout.includes("4321"), (fr.stdout + fr.stderr).replace(/\n/g, " | ").slice(-400));
const ex1 = path.join(e2e.root, "tables", "jo-extract-1.json");
ok("the outputs are the first extract, byte for byte; the record holds the tables, both extracts, the outputs' sha256, the command and the versions", !!rec && fs.readFileSync(oPath, "utf8") === fs.readFileSync(ex1, "utf8")
    && rec.round === "fly-day-stage12a-jo" && rec.section === 23 && eq(rec.tables, Object.fromEntries(TNAMES.map((k) => [k, { file: TABLES[k].file, bytes: fs.statSync(tp(k)).size, sha256: MADE[k].sha256 }])))
    && rec.url === TABLES.url && rec.extracts.length === 2 && rec.extracts[0].canonical === rec.extracts[1].canonical && rec.extracts[0].canonical === shaText(canon(fs.readFileSync(oPath, "utf8")))
    && rec.extracts[0].sha256 === shaFile(ex1) && rec.extracts.every((x) => x.printed.startsWith("[maleCnsJoOutExtract] ") && x.printed.includes(": 672 cells (JO-), 815 edges out of them onto 15 targets") && x.seconds >= 0)
    && eq(rec.outputs, { path: FILES.outputs, sha256: shaFile(oPath) }) && rec.command === ["python", ...FJ.extractCommand("python", "<tables>", "<out>")[1]].join(" ")
    && /^Python 3\./.test(rec.python) && /^\d+\.\d+/.test(rec.pyarrow) && typeof rec.when === "string" && rec.what === "the fetch of vendor/male-cns/jo-outputs.json (23.2)", rec ? JSON.stringify(rec).slice(0, 300) : "");
const ar = node(e2e.root, "tools/flyDayStage12aJoAgg.mjs", [oPath, rPath]), AL = ar.stdout.trim().split("\n");
ok("the reader's copy reads them (and the copy's circuit): FETCH HOLDS, the five rows came, the Brier over 6", ar.status === 0 && AL[1] === "FETCH (integrity) HOLDS" && AL.filter((l) => / \(predicted\) CAME: /.test(l)).length === 5
    && AL.some((l) => l.startsWith("BRIER over 6 (FETCH and the five rows): 0.1496 ")) && AL[0] === `[flyDayStage12aJoAgg] stage 12a′ (section 23): ${oPath}, ${rPath}, ${FILES.circuit}`, (ar.stdout + ar.stderr).replace(/\n/g, " | ").slice(-300));
const from = (L) => L.slice(L.findIndex((l) => l.startsWith("THE CELLS")), -1);
ok("its lines from THE CELLS on are those of the outputs and circuit this gate builds (the python's files read as the gate's)", eq(from(AL), from(L0)) && from(L0).length === WANT_LINES.length - 1, `${from(AL).length} and ${from(L0).length}`);
const u1 = node(e2e.root, "tools/flyDayStage12aJoAgg.mjs", []), u2 = node(e2e.root, "tools/flyDayStage12aJoAgg.mjs", [oPath, rPath, "x"]), u3 = node(e2e.root, "tools/flyJoOutFetch.mjs", []);
ok("the reader without its two files, or with three, and the fetch without --tables: usage, exit 2", u1.status === 2 && /usage/.test(u1.stderr) && u2.status === 2 && /usage/.test(u2.stderr) && u3.status === 2 && /usage/.test(u3.stderr));
const bad = mkE2e("e2e-bad", null), br = node(bad.root, "tools/flyJoOutFetch.mjs", ["--tables", path.join(bad.root, "tables")]);
ok("the fetch's copy with the real sha256 refuses the made-up tables: exit 1, nothing written, no extract run", br.status === 1 && /a table is not PROVENANCE\.md's: nothing is written/.test(br.stderr)
    && !fs.existsSync(path.join(bad.root, FILES.outputs)) && !fs.existsSync(path.join(bad.root, FILES.fetch)) && !fs.existsSync(path.join(bad.root, "tables", "jo-extract-1.json")), (br.stdout + br.stderr).replace(/\n/g, " | ").slice(-300));
const gone = mkE2e("e2e-gone", PATCH); fs.rmSync(path.join(gone.root, "tables", TABLES.weights.file));
const gr = node(gone.root, "tools/flyJoOutFetch.mjs", ["--tables", path.join(gone.root, "tables")]);
ok("a table not there: exit 1, it says where to fetch it, nothing written", gr.status === 1 && gr.stderr.includes(`is not there: fetch it by hand from ${TABLES.url}${TABLES.weights.file}`) && !fs.existsSync(path.join(gone.root, FILES.outputs)));
if (process.platform === "win32") console.log("  ----  not run on Windows: the two fetches with a made-up python, which is a script started by its first line"); else {
const fake = path.join(SCR, "fakepy.cjs");
fs.writeFileSync(fake, "#!/usr/bin/env node\nconst a = process.argv.slice(2), i = a.indexOf('--out');\nif (i < 0) process.exit(1);\nrequire('fs').writeFileSync(a[i + 1], JSON.stringify({ n: Math.random(), fetchedAt: 'x' }) + '\\n');\nconsole.log('fake');\n");
fs.chmodSync(fake, 0o755);
const diff = mkE2e("e2e-diff", PATCH), dr = node(diff.root, "tools/flyJoOutFetch.mjs", ["--tables", path.join(diff.root, "tables"), "--python", fake]);
ok("two extracts that differ: exit 1, nothing written", dr.status === 1 && /the two extracts differ \(beyond fetchedAt\): nothing is written/.test(dr.stderr) && !fs.existsSync(path.join(diff.root, FILES.outputs))
    && !fs.existsSync(path.join(diff.root, FILES.fetch)), (dr.stdout + dr.stderr).replace(/\n/g, " | ").slice(-300));
const failPy = path.join(SCR, "failpy.cjs"); fs.writeFileSync(failPy, "#!/usr/bin/env node\nconsole.log('[x] STOP: made up');\nprocess.exit(2);\n"); fs.chmodSync(failPy, 0o755);
const fl = mkE2e("e2e-fail", PATCH), flr = node(fl.root, "tools/flyJoOutFetch.mjs", ["--tables", path.join(fl.root, "tables"), "--python", failPy]);
ok("an extract that fails: exit 1, its output shown, nothing written", flr.status === 1 && /the extract \(run 1\) exited 2: \[x\] STOP: made up/.test(flr.stderr) && !fs.existsSync(path.join(fl.root, FILES.outputs)));
}
fs.writeFileSync(path.join(e2e.root, FILES.circuit), JSON.stringify({ ...CX, edges: CX.edges.filter((e) => !(e[0] === 20001 && e[1] === GF1)) }));
const fr3 = node(e2e.root, "tools/flyDayStage12aJoAgg.mjs", [oPath, rPath]);
ok("the reader's copy reads the circuit from its place: one circuit edge from a JO cell gone there, FETCH misses and nothing is read", fr3.status === 0 && fr3.stdout.includes("FETCH (integrity) MISSES")
    && fr3.stdout.includes("NOTHING IS READ (FETCH missed)") && fr3.stdout.includes("  MISSED every edge from a JO cell onto a circuit cell is the circuit's"), (fr3.stdout + fr3.stderr).replace(/\n/g, " | ").slice(-300));

finish();
