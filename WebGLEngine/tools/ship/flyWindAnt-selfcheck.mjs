// WebGLEngine/tools/ship/flyWindAnt-selfcheck.mjs -- UNNUMBERED. The PURE gate of stage 17a, wind from the antenna (brain/FLY_DAY_DEMO_WIP.md section 30): brain/flyWindAnt.mjs (WIND against values
// written here and against the note's section 30 and PROVENANCE.md; the normal form and the match rule; every measure on a made-up world, against values worked here by hand; every row at its bound and
// NOT WEIGHED where a group is unnamed; the readings; the Brier score; FETCH and each of its checks), the reader tools/flyDayStage17Agg.mjs (made-up worlds: the rows both ways, FETCH missed, its
// lines), the fetch tools/flyWindAntFetch.mjs (its pure parts) and tools/maleCnsWindExtract.py (python3 -I, on made-up Feather tables that pyarrow writes here), and then the extract's own file through
// the reader, end to end.
// As stage 16's gate does since 29.9: the made-up record has a REAL record's shape -- the two runs' raw sha256 DIFFER (each file carries the second it was written) and their canonical hashes are the
// SAME -- and a second run's own raw hash is not spoiled in the list below, because FETCH must hold on it.
// NOTHING HERE READS THE RELEASE'S TABLES OR ANY FILE IN vendor/male-cns BUT PROVENANCE.md: every cell, type, count and synapse is made up. The made-up middles have 100, 50, 40 and 0 synapses of
// input, so every two-step term is exact, and one of them has none, to show that a term with no input is 0. Sections 10 and 11 are skipped, and say so, where python3 has no pyarrow.
// SABOTAGE LOG: tools/flyWindAntSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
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
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "flyWindAnt-gate-"));
const finish = () => {
    finished = true; fs.rmSync(TMP, { recursive: true, force: true });
    console.log(`\n${n - fails}/${n} checks pass${skipped ? ` (${skipped} skipped: see above)` : ""}`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0);
};
const shaText = (s) => createHash("sha256").update(s).digest("hex"), shaFile = (p) => createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const clone = (x) => JSON.parse(JSON.stringify(x));
const near = (a, b) => typeof a === "number" && Math.abs(a - b) < 1e-9;

const Wind = await import("../../brain/flyWindAnt.mjs");
const Ear = await import("../../brain/flyEar.mjs");
const AGG = await import("../flyDayStage17Agg.mjs");
const FT = await import("../flyWindAntFetch.mjs");
const W = Wind.WIND;

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Section 30's choices, written here again (not taken from the module)
const REG = { note: "brain/FLY_DAY_DEMO_WIP.md", section: 30, registeredAt: "dcfc7fdcb", rows: ["NAMED", "SIDES", "WIND-2", "SPLIT"], later: ["ESTIMATE", "FINDS"], papers: ["PAPER-JO", "PAPER-WALK"] };
const KEYS = { WIND: ["JO-C", "JO-E"], HEAR: ["JO-A", "JO-B"] };
const TARGET = "DNa02", REPORTED = ["PFL3", "hDeltaC", "hDeltaK", "WPN"];
const FORECASTS = { FETCH: 0.90, NAMED: 0.70, SIDES: 0.80, "WIND-2": 0.80, SPLIT: 0.65, ESTIMATE: 0.70, FINDS: 0.65, "PAPER-JO": 0.70, "PAPER-WALK": 0.85 };
const TNAMES = ["annotations", "weights", "neurotransmitters"];
const TABLES = { annotations: { file: "body-annotations-male-cns-v1.0-minconf-0.5.feather", sha256: "2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2" },
    weights: { file: "connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather", sha256: "5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e", rows: 25568639 },
    neurotransmitters: { file: "body-neurotransmitters-male-cns-v1.0.feather", sha256: "95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621" },
    url: "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/" };

sec("1. WIND: section 30's fixed choices");
ok("the registration: the note, the section, the commit it was registered at, and its rows", eq(W.registration, { ...REG, rows: REG.rows, later: REG.later, papers: REG.papers }),
    `${W.registration.section} at ${W.registration.registeredAt}`);
ok("the groups' keys and the labels", eq(W.keys, KEYS) && eq(W.groups, ["WIND", "HEAR"]) && /wind cells/.test(W.labels.WIND) && /hearing/.test(W.labels.HEAR), JSON.stringify(W.keys));
ok("the steering target and the reported-only groups", W.target === TARGET && eq(W.reported, REPORTED), `${W.target} / ${W.reported.join(",")}`);
ok("the reported groups say which three 30.2 registered and which one was added after the papers, with the reason", eq(W.reportedRegistered, ["PFL3", "hDeltaC", "WPN"]) && eq(W.reportedAdded, ["hDeltaK"])
    && W.reported.length === W.reportedRegistered.length + W.reportedAdded.length && [...W.reportedRegistered, ...W.reportedAdded].every((k) => W.reported.includes(k))
    && /addendum/.test(W.reportedAddedWhy) && /never a row/.test(W.reportedAddedWhy), `${W.reportedRegistered.join(",")} + ${W.reportedAdded.join(",")}`);
ok("the bound on the two sides", W.bounds.sidesMin === 0.8, `${W.bounds.sidesMin}`);
ok("30.4's forecasts, all nine", eq(W.forecasts, FORECASTS), JSON.stringify(W.forecasts));
ok("17b's wind sense, fixed before the papers were read: ±45°, noise 0.2, 0.4 reported", W.antennae.degrees === 45 && W.antennae.noise === 0.2 && W.antennae.reportedNoise === 0.4, JSON.stringify(W.antennae));
ok("the three tables are 12a's, and the files are this stage's", W.tables === Ear.EAR.tables && W.files.outputs === "vendor/male-cns/wind-outputs.json" && W.files.fetch === "brain/flyDay-stage17.fetch.json"
    && W.files.circuit === Ear.EAR.files.circuit, `${W.files.outputs}`);
ok("it reports the 20 largest of anything it ranks", W.top === 20, `${W.top}`);
ok("the round and the name say what this is", W.round === "fly-day-stage17" && /wind cells/.test(W.name) && /section 30/.test(W.name), W.name);
ok("which groups each row needs", eq(W.needs, { NAMED: [], SIDES: ["WIND"], "WIND-2": ["WIND", "TARGET"], SPLIT: ["WIND", "HEAR", "TARGET"] }), JSON.stringify(W.needs));

sec("2. PROVENANCE.md and the note's section 30");
const PROV = read("vendor/male-cns/PROVENANCE.md");
for (const k of TNAMES) ok(`PROVENANCE.md records the ${k} table and its sha256`, PROV.includes(TABLES[k].file) && PROV.includes(W.tables[k].sha256));
ok("PROVENANCE.md records the release bucket", PROV.includes(TABLES.url));
const PAPERS = read("vendor/papers-stage17/PROVENANCE.md");
ok("the papers' own provenance records four files, their hashes and that they were hashed before being read", /41467_2022_Article_32247/.test(PAPERS) && /elife-85756-v3/.test(PAPERS)
    && (PAPERS.match(/[0-9a-f]{64}/g) || []).length >= 4 && /before any was opened/.test(PAPERS), `${(PAPERS.match(/[0-9a-f]{64}/g) || []).length} hashes`);
