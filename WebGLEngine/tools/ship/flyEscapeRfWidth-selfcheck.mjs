// WebGLEngine/tools/ship/flyEscapeRfWidth-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeRfWidth-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- it trains only on draw 900 with recipes of a few iterations, reads no record of the round's, and starts
// no process)
//
// THE GATE OF ESCAPE ROUND 25 OF THIS SERIES (registered in brain/FLY_ESCAPE_RF_WIDTH_WIP.md before tools/ship/flyEscapeRfWidth.mjs and its command existed): how wide a field must be to match a side.
//   1  THE ROUND'S NUMBERS   the draws (none any escape round trained), the arms, the widths, the recipe, the words; the registration says the same; the described side weights pinned before any training
//   2  THE SCENE             the first 17 numbers are the plain sided view's to the bit; each block is its width's Gaussian times the size or rate
//   3  THE ARMS              SIDES is round 15's and W60 the inputs round's WIDE (each trains to the bit as they do); each width reads its own block; every untrained fly the reflex
//   4  THE RECORDS           made here, scores planted: Q60-Q120 and U better, worse and not told, paired by draw; the width; the broken sets refused; the lines
//   5  THE COMMAND           it is this round's; no training of the round's draws, no read of its records
//   6  THE VERDICT           the results file as committed unread at 1b5c7582a, read here; the reading pinned; four flies re-scored from their weights; the note's section 7 and the DONE row
// SABOTAGE LOG (2026-12-09, before any training of the round; byte-safe runner, this gate alone), rows red: W1 the takeoff-long round's draws 7 | W2 W90's fields at sigma 85 2 | W3 W120 reads W90's
//   block 3 | W4 the recheck's score unchecked 2 | W5 U against SIDES 1 | W6 the width wants BETTER 2 | W7 alpha 0.05 1 | W8 every cell counted on the mover's side 1 | W9 the recipe unchecked 2 |
//   W10 the command's recheck on W60 1 | W11 an expectation moved 1 | W12 only SIDES's untrained fly checked 2 | W13 the blocks in another order 3. None went 0 red. FIRST PASS (baseline): "W90 and
//   W120 train other flies" was red -- with 2 iterations of 4 candidates on 24 lives the two widths rank their candidates alike and end the same fly; that row now trains 8 candidates on 48 lives.
//   Restored, sha256 all identical.
// VERDICT SABOTAGE LOG (2026-12-10, after the read; byte-safe runner, this gate alone), rows red: V1 alpha 0.4 in the sign test 4 | V2 the width wants BETTER 4 | V3 U against SIDES 2 | V4 the recheck's score
//   unchecked 2 | V5 another sha pinned 1 | V6 the re-score on the next draw's weights 1 | V7 an expectation moved in the note 1 | V8 a word dropped from the note 1 | V9 the row left OPEN 1 | V10 a training
//   after the marker 1 | V11 the after-seeing line taken out 1. None went 0 red. Section 5's no-read check now looks only above the marker. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { unpackWeights } from "./paintingFly.mjs";
import * as C from "./flyEscapeRfWidth.mjs";
import * as RF0 from "./flyEscapeReceptiveFields.mjs";
import * as RI from "./flyEscapeRfInputs.mjs";
import * as S15 from "./flyEscapeSides.mjs";
import { EscapeEnv, RULES, azimuthOf, fieldWeight } from "../../brain/rl/escapeEnv.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";
import { MaskedCircuitPolicy } from "../../brain/rl/maskedCircuitPolicy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), SMALL = Object.freeze({ ...C.RECIPE, iters: 2, pop: 8, trainEps: 4, battery: 48 }), LIVES = Object.freeze([123457, 123459, 123461, 123463]);
const ROUNDS = ["flyEscape", "flyEscapeCoact", "flyEscapeDegree", "flyEscapeFibreOnly", "flyEscapeFibres", "flyEscapeFishMemory", "flyEscapeFishSmall", "flyEscapeFresh", "flyEscapeHabituate", "flyEscapeLongTold",
    "flyEscapeMemory", "flyEscapeMemoryStep", "flyEscapeReflex", "flyEscapeSides", "flyEscapeSmallLong", "flyEscapeSplit", "flyEscapeTakeoffTrained", "flyEscapeVision", "flyEscapeReceptiveFields", "flyEscapeRfInputs", "flyEscapeTakeoffLong"];
