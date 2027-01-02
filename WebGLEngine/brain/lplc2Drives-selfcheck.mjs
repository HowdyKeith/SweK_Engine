// WebGLEngine/brain/lplc2Drives-selfcheck.mjs -- the gate of brain/lplc2Drives.mjs (Part 207: what feeds LPLC2's optic-lobe inputs).
//
// It holds: the registered lists and lines; a type's shares without its untyped input; the classes at and about their lines; a made-up table read type by type; who is named; the balance and its words; the verdict each way; the report;
// the committed table's own sums; every export.
//
// SABOTAGED in scratch worktrees (2027-01-01): 31 breaks of the library beside four UNBROKEN controls; all 31 red by name, the controls green. A first run was thrown away: check 3 stood on a rounding (3 x 0.1) and the controls were red with it.
"use strict";
import fs from "node:fs";
import * as B from "./lplc2Drives.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const part = (name, f) => { try { f(); } catch (e) { ok(`${name} ran`, false, e.message); } };
const near = (a, b) => Math.abs(a - b) < 1e-12, js = JSON.stringify, r = B.DRIVES207;

part("1", () => ok("1 the registered lists and lines", r.dark.join() === "L2,L3,L4,Tm1,Tm2,Tm4,Tm9,T2,T2a,T3" && r.motion.join() === "T4a,T4b,T4c,T4d,T5a,T5b,T5c,T5d" && js([r.fed, r.times, r.who, r.outweighed, r.held, r.against, r.for, r.lobe]) === js([0.3, 3, 0.005, 0.5, 2, ["gaba", "glutamate"], "acetylcholine", "ol_intrinsic"])));
part("2", () => { const s = B.shares207([["Tm1", 30], ["T3", 10], ["T5d", 20], ["Mi1", 40], ["(untyped)", 900]]); ok("2 shares of the typed input alone", near(s.dark, 0.4) && near(s.motion, 0.2) && js(B.shares207([["(untyped)", 5]])) === js({ dark: 0, motion: 0 })); });
part("3", () => {
    const c = (dark, motion, t = "X1") => B.class207(t, { dark, motion });
    ok("3 the classes at their lines", c(0.3, 0.09) === "DARK-FED" && c(0.29, 0) === "MIXED" && c(0.5, 0.17) === "MIXED" && c(0.5, 0.3) === "MOTION-FED" && c(0, 0.3) === "MOTION-FED" && c(0, 0.29) === "MIXED" && c(0.9, 0.3) === "DARK-FED" && c(0, 0.9, "Tm4") === "DARK-FED" && c(0.9, 0, "T5a") === "MOTION-FED");
});
const table = { target: "LPLC2", cells: 2, synapses: 1000, inputs: [["Li1", "gaba", "ol_intrinsic", 40], ["Li1", "unknown", "ol_intrinsic", 10], ["T2", "acetylcholine", "ol_intrinsic", 200], ["Li2", "glutamate", "ol_intrinsic", 4], ["Li3", "glutamate", "ol_intrinsic", 60], ["Tm5", "gaba", "ol_intrinsic", 5], ["P1", "gaba", "cb_intrinsic", 300], ["Li9", "gaba", "ol_intrinsic", 1], ["Tm7", "unknown", "ol_intrinsic", 90], ["Li1", "gaba", "visual_projection", 290]],
    drives: { Li1: { cells: 1, synapses: 200, from: [["Tm1", 80], ["(untyped)", 100], ["Mi1", 20]] }, T2: { cells: 1, synapses: 10, from: [["T5a", 10]] }, Li2: { cells: 1, synapses: 10, from: [["L2", 10]] }, Li3: { cells: 1, synapses: 10, from: [["T4b", 10]] }, Tm5: { cells: 1, synapses: 10, from: [["Tm9", 10]] }, P1: { cells: 1, synapses: 10, from: [["Tm1", 10]] }, Tm7: { cells: 1, synapses: 10, from: [["Tm1", 10]] } } };
