// WebGLEngine/tools/ship/flyEscapeReceptiveFields-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeReceptiveFields-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- it trains only on draw 900 with recipes of a few iterations, reads no record of the round's,
// and starts no process)
//
// THE GATE OF THE ESCAPE ROUND ON RECEPTIVE FIELDS (registered in brain/FLY_ESCAPE_RECEPTIVE_FIELDS_WIP.md before tools/ship/flyEscapeReceptiveFields.mjs, its command and the scene's receptive-field
// view existed).
//
//   1  THE ROUND'S NUMBERS      the draws (none any escape round trained), the arms, the recipe, the scene, the words; the registration says the same
//   2  THE SCENE                the field view is off by default and changes nothing; on, the first 17 numbers are round 15's to the bit; a field's number is its Gaussian times the size or rate;
//                                the azimuth's sign (right positive) and a field across the midline; the wrap at 180; only with the sided view
//   3  THE ARMS                 the 40 cells' azimuths are Part 48's of the same body, type and side; RF reads its own field, SHIFT the next cell's of its type and side (none its own), SIDES round
//                                15's and trains to the bit as it does; the start is the reflex
//   4  THE RECORDS              made here, scores planted: F1 and F2 better, worse and not told, paired by draw, ties against the claim; the broken sets refused; the IN PART line beside each word
//   5  THE COMMAND              it is this round's; no training of the round's draws, no read of its records
//   6  THE VERDICT              the results file as committed unread at 55f531efe: the checks, the reading to the line, F1 and F2, the training histories (section 7's correction), three re-scores, the note
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, this gate alone, rows red. The scene (brain/rl/escapeEnv.mjs): E1 the azimuth's sign flipped 1 | E2 no wrap at 180 1 | E3 every field reads
//   the size 1 | E4 sigma 25 3 | E5 fields without the sided view 1 | E6 the fields one place early 3 | E7 the fields from a fixed facing 1. The library: L1 SHIFT reads its own field 2 | L2 the
//   shift across groups 1 | L3 LC4 reads the size 1 | L4 the draws round 23's 6 | L5 F1 against SHIFT 1 | L6 the recheck's score unchecked 1 (FINDING: first 0 red -- no broken set changed
//   only the recheck's score; one now does) | L7 no IN PART beside F1 1 | L8 the record untagged 3 | L9 left cells mirrored to the right 1 | L10 alpha dropped 1. The round factory
//   (tools/ship/flyEscape.mjs): R1 the trainer's scene without fields 1 | R2 the observation's size without fields 3. Restored, sha256 all identical.
// THE VERDICT'S SABOTAGES (2026-12-06, after the reading, the same runner, this gate alone): V1 coverage at 0.4 1 | V2 F2 against SIDES 4 | V3 SHIFT given the previous cell 2 | V4 sigma 31 (the
//   scene) 5.
"use strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeReceptiveFields.mjs";
import * as S15 from "./flyEscapeSides.mjs";
import * as E1 from "./flyEscape.mjs";
import { EscapeEnv, RULES, SIDED_OBS_DIM, FIELD_SIGMA, azimuthOf, fieldWeight } from "../../brain/rl/escapeEnv.mjs";
import * as T from "../../brain/gfVisualTopology.mjs";
import { unpackWeights } from "./paintingFly.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8");
const OWN = 900, TINY = Object.freeze({ ...C.RECIPE, iters: 2, pop: 4, trainEps: 2, battery: 24 }), LIVES = Object.freeze([123457, 123459, 123461, 123463]);
const ROUNDS = ["flyEscape", "flyEscapeCoact", "flyEscapeDegree", "flyEscapeFibreOnly", "flyEscapeFibres", "flyEscapeFishMemory", "flyEscapeFishSmall", "flyEscapeFresh", "flyEscapeHabituate", "flyEscapeLongTold",
    "flyEscapeMemory", "flyEscapeMemoryStep", "flyEscapeReflex", "flyEscapeSides", "flyEscapeSmallLong", "flyEscapeSplit", "flyEscapeTakeoffTrained", "flyEscapeVision"];
