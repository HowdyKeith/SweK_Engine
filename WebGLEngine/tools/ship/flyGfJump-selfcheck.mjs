// WebGLEngine/tools/ship/flyGfJump-selfcheck.mjs -- UNNUMBERED. The PURE gate of stage 16, the jump's motor end (brain/FLY_DAY_DEMO_WIP.md section 29): brain/flyGfJump.mjs (JUMP against values written
// here and against the note's section 29 and PROVENANCE.md; the normal form, the three groups' match rules and the via key's; every measure on a made-up world, against values worked here by hand; every
// row at its bound and NOT WEIGHED where a group is unnamed; the readings; the Brier score; FETCH and each of its checks), the reader tools/flyDayStage16Agg.mjs (made-up worlds: the rows both ways,
// FETCH missed, its lines), the fetch tools/flyGfJumpFetch.mjs (its pure parts) and tools/maleCnsGfOutputsExtract.py (python3 -I, on made-up Feather tables that pyarrow writes here), and then the
// extract's own file through the reader, end to end.
// 29.8's FAULT, now a check of its own: a real record's two runs have DIFFERENT raw sha256 (each file carries the second it was written) and the SAME canonical hash, so the made-up record here has just
// that shape, and a second run's own raw hash is NOT spoiled in the list below -- FETCH must hold on it.
// NOTHING HERE READS THE RELEASE'S TABLES OR ANY FILE IN vendor/male-cns BUT PROVENANCE.md: every cell, type, count and synapse is made up, the two Giant Fiber bodyIds aside (10001 and 10010, flyEar's
// gate's). The made-up world's via cells have 64 and 16 synapses of input, so every two-step term is exact. Sections 9 and 10 are skipped, and say so, where python3 has no pyarrow.
// SABOTAGE LOG: tools/flyGfJumpSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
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
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "flyGfJump-gate-"));
const finish = () => {
    finished = true; fs.rmSync(TMP, { recursive: true, force: true });
    console.log(`\n${n - fails}/${n} checks pass${skipped ? ` (${skipped} skipped: see above)` : ""}`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0);
};
const shaText = (s) => createHash("sha256").update(s).digest("hex"), shaFile = (p) => createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const clone = (x) => JSON.parse(JSON.stringify(x));
const near = (a, b) => typeof a === "number" && Math.abs(a - b) < 1e-12;

const Jump = await import("../../brain/flyGfJump.mjs");
const Ear = await import("../../brain/flyEar.mjs");
const AGG = await import("../flyDayStage16Agg.mjs");
const FT = await import("../flyGfJumpFetch.mjs");
const W = Jump.JUMP;

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Section 29's choices, written here again (not taken from the module)
const REG = { note: "brain/FLY_DAY_DEMO_WIP.md", section: 29, registeredAt: "4000c34c7", rows: ["NAMED", "TTM", "PSI", "DLM-2", "SPREAD"] };
const GFC = { type: "DNp01", right: 10001, left: 10010 };
const KEYS = { TTM: "TTMN", PSI: "PSI", DLM: "DLM" };
const RULES = { TTM: "starts", PSI: "key", DLM: "contains" };
const BOUNDS = { ttmMin: 1, psiMin: 10, spreadMax: 0.5 };
const FORECASTS = { FETCH: 0.90, NAMED: 0.80, TTM: 0.70, PSI: 0.55, "DLM-2": 0.80, SPREAD: 0.75 };
const NEEDS = { TTM: ["TTM"], PSI: ["PSI"], "DLM-2": ["DLM", "PSI"], SPREAD: ["TTM", "PSI", "DLM"] };
const TABLES = { url: "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/",
    annotations: { file: "body-annotations-male-cns-v1.0-minconf-0.5.feather", sha256: "2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2" },
    weights: { file: "connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather", sha256: "5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e", rows: 25568639 },
    neurotransmitters: { file: "body-neurotransmitters-male-cns-v1.0.feather", sha256: "95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621" } };
const TNAMES = ["annotations", "weights", "neurotransmitters"];
const FILES = { outputs: "vendor/male-cns/gf-outputs.json", fetch: "brain/flyDay-stage16.fetch.json", circuit: "vendor/male-cns/ear-circuit.json", twoStep: "vendor/male-cns/gf-two-step.json" };

sec("1. JUMP: section 29's fixed choices");
ok("the registration: section 29, the commit that registered it, its five rows", eq({ ...W.registration }, REG), JSON.stringify(W.registration));
ok("the Giant Fibers: 12a's two DNp01 bodies, right 10001 and left 10010", eq({ ...W.gf }, GFC));
ok("the three groups, their keys and their match rules", eq([...W.groups], ["TTM", "PSI", "DLM"]) && eq({ ...W.keys }, KEYS) && eq({ ...W.rules }, RULES));
ok("the bounds: one synapse a side onto TTM, ten onto PSI, less than half the output", eq({ ...W.bounds }, BOUNDS));
ok("29.4's forecasts", eq({ ...W.forecasts }, FORECASTS), JSON.stringify(W.forecasts));
ok("which groups each row needs (a row needing an unnamed group is not weighed)", eq(Object.fromEntries(Object.entries(W.needs).map(([k, v]) => [k, [...v]])), NEEDS));
ok("the three tables are 12a's own frozen record, as PROVENANCE.md holds them", W.tables === Ear.EAR.tables && eq({ ...W.tables }, { ...Ear.EAR.tables }) && W.tables.annotations.sha256 === TABLES.annotations.sha256
    && W.tables.weights.sha256 === TABLES.weights.sha256 && W.tables.weights.rows === TABLES.weights.rows && W.tables.neurotransmitters.sha256 === TABLES.neurotransmitters.sha256);
ok("the files it names", eq({ ...W.files }, FILES), JSON.stringify(W.files));
ok("the via key is PSI, the round is the stage's, and the name says what the file holds", W.via === "PSI" && W.round === "fly-day-stage16" && W.top === 20
    && W.name === "every output row of the two Giant Fibers, and of the PSI cells they reach (fly day stage 16, section 29)", `${W.round}, via ${W.via}, top ${W.top}`);
ok("the GF ids and their sides", eq([...Jump.GF_IDS], [10001, 10010]) && Jump.SIDE_OF[10001] === "right" && Jump.SIDE_OF[10010] === "left");

