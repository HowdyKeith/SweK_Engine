// WebGLEngine/tools/ship/flyEscapeRfInputs-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeRfInputs-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- it trains only on draw 900 with recipes of a few iterations, reads no record of the round's, and
// starts no process)
//
// THE GATE OF THE RECEPTIVE-FIELD INPUTS ROUND (registered in brain/FLY_ESCAPE_RF_INPUTS_WIP.md before tools/ship/flyEscapeRfInputs.mjs, its command and the scene's sigma and gain existed).
//   1  THE ROUND'S NUMBERS   the draws (none any escape round trained), the arms, G (from the scene, pinned), sigma 60, the recipe, the words; the registration says the same
//   2  THE SCENE             a field's sigma and gain are off by default and change nothing; the first 57 numbers are the read round's to the bit; WIDE's block is the sigma-60 Gaussian, GAIN's G times RF's;
//                             a bad sigma or gain refused; the round factory passes them through
//   3  THE ARMS              RF and SIDES are the read round's and round 15's (and train to the bit as they do); GAIN reads its block, WIDE its block, BOTH SIDES's and RF's (80 inputs); every untrained fly the reflex
//   4  THE RECORDS           made here, scores planted: R1-R3 and S1-S3 better, worse and not told, paired by draw; the broken sets refused; the marks; the lines
//   5  THE COMMAND           it is this round's; no training of the round's draws, no read of its records
// SABOTAGE LOG (2026-12-06, before any training of the round; byte-safe worktree runner, this gate alone). The library: M01 G changed 2 | M02 WIDE sigma 45 3 | M03 GAIN reads WIDE's block 2 | M04 BOTH
//   reads RF twice 3 | M06 the read round's draws 6 | M07 the recheck's score unchecked 1 | M08 G unchecked in the records 1 | M09 S tests against RF 2 | M11 marks at 50 3 | M12 every arm held to RF's
//   weight count 2 | M13 WIDE's fields carry a gain 2 | M14 only RF's untrained fly checked 1 | M15 alpha 0.05 1 | M16 the recipe unchecked 1. FIRST PASS: M05 (G's sides miss a mover dead ahead) went 0 red
//   -- the audit lives hold no mover exactly ahead, so G did not move; the factor is now sidesFactor() and a row checks side 0. M10 (a tie counted for the claim) is EQUIVALENT and declared: a tie of
//   above and below has p 1, never at 0.01.
//   The scene (brain/rl/escapeEnv.mjs): E01 gain ignored 1 | E02 sigma ignored 1 | E03 a sigma or gain of 0 taken 1 | E04 fieldOf drops sigma 3. The round factory (tools/ship/flyEscape.mjs): F01 it
//   strips sigma and gain 1. M05 re-ran RED (1). Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeRfInputs.mjs";
import * as RF0 from "./flyEscapeReceptiveFields.mjs";
import * as S15 from "./flyEscapeSides.mjs";
import * as E1 from "./flyEscape.mjs";
import { EscapeEnv, RULES, SIDED_OBS_DIM, FIELD_SIGMA, azimuthOf, fieldWeight, fieldOk, fieldOf } from "../../brain/rl/escapeEnv.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";
import { MaskedCircuitPolicy } from "../../brain/rl/maskedCircuitPolicy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), LIVES = Object.freeze([123457, 123459, 123461, 123463]);
const ROUNDS = ["flyEscape", "flyEscapeCoact", "flyEscapeDegree", "flyEscapeFibreOnly", "flyEscapeFibres", "flyEscapeFishMemory", "flyEscapeFishSmall", "flyEscapeFresh", "flyEscapeHabituate", "flyEscapeLongTold",
    "flyEscapeMemory", "flyEscapeMemoryStep", "flyEscapeReflex", "flyEscapeSides", "flyEscapeSmallLong", "flyEscapeSplit", "flyEscapeTakeoffTrained", "flyEscapeVision", "flyEscapeReceptiveFields"];