const earlier = await Promise.all(ROUNDS.map((f) => import(`./${f}.mjs`)));

console.log("flyEscapeReceptiveFields-selfcheck -- the escape round on receptive fields within a side: the numbers, the scene, the arms, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! draws 1101 to 1132; three arms: RF, SIDES, SHIFT; RF the lead, against SIDES and SHIFT", J(C.DRAWS) === J(Array.from({ length: 32 }, (_, k) => 1101 + k)) && J(C.ARM_NAMES) === J(["RF", "SIDES", "SHIFT"]) &&
        C.ROUND.LEAD === "RF" && J(C.ROUND.VERSUS) === J(["SIDES", "SHIFT"]));
    const used = new Set(earlier.flatMap((m) => [...(m.DRAWS || m.SEEDS || m.ROUND?.SEEDS || [])]));
    ok("!! NONE OF THE DRAWS ANY ESCAPE ROUND TRAINED (18 rounds' libraries, the last 1001 to 1048), nor the gate's own", C.DRAWS.every((s) => !used.has(s)) && Math.max(...used) === 1048 && used.has(1001) && used.has(501) && !C.DRAWS.includes(OWN) && !used.has(OWN));
    ok("!! round 15's recipe, started at the reflex, the best return kept, no memory, THE SIDED SCENE WITH 40 FIELDS (57 numbers); 454 weights every arm", J(C.RECIPE) === J(S15.RECIPE) && C.ROUND.START === "reflex" && C.ROUND.REPORT === "return" &&
        C.ROUND.MEMORY === false && C.ROUND.SIDES === true && C.ROUND.FIELDS.length === 40 && C.ROUND.OBS_DIM === 57 && E1.makeEscapeRound({ results: "x" }).FIELDS === null && E1.makeEscapeRound({ results: "x" }).OBS_DIM === 13 &&
        J(C.ROUND.SEEDS) === J(C.DRAWS) && C.WEIGHT === 454 && C.ARM_NAMES.every((a) => C.ROUND.WEIGHTS[a] === 454) && (() => { try { E1.makeEscapeRound({ results: "x", fields: C.FIELDS }); return false; } catch { return true; } })());
    ok("!! the words, alpha 0.01, the floors, the failure mark 0.72, the results file, the IN PART line, sigma 30", J(C.WORDS.F1) === J(["A FLY WHOSE CELLS SEE ONLY THEIR OWN RECEPTIVE FIELDS ESCAPES BETTER THAN ONE WITH SIDED EYES", "A FLY WHOSE CELLS SEE ONLY THEIR OWN RECEPTIVE FIELDS ESCAPES WORSE THAN ONE WITH SIDED EYES", "A FLY WHOSE CELLS SEE ONLY THEIR OWN RECEPTIVE FIELDS CANNOT BE TOLD APART FROM ONE WITH SIDED EYES"]) &&
        J(C.WORDS.F2) === J(["THE MEASURED POSITIONS ESCAPE BETTER THAN SHIFTED ONES", "THE MEASURED POSITIONS ESCAPE WORSE THAN SHIFTED ONES", "THE MEASURED POSITIONS CANNOT BE TOLD APART FROM SHIFTED ONES"]) &&
        C.ALPHA === 0.01 && C.FLOORS.reflex === 0.6465 && C.FAIL_BELOW === 0.72 && C.RESULTS === "brain/flyEscapeReceptiveFieldsRound.jsonl" && C.IN_PART === "the left side's positions rest on a calibration read IN PART (Part 49)" && FIELD_SIGMA === 30);
    const note = src("brain/FLY_ESCAPE_RECEPTIVE_FIELDS_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the draws, sigma, the arms, the tests, the expectations", /\*\*Draws 1101 to 1132\*\* \(32\), none trained by any escape round/.test(note) && /\*\*sigma 30 degrees for every cell of both types, stated here and not fitted\*\*/.test(note) &&
        /\*\*SHIFT\*\*: RF, with each cell given the receptive field of the next cell of its type and side/.test(note) && /the exact sign test over the 32 draws paired by draw/.test(note) &&
        /F1 CANNOT: 45\. F1 WORSE: 35\. F1 BETTER: 20\./.test(note) && /F2 CANNOT: 75\. F2 BETTER: 20\. F2 WORSE: 5\./.test(note) && note.includes(C.RESULTS));
});

