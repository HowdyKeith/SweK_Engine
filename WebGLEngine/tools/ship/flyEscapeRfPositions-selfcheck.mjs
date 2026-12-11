// WebGLEngine/tools/ship/flyEscapeRfPositions-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeRfPositions-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- it trains only on draw 900 with recipes of a few iterations, reads no record of the round's, and starts
// no process)
//
// THE GATE OF ESCAPE ROUND 27 OF THIS SERIES (registered in brain/FLY_ESCAPE_RF_POSITIONS_WIP.md before tools/ship/flyEscapeRfPositions.mjs and its command existed): do the measured field positions
// matter, asked of flies that learn with fields (sigma 90).
//   1  THE ROUND'S NUMBERS   the draws (none any escape round trained), the arms, the width, the recipe, the words; the registration says the same; the shift's mean azimuth pinned before any training
//   2  THE SCENE             the first 17 numbers are the plain sided view's to the bit; the block is the sigma 90 Gaussian times the size or rate, the same numbers as the width round's middle block
//   3  THE ARMS              SIDES is round 15's and W90 the width round's W90 (each trains to the bit as they do); W90S reads NEXT's fields and trains another fly; every untrained fly the reflex
//   4  THE RECORDS           made here, scores planted: P1 and P2 better, worse and not told, paired by draw; the broken sets refused; the lines
//   5  THE COMMAND           it is this round's; no training of the round's draws, no read of its records
//   6  THE VERDICT           the results file as committed unread at 4ed8cbcac, read here; the reading pinned; four flies re-scored from their weights; the note's section 7 and the DONE row
// SABOTAGE LOG (2026-12-10, before any training of the round; byte-safe runner, this gate alone), rows red: P1 the width round's draws 9 | P2 the fields at sigma 85 4 | P3 W90S reads its own field 3 |
//   P4 P1 against SIDES 1 | P5 alpha 0.05 1 | P6 the recheck's score unchecked 2 | P7 the recipe unchecked 2 | P8 the command's recheck on W90 1 | P9 an expectation moved 1 | P10 only SIDES's
//   untrained fly checked 2 | P11 the shift by two 2 | P12 a tie counted for the claim 1 | P13 the gate reads the round's file before the marker 1. None went 0 red. FIRST PASS (baseline): two rows
//   were red -- the width round's scene was stepped but its numbers never taken (the row compared the first tick only), and the marks row expected every planted W90 score below 0.72 when only some
//   were; both rows fixed. Restored, sha256 all identical.
// VERDICT SABOTAGES (2026-12-11, after the one read; same runner, this gate alone), rows red: V1 alpha 0.5 4 | V3 the note's P1 word changed 1 | V4 an expectation said to
//   come 1 | V5 the row back to OPEN 1 | V6 a training call after the marker 1 | V7 a re-scored fly's weights tampered 1 | V8 the recheck compared with W90 4 | V9 the pairs reversed 7 |
//   V10 the pinned sha moved 1. None went 0 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { unpackWeights } from "./paintingFly.mjs";
import * as C from "./flyEscapeRfPositions.mjs";
import * as RF0 from "./flyEscapeReceptiveFields.mjs";
import * as W25 from "./flyEscapeRfWidth.mjs";
import * as S15 from "./flyEscapeSides.mjs";
import { EscapeEnv, RULES, azimuthOf, fieldWeight } from "../../brain/rl/escapeEnv.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";
import { MaskedCircuitPolicy } from "../../brain/rl/maskedCircuitPolicy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), LIVES = Object.freeze([123457, 123459, 123461, 123463]);
// Every escape library in tools/ship (not this round's, no gate, no command), so a round added later is counted without editing this list.
const LIBS = fs.readdirSync(HERE).filter((f) => /^flyEscape[A-Za-z]*\.mjs$/.test(f) && f !== "flyEscapeRfPositions.mjs");
const earlier = await Promise.all(LIBS.map((f) => import(`./${f}`)));
console.log("flyEscapeRfPositions-selfcheck -- escape round 27 of this series (do the measured field positions matter, at sigma 90): the numbers, the scene, the arms, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! draws 1501 to 1532; three arms SIDES, W90, W90S; sigma 90", J(C.DRAWS) === J(Array.from({ length: 32 }, (_, k) => 1501 + k)) && J(C.ARM_NAMES) === J(["SIDES", "W90", "W90S"]) && C.SIGMA === 90);
    const used = new Set(earlier.flatMap((m) => [...(m.DRAWS || m.SEEDS || m.ROUND?.SEEDS || [])].filter(Number.isInteger)));
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (every escape library in tools/ship, the last 1401 to 1432), nor the gate's own", LIBS.length >= 22 && C.DRAWS.every((s) => !used.has(s)) && used.has(1432) && used.has(1348) && !C.DRAWS.includes(OWN),
        `${LIBS.length} libraries, highest ${Math.max(...[...used].filter((s) => s < 100000))}`);
    ok("!! round 15's recipe, started at the reflex; the scene the sided view with 40 fields at sigma 90 (57 numbers), each the RF cells' azimuth; 454 weights an arm", J(C.RECIPE) === J(S15.RECIPE) && C.ROUND.START === "reflex" && C.ROUND.SIDES === true &&
        C.ROUND.OBS_DIM === 57 && C.SCENE_FIELDS.length === 40 && C.SCENE_FIELDS.every((f, i) => J(f) === J({ ...RF0.FIELDS[i], sigma: 90 })) && J(C.WEIGHTS) === J({ SIDES: 454, W90: 454, W90S: 454 }) && J(C.ROUND.SEEDS) === J(C.DRAWS));
    ok("!! the words, alpha 0.01, the failure mark 0.72, the results file, the marks, the IN PART and no-correction lines", J(C.WORDS.P1) === J(RF0.WORDS.F2) &&
        J(C.WORDS.P2) === J(["W90 ESCAPES BETTER THAN SIDES", "W90 ESCAPES WORSE THAN SIDES", "W90 CANNOT BE TOLD APART FROM SIDES"]) && J(C.WORDS.P2) === J(W25.WORDS.Q90) && Object.keys(C.WORDS).length === 2 &&
        C.ALPHA === 0.01 && C.FAIL_BELOW === 0.72 && C.RESULTS === "brain/flyEscapeRfPositionsRound.jsonl" && J(C.MARKS) === J([0, 25, 75, 149]) && C.IN_PART === RF0.IN_PART && /two tests at alpha 0\.01 each, no correction/.test(C.NO_CORRECTION));
    ok("!! THE SHIFT, PINNED BEFORE ANY TRAINING (it comes from the cells' azimuths, never from a fly of the round): each field cell moved 31.2 degrees on average", C.shiftDegrees().toFixed(1) === "31.2", C.shiftDegrees().toFixed(4));
    const note = src("brain/FLY_ESCAPE_RF_POSITIONS_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the arms, the tests, the recheck, the expectations", /\*\*Draws 1501 to 1532\*\* \(32\)/.test(note) && /\*\*W90S\*\*: W90 with each cell given the field of the next cell of its type and side/.test(note) &&
        /Two tests, with no correction across them/.test(note) && /W90S draw 1501 trained a second time/.test(note) && /P1: CANNOT 65, BETTER 25, WORSE 10\./.test(note) && /P2: CANNOT 60, WORSE 30, BETTER 10\./.test(note) &&
        /W90 with more trainings below 0\.72 than SIDES \(described\): 70\./.test(note) && note.includes(C.RESULTS) && /sigma 90 \(57 numbers\)/.test(note));
});

