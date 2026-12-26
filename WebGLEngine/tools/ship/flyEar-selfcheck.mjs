// WebGLEngine/tools/ship/flyEar-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 12a (brain/FLY_DAY_DEMO_WIP.md section 21): brain/flyEar.mjs (EAR against values written here
// and against the note's 21.1, 21.3 and 21.4 and PROVENANCE.md; the sides and the groups; the counts; every row at its bound; the verdict; the Brier score; FETCH and each of its checks), the reader
// tools/flyDayStage12aAgg.mjs (made-up circuits: every verdict, its lines), the fetch tools/flyEarFetch.mjs (its pure parts) and tools/maleCnsEarExtract.py (python3 -I, on made-up Feather tables that
// pyarrow writes here); then the three end to end, as COPIES in a temporary directory (the fetch's copy of brain/flyEar.mjs with EAR's sha256 set to the made-up tables'), so nothing is written into
// the engine and nothing in it is read but the code, the note and PROVENANCE.md.
// NOTHING HERE READS THE RELEASE'S TABLES, vendor/male-cns/ear-circuit.json OR vendor/male-cns/giant-fiber-input-signs.json: every cell, type count and synapse is made up, the two Giant Fiber bodyIds
// aside (10001 and 10010, which giant-fiber-input-signs.json's layout gives). Sections 11 and 12 are skipped, and say so, where python3 has no pyarrow.
// SABOTAGE LOG: tools/flyEarSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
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
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "flyEar-gate-"));
const finish = () => {
    finished = true; fs.rmSync(TMP, { recursive: true, force: true });
    console.log(`\n${n - fails}/${n} checks pass${skipped ? ` (${skipped} skipped: see above)` : ""}`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0);
};
const shaText = (s) => createHash("sha256").update(s).digest("hex"), shaFile = (p) => createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const clone = (x) => JSON.parse(JSON.stringify(x));

const Ear = await import("../../brain/flyEar.mjs");
const AGG = await import("../flyDayStage12aAgg.mjs");
const FE = await import("../flyEarFetch.mjs");
const E = Ear.EAR;

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Section 21's choices, written here again (not taken from the module)
const REG = { note: "brain/FLY_DAY_DEMO_WIP.md", section: 21, registeredAt: "a6d049ed7", amendedIn: "21.9", amendedAt: "f86c0ee7a", weighed: ["RELAY", "ESCAPE", "B-SPLIT", "IPSI"], predicted: ["A-SPLIT", "NO-FEEDBACK", "NO-AB", "GF-IPSI", "A1", "ZHOU"] };
const PREFIXES = ["JO-", "pC1_"], TYPES = ["CB1078", "CB1542", "SAD051_a", "SAD051_b", "DNp01", "AMMC-A1", "AVLP761m", "AVLP762m", "AVLP763m", "DNa02"];
const RELAY_T = ["CB1078", "CB1542", "SAD051_a", "SAD051_b"], VPN1_T = ["AVLP761m", "AVLP762m", "AVLP763m"];
const KIM = { traced: 45, joaOntoGf: 690, jobOntoGf: 251, joaOntoRelay: 3, jobOntoRelay: 587, perRelayCell: [140, 119, 107, 84, 137], makers: { joaRelay: 2, jobRelay: 21, joaGf: 14, jobGf: 24 } };
const BOUNDS = { relay: 10, escape: 1.5, ipsi: 0.95, aSplit: 10, feedbackMax: 5, abMax: 5, gfIpsi: 0.95, a1: 0.5, zhou: 10 };
const FORECASTS = { FETCH: 0.92, RELAY: 0.80, ESCAPE: 0.60, "B-SPLIT": 0.75, IPSI: 0.80, "A-SPLIT": 0.70, "NO-FEEDBACK": 0.85, "NO-AB": 0.75, "GF-IPSI": 0.85, A1: 0.60, ZHOU: 0.45, SUPPORTED: 0.37 };
const TABLES = { url: "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/",
    annotations: { file: "body-annotations-male-cns-v1.0-minconf-0.5.feather", sha256: "2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2" },
    weights: { file: "connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather", sha256: "5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e", rows: 25568639 },
    neurotransmitters: { file: "body-neurotransmitters-male-cns-v1.0.feather", sha256: "95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621" } };
const FILES = { circuit: "vendor/male-cns/ear-circuit.json", fetch: "brain/flyDay-stage12a.fetch.json", gfSigns: "vendor/male-cns/giant-fiber-input-signs.json" };
const TNAMES = ["annotations", "weights", "neurotransmitters"];
const GF_R = 10001, GF_L = 10010;

sec("1. EAR: section 21's fixed choices, written here again, and against the note and PROVENANCE.md");
ok("the registration: the note's section 21, committed at a6d049ed7 and amended by 21.9 (committed at f86c0ee7a); the four weighed rows and the six predicted", eq(E.registration, REG));
ok("the cells (21.2): the types beginning JO- or pC1_, then the ten types, in 21.2's order", eq(E.prefixes, PREFIXES) && eq(E.types, TYPES));
ok("the groups: JO-, JO-A, JO-B and pC1_; the song relay's four types; DNp01, AMMC-A1, vPN1's three, DNa02", E.jo === "JO-" && E.joA === "JO-A" && E.joB === "JO-B" && E.pc1 === "pC1_" && eq(E.relay, RELAY_T)
    && E.gf === "DNp01" && E.a1 === "AMMC-A1" && eq(E.vpn1, VPN1_T) && E.dna02 === "DNa02");
ok("the counts: JO-A 50 and JO-B 88 (21.1), the song relay 24 (21.9)", eq(E.cells, { joA: 50, joB: 88, relay: 24 }));
ok("Kim et al.'s Table 9, as section 21 gives it", eq(E.kim, KIM));
ok("the bounds (21.3)", eq(E.bounds, BOUNDS));
ok("the forecasts (21.4)", eq(E.forecasts, FORECASTS));
ok("the tables: the release's three files, PROVENANCE.md's sha256, the weights' rows", eq(E.tables, TABLES));
ok("the files", eq(E.files, FILES) && typeof E.name === "string" && /stage 12a/.test(E.name));
ok("the sides, the tables' names, the groups", eq(Ear.SIDES, ["L", "R"]) && eq(Ear.TABLES, TNAMES) && eq(Ear.GROUPS, ["joA", "joB", "joOther", "relay", "gf", "a1", "vpn1", "pc1", "dna02"]));
ok("EAR and its parts are frozen", [E, E.registration, E.registration.weighed, E.registration.predicted, E.prefixes, E.types, E.relay, E.vpn1, E.cells, E.kim, E.kim.perRelayCell, E.kim.makers, E.bounds,
    E.forecasts, E.tables, E.tables.annotations, E.tables.weights, E.tables.neurotransmitters, E.files, Ear.SIDES, Ear.TABLES, Ear.GROUPS].every(Object.isFrozen));
const note = read("brain/FLY_DAY_DEMO_WIP.md"), at21 = note.indexOf("\n## 21. STAGE 12a REGISTRATION"), end21 = at21 < 0 ? -1 : note.indexOf("\n## ", at21 + 1);
const s21 = at21 < 0 ? "" : note.slice(at21, end21 < 0 ? note.length : end21);
ok("the note has section 21, stage 12a's registration", at21 >= 0 && s21.length > 5000);
const b214 = s21.slice(s21.indexOf("### 21.4"), s21.indexOf("### 21.5")), fc = Object.fromEntries([...b214.matchAll(/^\| ([A-Z0-9-]+) \| (\d+)% \|/gm)].map((m) => [m[1], Number(m[2]) / 100]));
ok("the forecasts are 21.4's table, row for row", eq(Object.keys(fc).sort(), Object.keys(FORECASTS).sort()) && Object.keys(FORECASTS).every((k) => Math.abs(fc[k] - E.forecasts[k]) < 1e-12), JSON.stringify(fc));
const RULES = ["JO-B's ≥ 10 × JO-A's, and above 0", "JO-A's ≥ 1.5 × JO-B's, and above 0", "The relay's ≥ the GF's, and above 0", "≥ 95% on both sides; a side with none misses",
    "Predicted: the GF's ≥ 10 × the relay's", "Predicted: at most 5 in all (Kim: none)", "Predicted: ≥ 95% for both", "Predicted: ≥ 50%, with the input above 0", "Predicted: at least 10 synapses each"];
ok("21.3's rules are the bounds' words (NO-FEEDBACK's and NO-AB's the same words)", RULES.every((p) => s21.includes(p)) && s21.split("Predicted: at most 5 in all (Kim: none)").length - 1 === 2, RULES.filter((p) => !s21.includes(p)).join(" | "));
ok("21.1's counts are the note's", ["That is 50 cells, 18 with a left root and 32 with a right.", "That is 88 cells, 59 left and 29 right.", "That is 17 cells, 9 left and 8 right."].every((p) => s21.includes(p)));
const s219 = s21.slice(Math.max(0, s21.indexOf("\n### 21.9 ")));
ok("21.9 is the note's: its heading and Keith's words; the 24 cells by side and type; FETCH not forecast; the Brier score over eleven terms", s21.includes("\n### 21.9 RE-REGISTRATION: the song relay as its four types' 24 cells")
    && ['Keith: "Use all 24 cells"', "That is 24 cells, 13 left and 11 right: CB1078 8, CB1542 2, SAD051_a 7 and SAD051_b 7.", "**FETCH′ is neither forecast nor scored.**",
        "**The Brier score:** the ten rows and SUPPORTED, eleven terms, with 21.4's forecasts. If FETCH′ missed, nothing would be weighed and there would be no score."].every((p) => s219.includes(p)));
ok("Kim's numbers are the note's", ["587 synapses, from 21 of the 45", "JO-A gave them 3, from 2", "690 synapses, from 14 of the 45", "JO-B gave it 251, from 24", "(140, 119, 107, 84 and 137 onto the five)"].every((p) => s21.includes(p)));
ok("21.2 names the cells", ["CB1078, CB1542, SAD051_a and SAD051_b", "AVLP761m, AVLP762m and AVLP763m", "every type beginning \"pC1_\"", "every body whose type begins \"JO-\"", "**the GF:** DNp01"].every((p) => s21.includes(p)));
const prov = read("vendor/male-cns/PROVENANCE.md");
ok("PROVENANCE.md records the three tables' names and sha256", TNAMES.every((k) => prov.includes(TABLES[k].file) && prov.includes(TABLES[k].sha256)));

sec("2. The cells: sideOf, isJo, groupOf, groupsOf");
ok("a JO body's side is its rootSide, whatever its somaSide", Ear.sideOf({ type: "JO-A1", rootSide: "L", somaSide: "R" }) === "L" && Ear.sideOf({ type: "JO-B2", rootSide: "R", somaSide: null }) === "R"
    && Ear.sideOf({ type: "JO-CA1", rootSide: "L" }) === "L");
ok("a JO body with no rootSide has none, even with a somaSide", Ear.sideOf({ type: "JO-A1", rootSide: null, somaSide: "L" }) === null && Ear.sideOf({ type: "JO-B1_a", somaSide: "R" }) === null);
ok("any other cell's side is its somaSide, whatever its rootSide", Ear.sideOf({ type: "CB1078", somaSide: "L", rootSide: "R" }) === "L" && Ear.sideOf({ type: "DNp01", somaSide: "R", rootSide: null }) === "R");
ok("... and with no somaSide it has none, even with a rootSide", Ear.sideOf({ type: "CB1078", somaSide: null, rootSide: "R" }) === null && Ear.sideOf({ type: "SAD051_a", rootSide: "L" }) === null
    && Ear.sideOf({ type: null, somaSide: null, rootSide: "L" }) === null);