console.log("\n2. THE SCENE");
section(() => {
    const sided = new EscapeEnv({ maxSteps: 160, sides: true }), rf = new EscapeEnv({ maxSteps: 160, sides: true, fields: C.FIELDS });
    ok("!! on: 17 + 40 numbers; only with the sided view; a bad field refused", rf.obsDim === 57 && SIDED_OBS_DIM === 17 && [{ fields: C.FIELDS }, { sides: true, fields: [] }, { sides: true, fields: [{ az: 200, reads: 1 }] }, { sides: true, fields: [{ az: 0, reads: 3 }] }]
        .every((o) => { try { new EscapeEnv(o); return false; } catch { return true; } }));
    let same = true, right = true, ticks = 0, crossed = 0;
    for (const seed of LIVES) {
        let a = sided.reset(seed), b = rf.reset(seed), done = false, k = 0;
        while (!done) {
            if (J([...a]) !== J([...b].slice(0, 17))) same = false;
            if (b[0] > 0) { ticks++; const az = azimuthOf(Math.atan2(b[5], b[4]), rf.facing);
                C.FIELDS.forEach((f, i) => { const want = fieldWeight(az, f.az) * b[f.reads]; if (!(Math.abs(b[17 + i] - want) < 1e-6)) right = false; });
                if (Math.sign(az) !== Math.sign(C.FIELDS[0].az) && b[17] > 0.5 * b[2] && b[2] > 0) crossed++; }
            else if ([...b].slice(17).some((x) => x !== 0)) right = false;
            const act = (k++ % 7 < 3) ? [1] : RULES.reflex(a), ra = sided.step(act), rb = rf.step(act); a = ra.obs; b = rb.obs; done = ra.done;
            if (ra.reward !== rb.reward || ra.done !== rb.done) same = false;
        }
    }
    ok("!! WITH IT ON THE FIRST 17 NUMBERS ARE ROUND 15's TO THE BIT, and every reward and end, on 4 lives with a fly that walks both ways", same && ticks > 50, String(ticks));
    ok("!! EVERY FIELD'S NUMBER is its Gaussian at the mover's azimuth times obs[2] (LC4) or obs[1] (LPLC2); no mover, all 0", right);
    const e = new EscapeEnv({ maxSteps: 160, sides: true, fields: [{ az: 90, reads: 1 }, { az: -90, reads: 1 }, { az: 6, reads: 2 }, { az: 170, reads: 1 }] }); e.reset(LIVES[0]); e.facing = [1, 0];
    const v = (b) => [...e._obs(null, { d: 3, size: 0.2, bearing: b })].slice(17);
    const r = v(Math.PI / 2), l = v(-Math.PI / 2), back = v(Math.PI);
    ok("!! THE AZIMUTH IS ROUND 15's SIDES: facing +x, a mover toward +z (the right) is at +90 and fills the +90 field, toward -z at -90; dead behind, 180 lies 10 from a field at 170 across the wrap",
        Math.abs(azimuthOf(Math.PI / 2, [1, 0]) - 90) < 1e-9 && Math.abs(azimuthOf(-Math.PI / 2, [1, 0]) + 90) < 1e-9 && e.sideOf(Math.PI / 2) === -1 && r[0] > 0.39 && r[1] < 1e-3 && l[1] > 0.39 && l[0] < 1e-3 &&
        Math.abs(back[3] - 0.4 * Math.exp(-0.5 * (10 / 30) ** 2)) < 1e-6 && Math.abs(r[0] - 0.4) < 1e-6 && Math.abs(fieldWeight(180, 170) - Math.exp(-0.5 / 9)) < 1e-12 && Math.abs(fieldWeight(-175, 175) - Math.exp(-0.5 / 9)) < 1e-12, J([r, l, back]));
    ok("!! A FIELD CROSSES THE MIDLINE: a field at +6 sees a mover at -6 at 0.98 of its peak; sigma 30 is half at 35.3 degrees", Math.abs(fieldWeight(-6, 6) - Math.exp(-0.5 * (12 / 30) ** 2)) < 1e-12 && fieldWeight(-6, 6) > 0.92 &&
        Math.abs(fieldWeight(35.32, 0) - 0.5) < 1e-3 && Math.abs(fieldWeight(0, 0) - 1) < 1e-15);
});