const earlier = await Promise.all(ROUNDS.map((f) => import(`./${f}.mjs`)));
console.log("flyEscapeRfInputs-selfcheck -- why the receptive-field inputs taught almost nothing: the numbers, the scene, the arms, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! draws 1201 to 1232; five arms RF, SIDES, GAIN, BOTH, WIDE; GAIN, BOTH and WIDE tested", J(C.DRAWS) === J(Array.from({ length: 32 }, (_, k) => 1201 + k)) && J(C.ARM_NAMES) === J(["RF", "SIDES", "GAIN", "BOTH", "WIDE"]) && J(C.TESTED) === J(["GAIN", "BOTH", "WIDE"]));
    const used = new Set(earlier.flatMap((m) => [...(m.DRAWS || m.SEEDS || m.ROUND?.SEEDS || [])]));
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (19 rounds' libraries, the last 1101 to 1132), nor the gate's own", C.DRAWS.every((s) => !used.has(s)) && Math.max(...used) === 1132 && used.has(1101) && used.has(1001) && !C.DRAWS.includes(OWN));
    ok("!! THE SIDES FACTOR IS THE SIDED VIEW'S: a left cell sees a mover on the left, a right cell one on the right, and both one dead ahead or behind (side 0), as escapeEnv gives both eyes", C.sidesFactor(true, 1) === 1 && C.sidesFactor(true, -1) === 0 &&
        C.sidesFactor(false, -1) === 1 && C.sidesFactor(false, 1) === 0 && C.sidesFactor(true, 0) === 1 && C.sidesFactor(false, 0) === 1);
    ok("!! G FROM THE SCENE IS THE PINNED G (2.4664715389994343), the SIDES factor's mean over the RF weight's on the audit lives' mover ticks", C.gainOf() === C.G && C.G === 2.4664715389994343);
    ok("!! round 15's recipe, started at the reflex; the scene the sided view with 120 fields (137 numbers): RF's, then sigma 60, then gain G; 454 weights an arm, BOTH 494", J(C.RECIPE) === J(S15.RECIPE) && C.ROUND.START === "reflex" && C.ROUND.SIDES === true &&
        C.ROUND.OBS_DIM === 137 && C.SCENE_FIELDS.length === 120 && C.WIDE_SIGMA === 60 && C.SCENE_FIELDS.slice(0, 40).every((f, i) => J(f) === J(RF0.FIELDS[i])) && C.SCENE_FIELDS.slice(40, 80).every((f, i) => J(f) === J({ ...RF0.FIELDS[i], sigma: 60 })) &&
        C.SCENE_FIELDS.slice(80).every((f, i) => J(f) === J({ ...RF0.FIELDS[i], gain: C.G })) && J(C.WEIGHTS) === J({ RF: 454, SIDES: 454, GAIN: 454, BOTH: 494, WIDE: 454 }) && J(C.ROUND.SEEDS) === J(C.DRAWS));
    ok("!! the words, alpha 0.01, the failure mark 0.72, the results file, the marks, the IN PART and no-correction lines", J(C.WORDS.R1) === J(["GAIN ESCAPES BETTER THAN RF", "GAIN ESCAPES WORSE THAN RF", "GAIN CANNOT BE TOLD APART FROM RF"]) &&
        J(C.WORDS.S2) === J(["BOTH ESCAPES BETTER THAN SIDES", "BOTH ESCAPES WORSE THAN SIDES", "BOTH CANNOT BE TOLD APART FROM SIDES"]) && J(C.WORDS.R3) === J(["WIDE ESCAPES BETTER THAN RF", "WIDE ESCAPES WORSE THAN RF", "WIDE CANNOT BE TOLD APART FROM RF"]) &&
        Object.keys(C.WORDS).length === 6 && C.ALPHA === 0.01 && C.FAIL_BELOW === 0.72 && C.RESULTS === "brain/flyEscapeRfInputsRound.jsonl" && J(C.MARKS) === J([0, 25, 75, 149]) && C.IN_PART === RF0.IN_PART && /no correction/.test(C.NO_CORRECTION));
    const note = src("brain/FLY_ESCAPE_RF_INPUTS_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, the arms, sigma 60, G's definition, the tests, the expectations", /\*\*Draws 1201 to 1232\*\* \(32\)/.test(note) && /\*\*WIDE \(the fields are too narrow\):\*\* RF with sigma 60 degrees/.test(note) &&
        /G is \(the mean over the 40 cells of the SIDES factor\) divided by \(the mean over the 40 cells of the field weight\)/.test(note) && /Six tests, with no correction across them/.test(note) &&
        /R2 BOTH: BETTER 75, CANNOT 23, WORSE 2\./.test(note) && /GAIN draw 1201 trained a second time/.test(note) && note.includes(C.RESULTS));
});