ok("only L and R are sides: M, C, '', l, Left, LR and none are none", ["M", "C", "", "l", "Left", "LR", null, undefined].every((s) => Ear.sideOf({ type: "DNp01", somaSide: s }) === null && Ear.sideOf({ type: "JO-B1_a", rootSide: s }) === null));
ok("a JO type is one that begins JO- (and only that)", ["JO-A1", "JO-B-unclear", "JO-mz", "JO-unclear", "JO-"].every(Ear.isJo) && !["JO", "JOA1", "XJO-A1", "jo-A1", "AMMC-A1", null, undefined, 5].some(Ear.isJo));
const GROUP_OF = { joA: ["JO-A1", "JO-A2", "JO-A3", "JO-A4", "JO-A-unclear"], joB: ["JO-B1_a", "JO-B1_b", "JO-B1_c", "JO-B2", "JO-B3", "JO-B4_a", "JO-B4_b", "JO-B-unclear"],
    joOther: ["JO-CA1", "JO-CL", "JO-DA", "JO-EV6", "JO-FD2", "JO-FV", "JO-mz", "JO-unclear", "JO-ED2_b"], relay: RELAY_T, gf: ["DNp01"], a1: ["AMMC-A1"], vpn1: VPN1_T, pc1: ["pC1_10a", "pC1_15c", "pC1_x"],
    dna02: ["DNa02"], null: ["SAD051", "SAD051_c", "CB10780", "CB107", "DNp011", "DNp02", "AMMC-A2", "AMMC-B1", "AVLP764m", "AVLP761", "pC1", "pC1a", "DNa03", "LC4", "JO", "XJO-A1", "jo-A1", null, undefined] };
const goBad = Object.entries(GROUP_OF).flatMap(([g, ts]) => ts.filter((t) => Ear.groupOf(t) !== (g === "null" ? null : g)).map((t) => `${t} -> ${Ear.groupOf(t)}`));
ok("groupOf: JO-A*, JO-B*, the other JO-*, the relay's four, DNp01, AMMC-A1, vPN1's three, pC1_*, DNa02; anything else none", goBad.length === 0, goBad.join(", "));
const tiny = { neurons: [{ bodyId: 5, type: "JO-B2", rootSide: "L" }, { bodyId: 3, type: "JO-A1", rootSide: "R" }, { bodyId: 9, type: "CB1542", somaSide: "M" }, { bodyId: 1, type: "LC4", somaSide: "R" },
    { bodyId: 7, type: "JO-A2", rootSide: null }, { bodyId: 2, type: "DNp01", somaSide: "L" }], edges: [] };
const tg = Ear.groupsOf(tiny);
ok("groupsOf: each group's cells in the circuit's order, a cell no group holds under none, each cell's side and type", eq(tg.joA, [3, 7]) && eq(tg.joB, [5]) && eq(tg.relay, [9]) && eq(tg.gf, [2]) && eq(tg.none, [1])
    && eq(tg.joOther, []) && eq(tg.pc1, []) && tg.side.get(5) === "L" && tg.side.get(3) === "R" && tg.side.get(9) === null && tg.side.get(7) === null && tg.side.get(2) === "L" && tg.type.get(9) === "CB1542"
    && tg.side.size === 6);
ok("groupsOf refuses a body twice, and anything not a circuit", throws(() => Ear.groupsOf({ neurons: [{ bodyId: 1, type: "DNp01" }, { bodyId: 1, type: "DNa02" }], edges: [] }), /twice/)
    && throws(() => Ear.groupsOf({ neurons: [] }), /circuit/) && throws(() => Ear.groupsOf(null), /circuit/));

sec("3. The counts: synOf, makersOf, shareOf");
const ed = [[1, 2, 5], [1, 3, 2], [2, 1, 7], [4, 2, 1], [1, 2, 3], [6, 2, 0]];
ok("synOf sums the weights from the first set onto the second, one way only, repeats summed, lists or Sets", Ear.synOf(ed, [1], [2]) === 8 && Ear.synOf(ed, [2], [1]) === 7 && Ear.synOf(ed, new Set([1, 4]), new Set([2, 3])) === 11
    && Ear.synOf(ed, [1, 4], [2]) === 9 && Ear.synOf(ed, [], [2]) === 0 && Ear.synOf(ed, [9], [2]) === 0 && Ear.synOf([], [1], [2]) === 0);
ok("makersOf counts the cells of the first set that make a synapse onto the second (a weight of 0 is none)", Ear.makersOf(ed, [1, 4, 6], [2]) === 2 && Ear.makersOf(ed, [1, 2, 4], [1, 2, 3]) === 3 && Ear.makersOf(ed, [3], [1]) === 0);
ok("shareOf: own / (own + cross); none when there is none, or a side is missing", Ear.shareOf(19, 1) === 0.95 && Ear.shareOf(3, 0) === 1 && Ear.shareOf(0, 4) === 0 && Ear.shareOf(0, 0) === null
    && Ear.shareOf(null, 3) === null && Ear.shareOf(3, null) === null);

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// THE MADE-UP WORLD: 50 JO-A, 88 JO-B and 7 other JO cells, the song relay's 24 cells (7 of them silent), the two GFs, AMMC-A1, vPN1, pC1 and DNa02, and 13 cells the fetch must not take. Every number is made up.
// A JO cell's somaSide is set to mislead (a third of them the other side; those with no rootSide "L"); any other cell's rootSide is the other side. tweak(T) changes the synapses: a world for each verdict.
function makeWorld(tweak = null, { joAExtra = 0, joBExtra = 0, retype = null } = {}) {
    const cells = [], links = new Map();
    let next = 700001;
    const opp = (s) => (s === "L" ? "R" : s === "R" ? "L" : null);
    const jo = (type, side, k) => { const b = next++; cells.push({ bodyId: b, type, instance: `${type}_${side ?? "x"}`, somaSide: side === null ? "L" : k % 3 === 0 ? opp(side) : null, rootSide: side, statusLabel: "RT Hard to trace",
        nt: "acetylcholine", ntConfidence: 0.91234 }); return { id: b, side }; };
    const cell = (type, side, { id = null, nt = "acetylcholine", conf = 0.87149 } = {}) => { const b = id ?? next++; cells.push({ bodyId: b, type, instance: type === null ? null : `${type}_${side ?? "x"}`, somaSide: side,
        rootSide: opp(side), statusLabel: "Traced", nt, ntConfidence: conf }); return b; };
    const link = (a, b, w) => { const k = `${a}>${b}`; links.set(k, [a, b, (links.has(k) ? links.get(k)[2] : 0) + w]); };
    const unlink = (a, b) => links.delete(`${a}>${b}`);
    const spread = (list) => list.flatMap(([t, k]) => Array(k).fill(t));
    const sA = (i) => (i % 10 === 9 ? null : i % 2 ? "L" : "R"), sB = (i) => (i % 11 === 10 ? null : i % 2 ? "L" : "R");
    const joA = spread([["JO-A1", 10], ["JO-A2", 10], ["JO-A3", 5], ["JO-A4", 5], ["JO-A-unclear", 20 + joAExtra]]).map((t, i) => jo(t, sA(i), i));
    const joB = spread([["JO-B1_a", 20], ["JO-B2", 20], ["JO-B3", 20], ["JO-B4_b", 18], ["JO-B-unclear", 10 + joBExtra]]).map((t, i) => jo(t, sB(i), i));
    const joO = [["JO-CA1", "R"], ["JO-CA1", "L"], ["JO-CA1", "R"], ["JO-EV2", "L"], ["JO-EV2", "R"], ["JO-unclear", "R"], ["JO-unclear", null]].map(([t, s], i) => jo(t, s, i));
    const relay = spread([["CB1078", 5], ["CB1542", 2], ["SAD051_a", 5], ["SAD051_b", 5]]).map((t, j) => { const s = j === 16 ? null : j % 2 ? "L" : "R"; return { id: cell(t, s), side: s }; });
    const gfR = cell("DNp01", "R", { id: GF_R }), gfL = cell("DNp01", "L", { id: GF_L });
    const a1R = cell("AMMC-A1", "R"), a1L = cell("AMMC-A1", "L", { nt: "gaba" });
    const v1 = cell("AVLP761m", "R"), v2 = cell("AVLP762m", "L"), v3 = cell("AVLP763m", "R"), p1 = cell("pC1_10a", "R", { nt: "gaba" }), p2 = cell("pC1_12b", "L", { conf: null });
    const dR = cell("DNa02", "R"), dL = cell("DNa02", "L");
    const not = Object.fromEntries([["JO", "R"], ["XJO-A1", "R"], ["CB10780", "R"], ["SAD051", "L"], ["DNp02", "R"], ["AMMC-A2", "L"], ["pC1", "R"], ["LC4", "R"], [null, "R"], ["jo-A1", "L"], ["AVLP764m", "R"],
        ["DNa03", "L"], ["SAD051_c", "R"]].map(([t, s]) => [String(t), cell(t, s)]));
    const rOn = (s) => relay.filter((r) => r.side === s);
    // JO-B onto the song relay: each JO-B cell with a side onto one relay cell of its side; those with none onto relay[0]; one cross-side synapse (joB[1] is left) onto a right relay cell
    joB.forEach((b, i) => { if (b.side === null) link(b.id, relay[0].id, 3); else { const rs = rOn(b.side); link(b.id, rs[i % rs.length].id, 2 + (i % 3)); } });
    link(joB[1].id, rOn("R")[1].id, 2);
    // JO-A onto the song relay: two right cells, one synapse each
    link(joA[0].id, rOn("R")[0].id, 1); link(joA[2].id, rOn("R")[2].id, 1);
    // JO-A onto the GF of its side (those with none onto the right GF), one cross-side synapse; JO-B onto the GF of its side, two cells in four
    joA.forEach((a, i) => link(a.id, a.side === "L" ? gfL : gfR, a.side === null ? 2 : 4 + (i % 3)));
    link(joA[1].id, gfR, 1);
    joB.forEach((b, i) => { if (b.side !== null && i % 4 < 2) link(b.id, b.side === "L" ? gfL : gfR, 1); });
    // the song relay onto vPN1, vPN1 onto pC1
    link(relay[0].id, v1, 6); link(relay[1].id, v2, 6); link(v1, p1, 5); link(v3, p2, 6);
    // JO onto AMMC-A1
    link(joA[4].id, a1R, 3); link(joA[6].id, a1R, 3); link(joA[3].id, a1L, 3); link(joB[5].id, a1L, 4);
    // onto JO: the relay and the GF onto JO-A and JO-B, 3 in all; the relay onto another JO subgroup (not 21.3's feedback)
    link(relay[2].id, joB[0].id, 2); link(gfR, joA[0].id, 1); link(relay[3].id, joO[0].id, 7);
    // JO-A and JO-B onto each other, 3 in all; within each (not counted)
    link(joA[1].id, joB[1].id, 1); link(joB[2].id, joA[2].id, 2); link(joA[5].id, joA[7].id, 9); link(joB[6].id, joB[8].id, 9);
    // the other JO subgroups onto the song relay and the GF; onto DNa02
    link(joO[0].id, relay[0].id, 3); link(joO[3].id, gfL, 4); link(relay[0].id, dR, 1); link(gfR, dR, 2); link(joA[0].id, dR, 1);
    // with cells the fetch does not take: none of these is in the circuit
    link(joA[0].id, not.LC4, 4321); link(not["XJO-A1"], relay[0].id, 4321); link(not.JO, gfR, 4321); link(not.LC4, gfR, 40); link(not.CB10780, joB[0].id, 4321); link(not.null, gfL, 7);
    for (const id of [joB[3].id, not.LC4]) cells.find((c) => c.bodyId === id).ntMissing = true;   // left out of the made-up transmitter table
    // the song relay's other 7 cells (24 in all, as 21.9 has them: CB1078 8, CB1542 2, SAD051_a 7, SAD051_b 7), made last and silent: no synapse onto or from them
    for (const [t, s] of [["CB1078", "L"], ["CB1078", "R"], ["CB1078", "L"], ["SAD051_a", "L"], ["SAD051_a", "R"], ["SAD051_b", "L"], ["SAD051_b", "R"]]) relay.push({ id: cell(t, s), side: s });
    const ids = { joA, joB, joO, relay, rOn, gfR, gfL, a1R, a1L, v1, v2, v3, p1, p2, dR, dL, not };
    if (tweak) tweak({ link, unlink, links, ids });
    if (retype) for (const [from, to] of retype) { const c = cells.find((x) => x.bodyId === from); c.type = to; }
    return { cells, edges: [...links.values()], ids };
}