console.log("\n2. THE SCENE");
section(() => {
    const old = new EscapeEnv({ maxSteps: 160, sides: true }), nu = new EscapeEnv({ maxSteps: 160, sides: true, fields: C.SCENE_FIELDS }), w25 = new EscapeEnv({ maxSteps: 160, sides: true, fields: W25.SCENE_FIELDS });
    let same = true, block = true, mid = true, ticks = 0;
    for (const seed of LIVES) {
        let a = old.reset(seed), b = nu.reset(seed), c = w25.reset(seed), done = false, k = 0;
        while (!done) {
            if (J([...a]) !== J([...b].slice(0, 17))) same = false;
            if (J([...b].slice(17)) !== J([...c].slice(57, 97))) mid = false;
            if (b[0] > 0) { ticks++; const az = azimuthOf(Math.atan2(b[5], b[4]), nu.facing); RF0.FIELDS.forEach((fl, i) => { if (!(Math.abs(b[17 + i] - fieldWeight(az, fl.az, 90) * b[fl.reads]) < 1e-6)) block = false; }); }
            else if ([...b].slice(17).some((x) => x !== 0)) block = false;
            const act = (k++ % 7 < 3) ? [1] : RULES.reflex(a), ra = old.step(act), rb = nu.step(act), rc = w25.step(act); a = ra.obs; b = rb.obs; c = rc.obs;
            if (ra.reward !== rb.reward || ra.done !== rb.done) same = false;
            done = ra.done;
        }
    }
    ok("!! THE FIRST 17 NUMBERS ARE THE PLAIN SIDED VIEW'S TO THE BIT, and every reward and end, on 4 lives with a fly that walks both ways", same && ticks > 50, String(ticks));
    ok("!! the block is the sigma 90 Gaussian times the size or rate; no mover, all 0", block);
    ok("!! THE BLOCK IS THE WIDTH ROUND'S MIDDLE BLOCK (its sigma 90) TO THE BIT, on every tick", mid);
});

