// WebGLEngine/tools/ship/flyTaste-selfcheck.mjs -- UNNUMBERED. The PURE gate of stage 19, sugar, bitter and the proboscis on the male's wiring (brain/FLY_DAY_DEMO_WIP.md section 31): brain/flyTaste.mjs (TASTE against
// values written here and against the note's section 31; the name rule; the arms; the weight of a synapse; a trial against the plain stepper; the graph's form; the groups, the two-step sums and every row at its bound; the
// Brier score; FETCH and the run's checks, each missed by one spoiled thing), tools/maleCnsTasteExtract.py (python3 -I, on made-up tables), tools/flyTasteFetch.mjs and tools/flyTasteRun.mjs (whole, on the made-up
// animals) and the two readers, tools/flyDayStage19aAgg.mjs and tools/flyDayStage19bAgg.mjs.
// NOTHING HERE READS THE RELEASE'S TABLES, FLYWIRE'S, OR 19a's AND 19b's FILES. Both animals are made up in section 0: about 1,100 cells each, with every synapse count written here, and the sums worked here by hand. The only
// real things in it are 22 of FlyWire's neuron ids that brain/flywireData.mjs already holds (Shiu's sugar list and the two MN9s), given invented wiring, because the module looks those cells up by id.
// Sections 10 to 12 need python3 with numpy and pyarrow. Without them they are skipped, and the gate says so.
// SWEK_GATE_STOP_AT_RED=1 ends the gate at the first section that has failed: the sweep sets it, since a red gate is red whatever comes after.
// SABOTAGE LOG: tools/flyTasteSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false, skipped = 0;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("unhandledRejection", (e) => { console.log(`  FAIL  the gate ended in an unhandled rejection   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "flyTaste-gate-"));
const finish = () => {
    finished = true; fs.rmSync(TMP, { recursive: true, force: true });
    console.log(`\n${n - fails}/${n} checks pass${skipped ? ` (${skipped} sections skipped: see above)` : ""}`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0);
};
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => { if (fails && process.env.SWEK_GATE_STOP_AT_RED) { console.log("\nstopped at the first red section"); finish(); } console.log(`\n${s}`); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), near = (a, b) => typeof a === "number" && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
const threw = (f, re) => { try { f(); return false; } catch (e) { return re.test(String(e && e.message)); } };
const threwLater = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String(e && e.message)); } };
const clone = (x) => JSON.parse(JSON.stringify(x)), sum = (xs) => xs.reduce((a, x) => a + x, 0);
const shaText = (s) => createHash("sha256").update(s).digest("hex"), shaFile = (p) => createHash("sha256").update(fs.readFileSync(p)).digest("hex");

const T = await import("../../brain/flyTaste.mjs"), F = await import("../../brain/flywireData.mjs"), LIF = await import("../../brain/lifShiuWgsl.mjs");
const FT = await import("../flyTasteFetch.mjs"), RN = await import("../flyTasteRun.mjs"), RA = await import("../flyDayStage19aAgg.mjs"), RB = await import("../flyDayStage19bAgg.mjs");
const X = T.TASTE;

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// 0. Two made-up animals. HIS bodies: [bodyId, type, flywireType, somaSide, rootSide, superclass, transmitter, class, subclass, receptorType].
const S_TYPES = 510, sName = (t) => `S${String(t).padStart(3, "0")}`;
const HIS = [
    // sugar: 3 a side by the ROOT's side (the soma's is the other one, or none), one without a side; one named in each way the rule allows; 104 is a glutamate cell, 106 has no output
    [101, "LB3c", "LB3c", "R", "L", "cb_sensory", "acetylcholine", "gustatory", "sugar", "Gr64f"], [102, "lb 3-C", null, null, "L", "cb_sensory", "acetylcholine", "gustatory", "sugar", null],
    [103, null, "LB3c", null, "L", "cb_sensory", "acetylcholine", "gustatory", null, null], [104, "LB3c", "SomethingElse", "L", "R", "cb_sensory", "glutamate", "gustatory", "sugar", null],
    [105, "LB3_c", null, null, "R", "cb_sensory", "acetylcholine", null, null, null], [106, "LB3c", null, null, "R", "cb_sensory", null, null, null, null], [107, "LB3c", null, "L", null, "cb_sensory", "acetylcholine", null, null, null],
    // bitter: 3 a side
    [111, "LB1a", null, null, "L", "cb_sensory", "acetylcholine", "gustatory", "bitter", null], [112, "LB1b", null, null, "L", "cb_sensory", "serotonin", null, null, null], [113, "LB1c", "LB1c", null, "L", "cb_sensory", "acetylcholine", null, null, null],
    [114, "LB1d", null, null, "R", "cb_sensory", "acetylcholine", null, null, null], [115, "LB1a", null, null, "R", "cb_sensory", "acetylcholine", null, null, null], [116, "Other", "LB1c", null, "R", "cb_sensory", "acetylcholine", null, null, null],
    // the types only reported
    [121, "LB3a", null, null, "L", "cb_sensory", "acetylcholine", null, null, null], [122, "LB3a", null, null, "R", "cb_sensory", "acetylcholine", null, null, null], [123, "LB3b", null, null, "L", "cb_sensory", "acetylcholine", null, null, null],
    [125, "LB3d", null, null, "R", "cb_sensory", "acetylcholine", null, null, null], [126, "LB4b", null, null, "L", "cb_sensory", "acetylcholine", null, null, null], [127, "LB2c", null, null, null, "cb_sensory", "acetylcholine", null, null, null],
    [128, "LB1e", null, null, "L", "cb_sensory", "acetylcholine", null, null, null],
    // two taste cells that other cells synapse on: their side, in the scale over every class, is the root's too
    [124, "LB4a", null, null, "L", "cb_sensory", "acetylcholine", null, null, null], [138, "LB4a", null, null, "R", "cb_sensory", "acetylcholine", null, null, null],
    // a clash; three names that only look like one of the list's; two cells whose name is no help but whose label is
    [131, "LB3c", "LB1a", null, "L", "cb_sensory", "acetylcholine", null, null, null], [132, "LB3cx", null, null, "L", "cb_sensory", "acetylcholine", null, null, null], [133, "LB3", null, null, "R", "cb_sensory", "acetylcholine", null, null, null],
    [134, "xLB3c", null, null, "L", "cb_sensory", "acetylcholine", null, null, null], [129, "TPX", null, null, "L", "cb_sensory", "acetylcholine", "Gustatory", null, null],
    [130, "TPY", null, null, "R", "cb_sensory", "acetylcholine", null, "pharyngeal Taste", null],
    // named, but no body of his brain (no superclass; the cord's), or no motor neuron
    [135, "LB3c", null, null, "L", null, "acetylcholine", null, null, null], [136, "LB3c", null, null, "R", "vnc_sensory", "acetylcholine", null, null, null], [137, "MN9", null, "L", null, "cb_intrinsic", "acetylcholine", null, null, null],
    // the ends: MN9 by the SOMA's side (the root's is the other), one of them named both ways; the relay, one of them by its FlyWire name
    [141, "MN9", "CB0701", "R", "L", "cb_motor", "acetylcholine", null, null, null], [142, "CB0701", null, "L", null, "cb_motor", "acetylcholine", null, null, null],
    [151, "CB0553", null, "L", "R", "cb_intrinsic", "acetylcholine", null, null, null], [152, null, "CB 0553", "R", null, "cb_intrinsic", "acetylcholine", null, null, null],
    // the cells between: MidA excites, MidB (GABA) and MidC (glutamate) inhibit, 165 is a cord cell
    [161, "MidA", null, "L", null, "cb_intrinsic", "acetylcholine", null, null, null], [164, "MidA", null, "R", null, "cb_intrinsic", "acetylcholine", null, null, null],
    [162, "MidB", null, "L", null, "cb_intrinsic", "gaba", null, null, null], [166, "MidB", null, "R", null, "cb_intrinsic", "gaba", null, null, null], [163, "MidC", null, "L", null, "cb_intrinsic", "glutamate", null, null, null],
    [165, "Cord", null, "L", null, "vnc_intrinsic", "acetylcholine", null, null, null], [181, "SensX", null, "L", null, "cb_sensory", "acetylcholine", null, null, null], [182, "InhX", null, "L", null, "cb_intrinsic", "gaba", null, null, null],
    [171, null, null, null, null, "cb_intrinsic", null, null, null, null],                          // the cell that tops up every other cell's input; it has no name and no transmitter (so it excites)
    [172, "Loose", null, "L", null, null, "gaba", null, null, null], [173, "Empty", null, "L", null, "", "gaba", null, null, null],   // two bodies with no superclass: one null, one the empty string
];
const HIS_W = [
    [101, 161, 300], [102, 161, 100], [104, 161, 50], [107, 161, 50], [103, 162, 80], [105, 163, 60], [101, 151, 30],                             // sugar
    [111, 162, 200], [112, 162, 40], [114, 162, 60], [113, 163, 100], [116, 163, 40], [115, 161, 30],                                             // bitter
    [121, 161, 20], [123, 162, 70], [125, 161, 40], [126, 163, 20], [128, 161, 10], [131, 161, 400],                                              // the reported types, and the clash
    [161, 151, 120], [161, 152, 80], [161, 141, 400], [161, 142, 350], [162, 151, 100], [162, 142, 40], [163, 152, 50], [151, 141, 90], [152, 142, 110], [164, 142, 50], [162, 164, 25], [181, 141, 900], [182, 141, 800],
    [111, 20002, 3], [101, 20006, 3], [20004, 141, 5], [20005, 142, 5],                                                                           // a type (S002) that only his bitter cells touch, one (S004) that only his sugar cells do; one (S003) whose two cells excite MN9 less than CB0553's one
    [136, 161, 500], [101, 165, 400], [165, 151, 500],                                                                                            // through the cord: in his whole nervous system, not in his brain
    [135, 161, 1000], [172, 161, 7], [161, 173, 9], [172, 173, 0],                                                                                // to or from a body with no superclass: in neither graph
];
const HIS_IN = { 162: 500, 163: 250, 164: 100, 166: 300, 124: 300, 138: 300 };                                                                                         // what 171 tops these up to (161 has 1,000 already)
// HERS: [root id, cell_type, hemibrain_type, side, super_class, cell_class, cell_sub_class, top_nt], in the order of her completeness file
const SHIU20 = F.SUGAR_GRN_630.slice(0, 20), hid = (k) => `7205759406${String(k).padStart(8, "0")}`;
const HERS = [
    ...SHIU20.map((id, i) => [id, i < 9 ? "LB3c" : i < 14 ? "LB3d" : i < 18 ? "LB4b" : "LB3b", "", "left", "sensory", "gustatory", "sugar", "acetylcholine"]),
    [hid(1), "LB3c", "", "right", "sensory", "gustatory", "sugar", "acetylcholine"], [hid(2), "LB3c", "", "right", "sensory", "gustatory", "sugar", "glutamate"],
    [hid(3), "LB1a", "", "left", "sensory", "gustatory", "bitter", "serotonin"], [hid(4), "LB1b", "", "right", "sensory", "gustatory", "bitter", "serotonin"], [hid(5), "LB3a", "", "left", "sensory", "gustatory", "", "acetylcholine"],
    [F.MN9.left, "CB0701", "", "left", "motor", "", "", "acetylcholine"], [F.MN9.right, "CB0701", "", "right", "motor", "", "", "acetylcholine"],
    [hid(6), "CB0553", "", "left", "central", "", "", "acetylcholine"], [hid(7), "CB0553", "", "right", "central", "", "", "acetylcholine"],
    [hid(8), "MidA", "", "left", "central", "", "", "acetylcholine"], [hid(9), "MidA", "", "right", "central", "", "", "acetylcholine"], [hid(10), "MidB", "", "left", "central", "", "", "gaba"], [hid(11), "MidB", "", "right", "central", "", "", "gaba"],
    [hid(13), "LB4a", "", "left", "sensory", "gustatory", "none", "acetylcholine"], [hid(14), "LB4a", "", "right", "sensory", "gustatory", "none", "acetylcholine"],
    [hid(15), "LB2a", "", "center", "sensory", "gustatory", "none", "acetylcholine"], [hid(16), "CB0553", "", "right", "central", "", "", "acetylcholine"],         // a taste cell on no side; a third relay cell, that gives nothing
    [hid(12), "", "", "", "central", "", "", ""],                                                                                                  // the cell that tops up the others
];
const HERS_W = [[SHIU20[0], hid(8), 60], [hid(1), hid(8), 30], [hid(3), hid(10), 20], [hid(3), "S001L", 3], [hid(8), hid(6), 100], [hid(10), hid(7), -30], [hid(6), F.MN9.left, 85], [hid(7), F.MN9.right, 50], [hid(8), F.MN9.left, 10]];
const HERS_IN = { [hid(8)]: 100, [hid(9)]: 120, [hid(10)]: 100, [hid(11)]: 100, [hid(6)]: 100, [hid(7)]: 100, [hid(16)]: 100, [F.MN9.left]: 100, [F.MN9.right]: 100, [hid(13)]: 200, [hid(14)]: 200 };
// the scale's types: 510 plain ones (hers 100 on the left and 110 on the right), and one for each clause of 31.2's rule. [name, her cells, his cells], a cell being [side, input synapses, how it is named or classed]
const SCALE_TYPES = [
    ...Array.from({ length: S_TYPES }, (_, i) => [sName(i + 1), [["L", 100], ["R", 110]], [["L", 180 + ((i + 1) % 50)], ["R", 190 + ((i + 1) % 50)]]]),
    ["Q1", [["L", 200], ["R", 200, "ascending"]], [["L", 300], ["R", 500]]],                         // not central only: in "every class" alone
    ["Q2", [["L", 200], ["L", 200]], [["L", 300], ["R", 300]]],                                      // hers on one side
    ["Q3", [["L", 99], ["R", 100]], [["L", 300], ["R", 300]]],                                       // hers under 100 a cell
    ["Q4,Q5", [["L", 200], ["R", 200]], [["L", 300], ["R", 300]]],                                   // two names joined
    ["Q6", [["L", 200], ["R", 200]], [["R", 300], ["R", 300]]],                                      // his on one side
    ["Q7", [["L", 200], ["R", 200]], [["L", 300, "fw"], ["R", 300, "fw"]]],                          // his by the FlyWire column alone: 1.5
    ["Q8", [["L", 200], ["R", 200]], [["L", 500], ["R", 500, "fw"], [null, 800, "both"]]],           // his by either column, and one with no side, once: 1,800 / 3 / 200 = 3
    ["Q9", [["L", 200], ["R", 200]], [["L", 900, "lower"], ["R", 900, "lower"]]],                    // his "q9" is not "Q9" as written
    ["Q10", [["L", 200, "central", "hemi"], ["R", 200, "central", "hemi"]], [["L", 700], ["R", 700]]],   // hers by hemibrain_type, her cell_type being empty: 3.5
    ["Q12", [["L", 100], ["R", 100]], [["L", 250], ["R", 250]]],                                     // hers exactly 100: 2.5
    ["Q13", [["L", 200], ["R", 200]], [["L", 300], ["R", 300, "cord"]]],                             // his right cell is the cord's
    ["Q14", [["L", 100], ["R", 100], ["center", 400]], [["L", 400], ["R", 400]]],                    // hers in the middle counts in the mean: 2
    ["Q15", [["L", 0], ["R", 200]], [["L", 300], ["R", 300]]],                                       // nothing onto her left cell: 3, and no right over left of hers
    ["Q16", [["L", 100], ["R", 100]], [["L", 0], ["R", 400]]],                                       // nor onto his: 2, and none of his
];
let hisNext = 20000, herNext = 1000;
for (const [name, her, his] of SCALE_TYPES) {
    for (const [side, inn, how] of his) { const id = hisNext++, t = how === "lower" ? name.toLowerCase() : name;
        HIS.push([id, how === "fw" ? `x${id}` : t, how === "fw" || how === "both" ? t : null, side, null, how === "cord" ? "vnc_intrinsic" : "cb_intrinsic", "acetylcholine", null, null, null]); HIS_IN[id] = inn; }
    for (const [side, inn, sc = "central", how] of her) { const id = name === "S001" && side === "L" ? "S001L" : hid(herNext++);
        HERS.push([id === "S001L" ? hid(900) : id, how === "hemi" ? "" : name, how === "hemi" ? name : `${name}h`, { L: "left", R: "right" }[side] || side, sc, "", "", "acetylcholine"]); HERS_IN[id === "S001L" ? hid(900) : id] = inn; }
}
for (const e of HERS_W) if (e[1] === "S001L") e[1] = hid(900);
HIS.push([hisNext, "Q11h", null, "L", null, "cb_intrinsic", "acetylcholine", null, null, null], [hisNext + 1, "Q11h", null, "R", null, "cb_intrinsic", "acetylcholine", null, null, null]); HIS_IN[hisNext] = HIS_IN[hisNext + 1] = 900;   // her second name, which is not hers here
HERS.push([hid(901), "Q11", "Q11h", "left", "central", "", "", "acetylcholine"], [hid(902), "Q11", "Q11h", "right", "central", "", "", "acetylcholine"]); HERS_IN[hid(901)] = HERS_IN[hid(902)] = 200;
const hisOf = new Map(HIS.map((b) => [b[0], b])), inBrain = (id) => !!hisOf.get(id)[5] && !hisOf.get(id)[5].startsWith("vnc_"), classed = (id) => !!hisOf.get(id)[5];
const topUp = (W, from, want, counts) => { for (const [id, total] of Object.entries(want)) { const to = typeof from === "number" ? Number(id) : id, have = sum(W.filter((e) => e[1] === to && counts(e[0])).map((e) => Math.abs(e[2])));
    if (have > total) throw new Error(`the made-up world gives ${id} ${have}, over ${total}`); if (have < total) W.push([from, to, total - have]); } };