// The gate's own reading of a world: which cells the fetch takes and in what order, and every count (written apart from the module)
const SEL = [...PREFIXES.map((p) => ["p", p]), ...TYPES.map((t) => ["t", t])];
const selOf = (t) => (typeof t !== "string" ? -1 : SEL.findIndex(([k, v]) => (k === "p" ? t.startsWith(v) : t === v)));
const round3 = (x) => (x === null ? null : Math.round(x * 1000) / 1000);
const takenOf = (w) => w.cells.filter((c) => selOf(c.type) >= 0).sort((a, b) => selOf(a.type) - selOf(b.type) || (a.type < b.type ? -1 : a.type > b.type ? 1 : 0) || a.bodyId - b.bodyId)
    .map((c) => ({ bodyId: c.bodyId, type: c.type, instance: c.instance, somaSide: c.somaSide, rootSide: c.rootSide, statusLabel: c.statusLabel, nt: c.ntMissing ? null : c.nt,
        ntConfidence: c.ntMissing ? null : round3(c.ntConfidence) }));
const amongOf = (w, neurons) => { const s = new Set(neurons.map((x) => x.bodyId)); return w.edges.filter(([a, b]) => s.has(a) && s.has(b)).map((e) => [...e]).sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]); };
const PROV_SOURCES = { annotations: { file: TABLES.annotations.file, sha256: TABLES.annotations.sha256 }, weights: { file: TABLES.weights.file, sha256: TABLES.weights.sha256, rows: TABLES.weights.rows },
    neurotransmitters: { file: TABLES.neurotransmitters.file, sha256: TABLES.neurotransmitters.sha256 } };
function circuitOf(w, sources = PROV_SOURCES) {
    const neurons = takenOf(w), edges = amongOf(w, neurons);
    return { dataset: "male-cns:v1.0", server: TABLES.url, fetchedAt: "2026-12-23T00:00:00.000000+00:00", license: "made up", citation: "made up", name: E.name, prefixes: [...PREFIXES], types: [...TYPES], sources: clone(sources),
        neuronCount: neurons.length, edgeCount: edges.length, neurons, edges };
}
const canon = (text) => { const o = JSON.parse(text); delete o.fetchedAt; return JSON.stringify(o); };
const recordOf = (circuitText, tables = PROV_SOURCES) => ({ round: "fly-day-stage12a", section: 21, tables: Object.fromEntries(TNAMES.map((k) => [k, { file: tables[k].file, bytes: 1, sha256: tables[k].sha256 }])),
    extracts: [{ canonical: shaText(canon(circuitText)) }, { canonical: shaText(canon(circuitText)) }] });
function gfSignsOf(w, tables = PROV_SOURCES) {
    const type = new Map(w.cells.map((c) => [c.bodyId, c.type ?? "(untyped)"])), T = new Map();
    for (const [a, b, x] of w.edges) {
        if (b !== GF_R && b !== GF_L) continue;
        const t = type.get(a); if (!T.has(t)) T.set(t, { type: t, synapses: 0, perGiantFiber: { [GF_R]: 0, [GF_L]: 0 }, cells: new Set() });
        const e = T.get(t); e.synapses += x; e.perGiantFiber[b] += x; e.cells.add(a);
    }
    return { tables: Object.fromEntries(TNAMES.map((k) => [k, { file: tables[k].file, sha256: tables[k].sha256 }])), giantFibers: [{ bodyId: GF_R, side: "R" }, { bodyId: GF_L, side: "L" }],
        Q3: { types: [...T.values()].map((e) => ({ ...e, cells: e.cells.size })).sort((x, y) => y.synapses - x.synapses || (x.type < y.type ? -1 : 1)) } };
}
// the gate's own counts and rows
function gRead(w) {
    const neurons = takenOf(w), edges = amongOf(w, neurons), byId = new Map(neurons.map((c) => [c.bodyId, c]));
    const grp = (t) => (/^JO-A/.test(t) ? "A" : /^JO-B/.test(t) ? "B" : /^JO-/.test(t) ? "O" : RELAY_T.includes(t) ? "relay" : t === "DNp01" ? "gf" : t === "AMMC-A1" ? "a1" : VPN1_T.includes(t) ? "vpn1"
        : /^pC1_/.test(t) ? "pc1" : t === "DNa02" ? "dna02" : "?");
    const side = (c) => { const s = /^JO-/.test(c.type) ? c.rootSide : c.somaSide; return s === "L" || s === "R" ? s : null; };
    const is = (g, s) => (b) => { const c = byId.get(b); return !!c && g.split("|").includes(grp(c.type)) && (s === undefined || side(c) === s); };
    const sum = (p, q) => edges.reduce((t, [a, b, x]) => t + (p(a) && q(b) ? x : 0), 0), count = (g) => neurons.filter((c) => grp(c.type) === g).length;
    const nA = count("A"), nB = count("B"), jr = sum(is("B"), is("relay")), ar = sum(is("A"), is("relay")), ag = sum(is("A"), is("gf")), bg = sum(is("B"), is("gf"));
    const ipsi = Object.fromEntries(["L", "R"].map((s) => [s, { own: sum(is("A|B", s), is("relay", s)), cross: sum(is("A|B", s === "L" ? "R" : "L"), is("relay", s)) }]));
    const gfs = neurons.filter((c) => c.type === "DNp01").map((c) => ({ bodyId: c.bodyId, side: side(c), own: sum(is("A|B", side(c)), (b) => b === c.bodyId), cross: sum(is("A|B", side(c) === "L" ? "R" : "L"), (b) => b === c.bodyId) }));
    const fb = sum(is("relay|gf"), is("A|B")), ab = sum(is("A"), is("B")) + sum(is("B"), is("A")), a1a = sum(is("A"), is("a1")), a1b = sum(is("B"), is("a1"));
    const z1 = sum(is("relay"), is("vpn1")), z2 = sum(is("vpn1"), is("pc1")), share = (o, x) => (o + x > 0 ? o / (o + x) : null);
    const rows = { RELAY: jr > 0 && jr * nA >= 10 * ar * nB, ESCAPE: ag > 0 && ag * nB >= 1.5 * bg * nA, "B-SPLIT": jr > 0 && jr >= bg,
        IPSI: ["L", "R"].every((s) => share(ipsi[s].own, ipsi[s].cross) !== null && share(ipsi[s].own, ipsi[s].cross) >= 0.95), "A-SPLIT": ag >= 10 * ar, "NO-FEEDBACK": fb <= 5, "NO-AB": ab <= 5,
        "GF-IPSI": gfs.length === 2 && gfs.every((g) => share(g.own, g.cross) !== null && share(g.own, g.cross) >= 0.95), A1: a1a + a1b > 0 && a1a / (a1a + a1b) >= 0.5, ZHOU: z1 >= 10 && z2 >= 10 };
    return { neurons, edges, nA, nB, jr, ar, ag, bg, ipsi, gfs, fb, ab, a1a, a1b, z1, z2, rows, sum, is, count, side, grp };
}

sec("4. numbersOf on the made-up world, against the gate's own counts");
const W0 = makeWorld(), C0 = circuitOf(W0), G0 = gRead(W0), N0 = Ear.numbersOf(C0);
ok("the made-up world: 50 JO-A, 88 JO-B, 7 other JO, 24 relay cells; the fetch takes 180 of its 193 cells", G0.nA === 50 && G0.nB === 88 && G0.count("O") === 7 && G0.count("relay") === 24 && C0.neurons.length === 180
    && W0.cells.length === 193, `${C0.neurons.length} of ${W0.cells.length}`);
ok("the cells by group, and by side (a JO body's rootSide, any other cell's somaSide)", eq(N0.cells, { joA: 50, joB: 88, joOther: 7, relay: 24, gf: 2, a1: 2, vpn1: 3, pc1: 2, dna02: 2 })
    && eq(N0.bySide.joA, { L: 20, R: 25, none: 5 }) && eq(N0.bySide.joB, { L: 40, R: 40, none: 8 }) && eq(N0.bySide.joOther, { L: 2, R: 4, none: 1 }) && eq(N0.bySide.relay, { L: 12, R: 11, none: 1 })
    && eq(N0.bySide.gf, { L: 1, R: 1, none: 0 }), JSON.stringify(N0.bySide.joA) + JSON.stringify(N0.bySide.relay));
ok("JO-A and JO-B onto the song relay and onto the GF", N0.joaRelay === G0.ar && N0.jobRelay === G0.jr && N0.joaGf === G0.ag && N0.jobGf === G0.bg && G0.ar === 2, `${N0.jobRelay} ${N0.joaRelay} ${N0.joaGf} ${N0.jobGf}`);
ok("IPSI's counts: on each side, the relay's synapses from JO-A and JO-B cells of its own side and of the other (cells with no side left out)", eq(N0.ipsi, G0.ipsi) && G0.ipsi.R.cross === 2 && G0.ipsi.L.cross === 0,
    JSON.stringify(N0.ipsi));
ok("GF-IPSI's counts, per GF", eq(N0.gfIpsi, G0.gfs) && N0.gfIpsi.length === 2 && N0.gfIpsi[0].cross === 1, JSON.stringify(N0.gfIpsi));
ok("the feedback (the relay and the GF onto JO-A and JO-B: 3, not the 7 onto another JO subgroup); JO-A and JO-B onto each other (1 and 2, not the 9s within)", N0.feedback === 3 && G0.fb === 3
    && eq(N0.ab, { aOntoB: 1, bOntoA: 2, sum: 3 }));
ok("AMMC-A1's input from JO-A and JO-B; the relay onto vPN1 and vPN1 onto pC1", eq(N0.a1, { joa: 9, job: 4 }) && eq(N0.zhou, { relayVpn1: 12, vpn1Pc1: 11 }));
ok("numbersOf's groups are groupsOf's", eq(N0.groups.joA, Ear.groupsOf(C0).joA) && N0.groups.side.size === 180);
ok("the made-up world's rows: all ten hold or come", eq(Ear.rowsOf(N0), G0.rows) && Object.values(G0.rows).every((x) => x === true), JSON.stringify(Ear.rowsOf(N0)));

sec("5. rowsOf: every row at its bound");
const base = () => ({ cells: { joA: 50, joB: 88, joOther: 7, relay: 24, gf: 2, a1: 2, vpn1: 3, pc1: 2, dna02: 2 }, jobRelay: 880, joaRelay: 5, joaGf: 600, jobGf: 300, feedback: 0, ab: { aOntoB: 0, bOntoA: 0, sum: 0 },
    ipsi: { L: { own: 100, cross: 1 }, R: { own: 200, cross: 0 } }, gfIpsi: [{ bodyId: GF_R, side: "R", own: 300, cross: 3 }, { bodyId: GF_L, side: "L", own: 280, cross: 0 }], a1: { joa: 30, job: 10 },
    zhou: { relayVpn1: 50, vpn1Pc1: 40 } });
const R = (f) => { const x = base(); f(x); return Ear.rowsOf(x); };
const ALL = { RELAY: true, ESCAPE: true, "B-SPLIT": true, IPSI: true, "A-SPLIT": true, "NO-FEEDBACK": true, "NO-AB": true, "GF-IPSI": true, A1: true, ZHOU: true };
ok("the base numbers: every row holds or comes, in 21.3's order", eq(R(() => {}), ALL));
ok("RELAY holds at its bound (per cell, JO-B's 88 / 88 against JO-A's 5 / 50: 10 to 1 exactly) and misses under it (87 / 88)", R((x) => { x.jobRelay = 88; }).RELAY === true && R((x) => { x.jobRelay = 87; }).RELAY === false);
ok("RELAY: with JO-A giving none, one JO-B synapse holds; JO-B giving none misses (above 0)", R((x) => { x.jobRelay = 1; x.joaRelay = 0; }).RELAY === true && R((x) => { x.jobRelay = 0; x.joaRelay = 0; }).RELAY === false);
ok("RELAY: no JO-A cell, or no JO-B cell, misses", R((x) => { x.cells.joA = 0; x.joaRelay = 0; }).RELAY === false && R((x) => { x.cells.joB = 0; }).RELAY === false);
ok("ESCAPE holds at its bound (per cell, JO-A's 75 / 50 against JO-B's 88 / 88: 1.5 to 1 exactly) and misses under it (74 / 50)", R((x) => { x.joaGf = 75; x.jobGf = 88; }).ESCAPE === true
    && R((x) => { x.joaGf = 74; x.jobGf = 88; }).ESCAPE === false);