console.log("\n3. THE ARMS");
section(() => {
    ok("!! SIDES is round 15's SIDES; W90 gives cell i field 17 + i, W90S field 17 + NEXT[i]; NEXT keeps each cell within its type and side and moves every cell", C.INPUTS.SIDES === S15.INPUTS.SIDES &&
        J(C.INPUTS.W90) === J(RF0.FIELD_CELLS.map((u, i) => [u, 17 + i])) && J(C.INPUTS.W90S) === J(RF0.FIELD_CELLS.map((u, i) => [u, 17 + RF0.NEXT[i]])) &&
        RF0.NEXT.every((j, i) => j !== i && T.NEURON_TYPES[RF0.FIELD_CELLS[j]] === T.NEURON_TYPES[RF0.FIELD_CELLS[i]] && T.NEURON_SIDES[RF0.FIELD_CELLS[j]] === T.NEURON_SIDES[RF0.FIELD_CELLS[i]]) && new Set(RF0.NEXT).size === 40);
    const s = C.trainJob("SIDES", OWN, TINY), s15 = S15.trainJob("SIDES", OWN, TINY), w = C.trainJob("W90", OWN, TINY), w25 = W25.trainJob("W90", OWN, TINY), ws = C.trainJob("W90S", OWN, TINY);
    ok("!! SIDES TRAINS TO THE BIT AS ROUND 15's, AND W90 AS THE WIDTH ROUND'S W90 (draw 900, 2 iterations)", s.weightsHash === s15.weightsHash && s.score === s15.score && w.weightsHash === w25.weightsHash && w.score === w25.score, `${s.weightsHash} | ${w.weightsHash} ${w25.weightsHash}`);
    ok("!! W90S trains another fly than W90 (draw 900, 2 iterations)", ws.weightsHash !== w.weightsHash, J([w.weightsHash, ws.weightsHash]));
    const base = new Float32Array(57); base[0] = 1; base[1] = 0.3; base[2] = 0.4; for (let i = 13; i < 57; i++) base[i] = 0.2;
    const resp = (a, idx) => { const p = new MaskedCircuitPolicy({ obsDim: 57, units: T.NEURON_ORDER.length, inputs: [...C.INPUTS[a]], edges: T.EDGES.map((e) => [e[0], e[1]]), outputs: [...T.GF], seed: 7 }); p.b1.fill(1);
        const h0 = Array.from(p.activity(base)), o = Float32Array.from(base); for (const i of idx) o[i] = 0.9; const h1 = Array.from(p.activity(o)); return RF0.FIELD_CELLS.filter((u) => h0[u] !== h1[u]).map((u) => RF0.FIELD_CELLS.indexOf(u)); };
    const sides = [13, 14, 15, 16], seen = Object.fromEntries(C.ARM_NAMES.map((a) => [a, [resp(a, sides).length, resp(a, Array.from({ length: 40 }, (_, i) => 17 + i)).length]]));
    const firstOf = (a) => resp(a, [17 + 0]);
    ok("!! EACH ARM'S CELLS SEE ITS OWN NUMBERS AND NO OTHER; field 0 moves cell 0 in W90 and the cell whose NEXT is 0 in W90S", J(seen) === J({ SIDES: [40, 0], W90: [0, 40], W90S: [0, 40] }) && J(firstOf("W90")) === J([0]) && J(firstOf("W90S")) === J([RF0.NEXT.indexOf(0)]), J([seen, firstOf("W90"), firstOf("W90S")]));
    const un = C.ARM_NAMES.map((a) => { const p = C.ROUND.policyOf(a, OWN); return C.ROUND.auditScore((o) => p.act(o), LIVES).score; }), rx = C.ROUND.auditScore(RULES.reflex, LIVES).score;
    ok("!! every untrained fly of the three arms is the reflex on the gate's lives (the start)", un.every((u) => u === rx), J([un, rx]));
    let refused = false; try { C.trainJob("W60", OWN, TINY); } catch { refused = true; }
    ok("!! an arm not of this round is refused", refused);
});