topUp(HIS_W, 171, HIS_IN, (id) => classed(id) && inBrain(id)); topUp(HERS_W, hid(12), HERS_IN, () => true);
const signOfHis = (id) => (["gaba", "glutamate"].includes(hisOf.get(id)[6]) ? -1 : 1);
const WHOLE = HIS.filter((b) => classed(b[0])).map((b) => b[0]).sort((a, b) => a - b), BRAIN = WHOLE.filter(inBrain);
const netFrom = (ids, W, sign) => { const at = new Map(ids.map((id, i) => [id, i])), es = W.filter((e) => at.has(e[0]) && at.has(e[1])).map((e) => [at.get(e[0]), at.get(e[1]), e[2] * sign(e[0])]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return { at, es, net: LIF.buildNet(ids.length, es.map((e) => e[0]), es.map((e) => e[1]), es.map((e) => e[2])) }; };
const NET = { brain: netFrom(BRAIN, HIS_W, signOfHis), whole: netFrom(WHOLE, HIS_W, signOfHis), hers: netFrom(HERS.map((r) => r[0]), HERS_W, () => 1) };

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("1. TASTE: section 31's choices, written here again and read in the note");
const NOTE = fs.readFileSync(path.join(ENG, "brain", "FLY_DAY_DEMO_WIP.md"), "utf8"), at31 = NOTE.indexOf("\n## 31. STAGE 19 REGISTRATION"), S31 = NOTE.slice(at31, NOTE.indexOf("\n### 31.7") > 0 ? NOTE.indexOf("\n### 31.7") : undefined);
ok("the registration: the note, section 31, its commit", eq(X.registration, { note: "brain/FLY_DAY_DEMO_WIP.md", section: 31, registeredAt: "364441271" }) && X.round === "fly-day-stage19" && at31 > 0 && S31.length > 15000, X.registration.registeredAt);
const LB = ["LB1A", "LB1B", "LB1C", "LB1D", "LB1E", "LB2A", "LB2B", "LB2C", "LB3A", "LB3B", "LB3C", "LB3D", "LB4A", "LB4B"];
ok("the rules the extract is told", eq(X.rules, { list: [...LB, "MN9", "CB0701", "CB0553"], same: { CB0701: "MN9" }, taste: LB, sugar: ["LB3C"], bitter: ["LB1A", "LB1B", "LB1C", "LB1D"], mn9: "MN9", relay: "CB0553", mn9Superclass: "cb_motor",
    relaySuperclass: "cb_intrinsic", relayHers: "central", cord: "vnc_", inhibits: ["gaba", "glutamate"], scaleHers: "central", minInput: 100, minTypes: 500, top: 12 }), `${X.rules.list.length} names`);
ok("the groups that are driven", eq(X.groups, { SUGAR: ["LB3C"], BITTER: ["LB1A", "LB1B", "LB1C", "LB1D"], WATER: ["LB3A"], LB3B: ["LB3B"] }));
ok("the bars, the scale's bounds, the model and the seeds", eq(X.bars, { drives: 20, silent: 2, holds: 0.8, samePair: 0.5, likeLo: 0.5, likeHi: 2, runaway: 5 }) && eq(X.scale, { lo: 1.5, hi: 3 }) && X.namedASide === 3 && X.shiuCells === 20
    && eq(X.model, { steps: 10000, slots: 36, hz: 150 }) && eq(X.seeds, { main: 10, other: 5 }));
const FC = { FETCH: 0.93, NAMED: 0.78, SCALE: 0.8, "PATH-SUGAR": 0.88, "PATH-BITTER": 0.8, CALM: 0.72, DRIVES: 0.5, "LIKE-HERS": 0.38, SILENT: 0.88, HOLDS: 0.9, "SAME-PAIR": 0.75, RAW: 0.6 };
const table = Object.fromEntries([...S31.slice(S31.indexOf("### 31.4")).matchAll(/^\| ([A-Z-]+) \| \*\*(0\.\d+)\*\* \|/gm)].map((m) => [m[1], Number(m[2])]));
ok("the twelve forecasts, here and in the note's table 31.4", eq(X.forecasts, FC) && eq(table, FC), Object.values(table).join(" "));
const half = Object.fromEntries([...S31.slice(S31.indexOf("### 31.3"), S31.indexOf("### 31.4")).matchAll(/^\| \*\*([A-Z-]+)\*\* \|.*\| (19[ab]) \|$/gm)].map((m) => [m[1], m[2]]));
ok("each row's half is the note's table 31.3", eq(X.rows, { "19a": ["NAMED", "SCALE", "PATH-SUGAR", "PATH-BITTER"], "19b": ["CALM", "DRIVES", "LIKE-HERS", "SILENT", "HOLDS", "SAME-PAIR", "RAW"] })
    && eq(half, Object.fromEntries([["FETCH", "19a"], ...X.rows["19a"].map((r) => [r, "19a"]), ...X.rows["19b"].map((r) => [r, "19b"])])), Object.keys(half).length + " rows");
ok("H166's ten trials are the committed result's", eq(X.h166, JSON.parse(fs.readFileSync(path.join(ENG, "brain", "rig-results", "head-to-head166.json"), "utf8")).parts["163"].base.trials)
    && eq(X.h166, [[60, 80], [52, 72], [56, 79], [57, 81], [52, 76], [61, 80], [60, 77], [57, 74], [59, 77], [63, 76]]));
const PROV = fs.readFileSync(path.join(ENG, "vendor", "male-cns", "PROVENANCE.md"), "utf8");
ok("the six files: his three are PROVENANCE's, her three are the pins the earlier rounds used", eq(Object.keys(T.SOURCES), ["annotations", "weights", "neurotransmitters", "herConnectivity", "herCompleteness", "herAnnotations"])
    && ["annotations", "weights", "neurotransmitters"].every((k) => PROV.includes(T.SOURCES[k].sha256)) && eq(Object.values(T.SOURCES).map((s) => [s.file, s.sha256.slice(0, 8)]), [["body-annotations-male-cns-v1.0-minconf-0.5.feather", "2177e246"],
    ["connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather", "5c536423"], ["body-neurotransmitters-male-cns-v1.0.feather", "95c92892"], ["Connectivity_783.parquet", "efeb23fb"], ["Completeness_783.csv", "bbb847a4"],
    ["Supplemental_file1_neuron_annotations.tsv", "b214970b"]]) && fs.readFileSync(path.join(ENG, "tools", "ship", "headToHead153.mjs"), "utf8").includes(T.SOURCES.herAnnotations.sha256) && X.tables.weights.rows === 25568639);
ok("the files are the ones section 31 names", eq(X.files, { circuit: "vendor/male-cns/taste-circuit.json", fetch: "brain/flyDay-stage19.fetch.json", run: "brain/flyDay-stage19.run.json", graph: "taste-graph.bin" })
    && ["circuit", "fetch", "run"].every((k) => S31.includes(X.files[k])));
const frozen = (o) => Object.isFrozen(o) && Object.values(o).every((v) => !v || typeof v !== "object" || frozen(v));
ok("nothing in it can be changed", frozen(X) && frozen(T.SOURCES) && frozen(T.ARMS));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("2. the names, the signs, the sides");
ok("a name's normal form: upper case, no space, hyphen or underscore, and nothing else changed", eq(["lb 3-C", "LB3_c", "CB 0553", "MN9", "a.b/c", " l b-1_a ", null, undefined, 7].map(T.normName), ["LB3C", "LB3C", "CB0553", "MN9", "A.B/C", "LB1A", "", "", ""]));
ok("the list is matched exactly, and CB0701 is MN9", eq(["LB3c", "lb-1_e", "CB0701", "mn9", "CB0553", "LB3", "LB3cx", "xLB3c", "LB5a", "", null].map(T.listed), ["LB3C", "LB1E", "MN9", "MN9", "CB0553", null, null, null, null, null, null]));
const NAMED = [["LB3c", "LB3c", "LB3C", false], ["LB3c", null, "LB3C", false], [null, "LB3c", "LB3C", false], ["LB3c", "Other", "LB3C", false], ["Other", "LB1c", "LB1C", false], ["LB3c", "LB1a", null, true], ["LB1a", "LB3c", null, true],
    ["MN9", "CB0701", "MN9", false], ["CB0701", null, "MN9", false], ["MN9", "CB0553", null, true], ["LB3c", "LB3d", null, true], ["LB3", "LB3cx", null, false], [null, null, null, false]];
ok("31.2's name rule, for thirteen pairs of names", NAMED.every(([type, flywireType, is, clash]) => eq(T.nameOf({ type, flywireType }), { is, clash })), NAMED.filter(([type, flywireType, is, clash]) => !eq(T.nameOf({ type, flywireType }), { is, clash })).join(" | "));
ok("the sign: minus for GABA and glutamate, plus for anything else", eq(["gaba", "glutamate", "acetylcholine", "serotonin", "GABA", null, undefined].map(T.signOf), [-1, -1, 1, 1, 1, 1, 1]));
ok("the side: L, R or none; a taste cell's is its root's, any other cell's its soma's", eq(["L", "R", "M", "", null].map(T.sideKey), ["L", "R", "none", "none", "none"])
    && eq(["LB3C", "LB1A", "LB4B", "MN9", "CB0553"].map((is) => T.sideOf({ is, rootSide: "L", somaSide: "R" })), ["L", "L", "L", "R", "R"]) && T.sideOf({ is: "LB3C", rootSide: null, somaSide: "R" }) === "none");

sec("3. the arms and the weight of a synapse");
const A = (animal, name, drive, seeds, o = {}) => ({ animal, name, drive, net: animal === "his" ? "brain" : "hers", side: null, silence: false, hz: 150, times: 1, raw: false, seeds, ...o });
const ARMS = [A("his", "sugar", ["SUGAR"], 10), A("his", "bitter", ["BITTER"], 10), A("his", "sugar with bitter", ["SUGAR", "BITTER"], 10), A("his", "sugar, RELAY silenced", ["SUGAR"], 10, { silence: true }), A("his", "sugar, unscaled", ["SUGAR"], 5, { raw: true }),
    A("his", "sugar, left cells", ["SUGAR"], 5, { side: "L" }), A("his", "sugar, right cells", ["SUGAR"], 5, { side: "R" }), A("his", "water", ["WATER"], 5), A("his", "LB3b", ["LB3B"], 5),
    A("his", "sugar at 50 Hz", ["SUGAR"], 5, { hz: 50 }), A("his", "sugar at 100 Hz", ["SUGAR"], 5, { hz: 100 }), A("his", "sugar at 200 Hz", ["SUGAR"], 5, { hz: 200 }),
    A("his", "sugar at ×0.5", ["SUGAR"], 5, { times: 0.5 }), A("his", "sugar at ×0.75", ["SUGAR"], 5, { times: 0.75 }), A("his", "sugar at ×1.25", ["SUGAR"], 5, { times: 1.25 }), A("his", "sugar at ×1.5", ["SUGAR"], 5, { times: 1.5 }), A("his", "sugar at ×2", ["SUGAR"], 5, { times: 2 }),
    A("his", "sugar, whole nervous system", ["SUGAR"], 5, { net: "whole" }), A("his", "sugar with bitter, whole nervous system", ["SUGAR", "BITTER"], 5, { net: "whole" }),
    A("hers", "sugar", ["SUGAR"], 10), A("hers", "bitter", ["BITTER"], 10), A("hers", "sugar with bitter", ["SUGAR", "BITTER"], 10), A("hers", "sugar, RELAY silenced", ["SUGAR"], 10, { silence: true }), A("hers", "Shiu's 20", ["SHIU20"], 10)];
ok("the 24 arms of 31.2, each with its cells, net, rate, weight and seeds", eq(T.ARMS, ARMS), T.ARMS.map(T.armKey).filter((k, i) => !eq(T.ARMS[i], ARMS[i])).join(" | ") || `${T.ARMS.length} arms`);
ok("115 of his trials and 50 of hers, as 31.5 counts them", sum(ARMS.filter((a) => a.animal === "his").map((a) => a.seeds)) === 115 && sum(ARMS.filter((a) => a.animal === "hers").map((a) => a.seeds)) === 50 && /115 trials of his and 50 of hers/.test(S31));
ok("an arm's key is its animal and its name", T.armKey(ARMS[3]) === "his: sugar, RELAY silenced" && new Set(T.ARMS.map(T.armKey)).size === 24);
ok("the weight: hers 1; his times / k; unscaled 1 whatever k is", T.weightOf(ARMS[19], 2.5) === 1 && T.weightOf(ARMS[0], 2.5) === 0.4 && T.weightOf(ARMS[15], 2.5) === 0.6 && T.weightOf(ARMS[4], 2.5) === 1 && T.weightOf(ARMS[23], null) === 1 && T.weightOf(ARMS[4], null) === 1);
ok("with no scale his arms have no weight", [null, 0, -1, NaN, Infinity, undefined].every((k) => threw(() => T.weightOf(ARMS[0], k), /there is no scale/)));
const P = T.paramsOf(0.4), P0 = { dt_ms: 0.1, v_0: -52, v_rst: -52, v_th: -45, t_mbr: 20, tau: 5, t_rfc: 2.2, t_dly: 1.8, w_syn: 0.275, f_poi: 250 };
ok("a synapse's weight is the only constant that changes: 0.4 times 0.275 mV, and the drive's kick stays 68.75 mV", near(P.w_syn, 0.11) && near(P.w_syn * P.f_poi, 68.75) && eq({ ...P, w_syn: 0.275, f_poi: 250 }, P0) && eq(T.paramsOf(1), P0));

sec("4. one trial, against the plain stepper on nets the gate builds itself");
const PLAIN = new Map();
const plain = (net, { drive, silence, hz, m, mn9 }, seed, steps = 10000) => {                       // stepCpu integrates every cell at every step: none of the active stepper's bookkeeping
    const p = { ...P0, w_syn: 0.275 * m, f_poi: 250 / m }, rate = new Float64Array(net.n), silenced = new Uint8Array(net.n), st = LIF.makeState(net.n, 36, p);
    for (const i of drive) rate[i] = hz; for (const i of silence) silenced[i] = 1;
    LIF.stepCpu(net, LIF.inputsOf(net.n, { rate, silenced }, p), st, steps, { seed, p });
    return { seed, mn9: mn9.map((i) => st.counts[i]), spikes: sum([...st.counts]), fired: [...st.counts].filter((c) => c > 0).length };
};
const tiny = LIF.buildNet(5, [0, 1, 2, 2, 4], [2, 2, 3, 1, 3], [80, -40, 90, 30, 60]), tinyPlan = { drive: [0, 1], silence: [], hz: 150, m: 0.5, mn9: [3, 2] };
const strip = ({ seed, mn9, spikes, fired }) => ({ seed, mn9, spikes, fired });
const TRY = [[tinyPlan, 0], [tinyPlan, 7], [{ ...tinyPlan, m: 1 }, 3], [{ ...tinyPlan, hz: 60 }, 3], [{ ...tinyPlan, drive: [0] }, 3], [{ ...tinyPlan, silence: [1] }, 3], [{ ...tinyPlan, mn9: [2, 3] }, 3]].map(([p, s]) => [T.trialOf(tiny, p, s), plain(tiny, p, s)]);
ok("seven trials of a five-cell net are the plain stepper's, spike for spike", TRY.every(([a, b]) => eq(strip(a), b)) && TRY.every(([a]) => a.finite === true), TRY.map(([a]) => `${a.mn9}/${a.spikes}`).join(" "));
ok("and they are seven different trials that do fire", new Set(TRY.map(([a]) => JSON.stringify([a.mn9, a.spikes]))).size === 7 && TRY.every(([a]) => a.spikes > 50 && a.fired >= 2 && a.fired <= 5));
ok("a trial is 10,000 steps from rest: the same seed gives the same trial, and half the steps give fewer spikes", eq(T.trialOf(tiny, tinyPlan, 7), T.trialOf(tiny, tinyPlan, 7)) && T.trialOf(tiny, tinyPlan, 7, { steps: 5000 }).spikes < 0.7 * TRY[1][0].spikes
    && eq(strip(T.trialOf(tiny, tinyPlan, 7, { steps: 5000 })), plain(tiny, tinyPlan, 7, 5000)));
ok("a voltage that is not a number is said", T.trialOf(tiny, { ...tinyPlan, m: Infinity }, 1, { steps: 300 }).finite === false);

sec("5. the graph's form, his brain in it, and the cells of an arm");
const bytesOf = (ids, es, brain) => {                                                             // the form written here by hand: magic, n, E, ids (f64), rowPtr, col (u32), cnt (i32), brain (u8), little-endian
    const b = Buffer.alloc(16 + 8 * ids.length + 4 * (ids.length + 1) + 8 * es.length + ids.length); let at = 0;
    b.write("SWEKTST1", 0, "latin1"); b.writeUInt32LE(ids.length, 8); b.writeUInt32LE(es.length, 12); at = 16;
    for (const id of ids) { b.writeDoubleLE(id, at); at += 8; }
    for (let i = 0; i <= ids.length; i++) { b.writeUInt32LE(es.filter((e) => e[0] < i).length, at); at += 4; }
    for (const e of es) { b.writeUInt32LE(e[1], at); at += 4; } for (const e of es) { b.writeInt32LE(e[2], at); at += 4; } for (const x of brain) { b.writeUInt8(x, at); at += 1; }
    return b;
};
const abOf = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length), G5 = [[0, 1, 5], [0, 3, -2], [1, 0, 7], [1, 2, 3], [2, 4, 9], [3, 1, 4], [3, 3, 6], [4, 0, -8]], B5 = bytesOf([11, 22, 33, 44, 9007199254740991], G5, [1, 1, 0, 1, 0]), g5 = T.graphOf(abOf(B5));
const listed5 = (g) => { const out = []; for (let i = 0; i < g.n; i++) for (let e = g.rowPtr[i]; e < g.rowPtr[i + 1]; e++) out.push([g.ids[i], g.ids[g.col[e]], g.cnt[e]]); return out; };
ok("a graph written here byte by byte is read back whole, the largest id too", g5.n === 5 && g5.E === 8 && eq([...g5.ids], [11, 22, 33, 44, 9007199254740991]) && eq([...g5.brain], [1, 1, 0, 1, 0]) && eq(listed5(g5), G5.map(([a, b, c]) => [g5.ids[a], g5.ids[b], c])));
const spoil = (b, at, v) => { const c = Buffer.from(b); c[at] = v; return abOf(c); };
ok("another magic, too few bytes or one too many are refused", threw(() => T.graphOf(spoil(B5, 7, 50)), /not the extract's graph/) && threw(() => T.graphOf(abOf(B5.subarray(0, B5.length - 1))), /holds \d+ bytes, not \d+/)
    && threw(() => T.graphOf(abOf(Buffer.concat([B5, Buffer.from([1])]))), /holds \d+ bytes, not \d+/) && threw(() => T.graphOf(new ArrayBuffer(4)), /not the extract's graph/) && threw(() => T.graphOf(abOf(B5.subarray(0, 10))), /not the extract's graph/));
const s5 = T.subNet(g5, g5.brain), asked = []; T.subNet(g5, g5.brain, (k) => { asked.push(k); return new ArrayBuffer(k); });
ok("the kept cells are 11, 22 and 44, with the five edges between them, a cell's onto itself too", s5.n === 3 && s5.E === 5 && eq([...s5.ids], [11, 22, 44]) && eq(listed5(s5), [[11, 22, 5], [11, 44, -2], [22, 11, 7], [44, 22, 4], [44, 44, 6]]) && eq([...s5.rowPtr], [0, 2, 3, 5]));
ok("its memory is what `alloc` gives", eq(asked, [24, 16, 20, 20]) && T.subNet(g5, g5.brain, (k) => new SharedArrayBuffer(k)).col.buffer instanceof SharedArrayBuffer);
const TSV_COLS = ["root_id", "supervoxel_id", "side", "super_class", "cell_class", "cell_sub_class", "cell_type", "hemibrain_type", "top_nt"];
const tsvRow = ([id, ct, ht, side, sc, cl, sub, nt]) => [id, "1", side, sc, cl, sub, ct, ht, nt].join("\t");
const herIds = HERS.map((r) => r[0]), herIndex = new Map(herIds.map((id, i) => [id, i])), herTsv = [TSV_COLS.join("\t"), tsvRow([hid(999), "LB3c", "", "left", "sensory", "gustatory", "sugar", "acetylcholine"]), ...HERS.filter((r) => r[0] !== hid(12)).map(tsvRow).reverse(), ""].join("\n");
const HG = T.hersOf(herTsv, herIndex), ix = (...ids) => ids.map((id) => herIndex.get(id)).sort((a, b) => a - b);
ok("her cells by group, by type: 11 sugar, 2 bitter, 1 water, 2 LB3b, the relay's 3, Shiu's 20 by id, MN9 left then right", eq(HG, { SUGAR: ix(...SHIU20.slice(0, 9), hid(1), hid(2)), BITTER: ix(hid(3), hid(4)), WATER: ix(hid(5)), LB3B: ix(...SHIU20.slice(18)),
    RELAY: ix(hid(6), hid(7), hid(16)), SHIU20: SHIU20.map((id) => herIndex.get(id)), MN9: [herIndex.get(F.MN9.left), herIndex.get(F.MN9.right)] }), JSON.stringify(Object.fromEntries(Object.entries(HG).map(([k, v]) => [k, v.length]))));
const oneCell = (ct, ht) => T.hersOf(`${TSV_COLS.join("\t")}\r\n${tsvRow([hid(1), ct, ht, "left", "sensory", "", "", "x\r"])}\n`, herIndex);
ok("her name is cell_type, and hemibrain_type only where that is empty; Windows line ends do no harm", eq(oneCell("", "LB3c").SUGAR, ix(hid(1))) && eq(oneCell("LB1a", "LB3c").SUGAR, []) && eq(oneCell("LB1a", "LB3c").BITTER, ix(hid(1))) && eq(oneCell("Other", "LB3c").SUGAR, []));
ok("and none where the last column is one it needs", eq(["LB3c\t\r", "\tLB3c\r"].map((t) => T.hersOf(`root_id\tcell_type\themibrain_type\r\n${hid(1)}\t${t}\n`, herIndex).SUGAR), [ix(hid(1)), ix(hid(1))]));
ok("a table without her names' columns is refused", threw(() => T.hersOf("root_id\tcell_type\n", herIndex), /lack a column/));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The file the extract must write for the made-up animals, worked out here: which body is what, by hand; the sums, by hand; the plain totals, by going over the lists above.
const IS = { 101: "LB3C", 102: "LB3C", 103: "LB3C", 104: "LB3C", 105: "LB3C", 106: "LB3C", 107: "LB3C", 111: "LB1A", 112: "LB1B", 113: "LB1C", 114: "LB1D", 115: "LB1A", 116: "LB1C", 121: "LB3A", 122: "LB3A", 123: "LB3B", 125: "LB3D", 126: "LB4B",
    127: "LB2C", 128: "LB1E", 124: "LB4A", 138: "LB4A", 141: "MN9", 142: "MN9", 151: "CB0553", 152: "CB0553" };
const BE = NET.brain.es.map(([a, b, w]) => [BRAIN[a], BRAIN[b], w]), hisIn = (id) => sum(BE.filter((e) => e[1] === id).map((e) => Math.abs(e[2]))), hisOut = (id) => sum(BE.filter((e) => e[0] === id).map((e) => Math.abs(e[2])));
const nz = (v) => (v === undefined ? null : v), cellOf = (id, is) => { const b = hisOf.get(id); return { bodyId: id, is, type: b[1], flywireType: b[2], instance: null, somaSide: b[3], rootSide: b[4], superclass: b[5], class: nz(b[7]), subclass: nz(b[8]), receptorType: nz(b[9]),
    statusLabel: "Traced", nt: b[6], in: hisIn(id), out: hisOut(id) }; };
const midOf = (id, from, RELAY, MN9) => { const b = hisOf.get(id); return { bodyId: id, type: b[1], flywireType: b[2], superclass: b[5], somaSide: b[3], nt: b[6], in: hisIn(id), from, onto: { RELAY, MN9 } }; };
// sugar: 161 gets 300 + 100 - 50 + 50 = 400 (104 is a glutamate cell) and has 1,000 in; 162 gets 80 of 500; 163 60 of 250; 151 30 of 250. 161 gives +200 to the relay and +750 to MN9; 162 -100 and -40; 163 -50; 151 +90 to MN9
const m4 = ([d2, e, i, via]) => ({ d2, e, i, via }), M2 = (relay, mn9) => ({ RELAY: m4(relay), MN9: m4(mn9) }), Z = [0, 0, 0, 0];
const HAND = { LB1A: M2([-34, 6, -40, 2], [6.5, 22.5, -16, 2]), LB1B: M2([-8, 0, -8, 1], [-3.2, 0, -3.2, 1]), LB1C: M2([-28, 0, -28, 1], Z), LB1D: M2([-12, 0, -12, 1], [-4.8, 0, -4.8, 1]), LB1E: M2([2, 2, 0, 1], [7.5, 7.5, 0, 1]), LB2A: M2(Z, Z), LB2B: M2(Z, Z),
    LB2C: M2(Z, Z), LB3A: M2([4, 4, 0, 1], [15, 15, 0, 1]), LB3B: M2([-14, 0, -14, 1], [-5.6, 0, -5.6, 1]), LB3C: M2([52, 80, -28, 3], [304.4, 310.8, -6.4, 3]), LB3D: M2([8, 8, 0, 1], [30, 30, 0, 1]), LB4A: M2(Z, Z), LB4B: M2([-4, 0, -4, 1], Z) };
const HAND_HERS = { ...Object.fromEntries(LB.map((t) => [t, M2(Z, Z)])), LB1A: M2([-6, 0, -6, 1], Z), LB3C: M2([90, 90, 0, 1], [9, 9, 0, 1]) };
const herType = (L, R, blank, out, nt, sub) => ({ sides: { L, R, none: 0 }, blank, out, nt, class: { gustatory: L + R }, subclass: { [sub]: L + R } }), noType = { sides: { L: 0, R: 0, none: 0 }, blank: 0, out: null, nt: {}, class: {}, subclass: {} };
const ratios = [["MidA", 5], ["MidB", 4], ["Q10", 3.5], ["Q12", 2.5], ["Q14", 2], ["Q15", 3], ["Q16", 2], ["Q7", 1.5], ["Q8", 3], ...Array.from({ length: S_TYPES }, (_, i) => [sName(i + 1), (185 + ((i + 1) % 50)) / 105])];
const quart = (v) => { const s = [...v].sort((a, b) => a - b), q = (p) => { const x = p * (s.length - 1), lo = Math.floor(x); return lo + 1 < s.length ? s[lo] + (x - lo) * (s[lo + 1] - s[lo]) : s[lo]; }; return { k: q(0.5), types: s.length, quartiles: [q(0.25), q(0.75)] }; };
const RL = Array.from({ length: S_TYPES }, (_, i) => (190 + ((i + 1) % 50)) / (180 + ((i + 1) % 50)));
const syn = (es) => sum(es.map((e) => Math.abs(e[2])));
const nameRow = (type, flywireType, superclass, cls, subclass, receptorType, L, R, none) => ({ type, flywireType, superclass, class: cls, subclass, receptorType, L, R, none });
const FILE0 = {
    dataset: "male-cns:v1.0", server: "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/", fetchedAt: "2026-01-01T00:00:00+00:00", license: "", citation: "", name: "sugar, bitter and the proboscis on the male's wiring (fly day stage 19, section 31)", rules: clone(X.rules),
    sources: Object.fromEntries(Object.entries(T.SOURCES).map(([k, s]) => [k, { file: s.file, sha256: s.sha256, ...({ annotations: { rows: HIS.length }, weights: { rows: 25568639 }, herConnectivity: { rows: HERS_W.length }, herCompleteness: { rows: HERS.length } }[k] || {}) }])),
    graph: { sha256: shaText("graph"), bytes: 1, bodies: WHOLE.length, edges: NET.whole.net.E, synapses: syn(NET.whole.es), brain: { bodies: BRAIN.length, edges: NET.brain.net.E, synapses: syn(NET.brain.es) }, noTransmitter: 2 },
    relayBy: "name", relayType: "CB0553", cells: Object.entries(IS).map(([id, is]) => cellOf(Number(id), is)), clashes: [{ bodyId: 131, type: "LB3c", flywireType: "LB1a", superclass: "cb_sensory" }],
    leftOut: [[135, "LB3C", "LB3c", null, "not a body of his brain"], [136, "LB3C", "LB3c", "vnc_sensory", "not a body of his brain"], [137, "MN9", "MN9", "cb_intrinsic", "not a motor neuron"]].map(([bodyId, is, type, superclass, why]) => ({ bodyId, is, type, flywireType: null, superclass, why })),
    middles: [midOf(151, [["LB3C", 30, 30]], 0, 90), midOf(161, [["LB1A", 30, 30], ["LB1E", 10, 10], ["LB3A", 20, 20], ["LB3C", 500, 400], ["LB3D", 40, 40]], 200, 750),
        midOf(162, [["LB1A", 200, 200], ["LB1B", 40, 40], ["LB1D", 60, 60], ["LB3B", 70, 70], ["LB3C", 80, 80]], 100, 40), midOf(163, [["LB1C", 140, 140], ["LB3C", 60, 60], ["LB4B", 20, 20]], 50, 0)],
    measures: HAND, ontoMn9: [["MidA", 800, 2], ["CB0553", 90, 1], ["S003", 10, 2]], relayShare: 200 / 2750,
    scale: { ...quart(ratios.map((r) => r[1])), herTypes: 523, herJoined: 1, ratios, reported: { allClasses: quart([...ratios.map((r) => r[1]), 2, 13.75, 1.5]), besideTaste: quart([5, 4, 186 / 105, 187 / 105, 189 / 105]),
        hisRightOverLeft: quart([...RL, 0.1, 0.6, 1, 1, 1, 1, 1, 1]), herRightOverLeft: quart([...RL.map(() => 1.1), 1.2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]) } },
    names: null,
    hers: { neurons: HERS.length, edges: HERS_W.length, synapses: syn(HERS_W), measures: HAND_HERS, ontoMn9: [["CB0553", 135, 2], ["MidA", 10, 1]], relayShare: 0.675, ends: { MN9: { L: 1, R: 1 }, CB0553: { L: 1, R: 2 } },
        types: { ...Object.fromEntries(LB.map((t) => [t, noType])), LB2A: { ...herType(0, 0, 1, 0, { acetylcholine: 1 }, "none"), sides: { L: 0, R: 0, none: 1 }, class: { gustatory: 1 }, subclass: { none: 1 } }, LB1A: herType(1, 0, 0, 23, { serotonin: 1 }, "bitter"), LB1B: herType(0, 1, 1, 0, { serotonin: 1 }, "bitter"), LB3A: herType(1, 0, 1, 0, { acetylcholine: 1 }, "none"),
            LB3B: herType(2, 0, 2, 0, { acetylcholine: 2 }, "sugar"), LB3C: herType(9, 2, 9, 90 / 11, { acetylcholine: 10, glutamate: 1 }, "sugar"), LB3D: herType(5, 0, 5, 0, { acetylcholine: 5 }, "sugar"), LB4A: herType(1, 1, 2, 0, { acetylcholine: 2 }, "none"), LB4B: herType(4, 0, 4, 0, { acetylcholine: 4 }, "sugar") } },
};
/** Whether two JSON values are the same, numbers to nine places; the first place they differ, or null. */
const differ = (a, b, at = "") => { if (typeof a === "number" && typeof b === "number") return near(a, b) ? null : `${at}: ${a} against ${b}`; if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return a === b ? null : `${at}: ${JSON.stringify(a)} against ${JSON.stringify(b)}`;
    const ka = Object.keys(a).sort(), kb = Object.keys(b).sort(); if (Array.isArray(a) !== Array.isArray(b) || !eq(ka, kb)) return `${at}: ${ka.length} against ${kb.length} keys (${ka.filter((k) => !kb.includes(k)).concat(kb.filter((k) => !ka.includes(k))).slice(0, 4)})`;
    for (const k of ka) { const d = differ(a[k], b[k], `${at}.${k}`); if (d) return d; } return null; };

sec("6. 19a: the groups, the sums, the rows, FETCH");
const G0 = T.groupsOf(FILE0), idsOf = (cs) => cs.map((c) => c.bodyId);
ok("his cells by group", eq(Object.fromEntries(Object.entries(G0).map(([k, v]) => [k, idsOf(v)])), { SUGAR: [101, 102, 103, 104, 105, 106, 107], BITTER: [111, 112, 113, 114, 115, 116], WATER: [121, 122], LB3B: [123], MN9: [141, 142], RELAY: [151, 152] }));
const TY = T.typesOf(FILE0);
ok("each type's numbers, in the shape hers have", eq(TY.LB3C, { sides: { L: 3, R: 3, none: 1 }, blank: 1, out: (300 + 30 + 3 + 100 + 80 + 50 + 60 + 50) / 7, nt: { acetylcholine: 5, glutamate: 1, none: 1 }, class: { gustatory: 4, none: 3 }, subclass: { none: 4, sugar: 3 }, receptorType: { Gr64f: 1, none: 6 } })
    && eq(TY.LB2A, { sides: { L: 0, R: 0, none: 0 }, blank: 0, out: null, nt: {}, class: {}, subclass: {}, receptorType: {} }) && eq(Object.keys(TY), LB) && eq(TY.LB3A.sides, { L: 1, R: 1, none: 0 }) && TY.LB3A.blank === 1, JSON.stringify(TY.LB3C.out));
ok("the two-step sums from the middle cells are the hand's, for every type onto the relay and onto MN9", differ(T.pathsOf(FILE0), HAND) === null, differ(T.pathsOf(FILE0), HAND) || "sugar +52 (80 and -28) onto the relay, +304.4 onto MN9");
const m0 = clone(FILE0); m0.middles[1].in = 0;
ok("a cell with no input gives no term", near(T.pathsOf(m0).LB3C.RELAY.d2, -28) && T.pathsOf(m0).LB3C.RELAY.via === 2);
ok("a group's sum is its types'", near(T.groupSum(HAND, "SUGAR", "RELAY"), 52) && near(T.groupSum(HAND, "BITTER", "RELAY"), -82) && near(T.groupSum(HAND, "BITTER", "MN9"), -1.5) && near(T.groupSum(HAND, "BITTER", "RELAY", "e"), 6));
const rowsWith = (f) => { const x = clone(FILE0); f(x); return T.rowsA(x); }, without = (x, ...ids) => { x.cells = x.cells.filter((c) => !ids.includes(c.bodyId)); };
ok("the made-up male's four rows: named, the scale in its bounds, sugar pushes and bitter holds back", eq(T.rowsA(FILE0), { NAMED: true, SCALE: true, "PATH-SUGAR": true, "PATH-BITTER": true }), `k ${FILE0.scale.k.toFixed(3)}`);
ok("NAMED needs three sugar and three bitter cells a side", [101, 104, 111, 114].every((id) => rowsWith((x) => without(x, id)).NAMED === false) && rowsWith((x) => without(x, 107)).NAMED === true);
ok("and exactly one MN9 a side", rowsWith((x) => without(x, 141)).NAMED === false && rowsWith((x) => without(x, 142)).NAMED === false && rowsWith((x) => { x.cells.push({ ...cellOf(142, "MN9"), bodyId: 143 }); }).NAMED === false
    && rowsWith((x) => { x.cells.push({ ...cellOf(142, "MN9"), bodyId: 143, somaSide: null }); }).NAMED === false && rowsWith((x) => { x.cells.find((c) => c.bodyId === 142).somaSide = "R"; }).NAMED === false
    && [141, 142].every((id) => rowsWith((x) => { x.cells.find((c) => c.bodyId === id).somaSide = null; }).NAMED === false));
ok("SCALE is 1.5 to 3.0, both ends in, and NOT WEIGHED without a scale", eq([1.5, 3, 1.4999, 3.0001, null].map((k) => rowsWith((x) => { x.scale.k = k; }).SCALE), [true, true, false, false, null]));
ok("PATH-SUGAR is above 0 and PATH-BITTER below: 0 itself misses both", rowsWith((x) => { x.measures.LB3C.RELAY.d2 = 0; })["PATH-SUGAR"] === false && rowsWith((x) => { x.measures.LB3C.RELAY.d2 = 1e-9; })["PATH-SUGAR"] === true
    && rowsWith((x) => { for (const t of X.groups.BITTER) x.measures[t].RELAY.d2 = 0; })["PATH-BITTER"] === false && rowsWith((x) => { x.measures.LB1A.RELAY.d2 = 48; })["PATH-BITTER"] === false && rowsWith((x) => { x.measures.LB1A.RELAY.d2 = 47.9; })["PATH-BITTER"] === true);
ok("without the relay neither path is weighed, and without a group its own is not", eq(["PATH-SUGAR", "PATH-BITTER"].map((r) => rowsWith((x) => without(x, 151, 152))[r]), [null, null])
    && eq(["PATH-SUGAR", "PATH-BITTER"].map((r) => rowsWith((x) => without(x, ...idsOf(G0.SUGAR)))[r]), [null, true]) && eq(["PATH-SUGAR", "PATH-BITTER"].map((r) => rowsWith((x) => without(x, ...idsOf(G0.BITTER)))[r]), [true, null]));
const RD0 = T.readingsA(FILE0, T.rowsA(FILE0));
ok("what each row stands on is said in its own numbers", eq(RD0.map((r) => r[0]), X.rows["19a"]) && RD0[0][2].startsWith("sugar L 3, R 3, no side 1; bitter L 3, R 3; MN9 L 1, R 1") && RD0[1][2].startsWith(`k = ${FILE0.scale.k.toFixed(4)} over 519 types`)
    && RD0[1][2].includes(`is worth ${(1 / FILE0.scale.k).toFixed(3)} of hers`) && RD0[2][2] === "+52.000 synapses' worth onto the relay (hers +90.000)" && RD0[3][2] === "-82.000 synapses' worth onto the relay (hers -6.000)", RD0[0][2].slice(0, 60));
const RDx = (() => { const x = clone(FILE0); without(x, 151, 152); x.scale = { k: null, types: 12, quartiles: null }; return T.readingsA(x, T.rowsA(x)); })();
ok("and a row that cannot be weighed says why", RDx[0][2].includes("MN9 L 1, R 1 (") && /^only 12 types .* no scale$/.test(RDx[1][2]) && RDx[2][2] === "a group it needs is not named" && RDx[3][2] === "a group it needs is not named");
const shaOf = (f) => shaText(JSON.stringify(f)), recordFor = (f, o = {}) => { const text = JSON.stringify(f), { fetchedAt, ...rest } = f, canonical = shaText(JSON.stringify(rest)); return { round: "fly-day-stage19", section: 31, registeredAt: "364441271", tables: Object.fromEntries(Object.entries(T.SOURCES).map(([k, s]) => [k, { file: s.file, bytes: 1, sha256: s.sha256 }])),
    extracts: [{ sha256: shaText(text), canonical, graph: f.graph.sha256 }, { sha256: shaText("the second run's own second"), canonical, graph: f.graph.sha256 }], circuit: { path: X.files.circuit, sha256: shaText(text) }, graph: { sha256: f.graph.sha256 }, ...o }; };
const RECORD = recordFor(FILE0), CK0 = T.fetchCheck({ circuitText: JSON.stringify(FILE0), record: RECORD });
ok("FETCH holds on the made-up file and its record", CK0.held && CK0.checks.length === 18 && CK0.checks.every((c) => c.held) && eq(CK0.file, FILE0), CK0.checks.filter((c) => !c.held).map((c) => c.name).join(" | ") || `${CK0.checks.length} checks`);
const missed = (r) => r.checks.filter((c) => !c.held).map((c) => c.name), only = (r, re) => !r.held && missed(r).length >= 1 && missed(r).every((m) => re.test(m)), withFile = (f) => { const x = clone(FILE0); f(x); return T.fetchCheck({ circuitText: JSON.stringify(x), record: recordFor(x) }); },
    withRecord = (f) => { const r = clone(RECORD); f(r); return T.fetchCheck({ circuitText: JSON.stringify(FILE0), record: r }); };
const SPOILT = [
    ...Object.keys(T.SOURCES).flatMap((k) => [[`the file's ${k} hash`, withFile((x) => { x.sources[k].sha256 = shaText("x"); }), new RegExp(`^${k}: `)], [`the file's ${k} name`, withFile((x) => { x.sources[k].file = "other"; }), new RegExp(`^${k}: `)], [`the record's ${k} hash`, withRecord((r) => { r.tables[k].sha256 = shaText("x"); }), new RegExp(`^${k}: `)]]),
    ["a weight row not read", withFile((x) => { x.sources.weights.rows--; }), /every row of his weights/], ["another rule", withFile((x) => { x.rules.minInput = 99; }), /section 31's rules/], ["another name", withFile((x) => { x.name = "x"; }), /section 31's rules/],
    ["another round", withRecord((r) => { r.round = "x"; }), /the record is this stage's/], ["another section", withRecord((r) => { r.section = 30; }), /the record is this stage's/], ["another registration", withRecord((r) => { r.registeredAt = "x"; }), /the record is this stage's/],
    ["one run of the extract", withRecord((r) => { r.extracts.pop(); }), /ran twice/], ["three runs of it", withRecord((r) => { r.extracts.push(r.extracts[0]); }), /ran twice/], ["two runs that differ", withRecord((r) => { r.extracts[1].canonical = shaText("y"); }), /ran twice/], ["two graphs that differ", withRecord((r) => { r.extracts[1].graph = shaText("y"); }), /ran twice/],
    ["runs with no hash", withRecord((r) => { r.extracts[0].canonical = r.extracts[1].canonical = "none"; }), /ran twice/], ["graphs with no hash", withFile((x) => { x.graph.sha256 = ""; }), /ran twice|the graph the record names/],
    ["a file that is not the record's", withRecord((r) => { r.circuit.sha256 = shaText("x"); }), /the record's first run/], ["a file that is not the first run's", withRecord((r) => { r.extracts[0].sha256 = shaText("x"); }), /the record's first run/],
    ["a graph that is not the record's", withRecord((r) => { r.graph.sha256 = shaText("x"); }), /the graph the record names/],
    ["a record that names no graph", withRecord((r) => { delete r.graph; }), /the graph the record names/], ["a graph of the record's own, that both runs gave but the file does not name", withRecord((r) => { r.graph.sha256 = r.extracts[0].graph = r.extracts[1].graph = shaText("x"); }), /the graph the record names/],
    ["a graph that neither run gave", withRecord((r) => { r.extracts[0].graph = r.extracts[1].graph = shaText("x"); }), /the graph the record names/],
    ["no cell", withFile((x) => { x.cells = []; }), /name rule makes it/], ["a cell called what it is not", withFile((x) => { x.cells[0].is = "LB1A"; }), /name rule makes it/], ["a clash among the cells", withFile((x) => { x.cells[0].flywireType = "LB1a"; }), /name rule makes it/],
    ["an unnamed cell among them", withFile((x) => { x.cells[0].type = x.cells[0].flywireType = null; x.cells[0].is = null; }), /name rule makes it/],
    ["an MN9 that is no motor neuron", withFile((x) => { x.cells.find((c) => c.bodyId === 141).superclass = "cb_intrinsic"; }), /name rule makes it/], ["a cell of the cord", withFile((x) => { x.cells[0].superclass = "vnc_sensory"; }), /his brain's/], ["a cell with no superclass", withFile((x) => { x.cells[0].superclass = ""; }), /his brain's/], ["or none given", withFile((x) => { x.cells[0].superclass = null; }), /his brain's/],
    ["cells out of order", withFile((x) => { x.cells.reverse(); }), /sorted/], ["a cell twice", withFile((x) => { x.cells.splice(1, 0, clone(x.cells[0])); }), /sorted/], ["middle cells out of order", withFile((x) => { x.middles.reverse(); }), /sorted/], ["a middle cell twice", withFile((x) => { x.middles.push(clone(x.middles[3])); }), /sorted|worked again/],
    ["a sum onto the relay changed", withFile((x) => { x.measures.LB3C.RELAY.d2 += 0.001; }), /worked again/], ["its exciting part changed", withFile((x) => { x.measures.LB1A.RELAY.e += 0.001; }), /worked again/], ["its inhibiting part changed", withFile((x) => { x.measures.LB1A.MN9.i += 0.001; }), /worked again/],
    ["its count of cells changed", withFile((x) => { x.measures.LB4B.RELAY.via = 2; }), /worked again/], ["a type's sum gone", withFile((x) => { delete x.measures.LB2A; }), /worked again/], ["a middle cell's sign changed", withFile((x) => { x.middles[2].nt = "acetylcholine"; }), /worked again/],
    ["a scale that is not the median", withFile((x) => { x.scale.k += 0.001; }), /the scale is the median/], ["a ratio gone", withFile((x) => { x.scale.ratios.pop(); }), /the scale is the median/], ["a type twice", withFile((x) => { x.scale.ratios[1][0] = "MidA"; }), /the scale is the median/],
    ["the relay among the scale's types", withFile((x) => { x.scale.ratios[0][0] = "CB0553"; }), /the scale is the median/], ["two names joined among them", withFile((x) => { x.scale.ratios[0][0] = "A,B"; }), /the scale is the median/], ["a scale of none with 519 types", withFile((x) => { x.scale.k = null; }), /the scale is the median/],
    ["a scale from 499 types", withFile((x) => { x.scale.ratios = x.scale.ratios.slice(0, 499); Object.assign(x.scale, quart(x.scale.ratios.map((r) => r[1]))); }), /the scale is the median/], ["a type more than there are ratios", withFile((x) => { x.scale.types++; }), /the scale is the median/],
    ...[null, -1].map((bad) => [`the least ratio ${bad}`, withFile((x) => { x.scale.ratios.reduce((a, r) => (r[1] < a[1] ? r : a))[1] = bad; }), /the scale is the median/]),
];
ok(`FETCH misses, by its own check alone, for each of ${SPOILT.length} spoiled things`, SPOILT.every(([, r, re]) => only(r, re)), SPOILT.filter(([, r, re]) => !only(r, re)).map(([w, r]) => `${w}: ${missed(r).join(", ") || "HELD"}`).slice(0, 3).join(" | "));
ok("under 500 types with no scale is whole (the scale is then what 31.2 says: none)", withFile((x) => { x.scale.ratios = x.scale.ratios.slice(0, 499); x.scale.k = null; x.scale.types = 499; }).held);
ok("and at 500 there is one", withFile((x) => { x.scale.ratios = x.scale.ratios.slice(0, 500); Object.assign(x.scale, quart(x.scale.ratios.map((r) => r[1]))); }).held && !withFile((x) => { x.scale.ratios = x.scale.ratios.slice(0, 500); x.scale.k = null; x.scale.types = 500; }).held);
const WIRED = clone(FILE0); WIRED.relayBy = "wiring"; for (const c of WIRED.cells.filter((x) => x.is === "CB0553")) { c.type = "MidA"; c.flywireType = null; }
ok("a relay found by its wiring is whole too: central cells with no name of the list, and only then", T.fetchCheck({ circuitText: JSON.stringify(WIRED), record: recordFor(WIRED) }).held
    && only(withFile((x) => { x.relayBy = "wiring"; }), /name rule makes it/) && only((() => { const x = clone(WIRED); x.relayBy = "name"; return T.fetchCheck({ circuitText: JSON.stringify(x), record: recordFor(x) }); })(), /name rule makes it/)
    && only((() => { const x = clone(WIRED); x.cells.find((c) => c.is === "CB0553").superclass = "cb_motor"; return T.fetchCheck({ circuitText: JSON.stringify(x), record: recordFor(x) }); })(), /name rule makes it/));
ok("with no file, or no record, FETCH misses and there is nothing to read", [T.fetchCheck({ circuitText: "{", record: RECORD }), T.fetchCheck({ circuitText: JSON.stringify(FILE0), record: null }), T.fetchCheck({ circuitText: "7", record: RECORD })].every((r) => !r.held && r.file === null && eq(missed(r), ["taste-circuit.json parses, and there is a record"]))
    && !T.fetchCheck({ circuitText: "{}", record: {} }).held);
const Ba = T.brierOf("19a", T.rowsA(FILE0), { fetchHeld: true }), Bm = T.brierOf("19a", { NAMED: false, SCALE: null, "PATH-SUGAR": true, "PATH-BITTER": null }, { fetchHeld: true });
ok("19a's Brier score is over FETCH and its four rows; a row not weighed is left out; a FETCH that misses is scored alone", near(Ba.brier, (0.07 ** 2 + 0.22 ** 2 + 0.2 ** 2 + 0.12 ** 2 + 0.2 ** 2) / 5) && Ba.n === 5 && near(Bm.brier, (0.07 ** 2 + 0.78 ** 2 + 0.12 ** 2) / 3) && eq(Bm.skipped, ["SCALE", "PATH-BITTER"])
    && near(T.brierOf("19a", null, { fetchHeld: false }).brier, 0.93 ** 2) && T.brierOf("19a", null, { fetchHeld: false }).n === 1, `${Ba.brier.toFixed(4)} over 5`);

sec("7. 19b: the arms' numbers, the rows at their bounds, and what must hold of the run");
const SPEC = { "his: sugar": [40, 50, 12000], "his: bitter": [0, 0, 5000], "his: sugar with bitter": [4, 6, 14000], "his: sugar, RELAY silenced": [10, 12, 11000], "his: sugar, unscaled": [60, 80, 500000], "hers: sugar": [50, 70, 15000] };
const runOf = (o = {}) => ({ round: "fly-day-stage19", section: 31, registeredAt: "364441271", kind: "registered", at: "2026-01-01T00:00:00.000Z", node: "v0", cores: 4, workers: 4, seconds: 9, load: { before: [0.1, 0, 0], after: [3.9, 0, 0] }, modules: {},
    inputs: { circuit: shaOf(FILE0), graph: FILE0.graph.sha256, herConnectivity: T.SOURCES.herConnectivity.sha256, herCompleteness: T.SOURCES.herCompleteness.sha256, herAnnotations: T.SOURCES.herAnnotations.sha256 }, k: FILE0.scale.k, steps: 10000,
    nets: { brain: { n: BRAIN.length, E: NET.brain.net.E }, whole: { n: WHOLE.length, E: NET.whole.net.E }, hers: { n: HERS.length, E: HERS_W.length } },
    arms: ARMS.map((a) => { const [L, R, spikes] = { ...SPEC, ...o }[T.armKey(a)] || [1, 2, 3000], one = { SUGAR: a.animal === "hers" ? 11 : a.side ? 3 : 7, BITTER: a.animal === "hers" ? 2 : 6, WATER: 2, LB3B: 1, SHIU20: 20 };
        return { ...a, weight: a.animal === "hers" || a.raw ? 1 : a.times / FILE0.scale.k, cells: { driven: sum(a.drive.map((d) => one[d])), silenced: a.silence ? (a.animal === "his" ? 2 : 3) : 0 }, trials: Array.from({ length: a.seeds }, (_, seed) => ({ seed, mn9: a.name === "Shiu's 20" ? X.h166[seed] : [L, R], spikes, fired: 100, finite: true, seconds: 1 })) }; }) });
const RUN = runOf(), rb = (o) => T.rowsB(runOf(o));
const st = T.statsOf({ trials: [{ mn9: [3, 5], spikes: 10, fired: 4 }, { mn9: [5, 9], spikes: 30, fired: 6 }] });
ok("an arm's numbers: each side's rate, their mean, the least and most of a trial, the spikes and the cells that fired", eq(st, { left: 4, right: 7, rate: 5.5, least: 4, most: 7, spikes: 20, fired: 5, trials: 2 }) && T.statsOf({ trials: [{ mn9: [3, 5], spikes: 10, fired: 4 }] }, { steps: 5000 }).rate === 8);
ok("the made-up run's rows all come", eq(T.rowsB(RUN), { CALM: true, DRIVES: true, "LIKE-HERS": true, SILENT: true, HOLDS: true, "SAME-PAIR": true, RAW: true }));
ok("CALM: each of his four main arms at 75,000 spikes is calm, at 75,001 is not; no other arm counts", ["sugar", "bitter", "sugar with bitter", "sugar, RELAY silenced"].every((k) => rb({ [`his: ${k}`]: [...(SPEC[`his: ${k}`]).slice(0, 2), 75000] }).CALM === true && rb({ [`his: ${k}`]: [...(SPEC[`his: ${k}`]).slice(0, 2), 75001] }).CALM === false)
    && rb({ "his: sugar at ×2": [1, 1, 900000], "his: LB3b": [1, 1, 900000], "hers: bitter": [1, 1, 900000] }).CALM === true);
const oneOff = (key, seed, mn9) => { const r = runOf(); r.arms.find((a) => T.armKey(a) === key).trials[seed].mn9 = mn9; return r; };
ok("DRIVES: 20 Hz over both cells and all ten seeds, and calm", rb({ "his: sugar": [15, 25, 12000] }).DRIVES === true && T.rowsB((() => { const r = runOf({ "his: sugar": [15, 25, 12000] }); r.arms[0].trials[9].mn9 = [15, 24]; return r; })()).DRIVES === false && rb({ "his: sugar": [15, 25, 75001] }).DRIVES === false && rb({ "his: sugar": [40, 0, 12000] }).DRIVES === true);
ok("LIKE-HERS: from half to twice her 60 Hz, both ends in, and calm", eq([[30, 30], [30, 29], [120, 120], [120, 121]].map((m) => rb({ "his: sugar": [...m, 12000] })["LIKE-HERS"]), [true, false, true, false]) && rb({ "his: sugar": [40, 50, 75001] })["LIKE-HERS"] === false && rb({ "hers: sugar": [100, 100, 15000] })["LIKE-HERS"] === false);
ok("SILENT: under 2 Hz, 2 itself misses", eq([[1, 2], [2, 2], [0, 4], [0, 3]].map((m) => rb({ "his: bitter": [...m, 5000] }).SILENT), [true, false, false, true]) && T.rowsB(oneOff("his: bitter", 3, [30, 20])).SILENT === false && T.rowsB(oneOff("his: bitter", 3, [3, 3])).SILENT === true);
ok("HOLDS: at most 0.8 of his own sugar arm's 45 Hz, 36 in", eq([[36, 36], [36, 37], [72, 0]].map((m) => rb({ "his: sugar with bitter": [...m, 14000] }).HOLDS), [true, false, true]));
ok("SAME-PAIR: at most half of it, 22.5 in", eq([[22, 23], [23, 23], [45, 0]].map((m) => rb({ "his: sugar, RELAY silenced": [...m, 14000] })["SAME-PAIR"]), [true, false, true]));
ok("RAW: unscaled, over 75,000 spikes; 75,000 itself misses", rb({ "his: sugar, unscaled": [1, 1, 75000] }).RAW === false && rb({ "his: sugar, unscaled": [1, 1, 75001] }).RAW === true);
ok("if DRIVES misses, HOLDS and SAME-PAIR are not weighed: by its rate or by a runaway", [[10, 10, 12000], [40, 50, 75001]].every((v) => { const r = rb({ "his: sugar": v }); return r.DRIVES === false && r.HOLDS === null && r["SAME-PAIR"] === null; }));
const rdB = T.readingsB(RUN, T.rowsB(RUN)), rdM = (() => { const r = runOf({ "his: sugar": [10, 10, 12000] }); return T.readingsB(r, T.rowsB(r)); })();
ok("what each row stands on is said in its own numbers", eq(rdB.map((r) => r[0]), X.rows["19b"]) && rdB[0][2] === "spikes a trial: sugar 12,000, bitter 5,000, both 14,000, RELAY silenced 11,000 (at most 75,000, 5 times her sugar arm's)" && rdB[1][2].startsWith("MN9 at 45.0 Hz (L 40.0, R 50.0)") && rdB[2][2].startsWith("his 45.0 Hz against her 60.0 Hz (between 30.0 and 120.0")
    && rdB[3][2].startsWith("MN9 at 0.0 Hz") && rdB[4][2] === "sugar with bitter: 5.0 Hz, 0.111 times his sugar arm's (at most 0.8)" && rdB[5][2] === "RELAY silenced: 11.0 Hz, 0.244 times his sugar arm's (at most 0.5)" && rdB[6][2].includes("500,000 spikes a trial (over 75,000"), rdB[4][2]);
ok("and HOLDS and SAME-PAIR say why they are not weighed", /not weighed, because DRIVES missed \(5\.0 Hz against 10\.0 Hz\)/.test(rdM[4][2]) && /not weighed, because DRIVES missed \(11\.0 Hz against 10\.0 Hz\)/.test(rdM[5][2]) && rdM[4][1] === null);
const Bb = T.brierOf("19b", T.rowsB(RUN)), Bn = T.brierOf("19b", rb({ "his: sugar": [10, 10, 12000] }));
ok("19b's Brier score is over its seven rows, without FETCH", near(Bb.brier, sum(X.rows["19b"].map((r) => (1 - FC[r]) ** 2)) / 7) && Bb.n === 7 && Bn.n === 5 && eq(Bn.skipped, ["HOLDS", "SAME-PAIR"]) && near(Bn.brier, (0.28 ** 2 + 0.5 ** 2 + 0.38 ** 2 + 0.12 ** 2 + 0.4 ** 2) / 5), Bb.brier.toFixed(4));
const rck = (run, o = {}) => T.runCheck({ run, file: FILE0, record: RECORD, circuitSha: shaOf(FILE0), ...o }), RC0 = rck(RUN);
ok("the made-up registered run is whole", RC0.held && RC0.checks.length === 8, missed(RC0).join(" | ") || `${RC0.checks.length} checks`);
const runWith = (f) => { const r = runOf(); f(r); return rck(r); };
const BROKEN = [
    ["another round", runWith((r) => { r.round = "x"; }), /registered one/], ["another section", runWith((r) => { r.section = 30; }), /registered one/], ["another registration", runWith((r) => { r.registeredAt = "x"; }), /registered one/], ["a try-out", runWith((r) => { r.kind = "tryout"; }), /registered one/],
    ["another file", runWith((r) => { r.inputs.circuit = shaText("x"); }), /it ran on the file/], ["a file that is not the record's", rck(runOf(), { circuitSha: shaText("x") }), /it ran on the file/], ["another graph", runWith((r) => { r.inputs.graph = shaText("x"); }), /it ran on the file/],
    ["other connections of hers", runWith((r) => { r.inputs.herConnectivity = shaText("x"); }), /it ran on the file/], ["another list of hers", runWith((r) => { r.inputs.herCompleteness = shaText("x"); }), /it ran on the file/], ["other annotations of hers", runWith((r) => { delete r.inputs.herAnnotations; }), /it ran on the file/],
    ["a record of another file", rck(runOf(), { record: { ...RECORD, circuit: { sha256: shaText("x") } } }), /it ran on the file/],
    ["another scale", runWith((r) => { r.k = 2; }), /its scale is the file's|at its rate and weight/], ["another scale, used throughout", runWith((r) => { r.k = 2; r.arms.forEach((a) => { if (a.animal === "his" && !a.raw) a.weight = a.times / 2; }); }), /its scale is the file's/],
    ["a brain of another size", runWith((r) => { r.nets.brain.n++; }), /its three nets/], ["other edges in it", runWith((r) => { r.nets.brain.E--; }), /its three nets/], ["another whole", runWith((r) => { r.nets.whole.E--; }), /its three nets/], ["another brain of hers", runWith((r) => { r.nets.hers.n++; }), /its three nets/],
    ["an arm gone", runWith((r) => { r.arms.splice(9, 1); }), /its arms are|drove and silenced|its seeds|H166/], ["two arms swapped", runWith((r) => { [r.arms[9], r.arms[10]] = [r.arms[10], r.arms[9]]; }), /its arms are/], ["an arm at another rate", runWith((r) => { r.arms[0].hz = 100; }), /its arms are/],
    ["an arm at another weight", runWith((r) => { r.arms[0].weight *= 1.01; }), /its arms are/], ["an arm more", runWith((r) => { r.arms.push(clone(r.arms[0])); }), /its arms are|drove and silenced|its seeds/], ["fewer steps", runWith((r) => { r.steps = 9999; }), /its arms are/], ["a cell not driven", runWith((r) => { r.arms[0].cells.driven--; }), /drove and silenced/], ["one of hers not driven", runWith((r) => { r.arms[20].cells.driven++; }), /drove and silenced/],
    ["a relay cell not silenced", runWith((r) => { r.arms[3].cells.silenced--; }), /drove and silenced/], ["one of hers not silenced", runWith((r) => { r.arms[22].cells.silenced = 1; }), /drove and silenced/], ["a cell silenced for nothing", runWith((r) => { r.arms[0].cells.silenced = 1; }), /drove and silenced/],
    ["a trial gone", runWith((r) => { r.arms[2].trials.pop(); }), /its seeds in order/], ["two seeds swapped", runWith((r) => { r.arms[2].trials.reverse(); }), /its seeds in order/], ["a voltage lost", runWith((r) => { r.arms[2].trials[3].finite = false; }), /its seeds in order/],
    ["half a spike", runWith((r) => { r.arms[2].trials[3].mn9 = [0.5, 1]; }), /its seeds in order/], ["spikes below none", runWith((r) => { r.arms[2].trials[3].spikes = -1; }), /its seeds in order/], ["more cells than spikes", runWith((r) => { r.arms[2].trials[3].fired = 14001; }), /its seeds in order/],
    ["more MN9 spikes than spikes", runWith((r) => { r.arms[2].trials[3].mn9 = [14000, 1]; }), /its seeds in order/], ["an arm without its trials", runWith((r) => { delete r.arms[2].trials; }), /its seeds in order/], ["a trial without its MN9s", runWith((r) => { r.arms[2].trials[3].mn9 = null; }), /its seeds in order/], ["less than no spikes", runWith((r) => { r.arms[2].trials[3].mn9 = [-2, 6]; }), /its seeds in order/],
    ["one MN9 only", runWith((r) => { r.arms[2].trials[3].mn9 = [4]; }), /its seeds in order/], ["three MN9s", runWith((r) => { r.arms[2].trials[3].mn9 = [4, 6, 0]; }), /its seeds in order/],
    ["half a spike in all", runWith((r) => { r.arms[2].trials[3].spikes = 14000.5; }), /its seeds in order/], ["half a cell", runWith((r) => { r.arms[2].trials[3].fired = 99.5; }), /its seeds in order/], ["another whole in cells", runWith((r) => { r.nets.whole.n++; }), /its three nets/], ["other edges of hers", runWith((r) => { r.nets.hers.E++; }), /its three nets/],
    ["one spike off in H166's trials", runWith((r) => { r.arms[23].trials[9].mn9 = [63, 77]; }), /H166's ten trials/],
];
ok(`the run's checks miss, each by its own, for each of ${BROKEN.length} broken things`, BROKEN.every(([, r, re]) => only(r, re)), BROKEN.filter(([, r, re]) => !only(r, re)).map(([w, r]) => `${w}: ${missed(r).join(", ") || "HELD"}`).slice(0, 3).join(" | "));
ok("no run at all does not hold", !rck(null).held && !rck({}).held);
const NOK = (() => { const f = clone(FILE0), r = runOf(); f.scale.k = null; r.k = null; return T.runCheck({ run: r, file: f, record: RECORD, circuitSha: shaOf(FILE0) }); })();
ok("a run without a scale on a file without one does not hold: its scale and its arms' weights both miss", eq(missed(NOK), ["its scale is the file's", "its arms are section 31's 24, each at its rate and weight"]), missed(NOK).join(" | "));
ok("an arm's rate is in its run's own steps", T.armsOf({ steps: 5000, arms: [{ animal: "his", name: "x", trials: [{ mn9: [3, 5], spikes: 10, fired: 4 }] }] })["his: x"].rate === 8);

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
sec("8. the fetch tool's and the runner's pure parts");
const FA = ["--tables", "T", "--shiu", "S", "--her-annotations", "H.tsv", "--graph", "G.bin"];
ok("the fetch's arguments: four are needed, --python has a default, each takes one value once", eq(FT.argsOf(FA), { ok: true, python: "python3", tables: "T", shiu: "S", herAnnotations: "H.tsv", graph: "G.bin" }) && FT.argsOf([...FA, "--python", "p3"]).python === "p3"
    && [0, 2, 4, 6].every((i) => !FT.argsOf(FA.filter((_, j) => j !== i && j !== i + 1)).ok) && !FT.argsOf([...FA, "--what", "x"]).ok && !FT.argsOf([...FA, "--tables", "U"]).ok && !FT.argsOf([...FA, "--python"]).ok && !FT.argsOf(["--tables", "--shiu", ...FA.slice(2)]).ok && !FT.argsOf([]).ok);
const FP = FT.filesOf(FT.argsOf(FA));
ok("where the six files are", eq(FP, { annotations: path.join("T", T.SOURCES.annotations.file), weights: path.join("T", T.SOURCES.weights.file), neurotransmitters: path.join("T", T.SOURCES.neurotransmitters.file), herConnectivity: path.join("S", "Connectivity_783.parquet"), herCompleteness: path.join("S", "Completeness_783.csv"), herAnnotations: "H.tsv" }));
ok("the extract's command: python -I, the six files, the rules as they are here, the name", eq(FT.extractCommand("p3", FP, "o.json", "g.bin"), ["p3", ["-I", "tools/maleCnsTasteExtract.py", "--annotations", FP.annotations, "--weights", FP.weights, "--neurotransmitters", FP.neurotransmitters, "--her-connectivity", FP.herConnectivity,
    "--her-completeness", FP.herCompleteness, "--her-annotations", "H.tsv", "--rules", JSON.stringify(X.rules), "--name", X.name, "--out", "o.json", "--graph", "g.bin"]]));
ok("a file is within a folder if it is the folder or in it, and not if its name only begins the same", eq([["/a/b", "/a/b"], ["/a/b", "/a/b/c/d"], ["/a/b", "/a/bc"], ["/a/b", "/a"], ["/a/b", "/a/b/../c"], ["/a/b", "/a/b/..c"]].map(([d, f]) => FT.within(d, f)), [true, true, false, false, false, true]));
const RUNARGS = ["--registered", "--graph", "G", "--shiu", "S", "--her-annotations", "H"];
ok("the runner's arguments: --registered, his graph and her files; four workers unless told", eq(RN.argsOf(RUNARGS), { graph: "G", shiu: "S", herAnnotations: "H", workers: 4 }) && RN.argsOf([...RUNARGS, "--workers", "2"]).workers === 2
    && [RUNARGS.slice(1), ["--registered", ...RUNARGS], RUNARGS.slice(0, 5), RUNARGS.slice(0, 3).concat(RUNARGS.slice(5)), ["--registered", ...RUNARGS.slice(3)], [...RUNARGS, "--workers", "0"], [...RUNARGS, "--workers", "1.5"], [...RUNARGS, "--workers"], [...RUNARGS, "--seed", "3"], [...RUNARGS, "--graph", "G2"], [...RUNARGS.slice(0, 2), "--shiu", "S"], [...RUNARGS.slice(0, 2), ...RUNARGS.slice(3)], ["--registered", "--graph", "--shiu", ...RUNARGS.slice(3)]]
        .every((a) => threw(() => RN.argsOf(a), /usage|not an argument|whole number/)));
const JB = RN.jobsOf(T.ARMS), inOrder = JB.map((j) => T.ARMS[j.arm]);
ok("the trials: every arm's every seed once, the unscaled arm first and hers last", JB.length === 165 && new Set(JB.map((j) => `${j.arm}/${j.seed}`)).size === 165 && T.ARMS.every((a, i) => eq(JB.filter((j) => j.arm === i).map((j) => j.seed), Array.from({ length: a.seeds }, (_, s) => s)))
    && inOrder.slice(0, 5).every((a) => a.raw) && inOrder.slice(5, 15).every((a) => a.net === "whole") && inOrder.slice(15, 30).every((a) => a.times > 1) && inOrder.slice(-50).every((a) => a.animal === "hers"));
const TREE = { "a/one.mjs": 'import x from "./two.mjs";\nimport { a,\n  b } from \'../b/three.js\'\nexport * from "./four.mjs"\nimport "node:fs"\nimport fs from "node:fs";\nconst s = await import("./never.mjs");', "a/two.mjs": 'import "./one.mjs"\nimport "./six.mjs"\n', "a/four.mjs": "", "a/six.mjs": "", "b/three.js":
    "export function f(a) {\n  return a\n}\n\n/**\n * @import {T} from '../b/types.js'\n */\nexport const g = 1\nexport { h } from './five.js'\n", "b/five.js": "x" };
const MT = RN.modulesOf(["a/one.mjs"], (rel) => { if (!(rel in TREE)) throw new Error(`${rel} is asked for`); return Buffer.from(TREE[rel]); });
ok("the modules a run hashes: every file it imports, and theirs, and no file that only a comment names", eq(Object.keys(MT), ["a/four.mjs", "a/one.mjs", "a/six.mjs", "a/two.mjs", "b/five.js", "b/three.js"]) && Object.keys(MT).every((k) => MT[k] === shaText(TREE[k])));
const MR = Object.keys(RN.modulesOf([...RN.ENTRY]));
ok("the runner's own: itself, the module, the stepper, her reader and the parquet reader", ["tools/flyTasteRun.mjs", "tools/flyEarFetch.mjs", "brain/flyTaste.mjs", "brain/flyEar.mjs", "brain/lifShiuWgsl.mjs", "brain/flywireData.mjs", "vendor/hyparquet/src/index.js"].every((m) => MR.includes(m)) && MR.length >= 30, `${MR.length} files`);
const hisIx = new Map(BRAIN.map((id, i) => [id, i])), wantCells = { SUGAR: [101, 102, 103, 104, 105, 106, 107], BITTER: [111, 112, 113, 114, 115, 116], WATER: [121, 122], LB3B: [123], L: [101, 102, 103], R: [104, 105, 106] };
const planOf = (a) => T.cellsOf(a, { file: FILE0, index: a.animal === "his" ? (a.net === "whole" ? NET.whole.at : hisIx) : herIndex, her: HG }), wantPlan = (a) => { const at = a.net === "whole" ? NET.whole.at : hisIx, i = (ids) => ids.map((id) => at.get(id));
    return a.animal === "his" ? { drive: i(a.side ? wantCells[a.side] : a.drive.flatMap((d) => wantCells[d])), silence: a.silence ? i([151, 152]) : [], mn9: i([142, 141]) } : { drive: a.drive.flatMap((d) => HG[d]), silence: a.silence ? HG.RELAY : [], mn9: HG.MN9 }; };
ok("which cells each arm drives, silences and reads, MN9 left (142) then right (141)", ARMS.every((a) => eq(planOf(a), wantPlan(a))), ARMS.filter((a) => !eq(planOf(a), wantPlan(a))).map(T.armKey).join(" | "));
ok("a cell that is not in the arm's net stops it", threw(() => T.cellsOf(ARMS[0], { file: FILE0, index: new Map([...hisIx].filter(([id]) => id !== 104)), her: HG }), /a cell of "his: sugar" is not in its net/) && threw(() => T.cellsOf(ARMS[3], { file: FILE0, index: new Map([...hisIx].filter(([id]) => id !== 152)), her: HG }), /not in its net/)
    && threw(() => T.cellsOf(ARMS[1], { file: { ...FILE0, cells: FILE0.cells.filter((c) => c.bodyId !== 141) }, index: hisIx, her: HG }), /not in its net/));

sec("9. the two readers, on the made-up file and run");
const R19a = RA.readStage19a({ circuitText: JSON.stringify(FILE0N()), record: recordFor(FILE0N()) }), at19 = (re) => R19a.lines.filter((l) => re.test(l));
function FILE0N() { const f = clone(FILE0); f.names = [nameRow("LB3c", "LB3c", "cb_sensory", "gustatory", "sugar", "Gr64f", 1, 0, 0)]; return f; }
ok("19a's reader: FETCH, then the four rows as registered, then the score", R19a.fetch.held && eq(R19a.rows, { NAMED: true, SCALE: true, "PATH-SUGAR": true, "PATH-BITTER": true }) && at19(/^FETCH \(integrity, forecast 0\.93\): CAME \(18 checks\)$/).length === 1 && at19(/^NAMED \(forecast 0\.78\): CAME: sugar L 3, R 3/).length === 1
    && at19(/^SCALE \(forecast 0\.8\): CAME: k = /).length === 1 && at19(/^PATH-SUGAR \(forecast 0\.88\): CAME: \+52\.000/).length === 1 && at19(/^PATH-BITTER \(forecast 0\.8\): CAME: -82\.000/).length === 1 && at19(/^BRIER 0\.0295 over 5 \(FETCH 0\.0049, NAMED 0\.0484, SCALE 0\.0400, PATH-SUGAR 0\.0144, PATH-BITTER 0\.0400\)$/).length === 1, at19(/^BRIER/)[0]);
ok("it says that 19b runs, and only when the cells are named and there is a scale", at19(/^NEXT: 19b runs/).length === 1 && [(f) => without(f, 101), (f) => { f.scale = { ...f.scale, k: null, types: 499, quartiles: null, ratios: f.scale.ratios.slice(0, 499) }; }].every((spoilIt) => { const f = FILE0N(); spoilIt(f); f.measures = T.pathsOf(f); const r = RA.readStage19a({ circuitText: JSON.stringify(f), record: recordFor(f) });
    return r.fetch.held && r.lines.some((l) => /^NEXT: 19b WAITS/.test(l)) && !r.lines.some((l) => /19b runs/.test(l)); }));
ok("it reports both animals' types side by side", at19(/^  LB3C his : L 3, R 3, no side 1; 1 with no output; 96\.1 synapses out a cell; two-step onto the relay \+52\.00 \(\+80\.00 and -28\.00 through 3 cells\), onto MN9 \+304\.40; acetylcholine 5, glutamate 1, none 1; class gustatory 4, none 3; subclass none 4, sugar 3; receptor Gr64f 1, none 6$/).length === 1
    && at19(/^  LB3C hers: L 9, R 2, no side 0; 9 with no output; 8\.2 synapses out a cell; two-step onto the relay \+90\.00/).length === 1 && at19(/^  LB\d[A-E] his /).length === 14 && at19(/^  LB\d[A-E] hers/).length === 14, at19(/LB3C his/)[0]);
ok("and the rest that 31.2 lists: the relay, the scale's other cuts, right over left, the clash, the cells left out, the names", at19(/the relay was found by name \(CB0553\); it gives 7\.3% of his MN9's input, 67\.5% of hers/).length === 1 && at19(/excite MN9 most, his: MidA 800 \(2\), CB0553 90 \(1\)/).length === 1 && at19(/and hers: CB0553 135 \(2\), MidA 10 \(1\)/).length === 1
    && at19(/over every class: .* over 522 types .* beside the sugar and bitter cells: 1\.800 over 5 types .* 523 of her types could have counted \(1 joined/).length === 1 && at19(/right over left.*his .* over 518 types.*hers 1\.100 over 522 types/).length === 1 && at19(/clashes: 1; 131 LB3c \/ LB1a/).length === 1
    && at19(/left out: 3; 135 LB3C \(null\): not a body of his brain; 136 .*; 137 MN9 \(cb_intrinsic\): not a motor neuron/).length === 1 && at19(/^    LB3c \/ LB3c, cb_sensory, gustatory, sugar, Gr64f: 1, 0, 0$/).length === 1 && at19(/^  his brain: /)[0].includes(`${BRAIN.length} bodies, ${NET.brain.net.E} edges`), at19(/relay was found/)[0]);
const RMISS = RA.readStage19a({ circuitText: JSON.stringify(FILE0N()), record: RECORD });
ok("if FETCH misses it says which check, reads nothing else and scores FETCH alone", !RMISS.fetch.held && RMISS.rows === null && RMISS.brier.n === 1 && near(RMISS.brier.brier, 0.93 ** 2) && RMISS.lines.some((l) => /a check of FETCH does not hold: the file read here is the record's first run/.test(l)) && RMISS.lines.some((l) => /MISSED: nothing else is read/.test(l))
    && !RMISS.lines.some((l) => /NAMED|SCALE|PATH|LB3C|NEXT/.test(l.replace(/^BRIER.*/, ""))), RMISS.lines.at(-1));
const RNW = (() => { const f = FILE0N(); without(f, 151, 152); f.measures = T.pathsOf({ middles: [] }); f.middles = []; f.relayShare = null; f.relayType = null; f.ontoMn9 = []; f.relayBy = "nothing"; return RA.readStage19a({ circuitText: JSON.stringify(f), record: recordFor(f) }); })();
ok("a row that needs an unnamed group is said to be NOT WEIGHED", RNW.fetch.held && eq(RNW.brier.skipped, ["PATH-SUGAR", "PATH-BITTER"]) && RNW.lines.some((l) => /^PATH-SUGAR \(forecast 0\.88\): NOT WEIGHED: a group it needs is not named$/.test(l)) && RNW.lines.some((l) => /; NOT WEIGHED: PATH-SUGAR, PATH-BITTER$/.test(l)), RNW.lines.find((l) => /^BRIER/.test(l)));
const rd19b = (run, o = {}) => RB.readStage19b({ runText: JSON.stringify(run), circuitText: JSON.stringify(FILE0), record: RECORD, ...o }), R19b = rd19b(RUN), atb = (re) => R19b.lines.filter((l) => re.test(l));
ok("19b's reader: eight checks, seven rows, their score, what it says, and every arm", R19b.held && atb(/^  holds: /).length === 8 && X.rows["19b"].every((r) => atb(new RegExp(`^${r} \\(forecast ${FC[r]}\\): CAME: `)).length === 1) && atb(/^BRIER 0\.1371 over 7 \(CALM 0\.0784, DRIVES 0\.2500, LIKE-HERS 0\.3844, SILENT 0\.0144, HOLDS 0\.0100, SAME-PAIR 0\.0625, RAW 0\.1600\)$/).length === 1
    && atb(/^DRIVES, SILENT and HOLDS all came: the published result holds on a second animal's wiring/).length === 1 && ARMS.every((a) => R19b.lines.some((l) => l.startsWith(`  ${T.armKey(a)} [`))), atb(/^BRIER/)[0]);
ok("an arm's line: its cells, rate, weight, trials, MN9 and spikes", atb(/^  his: sugar, RELAY silenced \[7 driven, 2 silenced, 150 Hz, weight ×0\.\d{3}, 10 trials\]: MN9 11\.0 \(L 10\.0, R 12\.0; trials 11\.0 to 11\.0\); 11,000 spikes a trial from 100 cells$/).length === 1
    && atb(/^  hers: Shiu's 20 \[20 driven, 150 Hz, weight ×1\.000, 10 trials\]: MN9 67\.5 \(L 57\.7, R 77\.2; trials 62\.0 to 70\.5\)/).length === 1, atb(/Shiu's 20 \[/)[0]);
ok("if a check misses it reads nothing: no row, no rate, no score", [rd19b(runWithout((r) => { r.arms[23].trials[0].mn9 = [60, 81]; })), rd19b(RUN, { record: { ...RECORD, round: "x" } }), rd19b(RUN, { runText: "{" })].every((r) => !r.held && r.rows === null && r.brier === null && r.lines.some((l) => /DOES NOT HOLD/.test(l)) && r.lines.at(-1) === "NOTHING IS READ: a check does not hold."
    && !r.lines.some((l) => /Hz|BRIER|CAME|MISSED|spikes a trial/.test(l))));
function runWithout(f) { const r = runOf(); f(r); return r; }
const says = (o) => RB.saysOf({ CALM: true, DRIVES: true, "LIKE-HERS": true, SILENT: true, HOLDS: true, "SAME-PAIR": true, RAW: true, ...o });
ok("what the read may say is 31.3's", /^DRIVES, SILENT and HOLDS all came/.test(says({ "LIKE-HERS": false, "SAME-PAIR": false, RAW: false })) && /^CALM missed: at this scale the model tips over/.test(says({ CALM: false, DRIVES: false })) && /^CALM missed/.test(says({ CALM: false })) && /^DRIVES missed while CALM came/.test(says({ DRIVES: false, HOLDS: null }))
    && /but not SILENT \(silence under bitter alone\): only a part/.test(says({ SILENT: false })) && /but not HOLDS \(bitter holding sugar back\): only/.test(says({ HOLDS: false })) && /SILENT \(.*\) or HOLDS/.test(says({ SILENT: false, HOLDS: false })));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Sections 10 to 12: python3 -I with numpy and pyarrow, on made-up tables
const py = spawnSync("python3", ["-I", "-c", "import numpy, pyarrow, pyarrow.feather, pyarrow.ipc, pyarrow.parquet"], { encoding: "utf8" });
if (py.status !== 0) { skipped += 3; console.log("\n10. to 12.\n  SKIP  python3 has no numpy or no pyarrow here: tools/maleCnsTasteExtract.py, the whole fetch and the whole run are not checked by this run"); finish(); }
const SCR = path.join(TMP, "scripts"), TAB = path.join(TMP, "tables"), SHIU = path.join(TMP, "shiu"), ROOT = path.join(TMP, "root"), VAR = path.join(TMP, "variants"), CACHE = path.join(TMP, "cache");
for (const d of [SCR, TAB, SHIU, VAR, CACHE, path.join(ROOT, "vendor", "male-cns"), path.join(ROOT, "brain")]) fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(path.join(SCR, "mk.py"), ["import json, sys", "import pyarrow as pa, pyarrow.feather as pf, pyarrow.parquet as pq", "T = {'int64': pa.int64(), 'int32': pa.int32(), 'string': pa.string(), 'bool': pa.bool_()}",
    "for t in json.load(open(sys.argv[1])):", "    table = pa.table({c: pa.array(v, type=T[k]) for c, k, v in t['columns']})",
    "    pq.write_table(table, t['file'], row_group_size=400) if t['file'].endswith('.parquet') else pf.write_feather(table, t['file'], compression='uncompressed', chunksize=t.get('chunk'))", "print('mk ok')", ""].join("\n"));
const annTable = (bodies) => { const bs = [...bodies].reverse(), col = (k) => bs.map((b) => nz(b[k])); return [["superclass", "string", col(5)], ["rootSide", "string", col(4)], ["type", "string", col(1)], ["bodyId", "int64", col(0)], ["flywireType", "string", col(2)], ["somaSide", "string", col(3)],   // the columns and the bodies in no useful order
    ["class", "string", col(7)], ["subclass", "string", col(8)], ["receptorType", "string", col(9)], ["statusLabel", "string", bs.map(() => "Traced")], ["instance", "string", bs.map(() => null)], ["synonyms", "string", bs.map(() => "x")]]; };
const ntTable = (bodies) => { const bs = [...bodies.filter((b) => b[0] !== 171), [172], [172], [900001]]; return [["consensus_nt", "string", bs.map((b) => (b.length > 1 ? b[6] : "gaba"))], ["body", "int64", bs.map((b) => b[0])], ["predicted_nt", "string", bs.map(() => "gaba")]]; };   // 171 has no row; a body with no superclass has two
const wTable = (W) => { const es = [...W].reverse(); return [["weight", "int32", es.map((e) => e[2])], ["body_post", "int64", es.map((e) => e[1])], ["type_pre", "string", es.map(() => null)], ["body_pre", "int64", es.map((e) => e[0])]]; };
const conTable = (W, at = herIndex) => [["Excitatory x Connectivity", "int64", W.map((e) => e[2])], ["Postsynaptic_Index", "int64", W.map((e) => at.get(e[1]) ?? e[1])], ["Connectivity", "int64", W.map((e) => Math.abs(e[2]))], ["Presynaptic_Index", "int64", W.map((e) => at.get(e[0]) ?? e[0])]];
const csvOf = (ids) => `root_id,Completed\n${ids.map((id) => `${id},True`).join("\n")}\n`;
const tp = { annotations: path.join(TAB, T.SOURCES.annotations.file), weights: path.join(TAB, T.SOURCES.weights.file), neurotransmitters: path.join(TAB, T.SOURCES.neurotransmitters.file), herConnectivity: path.join(SHIU, T.SOURCES.herConnectivity.file), herCompleteness: path.join(SHIU, T.SOURCES.herCompleteness.file), herAnnotations: path.join(SHIU, T.SOURCES.herAnnotations.file) };
const v = (name) => path.join(VAR, name), WIRE = HIS.map((b) => (b[0] === 151 ? [151, "Zed", ...b.slice(2)] : b[0] === 152 ? [152, "Abe", null, ...b.slice(3)] : b)), noSc = HIS.map((b) => [...b.slice(0, 5), null, ...b.slice(6)]);
WIRE.push([167, "MidA", "LB3a", "R", "L", "cb_intrinsic", "acetylcholine", null, null, null], [168, "MidA", null, "R", "R", "cb_ascending", "acetylcholine", null, null, null]);   // a MidA cell that the list calls LB3a: it stays LB3a; and one that is not central
const WIRE_W = HIS_W.map((e) => (e[0] === 152 && e[1] === 142 ? [152, 142, 90] : e));                                                                             // Abe gives MN9 as much as Zed: the tie goes by name
const TABLES = [
    { file: tp.annotations, columns: annTable(HIS) }, { file: tp.neurotransmitters, columns: ntTable(HIS) }, { file: tp.weights, columns: wTable(HIS_W), chunk: 97 }, { file: v("w-wire.feather"), columns: wTable(WIRE_W), chunk: 97 }, { file: tp.herConnectivity, columns: conTable(HERS_W) },
    { file: v("ann-wire.feather"), columns: annTable(WIRE) }, { file: v("ann-no-ends.feather"), columns: annTable(WIRE.filter((b) => ![141, 142].includes(b[0]))) }, { file: v("ann-empty.feather"), columns: annTable([]) }, { file: v("ann-twice.feather"), columns: annTable([...HIS, HIS.find((b) => b[0] === 135)]) }, { file: v("ann-no-class.feather"), columns: annTable(noSc) },
    { file: v("nt-twice.feather"), columns: ntTable([...HIS, HIS.find((b) => b[0] === 141)]) }, { file: v("w-empty.feather"), columns: wTable([]), chunk: 97 }, { file: v("w-zero.feather"), columns: wTable([...HIS_W, [101, 162, 0]]), chunk: 97 }, { file: v("w-null.feather"), columns: wTable([...HIS_W, [101, 162, null]]), chunk: 97 },
    { file: v("con-over.parquet"), columns: conTable([...HERS_W, [0, HERS.length, 4]]) }, { file: v("con-under.parquet"), columns: conTable([...HERS_W, [-1, 0, 4]]) },
];
fs.writeFileSync(path.join(SCR, "tables.json"), JSON.stringify(TABLES.map((t) => ({ ...t, file: t.file.replace(/\\/g, "/") }))));   // slashes: Python takes them on every system
const mk = spawnSync("python3", ["-I", path.join(SCR, "mk.py"), path.join(SCR, "tables.json")], { encoding: "utf8" }); if (mk.status !== 0) throw new Error(`mk.py: ${mk.stderr}`);
fs.writeFileSync(tp.herCompleteness, csvOf(herIds)); fs.writeFileSync(v("com-twice.csv"), csvOf([...herIds, herIds[3]]));
fs.writeFileSync(tp.herAnnotations, herTsv.replace("\t1\t", '\t"1\t')); fs.writeFileSync(v("her-ann-twice.tsv"), `${herTsv}${tsvRow(HERS[4])}\n`);                 // a stray quote in the first row must not swallow the rest

sec("10. the whole fetch on the made-up tables: the extract's file against the one worked here, and his graph byte for byte");
const PINS = Object.fromEntries(Object.entries(tp).map(([k, p]) => [k, { file: T.SOURCES[k].file, sha256: shaFile(p) }])), GRAPH = path.join(CACHE, "graph.bin"), FARGS = ["--tables", TAB, "--shiu", SHIU, "--her-annotations", tp.herAnnotations, "--graph", GRAPH], said = [];
const REC = await FT.main(FARGS, { root: ROOT, pins: PINS, log: (l) => said.push(l) }), circuitText = fs.readFileSync(path.join(ROOT, X.files.circuit), "utf8"), GOT = JSON.parse(circuitText);
ok("it writes the file, the record and the graph, and leaves nothing else", eq(fs.readdirSync(CACHE), ["graph.bin"]) && eq(fs.readdirSync(path.join(ROOT, "brain")), ["flyDay-stage19.fetch.json"]) && eq(fs.readdirSync(path.join(ROOT, "vendor", "male-cns")), ["taste-circuit.json"]) && eq(JSON.parse(fs.readFileSync(path.join(ROOT, X.files.fetch), "utf8")), REC));
const wantBytes = bytesOf(WHOLE, NET.whole.es, WHOLE.map((id) => (inBrain(id) ? 1 : 0))), gotBytes = fs.readFileSync(GRAPH);
ok("his graph is the one worked here, byte for byte: every classed body in order, every edge between two of them with its sign, and which are his brain's", Buffer.compare(wantBytes, gotBytes) === 0, `${gotBytes.length} bytes, ${WHOLE.length} bodies, ${NET.whole.net.E} edges`);
const WANT = { ...clone(FILE0), fetchedAt: GOT.fetchedAt, license: GOT.license, citation: GOT.citation, names: GOT.names, graph: { ...FILE0.graph, sha256: shaFile(GRAPH), bytes: wantBytes.length },
    sources: Object.fromEntries(Object.entries(PINS).map(([k, x]) => [k, { ...x, ...({ annotations: { rows: HIS.length }, weights: { rows: HIS_W.length }, herConnectivity: { rows: HERS_W.length }, herCompleteness: { rows: HERS.length } }[k] || {}) }])) };
ok("the file is the one worked here in every number and name", differ(GOT, WANT) === null, differ(GOT, WANT) || `${GOT.cells.length} cells, ${GOT.middles.length} between, k ${GOT.scale.k.toFixed(4)} over ${GOT.scale.types} types`);
ok("its licence and its sources' authors are said, and when it was made", /^CC-BY-4\.0/.test(GOT.license) && ["Shiu et al. 2024", "Dorkenwald et al. 2024", "Schlegel et al. 2024", "Matsliah et al. 2024", "Berg et al. 2026", "Tastekin et al. 2026", "Janelia FlyEM"].every((c) => GOT.citation.includes(c)) && Math.abs(Date.now() - Date.parse(GOT.fetchedAt)) < 3600000);
ok("it holds none of her neurons: not one of her ids is in it", !herIds.some((id) => circuitText.includes(id)));
const nameSum = (f) => sum(GOT.names.filter(f).map((x) => x.L + x.R + x.none)), nrow = (t, fw) => GOT.names.filter((x) => x.type === t && x.flywireType === fw);
ok("the table of names holds the 35 bodies whose name or label is near the list's, by the root's side, and no other", nameSum(() => true) === 35 && eq(nrow("LB3c", "LB3c"), [nameRow("LB3c", "LB3c", "cb_sensory", "gustatory", "sugar", "Gr64f", 1, 0, 0)]) && eq(nrow("LB3c", null).map((x) => [x.superclass, x.L, x.R, x.none]).sort(), [[null, 1, 0, 0], ["cb_sensory", 0, 1, 1], ["vnc_sensory", 0, 1, 0]])
    && nrow("TPX", null).length === 1 && nrow("TPY", null).length === 1 && nrow("LB4a", null).length === 1 && nrow("xLB3c", null).length === 1 && nrow("LB3", null).length === 1 && nrow(null, "CB 0553").length === 1 && nrow("MidA", null).length === 0, `${nameSum(() => true)} bodies in ${GOT.names.length} rows`);
ok("the record: the six files, the two runs, the file's and the graph's hashes, and the versions", eq(Object.keys(REC.tables), Object.keys(T.SOURCES)) && Object.entries(REC.tables).every(([k, x]) => x.file === T.SOURCES[k].file && x.sha256 === PINS[k].sha256 && x.bytes === fs.statSync(tp[k]).size) && REC.extracts.length === 2 && REC.extracts[0].canonical === REC.extracts[1].canonical
    && REC.extracts[0].graph === REC.extracts[1].graph && REC.circuit.sha256 === shaText(circuitText) && REC.circuit.bytes === Buffer.byteLength(circuitText) && REC.graph.sha256 === shaFile(GRAPH) && REC.graph.bytes === gotBytes.length && REC.registeredAt === "364441271" && /^Python 3/.test(REC.python) && !!REC.numpy && !!REC.pyarrow && REC.node === process.version);
ok("nothing it prints, or puts in the record as printed, is about taste", said.length >= 9 && [...said, ...REC.extracts.map((e) => e.printed)].every((l) => !/LB\d|MN9|CB0553|sugar|bitter|relay|scale|\bk\b|named|cells/i.test(l)) && said.some((l) => /NOT READ: tools\/flyDayStage19aAgg\.mjs/.test(l)) && !JSON.stringify(REC).includes(TMP), said.at(-2).slice(0, 120));
const soft = (x) => { const r = T.fetchCheck(x), checks = r.checks.filter((c) => !/is the pinned one$|every row of his weights/.test(c.name)); return { held: checks.every((c) => c.held), checks, file: r.file }; };     // FETCH without the seven checks that only the release's own tables can pass
ok("FETCH holds on the fetch's own file but for the pins and the row count, which these tables cannot have", soft({ circuitText, record: REC }).held && missed(T.fetchCheck({ circuitText, record: REC })).length === 7, missed(soft({ circuitText, record: REC })).join(" | "));
const elsewhere = path.join(TMP, "root2"); for (const d of ["vendor/male-cns", "brain"]) fs.mkdirSync(path.join(elsewhere, d), { recursive: true });
const bare = { root: elsewhere, pins: PINS, log: () => {} }, G2 = path.join(CACHE, "g2.bin"), F2 = [...FARGS.slice(0, 7), G2], nothing = () => fs.readdirSync(path.join(elsewhere, "brain")).length === 0 && fs.readdirSync(path.join(elsewhere, "vendor", "male-cns")).length === 0 && eq(fs.readdirSync(CACHE), ["graph.bin"]);
const faked = (texts) => { let i = 0; return async ([, args]) => { const k = i++; fs.writeFileSync(args[args.indexOf("--out") + 1], texts[k][0]); fs.writeFileSync(args[args.indexOf("--graph") + 1], texts[k][1]); return { status: 0, said: "ok" }; }; };
const oneOnly = (rel) => { const d = path.join(TMP, `only-${path.basename(rel)}`); fs.mkdirSync(path.dirname(path.join(d, rel)), { recursive: true }); fs.writeFileSync(path.join(d, rel), "x"); return d; };
const REFUSED = [["no arguments", [], bare, /usage/], ["a file of cells that is there already", F2, { ...bare, root: oneOnly(X.files.circuit) }, /is there already/], ["a record that is there already", F2, { ...bare, root: oneOnly(X.files.fetch) }, /is there already/], ["a graph that is there already", FARGS, bare, /is there already/], ["a graph inside the repo", [...FARGS.slice(0, 7), path.join(ENG, "g.bin")], bare, /inside the repo/],
    ["a file that is not the pinned one", F2, { ...bare, pins: { ...PINS, herAnnotations: { ...PINS.herAnnotations, sha256: shaText("x") } } }, /not the pinned one: nothing is written/], ["a file that is not there", ["--tables", VAR, ...F2.slice(2)], bare, /is not there/], ["an extract that stops", F2, { ...bare, run: async () => ({ status: 2, said: "STOP: why" }) }, /exited 2: STOP: why/],
    ["two extracts that differ", F2, { ...bare, run: faked([['{"a":1}', "g"], ['{"a":2}', "g"]]) }, /the two extracts differ/], ["two graphs that differ", F2, { ...bare, run: faked([['{"a":1}', "g"], ['{"a":1}', "h"]]) }, /the two extracts differ/]];
const refused = []; for (const [what, args, o, re] of REFUSED) refused.push([what, await threwLater(() => FT.main(args, o), re) && nothing()]);
ok(`it stops, writing nothing, for each of ${REFUSED.length} things`, refused.every(([, x]) => x), refused.filter(([, x]) => !x).map(([w]) => w).join(" | "));
ok("two files that differ only in when they were made are the same", await (async () => { await FT.main(F2, { ...bare, run: faked([['{"fetchedAt":"a","b":1}', "g"], ['{"fetchedAt":"b","b":1}', "g"]]) }); const t = fs.readFileSync(path.join(elsewhere, X.files.circuit), "utf8"); return t === '{"fetchedAt":"a","b":1}' && fs.readFileSync(G2, "utf8") === "g"; })());

sec("11. the extract's other ways, and where it stops");
const xrun = (name, o = {}, rules = X.rules) => new Promise((done) => { const out = v(`${name}.json`), g = v(`${name}.bin`), files = { ...tp, ...o }, [prog, args] = FT.extractCommand("python3", files, out, g), a = [...args]; a[a.indexOf("--rules") + 1] = JSON.stringify(rules);
    let text = ""; const p = spawn(prog, a, { cwd: ENG }); p.stdout.on("data", (d) => { text += d; }); p.stderr.on("data", (d) => { text += d; }); p.on("close", (status) => done({ status, said: text, wrote: fs.existsSync(out), file: fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")) : null })); });
const pool = async (jobs, k = 4) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: k }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
const { top, ...LACKING } = X.rules;
const STOPS = [["the rules lack a key", {}, /the rules lack top/, LACKING], ["the annotations hold no body", { annotations: v("ann-empty.feather") }, /hold no body/], ["a body is in the annotations twice", { annotations: v("ann-twice.feather") }, /in the annotations twice/], ["no body has a superclass", { annotations: v("ann-no-class.feather") }, /no body has a superclass/],
    ["a classed body is in the transmitter table twice", { neurotransmitters: v("nt-twice.feather") }, /in the transmitter table twice/], ["the weights table holds no row", { weights: v("w-empty.feather") }, /holds no row/], ["a weight between two classed bodies is 0", { weights: v("w-zero.feather") }, /has a weight below 1/], ["one is missing", { weights: v("w-null.feather") }, /has a weight below 1/],
    ["one of her neurons is listed twice", { herCompleteness: v("com-twice.csv") }, /in the completeness list twice/], ["one of her connections is past her last neuron", { herConnectivity: v("con-over.parquet") }, /out of range/], ["one is before her first", { herConnectivity: v("con-under.parquet") }, /out of range/], ["one of her neurons is annotated twice", { herAnnotations: v("her-ann-twice.tsv") }, /in the annotations twice/]];
const [WI, NO, FEW, JUST, ...ST] = await pool([() => xrun("wire", { annotations: v("ann-wire.feather"), weights: v("w-wire.feather") }), () => xrun("no-ends", { annotations: v("ann-no-ends.feather") }), () => xrun("few", {}, { ...X.rules, minTypes: 520 }), () => xrun("just", {}, { ...X.rules, minTypes: 519 }), ...STOPS.map(([, o, , rules], i) => () => xrun(`stop${i}`, o, rules || X.rules))]);
// with no cell named CB0553: MidA excites MN9 most (800 of its synapses), so its two cells are the relay. 162 gives 164 25 of its synapses, and has 500 in, so sugar comes to -80 x 25 / 500 = -4, LB1a to -10, LB1b to -2, LB1d to -3, LB3b to -3.5
ok("a relay no cell is named for is the central type that excites MN9 most, and it says so; its cells keep the names they have", WI.status === 0 && WI.file.relayBy === "wiring" && WI.file.relayType === "MidA" && eq(WI.file.cells.filter((c) => c.is === "CB0553").map((c) => [c.bodyId, c.type]), [[161, "MidA"], [164, "MidA"]]) && WI.file.cells.find((c) => c.bodyId === 167).is === "LB3A" && WI.file.cells.every((c, i, all) => i === 0 || all[i - 1].bodyId < c.bodyId)
    && eq(LB.map((t) => WI.file.measures[t].RELAY.d2), [-10, -2, 0, -3, 0, 0, 0, 0, 0, -3.5, -4, 0, 0, 0]) && near(WI.file.relayShare, 800 / 2730) && eq(WI.file.ontoMn9, [["MidA", 800, 2], ["Abe", 90, 1], ["Zed", 90, 1], ["S003", 10, 2]]), WI.file ? WI.file.measures.LB3C.RELAY.d2 : WI.said.slice(-200));
ok("with no MN9 and no named relay there is none: every sum is 0, and it says nothing found it", NO.status === 0 && NO.file.relayBy === "nothing" && NO.file.relayType === null && NO.file.relayShare === null && NO.file.middles.length === 0 && LB.every((t) => ["RELAY", "MN9"].every((G) => NO.file.measures[t][G].d2 === 0 && NO.file.measures[t][G].via === 0)) && !NO.file.cells.some((c) => c.is === "CB0553"), NO.said.slice(-160));
ok("under the least number of types there is no scale, and at that number there is", FEW.file.scale.k === null && FEW.file.scale.types === 519 && FEW.file.scale.quartiles === null && FEW.file.scale.ratios.length === 519 && near(JUST.file.scale.k, FILE0.scale.k), `519 types: under 520 ${FEW.file.scale.k}, at 519 ${JUST.file.scale.k.toFixed(4)}`);
STOPS.forEach(([what, , re], i) => ok(`it stops (exit 2), writing no file, when ${what}`, ST[i].status === 2 && re.test(ST[i].said) && !ST[i].wrote, `exit ${ST[i].status}: ${ST[i].said.trim().slice(-110)}`));

sec("12. the whole run on the made-up animals, and its read");
const RARGS = ["--registered", "--graph", GRAPH, "--shiu", SHIU, "--her-annotations", tp.herAnnotations, "--workers", "2"], runFile = path.join(ROOT, X.files.run), told = [];
const noRun = async (args, o, re) => await threwLater(() => RN.main(args, { root: ROOT, pins: PINS, check: soft, log: () => {}, ...o }), re) && !fs.existsSync(runFile);
const alter = (f) => (x) => { const r = soft(x); f(r); return r; }, badGraph = v("bad-graph.bin"); fs.writeFileSync(badGraph, Buffer.concat([gotBytes.subarray(0, gotBytes.length - 1), Buffer.from([1 - gotBytes.at(-1)])]));
const NORUN = [["19a's file is not whole", RARGS, { check: undefined }, /19a's file is not whole: .*pinned one/], ["the cells are not all named", RARGS, { check: alter((r) => { r.file.cells = r.file.cells.filter((c) => c.bodyId !== 111); }) }, /waits for an amendment/], ["there is no scale", RARGS, { check: alter((r) => { r.file.scale.k = null; }) }, /waits for an amendment/],
    ["his graph is not the record's", RARGS.map((a) => (a === GRAPH ? badGraph : a)), {}, /his graph is not the one the record names/], ...["herConnectivity", "herCompleteness", "herAnnotations"].map((k) => [`${k} is not the pinned one`, RARGS, { pins: { ...PINS, [k]: { ...PINS[k], sha256: shaText("x") } } }, /is not the pinned one/]), ["--registered is not said", RARGS.slice(1), {}, /usage/]];
const norun = []; for (const [what, args, o, re] of NORUN) norun.push([what, await noRun(args, o, re)]);
ok(`the run stops, writing nothing, for each of ${NORUN.length} things`, norun.every(([, x]) => x), norun.filter(([, x]) => !x).map(([w]) => w).join(" | "));
const ORDER = []; const RUNOUT = await RN.main(RARGS, { root: ROOT, pins: PINS, check: (x) => { ORDER.push("read"); return soft(x); }, modules: () => { ORDER.push("hashed"); return { a: "b" }; }, log: (l) => told.push(l) }), ROWN = JSON.parse(fs.readFileSync(runFile, "utf8"));
ok("it writes one file, what it returns, with the modules hashed before anything is read", eq(ROWN, RUNOUT) && eq(ORDER, ["hashed", "read"]) && eq(ROWN.modules, { a: "b" }));
const RK = T.runCheck({ run: ROWN, file: GOT, record: REC, circuitSha: shaText(circuitText) });
ok("the run it wrote is whole, but for H166's trials, which made-up brains cannot give", eq(missed(RK), ["her arm with Shiu's 20 cells is H166's ten trials, to the spike"]), missed(RK).join(" | "));
const kk = FILE0.scale.k, planNow = (a) => ({ ...wantPlan(a), hz: a.hz, m: a.animal === "hers" || a.raw ? 1 : a.times / kk }), CHECKED = ARMS.map((a, i) => { const s = i % a.seeds; return [T.armKey(a), strip(ROWN.arms[i].trials[s]), plain(NET[a.net].net, planNow(a), s)]; });
ok("one trial of each of the 24 arms is the plain stepper's on the gate's own nets, spike for spike", CHECKED.every(([, a, b]) => eq(a, b)), CHECKED.filter(([, a, b]) => !eq(a, b)).map(([k, a, b]) => `${k}: ${JSON.stringify(a)} against ${JSON.stringify(b)}`).slice(0, 2).join(" | ") || CHECKED.slice(0, 4).map(([, a]) => a.mn9).join(" "));
const distinct = new Set(ROWN.arms.map((a) => JSON.stringify(a.trials.slice(0, 5).map(strip)))).size;
ok("the arms do differ, his MN9 fires, and an arm's ten seeds are ten trials", distinct >= 20 && sum(ROWN.arms[0].trials.map((t) => t.mn9[0])) > 0 && sum(ROWN.arms[0].trials.map((t) => t.mn9[1])) > 0 && new Set(ROWN.arms[0].trials.map((t) => t.spikes)).size >= 8, `${distinct} of 24 arms differ; sugar gives MN9 ${ROWN.arms[0].trials[0].mn9}`);
ok("each trial's time is kept, and the machine, the load and the hashes", ROWN.arms.every((a) => a.trials.every((t) => t.seconds > 0 && eq(Object.keys(t), ["seed", "mn9", "spikes", "fired", "finite", "seconds"]))) && ROWN.workers === 2 && ROWN.cores === os.cpus().length && ROWN.load.before.length === 3 && ROWN.load.after.length === 3 && ROWN.seconds > 0 && ROWN.inputs.graph === shaFile(GRAPH) && ROWN.node === process.version);
ok("nothing it prints is a result", told.length >= 5 && told.every((l) => !/MN9|Hz|spike|rate|DRIVES|k =/i.test(l)) && told.some((l) => /165 of 165 trials/.test(l)) && told.some((l) => /NOT READ: tools\/flyDayStage19bAgg\.mjs/.test(l)), told[0]);
const before = fs.readFileSync(runFile, "utf8");
ok("a run is never written over", await threwLater(() => RN.main(RARGS, { root: ROOT, pins: PINS, check: soft, log: () => {} }), /is there already/) && fs.readFileSync(runFile, "utf8") === before);
ok("a worker that fails ends the run", await threwLater(() => RN.runTrials({ nets: { brain: { n: 1 } }, plans: [{ net: "brain", drive: [0], silence: [], hz: 1, m: 1, mn9: [0, 0] }], arms: [{ seeds: 1 }], workers: 1 }), /^(?!.*came back)/));
const cli = (tool, ...args) => spawnSync(process.execPath, [path.join(ENG, "tools", tool), ...args], { cwd: TMP, encoding: "utf8" }), w = (name, t) => { fs.writeFileSync(v(name), t); return v(name); };
const cf = w("circuit.json", JSON.stringify(FILE0N())), cr = w("record.json", JSON.stringify(recordFor(FILE0N()))), c0 = w("circuit0.json", JSON.stringify(FILE0)), r0 = w("record0.json", JSON.stringify(RECORD)), rf = w("run.json", JSON.stringify(RUN)), C1 = cli("flyDayStage19aAgg.mjs", cf, cr), C2 = cli("flyDayStage19bAgg.mjs", rf, c0, r0);
ok("the readers' commands print their lines and exit 0, or 1 when nothing could be read", C1.status === 0 && C1.stdout === `${R19a.lines.join("\n")}\n` && C2.status === 0 && C2.stdout === `${R19b.lines.join("\n")}\n` && cli("flyDayStage19aAgg.mjs", cf, r0).status === 1 && cli("flyDayStage19bAgg.mjs", rf, cf, r0).status === 1, `${C1.status} ${C2.status} ${(C1.stderr + C2.stderr).slice(0, 200)}`);
const U1 = cli("flyTasteFetch.mjs"), U2 = cli("flyTasteRun.mjs"), U3 = cli("flyTasteRun.mjs", "--what");
ok("the fetch's and the run's commands without their arguments say how to use them and exit 2", U1.status === 2 && /^usage: node tools\/flyTasteFetch\.mjs/.test(U1.stderr) && U2.status === 2 && /^usage: node tools\/flyTasteRun\.mjs --registered/.test(U2.stderr) && U3.status === 2 && /not an argument/.test(U3.stderr));
finish();