ok("ESCAPE: with JO-B giving none, one JO-A synapse holds; JO-A giving none misses (above 0)", R((x) => { x.joaGf = 1; x.jobGf = 0; }).ESCAPE === true && R((x) => { x.joaGf = 0; x.jobGf = 0; }).ESCAPE === false);
ok("ESCAPE: no JO-A cell, or no JO-B cell, misses", R((x) => { x.cells.joA = 0; x.joaGf = 1; x.jobGf = 0; }).ESCAPE === false && R((x) => { x.cells.joB = 0; x.jobGf = 0; }).ESCAPE === false);
ok("B-SPLIT holds when the relay's equals the GF's, misses one under, and misses at none against none", R((x) => { x.jobRelay = 300; })["B-SPLIT"] === true && R((x) => { x.jobRelay = 299; })["B-SPLIT"] === false
    && R((x) => { x.jobRelay = 0; x.jobGf = 0; })["B-SPLIT"] === false && R((x) => { x.jobRelay = 1; x.jobGf = 0; x.joaRelay = 0; })["B-SPLIT"] === true);
ok("IPSI holds at 95% on a side (19 of 20, 95 of 100) and misses under it (18 of 19)", R((x) => { x.ipsi.L = { own: 19, cross: 1 }; }).IPSI === true && R((x) => { x.ipsi.R = { own: 95, cross: 5 }; }).IPSI === true
    && R((x) => { x.ipsi.L = { own: 18, cross: 1 }; }).IPSI === false);
ok("IPSI needs both sides: either side under 95%, or a side with none, misses", R((x) => { x.ipsi.R = { own: 18, cross: 1 }; }).IPSI === false && R((x) => { x.ipsi.L = { own: 0, cross: 0 }; }).IPSI === false
    && R((x) => { x.ipsi.R = { own: 0, cross: 0 }; }).IPSI === false);
ok("A-SPLIT comes at 10 to 1 (50 against 5), not under (49), and at none against none (as registered, no 'above 0')", R((x) => { x.joaGf = 50; })["A-SPLIT"] === true && R((x) => { x.joaGf = 49; })["A-SPLIT"] === false
    && R((x) => { x.joaGf = 0; x.joaRelay = 0; })["A-SPLIT"] === true);
ok("NO-FEEDBACK comes at 5, not at 6; NO-AB at 5 in all, not at 6", R((x) => { x.feedback = 5; })["NO-FEEDBACK"] === true && R((x) => { x.feedback = 6; })["NO-FEEDBACK"] === false
    && R((x) => { x.ab = { aOntoB: 2, bOntoA: 3, sum: 5 }; })["NO-AB"] === true && R((x) => { x.ab = { aOntoB: 3, bOntoA: 3, sum: 6 }; })["NO-AB"] === false);
ok("GF-IPSI comes at 95% for both (19 of 20), not under on either (18 of 19), not for a GF with no side or none", R((x) => { x.gfIpsi[0].own = 19; x.gfIpsi[0].cross = 1; })["GF-IPSI"] === true
    && R((x) => { x.gfIpsi[1].own = 18; x.gfIpsi[1].cross = 1; })["GF-IPSI"] === false && R((x) => { x.gfIpsi[0] = { bodyId: GF_R, side: null, own: null, cross: null }; })["GF-IPSI"] === false
    && R((x) => { x.gfIpsi[1].own = 0; x.gfIpsi[1].cross = 0; })["GF-IPSI"] === false && R((x) => { x.gfIpsi = []; })["GF-IPSI"] === false);
ok("A1 comes at 50% (10 of 20), not under (9 of 19), not with no input", R((x) => { x.a1 = { joa: 10, job: 10 }; }).A1 === true && R((x) => { x.a1 = { joa: 9, job: 10 }; }).A1 === false
    && R((x) => { x.a1 = { joa: 0, job: 0 }; }).A1 === false);
ok("ZHOU comes at 10 and 10, not at 9 on either", R((x) => { x.zhou = { relayVpn1: 10, vpn1Pc1: 10 }; }).ZHOU === true && R((x) => { x.zhou = { relayVpn1: 9, vpn1Pc1: 10 }; }).ZHOU === false
    && R((x) => { x.zhou = { relayVpn1: 10, vpn1Pc1: 9 }; }).ZHOU === false);
ok("each row reads only its own numbers: breaking one row leaves the nine others", ["RELAY", "ESCAPE", "B-SPLIT", "IPSI", "NO-FEEDBACK", "ZHOU"].every((k) => {
    const brk = { RELAY: (x) => { x.joaRelay = 400; x.jobRelay = 2000; x.joaGf = 6000; }, ESCAPE: (x) => { x.joaGf = 60; }, "B-SPLIT": (x) => { x.jobGf = 900; x.joaGf = 2000; }, IPSI: (x) => { x.ipsi.L.cross = 50; },
        "NO-FEEDBACK": (x) => { x.feedback = 9; }, ZHOU: (x) => { x.zhou.vpn1Pc1 = 0; } }[k];
    const r = R(brk); return Object.entries(r).every(([j, v]) => v === (j !== k));
}));

sec("6. The verdict and the Brier score");
const miss = (k) => ({ ...ALL, [k]: false });
ok("FETCH missed: NOT WEIGHED, whatever the rows", Ear.verdictOf(false, ALL) === "NOT WEIGHED" && Ear.verdictOf(false, miss("RELAY")) === "NOT WEIGHED" && Ear.verdictOf(false, null) === "NOT WEIGHED");
ok("FETCH held and the four weighed rows: SUPPORTED", Ear.verdictOf(true, ALL) === "SUPPORTED");
ok("FETCH held and any one of the four missing: NOT SUPPORTED", REG.weighed.every((k) => Ear.verdictOf(true, miss(k)) === "NOT SUPPORTED") && Ear.verdictOf(true, null) === "NOT SUPPORTED");
ok("the predicted rows do not enter the verdict", Ear.verdictOf(true, Object.fromEntries(Object.keys(ALL).map((k) => [k, REG.weighed.includes(k)]))) === "SUPPORTED");
const bNo = Ear.brierOf(false, null, "NOT WEIGHED");
ok("the Brier score when FETCH missed: none (21.9: FETCH is not forecast, and nothing else is weighed)", bNo.n === 0 && eq(bNo.terms, []) && bNo.score === null);
const order = [...REG.weighed, ...REG.predicted, "SUPPORTED"], hand = (o) => order.reduce((s, k) => s + (FORECASTS[k] - o[k]) ** 2, 0) / 11;
const bAll = Ear.brierOf(true, ALL, "SUPPORTED"), oAll = Object.fromEntries(order.map((k) => [k, 1]));
ok("the Brier score when FETCH held (21.9): the ten rows in 21.3's order and SUPPORTED, 11 terms, FETCH not among them (all came: 1.3594 / 11)", bAll.n === 11 && eq(bAll.terms.map((t) => t.row), order)
    && bAll.terms.every((t) => t.p === FORECASTS[t.row] && t.o === 1) && Math.abs(bAll.score - hand(oAll)) < 1e-12 && Math.abs(bAll.score - 1.3594 / 11) < 1e-12, bAll.score.toFixed(6));
const mixed = { ...ALL, RELAY: false, ZHOU: false }, bMix = Ear.brierOf(true, mixed, Ear.verdictOf(true, mixed)), oMix = { ...oAll, RELAY: 0, ZHOU: 0, SUPPORTED: 0 };
ok("... with RELAY and ZHOU missing: their terms and SUPPORTED's are 0", eq(bMix.terms.map((t) => t.o), order.map((k) => oMix[k])) && Math.abs(bMix.score - hand(oMix)) < 1e-12);

sec("7. canonicalCircuit and sha256");
const tA = JSON.stringify({ a: 1, fetchedAt: "x", b: [1, 2] }), tB = JSON.stringify({ a: 1, fetchedAt: "y", b: [1, 2] }), tC = JSON.stringify({ a: 1, fetchedAt: "x", b: [1, 3] });
ok("canonicalCircuit drops fetchedAt only, the rest as it was", Ear.canonicalCircuit(tA) === '{"a":1,"b":[1,2]}' && Ear.canonicalCircuit(tA) === Ear.canonicalCircuit(tB) && Ear.canonicalCircuit(tA) !== Ear.canonicalCircuit(tC));
ok("sha256 is SHA-256 of the text", Ear.sha256("abc") === "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");

sec("8. FETCH (integrity): fetchCheck on the made-up world, and each check missing alone");
// inputs({ world, circuit, record, gf }): the made-up world's circuit, record and giant-fiber file; the circuit changed first (the record's canonical follows it), then the record and the file
function inputs({ world = null, circuit = null, record = null, gf = null } = {}) {
    const w = world ? world() : makeWorld(), c = circuitOf(w); if (circuit) circuit(c);
    const text = JSON.stringify(c), r = recordOf(text); if (record) record(r);
    const g = gfSignsOf(w); if (gf) gf(g);
    return { circuitText: text, record: r, gfSigns: g };
}
const CHECKS = ["the circuit's annotations table is PROVENANCE.md's", "the circuit's weights table is PROVENANCE.md's, all its rows read", "the circuit's neurotransmitters table is PROVENANCE.md's",
    "the fetch hashed the same three tables", "the record is stage 12a's fetch", "the extract ran twice and gave the same circuit but for fetchedAt", "the committed circuit is that circuit",
    "its cells are 21.2's: the types beginning JO- or pC1_, and the ten types", "every named type has a cell", "JO-A, JO-B and the song relay have 50, 88 and 24 cells (21.1; 21.9)",
    "giant-fiber-input-signs.json was made from the same three tables", "the two DNp01s are giant-fiber-input-signs.json's",
    "each JO type's synapses onto each DNp01 are giant-fiber-input-signs.json's (a type absent there gives none)", "every JO type there is in the circuit"];