const earlier = await Promise.all(ROUNDS.map((f) => import(`./${f}.mjs`)));
console.log("flyEscapeRfWidth-selfcheck -- escape round 25 of this series (how wide a field must be to match a side): the numbers, the scene, the arms, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! draws 1401 to 1432; four arms SIDES, W60, W90, W120; widths 60, 90, 120", J(C.DRAWS) === J(Array.from({ length: 32 }, (_, k) => 1401 + k)) && J(C.ARM_NAMES) === J(["SIDES", "W60", "W90", "W120"]) && J(C.WIDTHS) === J([60, 90, 120]));
    const used = new Set(earlier.flatMap((m) => [...(m.DRAWS || m.SEEDS || m.ROUND?.SEEDS || [])]));
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (21 rounds' libraries, the last 1301 to 1348), nor the gate's own", C.DRAWS.every((s) => !used.has(s)) && Math.max(...used) === 1348 && used.has(1232) && used.has(1301) && !C.DRAWS.includes(OWN));
    ok("!! round 15's recipe, started at the reflex; the scene the sided view with 120 fields (137 numbers): sigma 60, then 90, then 120, each block the RF cells' azimuths; 454 weights an arm", J(C.RECIPE) === J(S15.RECIPE) && C.ROUND.START === "reflex" && C.ROUND.SIDES === true &&
        C.ROUND.OBS_DIM === 137 && C.SCENE_FIELDS.length === 120 && [60, 90, 120].every((w, b) => C.SCENE_FIELDS.slice(40 * b, 40 * b + 40).every((f, i) => J(f) === J({ ...RF0.FIELDS[i], sigma: w }))) &&
        J(C.WEIGHTS) === J({ SIDES: 454, W60: 454, W90: 454, W120: 454 }) && J(C.ROUND.SEEDS) === J(C.DRAWS));
    ok("!! the words, alpha 0.01, the failure mark 0.72, the results file, the marks, the IN PART and no-correction lines", J(C.WORDS.Q90) === J(["W90 ESCAPES BETTER THAN SIDES", "W90 ESCAPES WORSE THAN SIDES", "W90 CANNOT BE TOLD APART FROM SIDES"]) &&
        J(C.WORDS.U) === J(["W120 ESCAPES BETTER THAN W90", "W120 ESCAPES WORSE THAN W90", "W120 CANNOT BE TOLD APART FROM W90"]) && J(C.WORDS.Q60) === J(["W60 ESCAPES BETTER THAN SIDES", "W60 ESCAPES WORSE THAN SIDES", "W60 CANNOT BE TOLD APART FROM SIDES"]) &&
        Object.keys(C.WORDS).length === 4 && C.ALPHA === 0.01 && C.FAIL_BELOW === 0.72 && C.RESULTS === "brain/flyEscapeRfWidthRound.jsonl" && J(C.MARKS) === J([0, 25, 75, 149]) && C.IN_PART === RF0.IN_PART && /four tests at alpha 0\.01 each, no correction/.test(C.NO_CORRECTION));
    const sw = C.sideWeights(), f = (x) => x.toFixed(4);
    ok("!! THE DESCRIBED SIDE WEIGHTS, PINNED BEFORE ANY TRAINING (they come from the scene and the reflex, never from a fly of the round): own side / far side 0.6179 / 0.2023, 0.7691 / 0.4175, 0.8518 / 0.5892",
        sw.ticks === 20252 && J([60, 90, 120].map((w) => [f(sw.byWidth[w].own), f(sw.byWidth[w].far)])) === J([["0.6179", "0.2023"], ["0.7691", "0.4175"], ["0.8518", "0.5892"]]), J(sw));
    const note = src("brain/FLY_ESCAPE_RF_WIDTH_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the arms, the tests, the width, the recheck, the expectations", /\*\*Draws 1401 to 1432\*\* \(32\)/.test(note) && /\*\*W90\*\*: sigma 90\./.test(note) && /\*\*W120\*\*: sigma 120\./.test(note) &&
        /Four tests, with no correction across them/.test(note) && /the narrowest of 60, 90 and 120 whose Q word is not WORSE/.test(note) && /W90 draw 1401 trained a second time/.test(note) &&
        /Q90: WORSE 55, CANNOT 40, BETTER 5\./.test(note) && /U: CANNOT 50, BETTER 30, WORSE 20\./.test(note) && note.includes(C.RESULTS));
});