console.log("\n2. THE SCENE");
section(() => {
    const old = new EscapeEnv({ maxSteps: 160, sides: true, fields: RF0.FIELDS }), nu = new EscapeEnv({ maxSteps: 160, sides: true, fields: C.SCENE_FIELDS });
    let same = true, wide = true, gain = true, ticks = 0;
    for (const seed of LIVES) {
        let a = old.reset(seed), b = nu.reset(seed), done = false, k = 0;
        while (!done) {
            if (J([...a]) !== J([...b].slice(0, 57))) same = false;
            if (b[0] > 0) { ticks++; const az = azimuthOf(Math.atan2(b[5], b[4]), nu.facing);
                RF0.FIELDS.forEach((f, i) => { if (!(Math.abs(b[57 + i] - fieldWeight(az, f.az, 60) * b[f.reads]) < 1e-6)) wide = false; if (!(Math.abs(b[97 + i] - C.G * b[17 + i]) < 1e-6)) gain = false; }); }
            else if ([...b].slice(17).some((x) => x !== 0)) wide = false;
            const act = (k++ % 7 < 3) ? [1] : RULES.reflex(a), ra = old.step(act), rb = nu.step(act); a = ra.obs; b = rb.obs; done = ra.done;
            if (ra.reward !== rb.reward || ra.done !== rb.done) same = false;
        }
    }
    ok("!! THE FIRST 57 NUMBERS ARE THE READ ROUND'S TO THE BIT, and every reward and end, on 4 lives with a fly that walks both ways", same && ticks > 50, String(ticks));
    ok("!! WIDE's block is the sigma-60 Gaussian times the size or rate; no mover, all 0", wide);
    ok("!! GAIN's block is G times RF's", gain);
    ok("!! a field without sigma or gain is copied as { az, reads } alone and computed as before (sigma 30)", J(fieldOf({ az: 5, reads: 1 })) === J({ az: 5, reads: 1 }) && J(fieldOf({ az: 5, reads: 1, sigma: 60, gain: 2 })) === J({ az: 5, reads: 1, sigma: 60, gain: 2 }) && FIELD_SIGMA === 30);
    ok("!! a bad sigma or gain is refused (0, below 0, not a number); a good one taken", [{ sigma: 0 }, { sigma: -3 }, { sigma: NaN }, { gain: 0 }, { gain: -1 }, { gain: "2" }].every((x) => !fieldOk({ az: 0, reads: 1, ...x }) && (() => { try { new EscapeEnv({ sides: true, fields: [{ az: 0, reads: 1, ...x }] }); return false; } catch { return true; } })()) &&
        fieldOk({ az: 0, reads: 1, sigma: 60, gain: 2.5 }));
    ok("!! the round factory passes sigma and gain through to its scene", E1.makeEscapeRound({ results: "x", sides: true, fields: C.SCENE_FIELDS }).FIELDS.every((f, i) => J(f) === J(C.SCENE_FIELDS[i])));
});