const F0 = Ear.fetchCheck(inputs());
ok("the made-up world's fetch: the fourteen checks, in order, all held", F0.held === true && eq(F0.checks.map((c) => c.name), CHECKS) && F0.checks.every((c) => c.held), F0.checks.filter((c) => !c.held).map((c) => c.name).join(" | "));
const missedOf = (spec) => { const r = Ear.fetchCheck(inputs(spec)); return { held: r.held, missed: r.checks.filter((c) => !c.held).map((c) => c.name) }; };
const only = (spec, ...names) => { const r = missedOf(spec); return r.held === false && eq(r.missed, names); };
const bad64 = "0".repeat(64), drop = (w, pred) => () => { const x = makeWorld(); x.cells = x.cells.filter((c) => !pred(c)); return x; };
const PERTURB = [
    ["the circuit's annotations table another file's (its sha256)", { circuit: (c) => { c.sources.annotations.sha256 = bad64; } }, [CHECKS[0]]],
    ["... or another name", { circuit: (c) => { c.sources.annotations.file = "body-annotations.feather"; } }, [CHECKS[0]]],
    ["the circuit's weights table with a row short", { circuit: (c) => { c.sources.weights.rows = TABLES.weights.rows - 1; } }, [CHECKS[1]]],
    ["... or another file's sha256", { circuit: (c) => { c.sources.weights.sha256 = bad64; } }, [CHECKS[1]]],
    ["the circuit's transmitter table another file's", { circuit: (c) => { c.sources.neurotransmitters.sha256 = bad64; } }, [CHECKS[2]]],
    ["... or not there", { circuit: (c) => { delete c.sources.neurotransmitters; } }, [CHECKS[2]]],
    ["the fetch hashed another weights table", { record: (r) => { r.tables.weights.sha256 = bad64; } }, [CHECKS[3]]],
    ["... no transmitter table", { record: (r) => { delete r.tables.neurotransmitters; } }, [CHECKS[3]]],
    ["... an annotations table of another name", { record: (r) => { r.tables.annotations.file = "x.feather"; } }, [CHECKS[3]]],
    ["the record stage 7's", { record: (r) => { r.round = "fly-day-stage7"; } }, [CHECKS[4]]],
    ["the record section 20's", { record: (r) => { r.section = 20; } }, [CHECKS[4]]],
    ["the second extract another circuit", { record: (r) => { r.extracts[1].canonical = bad64; } }, [CHECKS[5]]],
    ["one extract only", { record: (r) => { r.extracts.pop(); } }, [CHECKS[5], CHECKS[6]]],
    ["both extracts the same, but not the committed circuit", { record: (r) => { r.extracts[0].canonical = bad64; r.extracts[1].canonical = bad64; } }, [CHECKS[6]]],
    ["the circuit's prefixes in another order", { circuit: (c) => { c.prefixes = ["pC1_", "JO-"]; } }, [CHECKS[7]]],
    ["the circuit's types one short", { circuit: (c) => { c.types = TYPES.slice(0, 9); } }, [CHECKS[7]]],
    ["no AVLP762m cell", { world: drop(null, (c) => c.type === "AVLP762m") }, [CHECKS[8]]],
    ["no pC1_ cell", { world: drop(null, (c) => typeof c.type === "string" && c.type.startsWith("pC1_")) }, [CHECKS[8]]],
    ["no DNa02 cell", { world: drop(null, (c) => c.type === "DNa02") }, [CHECKS[8]]],
    ["49 JO-A cells (one retyped JO-CA1)", { world: () => makeWorld(null, { retype: [[700010, "JO-CA1"]] }) }, [CHECKS[9]]],
    ["89 JO-B cells", { world: () => makeWorld(null, { joBExtra: 1 }) }, [CHECKS[9]]],
    ["51 JO-A cells", { world: () => makeWorld(null, { joAExtra: 1 }) }, [CHECKS[9]]],
    ["23 relay cells (one retyped SAD051_c)", { world: () => { const w = makeWorld(); w.cells.find((c) => c.type === "SAD051_b").type = "SAD051_c"; return w; } }, [CHECKS[9]]],
    ["the giant-fiber file made from another weights table", { gf: (g) => { g.tables.weights.sha256 = bad64; } }, [CHECKS[10]]],
    ["... with no transmitter table", { gf: (g) => { delete g.tables.neurotransmitters; } }, [CHECKS[10]]],
    ["the file's GFs another pair", { gf: (g) => { g.giantFibers[0].bodyId = 10002; } }, [CHECKS[11]]],
    ["the file with one GF", { gf: (g) => { g.giantFibers.pop(); } }, [CHECKS[11], CHECKS[12]]],
    ["a JO type's synapses onto one GF one more there", { gf: (g) => { g.Q3.types.find((t) => t.type === "JO-A1").perGiantFiber[GF_R] += 1; } }, [CHECKS[12]]],
    ["a JO type's two GFs swapped there (the same sum)", { gf: (g) => { const t = g.Q3.types.find((x) => x.type === "JO-A2"), a = t.perGiantFiber[GF_R]; t.perGiantFiber[GF_R] = t.perGiantFiber[GF_L]; t.perGiantFiber[GF_L] = a; } }, [CHECKS[12]]],
    ["a JO type with GF synapses absent there", { gf: (g) => { g.Q3.types = g.Q3.types.filter((t) => t.type !== "JO-B3"); } }, [CHECKS[12]]],
    ["a JO type there that the circuit lacks", { gf: (g) => { g.Q3.types.push({ type: "JO-ZZ9", synapses: 1, perGiantFiber: { [GF_R]: 1, [GF_L]: 0 }, cells: 1 }); } }, [CHECKS[13]]],
    ["no Q3 there", { gf: (g) => { delete g.Q3; } }, ["each JO type's synapses onto each DNp01 are giant-fiber-input-signs.json's"]],
    ["the circuit and the file with one GF each", { world: drop(null, (c) => c.bodyId === GF_L), gf: (g) => { g.giantFibers = g.giantFibers.filter((x) => x.bodyId !== GF_L); } }, [CHECKS[11], CHECKS[12]]],
];
const badP = PERTURB.filter(([, spec, names]) => !only(spec, ...names)).map(([k, spec]) => `${k}: ${JSON.stringify(missedOf(spec).missed)}`);
ok(`each of ${PERTURB.length} changes makes FETCH miss, by the check it breaks and that one alone`, badP.length === 0, badP.join(" | ").slice(0, 600));
ok("the world's JO types with no GF synapse are absent from the file and hold (a type absent there gives none); a non-JO type there not in the circuit holds (JO, LC4, untyped)",
    !gfSignsOf(W0).Q3.types.some((t) => t.type === "JO-CA1" || t.type === "JO-unclear") && ["JO", "LC4", "(untyped)"].every((t) => gfSignsOf(W0).Q3.types.some((x) => x.type === t)) && F0.held);
const notJson = Ear.fetchCheck({ circuitText: "not json", record: recordOf("{}"), gfSigns: gfSignsOf(W0) }), noEdges = Ear.fetchCheck({ circuitText: '{"neurons":[]}', record: null, gfSigns: null });
ok("a circuit that is not one: FETCH misses on that alone", notJson.held === false && eq(notJson.checks.map((c) => c.name), ["the circuit is a circuit { neurons, edges }"]) && noEdges.held === false && noEdges.checks.length === 1);

sec("9. The reader's arithmetic (readStage12a) on made-up worlds: every verdict, and its lines");
const f3 = (x) => x.toFixed(3), pc = (x) => `${(100 * x).toFixed(1)}%`, ratio = (a, b) => (b > 0 ? `${(a / b).toFixed(1)} to 1` : a > 0 ? "with none against" : "none against none");
const sumW = (T, k, from) => { let s = 0; for (const [a, b, x] of T.links.values()) if (from(a) && k(b)) s += x; return s; };
const WORLDS = {
    base: null,
    "RELAY misses": (T) => { for (let k = 0; k < 10; k++) T.link(T.ids.joA[2 * k].id, T.ids.rOn("R")[k % 8].id, 30); },
    "ESCAPE misses": (T) => { const gf = new Set([T.ids.gfR, T.ids.gfL]); for (const a of T.ids.joA) for (const g of gf) T.unlink(a.id, g); T.link(T.ids.joA[0].id, T.ids.gfR, 1); },
    "B-SPLIT misses": (T) => {
        const A = new Set(T.ids.joA.map((x) => x.id)), Bs = new Set(T.ids.joB.map((x) => x.id)), rel = new Set(T.ids.relay.map((x) => x.id)), gf = new Set([T.ids.gfR, T.ids.gfL]);
        const jr = sumW(T, (b) => rel.has(b), (a) => Bs.has(a)), bg = sumW(T, (b) => gf.has(b), (a) => Bs.has(a)), need = jr - bg + 1; T.link(T.ids.joB[0].id, T.ids.gfR, need);
        const ag = sumW(T, (b) => gf.has(b), (a) => A.has(a)), want = Math.ceil((1.5 * (jr + 1) * 50) / 88); if (ag < want) T.link(T.ids.joA[0].id, T.ids.gfR, want - ag + 1);
    },
    "IPSI misses": (T) => { T.link(T.ids.joB[0].id, T.ids.rOn("L")[0].id, 30); },
    "five predicted rows do not come": (T) => { T.link(T.ids.relay[4].id, T.ids.joA[8].id, 3); T.link(T.ids.joB[10].id, T.ids.joA[11].id, 3); T.link(T.ids.joA[3].id, T.ids.gfR, 50); T.link(T.ids.joB[7].id, T.ids.a1R, 20); T.unlink(T.ids.v3, T.ids.p2); },
    // the edges: JO-A gives the relay nothing (RELAY's ratio against none), and the left JO-B gives the left relay nothing (that side's RELAY rule with none on either hand; the left relay has no input, so IPSI misses)
    "JO-A gives the song relay nothing, nor the left JO-B the left relay": (T) => {
        T.unlink(T.ids.joA[0].id, T.ids.rOn("R")[0].id); T.unlink(T.ids.joA[2].id, T.ids.rOn("R")[2].id);
        for (const b of T.ids.joB) if (b.side === "L") for (const r of T.ids.rOn("L")) T.unlink(b.id, r.id);
    },
    // the left JO-B gives its own side nothing, and the left JO-A only the relay (5): that side's ESCAPE and B-SPLIT rules with none on either hand; the left GF has no input, so GF-IPSI does not come
    "the left side's JO-B gives its own side nothing, its JO-A only the relay": (T) => {
        for (const b of T.ids.joB) if (b.side === "L") { for (const r of T.ids.rOn("L")) T.unlink(b.id, r.id); T.unlink(b.id, T.ids.gfL); }
        for (const a of T.ids.joA) if (a.side === "L") T.unlink(a.id, T.ids.gfL);
        T.link(T.ids.joA[1].id, T.ids.rOn("L")[0].id, 5);
    },
    // the right JO-A onto the right relay, 10 in all: that side is under RELAY's bound by its own cells (25 JO-A, 40 JO-B) while the pooled row holds
    "the right side's JO-A onto its relay near RELAY's bound": (T) => { T.link(T.ids.joA[4].id, T.ids.rOn("R")[3].id, 8); },
};
const readOf = (name) => { const w = makeWorld(WORLDS[name]); return { w, g: gRead(w), r: AGG.readStage12a({ circuitText: JSON.stringify(circuitOf(w)), record: recordOf(JSON.stringify(circuitOf(w))), gfSigns: gfSignsOf(w) }) }; };
const RD = Object.fromEntries(Object.keys(WORLDS).map((k) => [k, readOf(k)]));
const wantRows = { base: ALL, "RELAY misses": { ...ALL, RELAY: false, "A-SPLIT": false }, "ESCAPE misses": { ...ALL, ESCAPE: false, "A-SPLIT": false },
    "B-SPLIT misses": { ...ALL, "B-SPLIT": false }, "IPSI misses": { ...ALL, IPSI: false }, "five predicted rows do not come": { ...ALL, "NO-FEEDBACK": false, "NO-AB": false, "GF-IPSI": false, A1: false, ZHOU: false },
    "JO-A gives the song relay nothing, nor the left JO-B the left relay": { ...ALL, IPSI: false }, "the left side's JO-B gives its own side nothing, its JO-A only the relay": { ...ALL, "GF-IPSI": false },
    "the right side's JO-A onto its relay near RELAY's bound": ALL };
const wantVerdict = { base: "SUPPORTED", "RELAY misses": "NOT SUPPORTED", "ESCAPE misses": "NOT SUPPORTED", "B-SPLIT misses": "NOT SUPPORTED", "IPSI misses": "NOT SUPPORTED", "five predicted rows do not come": "SUPPORTED",
    "JO-A gives the song relay nothing, nor the left JO-B the left relay": "NOT SUPPORTED", "the left side's JO-B gives its own side nothing, its JO-A only the relay": "SUPPORTED", "the right side's JO-A onto its relay near RELAY's bound": "SUPPORTED" };
const rdBad = Object.keys(WORLDS).filter((k) => !(eq(RD[k].r.rows, wantRows[k]) && eq(RD[k].g.rows, wantRows[k]) && RD[k].r.verdict === wantVerdict[k] && RD[k].r.fetch.held));
ok("nine made-up worlds read as the gate reads them: all hold (SUPPORTED); RELAY, ESCAPE, B-SPLIT or IPSI missing (NOT SUPPORTED); five predicted rows not coming (still SUPPORTED); three at the edges of the ratio and the side lines", rdBad.length === 0,
    rdBad.map((k) => `${k}: ${JSON.stringify(RD[k].r.rows)} ${RD[k].r.verdict}`).join(" | ").slice(0, 500));