console.log("\n2. THE SCENE");
section(() => {
    const old = new EscapeEnv({ maxSteps: 160, sides: true }), nu = new EscapeEnv({ maxSteps: 160, sides: true, fields: C.SCENE_FIELDS });
    let same = true, blocks = true, ticks = 0;
    for (const seed of LIVES) {
        let a = old.reset(seed), b = nu.reset(seed), done = false, k = 0;
        while (!done) {
            if (J([...a]) !== J([...b].slice(0, 17))) same = false;
            if (b[0] > 0) { ticks++; const az = azimuthOf(Math.atan2(b[5], b[4]), nu.facing);
                [60, 90, 120].forEach((w, blk) => RF0.FIELDS.forEach((fl, i) => { if (!(Math.abs(b[17 + 40 * blk + i] - fieldWeight(az, fl.az, w) * b[fl.reads]) < 1e-6)) blocks = false; })); }
            else if ([...b].slice(17).some((x) => x !== 0)) blocks = false;
            const act = (k++ % 7 < 3) ? [1] : RULES.reflex(a), ra = old.step(act), rb = nu.step(act); a = ra.obs; b = rb.obs; done = ra.done;
            if (ra.reward !== rb.reward || ra.done !== rb.done) same = false;
        }
    }
    ok("!! THE FIRST 17 NUMBERS ARE THE PLAIN SIDED VIEW'S TO THE BIT, and every reward and end, on 4 lives with a fly that walks both ways", same && ticks > 50, String(ticks));
    ok("!! each block is its width's Gaussian (60, 90, 120) times the size or rate; no mover, all 0", blocks);
});