let types = []; part("4 the made-up table", () => { types = B.types207(table); }); const by = Object.fromEntries(types.map((x) => [x.type, x]));
part("4", () => ok("4 the types: optic lobe with a table alone, most first, signed by most of their synapses", types.map((x) => x.type).join() === "T2,Tm7,Li3,Li1,Tm5,Li2" && by.Li1.n === 50 && by.Li1.sign === "gaba" && near(by.Li1.share, 0.05) && near(by.Li1.dark, 0.8) && by.Li1.word === "DARK-FED" && by.T2.word === "DARK-FED" && near(by.T2.motion, 1) && by.Li3.word === "MOTION-FED", js(types.map((x) => [x.type, x.word]))));
part("5", () => ok("5 who: against, dark-fed, over the line", B.who207(types).map((x) => x.type).join() === "Li1,Tm5"));
part("6", () => {
    const b = B.balance207(types), w = (against, pro) => B.balance207([{ word: "DARK-FED", sign: "gaba", n: against }, { word: "DARK-FED", sign: "acetylcholine", n: pro }, { word: "MIXED", sign: "gaba", n: 9999 }]).word;
    ok("6 the balance counts both transmitters against, and only acetylcholine for", b.against === 59 && b.for === 200 && near(b.ratio, 0.295) && b.word === "OUTWEIGHED" && w(50, 100) === "LEVEL" && w(49, 100) === "OUTWEIGHED" && w(200, 100) === "LEVEL" && w(201, 100) === "HELD DOWN", js(b));
});
part("7", () => { const w = [{ type: "a" }, { type: "b" }]; ok("7 the verdict each way", B.verdict207([], { a: true }) === "NONE" && B.verdict207(w, { b: true }) === "A CANDIDATE" && B.verdict207(w, { a: false, c: true }) === "BY WIRING ONLY" && B.verdict207(w, {}) === "BY WIRING ONLY"); });
part("8", () => { const t = B.report207(table, { Li1: true }).join("\n"), u = B.report207(table).join("\n"); ok("8 the report", ["PART 207: 2 LPLC2 cells, 1000 input synapses: gaba 63.6 %", "6 optic-lobe types", "Li1 (gaba) 5.00 %: DARK-FED, dark 80.0 %, motion 0.0 %; from Tm1 40.0, (untyped) 50.0, Mi1 10.0", "WHO: Li1, Tm5", "THE BALANCE: OUTWEIGHED: dark-fed synapses against 59, for 200, ratio 0.29", "VERDICT: A CANDIDATE"].every((s) => t.includes(s)) && !u.includes("VERDICT"), t.split("\n")[0]); });
part("9", () => {
    const d = JSON.parse(fs.readFileSync(new URL("../vendor/male-cns/lplc2-drives.json", import.meta.url), "utf8")), n = (t) => d.inputs.filter((x) => x[0] === t).reduce((a, x) => a + x[3], 0), all = Object.values(d.drives);
    ok("9 the committed table: 185 cells, its sums, every type's inputs adding up, the smallest over the line", d.cells === 185 && d.target === "LPLC2" && d.synapses === d.inputs.reduce((a, x) => a + x[3], 0) && all.length === 41 && all.every((x) => x.synapses === x.from.reduce((a, y) => a + y[1], 0)) && B.types207(d).length === 41 && B.types207(d).every((x) => x.share >= 0.0025), `${d.synapses} synapses, PVLP011 ${n("PVLP011")}`);
});
part("11", () => { const d = JSON.parse(fs.readFileSync(new URL("../vendor/male-cns/lplc2-drives.json", import.meta.url), "utf8")), t = B.report207(d, B.PUBLISHED208).slice(-3).join("; "); ok("11 Part 208's reading: Li17 alone, outweighed, by wiring only", t === "WHO: Li17; THE BALANCE: OUTWEIGHED: dark-fed synapses against 3243, for 14209, ratio 0.23; VERDICT: BY WIRING ONLY", t); });
part("10", () => { const mine = fs.readFileSync(new URL(import.meta.url), "utf8"), names = Object.keys(B); ok("10 every export is asked", names.every((n) => mine.includes(`B.${n}`)), `${names.length}`); });

console.log(fails ? `lplc2Drives-selfcheck: ${fails} FAILED` : "lplc2Drives-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