console.log("\n3. THE ARMS");
section(() => {
    const cal = JSON.parse(src(C.CALIBRATION)), by = new Map(cal.cells.map((c) => [c.bodyId, c]));
    ok("!! THE 40 AZIMUTHS ARE PART 48's: each the calibration's az for the same body id, of the same type and side; LC4 cells read the rate, LPLC2 the size", C.FIELD_CELLS.length === 40 && J(C.FIELD_CELLS) === J([...T.LC4, ...T.LPLC2]) &&
        C.FIELD_CELLS.every((u, i) => { const c = by.get(T.NEURON_ORDER[u]); return c && c.az === C.CELL_AZ[i] && C.FIELDS[i].az === c.az && c.type === T.NEURON_TYPES[u] && c.side === T.NEURON_SIDES[u] && C.FIELDS[i].reads === (c.type === "LC4" ? 2 : 1); }) &&
        C.FIELD_CELLS.every((u, i) => (T.NEURON_SIDES[u] === "R") === (C.CELL_AZ[i] > 0)) && cal.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 48");
    ok("!! RF: each of the 40 cells given its own field, nothing into a Giant Fibre", J(C.INPUTS.RF) === J(C.FIELD_CELLS.map((u, i) => [u, 17 + i])));
    const grp = (i) => T.NEURON_TYPES[C.FIELD_CELLS[i]] + T.NEURON_SIDES[C.FIELD_CELLS[i]];
    ok("!! SHIFT: each cell given the next cell's field of its type and side (none its own; each field read once; a rotation in each group of 10)", J(C.INPUTS.SHIFT.map((p) => p[0])) === J(C.FIELD_CELLS) &&
        C.NEXT.every((j, i) => j !== i && grp(j) === grp(i) && C.INPUTS.SHIFT[i][1] === 17 + j) && new Set(C.NEXT).size === 40 && J(C.NEXT.slice(0, 10)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 0]));
    ok("!! SIDES is round 15's SIDES arm", C.INPUTS.SIDES === S15.INPUTS.SIDES);
    const s = C.trainJob("SIDES", OWN, TINY), s15 = S15.trainJob("SIDES", OWN, TINY);
    ok("!! AND IT TRAINS TO THE BIT AS ROUND 15's SIDES DOES (draw 900, 2 iterations): the fields change nothing it reads", s.weightsHash === s15.weightsHash && s.score === s15.score && s.fields === true, `${s.weightsHash} | ${s15.weightsHash}`);
    const r = C.trainJob("RF", OWN, TINY), x = C.trainJob("SHIFT", OWN, TINY);
    ok("!! and RF and SHIFT each train another fly: the fields reach the cells", r.weightsHash !== s.weightsHash && x.weightsHash !== r.weightsHash && x.weightsHash !== s.weightsHash);
    const un = C.ARM_NAMES.map((a) => { const p = C.ROUND.policyOf(a, OWN); return C.ROUND.auditScore((o) => p.act(o), LIVES).score; }), rx = C.ROUND.auditScore(RULES.reflex, LIVES).score;
    ok("!! every untrained fly is the reflex on the gate's lives (the start)", un.every((u) => u === rx), J([un, rx]));
});