const L0 = RD.base.r.lines, g = RD.base.g, line = (lines, start) => lines.find((l) => l.startsWith(start)) ?? null;
ok("the head: the reader, the section, the three files (default names); FETCH HOLDS and its fourteen held lines", L0[0] === `[flyDayStage12aAgg] stage 12a (section 21, as 21.9 amends it): the circuit, the record, ${FILES.gfSigns}`
    && L0[1] === "FETCH (integrity) HOLDS" && L0.slice(2, 16).every((l, i) => l.startsWith(`  held   ${CHECKS[i]}`)), L0.slice(0, 3).join(" | "));
ok("THE CELLS line: each group by side", line(L0, "THE CELLS") === "THE CELLS (a JO body's side is its rootSide, any other cell's its somaSide): JO-A 50 (L 20, R 25, none 5); JO-B 88 (L 40, R 40, none 8); "
    + "the other JO 7 (L 2, R 4, none 1); the song relay 24 (L 12, R 11, none 1); the GF 2 (L 1, R 1, none 0); AMMC-A1 2; vPN1 3; pC1 2; DNa02 2", line(L0, "THE CELLS"));
ok("RELAY's line: per cell, both rates, the ratio, the bound and Kim's", line(L0, "RELAY ") === `RELAY HOLDS: per cell, JO-B onto the song relay ${g.jr} / 88 = ${f3(g.jr / 88)} against JO-A's ${g.ar} / 50 = ${f3(g.ar / 50)}, `
    + `${ratio(g.jr / 88, g.ar / 50)} (bound: at least 10 to 1, and above 0; Kim 13.044 against 0.067, 195.7 to 1)`, line(L0, "RELAY "));
ok("ESCAPE's line", line(L0, "ESCAPE ") === `ESCAPE HOLDS: per cell, JO-A onto the GF ${g.ag} / 50 = ${f3(g.ag / 50)} against JO-B's ${g.bg} / 88 = ${f3(g.bg / 88)}, ${ratio(g.ag / 50, g.bg / 88)} `
    + "(bound: at least 1.5 to 1, and above 0; Kim 15.333 against 5.578, 2.75 to 1)", line(L0, "ESCAPE "));
ok("B-SPLIT's line", line(L0, "B-SPLIT ") === `B-SPLIT HOLDS: JO-B onto the song relay ${g.jr} against onto the GF ${g.bg} (bound: the relay's at least the GF's, and above 0; Kim 587 against 251)`);
const ipl = (x) => `${x.own} of ${x.own + x.cross} (${pc(x.own / (x.own + x.cross))})`;
ok("IPSI's line", line(L0, "IPSI ") === `IPSI HOLDS: the song relay's synapses from JO-A and JO-B cells with a side that come from its own side: left ${ipl(g.ipsi.L)}, right ${ipl(g.ipsi.R)} `
    + "(bound: at least 95.0% on both sides; a side with none misses)", line(L0, "IPSI "));
ok("the predicted rows' lines: CAME, their numbers and their predictions", line(L0, "A-SPLIT (predicted) CAME:") === `A-SPLIT (predicted) CAME: JO-A onto the GF ${g.ag} against onto the song relay 2 (predicted: the GF's at least 10 x the relay's; Kim 690 against 3)`
    && line(L0, "NO-FEEDBACK") === "NO-FEEDBACK (predicted) CAME: the song relay and the GF onto JO-A and JO-B 3 (predicted: at most 5; Kim none)"
    && line(L0, "NO-AB") === "NO-AB (predicted) CAME: JO-A onto JO-B 1, JO-B onto JO-A 2, 3 in all (predicted: at most 5; Kim none)"
    && line(L0, "GF-IPSI") === `GF-IPSI (predicted) CAME: the GF ${GF_R} (R) ${ipl(g.gfs[0])}; the GF ${GF_L} (L) ${ipl(g.gfs[1])} (predicted: at least 95.0% from its own side for both)`
    && line(L0, "A1 ") === "A1 (predicted) CAME: AMMC-A1's synapses from JO-A and JO-B that come from JO-A 9 of 13 (69.2%) (predicted: at least 50.0%, the input above 0)"
    && line(L0, "ZHOU") === "ZHOU (predicted) CAME: the song relay onto vPN1 12, vPN1 onto pC1 11 (predicted: at least 10 each)", line(L0, "GF-IPSI"));
const bl = (o) => `BRIER over 11 (the ten rows and SUPPORTED; FETCH is not forecast, 21.9): ${hand(o).toFixed(4)} (${order.map((k) => `${k} ${FORECASTS[k]} -> ${o[k]}`).join(", ")})`;
ok("the verdict and the Brier line", line(L0, "VERDICT") === "VERDICT: SUPPORTED" && line(L0, "BRIER") === bl(oAll), line(L0, "BRIER"));
const rep = (start) => line(L0, `  ${start}`);
const sideLine = (sd, G = g) => {
    const cnt = (k) => G.neurons.filter((c) => G.grp(c.type) === k && G.side(c) === sd).length, a = cnt("A"), b = cnt("B"), r = cnt("relay"), gf = cnt("gf");
    const ar = G.sum(G.is("A", sd), G.is("relay", sd)), br = G.sum(G.is("B", sd), G.is("relay", sd)), ag = G.sum(G.is("A", sd), G.is("gf", sd)), bg = G.sum(G.is("B", sd), G.is("gf", sd));
    const per = (x, k) => (k > 0 ? f3(x / k) : "none"), word = (h) => (h ? "would hold" : "would miss");
    return `  the ${sd === "L" ? "left" : "right"} side, its JO cells onto its own side's (JO-A ${a}, JO-B ${b}, the relay ${r}, the GF ${gf}): JO-B onto the relay ${br} (${per(br, b)} a cell), JO-A ${ar} (${per(ar, a)}); `
        + `JO-A onto the GF ${ag} (${per(ag, a)}), JO-B ${bg} (${per(bg, b)}); RELAY's rule ${word(a && b && br > 0 && br * a >= 10 * ar * b)}, ESCAPE's ${word(a && b && ag > 0 && ag * b >= 1.5 * bg * a)}, `
        + `B-SPLIT's ${word(br > 0 && br >= bg)} (reported)`;
};
const relCells = g.neurons.filter((c) => g.grp(c.type) === "relay"), relTypes = [...new Set(relCells.map((c) => c.type))].sort();
const byTypeLine = `  the song relay by type (cells, sides; JO-A and JO-B synapses onto it): ${relTypes.map((t) => { const cs = relCells.filter((c) => c.type === t), ids = new Set(cs.map((c) => c.bodyId));
    return `${t} ${cs.length} (L ${cs.filter((c) => g.side(c) === "L").length}, R ${cs.filter((c) => g.side(c) === "R").length}): JO-A ${g.sum(g.is("A"), (x) => ids.has(x))}, JO-B ${g.sum(g.is("B"), (x) => ids.has(x))}`; }).join("; ")}`;
const byCellLine = `  the song relay by cell (JO-B onto each; Kim 140, 119, 107, 84, 137 onto his five): ${relCells.map((c) => `${c.bodyId} (${g.side(c) ?? "-"}) ${g.sum(g.is("B"), (x) => x === c.bodyId)}`).join(", ")}`;
ok("REPORTED: each side's own numbers and the rules on that side, the relay by type and by cell, as the gate reckons them", rep("the left side") === sideLine("L") && rep("the right side") === sideLine("R")
    && rep("the song relay by type") === byTypeLine && rep("the song relay by cell") === byCellLine, rep("the left side"));
ok("REPORTED: each side's own numbers, Kim's form, the makers, the relay by type and by cell, the other JO, onto DNa02, the transmitters, the circuit", line(L0, "REPORTED:") === "REPORTED:"
    && !!rep("the left side, its JO cells onto its own side's (JO-A 20, JO-B 40, the relay 12, the GF 1)") && !!rep("the right side, its JO cells onto its own side's (JO-A 25, JO-B 40, the relay 11, the GF 1)")
    && rep("Kim's form") === `  Kim's form, the input shares: JO-B's share of the song relay's JO-A + JO-B input ${pc(g.jr / (g.jr + g.ar))} (Kim 99.5%); JO-A's share of the GF's ${pc(g.ag / (g.ag + g.bg))} (Kim 73.3%)`
    && rep("the cells that make each connection") === `  the cells that make each connection: JO-A onto the relay 2 of 50 (Kim 2 of 45), JO-B onto the relay 88 of 88 (Kim 21 of 45), JO-A onto the GF 50 of 50 (Kim 14), JO-B onto the GF ${RD.base.w.ids.joB.filter((b, i) => b.side !== null && i % 4 < 2).length} of 88 (Kim 24)`
    && !!rep("the song relay by type (cells, sides; JO-A and JO-B synapses onto it): CB1078 8 (L 4, R 4)") && !!rep("the song relay by cell (JO-B onto each; Kim 140, 119, 107, 84, 137 onto his five)")
    && rep("the other JO subgroups") === "  the other JO subgroups (3 types, 7 cells) onto the song relay 3 and the GF 4; by type, where any: JO-CA1 (3) 3 and 0, JO-EV2 (2) 0 and 4"
    && rep("onto DNa02") === "  onto DNa02 (2 cells): JO-A 1, JO-B 0, the other JO 0, the song relay 1, the GF 2, AMMC-A1 0, vPN1 0, pC1 0"
    && rep("the predicted transmitters") === "  the predicted transmitters (the release's consensus, cells by transmitter): JO-A: acetylcholine 50; JO-B: acetylcholine 87, none 1; the other JO: acetylcholine 7; pC1_10a: gaba 1; pC1_12b: acetylcholine 1; "
        + "CB1078: acetylcholine 8; CB1542: acetylcholine 2; SAD051_a: acetylcholine 7; SAD051_b: acetylcholine 7; DNp01: acetylcholine 2; AMMC-A1: acetylcholine 1, gaba 1; AVLP761m: acetylcholine 1; AVLP762m: acetylcholine 1; "
        + "AVLP763m: acetylcholine 1; DNa02: acetylcholine 2"
    && L0[L0.length - 1] === `  the circuit: 180 neurons, ${C0.edges.length} edges among them, of ${TABLES.weights.rows} rows read; fetched 2026-12-23T00:00:00.000000+00:00`, rep("the predicted transmitters"));
const weighedLinesOf = (G, w) => [`RELAY ${w.RELAY ? "HOLDS" : "MISSES"}: per cell, JO-B onto the song relay ${G.jr} / 88 = ${f3(G.jr / 88)} against JO-A's ${G.ar} / 50 = ${f3(G.ar / 50)}, `
    + `${ratio(G.jr / 88, G.ar / 50)} (bound: at least 10 to 1, and above 0; Kim 13.044 against 0.067, 195.7 to 1)`,
    `ESCAPE ${w.ESCAPE ? "HOLDS" : "MISSES"}: per cell, JO-A onto the GF ${G.ag} / 50 = ${f3(G.ag / 50)} against JO-B's ${G.bg} / 88 = ${f3(G.bg / 88)}, ${ratio(G.ag / 50, G.bg / 88)} `
    + "(bound: at least 1.5 to 1, and above 0; Kim 15.333 against 5.578, 2.75 to 1)",
    `B-SPLIT ${w["B-SPLIT"] ? "HOLDS" : "MISSES"}: JO-B onto the song relay ${G.jr} against onto the GF ${G.bg} (bound: the relay's at least the GF's, and above 0; Kim 587 against 251)`];
const wlBad = Object.keys(WORLDS).filter((k) => { const L = RD[k].r.lines, G = RD[k].g, w = weighedLinesOf(G, wantRows[k]);
    return !(line(L, "RELAY ") === w[0] && line(L, "ESCAPE ") === w[1] && line(L, "B-SPLIT ") === w[2] && line(L, "  the left side") === sideLine("L", G) && line(L, "  the right side") === sideLine("R", G)); });