console.log("\n3. THE ARMS");
section(() => {
    ok("!! RF is the read round's RF, SIDES round 15's SIDES", C.INPUTS.RF === RF0.INPUTS.RF && C.INPUTS.SIDES === S15.INPUTS.SIDES);
    ok("!! GAIN gives cell i field 97 + i, WIDE field 57 + i: each its own cell's field in its block", J(C.INPUTS.GAIN) === J(RF0.FIELD_CELLS.map((u, i) => [u, 97 + i])) && J(C.INPUTS.WIDE) === J(RF0.FIELD_CELLS.map((u, i) => [u, 57 + i])));
    ok("!! BOTH gives each of the 40 cells its SIDES number and its RF number, 80 inputs, nothing else", C.INPUTS.BOTH.length === 80 && J(C.INPUTS.BOTH) === J([...S15.INPUTS.SIDES, ...RF0.INPUTS.RF]) &&
        RF0.FIELD_CELLS.every((u) => C.INPUTS.BOTH.filter((p) => p[0] === u).length === 2) && !C.INPUTS.BOTH.some((p) => T.GF.includes(p[0])));
    const s = C.trainJob("SIDES", OWN, TINY), s15 = S15.trainJob("SIDES", OWN, TINY), r = C.trainJob("RF", OWN, TINY), r0 = RF0.trainJob("RF", OWN, TINY);
    ok("!! SIDES AND RF TRAIN TO THE BIT AS ROUND 15's SIDES AND THE READ ROUND'S RF DO (draw 900, 2 iterations): the new blocks change nothing they read", s.weightsHash === s15.weightsHash && s.score === s15.score && r.weightsHash === r0.weightsHash && r.score === r0.score && s.G === C.G, `${s.weightsHash} | ${r.weightsHash}`);
    const b = C.trainJob("BOTH", OWN, TINY);
    ok("!! BOTH trains with 494 weights and another fly than SIDES and RF", b.weightCount === 494 && b.weightsHash !== s.weightsHash && b.weightsHash !== r.weightsHash);
    // An untrained fly's output is the reflex's whatever it sees, so the inputs are shown on the cells: each arm's 40 visual cells, its own inputs at their starting weights and a bias of 1, respond when its
    // own block is raised and not when another is (13-16 the sided view, 17-56 RF's, 57-96 WIDE's, 97-136 GAIN's).
    const base = new Float32Array(137); base[0] = 1; base[1] = 0.3; base[2] = 0.4; for (let i = 13; i < 137; i++) base[i] = 0.2;
    const resp = (a, lo, hi) => { const p = new MaskedCircuitPolicy({ obsDim: 137, units: T.NEURON_ORDER.length, inputs: [...C.INPUTS[a]], edges: T.EDGES.map((e) => [e[0], e[1]]), outputs: [...T.GF], seed: 7 }); p.b1.fill(1);
        const h0 = Array.from(p.activity(base)), o = Float32Array.from(base); for (let i = lo; i < hi; i++) o[i] = 0.9; const h1 = Array.from(p.activity(o)); return RF0.FIELD_CELLS.filter((u) => h0[u] !== h1[u]).length; };
    const seen = Object.fromEntries(C.ARM_NAMES.map((a) => [a, [[13, 17], [17, 57], [57, 97], [97, 137]].map(([l, h]) => resp(a, l, h))]));
    ok("!! EACH ARM'S CELLS SEE ITS OWN BLOCK AND NO OTHER: SIDES the sided view, RF 17-56, WIDE 57-96, GAIN 97-136, BOTH the sided view and 17-56 (all 40 cells each)", J(seen) === J({ RF: [0, 40, 0, 0], SIDES: [40, 0, 0, 0], GAIN: [0, 0, 0, 40], BOTH: [40, 40, 0, 0], WIDE: [0, 0, 40, 0] }), J(seen));
    const un = C.ARM_NAMES.map((a) => { const p = C.ROUND.policyOf(a, OWN); return C.ROUND.auditScore((o) => p.act(o), LIVES).score; }), rx = C.ROUND.auditScore(RULES.reflex, LIVES).score;
    ok("!! every untrained fly of the five arms is the reflex on the gate's lives (the start)", un.every((u) => u === rx), J([un, rx]));
    let refused = false; try { C.trainJob("SHIFT", OWN, TINY); } catch { refused = true; }
    ok("!! an arm not of this round is refused", refused);
});