console.log("\n4. THE RECORDS (made here)");
const CV = Object.freeze({ ticks: 1, uncovered: 0, strike: 0, pass: 0, meanTop: 1 });
function planted(score) {
    const rec = { kind: "floors", fields: true, untrained: {} }; for (const k of Object.keys(C.FLOORS)) rec[k] = { score: C.FLOORS[k] }; for (const a of C.ARM_NAMES) rec.untrained[a] = C.FLOORS.reflex;
    const base = C.trainJob("RF", OWN, TINY), out = [rec];
    for (const a of C.ARM_NAMES) for (const s of C.DRAWS) out.push({ ...base, arm: a, s, recipe: { ...C.RECIPE }, score: score(a, s), history: [{ it: 0 }, { it: C.RECIPE.iters - 1 }] });
    out.push({ ...out.find((r) => r.arm === "RF" && r.s === C.DRAWS[0]), kind: "recheck" });
    return out;
}
section(() => {
    const wob = (s) => 0.74 + 0.01 * Math.sin(s);
    const up = planted((a, s) => wob(s) + (a === "RF" ? 0.005 : 0)), dn = planted((a, s) => wob(s) - (a === "RF" ? 0.005 : 0)), eq = planted((a, s) => wob(s));
    const Ru = C.reading(up, CV), Rd = C.reading(dn, CV), Re = C.reading(eq, CV);
    ok("!! F1 and F2: RF above on every draw BETTER, below WORSE, the same on every draw CANNOT (a tie against the claim)", Ru.checks.length === 0 && Ru.F1.word === C.WORDS.F1[0] && Ru.F2.word === C.WORDS.F2[0] && Rd.F1.word === C.WORDS.F1[1] && Rd.F2.word === C.WORDS.F2[1] &&
        Re.F1.word === C.WORDS.F1[2] && Re.F1.ties === 32 && Re.F2.word === C.WORDS.F2[2], J(Ru.checks.slice(0, 2)));
    const by = planted((a, s) => (a === "RF" ? 0.74 + 0.0001 * s : a === "SIDES" ? 0.74 + 0.0001 * (2233 - s) : 0.73)), Rb = C.reading(by, CV);
    ok("!! F1 IS PAIRED BY DRAW (RF rising, SIDES falling, the same scores in all: 16 above, 16 below, not told); F2 against SHIFT alone", Rb.F1.above === 16 && Rb.F1.below === 16 && Rb.F1.word === C.WORDS.F1[2] && Rb.F2.word === C.WORDS.F2[0]);
    const near = (cut) => C.reading(planted((a, s) => (a === "RF" ? wob(s) + (s <= cut ? 0.005 : -0.005) : wob(s))), CV).F1;
    ok("!! at 0.01: 24 above and 8 below is told (p 0.007); 23 to 9 is not", near(1124).above === 24 && near(1124).word === C.WORDS.F1[0] && near(1123).word === C.WORDS.F1[2]);
    const broke = [["a draw missing", up.filter((r) => !(r.arm === "SHIFT" && r.s === 1117))], ["a draw twice", [...up, up[5]]], ["another recipe", up.map((r) => (r.arm === "SIDES" && r.s === 1109 ? { ...r, recipe: { ...C.RECIPE, lr: 0.1 } } : r))],
        ["a record without the fields", up.map((r) => (r.arm === "RF" && r.s === 1120 ? { ...r, fields: undefined } : r))], ["the recheck another fly", up.map((r) => (r.kind === "recheck" ? { ...r, weightsHash: "x" } : r))],
        ["the recheck of SIDES", up.map((r) => (r.kind === "recheck" ? { ...r, arm: "SIDES" } : r))], ["the recheck another score", up.map((r) => (r.kind === "recheck" ? { ...r, score: r.score + 0.001 } : r))], ["the floors another scene's", up.map((r) => (r.kind === "floors" ? { ...r, reflex: { score: 0.65 } } : r))],
        ["an untrained fly not the reflex", up.map((r) => (r.kind === "floors" ? { ...r, untrained: { ...r.untrained, SHIFT: 0.6 } } : r))], ["another wiring", up.map((r) => (r.arm === "SIDES" && r.s === 1130 ? { ...r, edgesHash: "y" } : r))],
        ["a short history", up.map((r) => (r.arm === "RF" && r.s === 1111 ? { ...r, history: [{ it: 0 }, { it: 10 }] } : r))], ["a record of no kind", [...up, { kind: "what" }]]];
    const R = broke.map(([n, L]) => [n, C.reading(L, CV)]);
    ok("!! checkRecords, called directly (v4939, so the census sees it named): nothing on the planted good set, and something on every broken one", C.checkRecords(up).length === 0 && broke.every(([, L]) => C.checkRecords(L).length > 0), broke.filter(([, L]) => C.checkRecords(L).length === 0).map(([n]) => n).join("; ") || "all " + broke.length + " broken sets named");
    ok("!! each of 12 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.F1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = C.readingLines(Ru);
    ok("readingLines prints the checks, the three arms, F1 and F2 with their words and the IN PART line beside each, the coverage", L.length === 12 && L.includes("  " + C.WORDS.F1[0]) && L.includes("  " + C.WORDS.F2[0]) &&
        L.filter((x) => x === `  (${C.IN_PART})`).length === 2 && /^described: of 1 ticks/.test(L.at(-1)));
    const cv = C.coverage(LIVES);
    ok("the coverage on the gate's lives: shares in [0, 1], some strikes and passes seen, the mean largest weight in (0, 1]", cv.ticks > 50 && [cv.uncovered, cv.strike, cv.pass].every((x) => x >= 0 && x <= 1) && cv.meanTop > 0 && cv.meanTop <= 1, J(cv));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S for the three arms and the round's draws only, recheck, floors -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) &&
        J(C.parseArgs(["job", "SHIFT", "1105"])) === J({ cmd: "job", arm: "SHIFT", s: 1105 }) && [["job", "CROSS", "1105"], ["job", "RF", "1100"], ["job", "RF", "1133"], ["job", "RF", "900"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeReceptiveFields.mjs");
    ok("!! the command is this round's: every arm of every draw, RF draw 1101 a second time, the floors once, its file, no score printed", /FP\.trainJob\(args\.arm, args\.s\)/.test(c) && /\{ \.\.\.FP\.trainJob\("RF", FP\.DRAWS\[0\]\), kind: "recheck" \}/.test(c) &&
        /JSON\.stringify\(FP\.floorsOf\(\)\) \+ "\\n"\);/.test(c) && /for \(const s of FP\.DRAWS\) for \(const a of FP\.ARM_NAMES\)/.test(c) && /import \* as FP from "\.\/flyEscapeReceptiveFields\.mjs"/.test(c) && /no score is printed/.test(c) &&
        /FILE = path\.join\(ENG, FP\.RESULTS\)/.test(c) && !/Sides/.test(c));
    const me = src("tools/ship/flyEscapeReceptiveFields-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0];
    const calls = [...pre.matchAll(/(?:C|S15)\.trainJob\(([^)]*)\)/g)].map((m) => m[1]), reads = [...pre.matchAll(/path\.join\(ENG, (C\.RESULTS)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE TRAINS ONLY DRAW 900 WITH RECIPES OF A FEW ITERATIONS, READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && calls.length === 5 && calls.every((x) => /OWN, TINY$/.test(x)) && reads.length === 0 && !/import[^;]*child_process/.test(me), J(calls));
});

// === THE VERDICT (brain/FLY_ESCAPE_RECEPTIVE_FIELDS_WIP.md section 7): the only reads of the round's records are below this line, and it trains nothing
console.log("\n6. THE VERDICT (the whole results file was committed at 55f531efe before it was read, and is read here from the file; three flies re-scored and the coverage counted again, under a minute)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines);
    const draws = lines.filter((r) => r.kind === "draw"), rec = (a, s) => draws.find((r) => r.arm === a && r.s === s);
    ok("!! the results file is the one the run wrote: 98 records, sha256 28398ac8f13189cc...", lines.length === 98 && createHash("sha256").update(bytes).digest("hex") === "28398ac8f13189cc53c293fa5e694f8a735c44771b21e439bd469e2f59152596");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once (the coverage counted again on the 200 audit lives)", R.checks.length === 0 && J(C.readingLines(R).slice(1)) === J([
        "arm     n   mean    median  sd      least   most    below the reflex  below 0.72",
        "RF     32  0.6551  0.6465  0.0181  0.6379  0.7138  22                32",
        "SIDES  32  0.7516  0.7520  0.0021  0.7467  0.7553   0                 0",
        "SHIFT  32  0.6651  0.6658  0.0193  0.6322  0.6992  13                32",
        "F1 (RF against SIDES, the same draw): 0 above, 32 below, 0 equal; exact two-sided p 4.657e-10",
        "  A FLY WHOSE CELLS SEE ONLY THEIR OWN RECEPTIVE FIELDS ESCAPES WORSE THAN ONE WITH SIDED EYES",
        "  (the left side's positions rest on a calibration read IN PART (Part 49))",
        "F2 (RF against SHIFT, the same draw): 11 above, 21 below, 0 equal; exact two-sided p 1.102e-1",
        "  THE MEASURED POSITIONS CANNOT BE TOLD APART FROM SHIFTED ONES",
        "  (the left side's positions rest on a calibration read IN PART (Part 49))",
        "described: of 20252 ticks with a mover on the audit lives (the reflex flying), 0.0430 covered by no field to 0.5 (strikes 0.0511, passes 0.0394); the mean largest weight 0.9270"]));
    ok("!! *** F1: A FLY WHOSE CELLS SEE ONLY THEIR OWN RECEPTIVE FIELDS ESCAPES WORSE THAN ONE WITH SIDED EYES (0 above, 32 below) *** -- F2: THE MEASURED POSITIONS CANNOT BE TOLD APART FROM SHIFTED ONES (11 above, 21 below)",
        R.F1.word === C.WORDS.F1[1] && R.F1.above === 0 && R.F1.below === 32 && R.F2.word === C.WORDS.F2[2] && R.F2.above === 11 && R.F2.below === 21);
    const by = (a) => draws.filter((r) => r.arm === a), last = (a) => by(a).reduce((x, r) => x + r.history.at(-1).ret, 0) / 32, first = (a) => by(a).reduce((x, r) => x + r.history[0].ret, 0) / 32;
    ok("!! DESCRIBED (the correction of section 7): every arm's mean training return starts at 0.57 to 0.58; RF and SHIFT end at 0.654 and 0.653, about the reflex; SIDES at 0.741",
        ["RF", "SIDES", "SHIFT"].every((a) => first(a) > 0.565 && first(a) < 0.582) && Math.abs(last("RF") - 0.6544) < 5e-4 && Math.abs(last("SHIFT") - 0.6530) < 5e-4 && Math.abs(last("SIDES") - 0.7413) < 5e-4, J(["RF", "SIDES", "SHIFT"].map((a) => [first(a), last(a)])));
    const again = (a, s) => { const r = rec(a, s), p = C.ROUND.policyOf(a, s); p.setParams(unpackWeights(r.weights)); return C.ROUND.auditScore((o) => p.act(o)).score; };
    ok("!! RE-SCORED AFTER THE READING: RF draw 1101, SIDES draw 1117 and SHIFT draw 1132 give their scores again from their weights to the bit, in the receptive-field scene",
        again("RF", 1101) === rec("RF", 1101).score && again("SIDES", 1117) === rec("SIDES", 1117).score && again("SHIFT", 1132) === rec("SHIFT", 1132).score);
    const note = src("brain/FLY_ESCAPE_RECEPTIVE_FIELDS_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 7. The result"));
    ok("the registration's RESULT SECTION (section 7) carries both words, the commit, the sha, the expectations against what came, and the correction", /## 7\. The result/.test(note) && /55f531efe/.test(res) && /28398ac8/.test(res) &&
        res.includes(`**${R.F1.word}.**`) && res.includes(`**${R.F2.word}.**`) && /F1 WORSE came; I had given it 35/.test(res) && /F2 CANNOT came; I had given it 75/.test(res) && /\*\*CORRECTED 2026-12-06, the same day\.\*\*/.test(res));
    const post = src("tools/ship/flyEscapeReceptiveFields-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate trains nothing: it re-scores three flies from their weights and starts no process", !/trainJob\(|trainOne\(/.test(post) && (post.match(/p\.setParams\(/g) || []).length === 1);
});
console.log(`\nflyEscapeReceptiveFields-selfcheck: ${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