ok("in every world, RELAY's, ESCAPE's and B-SPLIT's lines and each side's line are the gate's own reckoning", wlBad.length === 0, wlBad.join(" | ").slice(0, 300));
const EG = "JO-A gives the song relay nothing, nor the left JO-B the left relay", EH = "the left side's JO-B gives its own side nothing, its JO-A only the relay", EI = "the right side's JO-A onto its relay near RELAY's bound";
const gI = RD[EI].g, bI = gI.sum(gI.is("B", "R"), gI.is("relay", "R")), aI = gI.sum(gI.is("A", "R"), gI.is("relay", "R"));
const relG = line(RD[EG].r.lines, "RELAY "), leftG = line(RD[EG].r.lines, "  the left side"), leftH = line(RD[EH].r.lines, "  the left side"), rightI = line(RD[EI].r.lines, "  the right side");
ok("the edges are met: RELAY's ratio against none; a side with none from either group onto its relay, and onto its GF (its rules would miss); a side under RELAY's bound by its own cells while the pooled row holds",
    relG.includes("against JO-A's 0 / 50 = 0.000, with none against (bound") && leftG.includes("JO-B onto the relay 0 (0.000 a cell), JO-A 0 (0.000);") && leftG.includes("RELAY's rule would miss")
    && leftH.includes("JO-B onto the relay 0 (0.000 a cell), JO-A 5 (0.250); JO-A onto the GF 0 (0.000), JO-B 0 (0.000); RELAY's rule would miss, ESCAPE's would miss, B-SPLIT's would miss")
    && rightI.includes("RELAY's rule would miss") && line(RD[EI].r.lines, "RELAY ").startsWith("RELAY HOLDS") && aI === 10 && bI * 25 < 10 * aI * 40 && bI * 25 >= 10 * aI * 25, [relG, leftH, rightI, bI].join(" | ").slice(0, 500));
const lineWords = (k) => { const L = RD[k].r.lines; return [...REG.weighed.map((r) => line(L, `${r} `).split(":")[0]), ...REG.predicted.map((r) => line(L, `${r} (predicted)`).split(":")[0]), line(L, "VERDICT")]; };
const wantWords = (k) => [...REG.weighed.map((r) => `${r} ${wantRows[k][r] ? "HOLDS" : "MISSES"}`), ...REG.predicted.map((r) => `${r} (predicted) ${wantRows[k][r] ? "CAME" : "DID NOT COME"}`), `VERDICT: ${wantVerdict[k]}`];
const lwBad = Object.keys(WORLDS).filter((k) => !eq(lineWords(k), wantWords(k)));
ok("each world's lines say HOLDS or MISSES, CAME or DID NOT COME, and its verdict", lwBad.length === 0, lwBad.map((k) => `${k}: ${lineWords(k).join(", ")}`).join(" | ").slice(0, 500));
ok("the Brier line follows the rows: a world NOT SUPPORTED scores SUPPORTED's term at 0", line(RD["IPSI misses"].r.lines, "BRIER") === bl({ ...oAll, IPSI: 0, SUPPORTED: 0 })
    && line(RD["five predicted rows do not come"].r.lines, "BRIER") === bl({ ...oAll, "NO-FEEDBACK": 0, "NO-AB": 0, "GF-IPSI": 0, A1: 0, ZHOU: 0 }));
const fm = AGG.readStage12a(inputs({ world: () => makeWorld(null, { joBExtra: 1 }) })), fmL = fm.lines;
ok("FETCH missing: FETCH MISSES, the check that missed, NOT WEIGHED, no Brier score (21.9), and no row read", fm.verdict === "NOT WEIGHED" && fm.rows === null && fmL[1] === "FETCH (integrity) MISSES"
    && fmL.some((l) => l.startsWith(`  MISSED ${CHECKS[9]} (50, 89, 24)`)) && fmL[fmL.length - 2] === "VERDICT: NOT WEIGHED (FETCH missed)"
    && fmL[fmL.length - 1] === "BRIER: none (FETCH missed: nothing is weighed, and FETCH is not forecast, 21.9)" && !fmL.some((l) => /^(RELAY|ESCAPE|IPSI|THE CELLS|REPORTED)/.test(l)), fmL.slice(-2).join(" | "));
ok("the reader names the files it was given", AGG.readStage12a({ ...inputs(), paths: { circuit: "c.json", record: "r.json", gfSigns: "g.json" } }).lines[0] === "[flyDayStage12aAgg] stage 12a (section 21, as 21.9 amends it): c.json, r.json, g.json");

sec("10. The fetch's pure parts (tools/flyEarFetch.mjs)");
ok("its arguments: --tables, and --python (python3 by default); anything else refused", FE.argsOf(["--tables", "/x"]).ok && FE.argsOf(["--tables", "/x"]).tables === "/x" && FE.argsOf(["--tables", "/x"]).python === "python3"
    && FE.argsOf(["--tables", "/x", "--python", "py"]).python === "py" && !FE.argsOf([]).ok && !FE.argsOf(["--tables"]).ok && !FE.argsOf(["--tables", "--python"]).ok && !FE.argsOf(["--tables", "/x", "--python", "--x"]).ok
    && !FE.argsOf(["--tables", "/x", "--download"]).ok && !FE.argsOf(["--python", "py"]).ok);
const tabs = Object.fromEntries(TNAMES.map((k) => [k, { sha256: TABLES[k].sha256 }]));
ok("tablesHeld: all three tables PROVENANCE.md's, none missing", FE.tablesHeld(tabs) && TNAMES.every((k) => !FE.tablesHeld({ ...tabs, [k]: { sha256: bad64 } }) && !FE.tablesHeld({ ...tabs, [k]: undefined })) && !FE.tablesHeld(null) && !FE.tablesHeld({}));
ok("the extract's command: python -I, the three tables, the prefixes and the types, the name, the out", eq(FE.extractCommand("python3", "/t", "/t/out.json"), ["python3", ["-I", "tools/maleCnsEarExtract.py",
    "--annotations", path.join("/t", TABLES.annotations.file), "--weights", path.join("/t", TABLES.weights.file), "--neurotransmitters", path.join("/t", TABLES.neurotransmitters.file), "--prefixes", "JO-,pC1_", "--types", TYPES.join(","), "--name", E.name, "--out", "/t/out.json"]]));
const big = path.join(TMP, "big.bin"); fs.writeFileSync(big, Buffer.from(Array.from({ length: (5 << 19) + 77 }, (_, i) => (i * 7919) & 255)));
ok("fileSha: SHA-256 of a file read a megabyte at a time (2.5 MiB here)", FE.fileSha(big) === shaFile(big));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Sections 11 and 12: python3 -I with pyarrow, on made-up Feather tables
const py = spawnSync("python3", ["-I", "-c", "import pyarrow, pyarrow.feather, pyarrow.ipc, pyarrow.compute"], { encoding: "utf8" });
if (py.status !== 0) {
    skipped += 2; console.log("\n11. and 12.\n  SKIP  python3 has no pyarrow here: tools/maleCnsEarExtract.py and the end-to-end run are not checked by this run");
    finish();
}

sec("11. tools/maleCnsEarExtract.py (python3 -I) on made-up Feather tables");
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
const annCols = (w, dupe = false) => { const cs = dupe ? [...w.cells, w.cells[3]] : w.cells; return { superclass: cs.map(() => "sensory"), type: cs.map((c) => c.type), statusLabel: cs.map((c) => c.statusLabel),
    bodyId: cs.map((c) => c.bodyId), rootSide: cs.map((c) => c.rootSide), instance: cs.map((c) => c.instance), flywireType: cs.map((c) => (c.type ? `fw_${c.type}` : null)), somaSide: cs.map((c) => c.somaSide) }; };
const ntCols = (w) => { const cs = w.cells.filter((c) => !c.ntMissing); return { predicted_nt: [...cs.map(() => "dopamine"), "dopamine"], body: [...cs.map((c) => c.bodyId), 999999], consensus_nt: [...cs.map((c) => c.nt), "gaba"],
    celltype_predicted_nt_confidence: [...cs.map((c) => c.ntConfidence), 0.5] }; };
const wCols = (w) => { const es = [...w.edges].reverse(); const ty = new Map(w.cells.map((c) => [c.bodyId, c.type])); return { weight: es.map((e) => e[2]), type_pre: es.map((e) => ty.get(e[0]) ?? null),
    body_post: es.map((e) => e[1]), body_pre: es.map((e) => e[0]), type_post: es.map((e) => ty.get(e[1]) ?? null) }; };
const writeTables = (w, dir, extra = []) => {
    const spec = { types: { bodyId: "int64", body: "int64", body_pre: "int64", body_post: "int64", weight: "int32", celltype_predicted_nt_confidence: "float64" },
        tables: [{ file: TABLES.annotations.file, columns: annCols(w) }, { file: TABLES.neurotransmitters.file, columns: ntCols(w) }, { file: TABLES.weights.file, columns: wCols(w), chunk: 7 }, ...extra] };
    const sp = path.join(SCR, `spec-${path.basename(dir)}.json`); fs.writeFileSync(sp, JSON.stringify(spec));
    const r = spawnSync("python3", ["-I", path.join(SCR, "mk.py"), sp, dir], { encoding: "utf8" }); if (r.status !== 0) throw new Error(`mk.py: ${r.stderr}`);
};
const Wt = RD.base.w;
writeTables(Wt, TAB, [{ file: "annotations-dupe.feather", columns: annCols(Wt, true) }]);
const ext = (args) => spawnSync("python3", ["-I", path.join(ENG, "tools", "maleCnsEarExtract.py"), ...args], { encoding: "utf8", timeout: 120000 });
const tp = (k) => path.join(TAB, TABLES[k].file), stdArgs = (out, over = {}) => ["--annotations", over.annotations ?? tp("annotations"), "--weights", tp("weights"), "--neurotransmitters", tp("neurotransmitters"),
    "--prefixes", over.prefixes ?? "JO-,pC1_", "--types", over.types ?? TYPES.join(","), "--name", "made up", "--out", out];
const x1 = path.join(TMP, "x1.json"), r1 = ext(stdArgs(x1)), X1 = r1.status === 0 ? JSON.parse(fs.readFileSync(x1, "utf8")) : null, want = circuitOf(Wt);
ok("the extract runs (exit 0) and writes a circuit", r1.status === 0 && !!X1, (r1.stdout + r1.stderr).replace(/\n/g, " | ").slice(-300));
ok("its cells are the made-up world's 180 the fetch takes, by selector, type and bodyId, with every field (rootSide, statusLabel, the transmitter and its confidence to 3 places; none where the table has none)",
    !!X1 && eq(X1.neurons, want.neurons) && X1.neuronCount === 180, X1 ? JSON.stringify(X1.neurons.find((x, i) => !eq(x, want.neurons[i])) ?? null).slice(0, 300) : "");
ok("its edges are every connection among them, sorted, across the weights' record batches; none with a cell it does not take", !!X1 && eq(X1.edges, want.edges) && X1.edgeCount === want.edges.length
    && !X1.edges.some((e) => e[2] === 4321));
ok("its sources: the three tables' names and sha256, all the weights' rows read", !!X1 && eq(X1.sources, { annotations: { file: TABLES.annotations.file, sha256: shaFile(tp("annotations")) },
    weights: { file: TABLES.weights.file, sha256: shaFile(tp("weights")), rows: Wt.edges.length }, neurotransmitters: { file: TABLES.neurotransmitters.file, sha256: shaFile(tp("neurotransmitters")) } }));
ok("its head: the dataset, the server, the time it ran, the name, the prefixes and the types", !!X1 && X1.dataset === "male-cns:v1.0" && X1.server === TABLES.url && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d/.test(X1.fetchedAt)
    && X1.name === "made up" && eq(X1.prefixes, PREFIXES) && eq(X1.types, TYPES) && eq(Object.keys(X1), ["dataset", "server", "fetchedAt", "license", "citation", "name", "prefixes", "types", "sources", "neuronCount", "edgeCount", "neurons", "edges"]));