console.log("\n4. THE RECORDS (made here)");
const CV = Object.freeze({ ticks: 1, uncovered: 0, meanTop: 1 });
const HIST = Object.freeze([0, 25, 50, 75, 100, 125, 149].map((it) => ({ it, ret: 0.6 + it / 1000 })));
function planted(score) {
    const rec = { kind: "floors", G: C.G, untrained: {} }; for (const k of Object.keys(C.FLOORS)) rec[k] = { score: C.FLOORS[k] }; for (const a of C.ARM_NAMES) rec.untrained[a] = C.FLOORS.reflex;
    const base = { RF: C.trainJob("RF", OWN, TINY), BOTH: C.trainJob("BOTH", OWN, TINY) }, out = [rec];
    for (const a of C.ARM_NAMES) for (const s of C.DRAWS) out.push({ ...(a === "BOTH" ? base.BOTH : base.RF), arm: a, s, recipe: { ...C.RECIPE }, score: score(a, s), history: HIST.map((h) => ({ ...h })) });
    out.push({ ...out.find((r) => r.arm === "GAIN" && r.s === C.DRAWS[0]), kind: "recheck" });
    return out;
}
section(() => {
    const wob = (s) => 0.70 + 0.01 * Math.sin(s), lift = { RF: 0, SIDES: 0.02 };
    const up = planted((a, s) => wob(s) + (lift[a] ?? 0.03)), dn = planted((a, s) => wob(s) + (lift[a] ?? -0.01)), mid = planted((a, s) => wob(s) + (a === "SIDES" ? 0.02 : a === "RF" ? 0 : 0.02));
    const Ru = C.reading(up, CV), Rd = C.reading(dn, CV), Rm = C.reading(mid, CV);
    ok("!! tested arms above RF and SIDES on every draw: R1-R3 and S1-S3 BETTER", Ru.checks.length === 0 && [1, 2, 3].every((k) => Ru.tests[`R${k}`].word === C.WORDS[`R${k}`][0] && Ru.tests[`S${k}`].word === C.WORDS[`S${k}`][0]), J(Ru.checks.slice(0, 2)));
    ok("!! below both on every draw: all WORSE", [1, 2, 3].every((k) => Rd.tests[`R${k}`].word === C.WORDS[`R${k}`][1] && Rd.tests[`S${k}`].word === C.WORDS[`S${k}`][1]));
    ok("!! level with SIDES on every draw: S CANNOT (32 ties, against the claim), R BETTER", [1, 2, 3].every((k) => Rm.tests[`S${k}`].word === C.WORDS[`S${k}`][2] && Rm.tests[`S${k}`].ties === 32 && Rm.tests[`R${k}`].word === C.WORDS[`R${k}`][0]));
    const one = planted((a, s) => (a === "BOTH" ? 0.74 + 0.0001 * s : a === "RF" ? 0.74 + 0.0001 * (2433 - s) : a === "SIDES" ? 0.5 : 0.6)), Ro = C.reading(one, CV);
    ok("!! R2 IS BOTH AGAINST RF PAIRED BY DRAW (BOTH rising, RF falling, the same scores: 16 above, 16 below, not told); S2 against SIDES alone; R1 GAIN's own", Ro.tests.R2.above === 16 && Ro.tests.R2.below === 16 && Ro.tests.R2.word === C.WORDS.R2[2] &&
        Ro.tests.S2.word === C.WORDS.S2[0] && Ro.tests.R1.word === C.WORDS.R1[1] && Ro.tests.S1.word === C.WORDS.S1[0]);
    const near = (cut) => C.reading(planted((a, s) => (a === "WIDE" ? wob(s) + (s <= cut ? 0.005 : -0.005) : wob(s))), CV).tests.R3;
    ok("!! at 0.01: 24 above and 8 below is told (p 0.007); 23 to 9 is not", near(1224).above === 24 && near(1224).word === C.WORDS.R3[0] && near(1223).word === C.WORDS.R3[2]);
    ok("the marks: each arm's mean return at iterations 0, 25, 75 and 149; the counts below the reflex and 0.72", Ru.groups.RF.marks.every((m, i) => Math.abs(m - [0.6, 0.625, 0.675, 0.749][i]) < 1e-12) && Ru.groups.RF.belowReflex === 0 && Ru.groups.RF.failed === 32 && Ru.groups.GAIN.failed === 0);
    const broke = [["a draw missing", up.filter((r) => !(r.arm === "WIDE" && r.s === 1217))], ["a draw twice", [...up, up[5]]], ["another recipe", up.map((r) => (r.arm === "GAIN" && r.s === 1209 ? { ...r, recipe: { ...C.RECIPE, lr: 0.1 } } : r))],
        ["a record without G", up.map((r) => (r.arm === "RF" && r.s === 1220 ? { ...r, G: undefined } : r))], ["a record with another G", up.map((r) => (r.arm === "RF" && r.s === 1221 ? { ...r, G: 2.5 } : r))],
        ["BOTH with 454 weights", up.map((r) => (r.arm === "BOTH" && r.s === 1203 ? { ...r, ...planted(() => 0.7)[1], arm: "BOTH", s: 1203 } : r))], ["the recheck another fly", up.map((r) => (r.kind === "recheck" ? { ...r, weightsHash: "x" } : r))],
        ["the recheck of RF", up.map((r) => (r.kind === "recheck" ? { ...r, arm: "RF" } : r))], ["the recheck another score", up.map((r) => (r.kind === "recheck" ? { ...r, score: r.score + 0.001 } : r))], ["the floors another scene's", up.map((r) => (r.kind === "floors" ? { ...r, reflex: { score: 0.65 } } : r))],
        ["an untrained fly not the reflex", up.map((r) => (r.kind === "floors" ? { ...r, untrained: { ...r.untrained, BOTH: 0.6 } } : r))], ["another wiring", up.map((r) => (r.arm === "SIDES" && r.s === 1230 ? { ...r, edgesHash: "y" } : r))],
        ["a short history", up.map((r) => (r.arm === "RF" && r.s === 1211 ? { ...r, history: [{ it: 0 }, { it: 10 }] } : r))], ["a record of no kind", [...up, { kind: "what", G: C.G }]]];
    const R = broke.map(([n, L]) => [n, C.reading(L, CV)]);
    ok("!! checkRecords, called directly (v4939, so the census sees it named): nothing on the planted good set, and something on every broken one", C.checkRecords(up).length === 0 && broke.every(([, L]) => C.checkRecords(L).length > 0), broke.filter(([, L]) => C.checkRecords(L).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    ok("!! each of 14 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.tests === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = C.readingLines(Ru);
    ok("readingLines prints the checks, the five arms with their marks, the six tests with their words, the no-correction and IN PART line, G and WIDE's coverage", L.length === 2 + 5 + 12 + 2 && L.includes("  " + C.WORDS.R2[0]) && L.includes("  " + C.WORDS.S3[0]) &&
        L.includes(`  (${C.NO_CORRECTION}; ${C.IN_PART})`) && /^described: G 2\.4664715389994343; WIDE's fields \(sigma 60\) on 1 mover ticks/.test(L.at(-1)) && /0\.6000  0\.6250  0\.6750  0\.7490$/.test(L[2]));
    const cv = C.wideCoverage(LIVES);
    ok("WIDE's coverage on the gate's lives: a share in [0, 1], the mean largest weight in (0, 1], wider than RF's", cv.ticks > 50 && cv.uncovered >= 0 && cv.uncovered <= 1 && cv.meanTop > 0 && cv.meanTop <= 1 && cv.meanTop >= RF0.coverage(LIVES).meanTop, J(cv));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S for the five arms and the round's draws only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["job", "BOTH", "1205"])) === J({ cmd: "job", arm: "BOTH", s: 1205 }) && [["job", "SHIFT", "1205"], ["job", "RF", "1200"], ["job", "RF", "1233"], ["job", "RF", "1105"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeRfInputs.mjs");
    ok("!! the command is this round's: every arm of every draw, GAIN draw 1201 a second time, the floors once, its file, no score printed", /FP\.trainJob\(args\.arm, args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\("GAIN", FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /for \(const s of FP\.DRAWS\) for \(const a of FP\.ARM_NAMES\)/.test(c) && /import \* as FP from "\.\/flyEscapeRfInputs\.mjs"/.test(c) && /no score is printed/.test(c) &&
        /FILE = path\.join\(ENG, FP\.RESULTS\)/.test(c) && !/ReceptiveFields/.test(c));
    const me = src("tools/ship/flyEscapeRfInputs-selfcheck.mjs");
    const calls = [...me.matchAll(/(?:C|S15|RF0)\.trainJob\(([^)]*)\)/g)].map((m) => m[1]), reads = [...me.matchAll(/path\.join\(ENG, (C\.RESULTS)\)/g)];
    ok("!! THIS GATE TRAINS ONLY DRAW 900 WITH RECIPES OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", calls.length >= 8 && calls.every((x) => /OWN, TINY$/.test(x)) && reads.length === 0 && !/import[^;]*child_process/.test(me), J(calls));
});

console.log(`\nflyEscapeRfInputs-selfcheck: ${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