console.log("\n4. THE RECORDS (made here)");
const HIST = Object.freeze([0, 25, 50, 75, 100, 125, 149].map((it) => ({ it, ret: 0.6 + it / 1000 })));
const BASE = C.trainJob("W90", OWN, TINY);
function planted(score) {
    const rec = { kind: "floors", untrained: {} }; for (const k of Object.keys(C.FLOORS)) rec[k] = { score: C.FLOORS[k] }; for (const a of C.ARM_NAMES) rec.untrained[a] = C.FLOORS.reflex;
    const out = [rec];
    for (const a of C.ARM_NAMES) for (const s of C.DRAWS) out.push({ ...BASE, arm: a, s, recipe: { ...C.RECIPE }, score: score(a, s), history: HIST.map((h) => ({ ...h })) });
    out.push({ ...out.find((r) => r.arm === "W90S" && r.s === C.DRAWS[0]), kind: "recheck" });
    return out;
}
section(() => {
    const wob = (s) => 0.70 + 0.01 * Math.sin(s);
    const up = planted((a, s) => wob(s) + { SIDES: 0, W90: 0.02, W90S: 0.01 }[a]), dn = planted((a, s) => wob(s) + { SIDES: 0, W90: -0.02, W90S: -0.01 }[a]);
    const Ru = C.reading(up), Rd = C.reading(dn);
    ok("!! W90 above W90S and above SIDES on every draw: P1 and P2 BETTER", Ru.checks.length === 0 && Ru.tests.P1.word === C.WORDS.P1[0] && Ru.tests.P2.word === C.WORDS.P2[0] && Ru.tests.P1.above === 32, J(Ru.checks.slice(0, 2)));
    ok("!! W90 below both: P1 and P2 WORSE", Rd.tests.P1.word === C.WORDS.P1[1] && Rd.tests.P2.word === C.WORDS.P2[1] && Rd.tests.P1.below === 32);
    const lvl = C.reading(planted((a, s) => wob(s) + { SIDES: 0, W90: 0, W90S: 0 }[a]));
    ok("!! all level: 32 ties, a tie counted against the claim, both CANNOT", lvl.tests.P1.ties === 32 && lvl.tests.P1.word === C.WORDS.P1[2] && lvl.tests.P2.word === C.WORDS.P2[2]);
    const one = C.reading(planted((a, s) => (a === "W90" ? 0.74 + 0.0001 * s : a === "W90S" ? 0.74 + 0.0001 * (3033 - s) : 0.5)));
    ok("!! P1 IS W90 AGAINST W90S PAIRED BY DRAW (W90 rising, W90S falling, the same scores: 16 above, 16 below, not told); P2 against SIDES alone", one.tests.P1.above === 16 && one.tests.P1.below === 16 && one.tests.P1.word === C.WORDS.P1[2] && one.tests.P2.word === C.WORDS.P2[0]);
    const near = (cut) => C.reading(planted((a, s) => (a === "W90" ? wob(s) + (s <= cut ? 0.005 : -0.005) : wob(s)))).tests.P1;
    ok("!! at 0.01: 24 above and 8 below is told (p 0.007); 23 to 9 is not", near(1524).above === 24 && near(1524).word === C.WORDS.P1[0] && near(1523).word === C.WORDS.P1[2]);
    ok("the marks: each arm's mean return at iterations 0, 25, 75 and 149; the counts below the reflex and 0.72", Ru.groups.SIDES.marks.every((m, i) => Math.abs(m - [0.6, 0.625, 0.675, 0.749][i]) < 1e-12) && Ru.groups.SIDES.belowReflex === 0 && Ru.groups.SIDES.failed === 32 &&
        C.reading(planted((a, s) => (a === "W90" && s < 1507 ? 0.70 : 0.75))).groups.W90.failed === 6);
    const broke = [["a draw missing", up.filter((r) => !(r.arm === "W90S" && r.s === 1517))], ["a draw twice", [...up, up[5]]], ["another recipe", up.map((r) => (r.arm === "W90" && r.s === 1509 ? { ...r, recipe: { ...C.RECIPE, lr: 0.1 } } : r))],
        ["another weight count", up.map((r) => (r.arm === "SIDES" && r.s === 1503 ? { ...r, weightCount: 494 } : r))], ["the recheck another fly", up.map((r) => (r.kind === "recheck" ? { ...r, weightsHash: "x" } : r))],
        ["the recheck of W90", up.map((r) => (r.kind === "recheck" ? { ...r, arm: "W90" } : r))], ["the recheck another score", up.map((r) => (r.kind === "recheck" ? { ...r, score: r.score + 0.001 } : r))], ["the floors another scene's", up.map((r) => (r.kind === "floors" ? { ...r, reflex: { score: 0.65 } } : r))],
        ["an untrained fly not the reflex", up.map((r) => (r.kind === "floors" ? { ...r, untrained: { ...r.untrained, W90S: 0.6 } } : r))], ["another wiring", up.map((r) => (r.arm === "SIDES" && r.s === 1530 ? { ...r, edgesHash: "y" } : r))],
        ["a short history", up.map((r) => (r.arm === "W90" && r.s === 1511 ? { ...r, history: [{ it: 0 }, { it: 10 }] } : r))], ["a record of no kind", [...up, { kind: "what" }]], ["a draw of another round", [...up.filter((r) => !(r.arm === "W90" && r.s === 1532)), { ...up[1], s: 1432 }]]];
    ok("!! checkRecords: nothing on the planted good set, and something on every broken one", C.checkRecords(up).length === 0 && broke.every(([, L]) => C.checkRecords(L).length > 0), broke.filter(([, L]) => C.checkRecords(L).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    const R = broke.map(([n, L]) => [n, C.reading(L)]);
    ok("!! each of 13 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.tests === null && x.shift === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = C.readingLines(Ru);
    ok("readingLines prints the checks, the three arms with their marks, the two tests with their words, the no-correction and IN PART line, the shift", L.length === 2 + 3 + 4 + 2 && L.includes("  " + C.WORDS.P1[0]) && L.includes("  " + C.WORDS.P2[0]) &&
        L.includes(`  (${C.NO_CORRECTION}; ${C.IN_PART})`) && L.at(-1) === "described: in W90S each field cell is moved by 31.2 degrees of azimuth on average" && /0\.6000  0\.6250  0\.6750  0\.7490$/.test(L[2]));
    ok("readingLines says a failed check first and weighs nothing", C.readingLines(R[0][1])[0] === "A CHECK FAILED, AND THE READING IS NOT WEIGHED:");
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S for the three arms and the round's draws only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["job", "W90S", "1505"])) === J({ cmd: "job", arm: "W90S", s: 1505 }) && [["job", "W60", "1505"], ["job", "W90", "1500"], ["job", "W90", "1533"], ["job", "W90", "1405"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeRfPositions.mjs");
    ok("!! the command is this round's: every arm of every draw, W90S draw 1501 a second time, the floors once, its file, no score printed", /FP\.trainJob\(args\.arm, args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\("W90S", FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /for \(const s of FP\.DRAWS\) for \(const a of FP\.ARM_NAMES\)/.test(c) && /import \* as FP from "\.\/flyEscapeRfPositions\.mjs"/.test(c) && /no score is printed/.test(c) &&
        /FILE = path\.join\(ENG, FP\.RESULTS\)/.test(c) && !/RfWidth|W120/.test(c));
    const me = src("tools/ship/flyEscapeRfPositions-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/(?:C|S15|W25)\.trainJob\(([^)]*)\)/g)].map((m) => m[1]), reads = [...me.matchAll(/path\.join\(ENG, (C\.RESULTS)\)/g)];
    ok("!! THIS GATE TRAINS ONLY DRAW 900 WITH A RECIPE OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length >= 6 && calls.every((x) => /OWN, TINY$/.test(x)) && reads.length === 0 && !/import[^;]*child_process/.test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_RF_POSITIONS_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 4ed8cbcac before it was read, and is read here from the file; four flies flown again from their weights, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines), rec = (a, s) => lines.find((r) => r.kind === "draw" && r.arm === a && r.s === s);
    ok("!! the results file is the one the run wrote: 98 records, sha256 b2c9f724672a9139...", lines.length === 98 && createHash("sha256").update(bytes).digest("hex") === "b2c9f724672a9139aa9e21acb1943ae3a682133f6139a4dd50a889513412c898");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: 96 trainings, each once and whole with round 15's recipe and its arm's inputs on the real circuit; W90S draw 1501 the same twice; the floors the plain scene's, every untrained fly the reflex",
        "arm     n   mean    median  sd      least   most    below the reflex  below 0.72   mean return at iterations 0, 25, 75, 149",
        "SIDES  32  0.7488  0.7510  0.0085  0.7127  0.7555   0                 1           0.5673  0.6832  0.7193  0.7368",
        "W90    32  0.7419  0.7536  0.0232  0.6838  0.7561   0                 5           0.5712  0.6847  0.7129  0.7270",
        "W90S   32  0.7409  0.7530  0.0261  0.6758  0.7555   0                 5           0.5710  0.6896  0.7158  0.7283",
        "P1 (W90 against W90S, the same draw): 15 above, 17 below, 0 equal; exact two-sided p 8.601e-1",
        "  THE MEASURED POSITIONS CANNOT BE TOLD APART FROM SHIFTED ONES",
        "P2 (W90 against SIDES, the same draw): 19 above, 13 below, 0 equal; exact two-sided p 3.771e-1",
        "  W90 CANNOT BE TOLD APART FROM SIDES",
        "  (two tests at alpha 0.01 each, no correction across them; the left side's positions rest on a calibration read IN PART (Part 49))",
        "described: in W90S each field cell is moved by 31.2 degrees of azimuth on average"]), J(C.readingLines(R).slice(4, 8)));
    ok("!! *** P1 THE MEASURED POSITIONS CANNOT BE TOLD APART FROM SHIFTED ONES (15 to 17); P2 W90 CANNOT BE TOLD APART FROM SIDES (19 to 13) ***", R.tests.P1.word === C.WORDS.P1[2] && R.tests.P1.above === 15 && R.tests.P1.below === 17 &&
        R.tests.P2.word === C.WORDS.P2[2] && R.tests.P2.above === 19 && R.tests.P2.below === 13);
    const again = (a, s) => { const r = rec(a, s), p = C.ROUND.policyOf(a, s); p.setParams(unpackWeights(r.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    const four = [["SIDES", 1501], ["W90", 1501], ["W90S", 1501], ["W90", 1532]];
    ok("!! RE-SCORED AFTER THE READING (draws chosen before it): SIDES, W90 and W90S on draw 1501 and W90 on 1532 give their scores again from their weights to the bit", four.every(([a, s]) => again(a, s) === rec(a, s).score));
    const note = src("brain/FLY_ESCAPE_RF_POSITIONS_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries the two words, the commit, the shape said as read after seeing, every expectation against what came",
        /## 7\. The result/.test(note) && ["P1", "P2"].every((q) => res.includes(`\`${R.tests[q].word}\``)) && /4ed8cbcac/.test(res) && /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) &&
        /P1 CANNOT \(65\): \*\*came\*\*/.test(res) && /P1 BETTER \(25\): \*\*did not come\*\*/.test(res) && /P1 WORSE \(10\): \*\*did not come\*\*/.test(res) &&
        /P2 CANNOT \(60\): \*\*came\*\*/.test(res) && /P2 WORSE \(30\): \*\*did not come\*\*/.test(res) && /P2 BETTER \(10\): \*\*did not come\*\*/.test(res) && /SIDES \(70, described\): \*\*came\*\*, 5 against 1/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-escape-rf-positions-after-fix"')[1].split("},")[0];
    ok("the backlog row is DONE and names section 7 and the two words", /blocker: "DONE -- read 2026-12-11 \(brain\/FLY_ESCAPE_RF_POSITIONS_WIP\.md section 7\)[^"]*THE MEASURED POSITIONS CANNOT BE TOLD APART FROM SHIFTED ONES[^"]*W90 CANNOT BE TOLD APART FROM SIDES/.test(row));
    const post = src("tools/ship/flyEscapeRfPositions-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores flies from their weights and starts no process", !/trainJob\(|trainOne\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1);
});
console.log(`\nflyEscapeRfPositions-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