console.log("\n3. THE ARMS");
section(() => {
    ok("!! SIDES is round 15's SIDES; W60, W90, W120 give cell i field 17 + i, 57 + i, 97 + i", C.INPUTS.SIDES === S15.INPUTS.SIDES && [60, 90, 120].every((w, b) => J(C.INPUTS[`W${w}`]) === J(RF0.FIELD_CELLS.map((u, i) => [u, 17 + 40 * b + i]))));
    const s = C.trainJob("SIDES", OWN, TINY), s15 = S15.trainJob("SIDES", OWN, TINY), w = C.trainJob("W60", OWN, TINY), wi = RI.trainJob("WIDE", OWN, TINY);
    ok("!! SIDES TRAINS TO THE BIT AS ROUND 15's, AND W60 AS THE INPUTS ROUND'S WIDE (draw 900, 2 iterations)", s.weightsHash === s15.weightsHash && s.score === s15.score && w.weightsHash === wi.weightsHash && w.score === wi.score, `${s.weightsHash} | ${w.weightsHash} ${wi.weightsHash}`);
    // With 2 iterations of 4 candidates on 24 lives W90 and W120 rank their candidates alike and end the same fly, so this row trains SMALL (8 candidates, 48 lives), where they part.
    const [w6s, w9s, w12s] = ["W60", "W90", "W120"].map((a) => C.trainJob(a, OWN, SMALL).weightsHash);
    ok("!! W60, W90 and W120 train three different flies (draw 900, 2 iterations of 8 candidates on 48 lives)", new Set([w6s, w9s, w12s]).size === 3, J([w6s, w9s, w12s]));
    const base = new Float32Array(137); base[0] = 1; base[1] = 0.3; base[2] = 0.4; for (let i = 13; i < 137; i++) base[i] = 0.2;
    const resp = (a, lo, hi) => { const p = new MaskedCircuitPolicy({ obsDim: 137, units: T.NEURON_ORDER.length, inputs: [...C.INPUTS[a]], edges: T.EDGES.map((e) => [e[0], e[1]]), outputs: [...T.GF], seed: 7 }); p.b1.fill(1);
        const h0 = Array.from(p.activity(base)), o = Float32Array.from(base); for (let i = lo; i < hi; i++) o[i] = 0.9; const h1 = Array.from(p.activity(o)); return RF0.FIELD_CELLS.filter((u) => h0[u] !== h1[u]).length; };
    const seen = Object.fromEntries(C.ARM_NAMES.map((a) => [a, [[13, 17], [17, 57], [57, 97], [97, 137]].map(([l, h]) => resp(a, l, h))]));
    ok("!! EACH ARM'S CELLS SEE ITS OWN BLOCK AND NO OTHER (all 40 cells each)", J(seen) === J({ SIDES: [40, 0, 0, 0], W60: [0, 40, 0, 0], W90: [0, 0, 40, 0], W120: [0, 0, 0, 40] }), J(seen));
    const un = C.ARM_NAMES.map((a) => { const p = C.ROUND.policyOf(a, OWN); return C.ROUND.auditScore((o) => p.act(o), LIVES).score; }), rx = C.ROUND.auditScore(RULES.reflex, LIVES).score;
    ok("!! every untrained fly of the four arms is the reflex on the gate's lives (the start)", un.every((u) => u === rx), J([un, rx]));
    let refused = false; try { C.trainJob("RF", OWN, TINY); } catch { refused = true; }
    ok("!! an arm not of this round is refused", refused);
});