const NOTE = read("brain/FLY_DAY_DEMO_WIP.md"), FROM30 = NOTE.slice(NOTE.indexOf("## 30. STAGE 17 REGISTRATION")), NEXT = FROM30.slice(10).search(/\n## \d/),
    S30 = NEXT < 0 ? FROM30 : FROM30.slice(0, NEXT + 10);
ok("the note has section 30, and this gate reads that section alone", S30.startsWith("## 30. STAGE 17 REGISTRATION") && S30.includes("### 30.1") && !S30.slice(10).includes("\n## "),
    `${S30.slice(0, 40)} … ${S30.length} characters`);
ok("30.1 says first that no wind cell has been looked up and no page read", /not one wind cell has been looked up/.test(S30) && /not one page of the four papers/.test(S30));
ok("30.1 says the hearing cells are the ones read so far, and names 12a's JO-A", /JO-A/.test(S30) && /534 other JO cells/.test(S30));
ok("30.2 fixes the match rule, the ±45° antennae and the noise", /what follows is nothing, digits, or a single letter/.test(S30) && /±45°/.test(S30) && /σ = 0.2/.test(S30));
ok("30.2 says the true wind angle never enters the walker", /The true wind angle is never passed into the walker/.test(S30));
for (const r of [...REG.rows, ...REG.later, ...REG.papers]) ok(`30.3 lists the row ${r}`, new RegExp(`\\*\\*${r.replace("-", "\\-")}\\*\\*`).test(S30), "");
ok("30.4's forecasts are the module's", [...REG.rows, ...REG.later, ...REG.papers].every((r) => S30.includes(`| ${r} | **${W.forecasts[r].toFixed(2)}**`)) && S30.includes("| FETCH | **0.90**"), "");
ok("30.3 says a row needing an unnamed group is NOT WEIGHED", /NOT WEIGHED/.test(S30));
ok("30.2's own reported list is the registered three, and hDeltaK is not among them", W.reportedRegistered.every((k) => new RegExp(Wind.normType(k)).test(Wind.normType(S30.slice(S30.indexOf("Reported, never a row"), S30.indexOf("Reported, never a row") + 220))))
    && !/hDeltaK|HDELTAK/.test(S30.slice(S30.indexOf("Reported, never a row"), S30.indexOf("Reported, never a row") + 220)), S30.slice(S30.indexOf("Reported, never a row"), S30.indexOf("Reported, never a row") + 150));
ok("30.6 keeps 29.2's caution about chemical synapses", /chemical synapses only/.test(S30));
const S307 = NOTE.includes("### 30.7") ? NOTE.slice(NOTE.indexOf("### 30.7")) : "";
ok("30.7 records the papers' reading, PAPER-JO not weighed and PAPER-WALK come, and changes no rule", /PAPER-JO is NOT WEIGHED/.test(S307) && /PAPER-WALK CAME/.test(S307)
    && /30.2's rules and 30.4's forecasts are untouched/.test(S307), "");
ok("30.7 names the tension this gate's reader prints: PFL3 against DNa02", /PFL3/.test(S307) && /DNa02/.test(S307));

sec("3. 30.2's normal form and match rule");
ok("the normal form drops spaces, hyphens and underscores and upper-cases", Wind.normType("JO-C") === "JOC" && Wind.normType("jo c") === "JOC" && Wind.normType("JO_C") === "JOC" && Wind.normType(7) === ""
    && Wind.normType(null) === "", `${Wind.normType("jo-c")}`);
ok("the key alone, the key and digits, and the key and ONE letter match", Wind.matchesKey("JO-C", "JO-C") && Wind.matchesKey("JOC1", "JO-C") && Wind.matchesKey("JO-C_L", "JO-C")
    && Wind.matchesKey("JOC12", "JO-C"), "");
ok("two letters, a longer word and a prefix do not match", !Wind.matchesKey("JOCab", "JO-C") && !Wind.matchesKey("JOCELYN", "JO-C") && !Wind.matchesKey("xJO-C", "JO-C") && !Wind.matchesKey("JO", "JO-C"), "");
ok("an empty name or key never matches, however short the name", !Wind.matchesKey("", "JO-C") && !Wind.matchesKey("JO-C", "") && !Wind.matchesKey(null, "JO-C")
    && !Wind.matchesKey("A", "") && !Wind.matchesKey("7", "") && !Wind.matchesKey("", ""), "");
ok("groupsOf puts JO-C and JO-E in WIND, JO-A and JO-B in HEAR, and JO-D in neither", eq(Wind.groupsOf("JO-C"), ["WIND"]) && eq(Wind.groupsOf("JO-E"), ["WIND"]) && eq(Wind.groupsOf("JO-A"), ["HEAR"])
    && eq(Wind.groupsOf("JO-B"), ["HEAR"]) && eq(Wind.groupsOf("JO-D"), []) && eq(Wind.groupsOf("DNa02"), [])
    && eq(Wind.groupsOf("JO-C1"), ["WIND"]) && eq(Wind.groupsOf("JO-CL"), ["WIND"]) && eq(Wind.groupsOf("JOC"), ["WIND"]), "the name is matched against the key, not the key against the name");
ok("typeKeyOf prefers the annotation's type, then type_post, then (untyped)", Wind.typeKeyOf({ type: "JO-C", typePost: "X" }) === "JO-C" && Wind.typeKeyOf({ type: null, typePost: "X" }) === "X"
    && Wind.typeKeyOf({ type: null, typePost: null }) === "(untyped)", "");
ok("signOf is 12a″'s: acetylcholine E, GABA and glutamate I, anything else O", Wind.signOf("acetylcholine") === "E" && Wind.signOf("gaba") === "I" && Wind.signOf("glutamate") === "I"
    && Wind.signOf("serotonin") === "O" && Wind.signOf(null) === "O", "");

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// THE MADE-UP WORLD (every number here is invented). Four wind cells, two a side; two hearing cells; four middles with 100, 50, 40 and 20 synapses of input, so every two-step term is exact; two DNa02
// cells (one of them reached straight from a wind cell, so it is a middle too); PFL3, hDeltaC and WPN named, hDeltaK not; and names the rules must leave out (JOCELYN, JO-D, DNa02x).
const CELLS = [
    { bodyId: 30001, type: "JO-C", instance: "JO-C_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 30002, type: "JO-C", instance: "JO-C_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 30003, type: "JO-E", instance: "JO-E_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 30004, type: "JO-E", instance: "JO-E_R", somaSide: "R", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },   // soma right, root LEFT: the side is the soma's
    { bodyId: 30005, type: "JOCELYN", instance: "JOCELYN", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "gaba" },
    { bodyId: 30006, type: "JO-D", instance: "JO-D_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 30007, type: "xJO-C", instance: "xJO-C_R", somaSide: null, rootSide: "R", statusLabel: "Traced", nt: "gaba" },            // holds JOC inside it: in no group, and in no JO type
    { bodyId: 30008, type: "JO-Cab", instance: "JO-Cab_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "gaba" },           // the key and TWO letters: in no group, but a JO type
    { bodyId: 30009, type: "JO-D", instance: "JO-D_L2", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },     // a second JO-D on the same side: cells is the sum, not the sides
    { bodyId: 30011, type: "JO-A", instance: "JO-A_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 30012, type: "JO-B", instance: "JO-B_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 40001, type: "IN19A001", instance: "IN19A001_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 40002, type: "IN08B003", instance: "IN08B003_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "gaba" },
    { bodyId: 40003, type: "AN19A018", instance: "AN19A018_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "gaba" },
    { bodyId: 40004, type: "IN00A062", instance: "IN00A062_M", somaSide: "M", rootSide: "M", statusLabel: "Traced", nt: "glutamate" },
    { bodyId: 50001, type: "DNa02", instance: "DNa02_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 50002, type: "DNa02", instance: "DNa02_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 50003, type: "DNa02x", instance: "DNa02x_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 50011, type: "PFL3", instance: "PFL3_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 50012, type: "PFL3", instance: "PFL3_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 50021, type: "hDeltaC", instance: "hDeltaC_M", somaSide: "M", rootSide: "M", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 50031, type: "WPN", instance: "WPN_L", somaSide: null, rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },    // no soma side: the root's stands in
    { bodyId: 50032, type: "WP_N", instance: "WP_N_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "acetylcholine" },      // an underscore in the type: the normal form drops it
];
const GROUP_ROWS = [[30001, 40001, 20], [30002, 40001, 10], [30003, 50001, 2], [30004, 40003, 6], [30001, 40004, 5], [30011, 40002, 5], [30012, 40002, 3]];
const MID_ROWS = [[40001, 50001, 30], [40001, 50011, 8], [40002, 50001, 10], [40003, 50011, 12], [40004, 50021, 4]];
const FILL_ROWS = [[900001, 40001, 70], [900002, 40002, 42], [900003, 40003, 34], [900004, 40004, 15], [900005, 50001, 158], [900006, 50002, 150], [900007, 50011, 60], [900008, 50012, 45],
    [900009, 50021, 30], [900010, 50031, 25], [900011, 30001, 9], [900012, 900013, 3]];
const ROWS_ALL = [...MID_ROWS.slice(0, 1), ...GROUP_ROWS, ...MID_ROWS.slice(1), ...FILL_ROWS];      // a middle's row first, so the reversed table holds it last: the extract must still find it
const cellOf = (b) => CELLS.find((c) => c.bodyId === b);
const annOf = (b) => { const c = cellOf(b); const k = ["type", "instance", "somaSide", "rootSide", "statusLabel"];
    return Object.fromEntries(k.map((f) => [f, c ? c[f] : null])); };
const sideOf = (b) => { const a = annOf(b); return (typeof a.somaSide === "string" && a.somaSide) || (typeof a.rootSide === "string" && a.rootSide) || "none"; };
const typeOfCell = (b) => (cellOf(b) ? cellOf(b).type : null);
const postOfRow = (b) => typeOfCell(b) || "FilX";                                                   // the weights table's type_post, which stands in where no annotation holds the body
const WINDC = CELLS.filter((c) => KEYS.WIND.some((k) => Wind.matchesKey(c.type, k))).map((c) => c.bodyId).sort((a, b) => a - b);
const HEARC = CELLS.filter((c) => KEYS.HEAR.some((k) => Wind.matchesKey(c.type, k))).map((c) => c.bodyId).sort((a, b) => a - b);
const TARGETC = CELLS.filter((c) => Wind.normType(c.type) === Wind.normType(TARGET)).map((c) => c.bodyId).sort((a, b) => a - b);
const REPC = Object.fromEntries(REPORTED.map((k) => [k, CELLS.filter((c) => Wind.matchesKey(c.type, k)).map((c) => c.bodyId).sort((a, b) => a - b)]));
const MIDDLES = [...new Set(GROUP_ROWS.map(([, p]) => p))].sort((a, b) => a - b);
const ENDS = [...new Set([...TARGETC, ...Object.values(REPC).flat()])].sort((a, b) => a - b);
const WATCH = [...new Set([...MIDDLES, ...ENDS])].sort((a, b) => a - b);
const inSyn = (b) => ROWS_ALL.filter(([, p]) => p === b).reduce((a, [, , w]) => a + w, 0);
const inRows = (b) => ROWS_ALL.filter(([, p]) => p === b).length;
const givesTo = (ids, post) => { const at = {}; for (const [pre, p, w] of ROWS_ALL) if (p === post && ids.includes(pre)) at[sideOf(pre)] = (at[sideOf(pre)] || 0) + w;
    return Object.fromEntries(Object.keys(at).sort().map((k) => [k, at[k]])); };
const ontoOf = (b) => ROWS_ALL.filter(([pre, p]) => pre === b && ENDS.includes(p)).map(([, p, w]) => [p, w]).sort((x, y) => x[0] - y[0]);
const topInputTypesOf = (b) => { const at = new Map();
    for (const [pre, p, w] of ROWS_ALL) if (p === b) { const t = typeOfCell(pre) || "(untyped)"; at.set(t, (at.get(t) || 0) + w); }
    return [...at.entries()].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).slice(0, 20).map(([t, w]) => [t, w]); };
const joTypesOf = () => { const at = new Map();
    for (const c of CELLS) if (Wind.normType(c.type).startsWith("JO")) { const s = at.get(c.type) || {}; s[sideOf(c.bodyId)] = (s[sideOf(c.bodyId)] || 0) + 1; at.set(c.type, s); }
    return [...at.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([type, sides]) => ({ type, cells: Object.values(sides).reduce((a, b) => a + b, 0), sides })); };
const PROV_SOURCES = { annotations: { file: TABLES.annotations.file, sha256: TABLES.annotations.sha256 },
    weights: { file: TABLES.weights.file, sha256: TABLES.weights.sha256, rows: TABLES.weights.rows }, neurotransmitters: { file: TABLES.neurotransmitters.file, sha256: TABLES.neurotransmitters.sha256 } };
const ntOf = (b) => ([...WATCH, ...WINDC, ...HEARC].includes(b) && cellOf(b) ? cellOf(b).nt : null);
/** The file the extract writes for this world, with whichever table hashes are given. */
const fileOf = (sources) => ({
    dataset: "male-cns:v1.0", server: TABLES.url, fetchedAt: "2026-12-25T00:00:00+00:00",
    license: "CC-BY-4.0 (as vendor/male-cns/PROVENANCE.md records for this dataset from the Neuprint server; the release bucket's README states none; not re-confirmed)",
    citation: "Janelia FlyEM male-cns connectome v1.0, flat-connectome release files (gs://flyem-male-cns)", name: W.name,
    windKeys: [...KEYS.WIND], hearKeys: [...KEYS.HEAR], targetKey: TARGET, reportedKeys: [...REPORTED], sources,
    counts: { wind: WINDC.length, hear: HEARC.length, both: 0, target: TARGETC.length, middles: MIDDLES.length,
        windPairs: GROUP_ROWS.filter(([p]) => WINDC.includes(p)).length, hearPairs: GROUP_ROWS.filter(([p]) => HEARC.includes(p)).length, rowsRead: ROWS_ALL.length },
    joTypes: joTypesOf(),
    wind: WINDC.map((b) => ({ bodyId: b, ...annOf(b), nt: ntOf(b), side: sideOf(b) })),
    hear: HEARC.map((b) => ({ bodyId: b, ...annOf(b), nt: ntOf(b), side: sideOf(b) })),
    targets: TARGETC.map((b) => ({ bodyId: b, ...annOf(b), nt: ntOf(b), side: sideOf(b), inSynapses: inSyn(b), inRows: inRows(b), topInputTypes: topInputTypesOf(b) })),
    reported: REPORTED.map((k) => ({ key: k, cells: REPC[k].map((b) => ({ bodyId: b, ...annOf(b), nt: ntOf(b), side: sideOf(b), inSynapses: inSyn(b), inRows: inRows(b), topInputTypes: topInputTypesOf(b) })) })),
    middles: MIDDLES.map((b) => ({ bodyId: b, ...annOf(b), typePost: postOfRow(b), nt: ntOf(b), side: sideOf(b), inSynapses: inSyn(b), inRows: inRows(b),
        fromWind: givesTo(WINDC, b), fromHear: givesTo(HEARC, b), onto: ontoOf(b) })),
});
const FILE = fileOf(PROV_SOURCES);
const RECORD = { round: "fly-day-stage17", section: 30, what: "made up for the gate", when: "2026-12-25T00:00:00.000Z", tables: PROV_SOURCES, url: TABLES.url,
    extracts: [{ sha256: shaText(JSON.stringify(FILE)), canonical: "c".repeat(64), seconds: 1, printed: "made up" }, { sha256: "b".repeat(64), canonical: "c".repeat(64), seconds: 1, printed: "made up" }],
    outputs: { path: W.files.outputs, sha256: shaText(JSON.stringify(FILE)) }, command: "made up", python: "Python 3.x", pyarrow: "27.0.0" };
const CIRCUIT = JSON.stringify({ made: "up", cells: [] });

sec("4. the world the gate made, and measuresOf on it");
ok("the world's groups are what the rules pick: four wind cells, two hearing, and the near-misses left out", eq(WINDC, [30001, 30002, 30003, 30004]) && eq(HEARC, [30011, 30012])
    && !WINDC.includes(30005) && !WINDC.includes(30006), `${WINDC.join(",")} / ${HEARC.join(",")}`);
ok("the target is matched exactly: the two DNa02s, not DNa02x", eq(TARGETC, [50001, 50002]), TARGETC.join(","));
ok("the reported groups: PFL3 two cells, hDeltaC one, WPN two (WPN and WP_N, the underscore dropped), hDeltaK none", eq(REPC.PFL3, [50011, 50012]) && eq(REPC.hDeltaC, [50021])
    && eq(REPC.WPN, [50031, 50032]) && eq(REPC.hDeltaK, []), REPC.WPN.join(","));
ok("the near-misses are in no group: xJO-C holds the key inside it, JO-Cab has two letters after it", !WINDC.includes(30007) && !WINDC.includes(30008) && !HEARC.includes(30007), "");
ok("a cell's side is its soma's, and its root's only where there is no soma side", sideOf(30004) === "R" && cellOf(30004).rootSide === "L" && sideOf(50031) === "L" && cellOf(50031).somaSide === null,
    `${sideOf(30004)} (root ${cellOf(30004).rootSide}), ${sideOf(50031)} (soma ${cellOf(50031).somaSide})`);
ok("the middles are every cell a group reaches, the target cell among them", eq(MIDDLES, [40001, 40002, 40003, 40004, 50001]), MIDDLES.join(","));
ok("the made-up inputs are what the rows add up to (100, 50, 40, 20 and 200)", inSyn(40001) === 100 && inSyn(40002) === 50 && inSyn(40003) === 40 && inSyn(40004) === 20 && inSyn(50001) === 200,
    `${inSyn(40001)}/${inSyn(40002)}/${inSyn(40003)}/${inSyn(40004)}/${inSyn(50001)}`);
const M0 = Wind.measuresOf(FILE);
ok("it names both groups and the target", M0.named.WIND && M0.named.HEAR && M0.named.TARGET && M0.groups.WIND.cells === 4 && M0.groups.HEAR.cells === 2 && M0.target.cells === 2, "");
ok("the wind cells a side: two left, two right", eq(M0.groups.WIND.sides, { L: 2, R: 2, M: 0, none: 0 }), JSON.stringify(M0.groups.WIND.sides));
ok("no cell is in both groups", M0.both === 0 && eq(M0.bothBodies, []), `${M0.both}`);
const T0 = M0.groups.WIND.onto.TARGET;
ok("D1 onto the target is the wind cells' own synapses: 2, all left (worked by hand)", near(T0.d1.both, 2) && near(T0.d1.L, 2) && near(T0.d1.R, 0), `${T0.d1.both} (L ${T0.d1.L}, R ${T0.d1.R})`);
ok("D2 onto the target is 9: 40001 carries (20 + 10) × 30 / 100, left 6 and right 3 (worked by hand)", near(T0.d2.both, 9) && near(T0.d2.L, 6) && near(T0.d2.R, 3), `${T0.d2.both} (L ${T0.d2.L}, R ${T0.d2.R})`);
ok("one cell carries it, and its sign is E (acetylcholine)", T0.carriers === 1 && near(T0.signs.E, 9) && near(T0.signs.I, 0) && near(T0.signs.O, 0), `${T0.carriers}, E ${T0.signs.E}`);
const H0 = M0.groups.HEAR.onto.TARGET;
ok("the hearing cells' D2 onto the target is 1.6, through a GABA cell", near(H0.d2.both, 1.6) && near(H0.signs.I, 1.6) && near(H0.d1.both, 0), `${H0.d2.both}, I ${H0.signs.I}`);
ok("onto PFL3 the wind cells' D2 is 4.2 (2.4 through 40001 and 1.8 through 40003) and D1 is 0", near(M0.groups.WIND.onto.PFL3.d2.both, 4.2) && near(M0.groups.WIND.onto.PFL3.d1.both, 0),
    `${M0.groups.WIND.onto.PFL3.d2.both}`);
ok("onto hDeltaC it is 1.0, and onto WPN nothing reaches", near(M0.groups.WIND.onto.hDeltaC.d2.both, 1) && near(M0.groups.WIND.onto.WPN.d2.both, 0), `${M0.groups.WIND.onto.hDeltaC.d2.both}`);
ok("hDeltaK is in the reported list and is NOT NAMED", M0.reported.some((r) => r.key === "hDeltaK" && !r.named && r.cells === 0) && M0.reported.length === 4, JSON.stringify(M0.reported.map((r) => `${r.key} ${r.cells}`)));
ok("a middle whose input is not a number carries nothing either (it is read as none, not as one)",
    near(Wind.measuresOf({ ...FILE, middles: FILE.middles.map((m) => ({ ...m, inSynapses: null })) }).groups.WIND.onto.TARGET.d2.both, 0)
    && near(Wind.measuresOf({ ...FILE, middles: FILE.middles.map((m) => { const { inSynapses, ...rest } = m; return rest; }) }).groups.WIND.onto.TARGET.d2.both, 0), "");
ok("a middle with no input in the table carries nothing (the in(x) = 0 rule)", near(Wind.measuresOf({ ...FILE, middles: FILE.middles.map((m) => ({ ...m, inSynapses: 0 })) }).groups.WIND.onto.TARGET.d2.both, 0)
    && near(Wind.measuresOf({ ...FILE, middles: FILE.middles.map((m) => ({ ...m, inSynapses: 0 })) }).groups.WIND.onto.TARGET.d1.both, 2), "the direct synapses stay");
ok("the share of the two sides is 1.0 here, and null where no wind cell is named", M0.sidesShare.WIND === 1 && Wind.measuresOf({ ...FILE, wind: [] }).sidesShare.WIND === null, `${M0.sidesShare.WIND}`);
ok("the share is of the LEFT and RIGHT cells alone: five on neither side do not move it", (() => { const f = { ...FILE, wind: [...Array.from({ length: 8 }, (_, i) => ({ ...FILE.wind[0], bodyId: 31000 + i, side: "L" })),
    ...Array.from({ length: 10 }, (_, i) => ({ ...FILE.wind[1], bodyId: 32000 + i, side: "R" })), ...Array.from({ length: 5 }, (_, i) => ({ ...FILE.wind[0], bodyId: 33000 + i, side: "M" }))] };
    return near(Wind.measuresOf(f).sidesShare.WIND, 0.8) && Wind.rowsOf(Wind.measuresOf(f)).SIDES === true; })(), "8 left, 10 right, 5 on neither");
ok("the cells that take the most from the wind cells are in order, with the target cell last", eq(M0.topMiddles.map((x) => x.bodyId), [40001, 40003, 40004, 50001]), M0.topMiddles.map((x) => `${x.bodyId}:${x.fromWind}`).join(" "));
ok("their largest types are in order by synapses from the wind cells", eq(M0.topTypes.map((t) => `${t.type} ${t.synapses}`), ["IN19A001 30", "AN19A018 6", "IN00A062 5", "DNa02 2"]),
    JSON.stringify(M0.topTypes.map((t) => t.type)));
ok("every JO type the annotations hold is reported, the ones in no group too, and not the name that only holds JO inside it",
    eq(M0.joTypes.map((j) => j.type), ["JO-A", "JO-B", "JO-C", "JO-Cab", "JO-D", "JO-E", "JOCELYN"]) && !M0.joTypes.some((j) => j.type === "xJO-C"), M0.joTypes.map((j) => j.type).join(","));
ok("a JO type's cells are the cells, not the sides it has (two JO-D on the left count two)", eq(M0.joTypes.find((j) => j.type === "JO-D"), { type: "JO-D", cells: 2, sides: { L: 2 } }),
    JSON.stringify(M0.joTypes.find((j) => j.type === "JO-D")));
ok("the target cells carry their own input and ALL of their largest input types, in order", M0.target.list[0].input === 200
    && eq(M0.target.list[0].topInputTypes, [["(untyped)", 158], ["IN19A001", 30], ["IN08B003", 10], ["JO-E", 2]]), JSON.stringify(M0.target.list[0].topInputTypes));
ok("it ranks at most the 20 largest, of middles and of their types alike", (() => { const many = Array.from({ length: 24 }, (_, i) => ({ bodyId: 41000 + i, type: `IN${i}`, typePost: `IN${i}`, nt: "gaba", side: "L",
    inSynapses: 10, inRows: 2, fromWind: { L: 24 - i }, fromHear: {}, onto: [[50001, 1]] }));
    const M = Wind.measuresOf({ ...FILE, middles: [...FILE.middles, ...many] });
    return M.topMiddles.length === W.top && M.topTypes.length === W.top && M.topMiddles[0].bodyId === 40001; })(), "24 cells carrying, 20 reported");

sec("5. the four rows, at their bounds and where a group is unnamed");
const rows0 = Wind.rowsOf(M0);
ok("on this world every row comes", eq(rows0, { NAMED: true, SIDES: true, "WIND-2": true, SPLIT: true }), JSON.stringify(rows0));
const withWind = (cells) => ({ ...FILE, wind: cells, counts: { ...FILE.counts, wind: cells.length, both: 0 } });
const windOn = (l, r) => withWind([...Array.from({ length: l }, (_, i) => ({ ...FILE.wind[0], bodyId: 31000 + i, side: "L" })),
    ...Array.from({ length: r }, (_, i) => ({ ...FILE.wind[1], bodyId: 32000 + i, side: "R" }))]);
ok("NAMED needs a wind cell on EACH side: one a side comes, left only does not, right only does not",
    Wind.rowsOf(Wind.measuresOf(windOn(1, 1))).NAMED && !Wind.rowsOf(Wind.measuresOf(windOn(3, 0))).NAMED && !Wind.rowsOf(Wind.measuresOf(windOn(0, 3))).NAMED, "");
ok("SIDES is the smaller side over the larger: 8 of 10 comes (the bound), 7 of 10 does not", Wind.rowsOf(Wind.measuresOf(windOn(8, 10))).SIDES === true
    && Wind.rowsOf(Wind.measuresOf(windOn(7, 10))).SIDES === false && Wind.rowsOf(Wind.measuresOf(windOn(10, 8))).SIDES === true, "");
ok("a wind cell on neither side (M) counts in the cells but in no side", Wind.measuresOf(withWind([{ ...FILE.wind[0], side: "M" }])).groups.WIND.sides.M === 1
    && Wind.rowsOf(Wind.measuresOf(withWind([{ ...FILE.wind[0], side: "M" }]))).NAMED === false, "");
const wind1 = { ...FILE, wind: [], counts: { ...FILE.counts, wind: 0, both: 0 } };
ok("with no wind cell named, NAMED does not come and SIDES, WIND-2 and SPLIT are NOT WEIGHED", eq(Wind.rowsOf(Wind.measuresOf(wind1)), { NAMED: false, SIDES: null, "WIND-2": null, SPLIT: null }),
    JSON.stringify(Wind.rowsOf(Wind.measuresOf(wind1))));
const noTarget = clone(FILE); noTarget.targets = []; noTarget.counts.target = 0;
noTarget.middles = noTarget.middles.map((m) => ({ ...m, onto: m.onto.filter(([p]) => !TARGETC.includes(p)) }));
ok("with the target not named, WIND-2 and SPLIT are NOT WEIGHED and the other two still read", eq(Wind.rowsOf(Wind.measuresOf(noTarget)), { NAMED: true, SIDES: true, "WIND-2": null, SPLIT: null }), "");
const noHear = { ...FILE, hear: [], counts: { ...FILE.counts, hear: 0, both: 0 } };
ok("with no hearing cell named, SPLIT alone is NOT WEIGHED", Wind.rowsOf(Wind.measuresOf(noHear)).SPLIT === null && Wind.rowsOf(Wind.measuresOf(noHear))["WIND-2"] === true, "");
const d2Under = clone(FILE); d2Under.middles.find((m) => m.bodyId === 40001).onto = [[50001, 1], [50011, 8]];
ok("WIND-2 needs the two-step sum to be GREATER: 0.3 against 2 does not come, and an equal sum does not either",
    Wind.rowsOf(Wind.measuresOf(d2Under))["WIND-2"] === false && (() => { const f = clone(FILE); f.middles.find((m) => m.bodyId === 40001).onto = [[50001, 20 / 3], [50011, 8]];
        return near(Wind.measuresOf(f).groups.WIND.onto.TARGET.d2.both, 2) && Wind.rowsOf(Wind.measuresOf(f))["WIND-2"] === false; })(), "");
const heardMore = clone(FILE); heardMore.middles.find((m) => m.bodyId === 40002).onto = [[50001, 100]];
ok("SPLIT needs wind's two-step sum to be at least hearing's: 9 against 16 does not come, and an equal sum does come",
    Wind.rowsOf(Wind.measuresOf(heardMore)).SPLIT === false && (() => { const f = clone(FILE); f.middles.find((m) => m.bodyId === 40002).onto = [[50001, 56.25]];
        return near(Wind.measuresOf(f).groups.HEAR.onto.TARGET.d2.both, 9) && Wind.rowsOf(Wind.measuresOf(f)).SPLIT === true; })(), "");
const inBoth = clone(FILE); inBoth.hear.push({ ...inBoth.wind[0] }); inBoth.hear.sort((a, b) => a.bodyId - b.bodyId); inBoth.counts.hear = inBoth.hear.length; inBoth.counts.both = 1;
ok("SPLIT does not come when a body is in both groups, however the two-step sums fall", Wind.measuresOf(inBoth).both === 1 && Wind.rowsOf(Wind.measuresOf(inBoth)).SPLIT === false
    && eq(Wind.measuresOf(inBoth).bothBodies, [30001]), "");

sec("6. the readings and 30.4's Brier score");
const RD = Wind.readingsOf(M0, rows0);
ok("there is a reading for each of the four rows, in order, each with its numbers", eq(RD.map((r) => r[0]), REG.rows) && /4 wind cells \(L 2 \+ R 2\)/.test(RD[0][2]) && /100.0% of the larger/.test(RD[1][2])
    && /two-step D2 9.000 against the direct D1 2.000/.test(RD[2][2]) && /0 cells are in both groups/.test(RD[3][2]), RD.map((r) => r[2]).join(" | ").slice(0, 160));
ok("each reading carries its own row's answer: with no wind cell, NAMED reads did-not-come and SIDES reads not-weighed",
    (() => { const M = Wind.measuresOf(wind1), r = Wind.rowsOf(M), rd = Wind.readingsOf(M, r);
        return rd[0][1] === false && rd[1][1] === null && rd[2][1] === null && rd[3][1] === null; })(), "");
ok("a reading says so where the share is none", /no wind cell is named/.test(Wind.readingsOf(Wind.measuresOf(wind1), Wind.rowsOf(Wind.measuresOf(wind1)))[1][2]), "");
ok("SPLIT's reading names wind's sum first and hearing's second, not the other way about",
    RD[3][2] === "0 cells are in both groups; wind's D2 9.000 against hearing's 1.600", RD[3][2]);
const B_ALL = Wind.brierOf(true, rows0), B_NONE = Wind.brierOf(false, null), B_SOME = Wind.brierOf(true, Wind.rowsOf(Wind.measuresOf(noTarget)));
ok("with every row come, the score is the mean of (1 - p)² over FETCH and the four rows (worked by hand)",
    B_ALL.n === 5 && near(B_ALL.brier, (0.01 + 0.09 + 0.04 + 0.04 + 0.1225) / 5) && eq(B_ALL.skipped, []), `${B_ALL.brier.toFixed(4)} over ${B_ALL.n}`);
ok("where FETCH misses, the score is FETCH's term alone: 0.90² over one", B_NONE.n === 1 && near(B_NONE.brier, 0.81) && eq(B_NONE.terms.map((t) => t.row), ["FETCH"]), `${B_NONE.brier}`);
ok("and no row is scored where FETCH missed, even if rows are passed in", Wind.brierOf(false, rows0).n === 1 && near(Wind.brierOf(false, rows0).brier, 0.81)
    && eq(Wind.brierOf(false, rows0).skipped, []), `${Wind.brierOf(false, rows0).n} term`);
ok("the rows that are NOT WEIGHED are left out of the score and listed", B_SOME.n === 3 && eq(B_SOME.skipped, ["WIND-2", "SPLIT"]) && near(B_SOME.brier, (0.01 + 0.09 + 0.04) / 3),
    `${B_SOME.brier.toFixed(4)} over ${B_SOME.n}, without ${B_SOME.skipped.join(" and ")}`);
ok("a row that did not come is scored, not dropped", near(Wind.brierOf(true, { ...rows0, SPLIT: false }).brier, (0.01 + 0.09 + 0.04 + 0.04 + 0.4225) / 5),
    `${Wind.brierOf(true, { ...rows0, SPLIT: false }).brier.toFixed(4)}`);
ok("17b's two rows and the papers' two are not in 17a's score", !B_ALL.terms.some((t) => ["ESTIMATE", "FINDS", "PAPER-JO", "PAPER-WALK"].includes(t.row)), B_ALL.terms.map((t) => t.row).join(","));

sec("7. FETCH (integrity) and every one of its checks");
const F0 = Wind.fetchCheck({ outputsText: JSON.stringify(FILE), record: RECORD, circuitText: CIRCUIT });
ok("FETCH holds on a sound file and a record of a real run's shape (the two runs' raw hashes differ, their canonical hashes are equal)", F0.held && F0.checks.length === 19
    && RECORD.extracts[0].sha256 !== RECORD.extracts[1].sha256 && RECORD.extracts[0].canonical === RECORD.extracts[1].canonical, `${F0.checks.filter((c) => c.held).length}/${F0.checks.length}`);
ok("it misses, and reads nothing else, where the file does not parse, and that check itself reads MISSED", (() => { const g = Wind.fetchCheck({ outputsText: "{", record: RECORD, circuitText: CIRCUIT });
    return !g.held && g.checks.length === 2 && g.checks[0].held === false && /parses/.test(g.checks[0].name); })(), "");
ok("it misses where 12a's circuit does not parse, and that check reads MISSED", (() => { const g = Wind.fetchCheck({ outputsText: JSON.stringify(FILE), record: RECORD, circuitText: "nope" });
    return !g.held && g.checks[1].held === false && /circuit parses/.test(g.checks[1].name); })(), "");
ok("it misses where there is no record at all", !Wind.fetchCheck({ outputsText: JSON.stringify(FILE), record: null, circuitText: CIRCUIT }).held, "");
const SPOILS = [
    ["the annotations table is not the release's", (f) => { f.sources.annotations.sha256 = "0".repeat(64); }],
    ["the weights table is not the release's", (f) => { f.sources.weights.sha256 = "0".repeat(64); }],
    ["the transmitter table is not the release's", (f) => { f.sources.neurotransmitters.sha256 = "0".repeat(64); }],
    ["a table's file name is not the release's", (f) => { f.sources.weights.file = "weights.feather"; }],
    ["the weights table's row count is not the release's", (f) => { f.sources.weights.rows = 25568638; }],
    ["a wind key is not this section's", (f) => { f.windKeys = ["JO-C", "JO-F"]; }],
    ["a hearing key is not this section's", (f) => { f.hearKeys = ["JO-A"]; }],
    ["the target key is not this section's", (f) => { f.targetKey = "PFL3"; }],
    ["the reported groups are in another order", (f) => { f.reportedKeys = ["WPN", "PFL3", "hDeltaC", "hDeltaK"]; }],
    ["a wind cell's type does not match the key its group is in", (f) => { f.wind[0].type = "JO-D"; }],
    ["a hearing cell's type does not match its key", (f) => { f.hear[0].type = "JO-C"; }],
    ["a target cell's type is not exactly the target", (f) => { f.targets[0].type = "DNa02x"; }],
    ["a middle's row goes to a cell that is neither a target nor a reported cell", (f) => { f.middles[0].onto[0][0] = 777777; }],
    ["a middle's row carries no synapse", (f) => { f.middles[0].onto[0][1] = 0; }],
    ["a middle takes nothing from either group", (f) => { f.middles[1].fromWind = {}; f.middles[1].fromHear = {}; }],
    ["a middle's own input is not a number", (f) => { f.middles[0].inSynapses = null; }],
    ["a middle's own input is below zero", (f) => { f.middles[0].inSynapses = -1; }],
    ["the wind cells are not sorted", (f) => { f.wind.reverse(); }],
    ["the middles are not sorted", (f) => { f.middles.reverse(); }],
    ["a middle's rows are not sorted", (f) => { f.middles[0].onto.reverse(); }],
    ["a count is not the file's own list", (f) => { f.counts.middles = 99; }],
    ["the count of cells in both groups is not the lists'", (f) => { f.counts.both = 2; }],
    ["a named cell's type is missing from the JO types", (f) => { f.joTypes = f.joTypes.filter((j) => j.type !== "JO-C"); }],
    ["a reported group is missing from the file", (f) => { f.reported = f.reported.slice(1); }],
    ["the record's round is another round", null, (r) => { r.round = "fly-day-stage16"; }],
    ["the record's section is another section", null, (r) => { r.section = 29; }],
    ["the record holds one extract only", null, (r) => { r.extracts = [r.extracts[0]]; }],
    ["the record holds three extracts", null, (r) => { r.extracts = [...r.extracts, { ...r.extracts[1] }]; }],
    ["the record holds no extract at all", null, (r) => { r.extracts = []; }],
    ["an extract's raw hash is missing", null, (r) => { delete r.extracts[1].sha256; }],
    ["an extract's raw hash is not a hash", null, (r) => { r.extracts[1].sha256 = "short"; }],
    ["the two runs' canonical hashes differ", null, (r) => { r.extracts[1].canonical = "d".repeat(64); }],
    ["a canonical hash is missing", null, (r) => { delete r.extracts[0].canonical; }],
    ["the record's tables are not the file's", null, (r) => { r.tables.weights = { ...r.tables.weights, sha256: "0".repeat(64) }; }],
    ["the record names another file's hash", null, (r) => { r.outputs.sha256 = "e".repeat(64); }, true],
    ["the file read is not the one the record names", (f) => { f.counts.rowsRead += 1; f.middles[0].inRows += 1; }, null, true],
    ["the record's file hash is not the first run's", null, (r) => { r.extracts[0].sha256 = "f".repeat(64); }, true],
    ["a table's hash is wrong in the file AND in the record, so only the release's own hash can catch it", (f) => { f.sources.annotations.sha256 = "0".repeat(64); },
        (r) => { r.tables.annotations = { ...r.tables.annotations, sha256: "0".repeat(64) }; }],
    ["a table's file name is wrong in the file and the record (the hashes still agree)", (f) => { f.sources.neurotransmitters.file = "nt.feather"; },
        (r) => { r.tables.neurotransmitters = { ...r.tables.neurotransmitters, file: "nt.feather" }; }],
    ["the target key is spelled another way, though it normalises the same", (f) => { f.targetKey = "DN-a02"; }],
    ["neither run recorded a canonical hash", null, (r) => { delete r.extracts[0].canonical; delete r.extracts[1].canonical; }],
    ["a middle's LAST row goes to a cell that is no end, so the order is still right", (f) => { f.middles[0].onto[1][0] = 777777; }],
    ["the count of wind cells is not the file's list", (f) => { f.counts.wind = 9; }],
    ["a HEARING cell's type is missing from the JO types", (f) => { f.joTypes = f.joTypes.filter((j) => j.type !== "JO-A"); }],
    ["the same body is in the wind list twice", (f) => { f.wind = [f.wind[0], ...f.wind]; f.counts.wind = f.wind.length; }],
];
for (const [what, spoilFile, spoilRecord, keepHash] of SPOILS) {
    const f = clone(FILE), r = clone(RECORD);
    if (spoilFile) spoilFile(f);
    const text = JSON.stringify(f);
    if (!keepHash) { r.outputs.sha256 = shaText(text); if ((r.extracts || [])[0]) r.extracts[0].sha256 = shaText(text); }
    if (spoilRecord) spoilRecord(r);
    const got = Wind.fetchCheck({ outputsText: text, record: r, circuitText: CIRCUIT });
    ok(`FETCH misses when ${what}`, !got.held, got.checks.filter((c) => !c.held).map((c) => c.name).join("; ").slice(0, 110) || "nothing missed");
}
const sound = clone(RECORD); sound.extracts[1].seconds = 99; sound.python = "Python 3.13.18";
ok("FETCH still holds where only the run's own notes differ (the seconds it took, the python version)", Wind.fetchCheck({ outputsText: JSON.stringify(FILE), record: sound, circuitText: CIRCUIT }).held, "");

sec("8. the reader tools/flyDayStage17Agg.mjs");
const R0 = AGG.readStage17({ outputsText: JSON.stringify(FILE), record: RECORD, circuitText: CIRCUIT, paths: { outputs: "o.json", record: "r.json", circuit: "c.json" } });
ok("it reads the sound world: FETCH holds, the four rows come, the score is 5 terms", R0.fetch.held && eq(R0.rows, rows0) && R0.brier.n === 5, R0.lines.filter((l) => /MISSED/.test(l)).join(" | ").slice(0, 160));
ok("its first line names the section and the files it read", /stage 17a \(section 30\): o.json, r.json, c.json/.test(R0.lines[0]), R0.lines[0]);
ok("it prints every FETCH check, held or missed", R0.lines.filter((l) => /^ {2}(held|MISSED) /.test(l)).length === 19, `${R0.lines.filter((l) => /^ {2}(held|MISSED) /.test(l)).length} lines`);
ok("it prints the cells it found and the target", /4 wind cells \(JO-C, JO-E: L 2 \+ R 2\), 2 hearing cells/.test(R0.lines.join("\n")) && /the target DNa02 has 2 cells \(50001 L, 50002 R\)/.test(R0.lines.join("\n")),
    R0.lines.find((l) => /THE CELLS/.test(l)) || "");
for (const r of REG.rows) ok(`it prints the row ${r} with CAME and its numbers`, R0.lines.some((l) => l.startsWith(`${r} (predicted) CAME:`)), (R0.lines.find((l) => l.startsWith(`${r} (`)) || "").slice(0, 110));
ok("it says the target is this tree's choice and that the papers put PFL3 there", /THE TARGET IS THIS TREE'S CHOICE/.test(R0.lines.join("\n")) && /30.7's papers put PFL3 at the walking command/.test(R0.lines.join("\n")), "");
ok("it keeps 29.2's caution and takes no verdict", /CHEMICAL synapses only/.test(R0.lines.join("\n")) && /there is no verdict and no claim/.test(R0.lines.join("\n")), "");
ok("it prints the Brier line with each term", /BRIER over 5 \(FETCH and 4 of 17a's four rows\): 0\.0605 \(FETCH 0\.9 -> 1, NAMED 0\.7 -> 1, SIDES 0\.8 -> 1, WIND-2 0\.8 -> 1, SPLIT 0\.65 -> 1\)/
    .test(R0.lines.join("\n")), R0.lines.find((l) => /^BRIER/.test(l)) || "");
ok("it reports each group's own D1 and D2 onto the target, the right way round", /  WIND onto DNa02: D1 2\.000 \(L 2\.000, R 0\.000\); D2 9\.000 \(L 6\.000, R 3\.000\) through 1 cells/.test(R0.lines.join("\n"))
    && /  HEAR onto DNa02: D1 0\.000 \(L 0\.000, R 0\.000\); D2 1\.600/.test(R0.lines.join("\n")), R0.lines.find((l) => /WIND onto DNa02/.test(l)) || "");
ok("it reports the reported groups, PFL3's two-step sum among them, each marked 30.2's or added after the papers",
    /PFL3 \(30\.2; 2 cells\): wind D1 0\.000, D2 4\.200/.test(R0.lines.join("\n")) && /hDeltaK \(added after 30\.7; NOT NAMED\)/.test(R0.lines.join("\n"))
    && /hDeltaK is not 30\.2's: the 2024 addendum/.test(R0.lines.join("\n")), R0.lines.find((l) => /PFL3 \(/.test(l)) || "");
ok("it reports every JO type, the cells that take the most, and the largest types", /JO-Cab 1; L 1 \| JO-D 2; L 2/.test(R0.lines.join("\n")) && /40001 IN19A001 L 30\/100 E → 30/.test(R0.lines.join("\n"))
    && /IN19A001 30; 1/.test(R0.lines.join("\n")), R0.lines.find((l) => /every JO type/.test(l)) || "");
ok("it reports the target's own largest input types and the file's counts", /\(untyped\) 158/.test(R0.lines.join("\n")) && /4 wind cells, 2 hearing, 0 in both, 5 reached, 2 target cells, of 24 rows read twice/
    .test(R0.lines.join("\n")), R0.lines[R0.lines.length - 1]);
const RMISS = AGG.readStage17({ outputsText: JSON.stringify(FILE), record: { ...RECORD, round: "wrong" }, circuitText: CIRCUIT });
ok("where FETCH misses it reads nothing: no row, no measure, and the score is FETCH's term alone, scored as a miss", !RMISS.fetch.held && RMISS.rows === null && RMISS.measures === null
    && RMISS.brier.n === 1 && near(RMISS.brier.brier, 0.81) && RMISS.lines.some((l) => l === "NOTHING IS READ (FETCH missed)")
    && RMISS.lines.some((l) => /BRIER over 1 \(FETCH alone: it missed, and nothing is read\): 0\.8100 \(FETCH 0\.9 -> 0\)/.test(l)), `${RMISS.brier.brier}`);
const RSOME = AGG.readStage17({ outputsText: JSON.stringify(noTarget), record: { ...RECORD, outputs: { ...RECORD.outputs, sha256: shaText(JSON.stringify(noTarget)) },
    extracts: [{ ...RECORD.extracts[0], sha256: shaText(JSON.stringify(noTarget)) }, RECORD.extracts[1]] }, circuitText: CIRCUIT });
ok("with the target unnamed it reads the rows it can and says which are NOT WEIGHED", RSOME.fetch.held && RSOME.brier.n === 3 && RSOME.lines.some((l) => /WIND-2 \(predicted\) IS NOT WEIGHED/.test(l))
    && RSOME.lines.some((l) => /NOT WEIGHED: WIND-2, SPLIT/.test(l)), RSOME.lines.find((l) => /^BRIER/.test(l)) || "");
ok("with no wind cell named it says the release does not name them, and reads no further row", (() => { const t = JSON.stringify(wind1);
    const r = AGG.readStage17({ outputsText: t, record: { ...RECORD, outputs: { ...RECORD.outputs, sha256: shaText(t) }, extracts: [{ ...RECORD.extracts[0], sha256: shaText(t) }, RECORD.extracts[1]] },
        circuitText: CIRCUIT }); return r.fetch.held && r.brier.n === 2 && r.lines.some((l) => /NAMED did not come: this release does not name JO-C or JO-E/.test(l)); })(), "");

sec("9. the fetch tool's pure parts");
ok("argsOf: --tables is needed, --python has a default", eq(FT.argsOf(["--tables", "T"]), { ok: true, tables: "T", python: "python3" })
    && eq(FT.argsOf(["--tables", "T", "--python", "p3"]), { ok: true, tables: "T", python: "p3" }) && !FT.argsOf([]).ok && !FT.argsOf(["--tables"]).ok && !FT.argsOf(["--tables", "--python"]).ok
    && !FT.argsOf(["--tables", "T", "--what"]).ok && !FT.argsOf(["--python", "p3"]).ok && !FT.argsOf(["--tables", "--python", "p3"]).ok && !FT.argsOf(["--python", "--tables", "T"]).ok);
ok("extractCommand: python -I, the three tables, 30.2's keys, the target, the reported groups and the name", eq(FT.extractCommand("python3", "T", "o.json"), ["python3", ["-I", "tools/maleCnsWindExtract.py",
    "--annotations", path.join("T", TABLES.annotations.file), "--weights", path.join("T", TABLES.weights.file), "--neurotransmitters", path.join("T", TABLES.neurotransmitters.file),
    "--wind", "JO-C,JO-E", "--hear", "JO-A,JO-B", "--target", "DNa02", "--reported", "PFL3,hDeltaC,hDeltaK,WPN", "--name", W.name, "--out", "o.json"]]),
    JSON.stringify(FT.extractCommand("python3", "T", "o.json")).slice(0, 170));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Sections 10 and 11: python3 -I with pyarrow, on made-up Feather tables
const py = spawnSync("python3", ["-I", "-c", "import pyarrow, pyarrow.feather, pyarrow.ipc, pyarrow.compute"], { encoding: "utf8" });
if (py.status !== 0) {
    skipped += 2; console.log("\n10. and 11.\n  SKIP  python3 has no pyarrow here: tools/maleCnsWindExtract.py and the end-to-end run are not checked by this run");
    finish();
}

sec("10. tools/maleCnsWindExtract.py (python3 -I) on made-up Feather tables");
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
const FAR = Array.from({ length: 700 }, (_, i) => 910001 + i);                                      // transmitter rows of bodies that are not the world's, as the release's table holds far more bodies
const annCols = (cs) => ({ superclass: cs.map(() => "central"), type: cs.map((c) => c.type), statusLabel: cs.map((c) => c.statusLabel), bodyId: cs.map((c) => c.bodyId), rootSide: cs.map((c) => c.rootSide),
    instance: cs.map((c) => c.instance), flywireType: cs.map((c) => (c.type ? `fw_${c.type}` : null)), somaSide: cs.map((c) => c.somaSide) });
const ntCols = (extra = []) => { const cs = [...CELLS, ...extra]; return { predicted_nt: [...FAR.map(() => "gaba"), ...cs.map((c) => c.nt)], body: [...FAR, ...cs.map((c) => c.bodyId)],
    cell_type: [...FAR.map(() => null), ...cs.map((c) => c.type)], predicted_nt_confidence: [...FAR.map(() => 0.9), ...cs.map(() => 0.8)], consensus_nt: [...FAR.map(() => "gaba"), ...cs.map((c) => c.nt)],
    ground_truth: [...FAR.map(() => null), ...cs.map(() => null)] }; };
const wCols = (rs = ROWS_ALL, tpOver = new Map()) => { const es = [...rs].reverse();                 // reversed, so the extract must sort them itself
    return { weight: es.map((e) => e[2]), type_pre: es.map((e) => typeOfCell(e[0]) || "FilX"), body_post: es.map((e) => e[1]), body_pre: es.map((e) => e[0]),
        type_post: es.map((e, i) => (tpOver.has(i) ? tpOver.get(i) : postOfRow(e[1]))) };
};
const SPEC_TYPES = { bodyId: "int64", body: "int64", body_pre: "int64", body_post: "int64", weight: "int32", predicted_nt_confidence: "float64" };
const writeTables = (dir, extra = []) => {
    const spec = { types: SPEC_TYPES, tables: [{ file: TABLES.annotations.file, columns: annCols(CELLS) }, { file: TABLES.neurotransmitters.file, columns: ntCols() },
        { file: TABLES.weights.file, columns: wCols(), chunk: 7 }, ...extra] };
    const sp = path.join(SCR, `spec-${path.basename(dir)}.json`); fs.writeFileSync(sp, JSON.stringify(spec));
    const r = spawnSync("python3", ["-I", path.join(SCR, "mk.py"), sp, dir], { encoding: "utf8" }); if (r.status !== 0) throw new Error(`mk.py: ${r.stderr}`);
};
const dupeOf = (b) => annCols([...CELLS, CELLS.find((c) => c.bodyId === b)]);
const revIdx = (pre, post) => ROWS_ALL.length - 1 - ROWS_ALL.findIndex((e) => e[0] === pre && e[1] === post);
const zeroRows = ROWS_ALL.map((e) => (e[0] === 30002 && e[1] === 40001 ? [e[0], e[1], 0] : e));      // a row out of a wind cell with no synapse
writeTables(TAB, [{ file: "ann-dupe-wind.feather", columns: dupeOf(30001) }, { file: "ann-dupe-target.feather", columns: dupeOf(50001) },
    { file: "ann-dupe-middle.feather", columns: dupeOf(40001) }, { file: "ann-dupe-reported.feather", columns: dupeOf(50011) },
    { file: "ann-empty.feather", columns: annCols([]) }, { file: "nt-dupe.feather", columns: ntCols([CELLS.find((c) => c.bodyId === 50001)]) },
    { file: "weights-two-types.feather", columns: wCols(ROWS_ALL, new Map([[revIdx(30002, 40001), "NotIN19A001"]])), chunk: 7 },
    { file: "weights-zero.feather", columns: wCols(zeroRows), chunk: 7 }, { file: "weights-empty.feather", columns: wCols([]), chunk: 7 }]);
const tp = (k) => path.join(TAB, TABLES[k].file), NROWS = ROWS_ALL.length;
const MADE = { annotations: { file: TABLES.annotations.file, sha256: shaFile(tp("annotations")) }, weights: { file: TABLES.weights.file, sha256: shaFile(tp("weights")), rows: NROWS },
    neurotransmitters: { file: TABLES.neurotransmitters.file, sha256: shaFile(tp("neurotransmitters")) } };
const ext = (args) => spawnSync("python3", ["-I", path.join(ENG, "tools", "maleCnsWindExtract.py"), ...args], { encoding: "utf8", timeout: 120000 });
const stdArgs = (out, o = {}) => ["--annotations", o.annotations ?? tp("annotations"), "--weights", o.weights ?? tp("weights"), "--neurotransmitters", o.nt ?? tp("neurotransmitters"),
    "--wind", o.wind ?? KEYS.WIND.join(","), "--hear", o.hear ?? KEYS.HEAR.join(","), "--target", o.target ?? TARGET, "--reported", o.reported ?? REPORTED.join(","), "--name", W.name, "--out", out];
const x1 = path.join(TMP, "x1.json"), r1 = ext(stdArgs(x1)), X1 = r1.status === 0 ? JSON.parse(fs.readFileSync(x1, "utf8")) : null, want = fileOf(MADE);
ok("the extract runs (exit 0) and writes the file", r1.status === 0 && !!X1, (r1.stdout + r1.stderr).replace(/\n/g, " | ").slice(-300));
const x1Text = r1.status === 0 ? fs.readFileSync(x1, "utf8") : "";
ok("its file is one line of JSON, ending in one newline", x1Text.endsWith("}\n") && x1Text.indexOf("\n") === x1Text.length - 1, JSON.stringify(x1Text.slice(-40)));
ok("its wind cells are the four the rule picks, sorted, each with its annotation and transmitter, and not JOCELYN or JO-D", !!X1 && eq(X1.wind, want.wind), X1 ? JSON.stringify(X1.wind[0]) : "");
ok("its hearing cells are the two JO-A and JO-B cells", !!X1 && eq(X1.hear, want.hear), X1 ? X1.hear.map((c) => c.type).join(",") : "");
ok("its targets are the two DNa02 cells, not DNa02x, each with its own input and largest input types", !!X1 && eq(X1.targets, want.targets), X1 ? JSON.stringify(X1.targets.map((t) => [t.bodyId, t.inSynapses])) : "");
ok("its reported groups are the four, hDeltaK with no cell", !!X1 && eq(X1.reported, want.reported), X1 ? X1.reported.map((g) => `${g.key} ${g.cells.length}`).join(", ") : "");
ok("its middles are every cell a group reaches, across the weights' record batches, with what each group gives, its input and its rows onto the ends", !!X1 && eq(X1.middles, want.middles),
    X1 ? JSON.stringify(X1.middles.find((m) => m.bodyId === 40001)) : "");
ok("its JO types hold every annotated JO name, the ones in no group too", !!X1 && eq(X1.joTypes, want.joTypes), X1 ? X1.joTypes.map((j) => j.type).join(",") : "");
ok("its head: the dataset, the keys, the name, the counts and the three tables' sha256", !!X1 && eq({ ...X1, fetchedAt: want.fetchedAt }, { ...want, server: X1.server }) && X1.sources.weights.rows === NROWS,
    X1 ? `${X1.counts.wind} wind, ${X1.counts.middles} middles, ${X1.counts.rowsRead} rows` : "");
ok("it prints its counts and no weight", /4 wind cells \(JO-C,JO-E\), 2 hearing \(JO-A,JO-B\), 0 in both; 5 cells reached; 2 target cells \(DNa02\), 5 reported; 7 JO types in the annotations, of 24 rows read twice/
    .test(r1.stdout) && !/\b30\b/.test(r1.stdout.replace(/\d{5,}/g, "")), r1.stdout.trim().slice(-220));
ok("its fetchedAt is the time of this run, to the second", !!X1 && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(X1.fetchedAt || "") && Math.abs(Date.now() - Date.parse(X1.fetchedAt)) < 3600000,
    X1 ? X1.fetchedAt : "");
const keyRun = (o) => { const out = path.join(TMP, `k-${Math.random().toString(36).slice(2)}.json`), r = ext(stdArgs(out, o));
    return r.status === 0 ? JSON.parse(fs.readFileSync(out, "utf8")) : { exit: r.status }; };
ok("the keys are read in the same normal form: \"jo c\" finds the JO-C cells", eq(keyRun({ wind: "jo c" }).wind?.map((c) => c.bodyId), [30001, 30002]), JSON.stringify(keyRun({ wind: "jo c" }).wind?.length));
ok("the one-letter rule cuts both ways: the key JO finds every JO-x cell (JO-A to JO-E) and still not JOCELYN, JO-Cab or xJO-C",
    eq(keyRun({ wind: "JO" }).wind.map((c) => c.bodyId), [30001, 30002, 30003, 30004, 30006, 30009, 30011, 30012])
    && !keyRun({ wind: "JO" }).wind.some((c) => ["JOCELYN", "JO-Cab", "xJO-C"].includes(c.type)), keyRun({ wind: "JO" }).wind.map((c) => c.type).join(","));
ok("a key the names only hold INSIDE them finds nothing: xJO-C is no wind cell, and OC finds none", !keyRun({}).wind.some((c) => c.bodyId === 30007) && eq(keyRun({ wind: "OC" }).wind, []),
    keyRun({ wind: "OC" }).counts.wind === 0 ? "none" : "some");
ok("the normal form drops underscores in the release's names too: WP_N is a WPN cell", eq(keyRun({}).reported.find((g) => g.key === "WPN").cells.map((c) => c.bodyId), [50031, 50032]),
    JSON.stringify(keyRun({}).reported.find((g) => g.key === "WPN").cells.map((c) => c.type)));
ok("the target is matched EXACTLY, so DNa02x is left out and \"DNa\" finds nothing", eq(keyRun({}).targets.map((t) => t.bodyId), [50001, 50002]) && eq(keyRun({ target: "DNa" }).targets, []), "");
ok("a reported group that names no cell is still in the file, with none", eq(keyRun({ reported: "hDeltaK" }).reported, [{ key: "hDeltaK", cells: [] }]), JSON.stringify(keyRun({ reported: "hDeltaK" }).reported));
ok("with no reported group given, the ends are the target cells alone", eq(keyRun({ reported: "" }).reported, []) && keyRun({ reported: "" }).middles.every((m) => m.onto.every(([p]) => TARGETC.includes(p))), "");
const again = ext(stdArgs(path.join(TMP, "x2.json")));
ok("run twice it gives the same file but for fetchedAt", again.status === 0
    && Ear.sha256(Ear.canonicalCircuit(fs.readFileSync(path.join(TMP, "x2.json"), "utf8"))) === Ear.sha256(Ear.canonicalCircuit(x1Text)), "");
const STOPS = [
    ["no --wind is given", { wind: "" }, /give --wind/],
    ["no --hear is given", { hear: "" }, /give --hear/],
    ["no --target is given", { target: " " }, /give --target/],
    ["the annotations hold no body", { annotations: path.join(TAB, "ann-empty.feather") }, /the annotations hold no body/],
    ["a wind cell is in the annotations twice", { annotations: path.join(TAB, "ann-dupe-wind.feather") }, /a wind cell is in the annotations twice/],
    ["a target cell is in the annotations twice", { annotations: path.join(TAB, "ann-dupe-target.feather") }, /a target cell is in the annotations twice/],
    ["a reported group's cell is in the annotations twice", { annotations: path.join(TAB, "ann-dupe-reported.feather") }, /a PFL3 cell is in the annotations twice/],
    ["a middle cell is in the annotations twice", { annotations: path.join(TAB, "ann-dupe-middle.feather") }, /a middle cell is in the annotations twice/],
    ["a cell is in the transmitter table twice", { nt: path.join(TAB, "nt-dupe.feather") }, /a cell is in the transmitter table twice/],
    ["a middle cell's rows give two type_post", { weights: path.join(TAB, "weights-two-types.feather") }, /a middle cell's rows give two type_post/],
    ["a row out of a group has a weight below 1", { weights: path.join(TAB, "weights-zero.feather") }, /a row out of a group has a weight below 1/],
    ["the weights table holds no row", { weights: path.join(TAB, "weights-empty.feather") }, /the weights table holds no row/],
];
for (const [what, o, re] of STOPS) {
    const out = path.join(TMP, `stop-${Math.random().toString(36).slice(2)}.json`), r = ext(stdArgs(out, o));
    ok(`it stops (exit 2), writing nothing, when ${what}`, r.status === 2 && re.test(r.stdout + r.stderr) && !fs.existsSync(out), `exit ${r.status}: ${(r.stdout + r.stderr).trim().slice(0, 120)}`);
}

sec("11. the extract's own file, end to end through the reader");
const made = { ...RECORD, tables: MADE };
const asRelease = JSON.stringify({ ...X1, sources: PROV_SOURCES, name: W.name });                   // the made-up tables' hashes swapped for PROVENANCE.md's, so FETCH can hold on the extract's own file
const asRecord = { ...RECORD, extracts: [{ ...RECORD.extracts[0], sha256: shaText(asRelease) }, RECORD.extracts[1]], outputs: { ...RECORD.outputs, sha256: shaText(asRelease) } };
const RD2 = AGG.readStage17({ outputsText: asRelease, record: asRecord, circuitText: CIRCUIT });
ok("the extract's own file reads as the gate's does: FETCH holds and every row comes", RD2.fetch.held && eq(RD2.rows, rows0) && near(RD2.measures.groups.WIND.onto.TARGET.d2.both, 9)
    && near(RD2.measures.groups.WIND.onto.PFL3.d2.both, 4.2), RD2.lines.filter((l) => /MISSED/.test(l)).join(" | ").slice(0, 200));
ok("with the made-up tables' own hashes in the record, FETCH misses (they are not PROVENANCE.md's)", !AGG.readStage17({ outputsText: JSON.stringify(X1), record: made, circuitText: CIRCUIT }).fetch.held, "");
ok("and a read of the extract's own file whose record names another file's hash misses too", !AGG.readStage17({ outputsText: asRelease, record: RECORD, circuitText: CIRCUIT }).fetch.held, "");
finish();