sec("2. PROVENANCE.md and the note's section 29");
const PROV = read("vendor/male-cns/PROVENANCE.md");
for (const k of TNAMES) ok(`PROVENANCE.md records the ${k} table and its sha256`, PROV.includes(TABLES[k].file) && PROV.includes(TABLES[k].sha256));
ok("PROVENANCE.md records the release bucket", PROV.includes(TABLES.url));
const NOTE = read("brain/FLY_DAY_DEMO_WIP.md"), FROM29 = NOTE.slice(NOTE.indexOf("## 29. STAGE 16 REGISTRATION")), NEXT = FROM29.slice(10).search(/\n## \d/),
    S29 = NEXT < 0 ? FROM29 : FROM29.slice(0, NEXT + 10);                                          // section 29 alone: later sections (30 on) are another stage's, and this gate does not read them
ok("the note has section 29, and this gate reads that section alone", S29.startsWith("## 29. STAGE 16 REGISTRATION") && !S29.slice(10).includes("\n## ")
    && S29.includes("### 29.1") && (NEXT < 0 || FROM29.slice(NEXT + 10).startsWith("\n## 3")), `${S29.slice(0, 40)} … ${S29.length} characters`);
ok("29.1 says first that the tables are not on this machine, and the download's size", /not on this machine/.test(S29) && S29.includes("560"));
ok("29.1 says the weights are chemical synapses and the classic synapse is mixed", /chemical synapses/.test(S29) && /mixed/.test(S29));
ok("29.1 says no output row of the Giant Fiber has been read", /not one output row/i.test(S29));
for (const r of REG.rows) ok(`29.3 lists the row ${r}`, S29.includes(`**${r}**`) || new RegExp(`\\| \\*\\*${r.replace("-", "\\-")}`).test(S29), "");
ok("29.4's forecasts are the module's", REG.rows.every((r) => S29.includes(`| ${r} | ${Math.round(100 * FORECASTS[r])}% |`)) && S29.includes(`| FETCH | ${Math.round(100 * FORECASTS.FETCH)}% |`));
ok("29.3 says a row needing an unnamed group is NOT WEIGHED", /NOT WEIGHED/.test(S29));
ok("29.5 names the six files the build adds", ["maleCnsGfOutputsExtract.py", "flyGfJump.mjs", "flyGfJumpFetch.mjs", "flyDayStage16Agg.mjs", "flyGfJump-selfcheck.mjs", "flyGfJumpSweep.mjs"].every((f) => S29.includes(f)));
ok("29.6 keeps the electrical synapse and the muscles on the NOT CHECKED list", /### 29\.6 NOT CHECKED/.test(S29) && /Electrical synapses/.test(S29) && /No muscle is in a connectome/.test(S29));

sec("3. the normal form, the three groups' rules and the via key's");
ok("normType: upper case, spaces and underscores dropped; anything but a string is empty", Jump.normType("TTMn_L") === "TTMNL" && Jump.normType("MN dlm 01") === "MNDLM01" && Jump.normType(null) === ""
    && Jump.normType(7) === "" && Jump.normType("") === "");
const G = (x) => Jump.groupsOf(x).join("+");
ok("TTM: any name that starts with TTMn", G("TTMn") === "TTM" && G("TTMn_L") === "TTM" && G("TTMn01") === "TTM" && G("ttmn") === "TTM" && G("xTTMn") === "" && G("TTM") === "");
ok("PSI: the key alone, the key and digits, or the key and one letter", G("PSI") === "PSI" && G("psi") === "PSI" && G("PSI1") === "PSI" && G("PSI_L") === "PSI" && G("PSI12") === "PSI");
ok("PSI: not a longer word that begins with it", G("PSILOCYBIN") === "" && G("PSIab") === "" && G("PSI_LR") === "");
ok("PSI and TTM: not a name that only holds the key", G("xPSI") === "" && G("aPSI1") === "" && G("xxTTMn") === "" && !Jump.matchesKey("XPSI", "PSI") && !Jump.matchesKey("aPSI", "PSI"));
ok("DLM: any name that holds DLM", G("DLMn") === "DLM" && G("MNdlm01") === "DLM" && G("dlm") === "DLM" && G("xxDLMyy") === "DLM" && G("DL M") === "DLM" && G("DML") === "");
ok("a name in no group, and one in two", G("LC4") === "" && G("(untyped)") === "" && G("TTMn-DLM") === "TTM+DLM");
ok("matchesKey is the via key's own rule, and it is PSI's", Jump.matchesKey("PSI", "PSI") && Jump.matchesKey("PSI_L", "PSI") && !Jump.matchesKey("PSILOCYBIN", "PSI") && !Jump.matchesKey("x", "PSI")
    && !Jump.matchesKey("PSI", "") && ["PSI", "PSI_L", "PSI1", "PSILOCYBIN", "LC4"].every((x) => Jump.matchesKey(x, W.via) === Jump.groupsOf(x).includes("PSI")));
ok("typeKeyOf: the annotation's type, else the weights' type_post, else (untyped)", Jump.typeKeyOf({ type: "TTMn", typePost: "X" }) === "TTMn" && Jump.typeKeyOf({ type: null, typePost: "FilX" }) === "FilX"
    && Jump.typeKeyOf({ type: null, typePost: null }) === "(untyped)");
ok("signOf: acetylcholine excites, GABA and glutamate inhibit, the rest neither", Jump.signOf("acetylcholine") === "E" && Jump.signOf("gaba") === "I" && Jump.signOf("glutamate") === "I"
    && Jump.signOf("dopamine") === "O" && Jump.signOf(null) === "O");

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The made-up world (every number here is made up). The targets' own input is set so that each two-step term is exact: via 20003 has 64, via 20004 has 16.
const R = GFC.right, L = GFC.left;
const CELLS = [
    { bodyId: R, type: "DNp01", instance: "DNp01_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: L, type: "DNp01", instance: "DNp01_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 20001, type: "TTMn", instance: "TTMn_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 20002, type: "TTMn", instance: "TTMn_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 20003, type: "PSI", instance: "PSI_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 20004, type: "PSI", instance: "PSI_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "gaba" },
    { bodyId: 20005, type: "MNdlm01", instance: "MNdlm01_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "unclear" },
    { bodyId: 20006, type: "MNdlm01", instance: "MNdlm01_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "unclear" },
    { bodyId: 20007, type: "LC4", instance: "LC4_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "acetylcholine" },
    { bodyId: 20009, type: "IN00A062", instance: "IN00A062_M", somaSide: "M", rootSide: "M", statusLabel: "Traced", nt: "glutamate" },
    { bodyId: 20010, type: "PSILOCYBIN", instance: "PSILOCYBIN_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "gaba" },
    { bodyId: 20011, type: "SomeOut", instance: "SomeOut_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "dopamine" },     // a via cell's target that the GFs do not reach
    { bodyId: 30001, type: "NoOut", instance: "NoOut_R", somaSide: "R", rootSide: "R", statusLabel: "Traced", nt: "gaba" },     // two bodies of a type with no output row at all
    { bodyId: 30002, type: "NoOut", instance: "NoOut_L", somaSide: "L", rootSide: "L", statusLabel: "Traced", nt: "gaba" },
];                                                                                  // 20008 is in no annotation: the weights give it type_post FilX, and the transmitter table no row
const GF_ROWS = [[R, 20001, 3], [R, 20003, 40], [R, 20005, 1], [R, 20007, 100], [R, 20008, 7], [R, 20010, 5],
    [L, 20002, 2], [L, 20004, 12], [L, 20006, 1], [L, 20007, 50], [L, 20009, 9]];
const VIA_ROWS = [[20003, 20005, 16], [20003, 20006, 8], [20003, 20007, 10], [20003, 20011, 6], [20004, 20005, 4], [20004, 20006, 4]];
const FILL_ROWS = [[900001, 20003, 24], [900002, 20004, 4], [900003, 20001, 10], [900004, 20005, 30], [900005, 20006, 20], [900006, 20007, 5], [900007, 20008, 1], [900008, 20002, 6],
    [900009, 20009, 2], [900010, 20010, 3], [900011, 900012, 5], [900013, 900014, 7]];                                        // the last two are of no cell of the world
const TYPE_POST = { 20008: "FilX", 20004: "NotPSI" };                               // the weights' type_post where the annotations have none, and one that disagrees with the annotation (PSI_L)
const typeOfCell = (b) => (CELLS.find((c) => c.bodyId === b) || {}).type ?? TYPE_POST[b] ?? null;
const postOfRow = (b) => TYPE_POST[b] ?? typeOfCell(b);                             // what the weights table says a row's target is
// one via row comes first, so that the reversed weights table holds it in its LAST record batch: a pass that skipped that batch would lose it
const ROWS_ALL = [...VIA_ROWS.slice(0, 1), ...GF_ROWS, ...VIA_ROWS.slice(1), ...FILL_ROWS];
const inputOf = (b) => ROWS_ALL.filter(([, post]) => post === b).reduce((s, [, , w]) => s + w, 0);
const inRowsOf = (b) => ROWS_ALL.filter(([, post]) => post === b).length;
const annOf = (b) => { const c = CELLS.find((x) => x.bodyId === b); return { type: c ? c.type : null, instance: c ? c.instance : null, somaSide: c ? c.somaSide : null, rootSide: c ? c.rootSide : null,
    statusLabel: c ? c.statusLabel : null }; };
const ntOf = (b) => { const c = CELLS.find((x) => x.bodyId === b); return c ? c.nt : null; };
/** The file the extract would write for this world (the gate's own, worked from the lists above). */
function fileOf(sources, { name = W.name } = {}) {
    const targets = [...new Set(GF_ROWS.map(([, post]) => post))].sort((a, b) => a - b);
    const via = targets.filter((b) => Jump.matchesKey(typeOfCell(b), "PSI")).sort((a, b) => a - b);
    const viaTargets = [...new Set(VIA_ROWS.filter(([pre]) => via.includes(pre)).map(([, post]) => post))].sort((a, b) => a - b);
    const rows = [...GF_ROWS].sort((x, y) => x[0] - y[0] || x[1] - y[1]), viaRows = [...VIA_ROWS].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    return { dataset: "male-cns:v1.0", server: TABLES.url, fetchedAt: "2026-12-25T00:00:00+00:00", license: "made up for the gate", citation: "made up for the gate", name, gfType: GFC.type, viaKey: "PSI",
        sources, gfCount: 2, rowCount: rows.length, targetCount: targets.length, unannotated: targets.filter((b) => !CELLS.some((c) => c.bodyId === b)).length, viaCount: via.length,
        viaRowCount: viaRows.length, viaTargetCount: viaTargets.length,
        gfs: [R, L].map((b) => ({ bodyId: b, ...annOf(b), nt: ntOf(b) })), rows,
        targets: targets.map((b) => ({ bodyId: b, ...annOf(b), typePost: postOfRow(b), nt: ntOf(b), inSynapses: inputOf(b), inRows: inRowsOf(b) })),
        via, viaRows, viaTargets: viaTargets.map((b) => ({ bodyId: b, ...annOf(b), typePost: postOfRow(b), nt: ntOf(b) })) };
}
const PROV_SOURCES = { annotations: { file: TABLES.annotations.file, sha256: TABLES.annotations.sha256 }, weights: { file: TABLES.weights.file, sha256: TABLES.weights.sha256, rows: TABLES.weights.rows },
    neurotransmitters: { file: TABLES.neurotransmitters.file, sha256: TABLES.neurotransmitters.sha256 } };
const FILE = fileOf(PROV_SOURCES);
// as a real record is (29.8): each run's own file carries the second it was written, so the two RAW hashes differ and only the canonical ones (the file without fetchedAt) are the same
const RECORD = { round: "fly-day-stage16", section: 29, what: "made up for the gate", when: "2026-12-25T00:00:00.000Z", tables: PROV_SOURCES, url: TABLES.url,
    extracts: [{ sha256: shaText(JSON.stringify(FILE)), canonical: "c".repeat(64), seconds: 1, printed: "made up" }, { sha256: "b".repeat(64), canonical: "c".repeat(64), seconds: 1, printed: "made up" }],
    outputs: { path: FILES.outputs, sha256: shaText(JSON.stringify(FILE)) }, command: "made up", python: "Python 3.x", pyarrow: "27.0.0" };
const CIRCUIT = JSON.stringify({ neurons: [{ bodyId: 20007 }, { bodyId: 20009 }], edges: [] });                                // 12a's circuit, made up: it holds two of the targets
const TWOSTEP = JSON.stringify({ inputs: [{ bodyId: 20009 }, { bodyId: 20003 }] });                                            // 12a″'s inputs, made up: two targets are also inputs

sec("4. measuresOf on the made-up world");
const M = Jump.measuresOf(FILE, JSON.parse(CIRCUIT), JSON.parse(TWOSTEP));
ok("the output: 11 rows, 230 synapses, 10 targets (right 100 + 3 + 40 + 1 + 7 + 5 = 156, left 2 + 12 + 1 + 50 + 9 = 74)", M.out.both === 230 && M.out[R] === 156 && M.out[L] === 74
    && M.out.rows.both === 11 && M.out.targets.both === 10 && M.out.targets[R] === 6 && M.out.targets[L] === 5, `${M.out.both}, ${M.out[R]}, ${M.out[L]}`);
ok("the groups are named, with their cells and types", M.groups.TTM.named && M.groups.PSI.named && M.groups.DLM.named && eq(M.groups.TTM.cells, [20001, 20002]) && eq(M.groups.PSI.cells, [20003, 20004])
    && eq(M.groups.DLM.cells, [20005, 20006]) && eq(M.groups.TTM.types.map((t) => t.type), ["TTMn"]) && eq(M.groups.DLM.types.map((t) => [t.type, t.cells, t.synapses]), [["MNdlm01", 2, 2]]));
ok("PSILOCYBIN is in no group, and IN00A062 and LC4 are not", !M.groups.PSI.cells.includes(20010) && M.groups.PSI.cells.length === 2 && !Object.values(M.groups).some((g) => g.cells.includes(20007)));
ok("D1: TTM right 3 and left 2, PSI right 40 and left 12, DLM 1 and 1", M.d1.TTM[R] === 3 && M.d1.TTM[L] === 2 && M.d1.TTM.both === 5 && M.d1.PSI[R] === 40 && M.d1.PSI[L] === 12 && M.d1.PSI.both === 52
    && M.d1.DLM[R] === 1 && M.d1.DLM[L] === 1 && M.d1.DLM.both === 2, JSON.stringify(M.d1.PSI));
ok("D2 onto DLM: 40 x 24 / 64 = 15 through PSI_R and 12 x 8 / 16 = 6 through PSI_L, 21 in all", near(M.d2.DLM.both, 21) && near(M.d2.DLM[R], 15) && near(M.d2.DLM[L], 6), f3of(M.d2.DLM));
ok("D2 by the via cell's sign: PSI_R excites (15), PSI_L inhibits (6)", near(M.d2.DLM.sign.both.E, 15) && near(M.d2.DLM.sign.both.I, 6) && near(M.d2.DLM.sign.both.O, 0)
    && near(M.d2.DLM.sign[R].E, 15) && near(M.d2.DLM.sign[L].I, 6), JSON.stringify(M.d2.DLM.sign.both));
ok("D2 onto TTM and onto PSI is 0: the via cells reach neither", near(M.d2.TTM.both, 0) && near(M.d2.PSI.both, 0));
ok("the spread: the six group cells take 59 of 230 synapses", M.spread.cells === 6 && M.spread.synapses === 59 && M.spread.of === 230 && near(M.spread.share, 59 / 230), JSON.stringify(M.spread));
ok("the largest target types, by synapses", eq(M.topTypes.slice(0, 3).map((t) => [t.type, t.synapses, t.cells]), [["LC4", 150, 1], ["PSI", 52, 2], ["IN00A062", 9, 1]]), JSON.stringify(M.topTypes.slice(0, 3)));
ok("the output by the target's predicted transmitter (acetylcholine 3 + 2 + 40 + 150, gaba 12 + 5, glutamate 9, no row 7, unclear 1 + 1), the largest first",
    eq(M.byNt.map((x) => [x.nt, x.synapses, x.cells]), [["acetylcholine", 195, 4], ["gaba", 17, 2], ["glutamate", 9, 1], ["unknown", 7, 1], ["unclear", 2, 2]]), JSON.stringify(M.byNt));
ok("the via cells: what the GF gives each, its own input, its share and what it gives out", eq(M.via.map((v) => [v.bodyId, v.type, v.side, v.nt, v.fromGf.both, v.input, v.rows, v.synapses]),
    [[20003, "PSI", "R", "acetylcholine", 40, 64, 4, 40], [20004, "PSI", "L", "gaba", 12, 16, 2, 8]]) && near(M.via[0].share, 40 / 64) && near(M.via[1].share, 12 / 16), JSON.stringify(M.via));
ok("the via cells' largest targets, with the groups they match", eq(M.viaTop.map((t) => [t.type, t.synapses, t.cells, t.groups.join("+")]),
    [["MNdlm01", 32, 2, "DLM"], ["LC4", 10, 1, ""], ["SomeOut", 6, 1, ""]]), JSON.stringify(M.viaTop));
ok("two rows of one via cell onto one target add up in D2 (16 + 8 onto 20005 gives 40 x 24 / 64 = 15, not 40 x 8 / 64)",
    near(Jump.measuresOf({ ...FILE, viaRows: [[20003, 20005, 16], [20003, 20005, 8]] }).d2.DLM[R], 15), f3of(Jump.measuresOf({ ...FILE, viaRows: [[20003, 20005, 16], [20003, 20005, 8]] }).d2.DLM));
const sideFile = (t) => Jump.measuresOf({ ...FILE, targets: FILE.targets.map((x) => (x.bodyId === 20007 ? { ...x, ...t } : x)) }).topTypes.find((x) => x.type === "LC4").sides;
ok("a cell's side is its somaSide, and its rootSide where it has none", eq(sideFile({ somaSide: "R", rootSide: "L" }), { R: 1 }) && eq(sideFile({ somaSide: null, rootSide: "L" }), { L: 1 })
    && eq(sideFile({ somaSide: null, rootSide: null }), { none: 1 }), JSON.stringify(sideFile({ somaSide: null, rootSide: "L" })));
ok("the overlap: 12a's circuit holds LC4 (150) and IN00A062 (9); 12a″'s inputs hold IN00A062 and PSI_R (40)", M.overlap.circuit === 159 && M.overlap.twoStep === 49, JSON.stringify(M.overlap));
ok("the counts, and that one target the annotations do not type is counted", eq({ ...M.counts }, { rows: 11, targets: 10, unannotated: 1, viaCells: 2, viaRows: 6, viaTargets: 4, manyGroups: 0 }), JSON.stringify(M.counts));
ok("a row of a body that is not a Giant Fiber is left out of the output", Jump.measuresOf({ ...FILE, rows: [...FILE.rows, [20007, 20001, 1000]] }).out.both === 230);
ok("a two-step term is 0 where the via cell's own input is 0", near(Jump.measuresOf({ ...FILE, targets: FILE.targets.map((t) => (t.bodyId === 20003 ? { ...t, inSynapses: 0 } : t)) }).d2.DLM.both, 6));
function f3of(d) { return `both ${d.both}, right ${d[R]}, left ${d[L]}`; }

sec("5. the rows at their bounds, and NOT WEIGHED");
const rows0 = Jump.rowsOf(M);
ok("on the made-up world every row comes", eq(rows0, { NAMED: true, TTM: true, PSI: true, "DLM-2": true, SPREAD: true }), JSON.stringify(rows0));
const withRows = (rs) => Jump.rowsOf(Jump.measuresOf({ ...FILE, rows: rs.sort((x, y) => x[0] - y[0] || x[1] - y[1]) }));
ok("TTM needs a synapse from EACH Giant Fiber: one side alone does not come", withRows(GF_ROWS.filter((r) => !(r[0] === L && r[1] === 20002))).TTM === false
    && withRows(GF_ROWS.map((r) => (r[0] === L && r[1] === 20002 ? [L, 20002, 1] : r))).TTM === true);
ok("PSI comes at ten a side and not at nine", withRows(GF_ROWS.map((r) => (r[1] === 20004 ? [L, 20004, 10] : r))).PSI === true
    && withRows(GF_ROWS.map((r) => (r[1] === 20004 ? [L, 20004, 9] : r))).PSI === false);
ok("DLM-2 asks that the two-step sum be the greater, not equal", withRows(GF_ROWS.map((r) => (r[1] === 20005 ? [R, 20005, 21] : r))).ROWS === undefined
    && withRows(GF_ROWS.map((r) => (r[1] === 20005 && r[0] === R ? [R, 20005, 20] : r)))["DLM-2"] === false, "the direct onto DLM raised to 21 against D2 21");
const spreadAt = (w) => { const rs = GF_ROWS.map((r) => (r[1] === 20007 ? [r[0], 20007, w] : r)).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    return { share: Jump.measuresOf({ ...FILE, rows: rs }).spread.share, row: Jump.rowsOf(Jump.measuresOf({ ...FILE, rows: rs })).SPREAD }; };
ok("with no output row at all the spread is none, and SPREAD does not come", Jump.measuresOf({ ...FILE, rows: [] }).spread.share === null
    && Jump.rowsOf(Jump.measuresOf({ ...FILE, rows: [] })).SPREAD === false);
ok("SPREAD does not come at exactly half (59 of 118), and does just under it (59 of 120)", spreadAt(19).row === false && near(spreadAt(19).share, 0.5) && spreadAt(20).row === true
    && near(spreadAt(20).share, 59 / 120), `at 19: ${spreadAt(19).share}, at 20: ${spreadAt(20).share}`);
const noName = (G) => { const drop = M.groups[G].cells;
    return Jump.measuresOf({ ...FILE, targets: FILE.targets.map((t) => (drop.includes(t.bodyId) ? { ...t, type: "Nothing", typePost: "Nothing" } : t)),
        viaTargets: FILE.viaTargets.map((t) => (drop.includes(t.bodyId) ? { ...t, type: "Nothing", typePost: "Nothing" } : t)), via: G === "PSI" ? [] : FILE.via }); };
for (const G of ["TTM", "PSI", "DLM"]) {
    const r = Jump.rowsOf(noName(G));
    const want = Object.fromEntries(REG.rows.map((row) => [row, row === "NAMED" ? false : NEEDS[row] && NEEDS[row].includes(G) ? null : rows0[row]]));
    ok(`with no ${G} type named, NAMED misses and every row that needs ${G} is not weighed`, eq(r, want), JSON.stringify(r));
}

sec("6. the readings and the Brier score");
ok("the readings on the made-up world", eq(Jump.readingsOf(rows0), { named: true, firstSynapse: "BOTH", throughPsi: true, small: true }));
ok("a row that is not weighed is not read as one that came", eq(Jump.readingsOf({ NAMED: null, TTM: null, PSI: null, "DLM-2": null, SPREAD: null }),
    { named: false, firstSynapse: "NEITHER", throughPsi: false, small: false }), JSON.stringify(Jump.readingsOf({ NAMED: null, TTM: null, PSI: null, "DLM-2": null, SPREAD: null })));
ok("the first synapse's four readings", Jump.readingsOf({ ...rows0, PSI: false }).firstSynapse === "TTM ONLY" && Jump.readingsOf({ ...rows0, TTM: false }).firstSynapse === "PSI ONLY"
    && Jump.readingsOf({ ...rows0, TTM: false, PSI: false }).firstSynapse === "NEITHER" && Jump.readingsOf({ ...rows0, TTM: null, PSI: null }).firstSynapse === "NEITHER");
const b6 = Jump.brierOf(true, rows0);
ok("every row coming: the Brier score over six terms", b6.n === 6 && near(b6.brier, REG.rows.concat("FETCH").reduce((s, r) => s + (FORECASTS[r] - 1) ** 2, 0) / 6) && eq(b6.skipped, []), b6.brier.toFixed(6));
const bMiss = Jump.brierOf(false, null);
ok("FETCH missing: one term, and nothing of the rows", bMiss.n === 1 && near(bMiss.brier, (FORECASTS.FETCH - 0) ** 2) && eq(bMiss.terms, [{ row: "FETCH", forecast: FORECASTS.FETCH, held: false }]));
const bSkip = Jump.brierOf(true, { NAMED: false, TTM: null, PSI: true, "DLM-2": null, SPREAD: null });
ok("a row that is not weighed is left out of the score and named", bSkip.n === 3 && eq(bSkip.skipped, ["TTM", "DLM-2", "SPREAD"])
    && near(bSkip.brier, ((FORECASTS.FETCH - 1) ** 2 + (FORECASTS.NAMED - 0) ** 2 + (FORECASTS.PSI - 1) ** 2) / 3), `${bSkip.n} terms, ${bSkip.brier.toFixed(6)}`);

sec("7. FETCH (integrity) and each of its checks");
const F0 = Jump.fetchCheck({ outputsText: JSON.stringify(FILE), record: RECORD, circuitText: CIRCUIT, twoStepText: TWOSTEP });
ok("FETCH holds on the made-up file and record", F0.held, F0.checks.filter((c) => !c.held).map((c) => c.name).join(" | "));
ok("it makes every check 29.3 asks of it", F0.checks.length === 18, `${F0.checks.length} checks`);
ok("the hash it checks the file with is 12a's own", Ear.sha256("x") === shaText("x"));
ok("a record whose two runs have the same RAW hash is not what the fetch writes, and FETCH does not ask for it (29.8's fault)",
    Jump.fetchCheck({ outputsText: JSON.stringify(FILE), record: RECORD, circuitText: CIRCUIT, twoStepText: TWOSTEP }).held && RECORD.extracts[0].sha256 !== RECORD.extracts[1].sha256
    && RECORD.extracts[0].canonical === RECORD.extracts[1].canonical, `${RECORD.extracts[0].sha256.slice(0, 8)} and ${RECORD.extracts[1].sha256.slice(0, 8)}`);
ok("a file that does not parse makes its own check miss, by name", eq(Jump.fetchCheck({ outputsText: "{", record: RECORD, circuitText: CIRCUIT, twoStepText: TWOSTEP }).checks,
    [{ name: "gf-outputs.json parses", held: false, detail: "" }, { name: "12a's circuit and 12a″'s inputs parse", held: true, detail: "" }]),
    JSON.stringify(Jump.fetchCheck({ outputsText: "{", record: RECORD, circuitText: CIRCUIT, twoStepText: TWOSTEP }).checks));
const spoil = (f, rec = (r) => r) => { const file = clone(FILE), record = rec(clone(RECORD)); f(file, record);
    const text = JSON.stringify(file);
    if (record.outputs && record.outputs.sha256 === RECORD.outputs.sha256) { record.outputs.sha256 = shaText(text); if ((record.extracts || [])[0]) record.extracts[0].sha256 = shaText(text); }   // the fetch hashes the file it wrote
    return Jump.fetchCheck({ outputsText: text, record, circuitText: CIRCUIT, twoStepText: TWOSTEP }); };
const SPOILS = [
    ["the file does not parse", null, (x) => Jump.fetchCheck({ outputsText: "{", record: RECORD, circuitText: CIRCUIT, twoStepText: TWOSTEP })],
    ["12a's circuit does not parse", null, () => Jump.fetchCheck({ outputsText: JSON.stringify(FILE), record: RECORD, circuitText: "{", twoStepText: TWOSTEP })],
    ["a table is not PROVENANCE.md's", (f) => { f.sources.weights.sha256 = "0".repeat(64); }],
    ["a table is of another name", (f) => { f.sources.annotations.file = "x.feather"; }],
    ["the weights table has another row count", (f) => { f.sources.weights.rows = 7; }],
    ["the file is another stage's", (f) => { f.gfType = "DNp02"; }],
    ["the file's via key is not PSI", (f) => { f.viaKey = "TTMn"; }],
    ["the file's name is another", (f) => { f.name = "something else"; }],
    ["the record is another round's", (f, r) => { r.round = "fly-day-stage12a-two"; }],
    ["the record is another section's", (f, r) => { r.section = 24; }],
    ["the two extracts differ beyond fetchedAt", (f, r) => { r.extracts[1].canonical = "d".repeat(64); }],
    ["the record holds no canonical hash", (f, r) => { for (const e of r.extracts) delete e.canonical; }],
    ["an extract's raw hash is missing", (f, r) => { delete r.extracts[1].sha256; }],
    ["an extract's raw hash is not a hash", (f, r) => { r.extracts[1].sha256 = "short"; }],
    ["the record names another file's hash", null, () => Jump.fetchCheck({ outputsText: JSON.stringify(FILE), record: { ...RECORD, outputs: { ...RECORD.outputs, sha256: "e".repeat(64) } },
        circuitText: CIRCUIT, twoStepText: TWOSTEP })],
    ["the file read is not the one the record names", null, () => Jump.fetchCheck({ outputsText: `${JSON.stringify(FILE)} `, record: RECORD, circuitText: CIRCUIT, twoStepText: TWOSTEP })],
    ["the record's file hash is not the first run's", null, () => Jump.fetchCheck({ outputsText: JSON.stringify(FILE),
        record: { ...RECORD, extracts: [{ ...RECORD.extracts[1], canonical: RECORD.extracts[0].canonical }, { ...RECORD.extracts[0], canonical: RECORD.extracts[0].canonical }] },
        circuitText: CIRCUIT, twoStepText: TWOSTEP })],
    ["the record was written with one extract", (f, r) => { r.extracts = [r.extracts[0]]; }],
    ["the record was written with three extracts", (f, r) => { r.extracts = [...r.extracts, { ...r.extracts[0] }]; }],
    ["the record was written with no extract at all", (f, r) => { r.extracts = []; }],
    ["the record names another table", (f, r) => { r.tables.neurotransmitters.sha256 = "0".repeat(64); }],
    ["a Giant Fiber is another body", (f) => { f.gfs[0].bodyId = 99999; }],
    ["a Giant Fiber is of another type", (f) => { f.gfs[1].type = "DNp02"; }],
    ["a Giant Fiber is on the other side", (f) => { f.gfs[0].somaSide = "L"; f.gfs[0].rootSide = "L"; }],
    ["a row is out of a body that is not a Giant Fiber", (f) => { f.rows[f.rows.length - 1] = [20007, 20009, 9]; }],
    ["a row is onto a body the file does not hold", (f) => { f.rows[0][1] = 77777; }],
    ["a row's weight is 0", (f) => { f.rows[0][2] = 0; }],
    ["the rows are not sorted", (f) => { f.rows.reverse(); }],
    ["two rows of one Giant Fiber are the wrong way round", (f) => { const i = f.rows.findIndex(([pre]) => pre === R); [f.rows[i], f.rows[i + 1]] = [f.rows[i + 1], f.rows[i]]; }],
    ["the targets are not sorted", (f) => { f.targets.reverse(); }],
    ["the via targets are not sorted", (f) => { f.viaTargets.reverse(); }],
    ["a target is in the file twice", (f) => { f.targets = [f.targets[0], ...f.targets]; f.targetCount = f.targets.length; }],
    ["a count is not the rows'", (f) => { f.targetCount += 1; }],
    ["the via count is not the via cells'", (f) => { f.viaCount = 0; }],
    ["the via row count is not the via rows'", (f) => { f.viaRowCount += 1; }],
    ["the via targets hold a cell no via row reaches", (f) => { f.viaTargets = [...f.viaTargets, { bodyId: 29999, type: "X", instance: "X", somaSide: "R", rootSide: "R", statusLabel: "Traced", typePost: "X", nt: null }];
        f.viaTargetCount = f.viaTargets.length; }],
    ["unannotated is not the targets'", (f) => { f.unannotated = 0; }],
    ["a target's own input is less than the Giant Fibers give it", (f) => { f.targets.find((t) => t.bodyId === 20003).inSynapses = 39; }],
    ["a target's own rows are fewer than the Giant Fibers' onto it", (f) => { f.targets.find((t) => t.bodyId === 20003).inRows = 0; }],
    ["a via cell is not a target", (f) => { f.via = [...f.via, 99999]; f.viaCount = f.via.length; }],
    ["a PSI target is left out of the via cells", (f) => { f.via = [f.via[0]]; f.viaCount = 1; }],
    ["a via row is out of a cell that is not a via cell", (f) => { f.viaRows[0] = [20007, 20005, 1]; }],
    ["a via row is onto a body the viaTargets do not hold", (f) => { f.viaTargets = f.viaTargets.filter((t) => t.bodyId !== 20007); f.viaTargetCount = f.viaTargets.length; }],
];
for (const [what, f, own] of SPOILS) {
    const r = own ? own() : spoil(f);
    ok(`FETCH misses when ${what}`, !r.held, r.held ? "IT HELD" : "");
}

sec("8. the reader on the made-up world");
const recordFor = (text) => ({ ...RECORD, extracts: [{ ...RECORD.extracts[0], sha256: shaText(text) }, RECORD.extracts[1]], outputs: { ...RECORD.outputs, sha256: shaText(text) } });
const RD = AGG.readStage16({ outputsText: JSON.stringify(FILE), record: RECORD, circuitText: CIRCUIT, twoStepText: TWOSTEP, paths: { outputs: "made-up.json", record: "made-up-record.json" } });
ok("it reads: FETCH holds and every row comes", RD.fetch.held && eq(RD.rows, rows0) && !!RD.measures, RD.lines.filter((l) => /MISSED/.test(l)).join(" | ").slice(0, 200));
ok("its first line names the section and the files it read", /stage 16 \(section 29\): made-up\.json, made-up-record\.json/.test(RD.lines[0]), RD.lines[0]);
ok("it prints FETCH (integrity) HOLDS and each of its 18 checks", RD.lines.includes("FETCH (integrity) HOLDS") && RD.lines.filter((l) => /^ {2}held {2}/.test(l)).length === 18,
    `${RD.lines.filter((l) => /^ {2}held {2}/.test(l)).length} held lines`);
ok("it prints the outputs' counts", RD.lines.some((l) => /^THE OUTPUTS: 11 rows out of the two Giant Fibers onto 10 targets \(1 not in the annotations\), 230 synapses/.test(l)),
    RD.lines.find((l) => l.startsWith("THE OUTPUTS")));
for (const r of REG.rows) ok(`it prints the row ${r} and that it came`, RD.lines.some((l) => l.startsWith(`${r} (predicted) CAME:`)), (RD.lines.find((l) => l.startsWith(`${r} (predicted)`)) || "").slice(0, 150));
ok("the TTM and PSI lines end in their own bound", RD.lines.some((l) => l.startsWith("TTM (predicted)") && l.endsWith("(predicted: at least 1 from each)"))
    && RD.lines.some((l) => l.startsWith("PSI (predicted)") && l.endsWith("(predicted: at least 10 from each)")), RD.lines.find((l) => l.startsWith("TTM (predicted)")));
ok("it prints the groups' matched types, cells and sides", RD.lines.some((l) => /the jump muscle's motor neuron \(TTMn\): 2 cells in 1 types -- TTMn \(2 cells, 5 synapses from the GF, L 1 \+ R 1\)/.test(l)),
    RD.lines.find((l) => /jump muscle/.test(l)));
ok("it prints D2 against D1 for DLM-2", RD.lines.some((l) => /^DLM-2 \(predicted\) CAME: onto DLM through PSI D2 21\.000 \(E 15\.000, I 6\.000, O 0\.000; right 15\.000, left 6\.000\) against the direct D1 2/.test(l)),
    RD.lines.find((l) => l.startsWith("DLM-2")));
ok("it prints the spread as a share", RD.lines.some((l) => /^SPREAD \(predicted\) CAME: the three groups' 6 cells take 59 of the 230 output synapses \(25\.7%\) \(predicted: less than 50\.0%\)/.test(l)),
    RD.lines.find((l) => l.startsWith("SPREAD")));
ok("it says what the read can say, and that the electrical synapse is not read", RD.lines.some((l) => /THIS SAYS NOTHING ABOUT THE ELECTRICAL SYNAPSE/.test(l))
    && RD.lines.some((l) => /there is no verdict and no claim/.test(l)));
ok("it prints the Brier score over six terms", RD.lines.some((l) => l.startsWith(`BRIER over 6 (FETCH and 5 of the five rows): ${b6.brier.toFixed(4)}`)), RD.lines.find((l) => l.startsWith("BRIER")));
ok("it reports the via cells, their share of input, and the overlap", RD.lines.some((l) => /the via cells \(PSI\): 20003 PSI R \(acetylcholine\): from the GF 40 .*its own input 64 \(62\.5% of it\), out 40 synapses in 4 rows/.test(l))
    && RD.lines.some((l) => /onto cells 12a's circuit holds: 159 synapses \(69\.1%\)/.test(l)), RD.lines.find((l) => /the via cells \(PSI\)/.test(l)));
const missText = JSON.stringify({ ...FILE, gfType: "DNp02" });
const RDmiss = AGG.readStage16({ outputsText: missText, record: recordFor(missText), circuitText: CIRCUIT, twoStepText: TWOSTEP });
ok("FETCH missing: nothing is read, and the score is FETCH's alone", !RDmiss.fetch.held && RDmiss.rows === null && RDmiss.measures === null && RDmiss.brier.n === 1
    && RDmiss.lines.includes("NOTHING IS READ (FETCH missed)") && RDmiss.lines.some((l) => /^BRIER over 1 \(FETCH alone/.test(l)));
const skipText = JSON.stringify(clone(fileOf(PROV_SOURCES))).replace(/"MNdlm01"/g, '"Nothing"');
const RDskip = AGG.readStage16({ outputsText: skipText, record: recordFor(skipText), circuitText: CIRCUIT, twoStepText: TWOSTEP });
ok("with no DLM type named: NAMED misses, DLM-2 and SPREAD are not weighed, and the lines say so", RDskip.fetch.held && RDskip.rows.NAMED === false && RDskip.rows["DLM-2"] === null
    && RDskip.rows.SPREAD === null && RDskip.lines.some((l) => /NAMED \(predicted\) DID NOT COME/.test(l)) && RDskip.lines.some((l) => /DLM-2 \(predicted\) IS NOT WEIGHED/.test(l))
    && RDskip.lines.some((l) => /NOT WEIGHED: DLM-2, SPREAD/.test(l)), JSON.stringify(RDskip.rows));
const bSkip4 = Jump.brierOf(true, RDskip.rows);
ok("its Brier score then runs over FETCH and the three rows that could be weighed", bSkip4.n === 4 && RDskip.lines.some((l) => l.startsWith(`BRIER over 4 (FETCH and 3 of the five rows): ${bSkip4.brier.toFixed(4)}`))
    && near(bSkip4.brier, ((FORECASTS.FETCH - 1) ** 2 + (FORECASTS.NAMED - 0) ** 2 + (FORECASTS.TTM - 1) ** 2 + (FORECASTS.PSI - 1) ** 2) / 4), RDskip.lines.find((l) => l.startsWith("BRIER")));

sec("9. the fetch tool's pure parts");
ok("argsOf: --tables is needed, --python has a default", eq(FT.argsOf(["--tables", "T"]), { ok: true, tables: "T", python: "python3" })
    && eq(FT.argsOf(["--tables", "T", "--python", "p3"]), { ok: true, tables: "T", python: "p3" }) && !FT.argsOf([]).ok && !FT.argsOf(["--tables"]).ok && !FT.argsOf(["--tables", "--python"]).ok
    && !FT.argsOf(["--tables", "T", "--what"]).ok && !FT.argsOf(["--python", "p3"]).ok && !FT.argsOf(["--tables", "--python", "p3"]).ok);
ok("extractCommand: python -I, the three tables, --gf DNp01, --via PSI and the name", eq(FT.extractCommand("python3", "T", "o.json"), ["python3", ["-I", "tools/maleCnsGfOutputsExtract.py",
    "--annotations", path.join("T", TABLES.annotations.file), "--weights", path.join("T", TABLES.weights.file), "--neurotransmitters", path.join("T", TABLES.neurotransmitters.file),
    "--gf", "DNp01", "--via", "PSI", "--name", W.name, "--out", "o.json"]]), JSON.stringify(FT.extractCommand("python3", "T", "o.json")).slice(0, 160));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Sections 10 and 11: python3 -I with pyarrow, on made-up Feather tables
const py = spawnSync("python3", ["-I", "-c", "import pyarrow, pyarrow.feather, pyarrow.ipc, pyarrow.compute"], { encoding: "utf8" });
if (py.status !== 0) {
    skipped += 2; console.log("\n10. and 11.\n  SKIP  python3 has no pyarrow here: tools/maleCnsGfOutputsExtract.py and the end-to-end run are not checked by this run");
    finish();
}

sec("10. tools/maleCnsGfOutputsExtract.py (python3 -I) on made-up Feather tables");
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
// 700 transmitter rows of bodies that are not the world's come first, as the release's table holds many more bodies: a cell's row must be found wherever it is
const FAR = Array.from({ length: 700 }, (_, i) => 910001 + i);
const annCols = (cs) => ({ superclass: cs.map(() => "central"), type: cs.map((c) => c.type), statusLabel: cs.map((c) => c.statusLabel), bodyId: cs.map((c) => c.bodyId), rootSide: cs.map((c) => c.rootSide),
    instance: cs.map((c) => c.instance), flywireType: cs.map((c) => (c.type ? `fw_${c.type}` : null)), somaSide: cs.map((c) => c.somaSide) });
const ntCols = (extra = []) => { const cs = [...CELLS, ...extra]; return { predicted_nt: [...FAR.map(() => "gaba"), ...cs.map((c) => c.nt)], body: [...FAR, ...cs.map((c) => c.bodyId)],
    cell_type: [...FAR.map(() => null), ...cs.map((c) => c.type)], predicted_nt_confidence: [...FAR.map(() => 0.9), ...cs.map(() => 0.8)], celltype_predicted_nt: [...FAR.map(() => "gaba"), ...cs.map((c) => c.nt)],
    consensus_nt: [...FAR.map(() => "gaba"), ...cs.map((c) => c.nt)], celltype_predicted_nt_confidence: [...FAR.map(() => 0.9), ...cs.map(() => 0.8)], ground_truth: [...FAR.map(() => null), ...cs.map(() => null)] }; };
const wCols = (tpOver = new Map()) => { const es = [...ROWS_ALL].reverse();                                     // reversed, so the extract must sort them itself
    return { weight: es.map((e) => e[2]), type_pre: es.map((e) => typeOfCell(e[0])), body_post: es.map((e) => e[1]), body_pre: es.map((e) => e[0]),
        type_post: es.map((e, i) => (tpOver.has(i) ? tpOver.get(i) : postOfRow(e[1]))) };
};
const writeTables = (dir, extra = []) => {
    const spec = { types: { bodyId: "int64", body: "int64", body_pre: "int64", body_post: "int64", weight: "int32", predicted_nt_confidence: "float64", celltype_predicted_nt_confidence: "float64" },
        tables: [{ file: TABLES.annotations.file, columns: annCols(CELLS) }, { file: TABLES.neurotransmitters.file, columns: ntCols() }, { file: TABLES.weights.file, columns: wCols(), chunk: 7 }, ...extra] };
    const sp = path.join(SCR, `spec-${path.basename(dir)}.json`); fs.writeFileSync(sp, JSON.stringify(spec));
    const r = spawnSync("python3", ["-I", path.join(SCR, "mk.py"), sp, dir], { encoding: "utf8" }); if (r.status !== 0) throw new Error(`mk.py: ${r.stderr}`);
};
const dupeOf = (b) => annCols([...CELLS, CELLS.find((c) => c.bodyId === b)]);
const revIdx = (pre, post) => ROWS_ALL.length - 1 - ROWS_ALL.findIndex((e) => e[0] === pre && e[1] === post);                  // where the reversed table holds a row
const twoTypes = new Map([[revIdx(L, 20007), "NotLC4"]]);                       // the left GF's row onto 20007, which the right GF also reaches: its two rows then give two type_post
const twoVia = new Map([[revIdx(20004, 20005), "NotDLM"]]);                     // PSI_L's row onto 20005, which PSI_R also reaches
writeTables(TAB, [{ file: "annotations-dupe-gf.feather", columns: dupeOf(R) }, { file: "annotations-dupe-target.feather", columns: dupeOf(20003) },
    { file: "annotations-dupe-via-target.feather", columns: dupeOf(20011) },
    { file: "nt-dupe-target.feather", columns: ntCols([CELLS.find((c) => c.bodyId === 20003)]) }, { file: "weights-two-types.feather", columns: wCols(twoTypes), chunk: 7 },
    { file: "weights-two-via-types.feather", columns: wCols(twoVia), chunk: 7 }]);
const tp = (k) => path.join(TAB, TABLES[k].file), NROWS = ROWS_ALL.length;
const MADE = Object.fromEntries(TNAMES.map((k) => [k, { file: TABLES[k].file, sha256: shaFile(tp(k)), ...(k === "weights" ? { rows: NROWS } : {}) }]));
const ext = (args) => spawnSync("python3", ["-I", path.join(ENG, "tools", "maleCnsGfOutputsExtract.py"), ...args], { encoding: "utf8", timeout: 120000 });
const stdArgs = (out, o = {}) => ["--annotations", o.annotations ?? tp("annotations"), "--weights", o.weights ?? tp("weights"), "--neurotransmitters", o.nt ?? tp("neurotransmitters"),
    ...(o.noGf ? [] : ["--gf", o.gf ?? "DNp01"]), ...(o.noVia ? [] : ["--via", o.via ?? "PSI"]), "--name", W.name, "--out", out];
const x1 = path.join(TMP, "x1.json"), r1 = ext(stdArgs(x1)), X1 = r1.status === 0 ? JSON.parse(fs.readFileSync(x1, "utf8")) : null, want = fileOf(MADE);
ok("the extract runs (exit 0) and writes the file", r1.status === 0 && !!X1, (r1.stdout + r1.stderr).replace(/\n/g, " | ").slice(-300));
const x1Text = r1.status === 0 ? fs.readFileSync(x1, "utf8") : "";
ok("its file is one line of JSON, ending in one newline", x1Text.endsWith("}\n") && x1Text.indexOf("\n") === x1Text.length - 1, JSON.stringify(x1Text.slice(-40)));
ok("its Giant Fibers: the two DNp01s, sorted, each with its annotation and transmitter", !!X1 && eq(X1.gfs, want.gfs), X1 ? JSON.stringify(X1.gfs).slice(0, 200) : "");
ok("its rows: every row out of them, sorted, across the weights' record batches; none of the filler bodies", !!X1 && eq(X1.rows, want.rows) && !X1.rows.some((r) => r[0] >= 900001), X1 ? `${X1.rows.length} rows` : "");
ok("its targets: each with the annotation (all none for the one no annotation holds), the type_post, the transmitter and its own input", !!X1 && eq(X1.targets, want.targets),
    X1 ? JSON.stringify(X1.targets.find((t) => t.bodyId === 20008)) : "");
ok("its via cells: the PSI targets by the key's rule, and not PSILOCYBIN", !!X1 && eq(X1.via, [20003, 20004]), X1 ? JSON.stringify(X1.via) : "");
ok("its via rows and their targets: every row out of the via cells, sorted, with each target's annotation", !!X1 && eq(X1.viaRows, want.viaRows) && eq(X1.viaTargets, want.viaTargets),
    X1 ? `${X1.viaRows.length} rows onto ${X1.viaTargets.length}` : "");
ok("its head: the dataset, the type, the via key, the name, the counts and the three tables' sha256", !!X1 && eq({ ...X1, fetchedAt: want.fetchedAt, license: want.license, citation: want.citation },
    { ...want, server: X1.server }) && X1.sources.weights.rows === NROWS, X1 ? `${X1.rowCount} rows, ${X1.targetCount} targets, ${X1.viaCount} via` : "");
ok("it prints its counts and no weight", /Giant Fibers \(DNp01\), 11 rows out of them onto 10 targets \(1 not in the annotations\); 2 via cells \(PSI\) with 6 rows onto 4 targets, of 29 rows read three times/.test(r1.stdout),
    r1.stdout.trim().slice(-200));
ok("its fetchedAt is the time of this run, to the second", !!X1 && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(X1.fetchedAt || "") && Math.abs(Date.now() - Date.parse(X1.fetchedAt)) < 3600000,
    X1 ? X1.fetchedAt : "");
const viaKeyRun = (key) => { const o = path.join(TMP, `via-${key.replace(/[^A-Za-z]/g, "")}.json`), r = ext(stdArgs(o, { via: key }));
    return r.status === 0 ? JSON.parse(fs.readFileSync(o, "utf8")).via : `exit ${r.status}`; };
ok("the via key is read in the same normal form: \"PS I\" finds the PSI cells", eq(viaKeyRun("PS I"), [20003, 20004]), JSON.stringify(viaKeyRun("PS I")));
ok("a key the names only hold inside them finds nothing (SI), and so does one with two letters left over (P)", eq(viaKeyRun("SI"), []) && eq(viaKeyRun("P"), []),
    `${JSON.stringify(viaKeyRun("SI"))} and ${JSON.stringify(viaKeyRun("P"))}`);
ok("a key with ONE letter left over finds the cells (PS finds PSI, and still not PSILOCYBIN)", eq(viaKeyRun("PS"), [20003, 20004]), JSON.stringify(viaKeyRun("PS")));
ok("a via cell is found by its annotation's type, not the weights' type_post (PSI_L's rows say NotPSI)", !!X1 && X1.via.includes(20004) && X1.targets.find((t) => t.bodyId === 20004).typePost === "NotPSI",
    X1 ? JSON.stringify(X1.targets.find((t) => t.bodyId === 20004)) : "");
const again = ext(stdArgs(path.join(TMP, "x2.json")));
ok("run twice it gives the same file but for fetchedAt", again.status === 0 && Ear.sha256(Ear.canonicalCircuit(fs.readFileSync(path.join(TMP, "x2.json"), "utf8"))) === Ear.sha256(Ear.canonicalCircuit(x1Text)));
const STOPS = [
    ["no --gf is given", { noGf: true }, /give --gf/],
    ["no --via is given", { noVia: true }, /give --via/],
    ["the type does not name two bodies", { gf: "LC4" }, /the annotations hold 1 bodies of type LC4, not two/],
    ["the type names two bodies with no output row", { gf: "NoOut" }, /no row is out of the bodies of type NoOut/],
    ["a Giant Fiber is in the annotations twice", { annotations: path.join(TAB, "annotations-dupe-gf.feather") }, /a Giant Fiber is in the annotations twice/],
    ["a target is in the annotations twice", { annotations: path.join(TAB, "annotations-dupe-target.feather") }, /a target is in the annotations twice/],
    ["a target is in the transmitter table twice", { nt: path.join(TAB, "nt-dupe-target.feather") }, /is in the transmitter table twice/],
    ["a target's rows give two type_post", { weights: path.join(TAB, "weights-two-types.feather") }, /a target's rows give two type_post/],
    ["a via cell's target's rows give two type_post", { weights: path.join(TAB, "weights-two-via-types.feather") }, /a via cell's target's rows give two type_post/],
    ["a via cell's target is in the annotations twice", { annotations: path.join(TAB, "annotations-dupe-via-target.feather") }, /a via cell's target is in the annotations twice/],
];
for (const [what, o, re] of STOPS) {
    const out = path.join(TMP, `stop-${Math.random().toString(36).slice(2)}.json`), r = ext(stdArgs(out, o));
    ok(`it stops (exit 2), writing nothing, when ${what}`, r.status === 2 && re.test(r.stdout + r.stderr) && !fs.existsSync(out), `exit ${r.status}: ${(r.stdout + r.stderr).trim().slice(0, 120)}`);
}

sec("11. the extract's own file, end to end through the reader");
const made = { round: "fly-day-stage16", section: 29, what: "made up for the gate", when: RECORD.when, tables: MADE, url: TABLES.url, extracts: RECORD.extracts, outputs: RECORD.outputs,
    command: RECORD.command, python: RECORD.python, pyarrow: RECORD.pyarrow };
const asRelease = JSON.stringify({ ...X1, sources: PROV_SOURCES, name: W.name });                                              // the made-up tables' hashes swapped for PROVENANCE.md's, so FETCH can hold
const asRecord = { ...RECORD, extracts: [{ ...RECORD.extracts[0], sha256: shaText(asRelease) }, RECORD.extracts[1]], outputs: { ...RECORD.outputs, sha256: shaText(asRelease) } };
const RD2 = AGG.readStage16({ outputsText: asRelease, record: asRecord, circuitText: CIRCUIT, twoStepText: TWOSTEP });
ok("the extract's own file reads as the gate's does: FETCH holds and every row comes", RD2.fetch.held && eq(RD2.rows, rows0) && near(RD2.measures.d2.DLM.both, 21) && RD2.measures.spread.synapses === 59,
    RD2.lines.filter((l) => /MISSED/.test(l)).join(" | ").slice(0, 200));
ok("with the made-up tables' own hashes in the record, FETCH misses (they are not PROVENANCE.md's)", !AGG.readStage16({ outputsText: JSON.stringify(X1), record: made, circuitText: CIRCUIT, twoStepText: TWOSTEP }).fetch.held);
ok("and a read of the extract's own file whose record names another file's hash misses too", !AGG.readStage16({ outputsText: asRelease, record: RECORD, circuitText: CIRCUIT, twoStepText: TWOSTEP }).fetch.held);
finish();