console.log("\n4. THE RECORDS (made here)");
const SW = Object.freeze({ ticks: 1, byWidth: { 60: { own: 0.6, far: 0.2 }, 90: { own: 0.7, far: 0.4 }, 120: { own: 0.8, far: 0.6 } } });
const HIST = Object.freeze([0, 25, 50, 75, 100, 125, 149].map((it) => ({ it, ret: 0.6 + it / 1000 })));
const BASE = C.trainJob("W60", OWN, TINY);
function planted(score) {
    const rec = { kind: "floors", untrained: {} }; for (const k of Object.keys(C.FLOORS)) rec[k] = { score: C.FLOORS[k] }; for (const a of C.ARM_NAMES) rec.untrained[a] = C.FLOORS.reflex;
    const out = [rec];
    for (const a of C.ARM_NAMES) for (const s of C.DRAWS) out.push({ ...BASE, arm: a, s, recipe: { ...C.RECIPE }, score: score(a, s), history: HIST.map((h) => ({ ...h })) });
    out.push({ ...out.find((r) => r.arm === "W90" && r.s === C.DRAWS[0]), kind: "recheck" });
    return out;
}
section(() => {
    const wob = (s) => 0.70 + 0.01 * Math.sin(s);
    const up = planted((a, s) => wob(s) + { SIDES: 0, W60: 0.01, W90: 0.02, W120: 0.03 }[a]), dn = planted((a, s) => wob(s) + { SIDES: 0, W60: -0.03, W90: -0.02, W120: -0.03 }[a]);
    const Ru = C.reading(up, SW), Rd = C.reading(dn, SW);
    ok("!! every width above SIDES, W120 above W90 on every draw: Q60-Q120 and U BETTER; the width 60", Ru.checks.length === 0 && ["Q60", "Q90", "Q120", "U"].every((q) => Ru.tests[q].word === C.WORDS[q][0]) && Ru.width === 60, J(Ru.checks.slice(0, 2)));
    ok("!! every width below SIDES, W120 below W90: all WORSE; the width none", ["Q60", "Q90", "Q120", "U"].every((q) => Rd.tests[q].word === C.WORDS[q][1]) && Rd.width === null);
    const lad = C.reading(planted((a, s) => wob(s) + { SIDES: 0, W60: -0.02, W90: 0, W120: 0.01 }[a]), SW);
    ok("!! THE WIDTH IS THE NARROWEST NOT WORSE: W60 below, W90 level (32 ties, CANNOT), W120 above: the width 90, U BETTER", lad.tests.Q60.word === C.WORDS.Q60[1] && lad.tests.Q90.word === C.WORDS.Q90[2] && lad.tests.Q90.ties === 32 && lad.tests.Q120.word === C.WORDS.Q120[0] && lad.width === 90 && lad.tests.U.word === C.WORDS.U[0]);
    const one = C.reading(planted((a, s) => (a === "W120" ? 0.74 + 0.0001 * s : a === "W90" ? 0.74 + 0.0001 * (2833 - s) : a === "SIDES" ? 0.5 : 0.6)), SW);
    ok("!! U IS W120 AGAINST W90 PAIRED BY DRAW (W120 rising, W90 falling, the same scores: 16 above, 16 below, not told); Q120 against SIDES alone", one.tests.U.above === 16 && one.tests.U.below === 16 && one.tests.U.word === C.WORDS.U[2] && one.tests.Q120.word === C.WORDS.Q120[0] && one.tests.Q60.word === C.WORDS.Q60[0]);
    const near = (cut) => C.reading(planted((a, s) => (a === "W90" ? wob(s) + (s <= cut ? 0.005 : -0.005) : wob(s))), SW).tests.Q90;
    ok("!! at 0.01: 24 above and 8 below is told (p 0.007); 23 to 9 is not", near(1424).above === 24 && near(1424).word === C.WORDS.Q90[0] && near(1423).word === C.WORDS.Q90[2]);
    ok("the marks: each arm's mean return at iterations 0, 25, 75 and 149; the counts below the reflex and 0.72", Ru.groups.SIDES.marks.every((m, i) => Math.abs(m - [0.6, 0.625, 0.675, 0.749][i]) < 1e-12) && Ru.groups.SIDES.belowReflex === 0 && Ru.groups.SIDES.failed === 32 && Ru.groups.W120.failed === 0);
    const broke = [["a draw missing", up.filter((r) => !(r.arm === "W120" && r.s === 1417))], ["a draw twice", [...up, up[5]]], ["another recipe", up.map((r) => (r.arm === "W90" && r.s === 1409 ? { ...r, recipe: { ...C.RECIPE, lr: 0.1 } } : r))],
        ["another weight count", up.map((r) => (r.arm === "SIDES" && r.s === 1403 ? { ...r, weightCount: 494 } : r))], ["the recheck another fly", up.map((r) => (r.kind === "recheck" ? { ...r, weightsHash: "x" } : r))],
        ["the recheck of SIDES", up.map((r) => (r.kind === "recheck" ? { ...r, arm: "SIDES" } : r))], ["the recheck another score", up.map((r) => (r.kind === "recheck" ? { ...r, score: r.score + 0.001 } : r))], ["the floors another scene's", up.map((r) => (r.kind === "floors" ? { ...r, reflex: { score: 0.65 } } : r))],
        ["an untrained fly not the reflex", up.map((r) => (r.kind === "floors" ? { ...r, untrained: { ...r.untrained, W120: 0.6 } } : r))], ["another wiring", up.map((r) => (r.arm === "SIDES" && r.s === 1430 ? { ...r, edgesHash: "y" } : r))],
        ["a short history", up.map((r) => (r.arm === "W60" && r.s === 1411 ? { ...r, history: [{ it: 0 }, { it: 10 }] } : r))], ["a record of no kind", [...up, { kind: "what" }]], ["a draw of another round", [...up.filter((r) => !(r.arm === "W60" && r.s === 1432)), { ...up[1], s: 1232 }]]];
    ok("!! checkRecords: nothing on the planted good set, and something on every broken one", C.checkRecords(up).length === 0 && broke.every(([, L]) => C.checkRecords(L).length > 0), broke.filter(([, L]) => C.checkRecords(L).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    const R = broke.map(([n, L]) => [n, C.reading(L, SW)]);
    ok("!! each of 13 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.tests === null && x.width === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = C.readingLines(lad);
    ok("readingLines prints the checks, the four arms with their marks, the four tests with their words, the no-correction and IN PART line, the width and the side weights", L.length === 2 + 4 + 8 + 3 && L.includes("  " + C.WORDS.Q90[2]) && L.includes("  " + C.WORDS.U[0]) &&
        L.includes(`  (${C.NO_CORRECTION}; ${C.IN_PART})`) && L.includes("the width: sigma 90 is the narrowest whose word against SIDES is not WORSE") && /sigma 120 0\.8000 \/ 0\.6000$/.test(L.at(-1)) && /0\.6000  0\.6250  0\.6750  0\.7490$/.test(L[2]));
    ok("readingLines says when none matches", C.readingLines(Rd).includes("the width: none of the three matches SIDES"));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S for the four arms and the round's draws only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["job", "W120", "1405"])) === J({ cmd: "job", arm: "W120", s: 1405 }) && [["job", "RF", "1405"], ["job", "W90", "1400"], ["job", "W90", "1433"], ["job", "W90", "1205"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeRfWidth.mjs");
    ok("!! the command is this round's: every arm of every draw, W90 draw 1401 a second time, the floors once, its file, no score printed", /FP\.trainJob\(args\.arm, args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\("W90", FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /for \(const s of FP\.DRAWS\) for \(const a of FP\.ARM_NAMES\)/.test(c) && /import \* as FP from "\.\/flyEscapeRfWidth\.mjs"/.test(c) && /no score is printed/.test(c) &&
        /FILE = path\.join\(ENG, FP\.RESULTS\)/.test(c) && !/RfInputs|GAIN/.test(c));
    const me = src("tools/ship/flyEscapeRfWidth-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0];
    const calls = [...me.matchAll(/(?:C|S15|RI)\.trainJob\(([^)]*)\)/g)].map((m) => m[1]), reads = [...me.matchAll(/path\.join\(ENG, (C\.RESULTS)\)/g)];
    ok("!! THIS GATE TRAINS ONLY DRAW 900 WITH RECIPES OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length >= 7 && calls.every((x) => /OWN, (TINY|SMALL)$/.test(x)) && reads.length === 0 && !/import[^;]*child_process/.test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_RF_WIDTH_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at 1b5c7582a before it was read, and is read here from the file; four flies flown again from their weights, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines), rec = (a, s) => lines.find((r) => r.kind === "draw" && r.arm === a && r.s === s);
    ok("!! the results file is the one the run wrote: 130 records, sha256 ad229e74d305d28f...", lines.length === 130 && createHash("sha256").update(bytes).digest("hex") === "ad229e74d305d28f624aadd32e6062e6789da10119e260c47246230e8e313256");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(C.readingLines(R)) === J([
        "the checks hold: 128 trainings, each once and whole with round 15's recipe and its arm's inputs on the real circuit; W90 draw 1401 the same twice; the floors the plain scene's, every untrained fly the reflex",
        "arm     n   mean    median  sd      least   most    below the reflex  below 0.72   mean return at iterations 0, 25, 75, 149",
        "SIDES  32  0.7510  0.7515  0.0027  0.7460  0.7553   0                 0           0.5731  0.6901  0.7340  0.7391",
        "W60    32  0.7114  0.7135  0.0268  0.6464  0.7505   1                19           0.5875  0.6729  0.6922  0.7037",
        "W90    32  0.7420  0.7531  0.0207  0.6895  0.7556   0                 6           0.5734  0.6968  0.7158  0.7264",
        "W120   32  0.7485  0.7540  0.0104  0.7194  0.7567   0                 1           0.5620  0.7020  0.7302  0.7348",
        "Q60 (W60 against SIDES, the same draw): 2 above, 30 below, 0 equal; exact two-sided p 2.463e-7",
        "  W60 ESCAPES WORSE THAN SIDES",
        "Q90 (W90 against SIDES, the same draw): 19 above, 13 below, 0 equal; exact two-sided p 3.771e-1",
        "  W90 CANNOT BE TOLD APART FROM SIDES",
        "Q120 (W120 against SIDES, the same draw): 19 above, 13 below, 0 equal; exact two-sided p 3.771e-1",
        "  W120 CANNOT BE TOLD APART FROM SIDES",
        "U (W120 against W90, the same draw): 20 above, 12 below, 0 equal; exact two-sided p 2.153e-1",
        "  W120 CANNOT BE TOLD APART FROM W90",
        "  (four tests at alpha 0.01 each, no correction across them; the left side's positions rest on a calibration read IN PART (Part 49))",
        "the width: sigma 90 is the narrowest whose word against SIDES is not WORSE",
        "described: on 20252 mover ticks of the audit lives (the reflex flying), the mean field weight on the mover's side / the far side: sigma 60 0.6179 / 0.2023; sigma 90 0.7691 / 0.4175; sigma 120 0.8518 / 0.5892"]), J(C.readingLines(R).slice(6, 9)));
    ok("!! *** Q60 WORSE (2 to 30); Q90, Q120 and U CANNOT BE TOLD; THE WIDTH SIGMA 90 ***", R.tests.Q60.word === C.WORDS.Q60[1] && R.tests.Q60.below === 30 && R.tests.Q90.word === C.WORDS.Q90[2] && R.tests.Q120.word === C.WORDS.Q120[2] &&
        R.tests.U.word === C.WORDS.U[2] && R.width === 90);
    const again = (a, s) => { const r = rec(a, s), p = C.ROUND.policyOf(a, s); p.setParams(unpackWeights(r.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    const four = [["SIDES", 1401], ["W60", 1401], ["W90", 1401], ["W120", 1432]];
    ok("!! RE-SCORED AFTER THE READING (draws chosen before it): SIDES, W60 and W90 on draw 1401 and W120 on 1432 give their scores again from their weights to the bit", four.every(([a, s]) => again(a, s) === rec(a, s).score));
    const note = src("brain/FLY_ESCAPE_RF_WIDTH_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries the four words, the commit, the width, the shape said as read after seeing, every expectation against what came",
        /## 7\. The result/.test(note) && ["Q60", "Q90", "Q120", "U"].every((q) => res.includes(`\`${R.tests[q].word}\``)) && /1b5c7582a/.test(res) && /\*\*The width: sigma 90\*\*/.test(res) && /\*\*Read after seeing the scores, and not tested:\*\*/.test(res) &&
        /Q60 WORSE \(85\): \*\*came\*\*/.test(res) && /Q90 WORSE \(55\): \*\*did not come\*\*/.test(res) && /Q90 CANNOT \(40\): \*\*came\*\*/.test(res) && /Q120 WORSE \(45\): \*\*did not come\*\*/.test(res) &&
        /Q120 CANNOT \(45\): \*\*came\*\*/.test(res) && /U CANNOT \(50\): \*\*came\*\*/.test(res) && /U BETTER \(30\): \*\*did not come\*\*/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-escape-rf-width"')[1].split("},")[0];
    ok("the backlog row is DONE and names section 7, the four words and the width", /blocker: "DONE -- read 2026-12-10 \(brain\/FLY_ESCAPE_RF_WIDTH_WIP\.md section 7\): Q60 W60 WORSE[^"]*Q90 W90 CANNOT BE TOLD[^"]*Q120 W120 CANNOT BE TOLD[^"]*U W120 CANNOT BE TOLD[^"]*The width is sigma 90/.test(row));
    const post = src("tools/ship/flyEscapeRfWidth-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores flies from their weights and starts no process", !/trainJob\(|trainOne\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1);
});
console.log(`\nflyEscapeRfWidth-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