const byS = [145, 2, 8, 2, 7, 7, 2, 2, 1, 1, 1, 2];   // by selector: JO-, pC1_, then the ten types (the relay's four: 8, 2, 7 and 7, 21.9)
ok("it prints its cells by selector, its edges and rows, and no weight", r1.stdout.trim().replace(/\\/g, "/") === `[maleCnsEarExtract] ${x1.replace(/\\/g, "/")}: 180 neurons (${[...PREFIXES, ...TYPES].map((s, i) => `${s} ${byS[i]}`).join(", ")}), ${want.edges.length} edges among them, of ${Wt.edges.length} rows read`
    && !r1.stdout.includes("4321"), r1.stdout.trim().slice(0, 300));
const x2 = path.join(TMP, "x2.json"), r2 = ext(stdArgs(x2));
ok("run twice it gives the same circuit but for fetchedAt", r2.status === 0 && Ear.canonicalCircuit(fs.readFileSync(x1, "utf8")) === Ear.canonicalCircuit(fs.readFileSync(x2, "utf8")));
const stops = [
    ["a type with no cell", () => ext(stdArgs(path.join(TMP, "s1.json"), { types: "CB1078,CB9999" })), /STOP: no cell in the annotations for CB9999$/m, "s1"],
    ["a prefix with no cell", () => ext(stdArgs(path.join(TMP, "s2.json"), { prefixes: "JO-,ZZ-" })), /STOP: no cell in the annotations for ZZ-$/m, "s2"],
    ["no selector", () => ext(stdArgs(path.join(TMP, "s3.json"), { prefixes: "", types: "" })), /STOP: give --prefixes and\/or --types/, "s3"],
    ["a body twice in the annotations", () => ext(stdArgs(path.join(TMP, "s4.json"), { annotations: path.join(TAB, "annotations-dupe.feather") })), /STOP: a body is in the annotations twice/, "s4"]];
const sMiss = stops.filter(([, f, re, out]) => { const r = f(); return !(r.status === 2 && re.test(r.stdout) && !fs.existsSync(path.join(TMP, `${out}.json`))); }).map(([k]) => k);
ok("it stops (exit 2, writing nothing) on a type or a prefix with no cell, no selector, a body twice", sMiss.length === 0, sMiss.join(", "));
const onlyT = path.join(TMP, "x3.json"), r3 = ext(stdArgs(onlyT, { prefixes: "", types: "DNp01,CB1542" })), X3 = r3.status === 0 ? JSON.parse(fs.readFileSync(onlyT, "utf8")) : null;
ok("types alone: exactly those types (not CB10780 for CB1078's like), in the order given, and their one edge set", !!X3 && eq(X3.neurons.map((x) => x.type), ["DNp01", "DNp01", "CB1542", "CB1542"]) && eq(X3.prefixes, [])
    && X3.edges.every((e) => [GF_R, GF_L, ...X3.neurons.map((x) => x.bodyId)].includes(e[0])));

sec("12. End to end, as copies in a temporary directory: the fetch (EAR's sha256 set to the made-up tables') and the reader");
const mkE2e = (name, patch) => {
    const root = path.join(TMP, name); for (const d of ["brain", "tools", "vendor/male-cns", "tables"]) fs.mkdirSync(path.join(root, d), { recursive: true });
    let ear = read("brain/flyEar.mjs"), applied = 0;
    if (patch) for (const [from, to] of patch) { applied += ear.split(from).length - 1 === 1 ? 1 : 0; ear = ear.replace(from, () => to); }
    fs.writeFileSync(path.join(root, "brain/flyEar.mjs"), ear);
    for (const f of ["tools/flyEarFetch.mjs", "tools/maleCnsEarExtract.py", "tools/flyDayStage12aAgg.mjs"]) fs.copyFileSync(path.join(ENG, f), path.join(root, f));
    for (const k of TNAMES) fs.copyFileSync(tp(k), path.join(root, "tables", TABLES[k].file));
    return { root, applied };
};
const MADE = Object.fromEntries(TNAMES.map((k) => [k, { file: TABLES[k].file, sha256: shaFile(tp(k)), ...(k === "weights" ? { rows: Wt.edges.length } : {}) }]));
const PATCH = [...TNAMES.map((k) => [`sha256: "${TABLES[k].sha256}"`, `sha256: "${MADE[k].sha256}"`]), [`rows: ${TABLES.weights.rows} }`, `rows: ${Wt.edges.length} }`]];
const e2e = mkE2e("e2e", PATCH);
fs.writeFileSync(path.join(e2e.root, FILES.gfSigns), JSON.stringify(gfSignsOf(Wt, MADE)));
ok("the copy's EAR takes the made-up tables' sha256 and rows (each change applied once)", e2e.applied === 4);
const node = (root, rel, args) => spawnSync(process.execPath, [path.join(root, rel), ...args], { encoding: "utf8", timeout: 300000 });
const fr = node(e2e.root, "tools/flyEarFetch.mjs", ["--tables", path.join(e2e.root, "tables")]);
const cPath = path.join(e2e.root, FILES.circuit), rPath = path.join(e2e.root, FILES.fetch), rec = fr.status === 0 && fs.existsSync(rPath) ? JSON.parse(fs.readFileSync(rPath, "utf8")) : null;
ok("the fetch's copy runs: the three tables PROVENANCE.md's (the copy's), the extract twice, the circuit and the record written", fr.status === 0 && fs.existsSync(cPath) && !!rec
    && fr.stdout.includes("the two extracts are the same but for fetchedAt") && TNAMES.every((k) => fr.stdout.includes(`[flyEarFetch] ${TABLES[k].file}: ${fs.statSync(tp(k)).size} bytes, sha256 ${MADE[k].sha256} -- PROVENANCE.md's`)),
    (fr.stdout + fr.stderr).replace(/\n/g, " | ").slice(-400));
const ex1 = path.join(e2e.root, "tables", "extract-1.json");
ok("the circuit is the first extract, byte for byte; the record holds the tables, both extracts, the circuit's sha256, the command and the versions", !!rec && fs.readFileSync(cPath, "utf8") === fs.readFileSync(ex1, "utf8")
    && rec.round === "fly-day-stage12a" && rec.section === 21 && eq(rec.tables, Object.fromEntries(TNAMES.map((k) => [k, { file: TABLES[k].file, bytes: fs.statSync(tp(k)).size, sha256: MADE[k].sha256 }])))
    && rec.url === TABLES.url && rec.extracts.length === 2 && rec.extracts[0].canonical === rec.extracts[1].canonical && rec.extracts[0].canonical === shaText(Ear.canonicalCircuit(fs.readFileSync(cPath, "utf8")))
    && rec.extracts[0].sha256 === shaFile(ex1) && rec.extracts.every((x) => x.printed.startsWith("[maleCnsEarExtract] ") && x.printed.includes(" 180 neurons ") && x.seconds >= 0)
    && rec.circuit.path === FILES.circuit && rec.circuit.sha256 === shaFile(cPath) && rec.command === ["python", ...FE.extractCommand("python", "<tables>", "<out>")[1]].join(" ")
    && /^Python 3\./.test(rec.python) && /^\d+\.\d+/.test(rec.pyarrow) && typeof rec.when === "string", rec ? JSON.stringify(rec).slice(0, 300) : "");
const ar = node(e2e.root, "tools/flyDayStage12aAgg.mjs", [cPath, rPath]), AL = ar.stdout.trim().split("\n");
ok("the reader's copy reads them (and the copy's giant-fiber file): FETCH HOLDS, SUPPORTED, the Brier over 11", ar.status === 0 && AL[1] === "FETCH (integrity) HOLDS" && AL.includes("VERDICT: SUPPORTED")
    && AL.some((l) => l.startsWith("BRIER over 11 (the ten rows and SUPPORTED; FETCH is not forecast, 21.9): ")) && AL[0] === `[flyDayStage12aAgg] stage 12a (section 21, as 21.9 amends it): ${cPath}, ${rPath}, ${FILES.gfSigns}`, (ar.stdout + ar.stderr).replace(/\n/g, " | ").slice(-300));
const from = (L) => L.slice(L.findIndex((l) => l.startsWith("THE CELLS")), -1);
ok("its lines from THE CELLS on are those of the circuit the gate built (the python's circuit reads as the gate's)", eq(from(AL), from(L0)) && from(L0).length > 20, `${from(AL).length} and ${from(L0).length}`);
const u1 = node(e2e.root, "tools/flyDayStage12aAgg.mjs", []), u2 = node(e2e.root, "tools/flyDayStage12aAgg.mjs", [cPath, rPath, "x"]), u3 = node(e2e.root, "tools/flyEarFetch.mjs", []);
ok("the reader without its two files, or with three, and the fetch without --tables: usage, exit 2", u1.status === 2 && /usage/.test(u1.stderr) && u2.status === 2 && u3.status === 2 && /usage/.test(u3.stderr));
const bad = mkE2e("e2e-bad", null), br = node(bad.root, "tools/flyEarFetch.mjs", ["--tables", path.join(bad.root, "tables")]);
ok("the fetch's copy with the real sha256 refuses the made-up tables: exit 1, nothing written, no extract run", br.status === 1 && /a table is not PROVENANCE\.md's: nothing is written/.test(br.stderr)
    && !fs.existsSync(path.join(bad.root, FILES.circuit)) && !fs.existsSync(path.join(bad.root, FILES.fetch)) && !fs.existsSync(path.join(bad.root, "tables", "extract-1.json")), (br.stdout + br.stderr).replace(/\n/g, " | ").slice(-300));
const gone = mkE2e("e2e-gone", PATCH); fs.rmSync(path.join(gone.root, "tables", TABLES.neurotransmitters.file));
const gr = node(gone.root, "tools/flyEarFetch.mjs", ["--tables", path.join(gone.root, "tables")]);
ok("a table not there: exit 1, it says where to fetch it, nothing written", gr.status === 1 && gr.stderr.includes(`is not there: fetch it by hand from ${TABLES.url}${TABLES.neurotransmitters.file}`) && !fs.existsSync(path.join(gone.root, FILES.circuit)));
if (process.platform === "win32") console.log("  ----  not run on Windows: the two fetches with a made-up python, which is a script started by its first line"); else {
const fake = path.join(SCR, "fakepy.cjs");
fs.writeFileSync(fake, "#!/usr/bin/env node\nconst a = process.argv.slice(2), i = a.indexOf('--out');\nif (i < 0) process.exit(1);\nrequire('fs').writeFileSync(a[i + 1], JSON.stringify({ n: Math.random(), fetchedAt: 'x' }) + '\\n');\nconsole.log('fake');\n");
fs.chmodSync(fake, 0o755);
const diff = mkE2e("e2e-diff", PATCH), dr = node(diff.root, "tools/flyEarFetch.mjs", ["--tables", path.join(diff.root, "tables"), "--python", fake]);
ok("two extracts that differ: exit 1, nothing written", dr.status === 1 && /the two extracts differ \(beyond fetchedAt\): nothing is written/.test(dr.stderr) && !fs.existsSync(path.join(diff.root, FILES.circuit))
    && !fs.existsSync(path.join(diff.root, FILES.fetch)), (dr.stdout + dr.stderr).replace(/\n/g, " | ").slice(-300));
const failPy = path.join(SCR, "failpy.cjs"); fs.writeFileSync(failPy, "#!/usr/bin/env node\nconsole.log('[x] STOP: made up');\nprocess.exit(2);\n"); fs.chmodSync(failPy, 0o755);
const fl = mkE2e("e2e-fail", PATCH), flr = node(fl.root, "tools/flyEarFetch.mjs", ["--tables", path.join(fl.root, "tables"), "--python", failPy]);
ok("an extract that fails: exit 1, its output shown, nothing written", flr.status === 1 && /the extract \(run 1\) exited 2: \[x\] STOP: made up/.test(flr.stderr) && !fs.existsSync(path.join(fl.root, FILES.circuit)));
}

finish();
